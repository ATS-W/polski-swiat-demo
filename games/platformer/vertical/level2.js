(() => {
  "use strict";
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
  const butterflySprite=new Image();butterflySprite.src="./butterfly.svg";
  const WORLD=960,GROUND=820,KEY="smokLeoLevel2ProgressV6",GLOBAL_KEY="smokLeoLevelProgressV1";
  const letterData=[
    {id:"e-ekran",char:"E",tier:1},{id:"e-elf",char:"E",tier:2},{id:"i-igla",char:"I",tier:3},{id:"i-iskra",char:"I",tier:4},
    {id:"u-ul",char:"U",tier:5},{id:"u-ucho",char:"U",tier:6},{id:"y-ryba",char:"Y",tier:7},{id:"y-mydlo",char:"Y",tier:8},
    {id:"o-oko",char:"O",tier:9},{id:"o-osa",char:"O",tier:10},{id:"a-auto",char:"A",tier:11},{id:"a-ananas",char:"A",tier:12},
    {id:"b-balon",char:"B",tier:13},{id:"b-buty",char:"B",tier:14},{id:"m-mama",char:"M",tier:15},{id:"l-lampa",char:"L",tier:16},
    {id:"d-dom",char:"D",tier:17},{id:"k-kot",char:"K",tier:18},{id:"p-pies",char:"P",tier:19},{id:"l-las",char:"L",tier:20},
    {id:"s-sok",char:"S",tier:21},{id:"n-nos",char:"N",tier:22},{id:"k-kura",char:"K",tier:23},{id:"m-mapa",char:"M",tier:24}
  ];
  const quizzes=[
    {id:"e-ekran",letter:"E",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"E jak ekran",choices:[["screen","ekran"],["radio","radio"]],answer:"ekran",syllables:["E","KRAN"],syllableChoices:["E","MA","KRAN","BA"]},
    {id:"e-elf",letter:"E",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"E jak elf",choices:[["elf","elf"],["screen","ekran"]],answer:"elf",syllables:["ELF"],syllableChoices:["ELF","E","LA","KO"]},
    {id:"i-igla",letter:"I",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"I jak igła",choices:[["needle","igła"],["scissors","nożyczki"]],answer:"igła",syllables:["I","GŁA"],syllableChoices:["I","LA","GŁA","KO"]},
    {id:"i-iskra",letter:"I",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"I jak iskra",choices:[["spark","iskra"],["hive","ul"]],answer:"iskra",syllables:["IS","KRA"],syllableChoices:["IS","KRA","KO","BA"]},
    {id:"u-ul",letter:"U",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"U jak ul",choices:[["hive","ul"],["tree","drzewo"]],answer:"ul",syllables:["U","L"],syllableChoices:["U","L","MA","BA"]},
    {id:"u-ucho",letter:"U",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"U jak ucho",choices:[["ear","ucho"],["needle","igła"]],answer:"ucho",syllables:["U","CHO"],syllableChoices:["U","CHO","LA","RY"]},
    {id:"y-ryba",letter:"Y",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"RYBY. Poszukaj litery Y w środku słowa.",choices:[["fish","ryby"],["frog","żaby"]],answer:"ryby",syllables:["RY","BY"],syllableChoices:["RY","BY","KO","LA"]},
    {id:"y-mydlo",letter:"Y",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"MYDŁO. Poszukaj litery Y w środku słowa.",choices:[["soap","mydło"],["fish","ryby"]],answer:"mydło",syllables:["MY","DŁO"],syllableChoices:["MY","DŁO","BA","KO"]},
    {id:"o-oko",letter:"O",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"O jak oko",choices:[["eye","oko"],["ear","ucho"]],answer:"oko",syllables:["O","KO"],syllableChoices:["O","KO","U","CHO"]},
    {id:"o-osa",letter:"O",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"O jak osa",choices:[["wasp","osa"],["bee","pszczoła"]],answer:"osa",syllables:["O","SA"],syllableChoices:["O","SA","MA","LA"]},
    {id:"a-auto",letter:"A",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"A jak auto",choices:[["car","auto"],["radio","radio"]],answer:"auto",syllables:["AU","TO"],syllableChoices:["AU","TO","MA","LA"]},
    {id:"a-ananas",letter:"A",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"A jak ananas",choices:[["pineapple","ananas"],["apple","jabłko"]],answer:"ananas",syllables:["A","NA","NAS"],syllableChoices:["A","NA","NAS","LA","KO"]},
    {id:"b-balon",letter:"B",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"B jak balon",choices:[["balloon","balon"],["car","auto"]],answer:"balon",syllables:["BA","LON"],syllableChoices:["BA","LON","MA","TO"]},
    {id:"b-buty",letter:"B",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"B jak buty",choices:[["boots","buty"],["soap","mydło"]],answer:"buty",syllables:["BU","TY"],syllableChoices:["BU","TY","KO","LA"]},
    {id:"m-mama",letter:"M",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"M jak mama",choices:[["mother","mama"],["owl","sowa"]],answer:"mama",syllables:["MA","MA"],syllableChoices:["MA","MA","TA","LA"]},
    {id:"l-lampa",letter:"L",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"L jak lampa",choices:[["lamp","lampa"],["screen","ekran"]],answer:"lampa",syllables:["LAM","PA"],syllableChoices:["LAM","PA","BA","KO"]},
    {id:"d-dom",letter:"D",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"D jak dom",choices:[["house","dom"],["map","mapa"]],answer:"dom",syllables:["DOM"],syllableChoices:["DOM","MA","PA","KO"]},
    {id:"k-kot",letter:"K",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"K jak kot",choices:[["cat","kot"],["dog","pies"]],answer:"kot",syllables:["KOT"],syllableChoices:["KOT","PIES","LA","MA"]},
    {id:"p-pies",letter:"P",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"P jak pies",choices:[["dog","pies"],["cat","kot"]],answer:"pies",syllables:["PIES"],syllableChoices:["PIES","KOT","DOM","LAS"]},
    {id:"l-las",letter:"L",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"L jak las",choices:[["forest","las"],["juice","sok"]],answer:"las",syllables:["LAS"],syllableChoices:["LAS","SOK","MA","PA"]},
    {id:"s-sok",letter:"S",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"S jak sok",choices:[["juice","sok"],["nose","nos"]],answer:"sok",syllables:["SOK"],syllableChoices:["SOK","NOS","DOM","KOT"]},
    {id:"n-nos",letter:"N",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"N jak nos",choices:[["nose","nos"],["house","dom"]],answer:"nos",syllables:["NOS"],syllableChoices:["NOS","DOM","LAS","SOK"]},
    {id:"k-kura",letter:"K",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"K jak kura",choices:[["hen","kura"],["cat","kot"]],answer:"kura",syllables:["KU","RA"],syllableChoices:["KU","RA","KO","TA"]},
    {id:"m-mapa",letter:"M",prompt:"Posłuchaj i wybierz właściwe słowo.",say:"M jak mapa",choices:[["map","mapa"],["house","dom"]],answer:"mapa",syllables:["MA","PA"],syllableChoices:["MA","PA","KU","RA"]}
  ];
  const zones=[{name:"Leśna Polana",sky:["#8ed9c1","#c9ebbd","#e1f3a6"],platform:"#65b96b"},{name:"Jezioro Słów",sky:["#80c9df","#b7e7e8","#e0f3d0"],platform:"#68b8d5"},{name:"Chmurne Szczyty",sky:["#9db9e8","#d6dcf3","#f2e7cb"],platform:"#8a83c9"},{name:"Zamek Opowieści",sky:["#e8b9a2","#f1d7b1","#f7edc9"],platform:"#d58a70"}];
  const zoneForTier=tier=>Math.min(3,Math.max(0,Math.floor((Math.max(1,tier)-1)/6)));
  const platforms=[{x:0,y:GROUND,w:WORLD,h:100,tier:0}];
  for(let tier=1;tier<=24;tier++){
    const x=tier%2===1?70:490;
    const y=700-(tier-1)*105;
    platforms.push({x,y,w:400,h:22,tier,island:true});
  }
  const mainIslands=platforms.filter(p=>p.tier>0&&!p.secret);
  const secretOne={x:815,y:mainIslands[5].y-55,w:125,h:18,tier:25,secret:true};
  const secretTwo={x:345,y:mainIslands[13].y-55,w:125,h:18,tier:26,secret:true};
  platforms.push(secretOne,secretTwo);
  const hazards=[4,10,16,22].map((tier,index)=>{const platform=mainIslands[tier-1];return {tier,type:["thorns","geyser","wind","crystal"][index],x:platform.x+(index%2?platform.w-82:42),y:platform.y-12,w:42,h:12,phase:index*1.7};});
  const TOP_PLATFORM=mainIslands[mainIslands.length-1];
  const CARD_ISLAND_TIERS=Array.from({length:24},(_,i)=>i+1);
  const letters=letterData.map(item=>{const tier=CARD_ISLAND_TIERS[item.tier-1],platform=mainIslands[tier-1];return {...item,tier,platformTier:tier,x:platform.x+platform.w/2,y:platform.y-52};});
  const secretNotes=[
    {id:"note-1",x:secretOne.x+62,y:secretOne.y-32},
    {id:"note-2",x:secretTwo.x+62,y:secretTwo.y-32},
    {id:"note-3",x:mainIslands[9].x+mainIslands[9].w/2,y:mainIslands[9].y-42}
  ];
  const enemyPlacements=[[2,"glutek"],[6,"smok"],[10,"smok"],[14,"smok"],[18,"smok"],[20,"smok"],[22,"smok"],[24,"smok"],[4,"nietoperz"],[12,"nietoperz"],[8,"pszczola"],[16,"pszczola"]];
  const enemies=enemyPlacements.map(([tier,type],index)=>{const platform=mainIslands[tier-1],x=platform.x+platform.w/2;return {id:index,type,tier,x,y:platform.y-25,minX:platform.x+55,maxX:platform.x+platform.w-55,homeX:x,homeY:platform.y-25,direction:index%2?-1:1,hits:0,stunned:0,lunge:0,defeated:false};});
  const ui={modeSelect:document.getElementById("mode-select"),mission:document.getElementById("mission"),collected:document.getElementById("collected"),talk:document.getElementById("talk-button"),catDialog:document.getElementById("cat-dialog"),catText:document.getElementById("cat-text"),catClose:document.getElementById("cat-close"),intro:document.getElementById("intro"),introStart:document.getElementById("intro-start"),quiz:document.getElementById("quiz"),prompt:document.getElementById("quiz-prompt"),answers:document.getElementById("answers"),feedback:document.getElementById("feedback"),speak:document.getElementById("speak"),finish:document.getElementById("finish"),score:document.getElementById("score"),locked:document.getElementById("locked")};
  const state={mode:"menu",gameMode:"adventure",milestone:null,player:{x:70,y:GROUND-48,vx:0,vy:0,w:42,h:48,onGround:true,face:1,jumpsRemaining:2},camera:0,cameraY:0,held:{left:false,right:false,jump:false},jumpQueued:false,dropQueued:false,fireQueued:false,fireCooldown:0,fireballs:[],sparkles:[],enemyCooldown:0,enemyGrace:0,enemies:enemies.map(e=>({...e})),letters:new Set(),secretNotes:new Set(),milestones:new Set(),catReward:false,catDialogOpen:false,quizIndex:0,completed:0,active:null,locked:false,frame:0,last:0,checkpointX:70,checkpointY:GROUND-48,checkpointTier:0,muted:false};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function load(){try{const p=JSON.parse(localStorage.getItem(KEY)||"{}");(p.letters||[]).forEach(v=>letters.some(l=>l.id===v)&&state.letters.add(v));(p.milestones||[]).forEach(v=>state.milestones.add(Number(v)));state.completed=clamp(Number(p.completed)||0,0,24);state.quizIndex=state.completed;state.checkpointTier=clamp(Number(p.checkpointTier)||0,0,24);const savedPlatform=state.checkpointTier?mainIslands[state.checkpointTier-1]:null;state.checkpointX=savedPlatform?clamp(savedPlatform.x+savedPlatform.w/2-21,savedPlatform.x+16,savedPlatform.x+savedPlatform.w-58):70;state.checkpointY=Number.isFinite(Number(p.checkpointY))?Number(p.checkpointY):GROUND-48;if(state.completed){state.player.x=state.checkpointX;state.player.y=state.checkpointY;state.cameraY=clamp(H*.42-(state.player.y+24),0,2600);} }catch(_){}updateCounters();}
  function save(done=false){try{localStorage.setItem(KEY,JSON.stringify({letters:[...state.letters],milestones:[...state.milestones],completed:state.completed,checkpointX:state.checkpointX,checkpointY:state.checkpointY,checkpointTier:state.checkpointTier,finished:done}));}catch(_){}}
  function updateCounters(){ui.collected.textContent=state.letters.size;}
  function speak(text){if(state.muted||!("speechSynthesis"in window)||!text)return;const s=window.speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="pl-PL";u.rate=.8;u.pitch=1.02;const v=s.getVoices().find(x=>/^pl-PL$/i.test(x.lang))||s.getVoices().find(x=>/^pl(-|$)/i.test(x.lang));if(v)u.voice=v;s.speak(u);}
  function tone(freq){if(state.muted)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!window.gameAudio)window.gameAudio=new A();const o=window.gameAudio.createOscillator(),g=window.gameAudio.createGain();o.frequency.value=freq;o.connect(g);g.connect(window.gameAudio.destination);g.gain.setValueAtTime(.07,window.gameAudio.currentTime);g.gain.exponentialRampToValueAtTime(.001,window.gameAudio.currentTime+.16);o.start();o.stop(window.gameAudio.currentTime+.16);}catch(_){}}
  function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function currentZone(){const worldY=H*.42-state.cameraY;const tier=clamp(Math.round((700-worldY)/105)+1,1,24);return zoneForTier(tier);}
  function background(){const zone=zones[currentZone()];const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,zone.sky[0]);g.addColorStop(.55,zone.sky[1]);g.addColorStop(1,zone.sky[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=.72;for(let i=0;i<7;i++){const x=35+i*112+(i%2)*18,y=((i*137+state.cameraY*.22)%(H+180))-80;ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.arc(x+25,y-8,30,0,Math.PI*2);ctx.arc(x+52,y,22,0,Math.PI*2);ctx.fill();}ctx.restore();for(let i=0;i<8;i++){const x=i*105-25,y=H-90+Math.sin(i*2)*8;ctx.fillStyle=i%2?"#438e68":"#559d70";ctx.beginPath();ctx.arc(x,y,70,Math.PI,0);ctx.fill();}ctx.fillStyle="#fff8d8";ctx.font="900 18px system-ui";ctx.fillText(zones[currentZone()].name.toUpperCase(),18,34);}
  function drawPlatforms(){for(const p of platforms){const y=p.y+state.cameraY;if(y>H+50||y<-50)continue;const zone=zoneForTier(p.tier);rounded(p.x,y,p.w,p.h,14,p.h>20?"#8b6848":"#8a603e");rounded(p.x,y,p.w,11,8,p.tier===0?"#54a85e":zones[zone].platform);if(p.tier>0){ctx.fillStyle=zone===0?"#b9e57c":zone===1?"#c9f3e8":zone===2?"#e9e5ff":"#ffe0ae";for(let k=12;k<p.w-12;k+=34)ctx.fillRect(p.x+k,y+4,15,4);}}}
  function drawHazards(){for(const h of hazards){const y=h.y+state.cameraY;if(y<-35||y>H+35)continue;const pulse=Math.sin(state.frame*.08+h.phase)*2;ctx.save();ctx.translate(h.x+h.w/2,y+pulse);if(h.type==="thorns"){ctx.fillStyle="#5a7048";ctx.beginPath();ctx.moveTo(-22,8);ctx.lineTo(-13,-10);ctx.lineTo(-5,8);ctx.lineTo(3,-13);ctx.lineTo(11,8);ctx.lineTo(19,-8);ctx.lineTo(23,8);ctx.closePath();ctx.fill();ctx.strokeStyle="#d9e89b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-22,8);ctx.lineTo(23,8);ctx.stroke();}else if(h.type==="geyser"){ctx.strokeStyle="#f2a45e";ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-12,8);ctx.quadraticCurveTo(-20,-8,-8,-19);ctx.moveTo(8,8);ctx.quadraticCurveTo(20,-8,8,-19);ctx.stroke();ctx.fillStyle="#ffe3a2";ctx.beginPath();ctx.arc(-9,-17,4,0,Math.PI*2);ctx.arc(10,-17,4,0,Math.PI*2);ctx.fill();}else if(h.type==="wind"){ctx.strokeStyle="#eafcff";ctx.lineWidth=4;ctx.lineCap="round";for(let n=0;n<3;n++){ctx.beginPath();ctx.arc(-4+n*3,-4+n*5,9+n*3,Math.PI*.15,Math.PI*1.55);ctx.stroke();}}else{ctx.fillStyle="#83d8e6";ctx.strokeStyle="#e6fcff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(17,-2);ctx.lineTo(0,8);ctx.lineTo(-17,-2);ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();}}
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
  function drawCollectibles(){for(const l of letters){if(state.letters.has(l.id))continue;const y=l.y+state.cameraY;if(y<-45||y>H+45)continue;const word=(quizzes.find(q=>q.id===l.id)?.answer||"SŁOWO").toUpperCase();const pulse=1+Math.sin(state.frame*.08)*.06;ctx.save();ctx.translate(l.x,y);ctx.scale(pulse,pulse);ctx.shadowColor="#fff4a8";ctx.shadowBlur=18;rounded(-32,-27,64,54,14,"#fff0a8");ctx.shadowBlur=0;ctx.strokeStyle="#d6a83c";ctx.lineWidth=3;ctx.strokeRect(-32,-27,64,54);ctx.fillStyle="#74501e";ctx.font=`900 ${word.length>5?12:word.length>4?14:17}px system-ui`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(word,0,1);ctx.restore();}}
  function drawGate(){const x=TOP_PLATFORM.x+TOP_PLATFORM.w-82,y=TOP_PLATFORM.y+state.cameraY;rounded(x,y-86,70,86,14,"#d9a64e");rounded(x+11,y-76,48,76,10,"#5c9272");ctx.fillStyle="#fff3a4";ctx.beginPath();ctx.arc(x+35,y-42,12,0,Math.PI*2);ctx.fill();}
  function drawEnemies() {
    if (state.gameMode !== "adventure") return;
    for (const enemy of state.enemies) {
      if (enemy.defeated) continue;
      const x = enemy.x;
      if (x < -65 || x > W + 65) continue;
      const bob = Math.sin(state.frame * (enemy.type === "glutek" ? 0.16 : 0.12) + enemy.id) * (enemy.type === "glutek" ? 3 : 2);
      ctx.save(); ctx.translate(x, enemy.y + state.cameraY + bob);
      if (enemy.direction < 0) ctx.scale(-1, 1);
      ctx.globalAlpha = enemy.stunned > 0 ? 0.55 : 1;
      if (enemy.type === "glutek") {
        // Friendly forest slime: soft rounded body, leaf-like crest and expressive eyes.
        const squash = enemy.stunned > 0 ? 0.78 : 1 + Math.sin(state.frame * 0.18) * 0.05;
        ctx.scale(1, squash);
        ctx.fillStyle = enemy.hits > 0 ? "#a7d86b" : "#62bd69";
        ctx.beginPath(); ctx.moveTo(-25, 12); ctx.quadraticCurveTo(-31, -5, -17, -19);
        ctx.quadraticCurveTo(-7, -31, 2, -19); ctx.quadraticCurveTo(20, -27, 25, -7);
        ctx.quadraticCurveTo(31, 12, 16, 17); ctx.quadraticCurveTo(-7, 23, -25, 12); ctx.fill();
        ctx.fillStyle = "#3e9857"; ctx.beginPath(); ctx.ellipse(-4, -20, 7, 5, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#eaf7d7"; ctx.beginPath(); ctx.ellipse(-8, -3, 5, 7, 0, 0, Math.PI * 2); ctx.ellipse(8, -3, 5, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#294b36"; ctx.beginPath(); ctx.arc(-7, -2, 2, 0, Math.PI * 2); ctx.arc(9, -2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#326e43"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(1, 5, 5, 0.15, Math.PI - 0.15); ctx.stroke();
        if (enemy.hits > 0) { ctx.fillStyle = "#fff4b8"; ctx.beginPath(); ctx.arc(-20, -18, 3, 0, Math.PI * 2); ctx.arc(21, -16, 2, 0, Math.PI * 2); ctx.fill(); }
      } else if (enemy.type === "smok") {
        ctx.fillStyle = "#d94c4c"; ctx.beginPath(); ctx.ellipse(0, 0, 24, 19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f4a1a1"; ctx.beginPath(); ctx.ellipse(5, 8, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#b93445"; ctx.beginPath();
        ctx.moveTo(-8,-12);ctx.lineTo(-18,-29);ctx.lineTo(-1,-20);
        ctx.moveTo(8,-13);ctx.lineTo(17,-28);ctx.lineTo(19,-10);ctx.fill();
        ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(10,-5,5,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#382d35";ctx.beginPath();ctx.arc(12,-5,2,0,Math.PI*2);ctx.fill();
      } else if (enemy.type === "nietoperz") {
        const flap = Math.sin(state.frame * 0.32 + enemy.id) * 8;
        ctx.fillStyle = "#7066a8";
        ctx.beginPath(); ctx.moveTo(-5,-2); ctx.quadraticCurveTo(-31,-25-flap,-30,8); ctx.quadraticCurveTo(-16,3,-5,8); ctx.fill();
        ctx.beginPath(); ctx.moveTo(5,-2); ctx.quadraticCurveTo(31,-25-flap,30,8); ctx.quadraticCurveTo(16,3,5,8); ctx.fill();
        ctx.fillStyle = "#8c80c7"; ctx.beginPath(); ctx.ellipse(0,2,15,17,0,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-5,-2,4,0,Math.PI*2); ctx.arc(5,-2,4,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = "#342d50"; ctx.beginPath(); ctx.arc(-4,-1,1.8,0,Math.PI*2); ctx.arc(6,-1,1.8,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = "#f5b5c8"; ctx.beginPath(); ctx.moveTo(-8,-10); ctx.lineTo(-12,-24); ctx.lineTo(-1,-13); ctx.moveTo(8,-10); ctx.lineTo(12,-24); ctx.lineTo(1,-13); ctx.fill();
      } else {
        const buzz = Math.sin(state.frame * 0.4 + enemy.id) * 3;
        ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.ellipse(-11,-13+buzz,8,12,-0.5,0,Math.PI*2); ctx.ellipse(11,-13-buzz,8,12,0.5,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = "#f2c447"; ctx.beginPath(); ctx.ellipse(0,2,18,16,0,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = "#503e27"; ctx.fillRect(-10,-8,5,20); ctx.fillRect(2,-11,5,23);
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-6,-2,4,0,Math.PI*2); ctx.arc(7,-2,4,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = "#352c24"; ctx.beginPath(); ctx.arc(-5,-1,1.7,0,Math.PI*2); ctx.arc(8,-1,1.7,0,Math.PI*2); ctx.fill();
      }
      if(enemy.stunned>0){ctx.fillStyle="#fff3a6";ctx.font="bold 17px system-ui";ctx.textAlign="center";ctx.fillText("✦",0,-31);}
      ctx.restore();
    }
  }

  function createGuardianExplosion(enemy){const colors=["#ff674d","#ff9b4a","#ffd45c","#fff2b0"];for(let i=0;i<30;i++){const angle=Math.PI*2*i/30+Math.random()*.2,speed=1.2+Math.random()*3.1;state.sparkles.push({x:enemy.x+Math.cos(angle)*8,y:enemy.y+Math.sin(angle)*7,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-.65,life:28+Math.random()*22,maxLife:50,size:2.5+Math.random()*3.5,color:colors[i%colors.length]});}}
  function drawEnemyEffects(){for(const particle of state.sparkles){const alpha=Math.max(0,particle.life/particle.maxLife);ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=particle.color;ctx.shadowColor="#ff9b4a";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(particle.x,particle.y+state.cameraY,particle.size*(.45+alpha*.55),0,Math.PI*2);ctx.fill();ctx.restore();}}
  function drawFireballs(){for(const s of state.fireballs){const y=s.y+state.cameraY;ctx.save();ctx.shadowColor="#ffdc69";ctx.shadowBlur=15;ctx.fillStyle="#fff4b0";ctx.beginPath();ctx.arc(s.x,y,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#ff8f69";ctx.beginPath();ctx.arc(s.x-3,y-2,4,0,Math.PI*2);ctx.fill();ctx.restore();}}
  function drawAmbientButterflies(){if(!butterflySprite.complete||!butterflySprite.naturalWidth)return;const butterflies=[{offset:35,speed:.38,y:105,sway:12,size:27,phase:0},{offset:295,speed:-.29,y:205,sway:10,size:21,phase:9},{offset:570,speed:.23,y:300,sway:15,size:18,phase:17}];for(const b of butterflies){const x=((b.offset+state.frame*b.speed)%(W+64)+W+64)%(W+64)-32,frame=Math.floor((state.frame+b.phase)/7)%4,y=b.y+Math.sin((state.frame+b.phase)*.035)*b.sway;ctx.save();ctx.globalAlpha=.82;if(b.speed<0){ctx.translate(x+b.size,y);ctx.scale(-1,1);ctx.drawImage(butterflySprite,frame*32,0,32,32,0,0,b.size,b.size);}else ctx.drawImage(butterflySprite,frame*32,0,32,32,x,y,b.size,b.size);ctx.restore();}}
  function render(){background();drawAmbientButterflies();drawPlatforms();drawHazards();drawSecretNotes();drawCollectibles();drawEnemies();drawEnemyEffects();drawCat();drawFireballs();drawGate();drawLeo();}
  function collect(){const p=state.player;for(const n of secretNotes){if(state.secretNotes.has(n.id))continue;if(Math.abs(p.x+p.w/2-n.x)<34&&Math.abs(p.y+p.h/2-n.y)<38){state.secretNotes.add(n.id);tone(760);ui.mission.textContent="Sekretna nutka znaleziona: "+state.secretNotes.size+"/3";if(state.secretNotes.size===3)ui.mission.textContent="Masz trzy nutki! Wróć do Kropki po niespodziankę.";}}for(const l of letters){if(state.letters.has(l.id))continue;if(Math.abs(p.x+p.w/2-l.x)<44&&Math.abs(p.y+p.h/2-l.y)<48){state.letters.add(l.id);updateCounters();tone(650);const platform=platforms.find(pl=>pl.tier===l.platformTier);if(platform){state.checkpointTier=platform.tier;state.checkpointX=clamp(p.x,platform.x+16,platform.x+platform.w-p.w-16);state.checkpointY=platform.y-p.h;}save();ui.mission.textContent="Znalazłeś słowo "+(quizzes.find(q=>q.id===l.id)?.answer||"")+". Posłuchaj i wybierz obrazek.";}}}
  function iconSvg(key){const shapes={house:'<path d="M5 31L32 8l27 23v25H38V39H26v17H5z" fill="#d8a45f" stroke="#8b6239" stroke-width="3"/><path d="M2 32L32 5l30 27" fill="none" stroke="#b75d4b" stroke-width="5" stroke-linecap="round"/>',cat:'<circle cx="32" cy="35" r="20" fill="#e6c6a2"/><path d="M14 23L12 6l16 10M50 23L52 6 36 16" fill="#e6c6a2" stroke="#9c7658" stroke-width="3"/><circle cx="25" cy="33" r="2.5" fill="#334b43"/><circle cx="39" cy="33" r="2.5" fill="#334b43"/><path d="M28 42l4 3 4-3" fill="none" stroke="#b56d70" stroke-width="2"/>',dog:'<ellipse cx="32" cy="37" rx="20" ry="17" fill="#c99562"/><path d="M16 27Q4 10 8 37Q12 48 22 42M48 27Q60 10 56 37Q52 48 42 42" fill="#9b6747"/><circle cx="25" cy="34" r="2.5" fill="#334b43"/><circle cx="39" cy="34" r="2.5" fill="#334b43"/><ellipse cx="32" cy="42" rx="5" ry="4" fill="#44352e"/>',forest:'<path d="M16 55V35M48 55V35" stroke="#8b6239" stroke-width="6"/><path d="M4 37L20 9l16 28zM28 37L45 5l17 32z" fill="#5eaa67" stroke="#39794b" stroke-width="2"/>',juice:'<path d="M17 10h30l-4 46H21z" fill="#f3bd55" stroke="#a97831" stroke-width="3"/><path d="M31 10l5-8h8" stroke="#e9f4f4" stroke-width="4" stroke-linecap="round"/><path d="M23 32h19" stroke="#fff0b0" stroke-width="4"/>',nose:'<path d="M32 9Q18 32 19 42Q20 57 32 57Q44 57 45 42Q46 32 32 9Z" fill="#e89c91" stroke="#b96b68" stroke-width="3"/>',hen:'<ellipse cx="32" cy="37" rx="21" ry="16" fill="#f3e4c2"/><circle cx="47" cy="22" r="11" fill="#f3e4c2"/><path d="M42 11q5-10 9 0q5-9 8 1" fill="#d96d62"/><path d="M56 22l8 4-8 4" fill="#e5a84e"/><circle cx="49" cy="20" r="2" fill="#334b43"/>',map:'<path d="M7 17l16-7 18 7 16-7v39l-16 7-18-7-16 7z" fill="#e5d39a" stroke="#947b50" stroke-width="3"/><path d="M23 10v39M41 17v39" stroke="#b28b55" stroke-width="3"/><path d="M28 35l7-9 6 7" fill="none" stroke="#5d9c70" stroke-width="3"/>',balloon:'<path d="M32 6Q10 6 13 29Q15 45 32 49Q49 45 51 29Q54 6 32 6Z" fill="#ed7c88" stroke="#a94d64" stroke-width="3"/><path d="M32 49l-5 8h10z" fill="#e2b45a"/>',boots:'<path d="M17 9h15v25q0 7 11 8l9 5v8H12v-8l5-8z" fill="#8a6547" stroke="#60452f" stroke-width="3"/><path d="M38 43h14v10H38z" fill="#d9b17c"/>',mother:'<circle cx="32" cy="20" r="13" fill="#efc49a"/><path d="M18 18Q18 3 33 5Q48 5 47 21L42 15Q29 19 18 18" fill="#79533d"/><path d="M13 57Q14 34 32 34Q50 34 51 57" fill="#df8da4"/>',lamp:'<path d="M18 29L25 8h14l7 21z" fill="#f3cf63" stroke="#a9853d" stroke-width="3"/><path d="M32 29v23M20 55h24" stroke="#80634b" stroke-width="4" stroke-linecap="round"/>',screen:'<rect x="8" y="12" width="48" height="34" rx="5" fill="#6ba6d8"/><rect x="13" y="17" width="38" height="24" rx="2" fill="#d8f4ff"/><path d="M25 49h14M32 46v3" stroke="#526b79" stroke-width="4" stroke-linecap="round"/>',radio:'<rect x="9" y="17" width="46" height="34" rx="7" fill="#d49a54"/><path d="M15 14l34-8" stroke="#526b79" stroke-width="3"/><circle cx="23" cy="33" r="10" fill="#f7e5b7"/><circle cx="23" cy="33" r="4" fill="#8a6544"/><circle cx="45" cy="28" r="3" fill="#f7e5b7"/><circle cx="45" cy="40" r="3" fill="#f7e5b7"/>',needle:'<path d="M14 48L47 15" stroke="#a9b8c5" stroke-width="7" stroke-linecap="round"/><path d="M43 11l8 8" stroke="#64788c" stroke-width="5" stroke-linecap="round"/><circle cx="52" cy="10" r="5" fill="none" stroke="#64788c" stroke-width="3"/>',scissors:'<circle cx="18" cy="43" r="9" fill="none" stroke="#d56d63" stroke-width="5"/><circle cx="18" cy="19" r="9" fill="none" stroke="#d56d63" stroke-width="5"/><path d="M25 24l31 25M25 38L56 13" stroke="#8495a0" stroke-width="5" stroke-linecap="round"/>',hive:'<path d="M32 7L52 18v27L32 57 12 45V18z" fill="#e7b64f" stroke="#a97831" stroke-width="3"/><path d="M15 25h34M14 35h36M20 46h24" stroke="#fff0b0" stroke-width="4"/><path d="M26 35q6-8 12 0" fill="none" stroke="#7d5429" stroke-width="3"/>',tree:'<path d="M32 55V31" stroke="#8a633e" stroke-width="7"/><circle cx="32" cy="22" r="17" fill="#70b76a"/><circle cx="19" cy="30" r="12" fill="#84c979"/><circle cx="45" cy="30" r="12" fill="#5fa85e"/>',fish:'<path d="M8 32q22-25 43 0Q30 57 8 32z" fill="#66b6d5"/><path d="M48 32l13-12v24z" fill="#f1a95e"/><circle cx="22" cy="28" r="3" fill="#183d4b"/>',frog:'<ellipse cx="32" cy="39" rx="22" ry="15" fill="#72bd72"/><circle cx="20" cy="22" r="9" fill="#72bd72"/><circle cx="44" cy="22" r="9" fill="#72bd72"/><circle cx="20" cy="22" r="3" fill="#fff"/><circle cx="44" cy="22" r="3" fill="#fff"/><path d="M22 42q10 8 20 0" fill="none" stroke="#245f43" stroke-width="3"/>',
    eye:'<path d="M5 32Q32 5 59 32Q32 59 5 32Z" fill="#d9a85d" stroke="#8c643b" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="#6ba6d8"/><circle cx="32" cy="32" r="5" fill="#263d4a"/>',wasp:'<ellipse cx="32" cy="34" rx="17" ry="13" fill="#f2c64f"/><path d="M23 23v22M34 21v25" stroke="#5b4931" stroke-width="5"/><path d="M20 20Q8 4 25 13Q34 17 32 25M42 20Q56 4 41 13Q32 17 32 25" fill="#eaf7ff" stroke="#8ba9b4" stroke-width="2"/><path d="M48 34l11 5-11 5" fill="#d98b4d"/>',car:'<path d="M9 38l5-16h32l8 16v12H9z" fill="#67b6d5" stroke="#477c91" stroke-width="3"/><path d="M20 23h22l6 12H16z" fill="#d9f3fa"/><circle cx="20" cy="49" r="6" fill="#384b55"/><circle cx="45" cy="49" r="6" fill="#384b55"/>',pineapple:'<path d="M32 17L20 5l12 8L44 5 38 19" fill="#65ad65"/><path d="M32 13Q8 23 17 48Q32 64 47 48Q56 23 32 13Z" fill="#e6b64e" stroke="#a97934" stroke-width="3"/><path d="M20 26l24 20M18 38l21 17M44 25L20 48M47 38L29 56" stroke="#fff0a5" stroke-width="2"/>',apple:'<path d="M32 20Q15 9 10 29Q7 50 25 56Q32 59 35 55Q54 59 55 34Q56 16 37 21Q34 13 40 8" fill="#df6c58" stroke="#a84f44" stroke-width="3"/><path d="M33 20Q38 7 49 10Q47 20 33 20" fill="#70ad65"/>',elf:'<path d="M12 19L3 10l15 2M52 19l9-9-15 2" fill="#f3c58a" stroke="#8a613e" stroke-width="2"/><ellipse cx="32" cy="36" rx="19" ry="21" fill="#e7c99c"/><path d="M15 30q17-19 34 0" fill="#d9784d"/><circle cx="25" cy="35" r="2.5" fill="#29463b"/><circle cx="39" cy="35" r="2.5" fill="#29463b"/><path d="M27 44q5 4 10 0" fill="none" stroke="#8a5541" stroke-width="2"/>',
    spark:'<path d="M32 4l6 19 18-9-10 18 14 8-21 1-7 19-7-19-21-1 14-8L8 14l18 9z" fill="#ffd65d" stroke="#e99c35" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="#fff8c8"/>',
    ear:'<path d="M18 45Q8 31 16 15Q24 1 42 10Q58 20 48 39Q44 47 39 53Q32 61 24 54Q19 50 18 45z" fill="#e9a98e" stroke="#b86d60" stroke-width="3"/><path d="M27 43Q20 29 30 20Q39 14 45 23Q48 29 41 36Q35 41 35 47" fill="none" stroke="#9e5e58" stroke-width="4" stroke-linecap="round"/>',
    soap:'<rect x="10" y="18" width="44" height="34" rx="11" fill="#9ad7d0" stroke="#4b9d98" stroke-width="3"/><path d="M17 25q15-9 30 0" fill="none" stroke="#e9fffb" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="39" r="3" fill="#e9fffb"/><circle cx="42" cy="42" r="4" fill="#e9fffb"/>'};return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +(shapes[key]||"")+'</svg>';}
  function showChoices(items,onChoose){ui.answers.replaceChildren();for(const item of items){const b=document.createElement("button");b.className="answer";b.type="button";if(item[2]){const art=document.createElement("span");art.className="answer-art";art.innerHTML=iconSvg(item[0]);b.append(art);}const label=document.createElement("span");label.textContent=item[1];b.append(label);b.addEventListener("click",()=>onChoose(item[1],b));ui.answers.append(b);}}
  function showSyllables(){const q=state.active;ui.prompt.textContent="Ułóż słowo: "+q.answer.toUpperCase();ui.feedback.textContent="Wybierz pierwszy, a potem drugi kawałek słowa.";const options=q.syllableChoices.map(s=>[s,s,false]);showChoices(options,(value,button)=>answer(value,button));}
  function openQuiz(){const q=quizzes[state.quizIndex];if(!q||state.mode!=="playing")return;state.mode="quiz";state.active={...q,step:0,syllableIndex:0};state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;ui.prompt.textContent="Posłuchaj i wybierz właściwe słowo.";ui.feedback.textContent="";ui.quiz.hidden=false;const optionCount=state.quizIndex<8?2:state.quizIndex<16?3:4;const options=q.choices.map(([key,label])=>[key,label,true]);const used=new Set(options.map(item=>item[1]));const pool=quizzes.flatMap(item=>item.choices).filter(([key,label])=>!used.has(label));const offset=(state.quizIndex*3)%Math.max(1,pool.length);const rotated=pool.slice(offset).concat(pool.slice(0,offset));for(const [key,label] of rotated){if(options.length>=optionCount)break;if(used.has(label))continue;used.add(label);options.push([key,label,true]);}showChoices(options,(value,button)=>answer(value,button));speak(q.say);}
  function startMilestone(){const start=state.quizIndex-6;const indices=[start+1,start+3,start+5].map(i=>Math.min(23,i));state.milestone={indices,step:0};state.mode="milestone";ui.quiz.hidden=false;askMilestone();}
  function askMilestone(){const m=state.milestone,q=quizzes[m.indices[m.step]];ui.prompt.textContent="Próba strefy: znajdź obrazek do słowa „"+q.answer+"”.";ui.feedback.textContent="Wybierz właściwy obrazek, aby przejść dalej.";const pool=quizzes.filter(item=>item.answer!==q.answer).map(item=>item.choices.find(choice=>choice[1]===item.answer)||item.choices[0]).filter(Boolean);const distractors=pool.filter(item=>item[1]!==q.answer);const offset=(m.step*5)%Math.max(1,distractors.length);const rotated=distractors.slice(offset).concat(distractors.slice(0,offset));const correct=q.choices.find(choice=>choice[1]===q.answer)||q.choices[0];const opts=[[correct[0],q.answer,true],...rotated.slice(0,2).map(choice=>[choice[0],choice[1],true])];showChoices(opts,(value,button)=>answer(value,button));speak(q.say);}
  function answer(value,button){if(state.mode==="milestone"){const m=state.milestone,q=quizzes[m.indices[m.step]];if(value!==q.answer){button.classList.add("wrong");ui.feedback.textContent="Spróbuj jeszcze raz!";tone(180);return;}button.classList.add("correct");tone(900);m.step++;if(m.step<3){setTimeout(()=>{if(state.mode==="milestone")askMilestone();},350);}else{ui.prompt.textContent="Świetnie! Próba strefy zaliczona.";ui.feedback.textContent="Leo może ruszać dalej!";ui.answers.replaceChildren();const next=document.createElement("button");next.className="answer milestone-continue";next.type="button";next.textContent="Kontynuuj wyprawę ➜";next.addEventListener("click",()=>{state.milestones.add(state.completed);save();state.milestone=null;state.mode="playing";ui.quiz.hidden=true;ui.mission.textContent="Strefa ukończona! Wyruszaj do kolejnej krainy.";});ui.answers.append(next);}return;}if(state.mode!=="quiz"||state.locked)return;const q=state.active;if(q.step===0){if(value!==q.answer){button.classList.add("wrong");ui.feedback.textContent="Spróbuj jeszcze raz!";tone(180);return;}q.step=1;button.classList.add("correct");tone(820);showSyllables();speak("Ułóż słowo "+q.answer);return;}if(value!==q.syllables[q.syllableIndex]){button.classList.add("wrong");ui.feedback.textContent="Ten kawałek pasuje gdzie indziej. Spróbuj ponownie.";tone(180);return;}button.classList.add("correct");button.disabled=true;q.syllableIndex++;tone(900);if(q.syllableIndex<q.syllables.length){ui.feedback.textContent="Świetnie! Teraz wybierz następny kawałek.";return;}state.locked=true;ui.answers.querySelectorAll("button").forEach(b=>b.disabled=true);ui.feedback.textContent="Brawo! Słowo ułożone!";tone(1040);state.completed++;setTimeout(()=>{if(state.mode!=="quiz")return;state.quizIndex++;save();state.active=null;state.locked=false;ui.quiz.hidden=true;if(state.quizIndex>=24){state.mode="playing";ui.mission.textContent="Wspaniale! Wszystkie słowa gotowe. Wskocz na najwyższą wyspę i dotknij bramy!";return;}if(state.completed%6===0){ui.mission.textContent="Próba strefy! Sprawdź trzy poznane słowa.";startMilestone();return;}state.mode="playing";ui.mission.textContent="Skacz na następną wyspę i znajdź kolejne słowo!";},750);}
  function finish(){if(state.mode==="finished")return;state.mode="finished";state.held.left=state.held.right=state.held.jump=false;ui.finish.hidden=false;ui.score.textContent="Karty: "+state.letters.size+"/24 · Słowa ułożone: "+state.completed+"/24";try{const p=JSON.parse(localStorage.getItem(GLOBAL_KEY)||"{}");p.level1Completed=true;p.level2Completed=true;p.unlockedLevel=3;localStorage.setItem(GLOBAL_KEY,JSON.stringify(p));}catch(_){}save(true);}
  function updateCatPrompt(){if(!ui.talk)return;const p=state.player,near=Math.abs(p.x+p.w/2-145)<105&&Math.abs(p.y+p.h/2-(GROUND-42))<90;ui.talk.hidden=!near||state.mode!=="playing"||state.catReward;}
  function openCatDialog(){if(state.mode!=="playing")return;state.mode="cat";state.catDialogOpen=true;state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;ui.catDialog.hidden=false;if(state.secretNotes.size>=3){ui.catText.textContent="Dziękuję, Leo! Odnalazłeś wszystkie trzy nutki. Teraz Dolina Samogłosek znów rozbrzmiewa muzyką!";ui.catClose.textContent="Odbierz niespodziankę";}else{ui.catText.textContent="Miałam trzy magiczne nutki, ale wiatr rozrzucił je po sekretnych wysepkach. Znajdź je wszystkie: "+state.secretNotes.size+"/3. Wróć do mnie, gdy je zbierzesz!";ui.catClose.textContent="Wracam na wyspy";}speak(ui.catText.textContent);}
  function closeCatDialog(){ui.catDialog.hidden=true;state.catDialogOpen=false;state.mode="playing";if(state.secretNotes.size>=3&&!state.catReward){state.catReward=true;ui.mission.textContent="Misja Kropki ukończona! Dziękujemy za pomoc.";tone(1050);}updateCatPrompt();}
  if(ui.talk)ui.talk.addEventListener("click",openCatDialog);if(ui.catClose)ui.catClose.addEventListener("click",closeCatDialog);
  function fireRainbowShot(){if(state.gameMode!=="adventure"||state.fireCooldown>0||state.mode!=="playing")return;const p=state.player;state.fireballs.push({x:p.x+(p.face>0?p.w+4:-4),y:p.y+p.h/2,vx:p.face*8.5,life:80});state.fireCooldown=22;tone(520);}
  function setbackThreeIslands(hitTier){const targetTier=Math.max(0,hitTier-3);const platform=targetTier===0?platforms[0]:platforms.find(pl=>pl.tier===targetTier);const x=targetTier===0?70:clamp(platform.x+platform.w/2-21,platform.x+16,platform.x+platform.w-58);const y=targetTier===0?GROUND-48:platform.y-48;state.checkpointTier=targetTier;state.checkpointX=x;state.checkpointY=y;state.player={x,y,vx:0,vy:0,w:42,h:48,onGround:true,face:1,jumpsRemaining:2};state.enemyCooldown=75;state.enemyGrace=180;state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;state.cameraY=clamp(H*.42-(y+24),0,2600);ui.mission.textContent="Strażnik! Leo cofnął się o trzy wyspy. Spróbuj ponownie.";}
  function updateEnemies(delta) {
    if (state.gameMode !== "adventure") return false;
    const player = state.player;
    for (const enemy of state.enemies) {
      if (enemy.defeated) continue;
      if (enemy.stunned > 0) { enemy.stunned = Math.max(0, enemy.stunned - delta); continue; }
      const dx = player.x + player.w / 2 - enemy.x;
      const dy = player.y + player.h / 2 - enemy.y;
      // Every ground guardian, including Glutek, now notices Leo and approaches him.
      if (Math.abs(dy) < 105 && Math.abs(dx) < 205) {
        enemy.lunge = Math.min(1, enemy.lunge + 0.075 * delta);
        enemy.direction = dx < 0 ? -1 : 1;
        const speed = enemy.type === "glutek" ? 1.65 : 1.2;
        enemy.x += enemy.direction * (speed + enemy.lunge * 2.1) * delta * 0.6;
      } else {
        enemy.lunge = Math.max(0, enemy.lunge - 0.08 * delta);
        enemy.x += enemy.direction * (enemy.type === "glutek" ? 0.85 : 0.65) * delta * 0.6;
        if (enemy.x < enemy.minX || enemy.x > enemy.maxX) enemy.direction *= -1;
      }
      if (enemy.type === "nietoperz") {
        enemy.y = enemy.homeY + Math.sin(state.frame * 0.045 + enemy.id) * 18;
        if (Math.abs(dx) < 190 && Math.abs(dy) < 145) enemy.y += Math.sign(dy) * 0.55 * delta * 0.6;
      } else if (enemy.type === "pszczola") {
        enemy.y = enemy.homeY + Math.sin(state.frame * 0.084 + enemy.id) * 13;
      } else {
        enemy.y = enemy.homeY;
      }
      enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x));
      const touching = player.x + player.w > enemy.x - 19 && player.x < enemy.x + 19 &&
        player.y + player.h > enemy.y - 17 && player.y < enemy.y + 17;
      if (touching && state.enemyCooldown <= 0 && state.enemyGrace <= 0) {
        setbackThreeIslands(enemy.tier);
        return true;
      }
    }
    return false;
  }
  function update(delta){if(state.mode!=="playing")return;state.frame++;const p=state.player;for(const particle of state.sparkles){particle.x+=particle.vx*delta;particle.y+=particle.vy*delta;particle.vy+=.12*delta;particle.life-=delta;}state.sparkles=state.sparkles.filter(particle=>particle.life>0);state.fireCooldown=Math.max(0,state.fireCooldown-delta);if(state.fireQueued)fireRainbowShot();state.fireQueued=false;for(const shot of state.fireballs){const oldX=shot.x;shot.x+=shot.vx*delta;shot.life-=delta;for(const e of state.enemies){if(e.defeated)continue;const left=Math.min(oldX,shot.x),right=Math.max(oldX,shot.x);if(right>=e.x-39&&left<=e.x+39&&Math.abs(shot.y-e.y)<43){shot.life=0;e.hits++;if(e.hits>=2){e.defeated=true;createGuardianExplosion(e);tone(980);ui.mission.textContent="Świetnie! Strażnik rozpłynął się w kolorowych iskierkach.";}else{e.stunned=110;tone(650);ui.mission.textContent="Trafienie 1 z 2! Strażnik odpoczywa. Traf go jeszcze raz.";}break;}}}state.fireballs=state.fireballs.filter(s=>s.life>0&&s.x>-30&&s.x<WORLD+30);if(updateEnemies(delta))return;const target=(state.held.right?1:0)-(state.held.left?1:0);p.vx=target*3.1;if(target)p.face=target;p.x=clamp(p.x+p.vx*delta,0,WORLD-p.w);if(state.dropQueued&&p.onGround){p.y+=16;p.vy=2.2;p.onGround=false;p.jumpsRemaining=2;state.dropQueued=false;}const previousBottom=p.y+p.h;const fallingSlowly=p.vy>0&&state.held.jump;p.vy=Math.min(p.vy+(fallingSlowly?.18:.48)*delta,fallingSlowly?4.2:10);p.y+=p.vy*delta;p.onGround=false;let landing=null;for(const pl of platforms){if(p.x+p.w-5>pl.x&&p.x+5<pl.x+pl.w&&previousBottom<=pl.y+5&&p.y+p.h>=pl.y&&p.vy>=0&&(!landing||pl.y<landing.y))landing=pl;}if(landing){p.y=landing.y-p.h;p.vy=0;p.onGround=true;p.jumpsRemaining=2;}for(const h of hazards){if(Math.abs((p.y+p.h)-h.y)<20&&p.x+p.w>h.x&&p.x<h.x+h.w){setbackThreeIslands(h.tier);ui.mission.textContent="Ostrożnie! Kolce odsyłają Leo na bezpieczną wyspę.";return;}}if(state.jumpQueued&&p.jumpsRemaining>0){p.vy=-10.4;const jumpX=(state.held.right?1:0)-(state.held.left?1:0);if(jumpX){p.vx=jumpX*5;p.face=jumpX>0?1:-1;}p.onGround=false;p.jumpsRemaining--;}state.jumpQueued=false;if(p.y>GROUND+220){p.x=state.checkpointX;p.y=state.checkpointY;p.vx=0;p.vy=0;p.onGround=true;p.jumpsRemaining=2;}const cameraTarget=clamp(H*.42-(p.y+p.h/2),0,2600);state.cameraY+=(cameraTarget-state.cameraY)*Math.min(1,.14*delta);collect();if(state.quizIndex<24&&state.letters.has(quizzes[state.quizIndex].id))openQuiz();if(state.completed>=24&&p.onGround&&Math.abs((p.y+p.h)-TOP_PLATFORM.y)<4&&p.x+p.w>TOP_PLATFORM.x+TOP_PLATFORM.w-100)finish();updateCatPrompt();}
  function reset(){state.mode="playing";state.player={x:70,y:GROUND-48,vx:0,vy:0,w:42,h:48,onGround:true,face:1,jumpsRemaining:2};state.camera=0;state.cameraY=0;state.held.left=state.held.right=state.held.jump=false;state.jumpQueued=false;state.fireQueued=false;state.fireballs=[];state.sparkles=[];state.enemyCooldown=0;state.enemyGrace=0;state.enemies=enemies.map(e=>({...e}));state.letters.clear();state.secretNotes.clear();state.milestones.clear();state.catReward=false;state.catDialogOpen=false;ui.catDialog.hidden=true;ui.talk.hidden=true;state.quizIndex=0;state.completed=0;state.checkpointX=70;state.checkpointY=GROUND-48;state.checkpointTier=0;state.locked=false;ui.finish.hidden=true;ui.quiz.hidden=true;updateCounters();ui.mission.textContent="Pomóż Sowie Oli odnaleźć 24 słowa w Wieży Słów!";try{localStorage.removeItem(KEY)}catch(_){}}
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
    debug: () => ({ mode: state.mode, collectedLetters: [...state.letters], secretNotes: [...state.secretNotes], catReward: state.catReward, secretIslandCount: platforms.filter(p=>p.secret).length, quizIndex: state.quizIndex, completed: state.completed, cameraY: state.cameraY, player: {...state.player}, platformCount: platforms.length, mainIslandCount: mainIslands.length, zoneNames:zones.map(z=>z.name), hazardCount:hazards.length, hazardTypes:hazards.map(h=>h.type), milestoneEvery:6, mainPlatformGaps: mainIslands.slice(1).map((p,i)=>Math.abs(p.y-mainIslands[i].y)), topPlatformY: TOP_PLATFORM.y, gateBaseY: TOP_PLATFORM.y, gateX: TOP_PLATFORM.x+TOP_PLATFORM.w-82, cardCount: quizzes.length, enemyCount: state.enemies.length, enemyGrace: state.enemyGrace, enemyTypes: state.enemies.map(e=>e.type), checkpointTier: state.checkpointTier, controls: {joystick: !!joystickZone, jump: !!jumpZone, jumpButton: !!jumpButton, drop: !!dropButton, fire: !!rainbowButton}, jumpImpulse:-10.4, gravity:.48 }),
    talkToKropka: () => { if (state.mode !== "playing") return false; openCatDialog(); return state.mode === "cat"; },
    collectSecretNote: index => { if (!Number.isInteger(index)||index<0||index>=secretNotes.length) return false; state.secretNotes.add(secretNotes[index].id); return true; },
    closeCatDialog: () => { if(state.mode!=="cat") return false; closeCatDialog(); return true; },
    start: () => { if (state.mode !== "intro") return false; ui.intro.hidden = true; state.mode = "playing"; return true; },
    openQuiz: index => { if (!Number.isInteger(index) || index < 0 || index >= quizzes.length) return false; state.quizIndex = index; state.mode = "playing"; openQuiz(); return state.mode === "quiz"; },
    startMilestone: () => { state.quizIndex=6; state.completed=6; startMilestone(); return state.mode==="milestone"; },
    testTouchEnemy: index => { const e=state.enemies[index]; if(!e)return false; const platform=mainIslands.find(pl=>pl.tier===e.tier);state.mode="playing";state.checkpointTier=e.tier;state.checkpointX=platform.x+platform.w/2-21;state.checkpointY=platform.y-48;state.enemyCooldown=0;state.enemyGrace=0;state.player.x=e.x-21;state.player.y=e.y-24;updateEnemies(1);return {tier:state.checkpointTier,player:{...state.player},grace:state.enemyGrace}; },
    testJump: direction => { const previousMode=state.mode;state.mode="playing";state.player.onGround=true;state.player.jumpsRemaining=2;state.held.left=direction==="left";state.held.right=direction==="right";state.jumpQueued=true;update(1);state.mode=previousMode;return {vx:state.player.vx,face:state.player.face,jumpsRemaining:state.player.jumpsRemaining}; }
  };
  function loop(t){const d=state.last?Math.min((t-state.last)/16.667,2.5):1;state.last=t;update(d);render();requestAnimationFrame(loop);}
  let unlocked=false;try{const p=JSON.parse(localStorage.getItem(GLOBAL_KEY)||"{}");unlocked=!!p.level1Completed;}catch(_){}
  if(!unlocked){state.mode="locked";ui.locked.hidden=false;}
  else{
    load();
    state.mode="menu";
    ui.modeSelect.hidden=false;
    ui.intro.hidden=true;
    ui.modeSelect.querySelectorAll("[data-mode]").forEach(button=>button.addEventListener("click",()=>{
      state.gameMode=button.dataset.mode==="practice"?"practice":"adventure";
      ui.modeSelect.hidden=true;
      const fireButton=document.getElementById("rainbow-button");
      if(fireButton)fireButton.hidden=state.gameMode==="practice";
      state.mode="playing";
      ui.intro.hidden=true;
      if(state.gameMode==="adventure"){
        ui.mission.textContent="Przygoda: pomóż Sowie Oli odzyskać 24 słowa!";
        speak("Witaj w Wieży Słów! Wspinaj się przez cztery krainy i pomóż mi odnaleźć 24 słowa. Posłuchaj słowa, wybierz pasujący obrazek, a potem ułóż całe słowo z sylab.");
      }else{
        ui.mission.textContent="Spokojna nauka: poznawaj słowa i układaj sylaby we własnym tempie.";
      }
      if(state.completed>0&&state.completed<24&&state.completed%6===0&&!state.milestones.has(state.completed))startMilestone();
    }));
    ui.introStart.addEventListener("click",()=>{if(state.mode!=="intro")return;ui.intro.hidden=true;state.mode="playing";speak("Witaj w Wieży Samogłosek! Wspinaj się coraz wyżej i pomóż mi odnaleźć 24 słowa. Posłuchaj słowa, wybierz pasujący obrazek, a potem ułóż całe słowo z sylab.");});
    requestAnimationFrame(loop);
  }
})();