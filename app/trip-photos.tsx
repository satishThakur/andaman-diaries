"use client";
import {useEffect,useRef,useState} from "react";
const photos=[
 {src:"/trip/beach-group.webp",alt:"Our Andaman group on the beach",position:"center 70%"},
 {src:"/trip/resort-group.webp",alt:"Our group outside the resort",position:"center 76%"},
 {src:"/trip/beach-friends.webp",alt:"Friends enjoying the Andaman beach",position:"center 60%"}
];
export default function TripPhotos(){
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[expanded,setExpanded]=useState(false);
 const start=useRef<number|null>(null),swiped=useRef(false),dialog=useRef<HTMLDialogElement>(null);
 function move(delta:number){setIndex(i=>(i+delta+photos.length)%photos.length)}
 useEffect(()=>{if(paused||expanded||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const interval=setInterval(()=>setIndex(i=>(i+1)%photos.length),6000);return ()=>clearInterval(interval)},[index,paused,expanded]);
 useEffect(()=>{if(expanded){dialog.current?.showModal()}else if(dialog.current?.open){dialog.current.close()}},[expanded]);
 return <section className="trip-photos" aria-label="Trip photos">
  <div className="photo-frame" onTouchStart={e=>{start.current=e.touches[0].clientX;swiped.current=false}} onTouchEnd={e=>{if(start.current===null)return;const diff=e.changedTouches[0].clientX-start.current;start.current=null;if(Math.abs(diff)>42){swiped.current=true;move(diff<0?1:-1)}}}>
   <button type="button" className="photo-open" aria-label="View full trip photo" onClick={()=>{if(!swiped.current)setExpanded(true);swiped.current=false}}>
    {photos.map((p,i)=><img key={p.src} src={p.src} alt={i===index?p.alt:""} aria-hidden={i!==index} className={i===index?"photo active":"photo"} style={{objectPosition:p.position}}/>)}
   </button>
   <button className="photo-prev" type="button" aria-label="Previous photo" onClick={()=>move(-1)}>‹</button>
   <button className="photo-next" type="button" aria-label="Next photo" onClick={()=>move(1)}>›</button>
   <div className="photo-dots">{photos.map((p,i)=><button key={p.src} aria-label={"Show photo "+(i+1)} aria-pressed={i===index} onClick={()=>setIndex(i)}><span/></button>)}</div>
   <button className="photo-pause" type="button" aria-label={paused?"Play photo slideshow":"Pause photo slideshow"} onClick={()=>setPaused(v=>!v)}>{paused?"▶":"Ⅱ"}</button>
  </div>
  <dialog ref={dialog} className="photo-dialog" onClose={()=>setExpanded(false)} onCancel={()=>setExpanded(false)} onClick={e=>{if(e.target===e.currentTarget)setExpanded(false)}}>
   <div className="fullphoto"><img src={photos[index].src} alt={photos[index].alt}/><button type="button" className="photo-close" onClick={()=>setExpanded(false)} aria-label="Close photo">×</button><button type="button" className="photo-prev" onClick={()=>move(-1)} aria-label="Previous photo">‹</button><button type="button" className="photo-next" onClick={()=>move(1)} aria-label="Next photo">›</button></div>
  </dialog>
 </section>
}
