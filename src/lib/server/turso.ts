import {createClient, type Client, type Transaction, type InValue} from '@libsql/client';
import type {DatabaseSync} from 'node:sqlite';

export function cloudClient() {
  const url=process.env.TURSO_DATABASE_URL?.trim();
  const authToken=process.env.TURSO_AUTH_TOKEN?.trim();
  if(!url || !authToken || !/^libsql:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.turso\.io$/i.test(url))
    throw Error('Invalid Turso configuration');
  return createClient({url,authToken});
}

type RecordRow=Record<string, string|number|bigint|null|Uint8Array>;
export class RemoteDb {
  readonly client:Client;
  private readonly executor:Client|Transaction;
  constructor(client:Client,tx?:Transaction){
    this.client=client;
    this.executor=tx??client;
  }
  prepare(sql:string){
    const execute=(args:InValue[])=>this.executor.execute({sql,args});
    const all=async(...args:InValue[]):Promise<RecordRow[]>=>{
      const {columns,rows}=await execute(args);
      return rows.map(row=>Object.fromEntries(columns.map(key=>{
        const value=row[key];
        return [key,value instanceof ArrayBuffer?new Uint8Array(value):value];
      })));
    };
    return {
      all,
      get:async(...args:InValue[]) => (await all(...args))[0] as RecordRow|undefined,
      run:async(...args:InValue[]) => ({changes:(await execute(args)).rowsAffected})
    };
  }
  close(){this.client.close();}
}
export type Database=DatabaseSync|RemoteDb;

const localWrites=new WeakMap<DatabaseSync, Promise<void>>();

// Keep the transaction handle private to this operation, even on shared serverless instances.
export async function write<T>(db:Database,fn:(connection:Database)=>Promise<T>):Promise<T>{
  if(db instanceof RemoteDb){
    const tx=await db.client.transaction('write');
    try{
      const result=await fn(new RemoteDb(db.client,tx));
      await tx.commit();
      return result;
    }finally{
      if(!tx.closed)await tx.rollback();
      tx.close();
    }
  }
  const previous=localWrites.get(db);
  let release!:()=>void;
  localWrites.set(db,new Promise<void>(resolve=>{release=resolve}));
  await previous;
  try{
    db.exec('BEGIN IMMEDIATE');
  try{
    const result=await fn(db);
    db.exec('COMMIT');
    return result;
  }catch(error){db.exec('ROLLBACK');throw error;}
  }finally{release();}
}
