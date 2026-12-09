(() => {
"use strict";
const KEY="smokLeoLevelProgressV1",root=document.getElementById("level-list");
let p={};try{p=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(_){}
const alphabet=(()=>{try{const a=JSON.parse(localStorage.getItem("smokLeoAlphabetProgressV5")||"null");return Array.isArray(a?.letters)?a.letters.length:0}catch(_){return 0}})();
const complete=!!p.level1Completed || alphabet===32;
if(complete&&!p.level1Completed){p.level1Completed=true;p.unlockedLevel=Math.max(2,Number(p.unlockedLevel)||1);try{localStorage.setItem(KEY,JSON.stringify(p))}catch(_){}}
const levels=[
{n:1,title:"Wielki Las Alfabetu",subtitle:"Poznaj wszystkie 32 litery, posłuchaj ich i odkrywaj pierwsze słowa.",icon:"🌳",href:"./index.html",done:complete,open:true},
{n:2,title:"Dolina Samogłosek",subtitle:"Odnajdź E, I, U i Y, wybieraj obrazki i układaj pierwsze słowa z sylab.",icon:"🌈",href:"./level2.html",done:!!p.level2Completed,open:complete}
];
levels.forEach(l=>{const card=document.createElement("article");const isOpen=l.n===1||complete;card.className="level-card "+(isOpen?"open":"locked")+(l.done?" done":"");const icon=document.createElement("div");icon.className="icon";icon.textContent=l.icon;const content=document.createElement("div");content.className="content";const tag=document.createElement("small");tag.textContent="POZIOM "+l.n;const title=document.createElement("h2");title.textContent=l.title;const desc=document.createElement("p");desc.textContent=l.subtitle;const status=document.createElement("strong");status.textContent=l.done?"✓ Ukończono":isOpen?(l.n===1?alphabet+" / 32 liter poznanych":"Nowa przygoda czeka"):"🔒 Ukończ poziom 1";content.append(tag,title,desc,status);const button=document.createElement("a");button.className="play";button.textContent=l.done?"Zagraj ponownie":isOpen?"Rozpocznij przygodę":"Zablokowano";button.href=isOpen?l.href:"#";if(!isOpen)button.setAttribute("aria-disabled","true");card.append(icon,content,button);root.append(card);});
})();