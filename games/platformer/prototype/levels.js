(() => {
"use strict";
const KEY="smokLeoLevelProgressV1",root=document.getElementById("level-list");
let p={};try{p=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(_){}
const levels=[
{n:1,title:"Leśna Polana",subtitle:"Poznaj A, O, M, K i pierwsze słowa.",icon:"🌳",href:"./index.html",done:!!p.level1Completed,open:true},
{n:2,title:"Dolina Samogłosek",subtitle:"Odkryj E, I, U, Y i nowe słowa.",icon:"🌼",href:"./level2.html",done:!!p.level2Completed,open:!!p.level1Completed},
{n:3,title:"Leśne Echo",subtitle:"Kolejne spółgłoski i dźwięki — wkrótce!",icon:"🍃",href:"#",done:false,open:false}
];
levels.forEach(l=>{const card=document.createElement("article");card.className="level-card"+(l.open?" open":" locked")+(l.done?" done":"");const icon=document.createElement("div");icon.className="icon";icon.textContent=l.icon;const content=document.createElement("div");content.className="content";const tag=document.createElement("small");tag.textContent="POZIOM "+l.n;const title=document.createElement("h2");title.textContent=l.title;const desc=document.createElement("p");desc.textContent=l.subtitle;const status=document.createElement("strong");status.textContent=l.done?"✓ Ukończono":l.open?"Dostępny":"🔒 Najpierw ukończ poprzedni poziom";content.append(tag,title,desc,status);const button=document.createElement("a");button.className="play";button.textContent=l.open?(l.done?"Zagraj ponownie":"Graj"):"Zablokowany";button.href=l.open?l.href:"#";if(!l.open)button.setAttribute("aria-disabled","true");card.append(icon,content,button);root.append(card);});
})();