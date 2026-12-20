import {DatabaseSync,backup} from 'node:sqlite';
import {copyFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createClient} from '@libsql/client';
import {openDb} from '../src/lib/server/db.ts';
import {cloudClient} from '../src/lib/server/turso.ts';

const mode=process.argv[2];
const tables=['package_options','package_photos','hotel_rates','enquiries','status_history','sessions','rate_limits','enquiry_dedup','whatsapp_outbox'];
const schema="SELECT type,name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type DESC,name";
const select=t=>'SELECT * FROM '+t+' ORDER BY rowid';
const check=(ok,reason)=>{if(!ok)throw new Error(reason)};
function fingerprint(rows){
  return createHash('sha256').update(JSON.stringify(rows,(_,v)=>
    v instanceof ArrayBuffer || v instanceof Uint8Array ? {blob:Buffer.from(v).toString('base64')} : v)).digest('hex');
}
let stage='mode selection',client,db;
try{
  check(['--rehearse','--import','--verify'].includes(mode),'mode');
  stage='SQLite snapshot';
  mkdirSync('data/backups',{recursive:true,mode:0o700});
  const dir=mkdtempSync('data/backups/migration-');
  const source=new DatabaseSync(process.env.DB_PATH,{readOnly:true});
  try{await backup(source,dir+'/original.sqlite')}finally{source.close()}
  console.log('Private backup',dir+'/original.sqlite');
  copyFileSync(dir+'/original.sqlite',dir+'/staged.sqlite');
  stage='schema preparation and source integrity checks';
  db=openDb(dir+'/staged.sqlite');
  check(db.prepare('PRAGMA integrity_check').get().integrity_check==='ok','integrity');
  check(!db.prepare('PRAGMA foreign_key_check').all().length,'foreign keys');
  const structure=db.prepare(schema).all();
  check(structure.every(r=>r.type==='index'||(r.type==='table'&&tables.includes(r.name))),'unknown schema');
  const records=t=>db.prepare(select(t)).all().map(row=>Object.values(row));
  const expected=tables.map(t=>fingerprint(records(t)));
  const queries=[schema,...tables.map(select),'PRAGMA foreign_key_check'];
  function verify(results){
    check(fingerprint(results[0].rows.map(r=>Array.from(r)))===fingerprint(structure.map(r=>Object.values(r))),'schema');
    for(const [i,t] of tables.entries()){
      check(fingerprint(results[i+1].rows.map(r=>Array.from(r)))===expected[i],t);
    }
    check(!results.at(-1).rows.length,'references');
  }
  const connect=()=>mode==='--rehearse'?createClient({url:'file:'+dir+'/rehearsal.sqlite'}):cloudClient();
  stage='connection';
  client=connect();
  if(mode!=='--verify'){
    stage='empty target check (existing databases are never overwritten)';
    const tx=await client.transaction('write');
    try{
      check(!(await tx.execute(schema)).rows.length,'not empty');
      stage='transactional import';
      const inserts=t=>records(t).map(args=>({sql:'INSERT INTO '+t+' VALUES('+args.map(()=>'?').join(',')+')',args}));
      await tx.batch([...structure.map(r=>r.sql),...tables.flatMap(inserts)]);
      stage='pre-commit schema, row, blob and reference checks';
      verify(await tx.batch(queries));
      stage='commit (verify before retrying)';
      await tx.commit();
    }finally{if(!tx.closed)await tx.rollback();tx.close()}
    client.close();
    client=connect();
  }
  stage='fresh connection verification';
  verify(await client.batch(queries,'read'));
  for(const t of tables)console.log(t,records(t).length);
  console.log(mode==='--rehearse'?'Local libSQL rehearsal verified':'Hosted data verified');
}catch{
  console.error('Migration stopped during '+stage+'. No credentials or row contents logged.');
  process.exitCode=1;
}finally{db?.close();client?.close()}
