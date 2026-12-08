(() => {
"use strict";
const KEY="smokLeoLevelProgressV1",root=document.getElementById("level-list");
let p={};try{p=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(_){}
const alphabet=(()=>{try{const a=JSON.parse(localStorage.getItem("smokLeoAlphabetProgressV5")||"null");return Array.isArray(a?.letters)?a.letters.length:0}catch(_){return 0}})();
const complete=!!p.level1Completed || alphabet===32;
if(complete&&!p.level1Completed){p.level1Completed=true;p.unlockedLevel=Math.max(2,Number(p.unlockedLevel)||1);try{localStorage.setItem(KEY,JSON.stringify(p))}catch(_){}}
const levels=[
{n:1,title:"Wielki Las Alfabetu",subtitle:"Jedna wielka przygoda: poznaj wszystkie 32 litery, posłuchaj ich i odkrywaj pierwsze słowa.",icon:"🌳",href:"./index.html",done:complete,open:true}
];
levels.forEach(l=>{const card=document.createElement("article");card.className="level-card open"+(l.done?" done":"");const icon=document.createElement("div");icon.className="icon";icon.textContent=l.icon;const content=document.createElement("div");content.className="content";const tag=document.createElement("small");tag.textContent="JEDYNY ŚWIAT · 32 LITERY";const title=document.createElement("h2");title.textContent=l.title;const desc=document.createElement("p");desc.textContent=l.subtitle;const status=document.createElement("strong");status.textContent=l.done?"✓ Alfabet poznany":alphabet+" / 32 liter poznanych";content.append(tag,title,desc,status);const button=document.createElement("a");button.className="play";button.textContent=l.done?"Zagraj ponownie":"Rozpocznij przygodę";button.href=l.href;card.append(icon,content,button);root.append(card);});
})();