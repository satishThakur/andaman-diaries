// Canvas art direction for the Andaman travel journal. Images are never generated or retouched.
import {families} from "./families";
export type Framing="smart"|"fit"|"fill";
export type JournalPhoto={id:string;name:string;src:string};
type Frame={x:number;y:number;w:number;h:number};
const W=1800, X=99, RIGHT=1701, GAP=47, NOTE=66, INK="#164b50", PAPER="#f7f1e6", MUTED="#668279", LINE="#c9bda7";
const focus:Record<string,number>={beach:.645,friends:.59,resort:.69,Lagoon:.70,Coral:.67,Reef:.61,Palm:.67,Cove:.64,"bay-beach":.60,"bay-pool":.43,"bay-resort":.60};
const notes:Record<string,string>={beach:"The beach crew",friends:"Sunshine, smiles and friendship",resort:"Christmas with our favourite people",Lagoon:"Together is our favourite place.",Coral:"Together is our favourite place.",Reef:"Together is our favourite place.",Palm:"Together is our favourite place.",Cove:"Together is our favourite place.","bay-beach":"Little moments, big memories.","bay-pool":"Pool day","bay-resort":"Our little island star"};
const groupIds=new Set(["beach","friends","resort"]);
export function journalHeight(n:number){return n>=8?3070:2470}
function aspect(im:HTMLImageElement,p:JournalPhoto,mode:Framing){return mode!=="fit"&&groupIds.has(p.id)?1.55:Math.max(.40,Math.min(2.35,im.naturalWidth/im.naturalHeight))}
function layout(images:HTMLImageElement[],photos:JournalPhoto[],mode:Framing):Frame[]{
 const n=images.length, h=journalHeight(n), end=h-425, top=365, full=RIGHT-X, out:Frame[]=[];
 function row(start:number,count:number,y:number,rowH:number){
  const weights=images.slice(start,start+count).map((im,i)=>aspect(im,photos[start+i],mode));const usable=full-GAP*(count-1),sum=weights.reduce((a,b)=>a+b,0);let x=X;
  for(let i=0;i<count;i++){const width=i===count-1?RIGHT-x:Math.round(usable*(.35/count+.65*weights[i]/sum));out[start+i]={x,y,w:width,h:rowH};x+=width+GAP}
 }
 if(n===1){out[0]={x:X,y:top,w:full,h:end-top};return out}
 if(n===2){if(images[0].naturalWidth/images[0].naturalHeight>1.0){const hh=(end-top-NOTE)/2;out[0]={x:X,y:top,w:full,h:hh};out[1]={x:X,y:top+hh+NOTE,w:full,h:hh}}else row(0,2,top,end-top);return out}
 const portrait=images[0].naturalWidth/images[0].naturalHeight<=1.02;
 if(!portrait){
  const heroH=n<=4?Math.round((end-top-NOTE)*.53):Math.round((end-top-2*NOTE)*.39);out[0]={x:X,y:top,w:full,h:heroH};
  const remain=n-1, rows=remain<=3?1:remain<=6?2:3,rh=(end-(top+heroH+NOTE)-(rows-1)*NOTE)/rows;let pos=1,y=top+heroH+NOTE;
  for(let r=0;r<rows;r++){const count=Math.ceil((n-pos)/(rows-r));row(pos,count,y,rh);pos+=count;y+=rh+NOTE}return out;
 }
 const heroH=n<=4?end-top:1110, sideCount=n<=4?n-1:2, sideH=(heroH-(sideCount-1)*NOTE)/sideCount;
 out[0]={x:X,y:top,w:800,h:heroH};
 for(let i=0;i<sideCount;i++)out[1+i]={x:946,y:top+i*(sideH+NOTE),w:755,h:sideH};
 if(n>4){const rows=n>=8?2:1;let pos=3,y=top+heroH+99;const rh=(end-y-(rows-1)*NOTE)/rows;
 for(let r=0;r<rows;r++){const count=Math.ceil((n-pos)/(rows-r));row(pos,count,y,rh);pos+=count;y+=rh+NOTE}}
 return out;
}
function wrap(c:CanvasRenderingContext2D,s:string,w:number){const lines:string[]=[];let line="";for(const word of s.trim().split(/\s+/)){if(!word)continue;const trial=line?line+" "+word:word;if(c.measureText(trial).width>w&&line){lines.push(line);line=word}else line=trial;while(c.measureText(line).width>w&&line.length>1){let j=1;while(j<line.length&&c.measureText(line.slice(0,j+1)).width<=w)j++;lines.push(line.slice(0,j));line=line.slice(j)}}if(line)lines.push(line);return lines}
function line(c:CanvasRenderingContext2D,x1:number,y1:number,x2:number,y2:number,color=LINE,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function put(c:CanvasRenderingContext2D,t:string,x:number,y:number,font:string,color=INK,maxWidth?:number){c.fillStyle=color;c.font=font;if(maxWidth)c.fillText(t,x,y,maxWidth);else c.fillText(t,x,y)}
function photoFrame(c:CanvasRenderingContext2D,im:HTMLImageElement,p:JournalPhoto,f:Frame,mode:Framing){
 const {x,y,w,h}=f, iw=im.naturalWidth,ih=im.naturalHeight, ir=iw/ih,fr=w/h;
 // Known group frames may crop vertical sky/water, never alter the photographed people.
 // Unknown user uploads default to fully visible photos, with tight white print borders.
 const knownGroup=groupIds.has(p.id),knownPortrait=p.id in focus&&!knownGroup;
 const groupCrop=mode==="smart"&&knownGroup&&fr>=.90;
 const boxW=groupCrop?Math.min(w,h*1.6):w,boxH=h;
 const cover=mode==="fill"||groupCrop||(mode==="smart"&&knownPortrait&&fr>=ir&&fr<=ir*1.29);
 const scale=cover?Math.max(boxW/iw,boxH/ih):Math.min(w/iw,h/ih);
 const dw=cover?boxW:iw*scale,dh=cover?boxH:ih*scale,px=x+(w-dw)/2,py=y+(h-dh)/2;
 c.fillStyle="#fffdf7";c.fillRect(px-10,py-10,dw+20,dh+20);c.strokeStyle="#dfd6c4";c.lineWidth=2;c.strokeRect(px-10,py-10,dw+20,dh+20);
 if(cover){const sw=dw/scale,sh=dh/scale,sx=Math.max(0,(iw-sw)/2),sy=Math.max(0,Math.min(ih-sh,ih*(focus[p.id]??.5)-sh/2));c.drawImage(im,sx,sy,sw,sh,px,py,dw,dh)}else c.drawImage(im,px,py,dw,dh);
 if(notes[p.id])put(c,notes[p.id],px,py+dh+45,"bold 31px PostcardHand, cursive",INK,dw+10);
}
export function drawJournal(canvas:HTMLCanvasElement,images:HTMLImageElement[],photos:JournalPhoto[],name:string,caption:string,mode:Framing){
 const H=journalHeight(images.length);if(canvas.width!==W)canvas.width=W;if(canvas.height!==H)canvas.height=H;
 const c=canvas.getContext("2d");if(!c)throw Error("Canvas unavailable");
 c.fillStyle=PAPER;c.fillRect(0,0,W,H);c.strokeStyle=LINE;c.lineWidth=2;c.strokeRect(35,35,W-70,H-70);c.textAlign="left";c.textBaseline="alphabetic";
 put(c,"A N D A M A N   D I A R I E S   /   2 0 2 6",96,108,"31px PostcardSans, sans-serif");
 put(c,"The "+name+" Family",96,226,"110px PostcardTitle, Georgia, serif",INK,1250);
 const family=families.find(f=>f.name===name)!;
 put(c,family.city+" to Andaman  ·  24–29 December",100,278,"32px PostcardSans, sans-serif",MUTED,1250);
 line(c,85,305,1715,305,"#b0c2b5");line(c,85,307,580,307,"#c48955",5);
 c.save();c.translate(1470,148);c.rotate(9*Math.PI/180);c.strokeStyle="#648c83";c.lineWidth=3;c.beginPath();c.arc(0,0,103,0,2*Math.PI);c.stroke();c.setLineDash([5,6]);c.lineWidth=1.5;c.beginPath();c.arc(0,0,91,0,2*Math.PI);c.stroke();c.setLineDash([]);c.textAlign="center";
 put(c,"A N D A M A N",0,-32,"22px PostcardSans, sans-serif","#648c83");put(c,"I S L A N D  D A Y S",0,55,"19px PostcardSans, sans-serif","#648c83");
 for(const y of [5,23]){c.beginPath();c.moveTo(-60,y);c.bezierCurveTo(-30,y-20,-30,y-20,0,y);c.bezierCurveTo(30,y+20,30,y+20,60,y);c.stroke()}c.restore();
 const frames=layout(images,photos,mode);frames.forEach((f,i)=>photoFrame(c,images[i],photos[i],f,mode));
 const rule=H-338;line(c,95,rule,1705,rule);
 // Distinct first sentence, then the rest of the editable caption in a readable body.
 const clean=caption.trim().replace(/\s+/g," ");const sentence=clean.startsWith("Five nights. Six families. A thousand reasons to smile.")?"Five nights. Six families. A thousand reasons to smile.":clean.match(/^.{12,95}?[.!?](?:\s|$)/)?.[0]?.trim()||"";
 const title=sentence&&clean.length>sentence.length+20?sentence:"";const body=title?clean.slice(title.length).trim():clean;
 let y=rule+57;
 if(title){let size=53;c.font=size+"px PostcardTitle, Georgia, serif";while(c.measureText(title).width>1600&&size>30)c.font=(--size)+"px PostcardTitle, Georgia, serif";put(c,title,98,y,size+"px PostcardTitle, Georgia, serif");y+=57}
 let size=37,lines:string[]=[];const limit=H-118-y;
 do{c.font=size+"px PostcardSans, sans-serif";lines=wrap(c,body,1600);if(lines.length*size*1.23<=limit+size)break;size-=1}while(size>22);
 lines.forEach((l,i)=>put(c,l,100,y+i*size*1.23,size+"px PostcardSans, sans-serif"));
 const all=[...family.members,...family.children];const signature=all.slice(0,-1).join(", ")+" & "+all[all.length-1];
 put(c,"With love, "+signature,100,H-94,"bold 42px PostcardHand, cursive",INK,1100);
 c.textAlign="right";put(c,"PORT BLAIR  ·  HAVELOCK  ·  NEIL",1700,H-100,"22px PostcardSans, sans-serif",MUTED,500);c.textAlign="left";
}
