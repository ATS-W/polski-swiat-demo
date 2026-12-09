(() => {
  "use strict";
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
  const WORLD=2380,GROUND=456,KEY="smokLeoLevel2ProgressV1",GLOBAL_KEY="smokLeoLevelProgressV1";
  const letters=[{x:300,y:330,char:"E"},{x:700,y:325,char:"I"},{x:1100,y:325,char:"U"},{x:1500,y:320,char:"Y"}];

  const quizzes=[
    {at:440,need:1,prompt:"E jak ekran. Posłuchaj i wybierz obrazek.",say:"E jak ekran",choices:[["screen","ekran"],["radio","radio"]],answer:"ekran",syllables:["E","KRAN"],syllableChoices:["E","MA","KRAN","BA"]},
    {at:850,need:2,prompt:"I jak igła. Znajdź właściwy obrazek.",say:"I jak igła",choices:[["needle","igła"],["scissors","nożyczki"]],answer:"igła",syllables:["I","GŁA"],syllableChoices:["I","LA","GŁA","KO"]},
    {at:1280,need:3,prompt:"U jak ul. Wskaż ul.",say:"U jak ul",choices:[["hive","ul"],["tree","drzewo"]],answer:"ul",syllables:["U","L"],syllableChoices:["U","L","MA","BA"]},
    {at:1660,need:4,prompt:"Y jak ryba. Wskaż rybę.",say:"Y jak ryba",choices:[["fish","ryba"],["frog","żaba"]],answer:"ryba",syllables:["RY","BA"],syllableChoices:["RY","BA","KO","LA"]}
  ];
  const platforms=[{x:0,y:GROUND,w:500,h:100},{x:570,y:GROUND,w:420,h:100},{x:1050,y:GROUND,w:420,h:100},{x:1530,y:GROUND,w:850,h:100},{x:245,y:370,w:150,h:18},{x:650,y:365,w:150,h:18},{x:1050,y:365,w:150,h:18},{x:1450,y:360,w:150,h:18}];
  const ui={mission:document.getElementById("mission"),collected:document.getElementById("collected"),intro:document.getElementById("intro"),introStart:document.getElementById("intro-start"),quiz:document.getElementById("quiz"),prompt:document.getElementById("quiz-prompt"),answers:document.getElementById("answers"),feedback:document.getElementById("feedback"),speak:document.getElementById("speak"),finish:document.getElementById("finish"),score:document.getElementById("score"),locked:document.getElementById("locked")};
  const state={mode:"playing",player:{x:70,y:GROUND-48,vx:0,vy:0,w:42,h:48,onGround:false,face:1},camera:0,held:{left:false,right:false},jump:false,letters:new Set(),quizIndex:0,completed:0,active:null,locked:false,frame:0,last:0,checkpoint:70,muted:false};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function load(){try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");(p.letters||[]).forEach(v=>letters.some(l=>l.char===v)&&state.letters.add(v));state.completed=clamp(Number(p.completed)||0,0,4);state.quizIndex=state.completed;state.checkpoint=clamp(Number(p.checkpoint)||70,70,WORLD-180);if(state.completed){state.player.x=state.checkpoint;state.camera=clamp(state.player.x-W*.36,0,WORLD-W);} }catch(_){}updateCounters();}
  function save(done=false){try{localStorage.setItem(KEY,JSON.stringify({letters:[...state.letters],completed:state.completed,checkpoint:state.checkpoint,finished:done}));}catch(_){}}
  function updateCounters(){ui.collected.textContent=state.letters.size;}
  function speak(text){if(state.muted||!("speechSynthesis"in window)||!text)return;const s=window.speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="pl-PL";u.rate=.8;u.pitch=1.02;const v=s.getVoices().find(x=>/^pl-PL$/i.test(x.lang))||s.getVoices().find(x=>/^pl(-|$)/i.test(x.lang));if(v)u.voice=v;s.speak(u);}
  function tone(freq){if(state.muted)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!window.gameAudio)window.gameAudio=new A();const o=window.gameAudio.createOscillator(),g=window.gameAudio.createGain();o.frequency.value=freq;o.connect(g);g.connect(window.gameAudio.destination);g.gain.setValueAtTime(.07,window.gameAudio.currentTime);g.gain.exponentialRampToValueAtTime(.001,window.gameAudio.currentTime+.16);o.start();o.stop(window.gameAudio.currentTime+.16);}catch(_){}}
  function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function background(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#a4d8ff");g.addColorStop(1,"#e8f4bd");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<8;i++){const x=((i*270-state.camera*.22)%(W+300)+W+300)%(W+300)-80;ctx.fillStyle="#91c5a0";ctx.beginPath();ctx.arc(x,350,120,Math.PI,0);ctx.fill();}ctx.font="38px system-ui";ctx.fillText("☁️",110-state.camera*.12,110);ctx.fillText("☁️",610-state.camera*.1,150);ctx.font="48px system-ui";ctx.fillText("🌷",220-state.camera*.4,420);ctx.fillText("🌼",530-state.camera*.4,420);ctx.fillText("🌸",980-state.camera*.4,420);ctx.fillText("🌼",1400-state.camera*.4,420);}
  function drawPlatforms(){for(const p of platforms){const x=p.x-state.camera;if(x+p.w<0||x>W)continue;rounded(x,p.y,p.w,p.h,12,p.h>20?"#8b6848":"#b58a57");rounded(x,p.y,p.w,12,7,"#64b66a");}}
  function drawLeo(){const p=state.player,x=p.x-state.camera+21,y=p.y+24;ctx.save();ctx.translate(x,y+Math.sin(state.frame*.1)*1.5);if(p.face<0)ctx.scale(-1,1);ctx.fillStyle="#35a875";ctx.beginPath();ctx.ellipse(0,5,21,24,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f5b76d";ctx.beginPath();ctx.ellipse(6,13,12,14,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#35a875";ctx.beginPath();ctx.arc(4,-17,19,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f4e7bd";ctx.beginPath();ctx.moveTo(-8,-30);ctx.lineTo(-13,-43);ctx.lineTo(0,-34);ctx.moveTo(12,-32);ctx.lineTo(18,-43);ctx.lineTo(21,-27);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(9,-21,6,0,Math.PI*2);ctx.arc(22,-20,5,0,Math.PI*2);ctx.fill();ctx.fillStyle="#173a32";ctx.beginPath();ctx.arc(11,-20,2.7,0,Math.PI*2);ctx.arc(23,-19,2.4,0,Math.PI*2);ctx.fill();rounded(-12,-2,24,7,3,"#2367bd");ctx.restore();}
  function drawCollectibles(){for(const l of letters){if(state.letters.has(l.char))continue;const x=l.x-state.camera;if(x<-30||x>W+30)continue;ctx.fillStyle="#ffe477";ctx.beginPath();ctx.arc(x,l.y,23+Math.sin(state.frame*.08)*2,0,Math.PI*2);ctx.fill();ctx.fillStyle="#78511d";ctx.font="900 27px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(l.char,x,l.y+1);}}
  function drawGate(){const x=WORLD-90-state.camera;if(x<-60||x>W+60)return;rounded(x,GROUND-115,62,115,12,"#d9a64e");rounded(x+10,GROUND-103,42,103,8,"#5c9272");ctx.fillStyle="#fff3a4";ctx.beginPath();ctx.arc(x+31,GROUND-56,11,0,Math.PI*2);ctx.fill();}
  function render(){background();drawPlatforms();drawCollectibles();drawGate();drawLeo();}
  function collect(){const p=state.player;for(const l of letters){if(state.letters.has(l.char))continue;if(Math.abs(p.x+21-l.x)<38&&Math.abs(p.y+24-l.y)<42){state.letters.add(l.char);updateCounters();tone(650);save();if(state.letters.size===4)ui.mission.textContent="Brawo! Teraz czekają na Ciebie cztery zagadki ze słowami."}}}
  function iconSvg(key){const shapes={screen:'<rect x="8" y="12" width="48" height="34" rx="5" fill="#6ba6d8"/><rect x="13" y="17" width="38" height="24" rx="2" fill="#d8f4ff"/><path d="M25 49h14M32 46v3" stroke="#526b79" stroke-width="4" stroke-linecap="round"/>',radio:'<rect x="9" y="17" width="46" height="34" rx="7" fill="#d49a54"/><path d="M15 14l34-8" stroke="#526b79" stroke-width="3"/><circle cx="23" cy="33" r="10" fill="#f7e5b7"/><circle cx="23" cy="33" r="4" fill="#8a6544"/><circle cx="45" cy="28" r="3" fill="#f7e5b7"/><circle cx="45" cy="40" r="3" fill="#f7e5b7"/>',needle:'<path d="M14 48L47 15" stroke="#a9b8c5" stroke-width="7" stroke-linecap="round"/><path d="M43 11l8 8" stroke="#64788c" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="10" r="5" fill="none" stroke="#64788c" stroke-width="3"/>',scissors:'<circle cx="18" cy="43" r="9" fill="none" stroke="#d56d63" stroke-width="5"/><circle cx="18" cy="19" r="9" fill="none" stroke="#d56d63" stroke-width="5"/><path d="M25 24l31 25M25 38L56 13" stroke="#8495a0" stroke-width="5" stroke-linecap="round"/>',hive:'<path d="M32 7L52 18v27L32 57 12 45V18z" fill="#e7b64f" stroke="#a97831" stroke-width="3"/><path d="M15 25h34M14 35h36M20 46h24" stroke="#fff0b0" stroke-width="4"/><path d="M26 35q6-8 12 0" fill="none" stroke="#7d5429" stroke-width="3"/>',tree:'<path d="M32 55V31" stroke="#8a633e" stroke-width="7"/><circle cx="32" cy="22" r="17" fill="#70b76a"/><circle cx="19" cy="30" r="12" fill="#84c979"/><circle cx="45" cy="30" r="12" fill="#5fa85e"/>',fish:'<path d="M8 32q22-25 43 0Q30 57 8 32z" fill="#66b6d5"/><path d="M48 32l13-12v24z" fill="#f1a95e"/><circle cx="22" cy="28" r="3" fill="#183d4b"/>',frog:'<ellipse cx="32" cy="39" rx="22" ry="15" fill="#72bd72"/><circle cx="20" cy="22" r="9" fill="#72bd72"/><circle cx="44" cy="22" r="9" fill="#72bd72"/><circle cx="20" cy="22" r="3" fill="#fff"/><circle cx="44" cy="22" r="3" fill="#fff"/><path d="M22 42q10 8 20 0" fill="none" stroke="#245f43" stroke-width="3"/>'};return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +(shapes[key]||"")+'</svg>';}
  function showChoices(items,onChoose){ui.answers.replaceChildren();for(const item of items){const b=document.createElement("button");b.className="answer";b.type="button";if(item[2]){const art=document.createElement("span");art.className="answer-art";art.innerHTML=iconSvg(item[0]);b.append(art);}const label=document.createElement("span");label.textContent=item[1];b.append(label);b.addEventListener("click",()=>onChoose(item[1],b));ui.answers.append(b);}}
  function showSyllables(){const q=state.active;ui.prompt.textContent="Ułóż słowo: "+q.answer.toUpperCase();ui.feedback.textContent="Wybierz pierwszy, a potem drugi kawałek słowa.";const options=q.syllableChoices.map(s=>[s,s,false]);showChoices(options,(value,button)=>answer(value,button));}
  function openQuiz(){const q=quizzes[state.quizIndex];if(!q||state.mode!=="playing")return;state.mode="quiz";state.active={...q,step:0,syllableIndex:0};state.held.left=state.held.right=false;ui.prompt.textContent=q.prompt;ui.feedback.textContent="";ui.quiz.hidden=false;showChoices(q.choices.map(([key,label])=>[key,label,true]),(value,button)=>answer(value,button));speak(q.say);}
  function answer(value,button){if(state.mode!=="quiz"||state.locked)return;const q=state.active;if(q.step===0){if(value!==q.answer){button.classList.add("wrong");ui.feedback.textContent="Spróbuj jeszcze raz!";tone(180);return;}q.step=1;button.classList.add("correct");tone(820);showSyllables();speak("Ułóż słowo "+q.answer);return;}if(value!==q.syllables[q.syllableIndex]){button.classList.add("wrong");ui.feedback.textContent="Ten kawałek pasuje gdzie indziej. Spróbuj ponownie.";tone(180);return;}button.classList.add("correct");button.disabled=true;q.syllableIndex++;tone(900);if(q.syllableIndex<q.syllables.length){ui.feedback.textContent="Świetnie! Teraz wybierz następny kawałek.";return;}state.locked=true;ui.answers.querySelectorAll("button").forEach(b=>b.disabled=true);ui.feedback.textContent="Brawo! Słowo ułożone!";tone(1040);state.completed++;setTimeout(()=>{if(state.mode!=="quiz")return;state.quizIndex++;state.checkpoint=clamp(state.player.x-50,70,WORLD-180);save();state.mode="playing";state.active=null;state.locked=false;ui.quiz.hidden=true;ui.mission.textContent=state.quizIndex<4?"Idź dalej i znajdź kolejną literę!":"Wszystkie słowa ułożone! Do magicznej bramy!";},750);}
  function finish(){if(state.mode==="finished")return;state.mode="finished";state.held.left=state.held.right=false;ui.finish.hidden=false;ui.score.textContent="Litery: "+state.letters.size+"/4 · Słowa ułożone: "+state.completed+"/4";try{const p=JSON.parse(localStorage.getItem(GLOBAL_KEY)||"{}");p.level1Completed=true;p.level2Completed=true;p.unlockedLevel=3;localStorage.setItem(GLOBAL_KEY,JSON.stringify(p));}catch(_){}save(true);}
  function update(delta){if(state.mode!=="playing")return;state.frame++;const p=state.player,target=(state.held.right?1:0)-(state.held.left?1:0);p.vx=target*3.1;if(target)p.face=target;p.x=clamp(p.x+p.vx*delta,0,WORLD-p.w);const bottom=p.y+p.h;p.vy=Math.min(p.vy+.48*delta,10);p.y+=p.vy*delta;p.onGround=false;for(const pl of platforms){if(p.x+p.w>pl.x&&p.x<pl.x+pl.w&&bottom<=pl.y+4&&p.y+p.h>=pl.y&&p.vy>=0){p.y=pl.y-p.h;p.vy=0;p.onGround=true;}}if(state.jump&&p.onGround){p.vy=-10.4;p.onGround=false;}state.jump=false;if(p.y>H+90){p.x=state.checkpoint;p.y=GROUND-p.h;p.vy=0;}state.camera=clamp(p.x-W*.36,0,WORLD-W);collect();if(state.quizIndex<4){const q=quizzes[state.quizIndex];if(p.x>=q.at&&state.letters.size>=q.need)openQuiz();}if(p.x>WORLD-145&&state.quizIndex===4&&state.letters.size===4)finish();}
  function reset(){state.mode="playing";state.player={x:70,y:GROUND-48,vx:0,vy:0,w:42,h:48,onGround:false,face:1};state.camera=0;state.held.left=state.held.right=false;state.jump=false;state.letters.clear();state.quizIndex=0;state.completed=0;state.checkpoint=70;state.locked=false;ui.finish.hidden=true;ui.quiz.hidden=true;updateCounters();ui.mission.textContent="Pomóż Sowie Oli odzyskać słowa z Doliny Samogłosek!";try{localStorage.removeItem(KEY)}catch(_){}}
  document.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["arrowleft","arrowright","arrowup"," "].includes(k))e.preventDefault();if(k==="arrowleft"||k==="a")state.held.left=true;if(k==="arrowright"||k==="d")state.held.right=true;if(k===" "||k==="arrowup"||k==="w")state.jump=true;});
  document.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")state.held.left=false;if(k==="arrowright"||k==="d")state.held.right=false;});
  window.addEventListener("blur",()=>{state.held.left=state.held.right=false;});
  // Analog virtual joystick on the left; tap or swipe upward on the right to jump.
  const joystickZone = document.getElementById("joystick-zone");
  const joystickThumb = document.getElementById("joystick-thumb");
  const jumpZone = document.getElementById("jump-zone");
  let joystickPointer = null;
  let jumpPointers = new Map();
  function releaseJoystick() {
    joystickPointer = null;
    state.held.left = false;
    state.held.right = false;
    if (joystickThumb) joystickThumb.style.transform = "translate(0, 0)";
  }
  if (joystickZone && joystickThumb) {
    joystickZone.addEventListener("pointerdown", event => {
      if (state.mode !== "playing" || joystickPointer !== null) return;
      event.preventDefault();
      joystickPointer = event.pointerId;
      joystickZone.setPointerCapture(event.pointerId);
      moveJoystick(event);
    });
    joystickZone.addEventListener("pointermove", event => {
      if (event.pointerId === joystickPointer) moveJoystick(event);
    });
    const endJoystick = event => {
      if (event.pointerId === joystickPointer) releaseJoystick();
    };
    joystickZone.addEventListener("pointerup", endJoystick);
    joystickZone.addEventListener("pointercancel", endJoystick);
    function moveJoystick(event) {
      const rect = joystickZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const radius = Math.min(rect.width, rect.height) * 0.34;
      const distance = Math.hypot(dx, dy) || 1;
      const scale = Math.min(1, radius / distance);
      const x = dx * scale;
      const y = dy * scale;
      joystickThumb.style.transform = "translate(" + x + "px, " + y + "px)";
      state.held.left = x < -radius * 0.18;
      state.held.right = x > radius * 0.18;
    }
  }
  if (jumpZone) {
    jumpZone.addEventListener("pointerdown", event => {
      if (state.mode !== "playing") return;
      event.preventDefault();
      jumpPointers.set(event.pointerId, { y: event.clientY, time: performance.now() });
      jumpZone.setPointerCapture(event.pointerId);
    });
    const endJump = event => {
      const start = jumpPointers.get(event.pointerId);
      if (!start) return;
      jumpPointers.delete(event.pointerId);
      if (state.mode === "playing" && start.y - event.clientY > -18) state.jump = true;
    };
    jumpZone.addEventListener("pointerup", endJump);
    jumpZone.addEventListener("pointercancel", event => jumpPointers.delete(event.pointerId));
  }
  window.addEventListener("blur", releaseJoystick);

  const fullscreenButton = document.getElementById("fullscreen-toggle");
  const gameShell = document.querySelector(".game-shell");
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await gameShell.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (_) {
      if (ui.mission) ui.mission.textContent = "Pełny ekran nie jest dostępny w tej przeglądarce.";
    }
  }
  if (fullscreenButton) {
    fullscreenButton.addEventListener("click", toggleFullscreen);
    document.addEventListener("fullscreenchange", () => {
      fullscreenButton.textContent = document.fullscreenElement ? "⤢" : "⛶";
      fullscreenButton.setAttribute("aria-label",
        document.fullscreenElement ? "Zamknij pełny ekran" : "Otwórz pełny ekran");
    });
  }
  ui.speak.addEventListener("click",()=>speak(state.active?.say));document.getElementById("sound-toggle").addEventListener("click",e=>{state.muted=!state.muted;e.currentTarget.textContent=state.muted?"🔇":"🔊";if(state.muted&&"speechSynthesis"in window)speechSynthesis.cancel();});document.getElementById("restart").addEventListener("click",reset);document.getElementById("levels-button").addEventListener("click",()=>location.href="./levels.html");
  window.__smokLeoLevel2Test = {
    debug: () => ({ mode: state.mode, collectedLetters: [...state.letters], quizIndex: state.quizIndex, completed: state.completed, camera: state.camera }),
    start: () => { if (state.mode !== "intro") return false; ui.intro.hidden = true; state.mode = "playing"; return true; },
    openQuiz: index => { if (!Number.isInteger(index) || index < 0 || index >= quizzes.length) return false; state.quizIndex = index; state.mode = "playing"; openQuiz(); return state.mode === "quiz"; }
  };
  function loop(t){const d=state.last?Math.min((t-state.last)/16.667,2.5):1;state.last=t;update(d);render();requestAnimationFrame(loop);}
  let unlocked=false;try{const p=JSON.parse(localStorage.getItem(GLOBAL_KEY)||"{}");unlocked=!!p.level1Completed;}catch(_){}
  if(!unlocked){state.mode="locked";ui.locked.hidden=false;}else{load();state.mode="intro";ui.intro.hidden=false;ui.introStart.addEventListener("click",()=>{ui.intro.hidden=true;state.mode="playing";speak("Witaj w Dolinie Samogłosek! Pomóż mi odzyskać cztery słowa. Najpierw znajdź literę, potem wybierz obrazek i ułóż słowo z sylab.");});requestAnimationFrame(loop);}
})();