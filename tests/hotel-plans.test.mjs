import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createSession,getDb} from '../src/lib/server/db.ts';
import {saveHotel,listHotels,hotelImage,submit} from '../src/lib/server/http.ts';
import {plans,nightlyRate} from '../src/lib/hotel-plans.ts';

const origin='http://localhost:3408';
process.env.APP_ORIGIN=origin;
process.env.DB_PATH=':memory:';
process.env.WHATSAPP_ENABLED='false';
const db=getDb();
const cookie='hy_session='+await createSession(db);
const property={name:'Test property',category:'Family Hotels',destination:'Shimla',base:'1800',lunch:'600',allMeals:'1100'};
function save(fields,auth=cookie,photo=false){
  const body=new FormData();
  for(const [k,v] of Object.entries({...property,...fields}))body.set(k,v);
  if(photo)body.set('photo',new Blob([readFileSync('public/hotels/shimla/bedroom.webp')]),'room.webp');
  return saveHotel(new Request(origin+'/api/hotels',{method:'POST',body,headers:{origin,cookie:auth,'content-length':'200000'}}));
}
const details={date:'2099-10-01',checkout:'2099-10-02',passengers:'2',children:'0',rooms:'1',hotelPreference:property.category,destination:property.destination};
function enquire(patch){
  return submit(new Request(origin+'/api/enquiries',{method:'POST',headers:{origin,'content-type':'application/json'},
    body:JSON.stringify({name:'Test guest',phone:patch.hotelId?'9999999999':'9999999998',consent:true,type:'hotel',details:{...details,...patch}})}));
}

test('hotel admin requires authentication, validates rates and preserves the photo on updates',async()=>{
  assert.equal((await save({},'')).status,401);
  assert.equal((await save({allMeals:'300'})).status,400);
  assert.equal((await save({base:'-1'})).status,400);
  const result=await save({},cookie,true);
  assert.equal(result.status,200);
  const [hotel]=(await result.json()).items;
  assert.deepEqual(plans.map(p=>nightlyRate(hotel,p)),[1800,2400,2900]);
  assert.equal((await save({})).status,409);
  const update=await save({id:hotel.id,lunch:'',base:'1900'});
  const [updated]=(await update.json()).items;
  assert.deepEqual(plans.map(p=>nightlyRate(updated,p)),[1900,null,3000]);
  assert.equal(updated.photoVersion,hotel.photoVersion);
  const image=await hotelImage(new Request(origin),{params:Promise.resolve({id:hotel.id})});
  assert.equal(image.headers.get('content-type'),'image/webp');
  assert.ok((await image.arrayBuffer()).byteLength>0);
});

test('hotel enquiries reject stale or disabled plans and save an independent verified WhatsApp summary',async()=>{
  const [hotel]=(await (await listHotels()).json()).items;
  const request={hotelId:hotel.id,planId:'allMeals',nightlyPrice:'3000',hotelName:'Spoofed'};
  for(const patch of [{nightlyPrice:'2900'},{planId:'lunch'},{destination:'Kasol'},{hotelId:'missing'}]){
    assert.equal((await enquire({...request,...patch})).status,409);
  }
  const saved=await (await enquire(request)).json();
  assert.equal(saved.saved,true);
  assert.match(saved.reference,/^HY-HOTEL-/);
  assert.equal((await (await enquire(request)).json()).reference,saved.reference);
  const row=db.prepare('SELECT details FROM enquiries WHERE reference=? AND type=?').get(saved.reference,'hotel');
  const stored=JSON.parse(row.details);
  assert.equal(stored.hotelName,property.name);
  assert.equal(stored.mealPlan,'All Meals Included');
  assert.equal(stored.indicativeRate,'₹3,000 per person per night');
  const alert=db.prepare('SELECT params FROM whatsapp_outbox WHERE reference=?').get(saved.reference);
  assert.match(alert.params,/Test property.*All Meals Included.*₹3,000/);
});

test('unpriced preferences stay quote-only and database failures never return saved',async()=>{
  const request={planId:'lunch'};
  const result=await (await enquire(request)).json();
  const row=db.prepare('SELECT details FROM enquiries WHERE reference=?').get(result.reference);
  assert.equal(JSON.parse(row.details).indicativeRate,'Quote on request');
  db.exec("CREATE TRIGGER reject_save BEFORE INSERT ON enquiries BEGIN SELECT RAISE(ABORT,'test'); END");
  try{
    const response=await enquire({planId:'room'});
    assert.equal(response.status,503);
    assert.equal((await response.json()).saved,undefined);
  }finally{db.exec('DROP TRIGGER reject_save');}
});
