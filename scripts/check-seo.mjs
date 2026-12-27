// Read-only audit. Run against a local production build or an approved deployment.
import {allPackages} from '../src/lib/packages.ts';
import {fleet,destinations} from '../src/lib/catalogue.ts';
import {guides} from '../src/lib/destination-guides.ts';
import {origin,brand,homeSeoTitle} from '../src/lib/seo.ts';
import {businessPhone,businessLocation,ludhianaWhatsApp} from '../src/lib/business.ts';
import {readFile} from 'node:fs/promises';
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
assert.ok(urls.includes(origin+'/cab-service-ludhiana'));
assert.ok(urls.includes(origin+'/himachal-tour-packages'));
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
    assert.equal(field(/rel="canonical" href="([^"]+)/),url);
    assert.equal(field(/property="og:url" content="([^"]+)/),url.replace(/\/$/,''));
    for(const prop of ['image','description','title'])assert.ok(html.includes('property="og:'+prop+'"'),'Open Graph '+prop);
    const title=field(/<title>(.*?)<\/title>/);
    const description=field(/name="description" content="([^"]+)/);
    assert.ok(title&&!titles.has(title),'missing or duplicate title');
    assert.ok(description&&!descriptions.has(description),'missing or duplicate description');
    titles.add(title);descriptions.add(description);
    const data=[...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(m=>JSON.parse(m[1]));
    for(const [image] of html.matchAll(/<img\b[^>]*>/g))assert.match(image,/\salt="/,'missing image alt');
    if(path==='/cab-services'||path==='/hotels'||path==='/cab-service-ludhiana'){
      const service=data.find(node=>node['@type']==='Service');
      assert.equal(service?.url,url);
      assert.equal(service.provider['@id'],origin+'/#organization');
      assert.ok(html.includes('wa.me/918803200035'),'service WhatsApp');
    }
    const main=html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1]??'';
    // Next streams the destination body after the initial main loading shell.
    if(path.startsWith('/packages/')&&Object.hasOwn(guides,path.slice('/packages/'.length))){
      assert.ok(html.includes('href="/cab-service-ludhiana">Check a separate cab request</a>'),'destination cab enquiry link');
      assert.equal(html.includes('>Compare Himachal stays by duration</a>'),path!=='/packages/srinagar');
    }
    if(path==='/'){
      assert.ok(main.includes('href="/cab-service-ludhiana"'),'contextual cab link');
    }
    if(path==='/himachal-tour-packages'){
      const ids=destinations.filter(d=>d.tags[0]==='Himachal Pradesh').map(d=>d.id);
      const list=data.find(node=>node['@type']==='ItemList');
      assert.deepEqual(list.itemListElement.map(item=>item.url),ids.map(id=>origin+'/packages/'+id));
      for(const trip of allPackages){
        assert.equal(main.includes('href="/packages/'+trip.slug+'"'),ids.includes(trip.place),trip.slug);
        if(ids.includes(trip.place)&&'pickup' in trip)assert.ok(main.includes(trip.pickup));
      }
      assert.ok(main.includes('href="/cab-service-ludhiana"'));
    }
    if(path==='/cab-service-ludhiana'){
      for(const car of fleet)for(const base of ['/fleet/','/gallery/cars/'])
        assert.ok(main.includes('href="'+base+car.id+'"'),car.id);
      assert.ok(main.includes('href="/himachal-tour-packages"'));
      assert.match(title,/Ludhiana/);
      assert.ok(title.includes(brand));
      for(const place of ['manali','shimla','dalhousie'])assert.ok(main.includes('href="/packages/'+place+'"'));
      assert.match(description,/Ludhiana/);
      assert.ok(html.includes('href="/cab-services"'));
      assert.ok(html.includes('href="tel:+918803200035"'));
      assert.deepEqual(data.find(node=>node['@type']==='Service').provider.location,businessLocation);
      assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
      assert.ok(html.includes('href="'+ludhianaWhatsApp+'"'));
      assert.ok(html.includes('Ludhiana, Punjab, India'));
      assert.doesNotMatch(JSON.stringify(data),/streetAddress|PostalAddress|"address"|"geo"|hasMap|postalCode|areaServed|LocalBusiness|priceRange|aggregateRating/);
    }
    if(/^\/(packages|cab-services|cab-service-ludhiana|himachal-tour-packages|fleet|hotels|tour-packages|routes)(\/|$)/.test(path)){
      const trail=data.find(node=>node['@type']==='BreadcrumbList')?.itemListElement;
      assert.equal(trail?.at(-1)?.item,url,'breadcrumb canonical');
      assert.equal(trail[0].item,origin+'/');
      assert.ok(trail.every((item,index)=>item.position===index+1),'breadcrumb order');
    }
    if(path==='/'){
      const head=html.split('</head>')[0];
      assert.equal(title.replaceAll('&amp;','&'),homeSeoTitle);
      assert.ok(description.includes(brand));
      assert.equal((head.match(/rel="canonical"/g)||[]).length,1);
      const nodes=data.flatMap(d=>d['@graph']??[d]);
      const org=nodes.find(d=>d['@type']==='Organization');
      const site=nodes.find(d=>d['@type']==='WebSite');
      assert.equal(org.name,brand);
      assert.deepEqual(org.location,businessLocation);
      assert.equal(org.url,origin+'/');
      assert.equal(org.telephone,businessPhone);
      assert.equal(org.logo,origin+'/assets/approved-logo.png');
      assert.ok(org.sameAs.includes('https://www.instagram.com/holidaysyatribyvcabs/'));
      assert.equal(site.name,brand);
      assert.ok(title.startsWith(brand));
      assert.equal(org.description,description);
      assert.ok(site.alternateName.includes('HolidaysYatri'));
      assert.ok(main.includes('Holidays Yatri in Ludhiana'));
      assert.ok(site.alternateName.includes('Holidays Yatri'));
      assert.equal(site.url,org.url);
      assert.ok(org['@id']&&site.publisher['@id']===org['@id']);
      for(const file of ['favicon.ico','favicon-16.png','favicon-32.png','favicon-48.png','favicon-96.png','apple-touch-icon.png']){
        assert.ok(head.includes('href="'+origin+'/'+file+'"'),file);
        const icon=await get('/'+file);
        assert.equal(icon.status,200,file);
        const bytes=Buffer.from(await icon.arrayBuffer());
        assert.ok(bytes.equals(await readFile(new URL('../public/'+file,import.meta.url))),file);
        if(file.endsWith('.png')){
          const size=Number(file.match(/\d+/)?.[0]??180);
          assert.equal(bytes.readUInt32BE(16),size);
          assert.equal(bytes.readUInt32BE(20),size);
        }else{
          assert.equal(bytes.readUInt16LE(4),3);
          for(const [i,size] of [16,32,48].entries()){
            assert.equal(bytes[6+16*i],size);
            assert.equal(bytes[7+16*i],size);
          }
        }
      }
    }
    if(!path.startsWith('/packages/'))return;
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
