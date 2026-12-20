import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openDb,createEnquiry} from '../src/lib/server/db.ts';
import {options,applyPackage,parseOption} from '../src/lib/server/package-options.ts';
import {allPackages} from '../src/lib/packages.ts';
import {calculate,meals,starting,tiers} from '../src/lib/package-options.ts';

test('all seeded package ranges include each serving once, with both bounds saved and sent',async ()=>{
 const db=openDb(':memory:');
 try{
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM package_options').get().n,allPackages.length*3);
  for(const t of allPackages){
    const rows=await options(db,t.slug);
    assert.deepEqual(rows.map(o=>o.tier),tiers);
    for(const option of rows){
      const c=option.costs;
      assert.ok(c.nightly>0&&c.maximum>c.nightly);
      assert.equal(c.unit,'person');
      for(const n of [2,3,10,100])for(const [idx,meal] of meals.entries()){
        const cost=[0,c.breakfast,c.breakfast+c.lunch+c.dinner][idx];
        const low=(c.nightly+cost)*t.nights,high=(c.maximum+cost)*t.nights;
        const base=starting(t);
        const q=calculate(base,option,meal,n);
        assert.deepEqual([q.price,q.priceMax,q.total,q.totalMax],[low,high,low*n,high*n]);
        const data={type:'tour',selected:t.destination,name:'Sample',phone:'9999999999',email:'',
          details:{date:'2099-01-01',passengers:String(n),destination:t.destination,travelCategory:'Family'}};
        const raw={packageId:t.slug,tier:option.tier,version:option.version,vehicle:'SUV',meal,price:low,priceMax:high,base};
        assert.equal(await applyPackage(db,data,{...raw,priceMax:high+1}),false);
        assert.equal(await applyPackage(db,data,raw),true);
        assert.equal(Number(data.details.totalMaxINR),high*n);
        if(n===3){
          const result=await createEnquiry(db,data);
          const parts=db.prepare('SELECT params FROM whatsapp_outbox WHERE reference=? ORDER BY part').all(result.reference).map(r=>r.params).join('');
          assert.ok(parts.includes('Taxi pending confirmation')&&parts.includes(meal)&&parts.includes((high*n).toLocaleString('en-IN')));
        }
      }
    }
  }
 }finally{db.close();}
});
test('configured charges and disabled categories survive database reopen',async ()=>{
 const dir=mkdtempSync(join(tmpdir(),'hy-prices-')),path=join(dir,'test.sqlite');
 let db=openDb(path);
 try{
   const t=allPackages[0],form=new FormData();
   for(const [key,val] of Object.entries({slug:t.slug,tier:tiers[0],enabled:'on',model:'nightly',unit:'person',nightly:1200,maximum:1000,core:500,taxi:200,other:50,active:meals[0]}))form.set(key,String(val));
   assert.throws(()=>parseOption(form));
   form.set('maximum','1600');
   const {config}=parseOption(form);
   const update=db.prepare('UPDATE package_options SET config=? WHERE slug=? AND tier=?');
   update.run(JSON.stringify(config),t.slug,tiers[0]);
   update.run(JSON.stringify({...config,tier:tiers[1],enabled:false}),t.slug,tiers[1]);
   db.close();db=openDb(path);
   const rows=await options(db,t.slug);
   assert.equal(rows.length,2);
   const q=calculate(starting(t),rows[0],meals[0],3);
   assert.deepEqual([q.total,q.totalMax],[9450,11850]);
   assert.equal(calculate(starting(t),rows[0],meals[1]),null);
 }finally{db.close();rmSync(dir,{recursive:true,force:true});}
});
