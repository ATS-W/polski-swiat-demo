(() => {
  "use strict";
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
  const WORLD=720,GROUND=820,KEY="smokLeoLevel2ProgressV6",GLOBAL_KEY="smokLeoLevelProgressV1";
  const letterData=[{id:"e-ekran",x:190,y:648,char:"E",tier:1},{id:"e-elf",x:530,y:508,char:"E",tier:2},{id:"i-igla",x:360,y:368,char:"I",tier:3},{id:"i-iskra",x:190,y:228,char:"I",tier:4},{id:"u-ul",x:530,y:88,char:"U",tier:5},{id:"u-ucho",x:360,y:-52,char:"U",tier:6},{id:"y-ryba",x:190,y:-192,char:"Y",tier:7},{id:"y-mydlo",x:530,y:-332,char:"Y",tier:8},{id:"o-oko",x:360,y:-472,char:"O",tier:9},{id:"o-osa",x:190,y:-612,char:"O",tier:10},{id:"a-auto",x:530,y:-752,char:"A",tier:11},{id:"a-ananas",x:360,y:-892,char:"A",tier:12},{id:"b-balon",x:190,y:-1032,char:"B",tier:13},{id:"b-buty",x:530,y:-1172,char:"B",tier:14},{id:"m-mama",x:360,y:-1312,char:"M",tier:15},{id:"l-lampa",x:190,y:-1452,char:"L",tier:16} ];
  const CARD_ISLAND_TIERS=[1,2,4,5,7,8,10,11,13,14,16,17,19,20,22,23];
  const letters=letterData.map(item=>{const tier=CARD_ISLAND_TIERS[item.tier-1],platform=platforms.find(p=>p.tier===tier);return {...item,tier,platformTier:tier,x:platform.x+platform.w/2,y:platform.y-52};});

  const quizzes=[
    {id:"e-ekran",letter:"E",prompt:"E jak ekran. Posłuchaj i wybierz obrazek.",say:"E jak ekran",choices:[["screen","ekran"],["radio","radio"]],answer:"ekran",syllables:["E","KRAN"],syllableChoices:["E","MA","KRAN","BA"]},
    {id:"e-elf",letter:"E",prompt:"E jak elf. Kto ukrył się w dolinie?",say:"E jak elf",choices:[["elf","elf"],["screen","ekran"]],answer:"elf",syllables:["ELF"],syllableChoices:["ELF","E","LA","KO"]},
    {id:"i-igla",letter:"I",prompt:"I jak igła. Znajdź właściwy obrazek.",say:"I jak igła",choices:[["needle","igła"],["scissors","nożyczki"]],answer:"igła",syllables:["I","GŁA"],syllableChoices:["I","LA","GŁA","KO"]},
    {id:"i-iskra",letter:"I",prompt:"I jak iskra. Wybierz małą iskierkę.",say:"I jak iskra",choices:[["spark","iskra"],["hive","ul"]],answer:"iskra",syllables:["IS","KRA"],syllableChoices:["IS","KRA","KO","BA"]},
    {id:"u-ul",letter:"U",prompt:"U jak ul. Wskaż ul.",say:"U jak ul",choices:[["hive","ul"],["tree","drzewo"]],answer:"ul",syllables:["U","L"],syllableChoices:["U","L","MA","BA"]},
    {id:"u-ucho",letter:"U",prompt:"U jak ucho. Co pomaga nam słuchać?",say:"U jak ucho",choices:[["ear","ucho"],["needle","igła"]],answer:"ucho",syllables:["U","CHO"],syllableChoices:["U","CHO","LA","RY"]},
    {id:"y-ryba",letter:"Y",prompt:"Y jak ryba. Wskaż rybę.",say:"Y jak ryba",choices:[["fish","ryba"],["frog","żaba"]],answer:"ryba",syllables:["RY","BA"],syllableChoices:["RY","BA","KO","LA"]},
    {id:"y-mydlo",letter:"Y",prompt:"Y w środku słowa: mydło. Wybierz mydło.",say:"Y jak mydło",choices:[["soap","mydło"],["fish","ryba"]],answer:"mydło",syllables:["MY","DŁO"],syllableChoices:["MY","DŁO","BA","KO"]},
    {id:"o-oko",letter:"O",prompt:"O jak oko. Wybierz obrazek oka.",say:"O jak oko",choices:[["eye","oko"],["ear","ucho"]],answer:"oko",syllables:["O","KO"],syllableChoices:["O","KO","U","CHO"]},
    {id:"o-osa",letter:"O",prompt:"O jak osa. Znajdź małego owada.",say:"O jak osa",choices:[["wasp","osa"],["bee","pszczoła"]],answer:"osa",syllables:["O","SA"],syllableChoices:["O","SA","MA","LA"]},
    {id:"a-auto",letter:"A",prompt:"A jak auto. Wskaż samochód.",say:"A jak auto",choices:[["car","auto"],["radio","radio"]],answer:"auto",syllables:["AU","TO"],syllableChoices:["AU","TO","MA","LA"]},
    {id:"a-ananas",letter:"A",prompt:"A jak ananas. Wybierz owoc.",say:"A jak ananas",choices:[["pineapple","ananas"],["apple","jabłko"]],answer:"ananas",syllables:["A","NA","NAS"],syllableChoices:["A","NA","NAS","LA","KO"]},
    {id:"b-balon",letter:"B",prompt:"B jak balon. Wybierz balon.",say:"B jak balon",choices:[["balloon","balon"],["car","auto"]],answer:"balon",syllables:["BA","LON"],syllableChoices:["BA","LON","MA","TO"]},
    {id:"b-buty",letter:"B",prompt:"B jak buty. Znajdź parę butów.",say:"B jak buty",choices:[["boots","buty"],["soap","mydło"]],answer:"buty",syllables:["BU","TY"],syllableChoices:["BU","TY","KO","LA"]},
    {id:"m-mama",letter:"M",prompt:"M jak mama. Wybierz właściwy obrazek.",say:"M jak mama",choices:[["mother","mama"],["owl","sowa"]],answer:"mama",syllables:["MA","MA"],syllableChoices:["MA","MA","TA","LA"]},
    {id:"l-lampa",letter:"L",prompt:"L jak lampa. Co świeci w pokoju?",say:"L jak lampa",choices:[["lamp","lampa"],["screen","ekran"]],answer:"lampa",syllables:["LAM","PA"],syllableChoices:["LAM","PA","BA","KO"]}
  ];
  const platforms=[{x:0,y:GROUND,w:WORLD,h:100,tier:0}];
  for(let tier=1;tier<=24;tier++){
    const x=tier%2===1?70:250;
    const y=700-(tier-1)*105;
    platforms.push({x,y,w:400,h:22,tier,island:true});
  }
  const mainIslands=platforms.filter(p=>p.tier>0&&!p.secret);
  const secretOne={x:570,y:mainIslands[5].y-55,w:125,h:18,tier:25,secret:true};
  const secretTwo={x:5,y:mainIslands[13].y-55,w:125,h:18,tier:26,secret:true};
  platforms.push(secretOne,secretTwo);
  const TOP_PLATFORM=mainIslands[mainIslands.length-1];
  const secretNotes=[
    {id:"note-1",x:secretOne.x+62,y:secretOne.y-32},
    {id:"note-2",x:secretTwo.x+62,y:secretTwo.y-32},
    {id:"note-3",x:mainIslands[9].x+mainIslands[9].w/2,y:mainIslands[9].y-42}
  ];
  const enemyTiers=[3,7,11,15,19,22];
  const enemyTypes=["glutek","pszczola","nietoperz","smok","pszczola","nietoperz"];
  const enemies=enemyTiers.map((tier,index)=>{
    const platform=mainIslands[tier-1],x=platform.x+platform.w/2;
    return {id:index,type:enemyTypes[index],tier,x,y:platform.y-25,minX:platform.x+55,maxX:platform.x+platform.w-55,homeX:x,homeY:platform.y-25,direction:index%2?-1:1,hits:0,stunned:0,defeated:false};
  });
  const ui=[{id:"note-1",x:58,y:320},{id:"note-2",x:660,y:-660},{id:"note-3",x:360,y:-330}];
  const enemies=[{id:0,type:"glutek",x:530,y:536,minX:455,maxX:605},{id:1,type:"pszczola",x:190,y:256,minX:115,maxX:265},{id:2,type:"nietoperz",x:530,y:116,minX:455,maxX:605},{id:3,type:"smok",x:360,y:-444,minX:285,maxX:435},{id:4,type:"pszczola",x:190,y:-584,minX:115,maxX:265},{id:5,type:"nietoperz",x:530,y:-1144,minX:455,maxX:605}].map(e=>({...e,homeX:e.x,homeY:e.y,direction:e.id%2?-1:1,hits:0,stunned:0,defeated:false}));
  const ui={mission:document.getElementById("mission"),collected:document.getElementById("collected"),talk:document.getElementById("talk-button"),catDialog:document.getElementById("cat-dialog"),catText:document.getElementById("cat-text"),catClose:document.getElementById("cat-close"),intro:document.getElementById("intro"),introStart:document.getElementById("intro-start"),quiz:document.getElementById("quiz"),prompt:document.getElementById("quiz-prompt"),answers:document.getElementById("answers"),feedback:document.getElementById("feedback"),speak:document.getElementById("speak"),finish:document.getElementById("finish"),score:document.getElementById("score"),locked:document.getElementById("locked")};
  const state={mode:"playing",player:{x:70,y:GROUND-48,vx:0,vy:0,w:42,h:48,onGround:true,face:1,jumpsRemaining:2},camera:0,cameraY:0,held:{left:false,right:false,jump:false},jumpQueued:false,dropQueued:false,fireQueued:false,fireCooldown:0,fireballs:[],enemyCooldown:0,enemyGrace:0,enemies:enemies.map(e=>({...e})),letters:new Set(),secretNotes:new Set(),catReward:false,catDialogOpen:false,quizIndex:0,completed:0,active:null,locked:false,frame:0,last:0,checkpointX:70,checkpointY:GROUND-48,checkpointTier:0,muted:false};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function load(){try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");(p.letters||[]).forEach(v=>letters.some(l=>l.id===v)&&state.letters.add(v));state.completed=clamp(Number(p.completed)||0,0,16);state.quizIndex=state.completed;state.checkpointX=clamp(Number(p.checkpointX)||70,0,WORLD-60);state.checkpointY=Number.isFinite(Number(p.checkpointY))?Number(p.checkpointY):GROUND-48;state.checkpointTier=clamp(Number(p.checkpointTier)||0,0,24);if(state.completed){state.player.x=state.checkpointX;state.player.y=state.checkpointY;state.cameraY=clamp(H*.42-(state.player.y+24),0,2200);} }catch(_){}updateCounters();}
  function save(done=false){try{localStorage.setItem(KEY,JSON.stringify({letters:[...state.letters],completed:state.completed,checkpointX:state.checkpointX,checkpointY:state.checkpointY,checkpointTier:state.checkpointTier,finished:done}));}catch(_){}}
  function updateCounters(){ui.collected.textContent=state.letters.size;}
  function speak(text){if(state.muted||!("speechSynthesis"in window)||!text)return;const s=window.speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="pl-PL";u.rate=.8;u.pitch=1.02;const v=s.getVoices().find(x=>/^pl-PL$/i.test(x.lang))||s.getVoices().find(x=>/^pl(-|$)/i.test(x.lang));if(v)u.voice=v;s.speak(u);}
  function tone(freq){if(state.muted)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!window.gameAudio)window.gameAudio=new A();const o=window.gameAudio.createOscillator(),g=window.gameAudio.createGain();o.frequency.value=freq;o.connect(g);g.connect(window.gameAudio.destination);g.gain.setValueAtTime(.07,window.gameAudio.currentTime);g.gain.exponentialRampToValueAtTime(.001,window.gameAudio.currentTime+.16);o.start();o.stop(window.gameAudio.currentTime+.16);}catch(_){}}
  function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function background(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#9ed9f4");g.addColorStop(.55,"#c9ebd0");g.addColorStop(1,"#f1f0b5");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=.72;for(let i=0;i<7;i++){const x=35+i*112+(i%2)*18,y=((i*137+state.cameraY*.22)%(H+180))-80;ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.arc(x+25,y-8,30,0,Math.PI*2);ctx.arc(x+52,y,22,0,Math.PI*2);ctx.fill();}ctx.restore();for(let i=0;i<8;i++){const x=i*105-25,y=H-90+Math.sin(i*2)*8;ctx.fillStyle=i%2?"#68ad78":"#7fbd79";ctx.beginPath();ctx.arc(x,y,70,Math.PI,0);ctx.fill();}ctx.fillStyle="#fff3c2";ctx.font="900 18px system-ui";ctx.fillText("WIEŻA SAMOGŁOSEK",18,34);}
  function drawPlatforms(){for(const p of platforms){const y=p.y+state.cameraY;if(y>H+50||y<-50)continue;rounded(p.x,y,p.w,p.h,14,p.h>20?"#8b6848":"#8a603e");rounded(p.x,y,p.w,11,8,p.tier===0?"#54a85e":["#65b96b","#e2b765","#68b8d5","#8a83c9"][p.tier-1]||"#65b96b");if(p.tier>0){ctx.fillStyle="#b9e57c";for(let k=12;k<p.w-12;k+=34)ctx.fillRect(p.x+k,y+4,15,4);}}}
  function drawLeo() {
    const player = state.player;
    const moving = player.onGround && Math.abs(player.vx) > 0;
    const airborne = !player.onGround;
    const run = moving ? Math.sin(state.frame * 0.32) : 0;
    const bob = moving ? Math.abs(Math.sin(state.frame * 0.32)) * -2 :
      (airborne ? -2 : Math.sin(state.frame * 0.08) * 1.2);
    const wingBeat = Math.sin(state.frame * (moving ? 0.42 : 0.16));
    const blink = state.frame % 190 > 184;
    ctx.save();
    ctx.translate(player.x + player.w / 2, player.y + state.cameraY + player.h / 2);
    if (player.face < 0) ctx.scale(-1, 1);
    ctx.translate(0, bob);

    // Tail swishes behind Leo as he moves.
    ctx.fillStyle = "#32986c";
    ctx.beginPath();
    ctx.moveTo(-12, 9);
    ctx.quadraticCurveTo(-31, 3 + Math.sin(state.frame * 0.13) * 5, -42, 13 + Math.sin(state.frame * 0.13) * 7);
    ctx.quadraticCurveTo(-31, 25, -13, 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4c75f";
    ctx.beginPath();
    ctx.moveTo(-39, 13 + Math.sin(state.frame * 0.13) * 7);
    ctx.lineTo(-45, 8 + Math.sin(state.frame * 0.13) * 7);
    ctx.lineTo(-40, 19 + Math.sin(state.frame * 0.13) * 7);
    ctx.fill();

    // Small wings flap faster while running or jumping.
    ctx.save();
    ctx.translate(-7, -5);
    ctx.rotate(wingBeat * (airborne ? 0.48 : 0.24));
    ctx.fillStyle = "#f3a64f";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-27, -35, -29, -7);
    ctx.quadraticCurveTo(-22, 8, 0, 8);
    ctx.fill();
    ctx.strokeStyle = "#d47d37";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, 3); ctx.lineTo(-23, -13);
    ctx.moveTo(-4, 5); ctx.lineTo(-13, -20);
    ctx.stroke();
    ctx.restore();

    // Body and belly.
    ctx.fillStyle = "#35a875";
    ctx.beginPath();
    ctx.ellipse(0, 5, 21, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f5b76d";
    ctx.beginPath();
    ctx.ellipse(6, 13, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated feet give a clear walking cycle.
    const footLift = moving ? Math.max(0, run) * 4 : (airborne ? -3 : 0);
    rounded(-15, 20 - footLift, 13, 9, 4, "#267d5b");
    rounded(5, 20 - Math.max(0, -run) * 4, 13, 9, 4, "#267d5b");

    // Head, rounded horns and muzzle.
    ctx.fillStyle = "#35a875";
    ctx.beginPath();
    ctx.arc(4, -17, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4e7bd";
    ctx.beginPath();
    ctx.moveTo(-8, -30); ctx.lineTo(-13, -43); ctx.lineTo(0, -34);
    ctx.moveTo(12, -32); ctx.lineTo(18, -43); ctx.lineTo(21, -27);
    ctx.fill();
    ctx.fillStyle = "#71c98f";
    ctx.beginPath();
    ctx.ellipse(16, -11, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes blink briefly; pupils follow the direction of travel.
    if (blink) {
      ctx.strokeStyle = "#173a32";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(5, -20); ctx.lineTo(13, -20);
      ctx.moveTo(19, -19); ctx.lineTo(25, -19);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(9, -21, 6, 0, Math.PI * 2);
      ctx.arc(22, -20, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#173a32";
      ctx.beginPath();
      ctx.arc(11 + (player.face > 0 ? 1 : -1), -20, 2.7, 0, Math.PI * 2);
      ctx.arc(23 + (player.face > 0 ? 1 : -1), -19, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#267a59";
    ctx.beginPath();
    ctx.arc(27, -12, 2, 0, Math.PI * 2);
    ctx.fill();

    // Blue scarf with a little flutter.
    rounded(-12, -2, 24, 7, 3, "#2367bd");
    ctx.fillStyle = "#f7f3e8";
    ctx.fillRect(4, -1, 5, 5);
    ctx.fillStyle = "#df4545";
    ctx.fillRect(4, 1, 5, 3);
    ctx.fillStyle = "#2367bd";
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(-22 - Math.sin(state.frame * 0.2) * 3, 8);
    ctx.lineTo(-10, 10);
    ctx.fill();
    ctx.restore();
  }

  function drawCat(){const x=145,y=GROUND-42+state.cameraY;ctx.save();ctx.font="52px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("🐱",x,y+2.5*Math.sin(state.frame*.09+1));ctx.font="bold 13px system-ui";ctx.fillStyle="#173a32";ctx.fillText("KROPKA",x,y+35);ctx.restore();}
  function drawSecretNotes(){for(const n of secretNotes){if(state.secretNotes.has(n.id))continue;const y=n.y+state.cameraY;ctx.save();ctx.translate(n.x,y);ctx.shadowColor="#fff4a8";ctx.shadowBlur=14;ctx.fillStyle="#ffe27a";ctx.font="bold 29px system-ui";ctx.textAlign="center";ctx.fillText("♫",0,8);ctx.restore();}}
  function drawCollectibles(){for(const l of letters){if(state.letters.has(l.id))continue;const y=l.y+state.cameraY;if(y<-45||y>H+45)continue;const pulse=1+Math.sin(state.frame*.08)*.06;ctx.save();ctx.translate(l.x,y);ctx.scale(pulse,pulse);ctx.shadowColor="#fff4a8";ctx.shadowBlur=18;rounded(-27,-27,54,54,17,"#fff0a8");ctx.shadowBlur=0;ctx.strokeStyle="#d6a83c";ctx.lineWidth=3;ctx.strokeRect(-27,-27,54,54);ctx.fillStyle="#74501e";ctx.font="1000 31px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(l.char,0,1);ctx.restore();}}
  function drawGate(){const x=TOP_PLATFORM.x+TOP_PLATFORM.w-82,y=TOP_PLATFORM.y+state.cameraY;rounded(x,y-86,70,86,14,"#d9a64e");rounded(x+11,y-76,48,76,10,"#5c9272");ctx.fillStyle="#fff3a4";ctx.beginPath();ctx.arc(x+35,y-42,12,0,Math.PI*2);ctx.fill();}
  function drawEnemies(){for(const e of state.enemies){if(e.defeated)continue;const y=e.y+state.cameraY+Math.sin(state.frame*.08+e.id)*4;ctx.save();ctx.translate(e.x,y);if(e.direction<0)ctx.scale(-1,1);ctx.globalAlpha=e.stunned>0?.55:1;if(e.type==="glutek"){ctx.fillStyle="#69c978";ctx.beginPath();ctx.ellipse(0,0,21,17,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(-7,-4,5,0,Math.PI*2);ctx.arc(7,-4,5,0,Math.PI*2);ctx.fill();ctx.fillStyle="#244b3a";ctx.beginPath();ctx.arc(-6,-3,2,0,Math.PI*2);ctx.arc(8,-3,2,0,Math.PI*2);ctx.fill();}else if(e.type==="pszczola"){ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(-10,-13,10,7,-.5,0,Math.PI*2);ctx.ellipse(10,-13,10,7,.5,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f5c64c";ctx.beginPath();ctx.ellipse(0,0,17,13,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#76552a";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,-11);ctx.lineTo(-6,11);ctx.moveTo(5,-11);ctx.lineTo(5,11);ctx.stroke();}else{ctx.fillStyle=e.type==="smok"?"#d77b5d":"#8a83c9";ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(-30,-28,-26,5);ctx.quadraticCurveTo(-13,15,-4,8);ctx.quadraticCurveTo(10,18,26,4);ctx.quadraticCurveTo(28,-25,4,0);ctx.fill();ctx.beginPath();ctx.arc(0,-5,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(4,-8,4,0,Math.PI*2);ctx.fill();ctx.fillStyle="#203d38";ctx.beginPath();ctx.arc(5,-8,2,0,Math.PI*2);ctx.fill();}if(e.stunned>0){ctx.fillStyle="#fff3a6";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.fillText("✦",0,-28);}ctx.restore();}}
  function drawFireballs(){for(const s of state.fireballs){const y=s.y+state.cameraY;ctx.save();ctx.shadowColor="#ffdc69";ctx.shadowBlur=15;ctx.fillStyle="#fff4b0";ctx.beginPath();ctx.arc(s.x,y,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#ff8f69";ctx.beginPath();ctx.arc(s.x-3,y-2,4,0,Math.PI*2);ctx.fill();ctx.restore();}}
  function render(){background();drawPlatforms();drawSecretNotes();drawCollectibles();drawEnemies();drawCat();drawFireballs();drawGate();drawLeo();}
  function collect(){const p=state.player;for(const n of secretNotes){if(state.secretNotes.has(n.id))continue;if(Math.abs(p.x+p.w/2-n.x)<34&&Math.abs(p.y+p.h/2-n.y)<38){state.secretNotes.add(n.id);tone(760);ui.mission.textContent="Sekretna nutka znaleziona: "+state.secretNotes.size+"/3";if(state.secretNotes.size===3)ui.mission.textContent="Masz trzy nutki! Wróć do Kropki po niespodziankę.";}}for(const l of letters){if(state.letters.has(l.id))continue;if(Math.abs(p.x+p.w/2-l.x)<44&&Math.abs(p.y+p.h/2-l.y)<48){state.letters.add(l.id);updateCounters();tone(650);const platform=platforms.find(pl=>pl.tier===l.platformTier);if(platform){state.checkpointTier=platform.tier;state.checkpointX=clamp(p.x,platform.x+16,platform.x+platform.w-p.w-16);state.checkpointY=platform.y-p.h;}save();ui.mission.textContent="Znalazłeś kartę "+l.char+"! Czas na zagadkę.";}}}
  function iconSvg(key){const shapes={balloon:'<path d="M32 6Q10 6 13 29Q15 45 32 49Q49 45 51 29Q54 6 32 6Z" fill="#ed7c88" stroke="#a94d64" stroke-width="3"/><path d="M32 49l-5 8h10z" fill="#e2b45a"/>',boots:'<path d="M17 9h15v25q0 7 11 8l9 5v8H12v-8l5-8z" fill="#8a6547" stroke="#60452f" stroke-width="3"/><path d="M38 43h14v10H38z" fill="#d9b17c"/>',mother:'<circle cx="32" cy="20" r="13" fill="#efc49a"/><path d="M18 18Q18 3 33 5Q48 5 47 21L42 15Q29 19 18 18" fill="#79533d"/><path d="M13 57Q14 34 32 34Q50 34 51 57" fill="#df8da4"/>',lamp:'<path d="M18 29L25 8h14l7 21z" fill="#f3cf63" stroke="#a9853d" stroke-width="3"/><path d="M32 29v23M20 55h24" stroke="#80634b" stroke-width="4" stroke-linecap="round"/>',screen:'<rect x="8" y="12" width="48" height="34" rx="5" fill="#6ba6d8"/><rect x="13" y="17" width="38" height="24" rx="2" fill="#d8f4ff"/><path d="M25 49h14M32 46v3" stroke="#526b79" stroke-width="4" stroke-linecap="round"/>',radio:'<rect x="9" y="17" width="46" height="34" rx="7" fill="#d49a54"/><path d="M15 14l34-8" stroke="#526b79" stroke-width="3"/><circle cx="23" cy="33" r="10" fill="#f7e5b7"/><circle cx="23" cy="33" r="4" fill="#8a6544"/><circle cx="45" cy="28" r="3" fill="#f7e5b7"/><circle cx="45" cy="40" r="3" fill="#f7e5b7"/>',needle:'<path d="M14 48L47 15" stroke="#a9b8c5" stroke-width="7" stroke-linecap="round"/><path d="M43 11l8 8" stroke="#64788c" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="10" r="5" fill="none" stroke="#64788c" stroke-width="3"/>',scissors:'<circle cx="18" cy="43" r="9" fill="none" stroke="#d56d63" stroke-width="5"/><circle cx="18" cy="19" r="9" fill="none" stroke="#d56d63" stroke-width="5"/><path d="M25 24l31 25M25 38L56 13" stroke="#8495a0" stroke-width="5" stroke-linecap="round"/>',hive:'<path d="M32 7L52 18v27L32 57 12 45V18z" fill="#e7b64f" stroke="#a97831" stroke-width="3"/><path d="M15 25h34M14 35h36M20 46h24" stroke="#fff0b0" stroke-width="4"/><path d="M26 35q6-8 12 0" fill="none" stroke="#7d5429" stroke-width="3"/>',tree:'<path d="M32 55V31" stroke="#8a633e" stroke-width="7"/><circle cx="32" cy="22" r="17" fill="#70b76a"/><circle cx="19" cy="30" r="12" fill="#84c979"/><circle cx="45" cy="30" r="12" fill="#5fa85e"/>',fish:'<path d="M8 32q22-25 43 0Q30 57 8 32z" fill="#66b6d5"/><path d="M48 32l13-12v24z" fill="#f1a95e"/><circle cx="22" cy="28" r="3" fill="#183d4b"/>',frog:'<ellipse cx="32" cy="39" rx="22" ry="15" fill="#72bd72"/><circle cx="20" cy="22" r="9" fill="#72bd72"/><circle cx="44" cy="22" r="9" fill="#72bd72"/><circle cx="20" cy="22" r="3" fill="#fff"/><circle cx="44" cy="22" r="3" fill="#fff"/><path d="M22 42q10 8 20 0" fill="none" stroke="#245f43" stroke-width="3"/>',
    eye:'<path d="M5 32Q32 5 59 32Q32 59 5 32Z" fill="#d9a85d" stroke="#8c643b" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#6ba6d8"/><circle cx="32" cy="32" r="5" fill="#263d4a"/>',wasp:'<ellipse cx="32" cy="34" rx="17" ry="13" fill="#f2c64f"/><path d="M23 23v22M34 21v25" stroke="#5b4931" stroke-width="5"/><path d="M20 20Q8 4 25 13Q34 17 32 25M42 20Q56 4 41 13Q32 17 32 25" fill="#eaf7ff" stroke="#8ba9b4" stroke-width="2"/><path d="M48 34l11 5-11 5" fill="#d98b4d"/>',car:'<path d="M9 38l5-16h32l8 16v12H9z" fill="#67b6d5" stroke="#477c91" stroke-width="3"/><path d="M20 23h22l6 12H16z" fill="#d9f3fa"/><circle cx="20" cy="49" r="6" fill="#384b55"/><circle cx="45" cy="49" r="6" fill="#384b55"/>',pineapple:'<path d="M32 17L20 5l12 8L44 5 38 19" fill="#65ad65"/><path d="M32 13Q8 23 17 48Q32 64 47 48Q56 23 32 13Z" fill="#e6b64e" stroke="#a97934" stroke-width="3"/><path d="M20 26l24 20M18 38l21 17M44 25L20 48M47 38L29 56" stroke="#fff0a5" stroke-width="2"/>',apple:'<path d="M32 20Q15 9 10 29Q7 50 25 56Q32 59 35 55Q54 59 55 34Q56 16 37 21Q34 13 40 8" fill="#df6c58" stroke="#a84f44" stroke-width="3"/><path d="M33 20Q38 7 49 10Q47 20 33 20" fill="#70ad65"/>',elf:'<path d="M12 19L3 10l15 2M52 19l9-9-15 2" fill="#f3c58a" stroke="#8a613e" stroke-width="2"/><ellipse cx="32" cy="36" rx="19" ry="21" fill="#e7c99c"/><path d="M15 30q17-19 34 0" fill="#d9784d"/><circle cx="25" cy="35" r="2.5" fill="#29463b"/><circle cx="39" cy="35" r="2.5" fill="#29463b"/><path d="M27 44q5 4 10 0" fill="none" stroke="#8a5541" stroke-width="2"/>',
    spark:'<path d="M32 4l6 19 18-9-10 18 14 8-21 1-7 19-7-19-21-1 14-8L8 14l18 9z" fill="#ffd65d" stroke="#e99c35" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="#fff8c8"/>',
    ear:'<path d="M18 45Q8 31 16 15Q24 1 42 10Q58 20 48 39Q44 47 39 53Q32 61 24 54Q19 50 18 45z" fill="#e9a98e" stroke="#b86d60" stroke-width="3"/><path d="M27 43Q20 29 30 20Q39 14 45 23Q48 29 41 36Q35 41 35 47" fill="none" stroke="#9e5e58" stroke-width="4" stroke-linecap="round"/>',
    soap:'<rect x="10" y="18" width="44" height="34" rx="11" fill="#9ad7d0" stroke="#4b9d98" stroke-width="3"/><path d="M17 25q15-9 30 0" fill="none" stroke="#e9fffb" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="39" r="3" fill="#e9fffb"/><circle cx="42" cy="42" r="4" fill="#e9fffb"/>'};return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +(shapes[key]||"")+'</svg>';}
  function showChoices(items,onChoose){ui.answers.replaceChildren();for(const item of items){const b=document.createElement("button");b.className="answer";b.type="button";if(item[2]){const art=document.createElement("span");art.className="answer-art";art.innerHTML=iconSvg(item[0]);b.append(art);}const label=document.createElement("span");label.textContent=item[1];b.append(label);b.addEventListener("click",()=>onChoose(item[1],b));ui.answers.append(b);}}
  function showSyllables(){const q=state.active;ui.prompt.textContent="Ułóż słowo: "+q.answer.toUpperCase();ui.feedback.textContent="Wybierz pierwszy, a potem drugi kawałek słowa.";const options=q.syllableChoices.map(s=>[s,s,false]);showChoices(options,(value,button)=>answer(value,button));}
  function openQuiz(){const q=quizzes[state.quizIndex];if(!q||state.mode!=="playing")return;state.mode="quiz";state.active={...q,step:0,syllableIndex:0};state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;ui.prompt.textContent=q.prompt;ui.feedback.textContent="";ui.quiz.hidden=false;showChoices(q.choices.map(([key,label])=>[key,label,true]),(value,button)=>answer(value,button));speak(q.say);}
  function answer(value,button){if(state.mode!=="quiz"||state.locked)return;const q=state.active;if(q.step===0){if(value!==q.answer){button.classList.add("wrong");ui.feedback.textContent="Spróbuj jeszcze raz!";tone(180);return;}q.step=1;button.classList.add("correct");tone(820);showSyllables();speak("Ułóż słowo "+q.answer);return;}if(value!==q.syllables[q.syllableIndex]){button.classList.add("wrong");ui.feedback.textContent="Ten kawałek pasuje gdzie indziej. Spróbuj ponownie.";tone(180);return;}button.classList.add("correct");button.disabled=true;q.syllableIndex++;tone(900);if(q.syllableIndex<q.syllables.length){ui.feedback.textContent="Świetnie! Teraz wybierz następny kawałek.";return;}state.locked=true;ui.answers.querySelectorAll("button").forEach(b=>b.disabled=true);ui.feedback.textContent="Brawo! Słowo ułożone!";tone(1040);state.completed++;setTimeout(()=>{if(state.mode!=="quiz")return;state.quizIndex++;state.checkpointX=state.player.x;state.checkpointY=state.player.y;save();state.mode="playing";state.active=null;state.locked=false;ui.quiz.hidden=true;if(state.quizIndex>=16){finish();return;}ui.mission.textContent="Skacz na następną wyspę i znajdź literę "+quizzes[state.quizIndex].letter+"!";},750);}
  function finish(){if(state.mode==="finished")return;state.mode="finished";state.held.left=state.held.right=state.held.jump=false;ui.finish.hidden=false;ui.score.textContent="Karty: "+state.letters.size+"/16 · Słowa ułożone: "+state.completed+"/16";try{const p=JSON.parse(localStorage.getItem(GLOBAL_KEY)||"{}");p.level1Completed=true;p.level2Completed=true;p.unlockedLevel=3;localStorage.setItem(GLOBAL_KEY,JSON.stringify(p));}catch(_){}save(true);}
  function updateCatPrompt(){if(!ui.talk)return;const p=state.player,near=Math.abs(p.x+p.w/2-145)<105&&Math.abs(p.y+p.h/2-(GROUND-42))<90;ui.talk.hidden=!near||state.mode!=="playing"||state.catReward;}
  function openCatDialog(){if(state.mode!=="playing")return;state.mode="cat";state.catDialogOpen=true;state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;ui.catDialog.hidden=false;if(state.secretNotes.size>=3){ui.catText.textContent="Dziękuję, Leo! Odnalazłeś wszystkie trzy nutki. Teraz Dolina Samogłosek znów rozbrzmiewa muzyką!";ui.catClose.textContent="Odbierz niespodziankę";}else{ui.catText.textContent="Miałam trzy magiczne nutki, ale wiatr rozrzucił je po sekretnych wysepkach. Znajdź je wszystkie: "+state.secretNotes.size+"/3. Wróć do mnie, gdy je zbierzesz!";ui.catClose.textContent="Wracam na wyspy";}speak(ui.catText.textContent);}
  function closeCatDialog(){ui.catDialog.hidden=true;state.catDialogOpen=false;state.mode="playing";if(state.secretNotes.size>=3&&!state.catReward){state.catReward=true;ui.mission.textContent="Misja Kropki ukończona! Dziękujemy za pomoc.";tone(1050);}updateCatPrompt();}
  if(ui.talk)ui.talk.addEventListener("click",openCatDialog);if(ui.catClose)ui.catClose.addEventListener("click",closeCatDialog);
  function fireRainbowShot(){if(state.fireCooldown>0||state.mode!=="playing")return;const p=state.player;state.fireballs.push({x:p.x+(p.face>0?p.w+4:-4),y:p.y+p.h/2,vx:p.face*8.5,life:80});state.fireCooldown=22;tone(520);}
  function setbackThreeIslands(){const targetTier=Math.max(0,state.checkpointTier-3);const platform=targetTier===0?platforms[0]:platforms.find(pl=>pl.tier===targetTier);const x=targetTier===0?70:clamp(platform.x+platform.w/2-21,platform.x+16,platform.x+platform.w-58);const y=targetTier===0?GROUND-48:platform.y-48;state.checkpointTier=targetTier;state.checkpointX=x;state.checkpointY=y;state.player={x,y,vx:0,vy:0,w:42,h:48,onGround:true,face:1,jumpsRemaining:2};state.enemyCooldown=75;state.enemyGrace=180;state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;state.cameraY=clamp(H*.42-(y+24),0,2600);ui.mission.textContent="Strażnik! Leo cofnął się o trzy wyspy. Spróbuj ponownie.";}
  function updateEnemies(delta){state.enemyCooldown=Math.max(0,state.enemyCooldown-delta);state.enemyGrace=Math.max(0,state.enemyGrace-delta);for(const e of state.enemies){if(e.defeated)continue;if(e.stunned>0){e.stunned=Math.max(0,e.stunned-delta);continue;}e.x+=e.direction*(e.type==="glutek"?.72:e.type==="smok"?.9:.82)*delta;if(e.x<e.minX||e.x>e.maxX)e.direction*=-1;const p=state.player;if(state.enemyCooldown<=0&&state.enemyGrace<=0&&p.x+p.w>e.x-23&&p.x<e.x+23&&p.y+p.h>e.y-24&&p.y<e.y+24){setbackThreeIslands();return true;}}return false;}
  function update(delta){if(state.mode!=="playing")return;state.frame++;const p=state.player;state.fireCooldown=Math.max(0,state.fireCooldown-delta);if(state.fireQueued)fireRainbowShot();state.fireQueued=false;for(const shot of state.fireballs){const oldX=shot.x;shot.x+=shot.vx*delta;shot.life-=delta;for(const e of state.enemies){if(e.defeated)continue;const left=Math.min(oldX,shot.x),right=Math.max(oldX,shot.x);if(right>=e.x-39&&left<=e.x+39&&Math.abs(shot.y-e.y)<43){shot.life=0;e.hits++;if(e.hits>=2){e.defeated=true;tone(980);ui.mission.textContent="Świetnie! Strażnik rozpłynął się w kolorowych iskierkach.";}else{e.stunned=110;tone(650);ui.mission.textContent="Trafienie 1 z 2! Strażnik odpoczywa. Traf go jeszcze raz.";}break;}}}state.fireballs=state.fireballs.filter(s=>s.life>0&&s.x>-30&&s.x<WORLD+30);if(updateEnemies(delta))return;const target=(state.held.right?1:0)-(state.held.left?1:0);p.vx=target*3.1;if(target)p.face=target;p.x=clamp(p.x+p.vx*delta,0,WORLD-p.w);if(state.dropQueued&&p.onGround){p.y+=16;p.vy=2.2;p.onGround=false;p.jumpsRemaining=2;state.dropQueued=false;}const previousBottom=p.y+p.h;const fallingSlowly=p.vy>0&&state.held.jump;p.vy=Math.min(p.vy+(fallingSlowly?.18:.48)*delta,fallingSlowly?4.2:10);p.y+=p.vy*delta;p.onGround=false;let landing=null;for(const pl of platforms){if(p.x+p.w-5>pl.x&&p.x+5<pl.x+pl.w&&previousBottom<=pl.y+5&&p.y+p.h>=pl.y&&p.vy>=0&&(!landing||pl.y<landing.y))landing=pl;}if(landing){p.y=landing.y-p.h;p.vy=0;p.onGround=true;p.jumpsRemaining=2;}if(state.jumpQueued&&p.jumpsRemaining>0){p.vy=-10.4;const jumpX=(state.held.right?1:0)-(state.held.left?1:0);if(jumpX){p.vx=jumpX*5;p.face=jumpX>0?1:-1;}p.onGround=false;p.jumpsRemaining--;}state.jumpQueued=false;if(p.y>GROUND+220){p.x=state.checkpointX;p.y=state.checkpointY;p.vx=0;p.vy=0;p.onGround=true;p.jumpsRemaining=2;}const cameraTarget=clamp(H*.42-(p.y+p.h/2),0,2600);state.cameraY+=(cameraTarget-state.cameraY)*Math.min(1,.14*delta);collect();if(state.quizIndex<16&&state.letters.has(quizzes[state.quizIndex].id))openQuiz();updateCatPrompt();}
  function reset(){state.mode="playing";state.player={x:70,y:GROUND-48,vx:0,vy:0,w:42,h:48,onGround:true,face:1,jumpsRemaining:2};state.camera=0;state.cameraY=0;state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;state.fireQueued=false;state.fireballs=[];state.enemyCooldown=0;state.enemyGrace=0;state.enemies=enemies.map(e=>({...e}));state.letters.clear();state.secretNotes.clear();state.catReward=false;state.catDialogOpen=false;ui.catDialog.hidden=true;ui.talk.hidden=true;state.quizIndex=0;state.completed=0;state.checkpointX=70;state.checkpointY=GROUND-48;state.checkpointTier=0;state.locked=false;ui.finish.hidden=true;ui.quiz.hidden=true;updateCounters();ui.mission.textContent="Pomóż Sowie Oli odzyskać szesnaście słów z Doliny Samogłosek!";try{localStorage.removeItem(KEY)}catch(_){}}
  document.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["arrowleft","arrowright","arrowup","arrowdown"," "].includes(k))e.preventDefault();if(state.mode!=="playing")return;if(k==="arrowleft"||k==="a")state.held.left=true;if(k==="arrowright"||k==="d")state.held.right=true;if(k==="arrowdown"||k==="s")state.dropQueued=true;if(k===" "||k==="arrowup"||k==="w"){if(!e.repeat)state.jumpQueued=true;state.held.jump=true;}if(k==="q"||k==="x")state.fireQueued=true;});
  document.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(k==="arrowleft"||k==="a")state.held.left=false;if(k==="arrowright"||k==="d")state.held.right=false;if(k===" "||k==="arrowup"||k==="w")state.held.jump=false;});
  window.addEventListener("blur",()=>{state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;});
  // Shared first-level controls: analog movement joystick, separate jump button, rainbow action.
  const joystickZone=document.getElementById("joystick-zone"),joystickThumb=document.getElementById("joystick-thumb"),jumpZone=document.getElementById("jump-zone"),jumpButton=document.getElementById("jump-button"),dropButton=document.getElementById("drop-button"),rainbowButton=document.getElementById("rainbow-button");
  if(rainbowButton)rainbowButton.addEventListener("pointerdown",event=>{event.preventDefault();if(state.mode==="playing")state.fireQueued=true;});
  let joystickPointer=null;
  if(dropButton)dropButton.addEventListener("click",()=>{if(state.mode==="playing"&&state.player.onGround)state.dropQueued=true;});
  if(jumpButton){jumpButton.addEventListener("pointerdown",()=>{if(state.mode==="playing")state.held.jump=true;});jumpButton.addEventListener("pointerup",()=>{state.held.jump=false;});jumpButton.addEventListener("pointercancel",()=>{state.held.jump=false;});jumpButton.addEventListener("pointerleave",()=>{state.held.jump=false;});jumpButton.addEventListener("click",()=>{if(state.mode==="playing")state.jumpQueued=true;});}
  function releaseJoystick(){joystickPointer=null;state.held.left=state.held.right=false;if(joystickThumb)joystickThumb.style.transform="translate(0, 0)";}
  if(joystickZone&&joystickThumb){joystickZone.addEventListener("pointerdown",event=>{if(state.mode!=="playing"||joystickPointer!==null)return;event.preventDefault();joystickPointer=event.pointerId;joystickZone.setPointerCapture(event.pointerId);moveJoystick(event);});joystickZone.addEventListener("pointermove",event=>{if(event.pointerId===joystickPointer)moveJoystick(event);});const endJoystick=event=>{if(event.pointerId===joystickPointer)releaseJoystick();};joystickZone.addEventListener("pointerup",endJoystick);joystickZone.addEventListener("pointercancel",endJoystick);function moveJoystick(event){const rect=joystickZone.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,dx=event.clientX-cx,dy=event.clientY-cy,radius=Math.min(rect.width,rect.height)*.34,distance=Math.hypot(dx,dy)||1,scale=Math.min(1,radius/distance),x=dx*scale,y=dy*scale;joystickThumb.style.transform="translate("+x+"px, "+y+"px)";state.held.left=x< -radius*.18;state.held.right=x>radius*.18;}}
  
  window.addEventListener("blur",releaseJoystick);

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
  ui.speak.addEventListener("click",()=>speak(state.active?.say));document.getElementById("sound-toggle").addEventListener("click",e=>{state.muted=!state.muted;e.currentTarget.textContent=state.muted?"🔇":"🔊";if(state.muted&&"speechSynthesis"in window)speechSynthesis.cancel();});document.getElementById("restart").addEventListener("click",reset);document.getElementById("levels-button").addEventListener("click",()=>location.href="./index.html");
  window.__smokLeoLevel2Test = {
    debug: () => ({ mode: state.mode, collectedLetters: [...state.letters], secretNotes: [...state.secretNotes], catReward: state.catReward, secretIslandCount: platforms.filter(p=>p.secret).length, quizIndex: state.quizIndex, completed: state.completed, cameraY: state.cameraY, player: {...state.player}, platformCount: platforms.length, mainPlatformGaps: platforms.filter(p=>p.tier>0&&!p.secret).slice(1).map((p,i,a)=>Math.abs(p.y-platforms.filter(q=>q.tier>0&&!q.secret)[i].y)), topPlatformY: Math.min(...platforms.filter(p=>p.tier>0&&!p.secret).map(p=>p.y)), cardCount: quizzes.length, enemyCount: state.enemies.length, enemyGrace: state.enemyGrace, enemyTypes: state.enemies.map(e=>e.type), controls: {joystick: !!joystickZone, jump: !!jumpZone, jumpButton: !!jumpButton, drop: !!dropButton, fire: !!rainbowButton}, jumpImpulse:-10.4, gravity:.48 }),
    talkToKropka: () => { if (state.mode !== "playing") return false; openCatDialog(); return state.mode === "cat"; },
    collectSecretNote: index => { if (!Number.isInteger(index)||index<0||index>=secretNotes.length) return false; state.secretNotes.add(secretNotes[index].id); return true; },
    closeCatDialog: () => { if(state.mode!=="cat") return false; closeCatDialog(); return true; },
    start: () => { if (state.mode !== "intro") return false; ui.intro.hidden = true; state.mode = "playing"; return true; },
    openQuiz: index => { if (!Number.isInteger(index) || index < 0 || index >= quizzes.length) return false; state.quizIndex = index; state.mode = "playing"; openQuiz(); return state.mode === "quiz"; },
    testTouchEnemy: index => { const e=state.enemies[index]; if(!e)return false; const platform=mainIslands.find(pl=>pl.tier===e.tier);state.mode="playing";state.checkpointTier=e.tier;state.checkpointX=platform.x+platform.w/2-21;state.checkpointY=platform.y-48;state.enemyCooldown=0;state.enemyGrace=0;state.player.x=e.x-21;state.player.y=e.y-24;updateEnemies(1);return {tier:state.checkpointTier,player:{...state.player},grace:state.enemyGrace}; },
    testJump: direction => { const previousMode=state.mode;state.mode="playing";state.player.onGround=true;state.player.jumpsRemaining=2;state.held.left=direction==="left";state.held.right=direction==="right";state.jumpQueued=true;update(1);state.mode=previousMode;return {vx:state.player.vx,face:state.player.face,jumpsRemaining:state.player.jumpsRemaining}; }
  };
  function loop(t){const d=state.last?Math.min((t-state.last)/16.667,2.5):1;state.last=t;update(d);render();requestAnimationFrame(loop);}
  let unlocked=false;try{const p=JSON.parse(localStorage.getItem(GLOBAL_KEY)||"{}");unlocked=!!p.level1Completed;}catch(_){}
  if(!unlocked){state.mode="locked";ui.locked.hidden=false;}else{load();state.mode="intro";ui.intro.hidden=false;ui.introStart.addEventListener("click",()=>{ui.intro.hidden=true;state.mode="playing";speak("Witaj w Wieży Samogłosek! Wspinaj się coraz wyżej i pomóż mi odzyskać szesnaście słów. Najpierw znajdź literę, potem wybierz obrazek i ułóż słowo z sylab.");});requestAnimationFrame(loop);}
})();