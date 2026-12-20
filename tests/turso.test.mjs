import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {openDb} from '../src/lib/server/db.ts';

test('libSQL admin pricing, photo, session and enquiry survive a process restart',()=>{
  const dir=mkdtempSync(join(tmpdir(),'hy-libsql-'));
  const path=join(dir,'test.sqlite');
  try{
    openDb(path).close();
    for(const step of ['write','read']){
      const result=spawnSync(process.execPath,['--experimental-strip-types','--experimental-test-module-mocks','tests/libsql-worker.mjs',step],{
        env:{...process.env,DB_PATH:path,TURSO_DATABASE_URL:'libsql://fixture.turso.io',TURSO_AUTH_TOKEN:'fixture',WHATSAPP_ENABLED:'false',APP_ORIGIN:'http://localhost:3060'},
        encoding:'utf8'
      });
      assert.equal(result.status,0,result.stderr);
    }
  }finally{rmSync(dir,{recursive:true,force:true})}
});
