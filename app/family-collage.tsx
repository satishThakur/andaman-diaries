"use client";
import {useState,useEffect,useRef} from "react";
import {families} from "./families";
import {saveMemory} from "./memory-storage";
import {drawJournal,journalHeight,type Framing} from "./collage-journal";
type Photo={id:string;src:string;name:string};
const groupPhotos:Photo[]=[
 {id:"beach",src:"/trip/beach-group.webp",name:"Together at the beach"},
 {id:"friends",src:"/trip/beach-friends.webp",name:"Beach friends"},
 {id:"resort",src:"/trip/resort-group.webp",name:"Together at the resort"},
];
const captions:Record<string,string>={
 Coral:"The best souvenirs are the ones we cannot pack. From Mumbai to Andaman, we found time together, laughter with dear friends, and a little piece of paradise to carry home.",
 Lagoon:"Five nights. Six families. A thousand reasons to smile. Somewhere between the turquoise waters, endless banter and late-night laughter, Andaman became a little piece of our hearts.",
 Reef:"Some days stay with us long after the tides roll away. We will remember the warmth of family, the laughter of friends and the gift of a few beautiful days together by the sea.",
 Palm:"A little island, a whole world of memories. From Delhi to the endless blue, we found something even more beautiful than the view: friendship, family and moments that will always feel like home.",
 Cove:"We came for the islands and left with so much more. May these December days, with the sea around us, friends beside us and time to simply be together, always bring a smile.",
 Bay:"Some kinds of joy are too big to fit in a suitcase. From Delhi to Andaman, we had the wonder of childhood, the warmth of friendship and beautiful memories that will only grow sweeter with time.",
};
function familyPictures(name:string):Photo[]{
 if(name==="Bay")return [
 {id:"bay-beach",src:"/trip/anyaold.webp",name:"Anya at the beach"},
 {id:"bay-pool",src:"/trip/anyaold-pool.webp",name:"Pool day"},
 {id:"bay-resort",src:"/trip/anyaold-resort.webp",name:"At the resort"},
 ];
 return [{id:name,src:"/postcards/"+name.toLowerCase()+".webp",name:name+" family"}];
}
function initial(name:string){return [...familyPictures(name),...groupPhotos];}
function loadImage(src:string){return new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error("Photo could not be opened"));i.src=src})}
export default function FamilyCollage(){
 const [creator,setCreator]=useState("");
 const [open,setOpen]=useState(false),[name,setName]=useState("Lagoon"),[photos,setPhotos]=useState<Photo[]>(()=>initial("Lagoon")),[caption,setCaption]=useState(captions.Lagoon),[context,setContext]=useState(""),[fit,setFit]=useState<Framing>("smart"),[ready,setReady]=useState(false),[error,setError]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[promptVisible,setPromptVisible]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null),urls=useRef<string[]>([]),next=useRef(0);
 const family=families.find(f=>f.name===name)!;
 const available=initial(name).filter(p=>!photos.some(q=>q.id===p.id));
 const prompt="Write one beautiful, heartfelt, natural caption (45–60 words, no hashtags or emojis) for a family photo collage from Andaman Diaries 2026. Family: "+name+"; members: "+[...family.members,...family.children].join(", ")+"; travelled from "+family.city+" to Andaman, 24–29 December 2026; six families met for the trip. Personal memories: "+(context.trim()||"friendship, great food, fun nights and banter")+". Write in the first person plural, with warmth and emotion, not generic travel advertising. Do not include a sign-off; the collage adds the family members. Do not invent specific events. Return only the caption.";
 function changeFamily(value:string){setName(value);setCreator("");setPhotos(initial(value));setCaption(captions[value]);setContext("");setStatus("");setError("");setPromptVisible(false);urls.current.forEach(u=>URL.revokeObjectURL(u));urls.current=[]}
 useEffect(()=>()=>{urls.current.forEach(u=>URL.revokeObjectURL(u))},[]);
 useEffect(()=>{if(!open||!canvas.current)return;let live=true;setReady(false);setError("");if(!photos.length)return;
 (async()=>{try{const [images]=await Promise.all([Promise.all(photos.map(p=>loadImage(p.src))),document.fonts.load("bold 42px PostcardHand"),document.fonts.load("110px PostcardTitle"),document.fonts.load("32px PostcardSans")]);if(live&&canvas.current){drawJournal(canvas.current,images,photos,name,caption,fit);setReady(true)}}catch{if(live)setError("One of the photos could not be opened. Remove it and try again.")}})();
 return()=>{live=false};
 },[open,photos,name,caption,fit]);
 async function addFiles(files:FileList|null){if(!files)return;setBusy(true);setStatus("");const count=files.length;const space=10-photos.length;const incoming=Array.from(files).slice(0,space), added:Photo[]=[];let failed=0;
 for(const file of incoming){if(!file.type.startsWith("image/")||file.size>25*1024*1024){failed++;continue}const u=URL.createObjectURL(file);try{await loadImage(u);urls.current.push(u);added.push({id:"upload-"+(++next.current),src:u,name:file.name})}catch{URL.revokeObjectURL(u);failed++}}
 setPhotos(p=>[...p,...added].slice(0,10));setStatus((added.length?added.length+" photo(s) added. ":"")+(failed?"Some photos were unsupported or larger than 25 MB. ":"")+(count>space?"Only 10 photos fit.":""));setBusy(false);
 }
 function move(i:number,delta:number){setPhotos(prev=>{const list=[...prev];const j=i+delta;if(j<0||j>=list.length)return prev;[list[i],list[j]]=[list[j],list[i]];return list})}
 async function copyPrompt(){setPromptVisible(true);try{await navigator.clipboard.writeText(prompt);setStatus("Prompt copied! Open ChatGPT, paste it, then bring the caption back here.")}catch{setStatus("Select and copy the prompt below.")}}
 async function save(action:"save"|"download"|"share"){if(!canvas.current||!ready)return;setBusy(true);setError("");setStatus("");try{const blob=await new Promise<Blob>((resolve,reject)=>canvas.current!.toBlob(b=>b?resolve(b):reject(Error("Could not export")),"image/jpeg",.94));const file=new File([blob],"Andaman-"+name+"-family-collage.jpg",{type:"image/jpeg"});try{await saveMemory({kind:"collage",family:name,creator:creator.trim()||name+" family",caption:caption.trim(),filename:file.name,blob:file});setStatus("Collage saved to Memories gallery.")}catch{setError("Could not save to local gallery. Download the JPG to keep a copy.")}if(action==="save")return;if(action==="share"&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:name+" family · Andaman Diaries 2026"});return}catch(e){if(e instanceof DOMException&&e.name==="AbortError")return}}const u=URL.createObjectURL(file),a=document.createElement("a");a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setError("Could not save this collage. Please try again.")}finally{setBusy(false)}}
 return <details className="panel collage-studio" id="family-collage" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Family memories · Create a collage</summary>
 <p className="postcard-intro">Create your travel journal with up to 10 original photos and a heartfelt caption.</p>
 <label htmlFor="collage-family">Choose your family</label><select id="collage-family" disabled={busy} value={name} onChange={e=>changeFamily(e.target.value)}>{families.map(f=><option key={f.name}>{f.name}</option>)}</select>
 <label htmlFor="collage-creator">Created by (optional)</label><input id="collage-creator" maxLength={80} value={creator} disabled={busy} onChange={e=>setCreator(e.target.value)} placeholder={name+" family"}/>
 <div className="collage-photo-title"><label>Photos</label><small>{photos.length}/10 · first photo is the hero</small></div>
 <div className="collage-thumbs">{photos.map((p,i)=><div className="collage-thumb" key={p.id}><img src={p.src} alt={p.name}/>{i===0&&<span className="collage-hero-tag">Hero</span>}<button aria-label={"Remove "+p.name} disabled={busy} onClick={()=>setPhotos(prev=>prev.filter(q=>q.id!==p.id))}>×</button><div className="collage-order"><button aria-label={"Move "+p.name+" earlier"} disabled={busy||i===0} onClick={()=>move(i,-1)}>←</button><button aria-label={"Move "+p.name+" later"} disabled={busy||i===photos.length-1} onClick={()=>move(i,1)}>→</button></div></div>)}</div>
 {available.length>0&&photos.length<10&&<div className="collage-picks">{available.map(p=><button key={p.id} className="secondary" disabled={busy} onClick={()=>setPhotos(prev=>[...prev,p])}>+ {p.name}</button>)}</div>}
 <label htmlFor="collage-files">Add photos from your phone</label><input id="collage-files" type="file" accept="image/*" multiple disabled={busy||photos.length>=10} onChange={e=>{void addFiles(e.target.files);e.target.value=""}}/>
 <label htmlFor="collage-fit">Photo framing</label><select id="collage-fit" value={fit} disabled={busy} onChange={e=>setFit(e.target.value as Framing)}><option value="smart">Travel journal · smart framing</option><option value="fit">Show whole photos</option><option value="fill">Fill frames (may crop)</option></select>
 <div className="collage-caption"><label htmlFor="collage-caption">Your caption</label><small>AI-written starter, fully editable</small><textarea id="collage-caption" maxLength={450} rows={5} disabled={busy} value={caption} onChange={e=>setCaption(e.target.value)}/><button className="textbtn" type="button" onClick={()=>setCaption(captions[name])}>Restore family caption</button></div>
 <div className="collage-ai"><h3>Make it even more personal</h3><label htmlFor="collage-context">Favourite moments, funny stories or feelings</label><textarea id="collage-context" rows={3} maxLength={600} placeholder="Best friends, amazing food, fun nights and tons of banter…" value={context} onChange={e=>setContext(e.target.value)}/><p>New AI captions use ChatGPT in a separate chat. Only the family details and words you choose to copy are sent, not your photos.</p><div className="collage-ai-actions"><button className="primary" onClick={copyPrompt}>Copy AI caption prompt</button><a className="secondary" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT ↗</a></div>{promptVisible&&<textarea aria-label="AI caption prompt" readOnly value={prompt} rows={5} onFocus={e=>e.target.select()}/>}</div>
 {status&&<p role="status" className="postcard-status">{status}</p>}{error&&<p role="alert" className="error">{error}</p>}
 <div className="collage-preview">{photos.length?<canvas ref={canvas} width={1800} height={journalHeight(photos.length)} aria-label={name+" family collage preview"}/>:<p>Add one or more photos to see your collage.</p>}</div>
 {!ready&&photos.length>0&&open&&!error&&<p className="postcard-status" role="status">Preparing collage…</p>}
 <button className="primary memory-save" disabled={!ready||busy} onClick={()=>save("save")}>Save collage to gallery</button><div className="postcard-actions"><button className="primary" disabled={!ready||busy} onClick={()=>save("download")}>Download collage JPG</button><button className="secondary" disabled={!ready||busy} onClick={()=>save("share")}>Share collage</button></div>
 <p className="postcard-privacy">Finished collages are saved to this device’s Memories gallery when you save, download or share. Nothing is uploaded to the shared expense tracker.</p></details>
}
