import {recordAction} from './actions.ts';
import {write} from './turso.ts';
import {applyPackage,options,parseOption} from './package-options.ts';
import {applyHotelQuote,hotelRates,parseRate} from './hotel-rates.ts';
import {randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import {getDb,createEnquiry,track,listEnquiries,changeStatus,rateLimit,createSession,validSession,deleteSession,validReference,digest} from './db.ts';
import {validateEnquiry,normalizePhone,statuses,type Status} from './validation.ts';
import {validPhone} from '../booking.ts';
import {sendEnquiryNotifications,notificationSummary,summarizeParts,verifySignature,applyStatuses} from './whatsapp.ts';
class HttpError extends Error{status:number;constructor(status:number,message:string){super(message);this.status=status;}}
const json=(data:unknown,status=200,headers:Record<string,string>={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store',...headers}});
export async function readJson(req:Request){if(!req.headers.get('content-type')?.startsWith('application/json'))throw new HttpError(415,'Expected JSON.');const reader=req.body?.getReader();if(!reader)throw new HttpError(400,'Missing request.');let size=0;const decoder=new TextDecoder();let raw='';while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>16384){await reader.cancel();throw new HttpError(413,'Request too large.');}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();try{return JSON.parse(raw) as unknown;}catch{throw new HttpError(400,'Invalid request.');}}
const failure="We're sorry, we couldn't submit your enquiry right now. Please try again or contact our team directly.";
function origin(req:Request){
 const expected=process.env.APP_ORIGIN?.trim();
 if(!expected)throw new HttpError(503,'Missing APP_ORIGIN');
 const actual=req.headers.get('origin');
 if(actual===expected)return;
 // Support both local dev URLs, but only for a same-host request on the configured port.
 if(process.env.NODE_ENV==='development' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(expected)){
   const url=new URL(expected);
   url.hostname=url.hostname==='localhost'?'127.0.0.1':'localhost';
   if(actual===url.origin && req.headers.get('host')===url.host)return;
 }
 throw new HttpError(403,'Origin does not match APP_ORIGIN');
}
function logFailure(stage:string,e:unknown){
 // Never log request bodies, SQL values, credentials or upstream response bodies.
 const err=e as NodeJS.ErrnoException & {errcode?:number};
 console.error('[HolidaysYatri]',stage,e instanceof HttpError?e.message:{
   code:err?.code??err?.name,sqliteCode:err?.errcode,location:err?.stack?.split('\n').find(line=>line.trimStart().startsWith('at '))
 });
}
const token=(req:Request)=>req.headers.get('cookie')?.match(/(?:^|;\s*)hy_session=([a-f0-9]{64})(?:;|$)/)?.[1]??'';
async function guard(req:Request){if(!await validSession(getDb(),token(req)))throw new HttpError(401,'Please sign in.');}
function cookie(value:string,maxAge:number){return `hy_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${process.env.APP_ORIGIN?.startsWith('https:')?'; Secure':''}`;}
async function limit(bucket:string,max:number,ms:number){if(!await rateLimit(getDb(),bucket,max,ms))throw new HttpError(429,'Too many requests. Please try again later.');}
function record(v:unknown):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v))throw new HttpError(400,'Invalid request.');return v as Record<string,unknown>;}
async function handle(fn:()=>Promise<Response>|Response,operation='API'){
 try{return await fn();}
 catch(e){
   if(e instanceof HttpError && e.status!==403 && e.status<500)return json({error:e.message},e.status);
   logFailure(operation,e);
   return json({error:operation==='submit'?failure:'Service unavailable. Please try again later.'},e instanceof HttpError?e.status:503);
 }
}
export const submit=(req:Request)=>handle(async()=>{
 origin(req);
 if(!process.env.DB_PATH?.trim()&&!process.env.TURSO_DATABASE_URL)throw new HttpError(503,'Missing database configuration');
 await limit('enquiries',100,600000);
 const body=await readJson(req);
 let input;
 try{input=validateEnquiry(body);}catch(e){throw new HttpError(400,(e as Error).message);}
 await limit('enquiry-phone:'+digest(input.phone),6,600000);
 const db=getDb();
 if(input.type==='hotel' && !await applyHotelQuote(db,input.details))
   throw new HttpError(409,'This hotel or rate has changed. Refresh the page and select your plan again.');
 const custom=record(body).customization;
 if(custom!==undefined&&!await applyPackage(db,input,record(custom)))
   throw new HttpError(409,'Your package options changed. Reopen Customize Package to review current rates.');
 const saved=await createEnquiry(db,input);
 if(!saved.duplicate)recordAction(req,'enquiry_saved');
 let notification='unknown';
 try{
   notification=saved.duplicate?await notificationSummary(db,saved.reference):await sendEnquiryNotifications(db,saved.reference);
   if(!saved.duplicate && ['failed','unknown'].includes(notification)){
     console.warn('[HolidaysYatri] WhatsApp',notification,await db.prepare('SELECT part,error_code FROM whatsapp_outbox WHERE reference=?').all(saved.reference));
   }
 }catch(e){logFailure('WhatsApp after commit',e);}
 return json({...saved,saved:true,notification},saved.duplicate?200:201);
},'submit');
export const listHotels=()=>handle(async ()=>json({items:await hotelRates(getDb())}),'hotel list');

export const hotelImage=(_req:Request,{params}:{params:Promise<{id:string}>})=>handle(async()=>{
 const {id}=await params;
 const row=await getDb().prepare('SELECT photo FROM hotel_rates WHERE id=?').get(id);
 if(!(row?.photo instanceof Uint8Array))return new Response(null,{status:404});
 return new Response(new Uint8Array(row.photo),{headers:{'Content-Type':'image/webp','Cache-Control':'public, max-age=3600'}});
},'hotel photo');

async function optimizePhoto(file:File){
   if(file.size>4000000)throw new HttpError(413,'Choose an image under 4 MB.');
   const sharp=(await import('sharp')).default;
   try{
     const image=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000});
     const {format}=await image.metadata();
     if(!['jpeg','webp','png'].includes(format))throw Error();
     return await image.rotate().resize(1280,960,{fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
   }catch{throw new HttpError(400,'Choose a valid JPG, PNG or WebP photo up to 25 megapixels.');}
 }

export const saveHotel=(req:Request)=>handle(async()=>{
 origin(req);
 await guard(req);
 const size=Number(req.headers.get('content-length'));
 if(!size || size>4200000)throw new HttpError(413,'Choose an image under 4 MB.');
 const form=await req.formData();
 let rate;
 try{rate=parseRate(form);}catch(e){throw new HttpError(400,(e as Error).message);}
 const db=getDb(),id=String(form.get('id')||'');
 const {name,destination,category,base,lunch,allMeals}=rate;
 const file=form.get('photo');
 const photo=file instanceof File && file.size?await optimizePhoto(file):null;
 if(await db.prepare('SELECT id FROM hotel_rates WHERE name=? AND destination=? AND id<>?').get(name,destination,id))
   throw new HttpError(409,'This hotel already exists at this destination.');
 const values=[name,destination,category,base,lunch,allMeals,photo,photo?randomUUID():''];
 if(id){
   const change=await db.prepare("UPDATE hotel_rates SET name=?,destination=?,category=?,base=?,lunch=?,allMeals=?,photo=COALESCE(?,photo),photoVersion=COALESCE(NULLIF(?,''),photoVersion) WHERE id=?").run(...values,id);
   if(!change.changes)throw new HttpError(404,'Hotel not found.');
 }else{
   await db.prepare('INSERT INTO hotel_rates(name,destination,category,base,lunch,allMeals,photo,photoVersion,id) VALUES(?,?,?,?,?,?,?,?,?)').run(...values,randomUUID());
 }
 return json({items:await hotelRates(db)});
},'save hotel');

export const packageOptions=(req:Request)=>handle(async ()=>{
 const params=new URL(req.url).searchParams,admin=params.has('admin');
 if(admin)await guard(req);
 return json({items:await options(getDb(),params.get('slug')||'',admin)});
},'package options');

export const packagePhoto=(req:Request,{params}:{params:Promise<{id:string}>})=>handle(async()=>{
 const {id}=await params;
 const row=await getDb().prepare('SELECT photo,config FROM package_photos JOIN package_options USING(slug,tier) WHERE id=?').get(id);
 if(!(row?.photo instanceof Uint8Array))return new Response(null,{status:404});
 if(!JSON.parse(String(row.config)).enabled)await guard(req);
 return new Response(new Uint8Array(row.photo),{headers:{'Content-Type':'image/webp','Cache-Control':'private, no-store'}});
},'package photo');

export const savePackageOption=(req:Request)=>handle(async()=>{
 origin(req);await guard(req);
 const size=Number(req.headers.get('content-length'));
 if(!size||size>4200000)throw new HttpError(413,'Upload fewer photos at once (4 MB total).');
 const form=await req.formData();
 let parsed;
 try{parsed=parseOption(form);}catch(e){throw new HttpError(400,(e as Error).message);}
 const {slug,config}=parsed,tier=config.tier;
 const photos:Buffer[]=[];
 for(const file of form.getAll('photos'))if(file instanceof File&&file.size)photos.push(await optimizePhoto(file));
 const db=getDb();
 await write(db,async db=>{
   const previous=await db.prepare('SELECT version FROM package_options WHERE slug=? AND tier=?').get(slug,tier);
   if((previous?.version??'')!==(form.get('version')??''))throw new HttpError(409,'Rates changed. Reload before editing.');
   await db.prepare('INSERT INTO package_options VALUES(?,?,?,?) ON CONFLICT(slug,tier) DO UPDATE SET config=excluded.config,version=excluded.version').run(slug,tier,JSON.stringify(config),randomUUID());
   for(const id of form.getAll('remove'))await db.prepare('DELETE FROM package_photos WHERE slug=? AND tier=? AND id=?').run(slug,tier,String(id));
   for(const photo of photos)await db.prepare('INSERT INTO package_photos VALUES(?,?,?,?)').run(randomUUID(),slug,tier,photo);
 });
 return json({items:await options(db,slug,true)});
},'package pricing');

export const lookup=(req:Request)=>handle(async()=>{origin(req);await limit('tracking',100,600000);const b=record(await readJson(req));if(typeof b.reference!=='string'||!validReference(b.reference)||typeof b.phone!=='string'||!validPhone(b.phone))throw new HttpError(400,'Enter your enquiry reference and phone.');const row=await track(getDb(),b.reference.toUpperCase(),normalizePhone(b.phone));if(!row)throw new HttpError(404,'No matching enquiry. Check your reference and phone.');return json({...row,notification:await notificationSummary(getDb(),String(row.reference))});});
export function verifyPassword(password:string,hash:string){const [salt,key]=hash.split(':');if(!/^[a-f0-9]{32}$/.test(salt??'')||!/^[a-f0-9]{128}$/.test(key??'')||password.length>256)return false;return timingSafeEqual(scryptSync(password,Buffer.from(salt,'hex'),64),Buffer.from(key,'hex'));}
export const login=(req:Request)=>handle(async()=>{origin(req);await limit('admin-login',10,900000);const b=record(await readJson(req));const hash=process.env.ADMIN_PASSWORD_HASH;if(!hash||!process.env.ADMIN_EMAIL)throw new HttpError(503,'Admin access is not configured.');const pass=typeof b.password==='string'&&verifyPassword(b.password,hash);if(b.email!==process.env.ADMIN_EMAIL||!pass)throw new HttpError(401,'Invalid credentials.');const s=await createSession(getDb());return json({ok:true},200,{'Set-Cookie':cookie(s,28800)});});
export const logout=(req:Request)=>handle(async ()=>{origin(req);await deleteSession(getDb(),token(req));return json({ok:true},200,{'Set-Cookie':cookie('',0)});});
export const adminList=(req:Request)=>handle(async()=>{
 await guard(req);
 const u=new URL(req.url);
 const type=u.searchParams.get('type')??'',q=(u.searchParams.get('q')??'').slice(0,100),offset=Number(u.searchParams.get('offset')??0);
 if(!['','cab','hotel','tour','contact'].includes(type)||!Number.isSafeInteger(offset)||offset<0||offset>100000)
   throw new HttpError(400,'Invalid filter.');
 const db=getDb(),rows=await listEnquiries(db,type,q,offset);
 const page=rows.slice(0,50);
 const parts=page.length?await db.prepare(
   "SELECT reference,part,state,error_code,attempts,CASE WHEN state IN ('queued','not_configured') OR (state='failed' AND provider_id IS NULL AND error_code<>'TEMPLATE_BUILD') THEN 1 ELSE 0 END AS retryable FROM whatsapp_outbox WHERE reference IN ("+page.map(()=>'?').join(',')+") ORDER BY part"
 ).all(...page.map(row=>String(row.reference))):[];
 return json({items:page.map(row=>{
   const notificationParts=parts.filter(p=>p.reference===row.reference).map(({reference,...part})=>part);
   return {...row,notification:summarizeParts(notificationParts),notificationParts};
 }),hasMore:rows.length>50});
});
export const adminUpdate=(req:Request)=>handle(async()=>{origin(req);await guard(req);const b=record(await readJson(req));if(typeof b.reference!=='string'||!validReference(b.reference)||!statuses.includes(b.status as Status))throw new HttpError(400,'Invalid enquiry status.');if(!await changeStatus(getDb(),b.reference.toUpperCase(),b.status as Status))throw new HttpError(404,'Enquiry not found.');return json({ok:true});});

// Only rejected requests with no provider ID may be safely retried here. Unknown sends require reconciliation.
export const adminRetry=(req:Request)=>handle(async()=>{origin(req);await guard(req);await limit('admin-whatsapp-retry',20,600000);const b=record(await readJson(req));if(typeof b.reference!=='string'||!validReference(b.reference))throw new HttpError(400,'Invalid reference.');const ref=b.reference.toUpperCase(),db=getDb();if(!await db.prepare('SELECT 1 FROM enquiries WHERE reference=?').get(ref))throw new HttpError(404,'Enquiry not found.');await db.prepare("UPDATE whatsapp_outbox SET state='queued',error_code=NULL WHERE reference=? AND state='failed' AND provider_id IS NULL AND error_code<>'TEMPLATE_BUILD'").run(ref);return json({notification:await sendEnquiryNotifications(db,ref)});});
export function webhookVerify(req:Request){const q=new URL(req.url).searchParams,secret=process.env.WHATSAPP_VERIFY_TOKEN;if(!secret||q.get('hub.mode')!=='subscribe'||q.get('hub.verify_token')!==secret||!q.has('hub.challenge'))return new Response('Forbidden',{status:403});return new Response(q.get('hub.challenge'),{headers:{'Content-Type':'text/plain'}});}
export const webhookReceive=(req:Request)=>handle(async()=>{const secret=process.env.WHATSAPP_APP_SECRET,phone=process.env.WHATSAPP_PHONE_NUMBER_ID;if(!secret||!phone)throw new HttpError(503,'Webhook not configured.');const reader=req.body?.getReader();if(!reader)throw new HttpError(400,'Missing body.');const chunks:Uint8Array[]=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>262144){await reader.cancel();throw new HttpError(413,'Webhook too large.');}chunks.push(value);}const raw=Buffer.concat(chunks);if(!verifySignature(raw,req.headers.get('x-hub-signature-256')||'',secret))throw new HttpError(403,'Invalid signature.');let data;try{data=JSON.parse(raw.toString('utf8'));}catch{throw new HttpError(400,'Invalid webhook.');}await applyStatuses(getDb(),data,phone);return json({ok:true});});
