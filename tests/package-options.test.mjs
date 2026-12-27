import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getDb,createSession} from '../src/lib/server/db.ts';
import {packageOptions,packagePhoto,savePackageOption,submit} from '../src/lib/server/http.ts';
import {options,applyPackage} from '../src/lib/server/package-options.ts';
import {allPackages} from '../src/lib/packages.ts';
import {meals,tiers,calculate,starting} from '../src/lib/package-options.ts';

const origin='http://localhost:3458';
process.env.APP_ORIGIN=origin;
process.env.DB_PATH=':memory:';
process.env.WHATSAPP_ENABLED='false';
const db=getDb(), cookie='hy_session='+await createSession(db);
async function save(fields,token=cookie,photo=false){
  const data=new FormData();
  for(const [key,val] of Object.entries(fields))data.set(key,val);
  if(photo)data.set('photos',new Blob([readFileSync('public/hotels/manali/bedroom.webp')]),'test.webp');
  return savePackageOption(new Request(origin,{method:'POST',body:data,headers:{cookie:token,origin,'content-length':'250000'}}));
}
function request(trip,o,m,price){
  return {packageId:trip.slug,tier:o.tier,version:o.version,vehicle:'SUV',meal:m,price,base:starting(trip)};
}
function enquiry(t){
  return {type:'tour',selected:t.destination,name:'Sample guest',phone:'9999999999',consent:true,
    details:{date:'2099-01-02',passengers:'3',destination:t.destination,pickup:'Test',days:'3',
      travelCategory:'Family',hotelRequired:'Required',cabRequired:'Required'}};
}
function send(t,customization){
  return submit(new Request(origin,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({...enquiry(t),customization})}));
}

test('private drafts, disabled options, version checks and per-package photos',async()=>{
  const t=allPackages.find(t=>t.slug==='mountain-escape');
  const data={version:"estimate-v1",slug:t.slug,tier:tiers[0],name:'Test hotel',hotel:'0',[meals[1]]:'0'};
  assert.equal((await save(data,'')).status,401);
  assert.equal((await packageOptions(new Request(origin+'?admin=1'))).status,401);
  const initial=(await options(db,t.slug))[0];
  assert.equal(calculate(t.price,initial,meals[0]).price,3000);
  const response=await save(data,cookie,true);
  const draft=(await response.json()).items[0];
  const photo=()=>packagePhoto(new Request(origin),{params:Promise.resolve({id:draft.photos[0]})});
  assert.equal((await photo()).status,401);
  assert.deepEqual((await options(db,t.slug)).map(o=>o.tier),tiers.slice(1));
  assert.ok((await options(db,t.slug)).every(o=>o.version==='estimate-v1'&&!o.photos.length&&!o.name));
  assert.equal((await save(data)).status,409);
  assert.equal((await save({...data,version:draft.version,enabled:'on'})).status,200);
  assert.equal((await photo()).status,200);
  const published=(await options(db,t.slug))[0];
  assert.equal((await send(t,request(t,published,meals[0],null))).status,409);
  assert.equal((await send(t,request(t,published,meals[1],1))).status,409);
  assert.equal((await send(t,request(t,draft,meals[1],t.price))).status,409);
  const result=await (await send(t,request(t,published,meals[1],t.price))).json();
  assert.equal(result.saved,true);
  const row=db.prepare('SELECT details FROM enquiries WHERE reference=?').get(result.reference);
  const d=JSON.parse(row.details);
  assert.equal(d.hotelName,'Test hotel');
  assert.equal(Number(d.totalINR),t.price*3);
  assert.equal(d.transport,'SUV');
  const notification=db.prepare('SELECT params FROM whatsapp_outbox WHERE reference=?').get(result.reference);
  assert.match(notification.params,/Mountain Escape.*Test hotel.*Breakfast Included.*SUV.*28,497/);
});

test('every package, tier and meal uses whole-trip deltas exactly once',async()=>{
  for(const [i,t] of allPackages.entries()){
    for(const [j,tier] of tiers.entries()){
      const previous=(await options(db,t.slug,true)).find(o=>o.tier===tier);
      const response=await save({slug:t.slug,tier,version:previous?.version??'',enabled:'on',hotel:String(i+j*100),extra:'10',
        [meals[0]]:'-100',[meals[1]]:'0',[meals[2]]:'200'});
      assert.equal(response.status,200);
      const option=(await options(db,t.slug)).find(o=>o.tier===tier);
      for(const [k,m] of meals.entries()){
        const price=starting(t)+i+j*100+10+[-100,0,200][k];
        assert.equal(calculate(starting(t),option,m).price,price);
        const input=enquiry(t);
        const selection={...request(t,option,m,price),vehicle:'Tempo Traveller'};
        assert.equal(await applyPackage(db,input,selection),true);
        assert.equal(input.details.transport,selection.vehicle);
        assert.match(input.details.breakdown,/Transport preference: Tempo Traveller/);
        assert.equal(Number(input.details.totalINR),price*3);
        assert.equal(input.details.duration,t.duration);
      }
    }
  }
});
