// Read-only audit. Run against a local production build or an approved deployment.
import {allPackages} from '../src/lib/packages.ts';
import {guides} from '../src/lib/destination-guides.ts';
import {origin} from '../src/lib/seo.ts';
import assert from 'node:assert/strict';

const host=process.argv[2]||'http://127.0.0.1:3496';
const get=path=>fetch(host+path,{redirect:'manual'});
const failed=[];
async function check(label,run){
  try{await run()}catch(e){failed.push(label+' '+e.message.slice(0,140))}
}
const robots=await (await get('/robots.txt')).text();
assert.match(robots,/Allow: \//);
assert.doesNotMatch(robots,/Disallow: \/\s/);
assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
const xml=await (await get('/sitemap.xml')).text();
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(new Set(urls).size,urls.length);
const titles=new Set(),descriptions=new Set(),links=new Set();
for(const slug of [...Object.keys(guides),...allPackages.map(t=>t.slug)])assert.ok(urls.includes(origin+'/packages/'+slug));
for(const url of urls){
  const path=new URL(url).pathname;
  await check(path,async()=>{
    const r=await get(path);
    assert.equal(r.status,200);
    assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/);
    const html=(await r.text()).replace(/<script(?! type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/g,'');
    const field=regexp=>html.match(regexp)?.[1];
    for(const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g))links.add(m[1]);
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'H1 count');
    assert.ok(!html.includes('noindex'),'noindex');
    assert.equal(field(/rel="canonical" href="([^"]+)/),url.replace(/\/$/,''));
    assert.equal(field(/property="og:url" content="([^"]+)/),url.replace(/\/$/,''));
    for(const prop of ['image','description','title'])assert.ok(html.includes('property="og:'+prop+'"'),'Open Graph '+prop);
    const title=field(/<title>(.*?)<\/title>/);
    const description=field(/name="description" content="([^"]+)/);
    assert.ok(title&&!titles.has(title),'missing or duplicate title');
    assert.ok(description&&!descriptions.has(description),'missing or duplicate description');
    titles.add(title);descriptions.add(description);
    if(!path.startsWith('/packages/'))return;
    const data=[...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(m=>JSON.parse(m[1]));
    assert.equal(data.find(d=>d['@type']==='BreadcrumbList')?.itemListElement.at(-1).item,url);
    const slug=path.split('/')[2];
    for(const trip of allPackages.filter(t=>t.place===slug||t.slug===slug)){
      const price='price' in trip?trip.price:trip.proposedPrice;
      assert.ok(html.includes('₹'+price.toLocaleString('en-IN')),'price');
      assert.ok(html.includes('wa.me/918803200035'),'WhatsApp');
      if(trip.place===slug){
        assert.ok(html.includes('href="/packages/'+trip.slug+'"'),'details');
        assert.ok(html.includes('Customize Package'),'customization');
      }
    }
  });
}
for(const url of urls.filter(u=>u.includes('/packages/')))assert.ok(links.has(new URL(url).pathname),'No incoming link '+url);
for(const id of Object.keys(guides))await check('Redirect '+id,async()=>{
 const r=await get('/destinations/'+id);
 assert.equal(r.status,308);
 assert.equal(new URL(r.headers.get('location'),host).pathname,'/packages/'+id);
});
for(const path of ['/admin','/track-booking','/demo-enquiries','/blogs'])await check(path,async()=>{
 assert.ok(!urls.includes(origin+path));
 assert.ok((await (await get(path)).text()).includes('noindex'));
});
for(const path of ['/unknown-test','/packages/unknown-test','/destinations/unknown-test'])await check(path,async()=>assert.equal((await get(path)).status,404));
console.log(urls.length,'sitemap pages,',titles.size,'unique validated titles,',failed.length,'failures',failed);
if(failed.length)process.exitCode=1;
