import assert from 'node:assert/strict';
import {statSync,readdirSync} from 'node:fs';
import test from 'node:test';
import {collections,galleryPaths} from '../src/lib/gallery.ts';

const files=album=>album.photos.map(photo=>photo.src);
const asset=src=>new URL('../public'+src,import.meta.url);

test('each hotel album contains its complete original star folder in order',()=>{
  const albums=collections.find(c=>c.slug==='hotels').albums;
  assert.deepEqual(albums.map(a=>a.slug),['budget','comfort','luxury']);
  albums.forEach((album,i)=>{
    const dir='/hotels/examples/'+(i+2)+'-star/';
    const names=readdirSync(asset(dir)).filter(name=>name.endsWith('.jpg')).sort();
    assert.equal(names.length,[7,8,6][i]);
    assert.deepEqual(files(album),names.map(name=>dir+name));
  });
});

test('vehicle albums use only the matching local fleet photos',()=>{
  const albums=collections.find(c=>c.slug==='cars').albums;
  assert.deepEqual(Object.fromEntries(albums.map(a=>[a.slug,files(a)])),{
    sedan:['/fleet/white-dzire.webp','/fleet/dzire.webp'],
    suv:['/fleet/sonet.webp'],
    'premium-cars':['/fleet/white-innova-crysta.webp','/fleet/white-ertiga.webp','/fleet/innova-crysta.webp'],
    'tempo-traveller':['/fleet/tempo-side.webp','/fleet/tempo-front.webp','/fleet/tempo-angle.webp']
  });
});

test('gallery paths are distinct and every photo exists with descriptive text',()=>{
  assert.equal(new Set(galleryPaths.map(path=>path.join('/'))).size,9);
  const photos=collections.flatMap(c=>c.albums.flatMap(a=>a.photos));
  assert.equal(new Set(photos.map(p=>p.src)).size,30);
  for(const {src,alt} of photos){
    assert.ok(statSync(asset(src)).size>0,src);
    assert.ok(alt.trim(),src);
  }
});
