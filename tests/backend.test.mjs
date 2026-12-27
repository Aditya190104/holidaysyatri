process.env.WHATSAPP_ENABLED='false';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,scryptSync} from 'node:crypto';
import {openDb,createEnquiry,track,changeStatus,validSession,createSession,deleteSession,rateLimit} from '../src/lib/server/db.ts';
import {validateEnquiry,indiaDate} from '../src/lib/server/validation.ts';
import {submit,lookup,login,logout,adminList,adminUpdate} from '../src/lib/server/http.ts';
import {socialUrl} from '../src/lib/business.ts';
const future='2099-01-02',phone='9876543210';
const common={name:'Test Person',phone,email:'test@example.invalid',consent:true};
const cab={...common,type:'cab',selected:'Sedan',details:{pickup:'Delhi',drop:'Shimla',date:future,time:'10:30',passengers:'2',tripType:'One way',returnDate:'2099-01-03'}};
const hotel={...common,type:'hotel',selected:'Budget Hotels',details:{destination:'Shimla',date:future,checkout:'2099-01-03',rooms:'1',passengers:'2',children:'0'}};
const tour={...common,type:'tour',selected:'Family Holidays',details:{pickup:'Delhi',destination:'Manali',date:future,days:'4',passengers:'2',travelCategory:'Family',hotelRequired:'Required',cabRequired:'Required',requirements:'Quiet rooms',budget:'Flexible'}};
const contact={...common,type:'contact',details:{message:'Please call about the trip.'}};
test('validate four enquiry types; irrelevant return date discarded',()=>{for(const payload of [cab,hotel,tour,contact])assert.equal(validateEnquiry(payload).type,payload.type);assert.equal(validateEnquiry(cab).details.returnDate,undefined);});
test('reject bad data, obsolete listing, invalid consent, honeypot, invalid round trip and hotel dates',()=>{for(const p of [{...cab,details:{...cab.details,pickup:''}},{...cab,selected:'MUV'},{...cab,consent:false},{...cab,website:'spam'},{...cab,phone:'abc'},{...cab,details:{...cab.details,tripType:'Round trip',returnDate:''}},{...hotel,details:{...hotel.details,checkout:future}},{...tour,details:{...tour.details,travelCategory:'bad'}},{...contact,details:{message:'x'}},{...cab,type:['cab']}])assert.throws(()=>validateEnquiry(p));});
test('India business date is correct at UTC midnight boundary',()=>assert.equal(indiaDate(new Date('2027-01-01T20:00:00Z')),'2027-01-02'));
test('persistent SQLite records, status history and private lookup',async ()=>{const dir=mkdtempSync(join(tmpdir(),'hy-db-'));const path=join(dir,'test.sqlite');try{let db=openDb(path);const r=await createEnquiry(db,validateEnquiry(cab));assert.equal(r.status,'New');db.close();db=openDb(path);assert.equal((await track(db,r.reference,phone)).status,'New');assert.equal(await track(db,r.reference,'1111111111'),null);assert.equal(await changeStatus(db,r.reference,'Contacted'),true);assert.equal((await track(db,r.reference,phone)).status,'Contacted');assert.equal(db.prepare('SELECT count(*) n FROM status_history').get().n,1);assert.equal(await changeStatus(db,'missing','Confirmed'),false);db.close();}finally{rmSync(dir,{recursive:true,force:true});}});
test('rate limit and session expiration / revocation',async ()=>{const db=openDb(':memory:');try{assert.equal(await rateLimit(db,'x',2,100,1000),true);assert.equal(await rateLimit(db,'x',2,100,1001),true);assert.equal(await rateLimit(db,'x',2,100,1002),false);assert.equal(await rateLimit(db,'x',2,100,1100),true);const s=await createSession(db,1000);assert.equal(await validSession(db,s,1001),true);assert.equal(await validSession(db,s,1000+8*3600000),false);await deleteSession(db,s);assert.equal(await validSession(db,s,1001),false);}finally{db.close();}});
test('only valid social profile URLs allowed',()=>{assert.equal(socialUrl('javascript:alert(1)',['instagram.com']),null);assert.equal(socialUrl('https://instagram.com.evil.example/user',['instagram.com']),null);assert.equal(socialUrl('https://instagram.com/user',['instagram.com']),'https://instagram.com/user');});
test('API request handlers: submissions, tracking, authorization, search, status, logout and CSRF',async()=>{process.env.DB_PATH=':memory:';process.env.APP_ORIGIN='http://127.0.0.1:3000';process.env.ADMIN_EMAIL='test@example.invalid';const salt=randomBytes(16),password='test-only-password';process.env.ADMIN_PASSWORD_HASH=salt.toString('hex')+':'+scryptSync(password,salt,64).toString('hex');const origin=process.env.APP_ORIGIN;
 const req=(path,method='GET',body,token='',from=origin)=>new Request(origin+path,{method,headers:{'Content-Type':'application/json',origin:from,...(token?{cookie:token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 let res=await adminList(req('/api/admin/enquiries'));assert.equal(res.status,401);
 res=await submit(req('/api/enquiries','POST',cab,'','https://evil.example'));assert.equal(res.status,403);
 res=await submit(req('/api/enquiries','POST',{...cab,consent:false}));assert.equal(res.status,400);
 let ref;for(const p of [cab,hotel,tour,contact]){res=await submit(req('/api/enquiries','POST',p));assert.equal(res.status,201);const r=await res.json();assert.match(r.reference,/^HY-(CAB|HOTEL|TOUR|CONTACT)-[A-F0-9]{32}$/);if(p===cab)ref=r.reference;}
 res=await lookup(req('/api/track','POST',{reference:ref,phone:'1111111111'}));assert.equal(res.status,404);
 res=await lookup(req('/api/track','POST',{reference:ref,phone}));assert.equal(res.status,200);const row=await res.json();assert.equal(row.status,'New');assert.equal(row.name,undefined);assert.equal(row.phone,undefined);
 res=await adminUpdate(req('/api/admin/enquiries','PATCH',{reference:ref,status:'Confirmed'}));assert.equal(res.status,401);
 res=await login(req('/api/admin/login','POST',{email:process.env.ADMIN_EMAIL,password:'wrong'}));assert.equal(res.status,401);
 res=await login(req('/api/admin/login','POST',{email:process.env.ADMIN_EMAIL,password}));assert.equal(res.status,200);const header=res.headers.get('set-cookie');assert.match(header,/HttpOnly/);assert.match(header,/SameSite=Strict/);const token=header.split(';')[0];
 res=await adminList(req('/api/admin/enquiries?type=cab&q=Test','GET',undefined,token));assert.equal(res.status,200);const list=await res.json();assert.equal(list.items.length,1);assert.equal(list.items[0].name,common.name);
 res=await adminUpdate(req('/api/admin/enquiries','PATCH',{reference:ref,status:'invalid'},token));assert.equal(res.status,400);
 res=await adminUpdate(req('/api/admin/enquiries','PATCH',{reference:ref,status:'Quotation Sent'},token));assert.equal(res.status,200);
 res=await lookup(req('/api/track','POST',{reference:ref,phone}));assert.equal((await res.json()).status,'Quotation Sent');
 res=await logout(req('/api/admin/logout','POST',{},token));assert.equal(res.status,200);
 res=await adminList(req('/api/admin/enquiries','GET',undefined,token));assert.equal(res.status,401);
 res=await submit(req('/api/enquiries','POST',{...contact,details:{message:'x'.repeat(17000)}}));assert.equal(res.status,413);
});

test('car categories keep their routes, model lists and cab enquiry selections',async()=>{
  const {fleet}=await import('../src/lib/catalogue.ts');
  assert.deepEqual(fleet.map(c=>[c.id,c.name,c.tags]),[
    ['sedan','Sedan & Hatchback',['Hyundai Aura','Maruti Suzuki Dzire','Maruti Suzuki Swift']],
    ['suv','SUV',['Kia Sonet']],
    ['premium-cars','Premium & Family Cars',['Maruti Suzuki Ertiga','Toyota Innova Crysta','Toyota Innova Hycross','Kia Carens']],
    ['tempo-traveller','Tempo Traveller',[]]
  ]);
  for(const selected of [...fleet.map(c=>c.name),'Sedan','Premium Cars']){
    const data=validateEnquiry({...cab,selected,details:{...cab.details,vehiclePreference:selected}});
    assert.equal(data.details.vehiclePreference,selected);
    assert.equal(data.selected,selected);
  }
});

test('Tempo Traveller persists in cab, tour and consultation enquiries and WhatsApp templates',async()=>{
  const {buildParts,renderPart}=await import('../src/lib/server/whatsapp-templates.ts');
  const vehiclePreference='Tempo Traveller';
  const db=openDb(':memory:');
  try{
    for(const enquiry of [cab,tour,{...contact,details:{consultation:true,destination:'Manali',date:future,passengers:'4'}}]){
      const input=validateEnquiry({...enquiry,selected:enquiry===cab?vehiclePreference:enquiry.selected,details:{...enquiry.details,vehiclePreference}});
      const saved=await createEnquiry(db,input);
      const row=await db.prepare('SELECT details FROM enquiries WHERE reference=?').get(saved.reference);
      const details=JSON.parse(row.details);
      assert.match(details.vehiclePreference||details.message,/Tempo Traveller/);
      assert.match(renderPart(buildParts({...input,details},saved.reference,new Date().toISOString())[0]),/Tempo Traveller/);
    }
    assert.throws(()=>validateEnquiry({...tour,details:{...tour.details,vehiclePreference:'Unknown'}}));
    assert.equal(validateEnquiry({...tour,details:{...tour.details,vehiclePreference,cabRequired:'Not required'}}).details.vehiclePreference,undefined);
  }finally{db.close()}
});
