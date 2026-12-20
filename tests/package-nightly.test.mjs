import test from 'node:test';
import assert from 'node:assert/strict';
import {allPackages} from '../src/lib/packages.ts';
import {tiers,meals,starting,calculate} from '../src/lib/package-options.ts';
import {parseOption,applyPackage,options} from '../src/lib/server/package-options.ts';
import {openDb,createEnquiry} from '../src/lib/server/db.ts';

function formFor(t,tier,unit){
  const form=new FormData();
  for(const [k,v] of Object.entries({slug:t.slug,tier,enabled:'on',model:'nightly',unit,
    maximum:2000,nightly:1000+tiers.indexOf(tier)*200+allPackages.indexOf(t)*10,core:3000,taxi:400,other:30,
    breakfast:80,lunch:120,dinner:150,breakfasts:t.nights,lunches:1,dinners:t.nights}))form.set(k,String(v));
  meals.forEach(m=>form.append('active',m));
  return form;
}

test('nightly costs replace bundled price across all packages, tiers, meals and both occupancy bases',async ()=>{
 const db=openDb(':memory:');
 try{
  for(const t of allPackages)for(const tier of tiers)for(const unit of ['room','person']){
    const form=formFor(t,tier,unit);
    const {config}=parseOption(form);
    db.prepare('INSERT OR REPLACE INTO package_options VALUES(?,?,?,?)').run(t.slug,tier,JSON.stringify(config),'test');
    const option=(await options(db,t.slug)).find(o=>o.tier===tier);
    for(const [i,meal] of meals.entries()){
      const base=starting(t);
      const lodging=Number(form.get('nightly'))*t.nights*(unit==='room'?2:3);
      const food=[0,80*t.nights,230*t.nights+120][i];
      const expected=lodging+(3430+food)*3;
      const q=calculate(base,option,meal,3);
      assert.equal(q.total,expected);
      assert.equal(q.price,Math.round(expected*100/3)/100);
      assert.equal(calculate(base+999,option,meal,3).total,expected);
      const input={type:'tour',selected:t.destination,name:'Sample',phone:'9999999999',email:'',
        details:{destination:t.destination,passengers:'3',date:'2099-01-01',travelCategory:'Family'}};
      assert.ok(await applyPackage(db,input,{base,tier,meal,packageId:t.slug,price:q.price,priceMax:q.priceMax,vehicle:'SUV',version:'test'}));
      assert.equal(Number(input.details.totalINR),expected);
      assert.equal(Number(input.details.mealTotalINR),3*food);
      assert.equal(Number(input.details.hotelTotalINR),lodging);
      if(i===2&&unit==='room'&&tier===tiers[0]){
        const {reference}=await createEnquiry(db,input);
        const parts=db.prepare('SELECT params FROM whatsapp_outbox WHERE reference=? ORDER BY part').all(reference).map(r=>r.params).join('');
        for(const word of ['Taxi','Dinner','Lunch','Breakfast','SUV',t.title])assert.ok(parts.includes(word));
        const saved=db.prepare('SELECT details FROM enquiries WHERE reference=?').get(reference);
        assert.equal(Number(JSON.parse(saved.details).totalINR),expected);
      }
    }
  }
 }finally{db.close();}
});

test('missing charges prevent publication and disabled meals cannot be priced',()=>{
 const form=formFor(allPackages[0],tiers[0],'room');
 form.delete('lunch');
 assert.throws(()=>parseOption(form));
 form.delete('active');form.append('active',meals[0]);
 const {config}=parseOption(form);
 assert.equal(calculate(7999,config,meals[0]).meal,0);
 assert.equal(calculate(7999,config,meals[2]),null);
 form.set('nightly','-1');
 assert.throws(()=>parseOption(form));
});
