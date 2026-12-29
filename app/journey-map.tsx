"use client";
import {useState,useEffect} from "react";
import {families} from "./families";
export const landPath="M124 24 L152 15 181 25 202 16 227 35 240 48 264 59 282 76 310 91 334 92 352 111 372 117 382 103 405 91 428 100 445 82 474 78 493 91 476 117 453 129 431 129 418 150 401 156 392 145 365 148 349 174 329 196 316 214 297 230 282 247 265 269 244 290 221 301 204 285 188 260 177 236 164 209 150 184 139 172 120 169 107 148 88 147 77 133 91 118 110 122 127 107 144 89 142 70 120 52 Z";
export const islandPath="M473 222 l5 -5 4 5 -3 12 -5 5 -3 -5 Z M473 240 l5 -3 5 4 -4 9 -5 7 -3 -5 Z M473 258 l5 -3 4 4 -2 9 -4 9 -4 -6 Z M479 285 l3 -3 4 4 -1 7 -4 3 -3 -4 Z M481 302 l3 -3 3 4 -1 7 -4 1 Z";
export const journeys=[
 {city:"Delhi",x:180,y:86,color:"#f9ce84",path:"M180 86 Q440 76 476 269"},
 {city:"Mumbai",x:128,y:188,color:"#f5a7a0",path:"M128 188 Q280 97 476 269"},
 {city:"Bengaluru",x:208,y:263,color:"#77ead7",path:"M208 263 Q345 190 476 269"},
];
export type Point={x:number;y:number};
export type View={zoom:number;width:number;height:number;scale:number;lon:number;lat:number};
export const wide:View={zoom:4,width:560,height:385,scale:1.27,lon:83.5,lat:19.75};
export const local:View={zoom:9,width:560,height:385,scale:1.53,lon:92.89,lat:11.85};
const tileServer="https://tile.openstreetmap.org";
function world(lon:number,lat:number,z:number):Point{const n=256*2**z;const r=lat*Math.PI/180;return{x:(lon+180)/360*n,y:(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n}}
function origin(v:View){const c=world(v.lon,v.lat,v.zoom);return{x:c.x-v.width/(2*v.scale),y:c.y-v.height/(2*v.scale)}}
export function project(v:View,lon:number,lat:number){const p=world(lon,lat,v.zoom),o=origin(v);return{x:(p.x-o.x)*v.scale,y:(p.y-o.y)*v.scale}}
export function tiles(v:View){const o=origin(v),t=[];for(let x=Math.floor(o.x/256);x<=Math.floor((o.x+v.width/v.scale-1)/256);x++)for(let y=Math.floor(o.y/256);y<=Math.floor((o.y+v.height/v.scale-1)/256);y++)t.push({key:x+":"+y,src:tileServer+"/"+v.zoom+"/"+x+"/"+y+".png",left:(x*256-o.x)*v.scale/v.width*100,top:(y*256-o.y)*v.scale/v.height*100,width:256*v.scale/v.width*100,height:256*v.scale/v.height*100});return t}
function poly(v:View,coords:number[][]){return coords.map(([lon,lat])=>{const p=project(v,lon,lat);return p.x+","+p.y}).join(" ")}
export const mainCities=[{city:"Delhi",lon:77.21,lat:28.61,color:"#a64021",light:"#f9ce84",arc:[380,80],label:[0,-17]},{city:"Mumbai",lon:72.88,lat:19.08,color:"#a72a63",light:"#f5a7a0",arc:[260,90],label:[0,-17]},{city:"Bengaluru",lon:77.59,lat:12.97,color:"#087a77",light:"#77ead7",arc:[350,230],label:[0,-17]}];
export const port={name:"Port Blair",lon:92.75,lat:11.67};
export const hav={name:"Havelock",lon:92.99,lat:12.03};
export const neil={name:"Neil",lon:93.04,lat:11.83};
const xy=(p:Point)=>p.x.toFixed(1)+" "+p.y.toFixed(1);
function Plane({path,color,delay}:{path:string;color:string;delay:number}){
 return <g className="moving-vehicle"><animateMotion path={path} dur="11s" begin={delay+"s"} repeatCount="indefinite" rotate="auto"/><circle r="12" fill="white" stroke={color} strokeWidth="1.4"/><path d="M12 0 3 -2 -3 -10 -6 -10 -3 -2 -9 -2 -12 -5 -13 -5 -12 0 -13 5 -12 5 -9 2 -3 2 -6 10 -3 10 3 2Z" transform="scale(.72)" fill={color}/></g>
}
function Boat({path}:{path:string}){
 return <g className="moving-vehicle"><animateMotion path={path} dur="16s" repeatCount="indefinite" rotate="auto"/><circle r="13" fill="white" stroke="#097b87" strokeWidth="1.4"/><path d="M-9 -5H1L10 0 1 5H-9Z" fill="#087c90"/><path d="M-6 -3H1V3H-6Z" fill="#b9f5e6"/><path d="M-10 -4L-13 -6M-10 4L-13 6" stroke="#087c90" strokeWidth="1.2" strokeLinecap="round"/></g>
}
function Route({path,color}:{path:string;color:string}){return <><path d={path} stroke="white" strokeWidth="5.2" strokeOpacity=".85" fill="none"/><path className="flight-path" d={path} fill="none" stroke={color} strokeWidth="2.7" strokeDasharray="5 7" strokeLinecap="round"/></>}
function Marker({point,label,color,dx=0,dy=-15}:{point:Point;label:string;color:string;dx?:number;dy?:number}){
 return <g><circle cx={point.x} cy={point.y} r="7.5" fill={color} stroke="white" strokeWidth="2.5"/><text x={point.x+dx} y={point.y+dy} textAnchor={dx<0?"end":dx>0?"start":"middle"} fill="#193b48" fontSize="20" fontWeight="750" stroke="white" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke">{label}</text></g>
}
export function fallbackLand(isLocal:boolean){
 return isLocal?[
 [[92.49,12.16],[92.60,12.31],[92.73,12.25],[92.69,12.14],[92.76,12.02],[92.70,11.89],[92.79,11.73],[92.75,11.59],[92.66,11.51],[92.57,11.67],[92.53,11.84],[92.55,12.03]],
 [[92.95,12.16],[93.02,12.14],[93.06,12.04],[93.02,11.93],[92.94,11.97],[92.89,12.06]],
 [[92.99,11.88],[93.08,11.89],[93.11,11.84],[93.05,11.79],[92.98,11.81]],
 [[92.79,12.13],[92.86,12.17],[92.89,12.10],[92.83,12.02],[92.77,12.06]]
 ]:[
 [[64,34],[74,36],[78,34],[80,31],[81,29],[84,28],[88,27],[89,26],[91,26],[92,27],[97,29],[101,25],[99,20],[96,16],[95,15],[94,19],[92,21],[90,22],[88,22],[86,20],[83,18],[81,16],[80,13],[79,10],[77.5,8],[76,9],[74,14],[73,18],[72.6,20],[72,21],[69,21],[68,23],[67,25],[64,25]],
 [[79.5,9.5],[81,8.7],[82,7],[81,6],[80,5.9],[79.5,7]],
 [[92.8,13.6],[93.0,13.45],[92.9,12.6],[93.08,12.0],[92.75,11.5],[92.6,12.5]],
 [[93.4,9.0],[93.6,8.8],[93.5,8.1],[93.3,8.2]]
 ];
}
function Fallback({v,isLocal}:{v:View;isLocal:boolean}){
 const land=fallbackLand(isLocal);
 return <><rect width={v.width} height={v.height} fill="#bce5ec"/>{land.map((p,i)=><polygon key={i} points={poly(v,p)} fill="#f5edcf" stroke="#91b5a1" strokeWidth="1.5"/>)}{!isLocal&&<g fill="#568692" fontSize="14" fontStyle="italic"><text x="64" y="245">Arabian Sea</text><text x="380" y="185">Bay of Bengal</text></g>}</>
}
function GeoMap({v,isLocal=false}:{v:View;isLocal?:boolean}){
 const ts=tiles(v),[loaded,setLoaded]=useState<string[]>([]),[failed,setFailed]=useState(false);
 const ready=!failed&&loaded.length===ts.length;
 // Check the initial images after hydration too (they may already be in browser cache).
 useEffect(()=>{const id=isLocal?"island-tiles":"india-tiles";const root=document.getElementById(id);if(!root)return;for(const img of root.querySelectorAll("img")){if(img.complete){if(img.naturalWidth>0){const key=img.dataset.tile;if(key)setLoaded(old=>old.includes(key)?old:[...old,key]);}else setFailed(true)}}},[isLocal]);
 const destination=project(v,port.lon,port.lat);
 const h=project(v,hav.lon,hav.lat),n=project(v,neil.lon,neil.lat);
 const legs=[`M${xy(destination)} Q${destination.x+20} ${h.y+22} ${xy(h)}`,`M${xy(h)} Q${n.x+22} ${(h.y+n.y)/2} ${xy(n)}`,`M${xy(n)} Q${destination.x+40} ${destination.y+19} ${xy(destination)}`];
 const ferryLoop=legs[0]+legs[1].replace(/^M[^Q]+/," ")+legs[2].replace(/^M[^Q]+/," ");
 return <div className="geo-map" style={{aspectRatio:v.width+"/"+v.height}}>
 <div className={"map-tiles"+(ready?" ready":"")} id={isLocal?"island-tiles":"india-tiles"} aria-hidden="true">{!failed&&ts.map(t=><img key={t.key} data-tile={t.key} className="map-tile" src={t.src} alt="" referrerPolicy="strict-origin-when-cross-origin" draggable={false} style={{left:t.left+"%",top:t.top+"%",width:t.width+"%",height:t.height+"%"}} onLoad={()=>setLoaded(old=>old.includes(t.key)?old:[...old,t.key])} onError={()=>setFailed(true)}/>)}</div>
 <svg viewBox={`0 0 ${v.width} ${v.height}`} role="img" aria-label={isLocal?"Ferry route from Port Blair to Havelock, Neil and back to Port Blair":"Map of journeys from Delhi, Mumbai and Bengaluru to Port Blair"}>
 {!ready&&<Fallback v={v} isLocal={isLocal}/>}
 {isLocal?<>{legs.map((p,i)=><Route path={p} key={i} color="#087c90"/>)}<Boat path={ferryLoop}/><Marker point={destination} label="Port Blair" color="#087c90" dx={-14} dy={14}/><Marker point={h} label="Havelock" color="#087c90" dx={14} dy={-9}/><Marker point={n} label="Neil" color="#087c90" dx={14} dy={13}/></>:<>
 {mainCities.map((j,i)=>{const p=project(v,j.lon,j.lat);const path=`M${xy(p)} Q${j.arc.join(" ")} ${xy(destination)}`;return <g key={j.city}><Route path={path} color={j.color}/><Plane path={path} color={j.color} delay={i*2-3}/><Marker point={p} label={j.city} color={j.color}/></g>})}
 <circle cx={destination.x} cy={destination.y} r="17" fill="#087c90" opacity=".18"/><Marker point={destination} label="Port Blair" color="#087c90" dx={-13} dy={22}/>
 </>}
 </svg>
 <div className="map-credit">{ready?<><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></>:failed?"Illustrated map · live tiles unavailable":"Illustrated map · loading geographic tiles"}</div>
 </div>
}
const scapiaStores={ios:"https://apps.apple.com/in/app/scapia-a-card-for-travellers/id1625270866",android:"https://play.google.com/store/apps/details?id=cards.scapia.android"};
function ScapiaBanner(){
 const [platform,setPlatform]=useState<"ios"|"android"|null>(null);
 const [choose,setChoose]=useState(false);
 useEffect(()=>{
  const ua=navigator.userAgent;
  if(/Android/i.test(ua))setPlatform("android");
  else if(/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1))setPlatform("ios");
 },[]);
 return <>
 <a className="journey-heading scapia-cta" href={platform?scapiaStores[platform]:scapiaStores.ios} target="_blank" rel="noopener noreferrer" aria-label={platform==="android"?"Get Scapia on Google Play":platform==="ios"?"Get Scapia on the App Store":"Get Scapia — choose your app store"} aria-expanded={platform?undefined:choose} onClick={e=>{if(!platform){e.preventDefault();setChoose(v=>!v)}}}>
 <span className="scapia-kicker">Six families. One island adventure.</span><h2>Tap everywhere.<br/>Travel anywhere.</h2><span className="scapia-cta-label">Get Scapia <span aria-hidden="true">↗</span></span>
 </a>
 {choose&&!platform&&<div className="scapia-store-options"><a href={scapiaStores.ios} target="_blank" rel="noopener noreferrer">App Store · iPhone</a><a href={scapiaStores.android} target="_blank" rel="noopener noreferrer">Google Play · Android</a></div>}
 </>;
}
export default function JourneyMap(){
 const [expanded,setExpanded]=useState<"flight"|"ferry"|null>(null);
 return <section className="journey-hero" aria-label="Our journeys to Andaman">
 <ScapiaBanner/>
 <div className={"journey-maps"+(expanded?" expanded":"")}>
  <div className="journey-map-card" hidden={expanded==="ferry"}><button className="map-expand" type="button" aria-expanded={expanded==="flight"} aria-label={expanded==="flight"?"Collapse flight map":"Expand flight map"} onClick={()=>setExpanded(v=>v==="flight"?null:"flight")}><span>Flights</span><span aria-hidden="true">{expanded==="flight"?"−":"⤢"}</span></button><GeoMap v={wide}/></div>
  <div className="journey-map-card" hidden={expanded==="flight"}><button className="map-expand" type="button" aria-expanded={expanded==="ferry"} aria-label={expanded==="ferry"?"Collapse island hopping map":"Expand island hopping map"} onClick={()=>setExpanded(v=>v==="ferry"?null:"ferry")}><span>Island hopping</span><span aria-hidden="true">{expanded==="ferry"?"−":"⤢"}</span></button><GeoMap v={local} isLocal/></div>
 </div>
 <p className="ferry-stops">Port Blair · Havelock · Neil · Port Blair</p>
 <div className="journey-cities">{mainCities.map(j=><div className="journey-city" key={j.city}><h3><i style={{background:j.light}}/>{j.city}</h3>{families.filter(f=>f.city===j.city).map(f=><div className="journey-family" key={f.name}>{f.photo?<img src={f.photo} alt=""/>:<span className="journey-initial">{f.name[0]}</span>}<span>{f.name}</span></div>)}</div>)}</div>
 <p className="journey-note">Illustrated journeys, not actual flight or ferry tracks.</p>
 </section>;
}
