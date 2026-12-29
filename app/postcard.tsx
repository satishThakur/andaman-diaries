"use client";
import {useState,useRef,useEffect} from "react";
import {families,familyOf} from "./families";
import {saveMemory} from "./memory-storage";
import {drawPostcardMap,loadCardMaps,fade,type CardMaps} from "./postcard-map";

const photos=[
 {key:"group",label:"Our trip group",src:"/trip/beach-group.webp"},
 {key:"coral",label:"Coral family",src:"/postcards/coral.webp"},
 {key:"lagoon",label:"Lagoon family",src:"/postcards/lagoon.webp"},
 {key:"palm",label:"Palm family",src:"/postcards/palm.webp"},
 {key:"reef",label:"Reef family",src:"/postcards/reef.webp"},
 {key:"cove",label:"Cove family",src:"/postcards/cove.webp"},
 {key:"anyaold",label:"Anya's beach photo",src:"/trip/anyaold.webp"},
 {key:"resort",label:"Group at the resort",src:"/trip/resort-group.webp"},
];
const members:Record<string,string>=Object.fromEntries(families.flatMap(f=>[...f.members,...f.children].map(n=>[n.toLowerCase(),n==="Anya"?"anyaold":["Coral","Lagoon","Palm","Reef","Cove"].includes(f.name)?f.name.toLowerCase():"group"])));
const names=families.flatMap(f=>[...f.members,...f.children]);

function loadImage(src:string){return new Promise<HTMLImageElement>((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error("Could not open that photo."));img.src=src})}
function wrap(ctx:CanvasRenderingContext2D,text:string,width:number){
 const lines:string[]=[]; for(const paragraph of text.split(/\r?\n/)){
  let line="";for(const word of paragraph.split(/\s+/).filter(Boolean)){
   const candidate=line?line+" "+word:word;if(ctx.measureText(candidate).width<=width){line=candidate;continue}
   if(line)lines.push(line);line="";
   for(const char of word){if(ctx.measureText(line+char).width>width&&line){lines.push(line);line=""}line+=char}
  }lines.push(line)
 }return lines;
}
type Draft={img:HTMLImageElement;name:string;message:string;maps:CardMaps};
const duration=8;
function renderCard(canvas:HTMLCanvasElement,d:Draft,t=duration){
 const {img,name,message,maps}=d;const c=canvas.getContext("2d");if(!c)throw Error("Canvas not available");
 c.setTransform(canvas.width/1600,0,0,canvas.height/1000,0,0);
 c.fillStyle="#104957";c.fillRect(0,0,1600,1000);c.fillStyle="#f9f3e5";c.fillRect(12,12,1576,976);c.strokeStyle="#b8c9c3";c.lineWidth=2;c.strokeRect(30,30,1540,940);
 const x=50,y=50,w=630,h=900;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle="#d6e9e6";c.fillRect(x,y,w,h);
 c.fillStyle="#167d82";c.font="35px PostcardTitle, Georgia, serif";c.textAlign="center";c.fillText("Andaman Diaries",x+w/2,y+h/2-25);c.font="21px PostcardSans, sans-serif";c.fillText("24–29 DECEMBER 2026",x+w/2,y+h/2+23);c.textAlign="left";
 c.globalAlpha=fade(t,2.0,4.0);const iw=img.naturalWidth,ih=img.naturalHeight;
 if(iw/ih>0.85){const scale=Math.min(w/iw,h/ih),dw=iw*scale,dh=ih*scale;c.fillStyle="#d6e9e6";c.fillRect(x,y,w,h);c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
 else{const scale=Math.max(w/iw,h/ih),dw=iw*scale,dh=ih*scale;c.drawImage(img,x+(w-dw)/2,y+(h-dh)*0.84,dw,dh)}
 c.restore();
 c.fillStyle="#104957";c.fillRect(710,50,2,900);
 c.textBaseline="alphabetic";c.fillStyle="#167d82";c.font="23px PostcardSans, sans-serif";c.fillText("P O S T C A R D S   F R O M",750,91);
 c.fillStyle="#104957";c.font="86px PostcardTitle, Georgia, serif";c.fillText("Andaman",745,182);
 c.fillStyle="#167d82";c.font="23px PostcardSans, sans-serif";c.fillText("24–29 DECEMBER 2026  ·  ISLAND DIARIES",750,222);
 c.strokeStyle="#d3b37b";c.lineWidth=2;c.beginPath();c.moveTo(750,242);c.lineTo(1530,242);c.stroke();
 c.save();c.globalAlpha=fade(t,3.5,5.3);c.fillStyle="#174653";let size=51;let lines:string[]=[];
 do{c.font=`${size}px PostcardHand, cursive`;lines=wrap(c,message.replace(/\s+/g," ")||"Your favourite Andaman memories go here…",770);if(lines.length*size*1.15<=225)break;size-=2}while(size>24);
 const lh=size*1.15;const top=260+(225-lines.length*lh)/2+size;lines.forEach((line,i)=>c.fillText(line,750,top+i*lh));
 c.fillStyle="#104957";c.font="33px PostcardTitle, Georgia, serif";c.fillText("With love,",750,532);
 c.fillStyle="#167d82";c.font="42px PostcardHand, cursive";c.fillText(name||"Your name",750,579,670);c.restore();
 c.strokeStyle="#d3b37b";c.lineWidth=2;c.beginPath();c.moveTo(750,604);c.lineTo(1530,604);c.stroke();
 c.fillStyle="#167d82";c.font="23px PostcardSans, sans-serif";c.fillText("FLIGHTS TO ANDAMAN",750,639);c.fillText("ISLAND HOPPING",1145,639);
 drawPostcardMap(c,maps.flight,false,750,656,380,261,t);drawPostcardMap(c,maps.ferry,true,1145,656,380,261,t);
 c.fillStyle="#627b76";c.font="17px PostcardSans, sans-serif";
 c.fillText(maps.flight.geographic||maps.ferry.geographic?"© OpenStreetMap contributors · openstreetmap.org/copyright":"Illustrated geographic map",750,940,770);
 c.font="15px PostcardSans, sans-serif";c.fillText("Illustrated journeys, not tracked routes"+(!maps.flight.geographic||!maps.ferry.geographic?" · schematic fallback":""),750,958,770);
}
function videoType(){
 if(typeof MediaRecorder==="undefined"||typeof HTMLCanvasElement==="undefined"||!("captureStream" in HTMLCanvasElement.prototype))return "";
 const formats=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp8","video/webm"];
 return formats.find(m=>MediaRecorder.isTypeSupported(m))||"";
}
async function makeVideo(d:Draft,mime:string):Promise<Blob>{
 const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=800;renderCard(canvas,d,0);
 const stream=canvas.captureStream(24);
 try{
  const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2_500_000});const chunks:Blob[]=[];
  return await new Promise<Blob>((resolve,reject)=>{
   let frame=0;let watchdog:ReturnType<typeof setTimeout>;let failed=false;
   const fail=(err:unknown)=>{if(failed)return;failed=true;cancelAnimationFrame(frame);clearTimeout(watchdog);if(recorder.state!=="inactive")try{recorder.stop()}catch{};reject(err)};
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   recorder.onerror=()=>fail(new Error("Video recording failed"));
   recorder.onstop=()=>{cancelAnimationFrame(frame);clearTimeout(watchdog);if(!failed){const blob=new Blob(chunks,{type:recorder.mimeType||mime});blob.size?resolve(blob):reject(Error("Empty video"))}};
   try{recorder.start();const start=performance.now();const tick=(now:number)=>{if(failed)return;try{const elapsed=Math.min(duration,(now-start)/1000);renderCard(canvas,d,elapsed);if(elapsed<duration)frame=requestAnimationFrame(tick);else setTimeout(()=>{if(recorder.state==="recording")recorder.stop()},140)}catch(e){fail(e)}};frame=requestAnimationFrame(tick);watchdog=setTimeout(()=>fail(Error("Recording timed out")),25000)}catch(e){fail(e)}
  });
 }finally{stream.getTracks().forEach(track=>track.stop())}
}
function saveFile(file:File){
 const url=URL.createObjectURL(file);const a=document.createElement("a");a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
export default function PostcardStudio(){
 const [familyTag,setFamilyTag]=useState("auto"),[saved,setSaved]=useState("");
 const [name,setName]=useState(""),[message,setMessage]=useState(""),[photo,setPhoto]=useState("group"),[custom,setCustom]=useState(""),[open,setOpen]=useState(false),[ready,setReady]=useState(false),[error,setError]=useState(""),[sharing,setSharing]=useState(false),[playing,setPlaying]=useState(false),[recording,setRecording]=useState(false),[format,setFormat]=useState(""),[video,setVideo]=useState<File|null>(null),[mapNotice,setMapNotice]=useState("");
 const canvas=useRef<HTMLCanvasElement>(null),version=useRef(0),urlRef=useRef(""),animation=useRef(0),draft=useRef<Draft|null>(null);
 const src=photo==="custom"?custom:photos.find(p=>p.key===photo)?.src||photos[0].src;
 const valid=ready&&!!name.trim()&&!!message.trim();const taggedFamily=familyTag==="auto"?(familyOf(name)?.name||"Unassigned"):familyTag;const locked=recording||sharing;
 const stem=`Andaman-postcard-${name.trim().replace(/[^a-zA-Z0-9_-]+/g,"-")||"memory"}`;
 function updateName(v:string){setName(v);setSaved("");const key=v.trim().toLowerCase().split(/\s+/)[0];if(members[key]&&photo!=="custom")setPhoto(members[key])}
 function chooseFile(file:File|undefined){if(!file)return;setError("");if(file.size>20*1024*1024){setError("Choose a photo smaller than 20 MB.");return}if(urlRef.current)URL.revokeObjectURL(urlRef.current);const url=URL.createObjectURL(file);urlRef.current=url;setCustom(url);setPhoto("custom")}
 useEffect(()=>{setFormat(videoType());return()=>{cancelAnimationFrame(animation.current);if(urlRef.current)URL.revokeObjectURL(urlRef.current)}},[]);
 useEffect(()=>{if(!open||!src||!canvas.current)return;const v=++version.current;cancelAnimationFrame(animation.current);setPlaying(false);setReady(false);setError("");setVideo(null);draft.current=null;
  (async()=>{try{const [img,maps]=await Promise.all([loadImage(src),loadCardMaps(),document.fonts.load("51px PostcardHand"),document.fonts.load("86px PostcardTitle"),document.fonts.load("23px PostcardSans")]);if(v!==version.current||!canvas.current)return;const next={img,maps,name:name.trim(),message:message.trim()};draft.current=next;renderCard(canvas.current,next);setMapNotice(maps.flight.geographic&&maps.ferry.geographic?"":"Live map imagery is unavailable; an illustrated fallback will be used.");setReady(true)}catch{if(v===version.current)setError("Could not load the postcard. Try another photo or reopen the editor.")}})();
  return()=>{version.current++;cancelAnimationFrame(animation.current)};
 },[open,src,name,message]);
 function play(){const d=draft.current;if(!d||!canvas.current)return;cancelAnimationFrame(animation.current);if(playing){renderCard(canvas.current,d);setPlaying(false);return}
  setPlaying(true);renderCard(canvas.current,d,0);const start=performance.now();const tick=(now:number)=>{if(!canvas.current)return;const t=Math.min(duration,(now-start)/1000);renderCard(canvas.current,d,t);if(t<duration)animation.current=requestAnimationFrame(tick);else setPlaying(false)};animation.current=requestAnimationFrame(tick)
 }
 async function outputJpg(action:"save"|"download"|"share"){if(!valid||!draft.current)return;setSharing(true);setError("");setSaved("");try{
  const output=document.createElement("canvas");output.width=1600;output.height=1000;renderCard(output,draft.current);
  const blob=await new Promise<Blob>((resolve,reject)=>output.toBlob(b=>b?resolve(b):reject(Error("Export failed")),"image/jpeg",.94));const file=new File([blob],stem+".jpg",{type:"image/jpeg"});
  try{await saveMemory({kind:"postcard",family:taggedFamily,creator:name.trim(),caption:message.trim(),filename:file.name,blob:file});setSaved("Saved to Memories gallery.")}catch{setError("Could not save to local gallery. Download the JPG to keep a copy.")}
  if(action==="save")return; if(action==="share"&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:"Postcards from Andaman"});return}catch(e){if(e instanceof DOMException&&e.name==="AbortError")return}}saveFile(file);
 }catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setError("Could not export the postcard. Try again.")}finally{setSharing(false)}}
 async function createVideo(){
  if(!valid||!format||!draft.current)return;setRecording(true);setVideo(null);setError("");setSaved("");
  try{const blob=await makeVideo(draft.current,format);const ext=blob.type.includes("mp4")?"mp4":"webm";const file=new File([blob],stem+"."+ext,{type:blob.type.split(";")[0]});setVideo(file);try{const previewCanvas=document.createElement("canvas");previewCanvas.width=800;previewCanvas.height=500;renderCard(previewCanvas,draft.current!);const preview=await new Promise<Blob|undefined>(resolve=>previewCanvas.toBlob(b=>resolve(b||undefined),"image/jpeg",.8));await saveMemory({kind:"video",family:taggedFamily,creator:name.trim(),caption:message.trim(),filename:file.name,blob:file,preview});setSaved("Video saved to Memories gallery.")}catch{setError("Video created, but local gallery storage failed. Download it to keep a copy.")}}
  catch{setError("Video could not be created on this browser. Your JPG is still available.")}finally{setRecording(false)}
 }
 async function shareVideo(){if(!video)return;try{if(navigator.canShare?.({files:[video]})){await navigator.share({files:[video],title:"Postcards from Andaman"});return}saveFile(video)}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))setError("Sharing was unavailable. Download the video instead.")}}
 return <details id="postcard-studio" className="panel postcard-studio" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Postcards from Andaman</summary>
 <p className="postcard-intro">Your photo, your words, your favourite memory. Make a postcard to keep or share.</p>
 <label htmlFor="postcard-name">From</label><input id="postcard-name" disabled={locked} list="postcard-names" placeholder="Your first name" maxLength={40} value={name} onChange={e=>updateName(e.target.value)}/><datalist id="postcard-names">{names.map(n=><option key={n} value={n}/>)}</datalist>
 <label htmlFor="postcard-family-tag">Family tag</label><select id="postcard-family-tag" value={familyTag} disabled={locked} onChange={e=>{setFamilyTag(e.target.value);setSaved("")}}><option value="auto">Automatic ({familyOf(name)?.name||"Unassigned"})</option>{families.map(f=><option key={f.name}>{f.name}</option>)}<option value="Trip">Whole trip</option><option>Unassigned</option></select>
 <label htmlFor="postcard-message">Your message</label><textarea id="postcard-message" disabled={locked} maxLength={240} rows={4} placeholder="What will you remember about Andaman?" value={message} onChange={e=>{setMessage(e.target.value);setSaved("")}}/><small className="postcard-count">{message.length}/240</small>
 <label htmlFor="postcard-photo">Photo</label><select id="postcard-photo" disabled={locked} value={photo} onChange={e=>setPhoto(e.target.value)}>{photos.map(p=><option key={p.key} value={p.key}>{p.label}</option>)}{custom&&<option value="custom">My photo</option>}</select>
 <label className="postcard-upload" htmlFor="postcard-file">Or choose a photo from your phone</label><input id="postcard-file" disabled={locked} type="file" accept="image/*" onChange={e=>chooseFile(e.target.files?.[0])}/>
 <div className="postcard-preview"><canvas ref={canvas} width={1600} height={1000} aria-label="Preview of your personalised postcard"/></div>
 {!ready&&open&&!error&&<p className="postcard-status" role="status">Preparing your postcard…</p>}{mapNotice&&<p className="postcard-status">{mapNotice}</p>}
 {error&&<p className="error" role="alert">{error}</p>}
 <button className="postcard-play secondary" disabled={!ready||locked} onClick={play}>{playing?"Stop animation":"Play 8-second animation"}</button>
 <button className="primary memory-save" disabled={!valid||locked} onClick={()=>outputJpg("save")}>Save postcard to gallery</button><div className="postcard-actions"><button className="primary" disabled={!valid||locked} onClick={()=>outputJpg("download")}>Download JPG</button><button className="secondary" disabled={!valid||locked} onClick={()=>outputJpg("share")}>Share JPG</button></div>
 {format?<><button className="primary postcard-video" disabled={!valid||locked} onClick={createVideo}>{recording?"Creating video… (8 seconds)":video?"Create video again":"Create animated video"}</button>{recording&&<p role="status" className="postcard-status">Keep this page open while the video is made.</p>}</>:<p className="postcard-status">This browser supports the animation preview and JPG, but not video recording.</p>}
 {video&&<div className="postcard-video-result"><p role="status">Your {video.type.includes("mp4")?"MP4":"WebM"} video is ready.</p><div className="postcard-actions"><button className="primary" onClick={()=>saveFile(video)}>Download video</button><button className="secondary" onClick={shareVideo}>Share video</button></div></div>}
 {saved&&<p className="notice" role="status">{saved}</p>}<p className="postcard-privacy">Finished postcards and videos are saved automatically when you download, share, or create a video. Saved copies stay in this device’s Memories gallery.</p>
 </details>
}
