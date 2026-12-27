import test from 'node:test';
import assert from 'node:assert/strict';
import {destinations} from '../src/lib/catalogue.ts';
import {allPackages} from '../src/lib/packages.ts';
import {guides} from '../src/lib/destination-guides.ts';
import {indexingEnabled} from '../src/lib/seo.ts';
import {recordAction} from '../src/lib/server/actions.ts';

test('destination guides cover the catalogue without shadowing any itinerary slug',()=>{
  assert.deepEqual(Object.keys(guides).sort(),destinations.map(d=>d.id).sort());
  for(const id of Object.keys(guides))assert.ok(allPackages.some(t=>t.place===id));
  for(const trip of allPackages){
    assert.ok(guides[trip.place]);
    assert.ok(!Object.hasOwn(guides,trip.slug));
    assert.equal((trip.itinerary??trip.plan).length,trip.nights+1);
  }
});
test('production indexing defaults on, preview stays blocked and opt-out wins',()=>{
  assert.equal(indexingEnabled({VERCEL_ENV:'production'}),true);
  assert.equal(indexingEnabled({VERCEL_ENV:'production',ALLOW_INDEXING:'false'}),false);
  assert.equal(indexingEnabled({VERCEL_ENV:'preview',ALLOW_INDEXING:'true'}),false);
  assert.equal(indexingEnabled({}),false);
});
test('analytics exclude identifiers, admin paths, unknown input and privacy opt-outs',t=>{
  const log=t.mock.method(console,'info',()=>{});
  const request=headers=>new Request('https://example.org',{headers});
  recordAction(request({}),'whatsapp_click','/packages/manali');
  recordAction(request({}),'whatsapp_click','/cab-service-ludhiana');
  recordAction(request({}),'whatsapp_click','/packages/manali?email=private');
  recordAction(request({}),'whatsapp_click','/admin');
  recordAction(request({dnt:'1'}),'enquiry_saved','/packages');
  recordAction(request({'sec-gpc':'1'}),'whatsapp_click','/packages');
  assert.deepEqual(log.mock.calls.map(c=>c.arguments),[
    ['[travel-action]','whatsapp_click','/packages/manali'],
    ['[travel-action]','whatsapp_click','/cab-service-ludhiana'],
    ['[travel-action]','whatsapp_click','other']
  ]);
});
