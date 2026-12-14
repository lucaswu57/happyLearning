export async function voiceFile(action,key,value){
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('garden-family-voices',1);r.onupgradeneeded=()=>r.result.createObjectStore('pages');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  return new Promise((resolve,reject)=>{const tx=db.transaction('pages',action==='get'?'readonly':'readwrite'),store=tx.objectStore('pages');const r=action==='put'?store.put(value,key):store[action](key);tx.oncomplete=()=>{db.close();resolve(r.result);};tx.onabort=()=>{db.close();reject(tx.error);};});
}
