import initSqlJs from 'sql.js/dist/sql-wasm.js'
import binary from 'sql.js/dist/sql-wasm.wasm'
import {installEngine,schema} from './labs/query.js'
export async function startSQL(){
 if(!globalThis.WebAssembly)return false
 try{
   const SQL=await initSqlJs({wasmBinary:binary})
   const db=new SQL.Database()
   db.run(schema)
   db.run('PRAGMA query_only = ON')
   installEngine(db)
   return true
 }catch{return false}
}

