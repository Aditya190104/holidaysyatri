import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
import type {Enquiry,Status} from './validation.ts';
import {buildParts} from './whatsapp-templates.ts';
export const digest=(v:string)=>createHash('sha256').update(v).digest('hex');
export function openDb(path:string){
 if(path!==':memory:')mkdirSync(dirname(resolve(path)),{recursive:true,mode:0o700});
 const db=new DatabaseSync(path);db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS package_options(
   slug TEXT NOT NULL,tier TEXT NOT NULL,config TEXT NOT NULL,version TEXT NOT NULL,PRIMARY KEY(slug,tier)
 );
 CREATE TABLE IF NOT EXISTS package_photos(
   id TEXT PRIMARY KEY,slug TEXT NOT NULL,tier TEXT NOT NULL,photo BLOB NOT NULL,
   FOREIGN KEY(slug,tier) REFERENCES package_options(slug,tier)
 );
 CREATE TABLE IF NOT EXISTS hotel_rates(
   id TEXT PRIMARY KEY, name TEXT NOT NULL COLLATE NOCASE, destination TEXT NOT NULL COLLATE NOCASE,
   category TEXT NOT NULL, base INTEGER NOT NULL CHECK(base>0),
   lunch INTEGER CHECK(lunch>0), allMeals INTEGER CHECK(allMeals>COALESCE(lunch,0)),
   photo BLOB, photoVersion TEXT NOT NULL, UNIQUE(name,destination)
 );
 CREATE TABLE IF NOT EXISTS enquiries(reference TEXT PRIMARY KEY, type TEXT NOT NULL CHECK(type IN ('cab','hotel','tour','contact')), name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL, selected TEXT NOT NULL, details TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('New','Contacted','Quotation Sent','Confirmed','Completed','Cancelled')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS enquiry_type_created ON enquiries(type,created_at DESC);
 CREATE TABLE IF NOT EXISTS status_history(id INTEGER PRIMARY KEY, reference TEXT NOT NULL REFERENCES enquiries(reference), old_status TEXT NOT NULL,new_status TEXT NOT NULL,changed_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS rate_limits(bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS enquiry_dedup(fingerprint TEXT PRIMARY KEY, reference TEXT NOT NULL REFERENCES enquiries(reference), expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS whatsapp_outbox(reference TEXT NOT NULL REFERENCES enquiries(reference), part INTEGER NOT NULL, kind TEXT NOT NULL, params TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'queued', provider_id TEXT UNIQUE, error_code TEXT, attempts INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL, PRIMARY KEY(reference,part));
 CREATE INDEX IF NOT EXISTS whatsapp_outbox_state ON whatsapp_outbox(state,updated_at);`);return db;
}
let instance:DatabaseSync|undefined;
export function getDb(){if(!instance){if(!process.env.DB_PATH)throw Error('DB_PATH is not configured');instance=openDb(process.env.DB_PATH===':memory:'?':memory:':resolve(process.env.DB_PATH));}return instance;}
export const validReference=(ref:string)=>/^HY-(?:(?:CAB|HOTEL|TOUR|CONTACT)-)?[A-F0-9]{32}$/i.test(ref);
export function createEnquiry(db:DatabaseSync,input:Enquiry){
 const reference='HY-'+input.type.toUpperCase()+'-'+randomBytes(16).toString('hex').toUpperCase(),created=new Date().toISOString(),now=Date.now();
 const fingerprint=digest(JSON.stringify({...input,details:Object.fromEntries(Object.entries(input.details).sort(([a],[b])=>a.localeCompare(b)))}));
 db.exec('BEGIN IMMEDIATE');try{
 db.prepare('DELETE FROM enquiry_dedup WHERE expires<=?').run(now);
 const previous=db.prepare('SELECT e.reference,e.status,e.created_at FROM enquiry_dedup d JOIN enquiries e ON e.reference=d.reference WHERE d.fingerprint=?').get(fingerprint);
 if(previous){db.exec('COMMIT');return {reference:String(previous.reference),status:String(previous.status),createdAt:String(previous.created_at),duplicate:true};}
 
 db.prepare('INSERT INTO enquiries VALUES(?,?,?,?,?,?,?,?,?,?)').run(reference,input.type,input.name,input.phone,input.email,input.selected,JSON.stringify(input.details),'New',created,created);
 db.prepare('INSERT INTO enquiry_dedup VALUES(?,?,?)').run(fingerprint,reference,now+600000);
 let parts:ReturnType<typeof buildParts>|undefined;
 try{parts=buildParts(input,reference,created);}catch{db.prepare("INSERT INTO whatsapp_outbox(reference,part,kind,params,state,error_code,updated_at) VALUES(?,?,?,?,'failed','TEMPLATE_BUILD',?)").run(reference,1,input.type,'[]',now);}
 if(parts)for(const [i,part] of parts.entries())db.prepare('INSERT INTO whatsapp_outbox(reference,part,kind,params,updated_at) VALUES(?,?,?,?,?)').run(reference,i+1,part.kind,JSON.stringify(part.params),now);
 db.exec('COMMIT');return {reference,status:'New',createdAt:created,duplicate:false};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function track(db:DatabaseSync,reference:string,phone:string){return db.prepare('SELECT reference,type,status,created_at,updated_at FROM enquiries WHERE reference=? AND phone=?').get(reference,phone)??null;}
export function listEnquiries(db:DatabaseSync,type:string,query:string,offset=0){const q='%'+query+'%';return db.prepare("SELECT * FROM enquiries WHERE (?='' OR type=?) AND (?='' OR reference LIKE ? OR name LIKE ? OR phone LIKE ?) ORDER BY created_at DESC LIMIT 51 OFFSET ?").all(type,type,query,q,q,q,offset);}
export function changeStatus(db:DatabaseSync,ref:string,status:Status){db.exec('BEGIN IMMEDIATE');try{const old=db.prepare('SELECT status FROM enquiries WHERE reference=?').get(ref);if(!old){db.exec('ROLLBACK');return false;}if(old.status!==status){const now=new Date().toISOString();db.prepare('UPDATE enquiries SET status=?,updated_at=? WHERE reference=?').run(status,now,ref);db.prepare('INSERT INTO status_history(reference,old_status,new_status,changed_at) VALUES(?,?,?,?)').run(ref,String(old.status),status,now);}db.exec('COMMIT');return true;}catch(e){db.exec('ROLLBACK');throw e;}}
export function rateLimit(db:DatabaseSync,bucket:string,max:number,windowMs:number,now=Date.now()){db.prepare('DELETE FROM rate_limits WHERE expires<=?').run(now);const row=db.prepare('INSERT INTO rate_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count').get(bucket,now+windowMs);return Number(row?.count)<=max;}
export function createSession(db:DatabaseSync,now=Date.now()){const token=randomBytes(32).toString('hex');db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);db.prepare('INSERT INTO sessions VALUES(?,?)').run(digest(token),now+8*3600*1000);return token;}
export function validSession(db:DatabaseSync,token:string,now=Date.now()){return /^[a-f0-9]{64}$/.test(token)&&!!db.prepare('SELECT 1 FROM sessions WHERE token_hash=? AND expires>?').get(digest(token),now);}
export function deleteSession(db:DatabaseSync,token:string){db.prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(token));}
