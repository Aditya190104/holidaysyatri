import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {packages} from '../src/lib/packages.ts';
import {destinations} from '../src/lib/catalogue.ts';

test('approved destinations have multiple complete itineraries and local photos',()=>{
  assert.equal(new Set(packages.map(p=>p.slug)).size,packages.length);
  for(const d of destinations) assert.ok(packages.filter(p=>p.destination===d.name).length>=2);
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

test('public mobile cards and local previews show confirmed badges without changing prices or desktop',()=>{
  assert.equal(packages.length,9);
  for(const trip of packages){
    const rate=priceFor(trip,0);
    const local=cardBadge(trip,rate,true);
    assert.equal(local.badge,trip.proposedDiscount+'% OFF');
    assert.equal(local.big,trip.proposedDiscount===30);
    assert.deepEqual(cardBadge(trip,rate,false,true),local);
    assert.equal(cardBadge({...trip,mobileDiscount:undefined},rate,false,true).badge,'');
    assert.equal(cardBadge(trip,rate,false).badge,'');
    assert.equal(rate.price,trip.price);
    const active={...rate,badge:'20% OFF',big:false};
    assert.equal(cardBadge(trip,active,true),active);
    assert.equal(cardBadge(trip,active,false),active);
    assert.equal(cardBadge(trip,active,false,true),active);
  }
});
