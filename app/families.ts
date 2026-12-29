export const families=[
 {name:"Coral",members:["Arjun","Mira"],children:["Rhea"],city:"Mumbai",photo:"/families/coral.webp"},
 {name:"Lagoon",members:["Tara","Vikram"],children:["Neil"],city:"Bengaluru",photo:"/families/lagoon.webp"},
 {name:"Reef",members:["Nina","Dev"],children:["Ishan"],city:"Bengaluru",photo:"/families/reef.webp",aliases:["Reefs"]},
 {name:"Palm",members:["Kabir","Leela"],children:["Anay"],city:"Delhi",photo:"/families/palm.webp"},
 {name:"Cove",members:["Ravi","Isha"],children:["Shaurya"],city:"Bengaluru",photo:"/families/cove.webp"},
 {name:"Bay",members:["Aman","Dia"],children:["Rohan","Anya"],city:"Delhi",photo:"/families/bay.webp"},
];
export const norm=(s:string)=>s.trim().toLowerCase().replace(/\s+/g," ");
// Keep any earlier spellings associated with the correct person without rewriting expenses.
const renamedMembers:Record<string,string>={ish:"ishan",shauryaold:"shaurya",ro:"rohan",anyaold:"anya"};
function canonicalName(name:string){
 const [first,...rest]=norm(name).split(" ");
 return [renamedMembers[first]??first,...rest].join(" ");
}
export function familyOf(name:string){
 const n=canonicalName(name);
 return families.find(f=>[f.name,...f.aliases??[]].some(surname=>
   n===norm(surname)||n===norm(surname+" family")||
   [...f.members,...f.children].some(m=>n===norm(m)||n===norm(m+" "+surname))
 ));
}

// Treat recognized first names, full names and casing as the same person
// for filtering only; raw expense names remain unchanged.
export function personKey(name:string){
 const n=canonicalName(name);
 for(const f of families){
  for(const m of [...f.members,...f.children]){
   if(n===norm(m)||[f.name,...f.aliases??[]].some(s=>n===norm(m+" "+s)))return norm(m);
  }
 }
 return n;
}
