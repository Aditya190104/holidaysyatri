import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {packages,featuredPackages,allPackages} from '../src/lib/packages.ts';
import {destinations} from '../src/lib/catalogue.ts';

test('each destination has one featured package and priced itineraries retain local photos',()=>{
  assert.equal(new Set(packages.map(p=>p.slug)).size,packages.length);
  assert.equal(new Set(destinations.map(d=>d.name)).size,6);
  for(const d of destinations){
    const featured=featuredPackages.filter(p=>p.place===d.id);
    assert.equal(featured.length,1);
    assert.equal(featured[0].destination,d.name);
    assert.ok(allPackages.filter(p=>p.place===d.id).every(p=>p.destination===d.name));
    if('price' in featured[0])assert.ok(packages.filter(p=>p.place===d.id).length>=2);
  }
  for(const p of packages){
    assert.equal(p.itinerary.length,p.nights+1);
    assert.ok(p.price>=7999&&p.price<=25000);
    assert.ok(new URL(p.whatsapp).searchParams.get('text').includes(p.title));
    assert.ok(p.photos.length>=2);
    for(const [id] of p.photos) assert.ok(existsSync(new URL('../public/packages/'+id+'.webp',import.meta.url)));
  }
});

import {cardBadge,priceFor} from '../src/lib/package-offers.ts';

test('only verified, approved offers within the sale window display a discount',()=>{
  const trip=packages[0];
  const now=Date.parse('2027-01-02T00:00:00Z');
  const offer={status:'approved',verifiedOriginal:10000,finalPrice:7500,marginConfirmed:true,supplierConfirmed:true,sellingPriceConfirmed:true,
    starts:'2027-01-01T00:00:00Z',ends:'2027-01-03T00:00:00Z',terms:'Test only'};
  for(const percent of [18,20,25,30]){
    const rate=priceFor(trip,now,{...offer,finalPrice:10000-percent*100});
    assert.equal(rate.badge,percent+'% OFF');
    assert.equal(rate.big,percent===30);
    assert.equal(rate.original,'₹10,000');
  }
  assert.equal(priceFor(trip,now,{...offer,verifiedOriginal:7999,finalPrice:6559.18}).badge,'18% OFF');
  assert.equal(priceFor(trip,now,{...offer,upTo:true,finalPrice:7000}).badge,'Up to 30% OFF');
  for(const patch of [{status:'draft'},{supplierConfirmed:false},{sellingPriceConfirmed:false},{finalPrice:7499},{marginConfirmed:false},{verifiedOriginal:0},{terms:''},{ends:offer.starts},{starts:offer.ends}]){
    const result=priceFor(trip,now,{...offer,...patch});
    assert.equal(result.badge,'');
    assert.equal(result.original,'');
    assert.equal(result.price,trip.price);
  }
});

test('all campaign previews leave indicative prices unchanged',()=>{
  const featured=packages.filter(t=>t.proposedDiscount);
  assert.deepEqual(featured,packages);
  assert.deepEqual(Object.fromEntries(featured.map(t=>[t.title,t.proposedDiscount])),{
    'Ridge Weekend':18,'Mountain Escape':20,'Meadow Break':25,'Dal Lake Days':30,
    'Heritage Hills':18,'Cedars & Valleys':20,'Pine Trails':18,'Gardens & Lakes':20,'Lake Retreat':25
  });
  for(const t of featured){
    const rate=priceFor(t,0);
    assert.equal(rate.amount,t.amount);
    assert.equal(rate.original,'');
    assert.equal(rate.badge,'');
  }
});

test('all nine cards show their catalogue badge without device or hostname checks',()=>{
  assert.equal(packages.length,9);
  for(const trip of packages){
    const rate=priceFor(trip,0);
    const badge=cardBadge(trip,rate);
    assert.equal(badge.badge,trip.proposedDiscount+'% OFF');
    assert.equal(badge.big,trip.proposedDiscount===30);
    assert.equal(cardBadge({...trip,cardDiscount:undefined},rate).badge,'');
    assert.equal(rate.price,trip.price);
    const active={...rate,badge:'20% OFF',big:false};
    assert.equal(cardBadge(trip,active),active);
  }
});

test('six featured cards keep the first four prices and separate proposed estimates',async()=>{
  const {featuredPackages,customPackages,allPackages,badgeFields}=await import('../src/lib/packages.ts');
  const {consultationDetails}=await import('../src/lib/consultation.ts');
  assert.deepEqual(featuredPackages,[...packages.slice(0,4),...customPackages]);
  assert.equal(featuredPackages.length,6);
  assert.equal(new Set(allPackages.map(t=>t.slug)).size,11);
  assert.deepEqual(customPackages.map(t=>[t.destination,t.duration,t.proposedPrice]),[
    ['Kasol','3 days / 2 nights',6999],['Manikaran Sahib','2 days / 1 night',5499]
  ]);
  for(const t of customPackages){
    for(const key of ['price','hotel','meals','itinerary'])assert.ok(!(key in t));
    const percent=t.place==='kasol'?18:20;
    assert.deepEqual(cardBadge(t,null),{badge:percent+'% OFF',big:false});
    const draft={...t,...badgeFields({percent,status:'draft'}),draftDiscount:percent};
    assert.equal(cardBadge(draft,null).badge,'');
    assert.deepEqual(cardBadge(draft,null,true),{badge:percent+'% OFF',big:false});
    const approved={...t,...badgeFields({percent,status:'approved'})};
    assert.deepEqual(cardBadge(approved,null),{badge:percent+'% OFF',big:false});
    const chat=new URL(t.whatsapp);
    assert.equal(chat.origin+chat.pathname,'https://wa.me/918803200035');
    assert.ok(chat.searchParams.get('text').includes(t.title));
    assert.ok(chat.searchParams.get('text').includes(t.duration));
    assert.ok(existsSync(new URL('../public/packages/'+t.photos[0][0]+'.webp',import.meta.url)));
    const data={packageId:t.slug,destination:t.destination,passengers:'2',date:'2099-04-05'};
    const build=d=>consultationDetails(d,'9876543210','qa@example.invalid');
    assert.ok(build(data).message.includes(t.title));
    assert.ok(build(data).message.includes(t.duration));
    assert.throws(()=>build({...data,destination:'Manali'}));
  }
});

test('each day follows its package route and keeps custom plans separate from included services',()=>{
  const routes={
    'ridge-weekend':['Christ Church','Viceregal Lodge'],
    'heritage-hills':['Christ Church','Viceregal Lodge','Lakkar Bazaar'],
    'mountain-escape':['Mall','Solang','Hadimba'],
    'cedars-and-valleys':['Mall','Solang','Hadimba','Vashisht'],
    'meadow-break':['Gandhi Chowk','Khajjiar'],
    'pine-trails':['Gandhi Chowk','Khajjiar','Panchpula','Kalatop'],
    'dal-lake-days':['Dal Lake','Nishat','Jamia Masjid'],
    'gardens-and-lakes':['Dal Lake','Nishat','Jamia Masjid','Pari Mahal','Nigeen'],
    'lake-retreat':['Dal Lake','shikara','Jamia Masjid','Pari Mahal','Nigeen']
  };
  const descriptions=new Set();
  for(const t of allPackages){
    const days=t.itinerary??t.plan;
    assert.equal(days.length,t.nights+1,t.slug);
    assert.ok(t.intro.includes(t.destination.split(' & ')[0]),t.slug);
    for(const [heading,body] of days){
      assert.ok(heading && body && !descriptions.has(body),t.slug);
      descriptions.add(body);
      for(const d of destinations.filter(d=>d.id!==t.place)){
        assert.ok(!(heading+' '+body).includes(d.name.split(' & ')[0]),t.slug);
      }
    }
    if(!t.itinerary){
      assert.ok(days.every(([,body])=>/ask|confirm/i.test(body)));
      continue;
    }
    assert.equal(routes[t.slug].length,t.nights);
    routes[t.slug].forEach((stop,i)=>assert.ok(days[i].join(' ').includes(stop),t.slug+' '+stop));
    for(const day of [days[0],days.at(-1)])assert.ok(day[1].includes(t.pickup),t.slug);
    const copy=days.flat().join(' ');
    assert.equal(/shikara/i.test(copy),t.upgraded);
    assert.equal(/airport/i.test(copy),t.place==='srinagar');
    assert.equal(/dinner/i.test(copy),t.meals.includes('dinner'));
    assert.match(days.at(-1)[1],/breakfast/i);
  }
});
