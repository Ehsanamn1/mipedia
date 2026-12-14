(function(root){
"use strict";
async function request(req){return await new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function readAll(db,name){return request(db.transaction(name,"readonly").objectStore(name).getAll())}
async function keys(db,name){return request(db.transaction(name,"readonly").objectStore(name).getAllKeys())}
async function migrate(target){
 const markerId="legacy-studio-workspace-v2";
 const marker=await request(target.transaction("meta","readonly").objectStore("meta").get(markerId));
 if(marker)return marker;
 let legacy=null,copied=0;
 try{
  if(indexedDB.databases){const names=await indexedDB.databases();if(!names.some(x=>x.name==="plan-studio-workspace")){const done={id:markerId,migratedAt:Date.now(),copied:0};const tx=target.transaction("meta","readwrite");tx.objectStore("meta").put(done);await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});return done}}
  legacy=await new Promise((resolve,reject)=>{const r=indexedDB.open("plan-studio-workspace",2);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  for(const name of ["assets","projects","snapshots"]){
   if(!legacy.objectStoreNames.contains(name)||!target.objectStoreNames.contains(name))continue;
   const records=await readAll(legacy,name);if(!records.length)continue;
   const present=new Set(await keys(target,name));
   const fresh=records.filter(x=>x&&x.id&&!present.has(x.id)).map(x=>name!=="assets"?x:Object.assign({},x,{mimeType:x.mimeType||x.mime||"",spaceId:x.spaceId||"main-space",status:x.status||"new",favorite:!!x.favorite,tags:Array.isArray(x.tags)?x.tags:[],note:x.note||""}));
   if(!fresh.length)continue;
   const tx=target.transaction(name,"readwrite");fresh.forEach(x=>tx.objectStore(name).put(x));
   await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});copied+=fresh.length;
  }
 }catch(error){console.warn("PLAN legacy studio migration",error)}
 finally{if(legacy)legacy.close()}
 const done={id:markerId,migratedAt:Date.now(),copied};const tx=target.transaction("meta","readwrite");tx.objectStore("meta").put(done);await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});return done;
}
root.PLANLegacyStudioMigration={run:migrate};
})(typeof window!=="undefined"?window:globalThis);