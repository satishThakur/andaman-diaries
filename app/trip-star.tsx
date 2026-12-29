"use client";
import {useEffect,useRef,useState} from "react";
const photos=[
 {src:"/trip/anyaold.webp",alt:"Anya enjoying the beach",position:"center 64%"},
 {src:"/trip/anyaold-pool.webp",alt:"Anya playing in the pool",position:"center 28%"},
 {src:"/trip/anyaold-resort.webp",alt:"Anya sitting on the resort steps",position:"center 60%"},
];
export default function TripStar(){
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 const start=useRef<number|null>(null), section=useRef<HTMLElement>(null);
 const [visible,setVisible]=useState(false);
 useEffect(()=>{if(!section.current)return;if(!("IntersectionObserver" in window)){setVisible(true);return;}const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.1});observer.observe(section.current);return()=>observer.disconnect()},[]);
 const change=(delta:number)=>setIndex(i=>(i+delta+photos.length)%photos.length);
 useEffect(()=>{if(!visible||paused||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const t=setInterval(()=>setIndex(i=>(i+1)%photos.length),4000);return()=>clearInterval(t)},[index,paused,visible]);
 return <section ref={section} className="panel trip-star" aria-label="Star of the trip"><div className="star-carousel"><div className="star-frame" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{if(start.current===null)return;const d=e.changedTouches[0].clientX-start.current;start.current=null;if(Math.abs(d)>30)change(d<0?1:-1)}}>
 {photos.map((p,i)=><img key={p.src} src={p.src} alt={i===index?p.alt:""} aria-hidden={i!==index} className={i===index?"star-photo active":"star-photo"} style={{objectPosition:p.position}}/>)}
 </div><div className="star-controls"><button type="button" onClick={()=>change(-1)} aria-label="Previous star photo">‹</button><button type="button" onClick={()=>setPaused(p=>!p)} aria-label={paused?"Play star slideshow":"Pause star slideshow"}>{paused?"▶":"Ⅱ"}</button><button type="button" onClick={()=>change(1)} aria-label="Next star photo">›</button></div></div><div><p className="star-kicker">★ Star of the trip</p><h2>Anya Bay</h2><p>Our little beach explorer!</p><p className="star-count">{index+1} of {photos.length}</p></div></section>
}
