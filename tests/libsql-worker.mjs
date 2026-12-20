import {mock} from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '@libsql/client';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {tiers,meals} from '../src/lib/package-options.ts';

const path=process.env.DB_PATH,origin=process.env.APP_ORIGIN;
assert.equal(process.env.TURSO_AUTH_TOKEN,'fixture');
assert.equal(process.env.WHATSAPP_ENABLED,'false');
const exportsForTest={createClient:()=>createClient({url:pathToFileURL(path).href})};
mock.module('@libsql/client',{namedExports:exportsForTest});
const {getDb,createSession}=await import('../src/lib/server/db.ts');
const {packageOptions,savePackageOption,submit,lookup,adminList,packagePhoto}=await import('../src/lib/server/http.ts');
const db=getDb();
const post=body=>new Request(origin,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
const phone='9876543210',slug='mountain-escape';
try{
  if(process.argv[2]==='write'){
    const cookie='hy_session='+await createSession(db);
    const form=new FormData();
    for(const [k,v] of Object.entries({slug,tier:tiers[0],version:'estimate-v1',enabled:'on',model:'nightly',unit:'person',nightly:'1234',maximum:'1765',active:meals[0]}))form.set(k,v);
    form.set('photos',new Blob([readFileSync('public/hotels/manali/bedroom.webp')]),'test.webp');
    const save=()=>savePackageOption(new Request(origin,{method:'POST',headers:{origin,cookie,'content-length':'250000'},body:form}));
    assert.equal((await save()).status,200);
    assert.equal((await save()).status,409);
    const response=await submit(post({type:'contact',name:'Test Guest',phone,consent:true,details:{message:'Please call about the trip.'}}));
    assert.equal(response.status,201);
    writeFileSync(path+'.json',JSON.stringify({cookie,reference:(await response.json()).reference}));
  }else{
    const {cookie,reference}=JSON.parse(readFileSync(path+'.json','utf8'));
    const request=new Request(origin+'?slug='+slug,{headers:{cookie}});
    const option=(await (await packageOptions(request)).json()).items[0];
    assert.equal(option.costs.nightly,1234);
    assert.equal(option.costs.maximum,1765);
    assert.equal(option.photos.length,1);
    const image=await packagePhoto(request,{params:Promise.resolve({id:option.photos[0]})});
    assert.equal(image.status,200);
    assert.ok((await image.arrayBuffer()).byteLength>100);
    assert.equal((await (await lookup(post({reference,phone}))).json()).reference,reference);
    assert.equal((await (await adminList(request)).json()).items[0].reference,reference);
  }
}finally{db.close()}
