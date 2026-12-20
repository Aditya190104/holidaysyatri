// Read-only: use Next's own environment loader and never print secret values.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
const require=createRequire(import.meta.url);
const mode=process.argv.includes('--production')?'production':'development';
process.env.NODE_ENV=mode;
try {
 const nextRequire=createRequire(require.resolve('next/package.json'));
 const {loadEnvConfig}=nextRequire('@next/env');
 loadEnvConfig(process.cwd(),mode==='development',{info(){},error(){console.error('Next environment file could not be loaded; check file syntax.');}});
} catch {console.error('Unable to load Next.js environment. Run npm install from the project root first.');process.exit(1);}
const e=process.env;
const present=k=>Boolean(e[k]?.trim());
function validOrigin(v){try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&u.origin===v;}catch{return false;}}
const basic=[['APP_ORIGIN',present('APP_ORIGIN')&&validOrigin(e.APP_ORIGIN)],...(present('TURSO_DATABASE_URL')||present('TURSO_AUTH_TOKEN')||e.VERCEL
 ? [['TURSO_DATABASE_URL',/^libsql:\/\/[a-z0-9.-]+\.turso\.io$/i.test(e.TURSO_DATABASE_URL)],['TURSO_AUTH_TOKEN',present('TURSO_AUTH_TOKEN')]]
 : [['DB_PATH',present('DB_PATH')&&e.DB_PATH!==':memory:']])];
console.log('Mode:',mode,'| .env.local:',existsSync(resolve('.env.local'))?'exists':'not found (other env sources may be used)');
for(const [k,ok] of basic)console.log(k+': '+(ok?'SET':'MISSING OR INVALID'));
const expected=process.argv.find(x=>x.startsWith('--origin='))?.slice(9);
if(expected)console.log('Browser origin match: '+(e.APP_ORIGIN===expected?'YES':'NO — update APP_ORIGIN'));
for(const k of ['ADMIN_EMAIL','ADMIN_PASSWORD_HASH'])console.log(k+': '+(present(k)?'SET':'MISSING (admin login only)'));
console.log('WHATSAPP_ENABLED: '+(e.WHATSAPP_ENABLED==='true'?'ENABLED':'DISABLED / not set'));
for(const k of ['WHATSAPP_GRAPH_VERSION','WHATSAPP_PHONE_NUMBER_ID','WHATSAPP_ACCESS_TOKEN','WHATSAPP_APP_SECRET','WHATSAPP_VERIFY_TOKEN']){
 let ok=present(k);if(k==='WHATSAPP_GRAPH_VERSION')ok=ok&&/^v\d+\.\d+$/.test(e[k]);if(k==='WHATSAPP_PHONE_NUMBER_ID')ok=ok&&/^\d+$/.test(e[k]);console.log(k+': '+(ok?'SET':'MISSING OR INVALID'));
}
console.log('WHATSAPP_ADMIN_RECIPIENT: '+(!e.WHATSAPP_ADMIN_RECIPIENT||e.WHATSAPP_ADMIN_RECIPIENT==='918803200035'?'OK (official recipient or default)':'INVALID for this project'));
console.log('WHATSAPP_TEMPLATE_LANGUAGE: '+(present('WHATSAPP_TEMPLATE_LANGUAGE')?'SET':'default en_US'));
console.log('Presence checks only: database write access, Meta credentials, template approval and live delivery are not verified.');
if(basic.some(([,ok])=>!ok)||(expected&&e.APP_ORIGIN!==expected))process.exitCode=1;
