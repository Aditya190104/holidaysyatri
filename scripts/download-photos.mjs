import {readFile,writeFile,mkdir} from 'node:fs/promises';
const manifest=JSON.parse(await readFile(new URL('../src/lib/photos.json',import.meta.url),'utf8'));
const dir=new URL('../public/assets/photos/',import.meta.url);await mkdir(dir,{recursive:true});
const local={};let failures=0;
const entries=Object.entries(manifest);const valid=bytes=>bytes.length>1000&&bytes[0]===255&&bytes[1]===216;
async function download([name,photo]){const dest=new URL(`${name}-${photo.id}.jpg`,dir);try{const existing=await readFile(dest).catch(()=>null);if(!existing||!valid(existing)){const response=await fetch(photo.url,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error(`HTTP ${response.status}`);const bytes=Buffer.from(await response.arrayBuffer());if(!valid(bytes))throw Error('Expected JPEG');await writeFile(dest,bytes);}local[name]=`/assets/photos/${name}-${photo.id}.jpg`;console.log(`OK ${name}`);}catch(error){failures++;console.warn(`FAILED ${name}: ${error.message}`);}}
for(let i=0;i<entries.length;i+=4)await Promise.all(entries.slice(i,i+4).map(download));
await writeFile(new URL('../src/lib/local-photos.json',import.meta.url),JSON.stringify(local,null,2)+'\n');console.log(`${Object.keys(local).length} images saved; ${failures} unavailable. Remote fallback remains enabled.`);if(failures)process.exitCode=1;
