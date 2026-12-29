export type MemoryKind="postcard"|"collage"|"video";
export type MemoryInput={kind:MemoryKind;family:string;creator:string;caption:string;filename:string;blob:Blob;preview?:Blob};
export type Memory=MemoryInput&{id:string;createdAt:number};
export const MEMORY_EVENT="andaman-memories-changed";
const DB="andaman-diaries-memories",STORE="memories";
function openDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{
 if(typeof indexedDB==="undefined"){reject(Error("Device storage is unavailable"));return}
 const request=indexedDB.open(DB,1);
 request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:"id"})};
 request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||Error("Could not open local storage"));request.onblocked=()=>reject(Error("Storage is blocked by another tab"));
})}
async function tx<T>(mode:IDBTransactionMode,action:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
 const db=await openDB();try{return await new Promise<T>((resolve,reject)=>{const transaction=db.transaction(STORE,mode),request=action(transaction.objectStore(STORE));let result:T;request.onsuccess=()=>{result=request.result};transaction.oncomplete=()=>resolve(result);transaction.onerror=()=>reject(transaction.error||request.error||Error("Storage failed"));transaction.onabort=()=>reject(transaction.error||Error("Storage aborted"))})}finally{db.close()}
}
export async function saveMemory(input:MemoryInput):Promise<void>{
 // A repeat download/share of the same finished file does not create duplicates.
 const digest=await crypto.subtle.digest("SHA-256",await input.blob.arrayBuffer());
 const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("");
 const id=[input.kind,input.family,input.creator,input.caption,hash].join("|");
 const db=await openDB();try{await new Promise<void>((resolve,reject)=>{const t=db.transaction(STORE,"readwrite"),s=t.objectStore(STORE),q=s.get(id);q.onsuccess=()=>{if(!q.result)s.add({...input,id,createdAt:Date.now()})};t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error||Error("Storage failed"));t.onabort=()=>reject(t.error||Error("Storage aborted"))})}finally{db.close()}
 window.dispatchEvent(new Event(MEMORY_EVENT));
 // Best effort persistence; the browser may decline, so downloads remain important.
 if(navigator.storage?.persist)void navigator.storage.persist().catch(()=>{});
}
export async function listMemories(){const items=await tx<Memory[]>("readonly",s=>s.getAll());return items.sort((a,b)=>b.createdAt-a.createdAt)}
export async function deleteMemory(id:string){await tx("readwrite",s=>s.delete(id));window.dispatchEvent(new Event(MEMORY_EVENT))}
export function downloadMemory(blob:Blob,filename:string){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
export async function shareMemory(m:Memory){const file=new File([m.blob],m.filename,{type:m.blob.type});if(navigator.canShare?.({files:[file]})){await navigator.share({title:"Andaman Diaries 2026",files:[file]});return}downloadMemory(m.blob,m.filename)}
