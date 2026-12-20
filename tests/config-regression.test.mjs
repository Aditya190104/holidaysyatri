import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {submit} from '../src/lib/server/http.ts';
import {getDb,openDb,track} from '../src/lib/server/db.ts';
const origin='http://127.0.0.1:3000';
const cab={name:'Test Customer',phone:'9876543210',consent:true,type:'cab',details:{tripType:'One way',pickup:'Delhi',drop:'Shimla',date:'2099-01-02',time:'10:30',passengers:'2',vehiclePreference:'Sedan'}};
const req=(body=cab,from=origin)=>new Request(origin+'/api/enquiries',{method:'POST',headers:{origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)});
const dir=mkdtempSync(join(tmpdir(),'hy-config-'));
const path=join(dir,'test.sqlite');
test('missing basic config produces safe non-success responses; incorrect origin stays blocked',async()=>{delete process.env.APP_ORIGIN;delete process.env.DB_PATH;let r=await submit(req());assert.equal(r.status,503);assert.doesNotMatch((await r.json()).error,/APP_ORIGIN/);process.env.APP_ORIGIN=origin;r=await submit(req());assert.equal(r.status,503);assert.doesNotMatch((await r.json()).error,/DB_PATH/);process.env.DB_PATH=path;r=await submit(req(cab,'https://evil.invalid'));assert.equal(r.status,403);});
test('loopback alias requires matching host, port and development mode',async t=>{
  const previous=process.env.NODE_ENV;
  t.after(()=>{if(previous===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=previous;});
  process.env.NODE_ENV='development';
  process.env.APP_ORIGIN=origin;
  const request=req({},'http://localhost:3000');
  request.headers.set('host','localhost:3001');
  assert.equal((await submit(request)).status,403);
  request.headers.set('host','localhost:3000');
  assert.equal((await submit(request.clone())).status,400); // reached validation
  process.env.NODE_ENV='production';
  assert.equal((await submit(request)).status,403);
});
test('all booking types save without WhatsApp configuration and references persist',async()=>{process.env.WHATSAPP_ENABLED='false';delete process.env.WHATSAPP_ACCESS_TOKEN;let calls=0;const old=globalThis.fetch;globalThis.fetch=async()=>{calls++;throw Error('Unexpected network');};try{const inputs=[cab,{...cab,type:'hotel',details:{destination:'Manali',date:'2099-01-02',checkout:'2099-01-03',rooms:'1',passengers:'2',children:'0'}},{...cab,type:'tour',details:{pickup:'Delhi',destination:'Manali',date:'2099-01-02',days:'4',passengers:'2',travelCategory:'Family',hotelRequired:'Required',cabRequired:'Required'}}];for(const raw of inputs){const r=await submit(req(raw));assert.equal(r.status,201);const j=await r.json();assert.equal(j.saved,true);assert.equal(j.notification,'not_configured');assert.match(j.reference,new RegExp('^HY-'+raw.type.toUpperCase()+'-'));const check=openDb(path);try{assert.ok(await track(check,j.reference,cab.phone));}finally{check.close();}const dup=await submit(req(raw));assert.equal(dup.status,200);assert.equal((await dup.json()).reference,j.reference);}assert.equal(calls,0);}finally{globalThis.fetch=old;}});
test('Meta rejection or timeout preserves save success; failed SQLite insert never returns success',async()=>{Object.assign(process.env,{WHATSAPP_ENABLED:'true',WHATSAPP_ACCESS_TOKEN:'test-only',WHATSAPP_PHONE_NUMBER_ID:'12345',WHATSAPP_GRAPH_VERSION:'v25.0',WHATSAPP_APP_SECRET:'test-only',WHATSAPP_VERIFY_TOKEN:'test-only'});const old=globalThis.fetch;try{globalThis.fetch=async()=>Response.json({error:{code:132001}},{status:400});let r=await submit(req({...cab,phone:'9876543211'}));assert.equal(r.status,201);let j=await r.json();assert.equal(j.saved,true);assert.equal(j.notification,'failed');assert.ok(await track(getDb(),j.reference,'9876543211'));globalThis.fetch=async()=>{throw Error('timeout');};r=await submit(req({...cab,phone:'9876543212'}));assert.equal(r.status,201);j=await r.json();assert.equal(j.saved,true);assert.equal(j.notification,'unknown');assert.ok(await track(getDb(),j.reference,'9876543212'));getDb().exec("CREATE TRIGGER deny_save BEFORE INSERT ON enquiries BEGIN SELECT RAISE(ABORT,'test failure'); END;");r=await submit(req({...cab,phone:'9876543213'}));assert.equal(r.status,503);j=await r.json();assert.equal(j.saved,undefined);assert.equal(j.reference,undefined);assert.equal(getDb().prepare('SELECT count(*) n FROM enquiries WHERE phone=?').get('9876543213').n,0);}finally{globalThis.fetch=old;getDb().close();rmSync(dir,{recursive:true,force:true});}});
