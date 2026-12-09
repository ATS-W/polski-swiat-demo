(() => {
  "use strict";
  const MANIFEST_URL = "../../../content/smok-leo/data/a0-alphabet-mission-manifest.json";
  const STORAGE_KEY = "smokLeoA0CourseProgressV1";
  const $ = id => document.getElementById(id);
  const ui = {
    chapters:$("chapter-list"), missionPanel:$("mission-panel"), complete:$("complete-panel"),
    chapterName:$("chapter-name"), missionTitle:$("mission-title"), missionInstruction:$("mission-instruction"),
    taskCount:$("task-count"), taskInstruction:$("task-instruction"), options:$("task-options"),
    feedback:$("task-feedback"), listen:$("listen-button"), continue:$("continue-button"),
    tileArea:$("tile-area"), slots:$("tile-slots"), bank:$("tile-bank"), undo:$("undo-tile"),
    check:$("check-tiles"), sparkles:$("sparkles"), progressLabel:$("progress-label"),
    progressFill:$("progress-fill"), completeTitle:$("complete-title"), completeCopy:$("complete-copy")
  };
  let manifest, catalog, progress, activeMission, taskIndex, selectedTiles = [], tilePool = [];

  function loadProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { completedMissions:Array.isArray(value.completedMissions)?value.completedMissions:[], sparkles:Number(value.sparkles)||0 };
    } catch (_) { return { completedMissions:[], sparkles:0 }; }
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) {}
    updateProgress();
  }
  function updateProgress() {
    ui.sparkles.textContent = "✨ " + progress.sparkles;
    const total = manifest.missions.length;
    const ratio = total ? progress.completedMissions.length / total : 0;
    ui.progressFill.style.width = Math.round(ratio * 100) + "%";
    ui.progressLabel.textContent = progress.completedMissions.length + " z " + total + " misji";
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const LETTER_AUDIO = {
    a:{name:"a",sound:"a"},e:{name:"e",sound:"e"},i:{name:"i",sound:"i"},
    o:{name:"o",sound:"o"},u:{name:"u",sound:"u"},y:{name:"y",sound:"y"},
    m:{name:"em",sound:"ma"},t:{name:"te",sound:"ta"},
    k:{name:"ka",sound:"ka"},s:{name:"es",sound:"sa"},l:{name:"el",sound:"la"}
  };
  let polishVoice = null;
  function choosePolishVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    polishVoice = voices.find(v => /^pl-PL$/i.test(v.lang)) ||
      voices.find(v => /^pl(-|$)/i.test(v.lang)) || null;
  }
  const AUDIO_BASE = "../../../games/platformer/assets/audio/pl-PL/";
  const AUDIO_MANIFEST_URL = "../../../content/smok-leo/data/pronunciation-audio-manifest.json";
  let audioClips = new Map();
  let activeAudio = null;
  function speakPolish(text, rate = 0.78) {
    if (!("speechSynthesis" in window) || !text) {
      ui.feedback.textContent = "Odtwarzanie głosu nie jest dostępne w tej przeglądarce.";
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    // Refresh the voice list: Android Chrome may load Polish voices after the page opens.
    if (!polishVoice) choosePolishVoice();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pl-PL"; utterance.rate = rate; utterance.pitch = 1.02;
    if (polishVoice) utterance.voice = polishVoice;
    utterance.onerror = () => { ui.feedback.textContent = "Nie udało się odtworzyć dźwięku. Spróbuj ponownie."; };
    synth.speak(utterance);
  }
  function stopAudio() {
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.removeAttribute("src");
      activeAudio.load();
      activeAudio = null;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }
  function loadAudioManifest(data) {
    const clips = Array.isArray(data?.clips) ? data.clips : [];
    audioClips = new Map(clips.map(clip => [clip.clip_id, clip]));
  }
  function playAudio(clipId, fallbackText, rate = 0.78) {
    stopAudio();
    const clip = clipId ? audioClips.get(clipId) : null;
    // Planned files are intentionally skipped: avoid a 404 request for every missing recording.
    // Only clips reviewed and explicitly marked "approved" are played as recordings.
    if (clip && clip.status === "approved" && clip.file) {
      const expectedPrefix = "games/platformer/assets/audio/pl-PL/";
      if (clip.file.startsWith(expectedPrefix) && !clip.file.includes("..")) {
        const audio = new Audio(AUDIO_BASE + clipId + ".mp3");
        activeAudio = audio;
        audio.preload = "none";
        let fallbackStarted = false;
        const useFallback = () => {
          if (fallbackStarted) return;
          fallbackStarted = true;
          if (activeAudio === audio) activeAudio = null;
          speakPolish(fallbackText, rate);
        };
        audio.onerror = useFallback;
        audio.onended = () => { if (activeAudio === audio) activeAudio = null; };
        audio.play().catch(useFallback);
        return;
      }
    }
    speakPolish(fallbackText, rate);
  }
  function audioButton(label, spokenText, description, clipId) {
    const button = el("button","audio-chip",label);
    button.type = "button"; button.setAttribute("aria-label",description);
    button.addEventListener("click",event=>{event.stopPropagation();playAudio(clipId,spokenText);});
    return button;
  }
  function addOptionAudio(container,id,label) {
    const distractorLetters = {"1":"o","2":"a","3":"u","4":"e","5":"i","6":"y"};
    const distractor = id.match(/^opt-vowel-distractor-(\\d)$/);
    const match = id.match(/(?:letter-|^opt-)([aeiouymtksl])$/);
    const letter = distractor ? distractorLetters[distractor[1]] : (match ? match[1] : "");
    const info = LETTER_AUDIO[letter];
    if (info) {
      container.append(audioButton("🔊 Nazwa",info.name,"Posłuchaj nazwy litery "+letter.toUpperCase(),"letters/names/"+letter));
      container.append(audioButton("▶ Dźwięk",info.sound,"Posłuchaj dźwięku litery "+letter.toUpperCase(),"letters/sounds/"+letter));
    } else if (/syllable|word|opt-(mama|tata|las|sok|aparat|oko|y-dym|u-ul)/.test(id)) {
      const spoken = label.toLowerCase().replace(/ — litera.*$/,"");
      const normalized = spoken.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9-]/g,"");
      const type = /^[a-z]{2,3}$/.test(normalized) ? "syllables" : "words";
      container.append(audioButton("🔊 Posłuchaj",spoken,"Posłuchaj "+label,type+"/"+normalized));
    }
  }

  function optionLabel(id) {
    const letterMatch = id.match(/^opt-letter-([a-z])$/);
    if (letterMatch) return letterMatch[1].toUpperCase();
    const item = catalog.get(id);
    if (item && item.label_pl) return item.label_pl;
    const known = {
      "opt-letter-m":"M","opt-letter-a":"A","opt-letter-t":"T","opt-letter-o":"O",
      "opt-syllable-distractor":"Inna sylaba","opt-word-distractor":"Inne słowo",
      "opt-vowel-distractor-1":"O","opt-vowel-distractor-2":"A","opt-vowel-distractor-3":"U",
      "opt-vowel-distractor-4":"E","opt-vowel-distractor-5":"I","opt-vowel-distractor-6":"Y"
    };
    return known[id] || id.replace(/^opt-/,"").replace(/-/g," ");
  }
  function chapterUnlocked(index) {
    if (index === 0) return true;
    const previous = manifest.chapters[index - 1];
    return previous.missions.every(id => progress.completedMissions.includes(id));
  }
  const WORLD_META = {
    "ch00-welcome": {icon:"🏡",name:"Polana Powitalna",tagline:"Poznaj Leosia i naucz się odkrywać świat.",relic:"Piórko Przyjaźni"},
    "ch01-vowels": {icon:"✨",name:"Ścieżka Samogłosek",tagline:"Odkryj sześć magicznych samogłosek.",relic:"Kryształ Głosu"},
    "ch02-consonants": {icon:"🦉",name:"Drzewa Spółgłosek",tagline:"Poznaj pierwsze spółgłoski i ich dźwięki.",relic:"Liść Echa"},
    "ch03-syllables": {icon:"📚",name:"Biblioteka pod Korzeniami",tagline:"Łącz litery, buduj sylaby i pierwsze słowa.",relic:"Złota Księga"}
  };
  function renderMap() {
    ui.chapters.replaceChildren();
    const sorted=manifest.chapters.slice().sort((a,b)=>a.order-b.order);
    const route=el("div","adventure-route");
    route.append(el("p","route-kicker","MAPA PRZYGODY LEO"));
    route.append(el("h2","route-title","Wielki Las Alfabetu"));
    route.append(el("p","route-copy","Jedna wielka przygoda Leosia. Odkrywaj kolejne miejsca lasu, słuchaj polskich głosek i buduj pierwsze słowa."));
    ui.chapters.append(route);
    sorted.forEach((chapter,index)=>{
      const meta=WORLD_META[chapter.chapter_id]||{icon:"🗺️",name:"Nowa kraina",tagline:"Czeka tu nowa przygoda.",relic:"Magiczny przedmiot"};
      const card=el("article","chapter-card world-card"+(chapterUnlocked(index)?" unlocked":" locked"));
      const isUnlocked=chapterUnlocked(index);
      const done=chapter.missions.filter(id=>progress.completedMissions.includes(id)).length;
      const allDone=done===chapter.missions.length;
      const head=el("div","world-head");
      head.append(el("span","world-icon",meta.icon));
      const labels=el("div","world-labels");
      labels.append(el("span","world-step","ETAP "+(index+1)+" · WIELKI LAS"));
      labels.append(el("h2","",meta.name));
      labels.append(el("p","world-tagline",meta.tagline));
      head.append(labels);
      card.append(head);
      const state=el("div","world-state");
      state.append(el("span","world-relic",(allDone?"🏆 ":"🎁 ")+meta.relic));
      state.append(el("strong","world-count",done+"/"+chapter.missions.length+" misji"));
      card.append(state);
      const track=el("div","world-progress");
      const fill=el("span","");
      fill.style.width=(chapter.missions.length?done/chapter.missions.length*100:0)+"%";
      track.append(fill);card.append(track);
      if(!isUnlocked) card.append(el("p","world-locked","🔒 Ukończ poprzednią krainę, aby ją odkryć."));
      else if(allDone) card.append(el("p","world-complete","✨ Kraina odkryta! Wszystkie misje ukończone."));
      else card.append(el("p","world-description",meta.tagline));
      const list=el("div","mission-list");
      chapter.missions.map(id=>manifest.missions.find(m=>m.mission_id===id)).filter(Boolean).forEach((mission,missionIndex)=>{
        const complete=progress.completedMissions.includes(mission.mission_id);
        const button=el("button","mission-button"+(complete?" done":""),(complete?"✓ ":"✧ ")+(missionIndex+1)+". "+mission.title_pl);
        button.type="button";button.disabled=!isUnlocked;
        button.append(el("small","",mission.estimated_minutes+" min · "+mission.tasks.length+" zadań · "+(complete?"ukończono":"do odkrycia")));
        button.addEventListener("click",()=>startMission(mission,chapter));
        list.append(button);
      });
      card.append(list);ui.chapters.append(card);
    });
    updateProgress();
  }
  function startMission(mission,chapter) {
    activeMission=mission; taskIndex=0; selectedTiles=[]; tilePool=[];
    ui.chapters.hidden=true; ui.missionPanel.hidden=false; ui.complete.hidden=true;
    ui.chapterName.textContent=chapter.title_pl;
    ui.missionTitle.textContent=mission.title_pl;
    ui.missionInstruction.textContent=mission.instruction_pl;
    renderTask();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function renderTask() {
    const task=activeMission.tasks[taskIndex];
    ui.taskCount.textContent="ZADANIE "+(taskIndex+1)+" / "+activeMission.tasks.length;
    ui.taskInstruction.textContent=task.instruction_pl;
    ui.feedback.textContent="";
    ui.options.replaceChildren();
    ui.options.hidden=false;
    ui.tileArea.hidden=true;
    ui.continue.hidden=true;
    ui.listen.hidden=false;
    ui.listen.textContent="🔊 Posłuchaj zadania";
    ui.listen.onclick=()=>speakTask(task);
    if(task.type==="syllable_build" || task.type==="word_build_tiles") {
      renderTiles(task); return;
    }
    const ids=task.option_ids||[];
    ids.forEach(id=>{
      const button=el("button","option-button");
      button.type="button";
      const item=catalog.get(id);
      if(item?.visual_pl) button.append(el("span","option-visual",item.visual_pl));
      button.append(el("span","option-label",optionLabel(id)));
      button.addEventListener("click",()=>checkChoice(task,id,button));
      const wrap=el("div","option-wrap"); wrap.append(button); addOptionAudio(wrap,id,optionLabel(id));
      ui.options.append(wrap);
    });
  }
  function checkChoice(task,id,button) {
    if(id!==task.answer_id) {
      button.classList.add("wrong");
      ui.feedback.textContent=task.feedback_retry_pl || "Spróbuj ponownie.";
      return;
    }
    [...ui.options.children].forEach(b=>{b.disabled=true;});
    button.classList.add("correct");
    acceptTask(task.feedback_correct_pl);
  }
  function renderTiles(task) {
    ui.options.hidden=true; ui.tileArea.hidden=false;
    selectedTiles=[];
    const expected=(task.tile_ids||[]).map((id,index)=>({id,key:id+"#"+index,label:optionLabel(id)}));
    tilePool=expected.slice().reverse().map((tile,index)=>({...tile,poolKey:tile.key+"@"+index}));
    renderTileLists(task);
  }
  function renderTileLists(task) {
    ui.slots.replaceChildren(); ui.bank.replaceChildren();
    selectedTiles.forEach((tile,index)=>{
      const wrap=el("div","tile-wrap");
      const b=el("button","tile-button",tile.label); b.type="button";
      b.setAttribute("aria-label","Usuń "+tile.label);
      b.addEventListener("click",()=>{tilePool.push(tile);selectedTiles.splice(index,1);renderTileLists(task);});
      wrap.append(b); addOptionAudio(wrap,tile.id,tile.label); ui.slots.append(wrap);
    });
    tilePool.forEach(tile=>{
      const wrap=el("div","tile-wrap");
      const b=el("button","tile-button",tile.label); b.type="button";
      b.addEventListener("click",()=>{const spoken=tile.label.toLowerCase();const normalized=spoken.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9-]/g,"");const type=/^[a-z]{2,3}$/.test(normalized)?"syllables":"words";playAudio(type+"/"+normalized,spoken);selectedTiles.push(tile);tilePool=tilePool.filter(t=>t.poolKey!==tile.poolKey);renderTileLists(task);});
      wrap.append(b); addOptionAudio(wrap,tile.id,tile.label); ui.bank.append(wrap);
    });
    ui.check.disabled=tilePool.length>0 || selectedTiles.length===0;
    ui.undo.disabled=selectedTiles.length===0;
  }
  function acceptTask(message) {
    ui.feedback.textContent=message || "Brawo! Świetnie!";
    ui.continue.hidden=false;
  }
  function checkTiles(task) {
    const expected=task.tile_ids||[];
    const valid=selectedTiles.length===expected.length && selectedTiles.every((tile,i)=>tile.id===expected[i]);
    if(!valid) { ui.feedback.textContent=task.feedback_retry_pl || "Spróbuj ułożyć kafelki jeszcze raz."; return; }
    ui.check.disabled=true; ui.undo.disabled=true;
    [...ui.slots.querySelectorAll("button")].forEach(b=>b.disabled=true);
    acceptTask(task.feedback_correct_pl);
  }
  function speakTask(task) {
    const id=task.prompt_audio_id||"";
    const aliases={
      "audio-instruction-listen-choose":{clip:null,text:"Posłuchaj i wybierz."}
    };
    if(aliases[id]) { playAudio(aliases[id].clip,aliases[id].text,0.82); return; }
    let clipId=id, fallback=task.instruction_pl;
    let match=id.match(/^audio-letter-name-([a-z])$/);
    if(match) clipId="letters/names/"+match[1];
    match=id.match(/^audio-word-([a-z-]+)$/);
    if(match) clipId="words/"+match[1];
    match=id.match(/^audio-syllable-([a-z]+)$/);
    if(match) clipId="syllables/"+match[1];
    const clip=audioClips.get(clipId);
    if(clip?.text) fallback=clip.text;
    playAudio(clipId,fallback,0.82);
  }
  function finishMission() {
    if(!progress.completedMissions.includes(activeMission.mission_id)) {
      progress.completedMissions.push(activeMission.mission_id);
      progress.sparkles+=activeMission.reward?.amount||1;
      saveProgress();
    }
    ui.missionPanel.hidden=true; ui.complete.hidden=false;
    ui.completeTitle.textContent="Misja ukończona!";
    ui.completeCopy.textContent="Zdobywasz "+(activeMission.reward?.amount||1)+" magiczną iskierkę. Leo jest z ciebie dumny!";
    ui.complete.querySelector("button").textContent="Wróć do mapy";
    renderMap();
  }
  function nextTask() {
    taskIndex++;
    if(taskIndex>=activeMission.tasks.length) finishMission();
    else renderTask();
  }
  function bind() {
    $("back-to-map").addEventListener("click",()=>{ui.missionPanel.hidden=true;ui.chapters.hidden=false;renderMap();});
    $("complete-next").addEventListener("click",()=>{ui.complete.hidden=true;ui.chapters.hidden=false;renderMap();window.scrollTo({top:0,behavior:"smooth"});});
    ui.continue.addEventListener("click",nextTask);
    ui.undo.addEventListener("click",()=>{const tile=selectedTiles.pop();if(tile)tilePool.push(tile);renderTileLists(activeMission.tasks[taskIndex]);});
    ui.check.addEventListener("click",()=>checkTiles(activeMission.tasks[taskIndex]));
  }
  async function init() {
    bind(); progress=loadProgress();
    if ("speechSynthesis" in window) { choosePolishVoice(); window.speechSynthesis.onvoiceschanged=choosePolishVoice; }
    try {
      try {
        const audioResponse = await fetch(AUDIO_MANIFEST_URL);
        if (audioResponse.ok) loadAudioManifest(await audioResponse.json());
      } catch (audioError) {
        console.warn("Audio manifest unavailable; browser speech remains active.", audioError);
      }
      const response=await fetch(MANIFEST_URL);
      if(!response.ok) throw new Error("Nie udało się pobrać materiałów.");
      manifest=await response.json();
      catalog=new Map(manifest.option_catalog.map(item=>[item.option_id,item]));
      renderMap();
    } catch(error) {
      ui.chapters.replaceChildren(el("p","", "Nie udało się wczytać lekcji. Otwórz grę przez lokalny serwer HTTP i spróbuj ponownie."));
      console.error(error);
    }
  }
  init();
})();