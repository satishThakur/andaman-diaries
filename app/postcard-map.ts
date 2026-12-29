import {wide,local,project,tiles,mainCities,port,hav,neil,fallbackLand,type View,type Point} from "./journey-map";
export type Basemap={canvas:HTMLCanvasElement;geographic:boolean};
export type CardMaps={flight:Basemap;ferry:Basemap};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const progress=(t:number,start:number,end:number)=>clamp((t-start)/(end-start));
export const fade=(t:number,start:number,end:number)=>{const a=progress(t,start,end);return a*a*(3-2*a)};
function tileImage(src:string){return new Promise<HTMLImageElement>((resolve,reject)=>{
 const img=new Image();img.crossOrigin="anonymous";img.referrerPolicy="strict-origin-when-cross-origin";
 const timeout=setTimeout(()=>{img.onload=null;img.onerror=null;reject(new Error("Map tile timed out"))},7500);
 img.onload=()=>{clearTimeout(timeout);resolve(img)};img.onerror=()=>{clearTimeout(timeout);reject(new Error("Map tile unavailable"))};img.src=src;
})}
async function loadMap(v:View,isLocal:boolean):Promise<Basemap>{
 const canvas=document.createElement("canvas");canvas.width=v.width;canvas.height=v.height;const c=canvas.getContext("2d");if(!c)throw new Error("Canvas unavailable");
 try{
  const ts=tiles(v);const images=await Promise.all(ts.map(t=>tileImage(t.src)));
  ts.forEach((t,i)=>c.drawImage(images[i],t.left*v.width/100,t.top*v.height/100,t.width*v.width/100,t.height*v.height/100));
  // Validate that the browser permits exporting the visible, attributed map.
  c.getImageData(0,0,1,1);
  return {canvas,geographic:true};
 }catch{
  // Redraw in a new, origin-clean backing canvas if tiles fail or deny CORS.
  canvas.width=v.width;canvas.height=v.height;c.fillStyle="#bce5ec";c.fillRect(0,0,v.width,v.height);
  c.fillStyle="#f5edcf";c.strokeStyle="#91b5a1";c.lineWidth=1.5;
  for(const polygon of fallbackLand(isLocal)){c.beginPath();polygon.forEach(([lon,lat],i)=>{const p=project(v,lon,lat);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y)});c.closePath();c.fill();c.stroke()}
  return {canvas,geographic:false};
 }
}
let mapPromise:Promise<CardMaps>|null=null;
export function loadCardMaps(){return mapPromise??=Promise.all([loadMap(wide,false),loadMap(local,true)]).then(([flight,ferry])=>({flight,ferry}))}
type Curve={from:Point,control:Point,to:Point,color:string};
const interpolate=(a:Point,b:Point,t:number)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
function route(c:CanvasRenderingContext2D,r:Curve,p:number,vehicle:"plane"|"boat"){
 if(p<=0)return;
 const a=interpolate(r.from,r.control,p),b=interpolate(r.control,r.to,p),tip=interpolate(a,b,p);
 c.save();c.lineCap="round";
 const stroke=()=>{c.beginPath();c.moveTo(r.from.x,r.from.y);c.quadraticCurveTo(a.x,a.y,tip.x,tip.y);c.stroke()};
 c.strokeStyle="#fff";c.lineWidth=7;stroke();c.strokeStyle=r.color;c.lineWidth=4;c.setLineDash([7,6]);stroke();c.setLineDash([]);
 if(p<1){
  c.translate(tip.x,tip.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.fillStyle="#fff";c.strokeStyle=r.color;c.lineWidth=2;c.beginPath();c.arc(0,0,15,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=r.color;
  if(vehicle==="plane")c.fill(new Path2D("M12 0 3 -2 -3 -11 -7 -11 -3 -2 -9 -2 -13 -5 -13 5 -9 2 -3 2 -7 11 -3 11 3 2Z"));
  else{c.fill(new Path2D("M-10 -6H1L12 0 1 6H-10Z"));c.fillStyle="#b9f5e6";c.fillRect(-7,-3,8,6)}
 }
 c.restore();
}
function marker(c:CanvasRenderingContext2D,p:Point,label:string,color:string,dx=0,dy=-18){
 c.save();c.strokeStyle="white";c.lineWidth=3;c.fillStyle=color;c.beginPath();c.arc(p.x,p.y,7,0,Math.PI*2);c.fill();c.stroke();c.fillStyle="#193b48";c.strokeStyle="#fff";c.lineWidth=5;c.lineJoin="round";c.font="bold 24px PostcardSans, sans-serif";c.textAlign=dx<0?"right":dx>0?"left":"center";c.strokeText(label,p.x+dx,p.y+dy);c.fillText(label,p.x+dx,p.y+dy);c.restore()
}
export function drawPostcardMap(c:CanvasRenderingContext2D,base:Basemap,isLocal:boolean,x:number,y:number,w:number,h:number,t:number){
 const v=isLocal?local:wide;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/v.width,h/v.height);c.drawImage(base.canvas,0,0);
 const p=project(v,port.lon,port.lat);
 if(isLocal){
  const a=project(v,hav.lon,hav.lat),b=project(v,neil.lon,neil.lat);
  const legs:Curve[]=[{from:p,control:{x:p.x+20,y:a.y+22},to:a,color:"#087c90"},{from:a,control:{x:b.x+22,y:(a.y+b.y)/2},to:b,color:"#087c90"},{from:b,control:{x:p.x+40,y:p.y+19},to:p,color:"#087c90"}];
  legs.forEach((r,i)=>route(c,r,progress(t,2.0+i*.68,2.72+i*.68),"boat"));
  marker(c,p,"Port Blair","#087c90",-14,14);marker(c,a,"Havelock","#087c90",14,-9);marker(c,b,"Neil","#087c90",14,13);
 }else{
  mainCities.forEach((j,i)=>{const a=project(v,j.lon,j.lat);route(c,{from:a,control:{x:j.arc[0],y:j.arc[1]},to:p,color:j.color},progress(t,i*.25,1.7+i*.25),"plane");marker(c,a,j.city,j.color)});
  marker(c,p,"Port Blair","#087c90",-13,25)
 }
 c.restore();
 c.strokeStyle="#b1c7c2";c.lineWidth=2;c.strokeRect(x,y,w,h);
}
