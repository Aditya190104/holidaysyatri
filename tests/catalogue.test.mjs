import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vehicles} from '../src/lib/vehicles.ts';
import {fleet,hotels,destinations,tours,destinationPhotos} from '../src/lib/catalogue.ts';
import {pages} from '../src/lib/pages.ts';
const manifest=JSON.parse(readFileSync(new URL('../src/lib/photos.json',import.meta.url)));
test('approved catalogue categories and order',()=>{
 for(const [group,ids] of [[fleet,['sedan','suv','premium-cars','tempo-traveller']],[hotels,['budget-hotels','family-hotels','luxury-hotels','mountain-stay']],[destinations,['manali','shimla','dalhousie','srinagar','kasol','manikaran-sahib']],[tours,['family-holidays','honeymoon','adventure','weekend']]]){assert.deepEqual(group.map(x=>x.id),ids);for(const x of group){assert.ok(vehicles[x.photo]||manifest[x.photo]||destinationPhotos[x.photo]);assert.ok(x.description);}}
});
test('all public Phase 1 sections and photo credits preserved',()=>{for(const section of ['about','cab-services','fleet','hotels','destinations','tour-packages','trip-planner','routes','gallery','blogs','contact','faqs','track-booking','privacy-policy','terms','demo-enquiries','photo-credits'])assert.ok(pages[section]);});
test('manifest photo sources have matching IDs and HTTPS URLs',()=>{for(const [name,photo] of Object.entries(manifest)){assert.match(photo.url,new RegExp(`^https://images\\.pexels\\.com/photos/${photo.id}/pexels-photo-${photo.id}\\.jpeg`),name);assert.ok(photo.source.endsWith(`-${photo.id}/`));assert.ok(photo.alt);}});
test('approved logo asset is a PNG',()=>{const bytes=readFileSync(new URL('../public/assets/approved-logo.png',import.meta.url));assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');});
