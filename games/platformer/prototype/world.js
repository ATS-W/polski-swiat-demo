(() => {
  "use strict";
  const MANIFEST_URL="../../../content/smok-leo/data/a0-alphabet-mission-manifest.json";
  const PROGRESS_KEY="smokLeoA0CourseProgressV1";
  const REWARD_KEY="smokLeoWorldRewardsV1";
  const $=id=>document.getElementById(id);
  const META={
    "ch00-welcome":{icon:"🏡",name:"Polana Powitalna",description:"Poznaj Leosia i naucz się odkrywać świat.",object:"Piórko Przyjaźni",magic:"🪶",message:"Tutaj zaczyna się nasza przyjaźń!"},
    "ch01-vowels":{icon:"✨",name:"Dolina Samogłosek",description:"Odkryj sześć magicznych samogłosek.",object:"Kryształ Głosu",magic:"💎",message:"Posłuchaj! Samogłoski mają piękne dźwięki."},
    "ch02-consonants":{icon:"🌳",name:"Leśne Echo",description:"Poznaj pierwsze spółgłoski i ich dźwięki.",object:"Liść Echa",magic:"🍃",message:"Las powtarza dźwięki. Spróbuj powiedzieć MA!"},
    "ch03-syllables":{icon:"🏰",name:"Zamek Sylab",description:"Łącz litery, buduj sylaby i pierwsze słowa.",object:"Złota Księga",magic:"📖",message:"W zamku litery łączą się w sylaby i słowa!"}
  };
  let manifest=null,progress={completedMissions:[],sparkles:0},rewards=[],currentIndex=0,leoPosition=12;
  function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||"null")||fallback}catch(_){return fallback}}
  function unlocked(index){if(index===0)return true;const prev=manifest.chapters[index-1];return prev.missions.every(id=>progress.completedMissions.includes(id))}
  function renderRoute(){
    const root=$("world-route");root.replaceChildren();
    manifest.chapters.slice().sort((a,b)=>a.order-b.order).forEach((chapter,index)=>{
      const meta=META[chapter.chapter_id]||{icon:"🗺️",name:chapter.title_pl,description:"Nowa przygoda czeka."};
      const done=chapter.missions.filter(id=>progress.completedMissions.includes(id)).length;
      const button=document.createElement("button");button.type="button";button.className="world-choice";button.disabled=!unlocked(index);
      button.innerHTML='<span class="world-icon"></span><strong></strong><small></small>';
      button.querySelector(".world-icon").textContent=meta.icon;
      button.querySelector("strong").textContent=meta.name;
      button.querySelector("small").textContent=(unlocked(index)?"Odwiedź krainę · ":"🔒 Ukończ poprzednią krainę · ")+done+"/"+chapter.missions.length+" misji";
      button.addEventListener("click",()=>openWorld(index));root.append(button);
    });
  }
  function openWorld(index){
    currentIndex=index;leoPosition=12;
    const chapter=manifest.chapters.slice().sort((a,b)=>a.order-b.order)[index];
    const meta=META[chapter.chapter_id]||{icon:"🗺️",name:chapter.title_pl,description:"Odkryj tę krainę.",object:"Skarb",magic:"✨",message:"Rozejrzyjmy się!"};
    $("world-route").hidden=true;$("world-scene").hidden=false;
    $("scene-title").textContent=meta.name;$("scene-description").textContent=meta.description;
    $("magic-object").textContent=meta.magic;
    $("scene-progress").textContent=chapter.missions.filter(id=>progress.completedMissions.includes(id)).length+"/"+chapter.missions.length+" misji";
    $("leo").style.left=leoPosition+"%";
    $("leo-message").textContent=meta.message;
    const complete=chapter.missions.every(id=>progress.completedMissions.includes(id));
    const claimed=rewards.includes(chapter.chapter_id);
    $("chest-icon").textContent=claimed?"🏆":complete?"🎁":"🔒";
    $("chest-status").textContent=claimed?"Nagroda odebrana":complete?"Skrzynia jest gotowa!":"Ukończ wszystkie misje";
    const list=$("scene-missions");list.replaceChildren();
    chapter.missions.forEach((id,i)=>{
      const mission=manifest.missions.find(m=>m.mission_id===id);if(!mission)return;
      const row=document.createElement("div");row.className="scene-mission";
      const name=document.createElement("span");name.textContent=(progress.completedMissions.includes(id)?"✓ ":"✧ ")+(mission.title_pl||"Misja "+(i+1));
      const status=document.createElement("small");status.textContent=progress.completedMissions.includes(id)?"Ukończono":"Do odkrycia";
      row.append(name,status);list.append(row);
    });
    $("mission-gate").hidden=true;
    document.querySelectorAll(".world-choice").forEach((b,i)=>b.classList.toggle("active",i===index));
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function message(text){$("leo-message").textContent=text}
  function moveLeo(direction){
    leoPosition=Math.max(4,Math.min(82,leoPosition+direction*13));
    $("leo").style.left=leoPosition+"%";
    $("leo").style.transform=direction<0?"scaleX(-1)":"scaleX(1)";
    message(direction<0?"Leo rozgląda się po lewej stronie!":"Leo odkrywa, co jest dalej!");
  }
  function interact(kind){
    const chapter=manifest.chapters.slice().sort((a,b)=>a.order-b.order)[currentIndex];
    const meta=META[chapter.chapter_id];
    if(kind==="sign"){
      $("mission-gate").hidden=false;
      message("Znalazłem tablicę! Wybierz misję i ucz się ze mną.");
      $("mission-gate").scrollIntoView({behavior:"smooth",block:"nearest"});
    }else if(kind==="magic"){
      message(meta.message+" Znajdźmy wszystkie sekrety tej krainy!");
    }else if(kind==="chest"){
      const complete=chapter.missions.every(id=>progress.completedMissions.includes(id));
      if(!complete){message("Skrzynia jeszcze śpi. Najpierw ukończ wszystkie misje w tej krainie.");return}
      if(rewards.includes(chapter.chapter_id)){message("Ta nagroda jest już w Twojej kolekcji. Brawo!");return}
      rewards.push(chapter.chapter_id);
      try{localStorage.setItem(REWARD_KEY,JSON.stringify(rewards))}catch(_){}
      $("chest-icon").textContent="🏆";$("chest-status").textContent="Nagroda odebrana";
      message("Hurra! Zdobywasz: "+meta.object+"! To wyjątkowa pamiątka z tej krainy.");
    }
  }
  function bind(){
    $("back-worlds").addEventListener("click",()=>{$("world-scene").hidden=true;$("world-route").hidden=false;renderRoute();window.scrollTo({top:0,behavior:"smooth"})});
    $("leo-left").addEventListener("click",()=>moveLeo(-1));
    $("leo-right").addEventListener("click",()=>moveLeo(1));
    document.querySelectorAll("[data-discovery]").forEach(b=>b.addEventListener("click",()=>interact(b.dataset.discovery)));
  }
  async function init(){
    bind();progress=read(PROGRESS_KEY,{completedMissions:[],sparkles:0});rewards=read(REWARD_KEY,[]);
    try{const response=await fetch(MANIFEST_URL);if(!response.ok)throw new Error("manifest");manifest=await response.json();renderRoute()}
    catch(_){$("world-route").textContent="Nie udało się wczytać mapy. Uruchom prototyp przez lokalny serwer HTTP."}
  }
  init();
})();