"use client";
import {useEffect,useState} from "react";
import {families} from "./families";
import {listMemories,saveMemory,deleteMemory,downloadMemory,shareMemory,MEMORY_EVENT,type Memory,type MemoryKind} from "./memory-storage";
const labels:Record<MemoryKind,string>={postcard:"Postcard",collage:"Collage",video:"Animated postcard"};
function MemoryCard({item,onDelete,onError}:{item:Memory;onDelete:()=>void;onError:(msg:string)=>void}){
 const [url,setUrl]=useState(""),[poster,setPoster]=useState(""),[confirm,setConfirm]=useState(false);
 useEffect(()=>{const url=URL.createObjectURL(item.blob),preview=item.preview?URL.createObjectURL(item.preview):"";setUrl(url);setPoster(preview);return()=>{URL.revokeObjectURL(url);if(preview)URL.revokeObjectURL(preview)}},[item.blob,item.preview]);
 return <article className="memory-card">
 {url&&(item.kind==="video"?<video controls playsInline preload="metadata" src={url} poster={poster||undefined}/>:<img loading="lazy" src={url} alt={item.family+" "+labels[item.kind]}/>)}
 <div className="memory-card-body"><div className="memory-tags"><span>{labels[item.kind]}</span><span>{item.family==="Trip"?"Whole trip":item.family==="Unassigned"?"Unassigned":item.family+" family"}</span></div>
 <strong>{item.creator||"Unknown creator"}</strong><small>Saved {new Date(item.createdAt).toLocaleString("en-IN",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata"})} · {(item.blob.size/1024/1024).toFixed(1)} MB</small>
 {item.caption&&<p className="memory-caption">{item.caption}</p>}
 <div className="memory-actions"><button className="primary" onClick={()=>downloadMemory(item.blob,item.filename)}>Download</button><button className="secondary" onClick={()=>void shareMemory(item).catch(e=>{if(!(e instanceof DOMException&&e.name==="AbortError"))onError("Could not share. Download the file instead.")})}>Share</button></div>
 {confirm?<div className="rowActions"><span>Remove saved copy?</span><button className="danger" onClick={onDelete}>Remove</button><button onClick={()=>setConfirm(false)}>Cancel</button></div>:<button className="textbtn memory-remove" onClick={()=>setConfirm(true)}>Remove from gallery</button>}</div></article>
}
export default function MemoriesGallery(){
 const [items,setItems]=useState<Memory[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[family,setFamily]=useState("all"),[kind,setKind]=useState("all"),[search,setSearch]=useState(""),[importKind,setImportKind]=useState<MemoryKind>("postcard"),[importFamily,setImportFamily]=useState("Trip"),[importCreator,setImportCreator]=useState(""),[importCaption,setImportCaption]=useState(""),[importBusy,setImportBusy]=useState(false),[status,setStatus]=useState("");
 useEffect(()=>{let active=true;let seq=0;
 const refresh=()=>{const n=++seq;listMemories().then(v=>{if(active&&n===seq){setItems(v);setLoading(false);setError("")}}).catch(()=>{if(active&&n===seq){setLoading(false);setError("Local storage is not available in this browser.")}})};
 refresh();window.addEventListener(MEMORY_EVENT,refresh);window.addEventListener("focus",refresh);return()=>{active=false;window.removeEventListener(MEMORY_EVENT,refresh);window.removeEventListener("focus",refresh)}},[]);
 const shown=items.filter(m=>(family==="all"||m.family===family)&&(kind==="all"||m.kind===kind)&&[m.creator,m.caption,m.filename,m.family,labels[m.kind]].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
 async function importFiles(files:File[]){if(!files.length)return;setImportBusy(true);setStatus("");setError("");let count=0,failed=0;try{for(const file of files){const valid=importKind==="video"?file.type.startsWith("video/"):file.type.startsWith("image/");if(!valid||file.size>80*1024*1024){failed++;continue}
 try{await saveMemory({kind:importKind,family:importFamily,creator:importCreator.trim()||"Imported",caption:importCaption.trim(),filename:file.name,blob:file});count++}catch{failed++}}
 setStatus(count+" file(s) processed"+(failed?"; "+failed+" could not be saved (unsupported, too large, or storage full).":"."))
 }finally{setImportBusy(false)}}
 return <details className="panel memories-gallery" id="memories-gallery"><summary>Memories gallery <span className="memory-count">{items.length}</span></summary>
 <p className="postcard-intro">Your saved postcards, collages and videos, on this device. Download or share them whenever you like.</p>
 <div className="memory-filters"><div><label htmlFor="memory-family">Family</label><select id="memory-family" value={family} onChange={e=>setFamily(e.target.value)}><option value="all">All families</option>{families.map(f=><option key={f.name}>{f.name}</option>)}<option value="Trip">Whole trip</option><option>Unassigned</option></select></div><div><label htmlFor="memory-kind">Type</label><select id="memory-kind" value={kind} onChange={e=>setKind(e.target.value)}><option value="all">All memories</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div></div>
 <label htmlFor="memory-search">Search creator or caption</label><input id="memory-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="e.g. Vikram, beach, family"/>
 {error&&<p role="alert" className="error">{error}</p>}
 <div className="memory-grid">{shown.map(item=><MemoryCard key={item.id} item={item} onError={setError} onDelete={()=>void deleteMemory(item.id).catch(()=>setError("Could not remove the saved copy."))}/>)}</div>
 {!shown.length&&<p className="empty">{loading?"Loading memories…":items.length?"No matching memories.":"No saved memories yet. Create a postcard or collage and save it here."}</p>}
 <details className="memory-import"><summary>Import an earlier postcard, collage or video</summary><p>Bring back files previously downloaded to your phone. Choose tags before importing.</p>
 <div className="memory-filters"><div><label htmlFor="import-kind">Type</label><select id="import-kind" disabled={importBusy} value={importKind} onChange={e=>setImportKind(e.target.value as MemoryKind)}>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div><div><label htmlFor="import-family">Family</label><select id="import-family" disabled={importBusy} value={importFamily} onChange={e=>setImportFamily(e.target.value)}><option value="Trip">Whole trip</option>{families.map(f=><option key={f.name}>{f.name}</option>)}<option>Unassigned</option></select></div></div>
 <label htmlFor="import-creator">Creator</label><input id="import-creator" maxLength={80} disabled={importBusy} value={importCreator} onChange={e=>setImportCreator(e.target.value)} placeholder="Name"/>
 <label htmlFor="import-caption">Caption or description (optional)</label><textarea id="import-caption" maxLength={600} rows={2} disabled={importBusy} value={importCaption} onChange={e=>setImportCaption(e.target.value)}/>
 <label htmlFor="import-files">Select earlier files</label><input id="import-files" type="file" multiple accept={importKind==="video"?"video/*":"image/*"} disabled={importBusy} onChange={e=>{void importFiles(Array.from(e.target.files||[]));e.target.value=""}}/>{importBusy&&<p role="status">Saving files…</p>}{status&&<p role="status">{status}</p>}</details>
 <p className="postcard-privacy">Only this browser and device can see these memories. Clearing site data or private browsing can remove them. Download important memories to your Photos or Files for a separate copy.</p></details>
}
