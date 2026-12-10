(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const WORLD = 960;
  const GROUND = 456;
  const OWL_X = 250;
  const STORAGE_KEY = "smokLeoVerticalClimbProgressV3";
  const CORE_LETTERS = ["A", "E", "I", "O", "U", "Y", "M", "T", "K", "S", "L"];
  const CAT_TIER = 5;
  const ENEMY_SPEED_MULTIPLIER = 0.6;
  const TIER_GAPS = [84,126,98,138,90,116,82,132,108,88,142,100,120,84,136,94,110,128,86,118,96,140,88,108,126,82,134,102,114,92,126];
  const heightPattern = [250];
  for (const gap of TIER_GAPS) heightPattern.push(heightPattern[heightPattern.length - 1] - gap);
  const islandX = index => index % 2 === 0 ? 140 : 300;
  const islandWidth = 520;
  const canopyIslands = heightPattern.map((y, index) => ({
    x: islandX(index), y: y + 43, w: islandWidth, h: 26,
    island: true, tier: index, zone: Math.floor(index / 8)
  }));
  const TOP_TIER_Y = heightPattern[31];
  const CAT_PLATFORM_Y = canopyIslands[CAT_TIER].y;
  const CAT_X = canopyIslands[CAT_TIER].x + islandWidth / 2;
  const GATE_PLATFORM_Y = canopyIslands[31].y;
  const MAX_CAMERA_Y = 3600;
  const wordTokens = [
    { id: "mama", x: 205, y: GATE_PLATFORM_Y - 28, icon: "👩", label: "MAMA" },
    { id: "tata", x: 295, y: GATE_PLATFORM_Y - 28, icon: "👨", label: "TATA" },
    { id: "las", x: 385, y: GATE_PLATFORM_Y - 28, icon: "🌲", label: "LAS" },
    { id: "sok", x: 475, y: GATE_PLATFORM_Y - 28, icon: "🧃", label: "SOK" }
  ];

  const ui = {
    collected: document.getElementById("collected"),
    wordCount: document.getElementById("word-count"),
    mission: document.getElementById("mission"),
    quiz: document.getElementById("quiz"),
    prompt: document.getElementById("quiz-prompt"),
    answers: document.getElementById("answers"),
    feedback: document.getElementById("feedback"),
    speak: document.getElementById("speak"),
    finish: document.getElementById("finish"),
    score: document.getElementById("score"),
    talk: document.getElementById("talk-button"),
    owlDialog: document.getElementById("owl-dialog"),
    owlLine: document.getElementById("owl-line"),
    owlListen: document.getElementById("owl-listen"),
    owlClose: document.getElementById("owl-close"),
    catDialog: document.getElementById("cat-dialog"),
    catLine: document.getElementById("cat-line"),
    catListen: document.getElementById("cat-listen"),
    catQuiz: document.getElementById("cat-quiz"),
    catClose: document.getElementById("cat-close"),
    letterDialog: document.getElementById("letter-dialog"),
    letterPrompt: document.getElementById("letter-prompt"),
    letterSymbol: document.getElementById("letter-symbol"),
    letterExample: document.getElementById("letter-example"),
    letterListen: document.getElementById("letter-listen"),
    letterAnswers: document.getElementById("letter-answers"),
    letterFeedback: document.getElementById("letter-feedback"),
    matchDialog: document.getElementById("match-dialog"),
    matchTitle: document.getElementById("match-title"),
    matchPrompt: document.getElementById("match-prompt"),
    matchCards: document.getElementById("match-cards"),
    matchFeedback: document.getElementById("match-feedback"),
    matchClose: document.getElementById("match-close"),
    mapToggle: document.getElementById("map-toggle"),
    mapDialog: document.getElementById("map-dialog"),
    mapProgress: document.getElementById("map-progress"),
    mapZones: document.getElementById("world-map-zones"),
    mapDetail: document.getElementById("map-detail"),
    mapClose: document.getElementById("map-close"),
    albumToggle: document.getElementById("album-toggle"),
    albumDialog: document.getElementById("album-dialog"),
    albumProgress: document.getElementById("album-progress"),
    albumGrid: document.getElementById("album-grid"),
    albumDetail: document.getElementById("album-detail"),
    albumClose: document.getElementById("album-close")
  };

  const alphabet = ["A","Ą","B","C","Ć","D","E","Ę","F","G","H","I","J","K","L","Ł","M","N","Ń","O","Ó","P","R","S","Ś","T","U","W","Y","Z","Ź","Ż"];
  // Thirty-two islands: one Polish letter per island, with varied vertical gaps.
  const letters = alphabet.map((char, tier) => ({
    char,
    x: islandX(tier) + 125,
    y: heightPattern[tier] + 5,
    tier,
    zone: Math.floor(tier / 8)
  }));

  // Guardians use varied personalities: a chasing slime, red dragons, fluttering bats and zig-zag bees.
  const enemyPlacements = [
    [2, "glutek"], [6, "smok"], [10, "smok"], [14, "smok"],
    [18, "smok"], [22, "smok"], [26, "smok"], [30, "smok"],
    [4, "nietoperz"], [8, "pszczola"], [16, "nietoperz"], [28, "pszczola"]
  ];
  const enemies = enemyPlacements.map(([tier, type], index) => ({
    id: index, type, tier, x: islandX(tier) + 250, homeX: islandX(tier) + 250,
    y: heightPattern[tier] + 5, homeY: heightPattern[tier] + 5,
    minX: islandX(tier) + 90, maxX: islandX(tier) + islandWidth - 90,
    direction: index % 2 ? -1 : 1, stunned: 0, lunge: 0, hits: 0, defeated: false
  }));

  // The forest floor is the starting clearing. All progression after the owl is upward.
  const platforms = [{ x: 0, y: GROUND, w: WORLD, h: 100 }];
  platforms.push(...canopyIslands);

  // Hazards remain on selected islands; each can be avoided with a well-timed jump.
  const thornPatches = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28].map((tier, index) => ({
    x: islandX(tier) + (index % 2 ? 390 : 35),
    y: heightPattern[tier] + 43,
    w: 62,
    tier
  }));

  // Three letter-search stations are placed at increasing heights.
  const forestSwitches = [
    { id: "sun", tier: 3, label: "WYSPA LITER", color: "#f6cf62" },
    { id: "leaf", tier: 11, label: "LEŚNA WYSPA", color: "#82d68c" },
    { id: "moon", tier: 19, label: "WYSPA ZNAKÓW", color: "#a9a2f5" }
  ].map(item => ({
    ...item,
    x: islandX(item.tier) + islandWidth / 2,
    platformY: heightPattern[item.tier] + 43
  }));

  const quizzes = [
    {
      at: 420, need: 1,
      prompt: "Znajdź obrazek: A jak auto.",
      say: "A jak auto",
      choices: [["🚗", "auto"], ["🚲", "rower"]],
      answer: "auto",
      marker: { x: 420, icon: "🚗", label: "AUTO" }
    },
    {
      at: 1280, need: 3,
      prompt: "Co to jest? O jak oko.",
      say: "O jak oko",
      choices: [["👁️", "oko"], ["👂", "ucho"]],
      answer: "oko",
      marker: { x: 1280, icon: "👁️", label: "OKO" }
    },
    {
      at: 1780, need: 4,
      prompt: "K jak kot. Znajdź kotka Kropkę!",
      say: "K jak kot",
      choices: [["🐱", "kot"], ["🐶", "pies"]],
      answer: "kot",
      marker: { x: 1690, icon: "🐱", label: "KOT" }
    },
    {
      at: 1780, need: 4,
      prompt: "D jak dom. Znajdź właściwy obrazek.",
      say: "D jak dom",
      choices: [["🏠", "dom"], ["🐟", "ryba"]],
      answer: "dom",
      marker: { x: 1780, icon: "🏠", label: "DOM" }
    }
  ];

  const state = {
    mode: "menu",
    gameMode: "adventure",
    player: createPlayer(70, GROUND - 48),
    camera: 0,
    cameraY: 0,
    held: { left: false, right: false, jump: false },
    jumpQueued: false,
    dropQueued: false,
    collected: new Set(),
    collectedWords: new Set(),
    quizIndex: 0,
    activeQuiz: null,
    completed: 0,
    muted: false,
    frame: 0,
    lastTime: 0,
    checkpointX: 70,
    checkpointY: GROUND - 48,
    answerLocked: false,
    activeLetter: null,
    lessonType: 0,
    owlMet: false,
    activatedSwitches: new Set(),
    activeSwitch: null,
    matchSelected: [],
    matchCount: 0,
    matchLocked: false,
    rainbowPlatforms: [],
    fireQueued: false,
    fireCooldown: 0,
    fireballs: [],
    sparkles: [],
    enemies: enemies.map(enemy => ({ ...enemy, stunned: 0, lunge: 0 })),
    enemyHitCooldown: 0,
    hitPush: 0,
    hazardGrace: 0
  };

  function createPlayer(x, y) {
    return { x, y, vx: 0, vy: 0, w: 42, h: 48, onGround: true, face: 1, jumpsRemaining: 2 };
  }

  function rounded(x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function cloud(x, y, scale) {
    ctx.fillStyle = "#ffffff99";
    ctx.beginPath();
    ctx.arc(x, y, 24 * scale, 0, Math.PI * 2);
    ctx.arc(x + 25 * scale, y - 9 * scale, 30 * scale, 0, Math.PI * 2);
    ctx.arc(x + 54 * scale, y, 22 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#8ed9c1");
    gradient.addColorStop(1, "#e1f3a6");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);
    cloud(130 - state.camera * 0.12, 82, 1);
    cloud(600 - state.camera * 0.08, 115, 0.7);

    ctx.fillStyle = "#75b98a";
    for (let i = 0; i < 9; i++) {
      const x = wrap(i * 270 - state.camera * 0.24, W + 300) - 80;
      ctx.beginPath();
      ctx.arc(x, 350, 120, Math.PI, 0);
      ctx.fill();
    }

    for (let i = 0; i < 16; i++) {
      const x = wrap(i * 150 - state.camera * 0.42, W + 150) - 50;
      ctx.fillStyle = i % 2 ? "#438e68" : "#559d70";
      ctx.fillRect(x, 275, 16, 180);
      ctx.beginPath();
      ctx.arc(x + 8, 260, 55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function wrap(value, range) {
    return ((value % range) + range) % range;
  }

  function getSolidPlatforms() {
    return platforms.concat(state.rainbowPlatforms);
  }

  function drawPlatforms() {
    const activePlatforms = platforms;
    for (const platform of activePlatforms) {
      const x = platform.x - state.camera;
      if (x + platform.w < 0 || x > W) continue;
      if (platform.island) {
        ctx.fillStyle = "#79563d";
        ctx.beginPath();
        ctx.moveTo(x + 24, platform.y + 12);
        ctx.lineTo(x + 48, platform.y + platform.h + 30);
        ctx.lineTo(x + platform.w - 48, platform.y + platform.h + 30);
        ctx.lineTo(x + platform.w - 24, platform.y + 12);
        ctx.closePath();
        ctx.fill();
        const zone = Math.floor(platform.tier / 8);
        const islandTops = ["#54a85e", "#d9a85b", "#6db9d7", "#7772b8"];
        const islandHighlights = ["#83c96d", "#f0ca7a", "#9bdcf0", "#aaa2e6"];
        rounded(x, platform.y, platform.w, 18, 12, islandTops[zone]);
        rounded(x + 8, platform.y + 7, platform.w - 16, 8, 6, islandHighlights[zone]);
      } else {
        rounded(x, platform.y, platform.w, platform.h, 12,
          platform.h > 20 ? "#7a563b" : "#8a603e");
        rounded(x, platform.y, platform.w, 10, 7, "#54a85e");
      }
      if (platform.h <= 20) {
        ctx.strokeStyle = "#d6b77a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 9, platform.y + 13);
        ctx.lineTo(x + platform.w - 9, platform.y + 13);
        ctx.stroke();
      }
      ctx.fillStyle = "#b3dc76";
      for (let j = 12; j < platform.w - 10; j += 35) {
        ctx.fillRect(x + j, platform.y + 5, 16, 4);
      }
    }
  }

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
    ctx.translate(player.x - state.camera + player.w / 2, player.y + player.h / 2);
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

  function drawWordTokens() {
    // First words unlock after the 11 core letters needed to build them.
    if (!CORE_LETTERS.every(char => state.collected.has(char))) return;
    for (const token of wordTokens) {
      if (state.collectedWords.has(token.id)) continue;
      const x = token.x - state.camera;
      if (x < -55 || x > W + 55) continue;
      const pulse = 1 + Math.sin(state.frame * 0.1 + token.x) * 0.045;
      ctx.save();
      ctx.translate(x, token.y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "#fff5a8";
      ctx.shadowBlur = 14;
      rounded(-30, -28, 60, 56, 16, "#fff0a8");
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#d6a83c";
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -28, 60, 56);
      ctx.font = "29px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(token.icon, 0, -5);
      ctx.font = "900 10px system-ui";
      ctx.fillStyle = "#59451d";
      ctx.fillText(token.label, 0, 19);
      ctx.restore();
    }
  }

  function drawForestSwitches() {
    // Replace the old dangling switch markers with self-explanatory matching-game stations.
    for (const item of forestSwitches) {
      const x = item.x - state.camera;
      if (x < -70 || x > W + 70) continue;
      const active = state.activatedSwitches.has(item.id);
      const bob = Math.sin(state.frame * 0.055 + item.x) * 3;
      ctx.save();
      ctx.translate(x, item.platformY - 34 + bob);
      ctx.shadowColor = item.color;
      ctx.shadowBlur = active ? 18 : 10;
      rounded(-30, -27, 60, 48, 12, active ? "#fff0a8" : "#f7f0d4");
      ctx.shadowBlur = 0;
      ctx.strokeStyle = active ? "#d6a83c" : item.color;
      ctx.lineWidth = 3;
      ctx.strokeRect(-25, -22, 50, 38);
      ctx.fillStyle = "#76542e";
      ctx.font = "900 25px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(active ? "✓" : "🔎", 0, -1);
      ctx.fillStyle = "#173a32";
      ctx.font = "900 9px system-ui";
      ctx.fillText(active ? "GOTOWE" : "SZUKAJ LITER", 0, 31);
      ctx.restore();
    }
  }

  function drawRainbowPlatforms() {
    const rainbowColors = ["#ff5d65", "#ffb84d", "#ffe36e", "#69d58a", "#62b8ff", "#9a83ff"];
    for (const platform of state.rainbowPlatforms) {
      const x = platform.x - state.camera;
      if (x + platform.w < 0 || x > W) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, platform.life / 24);
      ctx.shadowColor = "#fff4b8";
      ctx.shadowBlur = 12;
      rounded(x, platform.y, platform.w, platform.h, 8, "#fff8dc");
      rounded(x + 2, platform.y + 2, platform.w - 4, 5, 5, rainbowColors[platform.color]);
      ctx.restore();
    }
  }

  function fireRainbowShot() {
    if (!state.owlMet || state.gameMode !== "adventure" || state.fireCooldown > 0) return;
    const player = state.player, direction = player.face || 1;
    state.fireballs.push({
      x: player.x + (direction > 0 ? player.w + 3 : -19),
      y: player.y + 18, vx: direction * 8.5, life: 78
    });
    state.fireCooldown = 34;
    playTone(820);
    ui.mission.textContent = "Tęczowy ogień! Traf strażnika, aby go oszołomić.";
  }

  function drawRainbowShots() {
    const colors = ["#ff5265", "#ffae42", "#ffe45b", "#54d889", "#4db9ff", "#a477ff"];
    for (const shot of state.fireballs) {
      const x = shot.x - state.camera;
      ctx.save(); ctx.shadowColor = "#fff4a8"; ctx.shadowBlur = 18;
      colors.forEach((color, i) => {
        ctx.fillStyle = color; ctx.beginPath();
        ctx.arc(x - i * 4 * Math.sign(shot.vx), shot.y, 8 - i * 0.55, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "#fff8d8"; ctx.beginPath(); ctx.arc(x, shot.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawEnemyEffects() {
    for (const particle of state.sparkles) {
      const alpha = Math.max(0, particle.life / particle.maxLife);
      const x = particle.x - state.camera;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.shadowColor = particle.glow || "#b9ff91";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, particle.y, particle.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function createBurst(enemy, colors, count, glow) {
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * 0.2;
      const speed = 1.2 + Math.random() * 3.1;
      state.sparkles.push({
        x: enemy.x + Math.cos(angle) * 8,
        y: enemy.y + Math.sin(angle) * 7,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.65,
        life: 28 + Math.random() * 22,
        maxLife: 50,
        size: 2.5 + Math.random() * 3.5,
        color: colors[i % colors.length],
        glow,
        kind: glow === "#ff9b4a" ? "explosion" : "sparkle"
      });
    }
  }

  function createGuardianExplosion(enemy) {
    createBurst(enemy, ["#ff674d", "#ff9b4a", "#ffd45c", "#fff2b0"], 30, "#ff9b4a");
  }

  function drawRedDragons() {
    if (state.gameMode !== "adventure") return;
    for (const enemy of state.enemies) {
      if (enemy.defeated) continue;
      const x = enemy.x - state.camera;
      if (x < -65 || x > W + 65) continue;
      const bob = Math.sin(state.frame * (enemy.type === "glutek" ? 0.16 : 0.12) + enemy.id) * (enemy.type === "glutek" ? 3 : 2);
      ctx.save(); ctx.translate(x, enemy.y + bob);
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

  function updateGuardians(delta) {
    if (!state.owlMet || state.gameMode !== "adventure") return false;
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
        enemy.x += enemy.direction * (speed + enemy.lunge * 2.1) * delta * ENEMY_SPEED_MULTIPLIER;
      } else {
        enemy.lunge = Math.max(0, enemy.lunge - 0.08 * delta);
        enemy.x += enemy.direction * (enemy.type === "glutek" ? 0.85 : 0.65) * delta * ENEMY_SPEED_MULTIPLIER;
        if (enemy.x < enemy.minX || enemy.x > enemy.maxX) enemy.direction *= -1;
      }
      if (enemy.type === "nietoperz") {
        enemy.y = enemy.homeY + Math.sin(state.frame * 0.045 + enemy.id) * 18;
        if (Math.abs(dx) < 190 && Math.abs(dy) < 145) enemy.y += Math.sign(dy) * 0.55 * delta * ENEMY_SPEED_MULTIPLIER;
      } else if (enemy.type === "pszczola") {
        enemy.y = enemy.homeY + Math.sin(state.frame * 0.084 + enemy.id) * 13;
      } else {
        enemy.y = enemy.homeY;
      }
      enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x));
      const touching = player.x + player.w > enemy.x - 19 && player.x < enemy.x + 19 &&
        player.y + player.h > enemy.y - 17 && player.y < enemy.y + 17;
      if (touching && state.enemyHitCooldown <= 0 && state.hazardGrace <= 0) {
        setbackAfterHazard(enemy.tier, "smok");
        return true;
      }
    }
    return false;
  }

  function drawThornPatches() {
    if (state.gameMode !== "adventure") return;
    for (const patch of thornPatches) {
      const x = patch.x - state.camera;
      if (x + patch.w < -10 || x > W + 10) continue;
      ctx.save();
      ctx.fillStyle = "#397d4f";
      ctx.beginPath();
      ctx.ellipse(x + patch.w / 2, patch.y - 8, patch.w / 2, 13, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#f3d16b";
      for (let i = 0; i < 5; i++) {
        const sx = x + 8 + i * (patch.w - 16) / 4;
        ctx.beginPath();
        ctx.moveTo(sx - 6, patch.y - 11);
        ctx.lineTo(sx, patch.y - 31 - (i % 2) * 5);
        ctx.lineTo(sx + 6, patch.y - 11);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawLetters() {
    for (const letter of letters) {
      if (state.collected.has(letter.char)) continue;
      if (!state.owlMet) continue;
      const x = letter.x - state.camera;
      if (x < -30 || x > W + 30) continue;
      const pulse = 1 + Math.sin(state.frame * 0.09) * 0.08;
      ctx.save();
      ctx.translate(x, letter.y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "#fff27b";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#ffe477";
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#78511d";
      ctx.font = "900 26px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter.char, 0, 1);
      ctx.restore();
    }
  }

  function drawDecor() {
    // Tall tree trunks and hanging vines make the upper forest feel explorable.
    for (let i = 0; i < 12; i++) {
      const x = wrap(i * 245 - state.camera * 0.62, W + 260) - 80;
      ctx.fillStyle = i % 2 ? "#347b58" : "#3e875d";
      ctx.fillRect(x, 105, 13, 360);
      ctx.strokeStyle = "#8bc77c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 6, 125);
      ctx.bezierCurveTo(x - 18, 175, x + 28, 205, x + 5, 245);
      ctx.stroke();
      ctx.fillStyle = "#63aa70";
      ctx.beginPath();
      ctx.arc(x + 5, 105, 43, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 13; i++) {
      const x = wrap(i * 177 - state.camera * 0.8, W + 180) - 60;
      ctx.fillStyle = "#e9a9c5";
      ctx.beginPath();
      ctx.arc(x, GROUND - 7, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f9d56d";
      ctx.beginPath();
      ctx.arc(x, GROUND - 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLivingWorld() {
    // Birds glide between the canopy lanes; their wing beats follow the game clock.
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 285 + state.frame * (0.65 + i * 0.08) - state.camera * 0.18, W + 120) - 60;
      const y = 82 + i * 31 + Math.sin(state.frame * 0.035 + i) * 9;
      const wing = Math.sin(state.frame * 0.22 + i) * 5;
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = i % 2 ? "#fff6d8" : "#f7e6a8";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-3, -wing, 0, 0);
      ctx.quadraticCurveTo(4, -wing, 9, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Fireflies drift slowly through the forest, including in the quiet-learning mode.
    for (let i = 0; i < 18; i++) {
      const x = wrap(i * 61 + Math.sin(state.frame * 0.018 + i) * 24 - state.camera * 0.32, W);
      const y = 95 + wrap(i * 47 + state.frame * (0.18 + (i % 3) * 0.04), 340);
      const glow = 0.35 + (Math.sin(state.frame * 0.075 + i) + 1) * 0.3;
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = i % 3 ? "#fff3a6" : "#b9ffd1";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Four small waterfalls mark the transitions between themed forest zones.
    for (const tier of [6, 14, 22, 30]) {
      const platform = canopyIslands[tier];
      const x = platform.x + platform.w - 24 - state.camera;
      const y = platform.y + 16;
      if (x < -40 || x > W + 40) continue;
      const flow = (state.frame * 2.2) % 18;
      const gradient = ctx.createLinearGradient(x, y, x + 24, y + 78);
      gradient.addColorStop(0, "#b8f5f0cc");
      gradient.addColorStop(1, "#62c9d088");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 13, y + 20, x + 7, y + 42);
      ctx.lineTo(x + 18, y + 78); ctx.lineTo(x + 29, y + 78);
      ctx.quadraticCurveTo(x + 18, y + 30, x + 24, y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e7ffffaa"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + flow); ctx.lineTo(x + 13, y + flow + 16);
      ctx.moveTo(x + 20, y + flow - 8); ctx.lineTo(x + 23, y + flow + 7);
      ctx.stroke();
    }

    // Leaves gently sway on selected islands to make the platforms feel alive.
    for (let tier = 1; tier < canopyIslands.length; tier += 3) {
      const p = canopyIslands[tier];
      const x = p.x + 42 - state.camera;
      const y = p.y - 2;
      if (x < -20 || x > W + 20) continue;
      const sway = Math.sin(state.frame * 0.045 + tier) * 0.22;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.fillStyle = "#a8dc78";
      ctx.beginPath(); ctx.ellipse(0, -7, 5, 11, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(9, -4, 4, 8, 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawOwl() {
    const x = OWL_X - state.camera;
    if (x < -55 || x > W + 55) return;
    ctx.save();
    ctx.font = "54px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🦉", x, GROUND - 43 + Math.sin(state.frame * 0.07) * 3);
    ctx.font = "bold 13px system-ui";
    ctx.fillStyle = "#173a32";
    ctx.fillText("OLA", x, GROUND - 7);
    ctx.restore();
  }


  function isNearCat() {
    const player = state.player;
    return Math.abs(player.x + player.w / 2 - CAT_X) < 115 &&
      Math.abs(player.y + player.h - CAT_PLATFORM_Y) < 100;
  }

  function drawCat() {
    const x = CAT_X - state.camera;
    if (x < -55 || x > W + 55) return;
    ctx.save();
    ctx.font = "52px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🐱", x, CAT_PLATFORM_Y - 42 + Math.sin(state.frame * 0.09 + 1) * 2.5);
    ctx.font = "bold 13px system-ui";
    ctx.fillStyle = "#173a32";
    ctx.fillText("KROPKA", x, CAT_PLATFORM_Y - 7);
    ctx.restore();
  }

  function drawLearningMarkers() {
    // Word/objective signs belong to the vocabulary stage, never the alphabet stage.
    // Keep every word marker hidden until all four learning letters are collected.
    return;
    // Show only the current objective. Completed and future signs stay hidden,
    // so the world never looks cluttered with old or overlapping symbols.
    const quiz = quizzes[state.quizIndex];
    if (!quiz?.marker) return;
    const x = quiz.marker.x - state.camera;
    if (x < -55 || x > W + 55) return;
    const y = GROUND - 130;
    rounded(x - 31, y - 28, 62, 58, 14, "#fff5cf");
    ctx.strokeStyle = "#b98a3d";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 31, y - 28, 62, 58);
    ctx.font = "30px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(quiz.marker.icon, x, y - 2);
    ctx.font = "900 10px system-ui";
    ctx.fillStyle = "#5b4827";
    ctx.fillText(quiz.marker.label, x, y + 22);
  }

  function drawGate() {
    const x = islandX(10) + islandWidth - 80 - state.camera;
    if (x < -50 || x > W + 50) return;
    ctx.fillStyle = "#d9a64e";
    ctx.fillRect(x, GATE_PLATFORM_Y - 112, 58, 112);
    ctx.fillStyle = "#5c9272";
    ctx.fillRect(x + 9, GATE_PLATFORM_Y - 100, 40, 100);
    ctx.fillStyle = "#fff3a4";
    ctx.beginPath();
    ctx.arc(x + 29, GATE_PLATFORM_Y - 54, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  function render() {
    drawBackground();
    ctx.save();
    ctx.translate(0, -state.cameraY);
    drawDecor();
    drawLivingWorld();
    drawPlatforms();
    drawRainbowPlatforms();
    drawRainbowShots();
    drawRedDragons();
    drawEnemyEffects();
    drawForestSwitches();
    drawThornPatches();
    drawLetters();
    drawWordTokens();
    drawOwl();
    drawCat();
    drawLearningMarkers();
    drawGate();
    drawLeo();
    ctx.restore();
  }

  function update(delta) {
    if (state.mode !== "playing") return;
    state.frame++;
    const player = state.player;
    state.fireCooldown = Math.max(0, state.fireCooldown - delta);
    state.enemyHitCooldown = Math.max(0, state.enemyHitCooldown - delta);
    state.hazardGrace = Math.max(0, state.hazardGrace - delta);
    state.rainbowPlatforms = state.rainbowPlatforms.filter(platform => (platform.life -= delta) > 0);
    for (const particle of state.sparkles) {
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vx *= Math.pow(0.97, delta);
      particle.vy = particle.vy * Math.pow(0.97, delta) + 0.035 * delta;
      particle.life -= delta;
    }
    state.sparkles = state.sparkles.filter(particle => particle.life > 0);
    if (state.fireQueued) fireRainbowShot();
    state.fireQueued = false;
    for (const shot of state.fireballs) {
      const previousX = shot.x;
      shot.x += shot.vx * delta;
      shot.life -= delta;
      for (const enemy of state.enemies) {
        if (enemy.defeated) continue;
        // Swept collision prevents a fast rainbow shot from skipping over a small dragon between frames.
        const left = Math.min(previousX, shot.x);
        const right = Math.max(previousX, shot.x);
        const crossedEnemy = right >= enemy.x - 39 && left <= enemy.x + 39;
        if (crossedEnemy && Math.abs(shot.y - enemy.y) < 43) {
          enemy.hits += 1;
          shot.life = 0;
          createBurst(enemy, ["#fff2a6", "#ffd45c", "#ffffff"], 9, "#fff0a0");
          if (enemy.hits >= 2) {
            enemy.defeated = true;
            enemy.stunned = 0;
            if (enemy.type === "glutek") {
              createBurst(enemy, ["#b8f078", "#7ee36f", "#e4ff9a", "#fff3a6"], 22, "#b9ff91");
              playTone(1040);
              ui.mission.textContent = "Brawo! Glutek rozpłynął się w zielone iskierki. Droga wolna!";
            } else {
              createGuardianExplosion(enemy);
              playTone(980);
              ui.mission.textContent = "BUM! Strażnik zniknął w kolorowej chmurce! Droga do litery wolna!";
            }
          } else {
            enemy.stunned = 240;
            playTone(620);
            const names = { smok: "Smok", nietoperz: "Nietoperz", pszczola: "Pszczółka" };
            ui.mission.textContent = enemy.type === "glutek"
              ? "Glutek jest oszołomiony! Jeszcze jedno trafienie i droga będzie wolna."
              : "Trafienie 1 z 2! " + (names[enemy.type] || "Strażnik") + " odpoczywa. Traf go jeszcze raz!";
          }
          break;
        }
      }
    }
    state.fireballs = state.fireballs.filter(shot => shot.life > 0 && shot.x > -30 && shot.x < WORLD + 30);
    // A setback replaces state.player; stop this frame so no stale player reference can undo it.
    if (updateGuardians(delta)) return;
    const target = (state.held.right ? 1 : 0) - (state.held.left ? 1 : 0);
    state.hitPush *= Math.pow(0.82, delta);
    player.vx = target * 3.1 + state.hitPush;
    if (target) player.face = target;

    const forwardLimit = state.owlMet ? WORLD - player.w : OWL_X - 100;
    player.x = Math.max(0, Math.min(forwardLimit, player.x + player.vx * delta));
    if(state.dropQueued&&player.onGround){player.y+=16;player.vy=2.2;player.onGround=false;player.jumpsRemaining=2;state.dropQueued=false;}
    const previousBottom = player.y + player.h;
    const fallingSlowly = player.vy > 0 && state.held.jump;
    player.vy = Math.min(player.vy + (fallingSlowly ? 0.18 : 0.48) * delta,
      fallingSlowly ? 4.2 : 10);
    player.y += player.vy * delta;
    player.onGround = false;

    // One-way platform physics: Leo can jump up through a platform, then land on it.
    // Solid island platforms and temporary rainbow steps share the same collision path.
    let landingPlatform = null;
    for (const platform of getSolidPlatforms()) {
      const overlapsX = player.x + player.w - 5 > platform.x &&
        player.x + 5 < platform.x + platform.w;
      const currentBottom = player.y + player.h;
      const crossedTop = previousBottom <= platform.y + 5 &&
        currentBottom >= platform.y && player.vy >= 0;
      if (overlapsX && crossedTop &&
          (!landingPlatform || platform.y < landingPlatform.y)) {
        landingPlatform = platform;
      }
    }
    if (landingPlatform) {
      player.y = landingPlatform.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumpsRemaining = 2;
      if (landingPlatform.rainbow) state.lastRainbowLanding = state.frame;
    }

    if (state.jumpQueued && player.jumpsRemaining > 0) {
      player.vy = -10.4;
      const jumpX=Math.abs(jumpDirectionX)>.2?jumpDirectionX:((state.held.right?1:0)-(state.held.left?1:0));
      if(jumpX){player.vx=jumpX*5;player.face=jumpX>0?1:-1;}
      player.onGround = false;
      player.jumpsRemaining -= 1;
    }
    state.jumpQueued = false;

    if (player.y > GROUND + 220) respawn();
    const hitThorn = state.gameMode === "adventure" && state.owlMet && state.hazardGrace <= 0 && thornPatches.find(patch =>
      player.x + player.w > patch.x && player.x < patch.x + patch.w &&
      player.y + player.h > patch.y - 25 && player.y + player.h < patch.y + 12 && player.vy >= 0
    );
    if (hitThorn) {
      setbackAfterHazard(hitThorn.tier, "kolce");
      return;
    }
    state.camera = Math.max(0, Math.min(WORLD - W, player.x - W * 0.36));
    // Negative cameraY shifts the view upward as Leo climbs the canopy.
    const targetCameraY = Math.max(-MAX_CAMERA_Y,
      Math.min(0, player.y + player.h / 2 - H * 0.58));
    state.cameraY += (targetCameraY - state.cameraY) * 0.14;

    collectLetters();
    collectWordTokens();
    const playerCenter = player.x + player.w / 2;
    const nearGround = Math.abs(player.y + player.h - GROUND) < 115;
    const nearOwl = nearGround && Math.abs(playerCenter - OWL_X) < 155;
    const nearCat = isNearCat();
    const nearbySwitch = forestSwitches.find(item =>
      !state.activatedSwitches.has(item.id) &&
      Math.abs(player.y + player.h - item.platformY) < 82 &&
      Math.abs(playerCenter - item.x) < 82
    );
    ui.talk.hidden = !(nearOwl || nearCat || nearbySwitch);
    ui.talk.textContent = nearCat ? "💬 POROZMAWIAJ Z KROPKĄ (E)" :
      nearbySwitch ? "🧩 ZNAJDŹ PARĘ (E)" : "💬 POROZMAWIAJ Z OLĄ (E)";
    // Kropka's conversation must be available before the K-question starts.
    if (!nearCat) checkQuizTrigger();

    if (player.y < TOP_TIER_Y + 120 &&
        player.x + player.w / 2 > islandX(31) + 170 &&
        player.x + player.w / 2 < islandX(31) + islandWidth &&
        state.collected.size === letters.length) {
      finish();
    }
  }

  // Local SVG pictograms avoid missing or inconsistent emoji fonts on Android devices.
  const letterLessons = {
    "A": ["AUTO", "car"], "Ą": ["WĄŻ", "snake"], "B": ["BUT", "boot"], "C": ["CYTRYNA", "lemon"],
    "Ć": ["ĆMA", "moth"], "D": ["DOM", "house"], "E": ["EKRAN", "screen"], "Ę": ["GĘŚ", "goose"],
    "F": ["FOKA", "seal"], "G": ["GŁOWA", "head"], "H": ["HAMAK", "hammock"], "I": ["IGŁA", "needle"],
    "J": ["JABŁKO", "apple"], "K": ["KOT", "cat"], "L": ["LALKA", "doll"], "Ł": ["ŁÓDŹ", "boat"],
    "M": ["MAMA", "person"], "N": ["NOS", "nose"], "Ń": ["KOŃ", "horse"], "O": ["OKO", "eye"],
    "Ó": ["ÓSEMKA", "eight"], "P": ["PIŁKA", "ball"], "R": ["RYBA", "fish"], "S": ["SOK", "juice"],
    "Ś": ["ŚLIMAK", "snail"], "T": ["TATA", "person"], "U": ["UL", "hive"], "W": ["WODA", "drop"],
    "Y": ["YETI", "mountain"], "Z": ["ZEBRA", "zebra"], "Ź": ["ŹREBAK", "horse"], "Ż": ["ŻABA", "frog"]
  };

  const iconShapes = {
    car: '<path d="M10 37h44l-4-13a5 5 0 0 0-5-4H21a5 5 0 0 0-5 4z" fill="#f3a83b"/><path d="M7 36h50v12H7z" fill="#e36b48"/><circle cx="19" cy="49" r="6" fill="#344b55"/><circle cx="46" cy="49" r="6" fill="#344b55"/><path d="M22 23h18l7 11H17z" fill="#bce8ee"/>',
    snake: '<path d="M12 43c0-15 17-22 28-12s-2 17 6 19 10-3 7-8" fill="none" stroke="#55a86a" stroke-width="10" stroke-linecap="round"/><circle cx="13" cy="42" r="7" fill="#79c96f"/><circle cx="15" cy="40" r="1.5" fill="#173c36"/><path d="M8 47l-5 5" stroke="#e56d72" stroke-width="3" stroke-linecap="round"/>',
    boot: '<path d="M21 12h17v24l7 7h10v9H9v-8l9-5z" fill="#c47a43" stroke="#8a4f32" stroke-width="3" stroke-linejoin="round"/><path d="M21 19h17M21 26h17" stroke="#f4d19a" stroke-width="3"/>',
    lemon: '<path d="M12 33c8-20 31-27 42-7-5 20-30 30-42 7z" fill="#f4d64e" stroke="#c5a62c" stroke-width="3"/><path d="M33 12q8-10 17-4-5 10-17 4z" fill="#5aab62"/>',
    moth: '<path d="M31 31C12 5 3 21 15 43c7 12 15 5 16-12zm2 0C52 5 61 21 49 43c-7 12-15 5-16-12z" fill="#b98be0" stroke="#7952a6" stroke-width="3"/><path d="M32 21v29" stroke="#76508d" stroke-width="5" stroke-linecap="round"/>',
    house: '<path d="M7 30 32 9l25 21v26H7z" fill="#e6a45e" stroke="#98613e" stroke-width="3"/><path d="M3 31 32 6l29 25" fill="none" stroke="#b65d48" stroke-width="6"/><path d="M26 39h13v17H26z" fill="#6c9dba"/>',
    screen: '<rect x="8" y="10" width="48" height="35" rx="5" fill="#6ab6cb" stroke="#416d83" stroke-width="4"/><path d="M32 45v9m-12 0h24" stroke="#657b84" stroke-width="4" stroke-linecap="round"/>',
    goose: '<path d="M11 45c0-12 12-19 27-15 13 3 14 15 4 20H18z" fill="#f3f0d8" stroke="#9caa9e" stroke-width="3"/><path d="M34 34c-5-11 0-23 10-22 8 1 7 11 1 16l-3 8" fill="#f3f0d8" stroke="#9caa9e" stroke-width="4"/><path d="m43 12 13 4-13 4z" fill="#e68a48"/>',
    seal: '<ellipse cx="31" cy="37" rx="23" ry="13" fill="#9db9c4"/><circle cx="48" cy="28" r="10" fill="#b6cbd1"/><path d="m18 43-8 12 20-5m13-3 10 10-20-4" fill="#829eaa"/><circle cx="51" cy="26" r="2" fill="#263d4a"/>',
    head: '<circle cx="32" cy="31" r="21" fill="#efc49a" stroke="#bd8b69" stroke-width="3"/><path d="M13 25q3-20 21-18 17 0 19 19-9-9-18-8-12 0-22 7" fill="#76513e"/><circle cx="24" cy="32" r="2.5" fill="#33434a"/><circle cx="40" cy="32" r="2.5" fill="#33434a"/><path d="M27 42q5 5 10 0" fill="none" stroke="#a75e57" stroke-width="2"/>',
    hammock: '<path d="M8 12v40M56 12v40" stroke="#8a6547" stroke-width="4"/><path d="M9 19q22 36 46 0" fill="none" stroke="#d58a59" stroke-width="6"/>',
    needle: '<path d="M13 49 48 14" stroke="#93a9b5" stroke-width="5" stroke-linecap="round"/><path d="m45 10 8-5-4 9" fill="none" stroke="#587b91" stroke-width="3"/><circle cx="13" cy="49" r="4" fill="#e2b65d"/>',
    apple: '<path d="M32 20c-18-12-29 5-21 25 8 20 20 12 21 10 2 2 15 10 22-10 8-20-4-37-22-25z" fill="#e45f55" stroke="#a83e45" stroke-width="3"/><path d="M32 20q-1-12 8-15" stroke="#6b8c43" stroke-width="4" fill="none"/><path d="M37 10q11-8 16 0-8 8-16 0z" fill="#69ad62"/>',
    cat: '<path d="m14 25 2-15 14 10 18-10 2 16" fill="#a8aeb5" stroke="#626d78" stroke-width="3"/><circle cx="32" cy="35" r="22" fill="#d9dde0" stroke="#7b858d" stroke-width="3"/><circle cx="24" cy="34" r="2.5" fill="#34434a"/><circle cx="40" cy="34" r="2.5" fill="#34434a"/><path d="m29 42 3 3 3-3" fill="#e48c9a"/>',
    doll: '<circle cx="32" cy="17" r="10" fill="#e8b58c"/><path d="M22 28h20l8 27H14z" fill="#c47bb0" stroke="#88527e" stroke-width="3"/><path d="M22 31 9 44m33-13 13 13" stroke="#e8b58c" stroke-width="5" stroke-linecap="round"/>',
    boat: '<path d="M8 43h48L46 55H19z" fill="#a96c42" stroke="#70482e" stroke-width="3"/><path d="M31 8v34" stroke="#805b40" stroke-width="3"/><path d="M28 12 10 37h18z" fill="#f4e4ae"/><path d="M34 17 51 37H34z" fill="#e37c63"/>',
    person: '<circle cx="32" cy="15" r="10" fill="#e9b88e"/><path d="M17 56V37q0-12 15-12t15 12v19z" fill="#6aa7c5"/><path d="M22 36 9 49m33-13 13 13" stroke="#e9b88e" stroke-width="6" stroke-linecap="round"/>',
    nose: '<path d="M28 8q-2 19-13 34-4 9 8 11h20q12-3 3-13Q35 24 36 8z" fill="#e7ad91" stroke="#b87c69" stroke-width="3"/><path d="M24 45q8 6 16 0" fill="none" stroke="#bd7e72" stroke-width="2"/>',
    horse: '<path d="M16 53 12 22 27 9l18 7 7 16-10 4-2 17h-9l-3-15-5 15z" fill="#b98254" stroke="#815438" stroke-width="3"/><path d="m15 22-7-9 13 3m25 5 9-7-3 15" fill="#815438"/><circle cx="40" cy="27" r="2.5" fill="#2c3b3d"/>',
    eye: '<path d="M5 32q27-30 54 0Q32 62 5 32z" fill="#fff" stroke="#6a9ba1" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="#69aeb6"/><circle cx="32" cy="32" r="6" fill="#263c48"/>',
    eight: '<text x="32" y="49" text-anchor="middle" font-size="48" font-weight="900" fill="#6c83c5">8</text>',
    ball: '<circle cx="32" cy="32" r="25" fill="#f0f3f2" stroke="#5d899b" stroke-width="3"/><path d="M8 25q24 15 48 0M22 9q18 22 0 46m20-46q-18 22 0 46" fill="none" stroke="#e46d63" stroke-width="3"/>',
    fish: '<path d="M8 32q22-25 43 0-21 25-43 0z" fill="#6db9d3" stroke="#4387a2" stroke-width="3"/><path d="m49 32 12-12v24z" fill="#edaa59"/><circle cx="20" cy="29" r="3" fill="#243f4b"/>',
    juice: '<path d="M16 16h32l-4 40H20z" fill="#e9a74e" stroke="#b87636" stroke-width="3"/><path d="M21 33h22l-2 19H23z" fill="#ed6f53"/><path d="m37 16 9-11" stroke="#6c9a73" stroke-width="3"/>',
    snail: '<path d="M9 48h45q-4-15-20-15H18z" fill="#e8c68a"/><circle cx="29" cy="32" r="15" fill="#c88a59" stroke="#8d5d40" stroke-width="3"/><path d="M29 22q12 9 0 19-9-4-4-12 4-5 4-7z" fill="none" stroke="#f1d29a" stroke-width="3"/><path d="M47 31V16m8 15V16" stroke="#8baf75" stroke-width="3"/><circle cx="47" cy="14" r="3" fill="#344a43"/><circle cx="55" cy="14" r="3" fill="#344a43"/>',
    hive: '<path d="M32 7 51 18v27L32 57 13 45V18z" fill="#e9bd50" stroke="#ae8437" stroke-width="3"/><path d="M19 23h26M19 32h26M19 41h26" stroke="#fff0b0" stroke-width="3"/>',
    drop: '<path d="M32 5Q8 34 14 45a19 19 0 0 0 36 0Q56 34 32 5z" fill="#69c5df" stroke="#398ba9" stroke-width="3"/><path d="M23 43q2 8 10 9" fill="none" stroke="#e4fbff" stroke-width="4" stroke-linecap="round"/>',
    mountain: '<path d="m5 54 19-33 10 15 9-24 16 42z" fill="#8bb6a0" stroke="#527c70" stroke-width="3"/><path d="m36 24 7-12 8 14-7-3-4 5z" fill="#fff"/>',
    zebra: '<path d="M16 53 12 22 27 9l18 7 7 16-10 4-2 17h-9l-3-15-5 15z" fill="#f4f1df" stroke="#59656a" stroke-width="3"/><path d="m18 22 9 8m-3-16 8 9m9-3 6 9m-17 8 7 7" stroke="#333f43" stroke-width="4"/><circle cx="40" cy="27" r="2.5" fill="#263c43"/>',
    frog: '<ellipse cx="32" cy="39" rx="23" ry="15" fill="#72bd68" stroke="#438b4d" stroke-width="3"/><circle cx="19" cy="22" r="9" fill="#8bd879"/><circle cx="45" cy="22" r="9" fill="#8bd879"/><circle cx="19" cy="22" r="3" fill="#243f38"/><circle cx="45" cy="22" r="3" fill="#243f38"/><path d="M23 42q9 8 18 0" fill="none" stroke="#315f3b" stroke-width="3"/>'
  };

  function createLetterIcon(key, label) {
    const icon = document.createElement("span");
    icon.className = "letter-pictogram";
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", label || "Ilustracja");
    icon.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="30" fill="#fff1c8"/>' +
      (iconShapes[key] || iconShapes.head) + '</svg>';
    return icon;
  }

  function collectLetters() {
    if (!state.owlMet || state.mode !== "playing" || state.activeLetter) return;
    const player = state.player;
    for (const letter of letters) {
      if (state.collected.has(letter.char)) continue;
      const playerLeft = player.x - 12;
      const playerRight = player.x + player.w + 12;
      const playerTop = player.y - 12;
      const playerBottom = player.y + player.h + 12;
      const overlapsX = playerRight >= letter.x - 22 && playerLeft <= letter.x + 22;
      const overlapsY = playerBottom >= letter.y - 22 && playerTop <= letter.y + 22;
      if (overlapsX && overlapsY) {
        openLetterTask(letter);
        break;
      }
    }
  }

  function openLetterTask(letter) {
    if (state.mode !== "playing" || state.collected.has(letter.char)) return;
    state.mode = "letter-task";
    state.activeLetter = letter;
    state.held.left = false;
    state.held.right = false;
    state.player.vx = 0;
    state.player.vy = 0;
    const [word, icon] = letterLessons[letter.char];
    ui.letterSymbol.textContent = letter.char;
    ui.letterExample.replaceChildren(createLetterIcon(icon, word), document.createTextNode(word));
    ui.letterPrompt.textContent = "Posłuchaj, powiedz razem z Leo i znajdź taką samą literę.";
    ui.letterFeedback.textContent = "";
    ui.letterAnswers.replaceChildren();
    const index = alphabet.indexOf(letter.char);
    state.lessonType = index % 3;
    const distractors = [alphabet[(index + 7) % alphabet.length], alphabet[(index + 1) % alphabet.length]];
    const choices = state.lessonType === 0
      ? [letter.char, ...distractors].map(value => ({ value, label: value }))
      : state.lessonType === 1
        ? [letter.char, ...distractors].map(value => ({
            value, label: letterLessons[value][1] + " " + letterLessons[value][0]
          }))
        : [letter.char, ...distractors].map(value => ({
            value, label: letterLessons[value][0].slice(0, 2)
          }));
    for (let i = 0; i < index % 3; i++) choices.push(choices.shift());
    ui.letterPrompt.textContent = state.lessonType === 0
      ? "Posłuchaj, powiedz razem z Leo i znajdź taką samą literę."
      : state.lessonType === 1
        ? "Wybierz obrazek, którego nazwa zaczyna się na tę literę."
        : "Wybierz sylabę, od której zaczyna się słowo.";
    for (const choice of choices) {
      const button = document.createElement("button");
      button.className = "answer letter-answer";
      button.type = "button";
      button.dataset.answer = choice.value;
      if (state.lessonType === 1) {
        const [choiceWord, choiceIcon] = letterLessons[choice.value];
        button.append(createLetterIcon(choiceIcon, choiceWord));
        const label = document.createElement("span");
        label.textContent = choiceWord;
        button.append(label);
      } else {
        button.textContent = choice.label;
      }
      button.setAttribute("aria-label", state.lessonType === 1
        ? choice.label : "Wybierz " + choice.label);
      button.addEventListener("click", () => answerLetter(choice.value, button));
      ui.letterAnswers.appendChild(button);
    }
    ui.letterDialog.hidden = false;
    ui.letterListen.onclick = () => speakPolish(letter.char + ". " + word, 0.72);
    speakPolish(letter.char + ". " + word, 0.72);
  }

  function answerLetter(char, button) {
    if (state.mode !== "letter-task" || !state.activeLetter) return;
    const letter = state.activeLetter;
    if ((button.dataset.answer || char) !== letter.char) {
      button.classList.add("wrong");
      ui.letterFeedback.textContent = "Znajdź taką samą literę. Leo powtórzy dźwięk!";
      speakPolish(letter.char + ". " + letterLessons[letter.char][0], 0.72);
      playTone(190);
      return;
    }
    for (const option of ui.letterAnswers.querySelectorAll("button")) option.disabled = true;
    button.classList.add("correct");
    ui.letterFeedback.textContent = "Brawo! Litera " + letter.char + " trafia do księgi alfabetu!";
    playTone(880);
    state.collected.add(letter.char);
    state.checkpointX = Math.max(70, state.player.x);
    const safePlatform = platforms
      .filter(platform => platform.x < state.player.x + state.player.w &&
        platform.x + platform.w > state.player.x &&
        platform.y >= state.player.y + state.player.h - 10)
      .sort((a, b) => a.y - b.y)[0];
    state.checkpointY = safePlatform ? safePlatform.y - state.player.h : state.player.y;
    updateCounters();
    saveProgress();
    speakPolish("Brawo! " + letter.char + " jak " + letterLessons[letter.char][0], 0.72);
    window.setTimeout(() => {
      if (state.mode !== "letter-task") return;
      ui.letterDialog.hidden = true;
      state.activeLetter = null;
      state.mode = "playing";
      ui.mission.textContent = state.collected.size === letters.length
        ? "Wspaniale! Księga alfabetu pełna — znajdź magiczną bramę!"
        : "Poznana litera: " + letter.char + ". Ruszaj po następną!";
    }, 850);
  }

  function collectWordTokens() {
    // Vocabulary becomes part of the platform adventure after the core letters.
    if (!CORE_LETTERS.every(char => state.collected.has(char))) return;
    const player = state.player;
    for (const token of wordTokens) {
      if (state.collectedWords.has(token.id)) continue;
      const overlapsX = player.x + player.w + 14 >= token.x - 30 &&
        player.x - 14 <= token.x + 30;
      const overlapsY = player.y + player.h + 14 >= token.y - 28 &&
        player.y - 14 <= token.y + 28;
      if (overlapsX && overlapsY) {
        state.collectedWords.add(token.id);
        updateCounters();
        saveProgress();
        playTone(1040);
        ui.mission.textContent = "Brawo! Znalazłeś słowo: " + token.label + ". Posłuchaj!";
        speakPolish(token.label, 0.78);
      }
    }
  }

  function updateCounters() {
    ui.collected.textContent = String(state.collected.size);
    if (ui.wordCount) ui.wordCount.textContent = String(state.collectedWords.size);
  }

  function saveProgress(finished = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 2,
        letters: [...state.collected],
        words: [...state.collectedWords],
        quizzes: state.completed,
        checkpointX: state.checkpointX,
        checkpointY: state.checkpointY,
        owlMet: state.owlMet,
        switches: [...state.activatedSwitches],
        currentTier: getCurrentTier(),
        islands: platforms.filter(platform => platform.island).length,
        finished
      }));
    } catch (_) {
      // The game remains playable when storage is unavailable.
    }
  }

  function restoreProgress() {
    try {
      const legacyLayout = !localStorage.getItem(STORAGE_KEY);
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("smokLeoVerticalClimbProgressV2") || "null");
      if (!saved || typeof saved !== "object") return;
      const validLetters = new Set(letters.map(letter => letter.char));
      const validWords = new Set(wordTokens.map(token => token.id));
      if (Array.isArray(saved.letters)) saved.letters.forEach(letter => {
        if (validLetters.has(letter)) state.collected.add(letter);
      });
      if (Array.isArray(saved.words)) saved.words.forEach(word => {
        if (validWords.has(word)) state.collectedWords.add(word);
      });
      state.owlMet = saved.owlMet === true;
      if (Array.isArray(saved.switches)) saved.switches.forEach(id => {
        if (forestSwitches.some(item => item.id === id)) state.activatedSwitches.add(id);
      });
      state.completed = Math.max(0, Math.min(quizzes.length,
        Number.isInteger(saved.quizzes) ? saved.quizzes : 0));
      state.quizIndex = state.completed;
      // Older saves used sixteen islands spaced 200px apart. Keep learning progress,
      // but restart at the clearing because their saved vertical checkpoint is obsolete.
      const checkpoint = Number(saved.checkpointX);
      state.checkpointX = legacyLayout ? 70 : (Number.isFinite(checkpoint)
        ? Math.max(70, Math.min(WORLD - 180, checkpoint)) : 70);
      const savedY = Number(saved.checkpointY);
      state.checkpointY = legacyLayout ? GROUND - 48 : (Number.isFinite(savedY)
        ? Math.max(TOP_TIER_Y - 100, Math.min(GROUND - 48, savedY))
        : GROUND - 48);
      if (!state.owlMet) {
        state.player = createPlayer(70, GROUND - 48);
        state.checkpointX = 70;
        state.checkpointY = GROUND - 48;
        ui.mission.textContent = "Pierwsze zadanie: znajdź Sową Olę!";
      } else if (state.checkpointX > 70) {
        state.player = createPlayer(state.checkpointX, state.checkpointY);
        state.camera = Math.max(0, Math.min(WORLD - W, state.checkpointX - W * 0.36));
        state.cameraY = Math.max(-MAX_CAMERA_Y, Math.min(0,
      state.player.y + state.player.h / 2 - H * 0.58));
        ui.mission.textContent = "Witaj ponownie! Kontynuuj naukę alfabetu.";
      } else if (state.collected.size) {
        ui.mission.textContent = "Witaj ponownie! Poznane litery są zapisane.";
      }
      updateCounters();
      if (legacyLayout) saveProgress(saved.finished === true);
      if (saved.finished) {
        ui.mission.textContent = "Witaj ponownie! Możesz zagrać jeszcze raz.";
        // Migrate players who completed level 1 before the level-map feature existed.
        try {
          const key = "smokLeoLevelProgressV1";
          const progress = JSON.parse(localStorage.getItem(key) || "{}");
          progress.level1Completed = true;
          progress.unlockedLevel = Math.max(2, Number(progress.unlockedLevel) || 1);
          localStorage.setItem(key, JSON.stringify(progress));
        } catch (_) {}
      }
    } catch (_) {
      // Ignore invalid or unavailable saved progress.
    }
  }

  function checkQuizTrigger() {
    // Kropka must be approached and spoken to; do not auto-open her quiz while passing by.
    return;
    const quiz = quizzes[state.quizIndex];
    if (state.player.x >= quiz.at && state.collected.size >= quiz.need) {
      openQuiz();
    }
  }

  function openQuiz() {
    const quiz = quizzes[state.quizIndex];
    if (!quiz || state.mode !== "playing") return;
    state.mode = "quiz";
    state.activeQuiz = quiz;
    state.answerLocked = false;
    state.held.left = false;
    state.held.right = false;
    ui.prompt.textContent = quiz.prompt;
    ui.answers.replaceChildren();
    ui.feedback.textContent = "";
    ui.quiz.hidden = false;

    for (const [emoji, word] of quiz.choices) {
      const button = document.createElement("button");
      button.className = "answer";
      button.type = "button";
      button.textContent = emoji + "  " + word;
      button.addEventListener("click", () => answer(word, button));
      ui.answers.appendChild(button);
    }
    const first = ui.answers.querySelector("button");
    if (first) first.focus();
    speak();
  }

  function answer(word, button) {
    if (state.mode !== "quiz" || state.answerLocked) return;
    if (word !== state.activeQuiz.answer) {
      button.classList.add("wrong");
      ui.feedback.textContent = "Spróbuj jeszcze raz! Dasz radę.";
      playTone(190);
      return;
    }

    state.answerLocked = true;
    for (const option of ui.answers.querySelectorAll("button")) {
      option.disabled = true;
    }
    button.classList.add("correct");
    ui.feedback.textContent = "Brawo! Świetnie!";
    playTone(880);
    state.completed++;

    window.setTimeout(() => {
      if (state.mode !== "quiz") return;
      state.quizIndex++;
      state.checkpointX = Math.max(70, state.player.x - 55);
      saveProgress();
      state.mode = "playing";
      state.activeQuiz = null;
      ui.quiz.hidden = true;
      ui.mission.textContent = state.quizIndex < quizzes.length
        ? "Idź dalej i znajdź kolejną wskazówkę!"
        : "Wszystkie zagadki rozwiązane! Do magicznej bramy!";
    }, 650);
  }

  function findSafeSpawnX(targetTier) {
    const platform = canopyIslands[targetTier];
    const candidates = [28, 82, 136, 190, 244, 298, 352, 406, 460, 478]
      .map(offset => platform.x + offset)
      .filter(x => x >= platform.x + 8 && x + 42 <= platform.x + platform.w - 8);
    let bestX = platform.x + (platform.w - 42) / 2;
    let bestClearance = -Infinity;
    for (const x of candidates) {
      const left = x, right = x + 42, center = x + 21;
      let clearance = Infinity;
      for (const patch of thornPatches) {
        if (patch.tier !== targetTier) continue;
        clearance = Math.min(clearance, Math.max(patch.x - right, left - (patch.x + patch.w)));
      }
      for (const enemy of state.enemies) {
        if (enemy.defeated || enemy.tier !== targetTier) continue;
        clearance = Math.min(clearance, Math.abs(center - enemy.x) - 62);
      }
      if (clearance > bestClearance) { bestClearance = clearance; bestX = x; }
    }
    return bestX;
  }

  function setbackAfterHazard(hitTier, hazardName) {
    const targetTier = hitTier - 3;
    let x, y;
    if (targetTier < 0) {
      x = 70;
      y = GROUND - 48;
    } else {
      const platform = canopyIslands[targetTier];
      x = findSafeSpawnX(targetTier);
      y = platform.y - 48;
    }
    state.checkpointX = x;
    state.checkpointY = y;
    state.player = createPlayer(x, y);
    state.camera = Math.max(0, Math.min(WORLD - W, x - W * 0.36));
    state.cameraY = Math.max(-MAX_CAMERA_Y, Math.min(0,
      state.player.y + state.player.h / 2 - H * 0.58));
    state.held.left = false;
    state.held.right = false;
    state.held.jump = false;
    state.jumpQueued = false;
    state.hitPush = 0;
    state.enemyHitCooldown = 75;
    state.hazardGrace = 180;
    playTone(150);
    ui.mission.textContent = hazardName === "kolce"
      ? "Kolce! Leo cofnął się o trzy wyspy. Spróbuj ponownie!"
      : "Smok złapał Leo! Cofamy się o trzy wyspy. Spróbuj ponownie!";
  }

  function respawn() {
    state.player = createPlayer(state.checkpointX, state.checkpointY ?? GROUND - 48);
    state.camera = Math.max(0, Math.min(WORLD - W, state.checkpointX - W * 0.36));
    state.cameraY = Math.max(-MAX_CAMERA_Y, Math.min(0,
      state.player.y + state.player.h / 2 - H * 0.58));
    state.held.left = false;
    state.held.right = false;
    state.jumpQueued = false;
    state.held.jump = false;
    ui.mission.textContent = state.owlMet
      ? "Spróbuj ponownie! Uważaj na kolczaste krzewy i szukaj bezpiecznej platformy."
      : "Znajdź Sową Olę, aby rozpocząć przygodę!";
  }

  function finish() {
    if (state.mode === "finished") return;
    state.mode = "finished";
    state.held.left = false;
    state.held.right = false;
    ui.finish.hidden = false;
    ui.score.textContent =
      "Zebrane litery: " + state.collected.size + "/" + letters.length;
    try {
      const key = "smokLeoLevelProgressV1";
      const progress = JSON.parse(localStorage.getItem(key) || "{}");
      progress.level1Completed = true;
      progress.unlockedLevel = Math.max(2, Number(progress.unlockedLevel) || 1);
      localStorage.setItem(key, JSON.stringify(progress));
    } catch (_) {}
    const next = document.getElementById("next-level");
    if (next) next.hidden = false;
    saveProgress(true);
  }

  function reset() {
    state.mode = "playing";
    state.gameMode = "adventure";
    state.player = createPlayer(70, GROUND - 48);
    state.camera = 0;
    state.held.left = false;
    state.held.right = false;
    state.jumpQueued = false;
    state.held.jump = false;
    state.collected.clear();
    state.collectedWords.clear();
    state.quizIndex = 0;
    state.activeQuiz = null;
    state.completed = 0;
    state.checkpointX = 70;
    state.checkpointY = GROUND - 48;
    state.cameraY = 0;
    state.answerLocked = false;
    state.activeLetter = null;
    state.owlMet = false;
    state.activatedSwitches.clear();
    state.activeSwitch = null;
    state.matchSelected = [];
    state.matchCount = 0;
    state.matchLocked = false;
    ui.matchDialog.hidden = true;
    state.rainbowPlatforms = [];
    state.fireballs = [];
    state.fireCooldown = 0;
    state.fireQueued = false;
    state.enemyHitCooldown = 0;
    state.hitPush = 0;
    state.hazardGrace = 0;
    state.enemies = enemies.map(enemy => ({ ...enemy, stunned: 0, lunge: 0, hits: 0, defeated: false }));
    ui.letterDialog.hidden = true;
    updateCounters();
    ui.finish.hidden = true;
    ui.quiz.hidden = true;
    const next = document.getElementById("next-level");
    if (next) next.hidden = true;
    ui.mission.textContent = "Pierwsze zadanie: znajdź Sową Olę!";
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // Ignore unavailable storage.
    }
  }

  function playTone(frequency) {
    if (state.muted) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!window.audioCtx) window.audioCtx = new AudioContextClass();
      const oscillator = window.audioCtx.createOscillator();
      const gain = window.audioCtx.createGain();
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      gain.connect(window.audioCtx.destination);
      gain.gain.setValueAtTime(0.08, window.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, window.audioCtx.currentTime + 0.18);
      oscillator.start();
      oscillator.stop(window.audioCtx.currentTime + 0.18);
    } catch (_) {
      // Sound is optional; gameplay must not depend on it.
    }
  }

  function speakPolish(text, rate = 0.8) {
    if (state.muted || !("speechSynthesis" in window) || !text) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const polishVoice = voices.find(voice => /^pl-PL$/i.test(voice.lang)) ||
      voices.find(voice => /^pl(-|$)/i.test(voice.lang));
    utterance.lang = "pl-PL";
    utterance.rate = rate;
    utterance.pitch = 1.02;
    if (polishVoice) utterance.voice = polishVoice;
    synth.speak(utterance);
  }

  function speak() {
    if (!state.activeQuiz) return;
    speakPolish(state.activeQuiz.say, 0.82);
  }

  function speakOwl() {
    speakPolish(ui.owlLine.textContent, 0.8);
  }

  function openOwlDialog() {
    if (state.mode !== "playing" || Math.abs((state.player.x + state.player.w / 2) - OWL_X) >= 155) return;
    state.mode = "dialog";
    state.held.left = false;
    state.held.right = false;
    state.held.jump = false;
    ui.talk.hidden = true;
    ui.owlLine.textContent = state.owlMet
      ? "Miło cię znów widzieć, Leo! Wspinaj się wyżej, zbieraj brakujące litery i rozwiązuj zagadki na leśnych stacjach."
      : "Witaj, Leo! Jestem Sowa Ola i pomogę ci poznać polski alfabet. Na każdej wyspie czeka litera. Podejdź do niej, posłuchaj jej brzmienia i wybierz właściwy obrazek. Uważaj na przeszkody, a gdy spotkasz strażnika, użyj tęczowego ognia. Powodzenia!";
    ui.owlDialog.hidden = false;
    speakOwl();
    ui.owlClose.focus();
  }

  function closeOwlDialog() {
    if (state.mode !== "dialog") return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    ui.owlDialog.hidden = true;
    state.mode = "playing";
    if (!state.owlMet) {
      state.owlMet = true;
      state.checkpointX = Math.max(70, state.player.x);
      state.checkpointY = GROUND - 48;
      saveProgress();
      ui.mission.textContent = "Ola prosi: wspinaj się po wyspach, zbieraj litery i omijaj kolce!";
      speakPolish(ui.mission.textContent, 0.78);
    }
  }

  function openCatDialog() {
    if (state.mode !== "playing" || !isNearCat()) return;
    state.mode = "cat-dialog";
    state.held.left = false;
    state.held.right = false;
    ui.talk.hidden = true;
    ui.catLine.textContent = "Miau, Leo! Jestem Kropka. Zgubiłam ślady prowadzące do księżycowej wyspy. Na leśnej stacji czeka zagadka z literami — pomożesz mi je odnaleźć? Potem pokażę ci bezpieczną drogę dalej!";
    ui.catQuiz.textContent = "Dalej, na kolejną wyspę! 🐾";
    ui.catDialog.hidden = false;
    speakPolish(ui.catLine.textContent, 0.8);
    ui.catClose.focus();
  }

  function closeCatDialog() {
    if (state.mode !== "cat-dialog") return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    ui.catDialog.hidden = true;
    state.mode = "playing";
  }

  function startCatQuiz() {
    if (state.mode !== "cat-dialog") return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    ui.catDialog.hidden = true;
    state.mode = "playing";
    ui.mission.textContent = "Misja Kropki: odnajdź leśne znaki i odkryj drogę do księżycowej wyspy!";
  }

  const letterSearchChallenges = {
    sun: ["A", "B", "C"],
    leaf: ["K", "M", "O"],
    moon: ["S", "W", "Ż"]
  };
  const letterDistractors = ["D", "E", "F", "L", "P", "R", "T", "U", "Y", "Z"];

  function openMatchingGame(item) {
    if (state.mode !== "playing" || !item) return;
    state.mode = "matching";
    state.activeSwitch = item;
    state.matchSelected = [];
    state.matchCount = 0;
    state.matchLocked = false;
    state.held.left = false;
    state.held.right = false;
    state.held.jump = false;
    state.jumpQueued = false;
    ui.talk.hidden = true;
    const storyTitles = {
      sun: "Leśna misja",
      leaf: "Trop Kropki",
      moon: "Tajemnica księżycowej wyspy"
    };
    ui.matchTitle.textContent = storyTitles[item.id] || "Leśna misja";
    ui.matchCards.replaceChildren();
    showLetterSearchStep();
    ui.matchDialog.hidden = false;
    speakPolish("Znajdź znak " + letterSearchChallenges[item.id][0] + " na wyspie!", 0.82);
  }

  function showLetterSearchStep() {
    const targets = letterSearchChallenges[state.activeSwitch.id];
    const target = targets[state.matchCount];
    const choices = [...new Set([target, ...letterDistractors
      .filter(letter => letter !== target)
      .sort(() => Math.random() - 0.5).slice(0, 5)])]
      .sort(() => Math.random() - 0.5);
    const storyPrompts = {
      sun: "Szukamy: " + target,
      leaf: "Pomóż Kropce odnaleźć: " + target,
      moon: "Odkryj tajemniczy znak: " + target
    };
    ui.matchPrompt.textContent = storyPrompts[state.activeSwitch.id] || "Szukamy: " + target;
    ui.matchFeedback.textContent = "Znaleziono " + state.matchCount + " z 3";
    ui.matchCards.replaceChildren();
    for (const letter of choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "match-card";
      button.dataset.letter = letter;
      button.setAttribute("aria-label", "Wybierz znak " + letter);
      const face = document.createElement("span");
      face.className = "match-face";
      face.textContent = letter;
      button.append(face);
      button.addEventListener("click", () => chooseSearchLetter(button));
      ui.matchCards.appendChild(button);
    }
  }

  function chooseSearchLetter(button) {
    if (state.mode !== "matching" || state.matchLocked || button.disabled) return;
    const target = letterSearchChallenges[state.activeSwitch.id][state.matchCount];
    if (button.dataset.letter !== target) {
      button.classList.add("wrong");
      ui.matchFeedback.textContent = state.activeSwitch.id === "leaf"
        ? "Ślad prowadzi dalej. Poszukaj innej litery!"
        : state.activeSwitch.id === "moon"
          ? "Tajemnica jeszcze nie odkryta. Spróbuj ponownie!"
          : "To nie ten znak. Spróbuj jeszcze raz!";
      playTone(190);
      window.setTimeout(() => {
        button.classList.remove("wrong");
        if (state.mode === "matching") ui.matchFeedback.textContent =
          "Szukamy: " + target;
      }, 550);
      return;
    }
    button.classList.add("matched");
    button.disabled = true;
    state.matchCount++;
    playTone(880);
    if (state.matchCount === 3) {
      state.matchLocked = true;
      ui.matchFeedback.textContent = "Wszystkie litery znalezione! Brawo!";
      window.setTimeout(completeMatchingGame, 550);
    } else {
      ui.matchFeedback.textContent = "Świetnie! " + state.matchCount + " z 3. Szukamy dalej!";
      window.setTimeout(() => {
        if (state.mode === "matching") showLetterSearchStep();
      }, 450);
    }
  }

  function completeMatchingGame() {
    if (state.mode !== "matching" || !state.activeSwitch) return;
    const item = state.activeSwitch;
    state.activatedSwitches.add(item.id);
    state.checkpointX = Math.max(70, state.player.x);
    state.checkpointY = item.platformY - state.player.h;
    state.activeSwitch = null;
    state.matchSelected = [];
    state.matchLocked = false;
    ui.matchDialog.hidden = true;
    state.mode = "playing";
    saveProgress();
    playTone(1040);
    const remaining = forestSwitches.filter(candidate =>
      !state.activatedSwitches.has(candidate.id)
    ).length;
    const storyMissions = {
      sun: "Ola dziękuje! Pierwsza leśna wskazówka jest już bezpieczna.",
      leaf: "Kropka odzyskała swoje ślady! Ruszaj ku księżycowej wyspie.",
      moon: "Tajemnica odkryta! Wszystkie trzy przygody leśne ukończone."
    };
    ui.mission.textContent = storyMissions[item.id] || (remaining
      ? "Brawo! Litery odnalezione. Ruszaj na kolejną wyspę!"
      : "Wszystkie litery odnalezione! Wielki Las odkryty!");
    speakPolish(remaining ? "Brawo! Litery odnalezione. Na następną wyspę!" :
      "Wspaniale! Wszystkie wyspy zbadane!", 0.78);
  }

  function closeMatchingGame() {
    if (state.mode !== "matching") return;
    state.mode = "playing";
    state.activeSwitch = null;
    state.matchSelected = [];
    state.matchLocked = false;
    ui.matchDialog.hidden = true;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function activateNearbySwitch() {
    const player = state.player;
    const playerCenter = player.x + player.w / 2;
    const item = forestSwitches.find(candidate =>
      !state.activatedSwitches.has(candidate.id) &&
      Math.abs(player.y + player.h - candidate.platformY) < 82 &&
      Math.abs(playerCenter - candidate.x) < 82
    );
    if (!item) return false;
    openMatchingGame(item);
    return true;
  }

  function interact() {
    if (state.mode !== "playing") return;
    if (activateNearbySwitch()) return;
    const playerCenter = state.player.x + state.player.w / 2;
    if (isNearCat()) {
      openCatDialog();
      return;
    }
    if (Math.abs(playerCenter - OWL_X) < 155) {
      openOwlDialog();
      return;
    }
    checkQuizTrigger();
  }

  function loop(timestamp) {
    const delta = state.lastTime
      ? Math.min((timestamp - state.lastTime) / 16.667, 2.5)
      : 1;
    state.lastTime = timestamp;
    update(delta);
    render();
    window.requestAnimationFrame(loop);
  }

  document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
      event.preventDefault();
    }
    // A modal puzzle must never queue movement or jumps behind its overlay.
    if (state.mode !== "playing") return;
    if (key === "arrowleft" || key === "a") state.held.left = true;
    if (key === "arrowright" || key === "d") state.held.right = true;
    if (key === "arrowdown" || key === "s") state.dropQueued = true;
    if (key === " " || key === "arrowup" || key === "w") {
      if (!event.repeat) state.jumpQueued = true;
      state.held.jump = true;
    }
    if (key === "q" || key === "x") state.fireQueued = true;
    if (key === "enter" || key === "e") interact();
  });

  document.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") state.held.left = false;
    if (key === "arrowright" || key === "d") state.held.right = false;
    if (key === " " || key === "arrowup" || key === "w") state.held.jump = false;
  });

  window.addEventListener("blur", () => {
    state.held.left = false;
    state.held.right = false;
    state.held.jump = false;
  });

  // Analog virtual joystick on the left; tap or swipe upward on the right to jump.
  const joystickZone = document.getElementById("joystick-zone");
  const joystickThumb = document.getElementById("joystick-thumb");
  const jumpZone = document.getElementById("jump-zone");
  const jumpThumb = document.getElementById("jump-thumb");
  const rainbowButton = document.getElementById("rainbow-button");
  if (rainbowButton) rainbowButton.addEventListener("pointerdown", event => {
    event.preventDefault();
    state.fireQueued = true;
  });
  let joystickPointer = null;
  let jumpPointer=null,jumpDirectionX=0,jumpStickUp=false,jumpStickDown=false;
  function resetJumpStick(){jumpPointer=null;jumpStickUp=false;jumpStickDown=false;state.held.jump=false;if(jumpThumb)jumpThumb.style.transform="translate(0, 0)";}
  function moveJumpStick(event){const rect=jumpThumb.parentElement.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,dx=event.clientX-cx,dy=event.clientY-cy,r=Math.min(rect.width,rect.height)*.34,d=Math.hypot(dx,dy)||1,k=Math.min(1,r/d),x=dx*k,y=dy*k;jumpThumb.style.transform="translate("+x+"px, "+y+"px)";const nx=x/r,ny=y/r;state.held.jump=ny<-.28;jumpDirectionX=Math.abs(nx)>.25?nx:((state.held.right?1:0)-(state.held.left?1:0));if(ny<-.48&&!jumpStickUp&&state.mode==="playing")state.jumpQueued=true;if(ny>.58&&!jumpStickDown&&state.mode==="playing"&&state.player.onGround)state.dropQueued=true;jumpStickUp=ny<-.48;jumpStickDown=ny>.58;}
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
  if(jumpZone&&jumpThumb){jumpZone.addEventListener("pointerdown",event=>{if(state.mode!=="playing"||jumpPointer!==null)return;event.preventDefault();jumpPointer=event.pointerId;jumpZone.setPointerCapture(event.pointerId);moveJumpStick(event);});jumpZone.addEventListener("pointermove",event=>{if(event.pointerId===jumpPointer)moveJumpStick(event);});const endJump=event=>{if(event.pointerId===jumpPointer)resetJumpStick();};jumpZone.addEventListener("pointerup",endJump);jumpZone.addEventListener("pointercancel",endJump);}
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

  ui.speak.addEventListener("click", speak);
  const zoneNames = ["Zielony Las", "Kraina Słońca", "Błękitne Góry", "Tęczowe Niebo"];
  function getCurrentTier() {
    const feet = state.player.y + state.player.h;
    let closest = 0, distance = Infinity;
    for (let tier = 0; tier < heightPattern.length; tier++) {
      const next = Math.abs(feet - (heightPattern[tier] + 43));
      if (next < distance) { distance = next; closest = tier; }
    }
    return closest;
  }

  function openWorldMap() {
    if (state.mode !== "playing") return;
    state.mode = "map";
    const currentTier = getCurrentTier();
    const collectedTiers = letters.filter(letter => state.collected.has(letter.char)).map(letter => letter.tier);
    const highestUnlocked = Math.max(currentTier, ...collectedTiers, 0);
    ui.mapProgress.textContent = "Poznane litery: " + state.collected.size + "/32 · Odkryta wyspa: " + (highestUnlocked + 1) + "/32";
    ui.mapZones.replaceChildren();
    for (let zone = 0; zone < 4; zone++) {
      const section = document.createElement("section");
      section.className = "map-zone zone-" + zone;
      const heading = document.createElement("h3");
      heading.textContent = zoneNames[zone];
      const islands = document.createElement("div");
      islands.className = "map-islands";
      for (let tier = zone * 8; tier < zone * 8 + 8; tier++) {
        const letter = alphabet[tier];
        const collected = state.collected.has(letter);
        const unlocked = tier <= highestUnlocked;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "map-island " + (collected ? "completed" : tier === currentTier ? "current" : unlocked ? "open" : "locked");
        button.disabled = !unlocked;
        button.setAttribute("aria-label", "Wyspa " + (tier + 1) + ", litera " + letter + (collected ? ", poznana" : unlocked ? ", odkryta" : ", zablokowana"));
        button.innerHTML = "<span class=\"map-island-number\">" + (tier + 1) + "</span><strong>" + letter + "</strong><small>" + (collected ? "POZNANA" : tier === currentTier ? "LEO TUTAJ" : unlocked ? "ODKRYTA" : "ZAMKNIĘTA") + "</small>";
        button.addEventListener("click", () => {
          ui.mapDetail.textContent = letter + " — " + letterLessons[letter][0] + ". " + (collected ? "Tę literę Leo już poznał!" : "To kolejna litera do odkrycia.");
          speakPolish(letter + ". " + letterLessons[letter][0], 0.72);
        });
        islands.appendChild(button);
      }
      section.append(heading, islands);
      ui.mapZones.appendChild(section);
    }
    ui.mapDetail.textContent = "Wybierz odkrytą wyspę, aby usłyszeć jej literę.";
    ui.mapDialog.hidden = false;
    ui.mapClose.focus();
  }

  function closeWorldMap() {
    if (state.mode !== "map") return;
    ui.mapDialog.hidden = true;
    state.mode = "playing";
    ui.mapToggle.focus();
  }

  function openDiscoveryAlbum() {
    if (state.mode !== "playing") return;
    state.mode = "album";
    ui.albumProgress.textContent = "Poznane litery: " + state.collected.size + "/32 · Słowa: " + state.collectedWords.size + "/4";
    ui.albumGrid.replaceChildren();
    for (const letter of alphabet) {
      const known = state.collected.has(letter);
      const [word, icon] = letterLessons[letter];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "album-entry " + (known ? "known" : "unknown");
      button.disabled = !known;
      button.setAttribute("aria-label", known
        ? letter + " jak " + word + ", odkryta"
        : "Litera " + letter + ", jeszcze nieodkryta");
      const symbol = document.createElement("strong");
      symbol.textContent = known ? letter : "·";
      const picture = known
        ? createLetterIcon(icon, word)
        : document.createElement("span");
      if (!known) picture.textContent = "DO ODKRYCIA";
      const caption = document.createElement("small");
      caption.textContent = known ? word : "DO ODKRYCIA";
      button.append(symbol, picture, caption);
      button.addEventListener("click", () => {
        ui.albumDetail.textContent = letter + " — " + word + ". Posłuchaj i powtórz!";
        speakPolish(letter + ". " + word, 0.72);
      });
      ui.albumGrid.appendChild(button);
    }
    ui.albumDetail.textContent = "Odkrywaj litery, aby zapełniać strony albumu.";
    ui.albumDialog.hidden = false;
  }

  function closeDiscoveryAlbum() {
    if (state.mode !== "album") return;
    ui.albumDialog.hidden = true;
    state.mode = "playing";
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function handleTalk() {
    if (state.mode !== "playing") return;
    const playerCenter = state.player.x + state.player.w / 2;
    if (isNearCat()) {
      openCatDialog();
      return;
    }
    if (activateNearbySwitch()) return;
    if (Math.abs(playerCenter - OWL_X) < 155) openOwlDialog();
  }
  // Support mouse, touch and keyboard-generated clicks.
  ui.talk.addEventListener("click", handleTalk);
  ui.mapToggle.addEventListener("click", openWorldMap);
  ui.albumToggle.addEventListener("click", openDiscoveryAlbum);
  ui.albumClose.addEventListener("click", closeDiscoveryAlbum);
  ui.mapClose.addEventListener("click", closeWorldMap);
  // Tapping the playfield near an NPC is an additional touch-friendly interaction.
  canvas.addEventListener("pointerup", () => {
    if (state.mode !== "playing") return;
    const playerCenter = state.player.x + state.player.w / 2;
    if (isNearCat()) openCatDialog();
    else if (activateNearbySwitch()) return;
    else if (Math.abs(playerCenter - OWL_X) < 155) openOwlDialog();
  });
  ui.owlListen.addEventListener("click", speakOwl);
  ui.owlClose.addEventListener("click", closeOwlDialog);
  ui.catListen.addEventListener("click", () => speakPolish(ui.catLine.textContent, 0.8));
  ui.catQuiz.addEventListener("click", startCatQuiz);
  ui.catClose.addEventListener("click", closeCatDialog);
  ui.matchClose.addEventListener("click", closeMatchingGame);
  document.getElementById("restart").addEventListener("click", reset);
  document.getElementById("sound-toggle").addEventListener("click", event => {
    state.muted = !state.muted;
    if (state.muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
    event.currentTarget.textContent = state.muted ? "🔇" : "🔊";
    event.currentTarget.setAttribute("aria-label",
      state.muted ? "Włącz dźwięk" : "Wyłącz dźwięk");
  });

  // Read-only browser-test diagnostics. Available only when explicitly opened with ?test=1.
  if (new URLSearchParams(window.location.search).get("test") === "1") {
    Object.defineProperty(window, "__smokLeoDebug", {
      configurable: false,
      value: () => ({
        mode: state.mode,
        owlMet: state.owlMet,
        lessonType: state.lessonType,
        iconCount: document.querySelectorAll(".letter-pictogram svg").length,
        livingWorldDecor: true,
        player: { ...state.player },
        cameraY: state.cameraY,
        collected: state.collected.size,
        tiers: [...heightPattern],
        tierGaps: [...TIER_GAPS],
        catTier: CAT_TIER,
        enemySpeedMultiplier: ENEMY_SPEED_MULTIPLIER,
        catPlatformY: CAT_PLATFORM_Y,
        gatePlatformY: GATE_PLATFORM_Y,
        letterCount: letters.length,
        islandCount: canopyIslands.length,
        zoneCount: 4,
        lettersPerTier: heightPattern.map((_, tier) => letters.filter(letter => letter.tier === tier).length),
        letterZones: letters.map(letter => letter.zone),
        letterPositions: letters.map(letter => ({ char: letter.char, tier: letter.tier, y: letter.y })),
        enemyCount: state.enemies.length,
        enemyTypes: state.enemies.map(enemy => enemy.type),
        enemyTiers: state.enemies.map(enemy => enemy.tier),
        explosionParticleCount: state.sparkles.filter(particle => particle.kind === "explosion").length,
        stunnedEnemies: state.enemies.filter(enemy => enemy.stunned > 0).length,
        defeatedEnemies: state.enemies.filter(enemy => enemy.defeated).length,
        sparkleCount: state.sparkles.length,
        leafTokens: 0,
        gameMode: state.gameMode,
        enemyHits: state.enemies.map(enemy => enemy.hits),
        fireballCount: state.fireballs.length,
        hazardGrace: state.hazardGrace,
        worldWidth: WORLD,
        topTierY: TOP_TIER_Y,
        islandXs: canopyIslands.map(platform => platform.x),
        platforms: platforms.map(platform => ({ ...platform })),
        switches: [...state.activatedSwitches]
      })
    });
    window.__smokLeoTestMoveJumpStick = (dx,dy) => { const rect=jumpThumb.parentElement.getBoundingClientRect(); moveJumpStick({clientX:rect.left+rect.width/2+dx,clientY:rect.top+rect.height/2+dy}); return state.jumpQueued; };
    window.__smokLeoTestQueueJump = () => { state.mode = "playing"; state.enemyHitCooldown = 600; state.hazardGrace = 600; state.player.x = 20; if (state.player.jumpsRemaining <= 0) return false; state.player.vy = -10.4; state.player.onGround = false; state.player.jumpsRemaining -= 1; state.jumpQueued = false; return true; };
    window.__smokLeoTestOpenMap = () => { openWorldMap(); return !ui.mapDialog.hidden; };
    window.__smokLeoTestOpenAlbum = () => { openDiscoveryAlbum(); return !ui.albumDialog.hidden; };
    window.__smokLeoTestCloseAlbum = () => { closeDiscoveryAlbum(); return ui.albumDialog.hidden; };
    window.__smokLeoTestOpenLetter = char => {
      const letter = letters.find(item => item.char === char);
      if (!letter) return false;
      state.mode = "playing";
      state.owlMet = true;
      openLetterTask(letter);
      return state.mode === "letter-task";
    };
    window.__smokLeoTestCloseLetter = () => {
      ui.letterDialog.hidden = true;
      state.activeLetter = null;
      state.mode = "playing";
      return true;
    };
    window.__smokLeoTestCloseMap = () => { closeWorldMap(); return ui.mapDialog.hidden; };
    window.__smokLeoTestHitEnemy = (enemyIndex, hits = 1) => {
      const enemy = state.enemies[enemyIndex];
      if (!enemy) return false;
      enemy.hits = hits;
      enemy.defeated = hits >= 2;
      enemy.stunned = hits === 1 ? 240 : 0;
      return true;
    };
    window.__smokLeoTestFireAtEnemy = enemyIndex => {
      const enemy = state.enemies[enemyIndex];
      if (!enemy || enemy.defeated) return false;
      state.fireballs.push({ x: enemy.x - 55, y: enemy.y, vx: 8.5, life: 30 });
      return true;
    };
    window.__smokLeoTestTouchEnemy = enemyIndex => {
      const enemy = state.enemies[enemyIndex];
      if (!enemy || enemy.defeated) return false;
      state.owlMet = true;
      state.enemyHitCooldown = 0;
      state.hazardGrace = 0;
      state.player = createPlayer(enemy.x - 20, enemy.y - 30);
      updateGuardians(1);
      return true;
    };
    window.__smokLeoTestHazard = tier => {
      if (!Number.isInteger(tier) || tier < 0 || tier >= heightPattern.length) return false;
      setbackAfterHazard(tier, "kolce");
      return true;
    };
    window.__smokLeoTestSpawnIsClear = () => {
      const tier = getCurrentTier();
      return !thornPatches.some(patch => patch.tier === tier &&
        state.player.x + state.player.w > patch.x - 22 &&
        state.player.x < patch.x + patch.w + 22);
    };
    window.__smokLeoTestOpenSwitch = id => {
      const item = forestSwitches.find(candidate => candidate.id === id);
      if (!item) return false;
      state.player.x = item.x - state.player.w / 2;
      state.player.y = item.platformY - state.player.h;
      state.player.onGround = true;
      state.camera = 0;
      state.cameraY = Math.max(-MAX_CAMERA_Y, Math.min(0,
        state.player.y + state.player.h / 2 - H * 0.58));
      return activateNearbySwitch();
    };
  }

  restoreProgress();
  const modeSelect = document.getElementById("mode-select");
  modeSelect.querySelectorAll("[data-mode]").forEach(button => {
    button.addEventListener("click", () => {
      state.gameMode = button.dataset.mode === "practice" ? "practice" : "adventure";
      state.mode = "playing";
      modeSelect.hidden = true;
      const fireButton = document.getElementById("rainbow-button");
      if (fireButton) fireButton.hidden = state.gameMode === "practice";
      ui.mission.textContent = state.gameMode === "practice"
        ? "Spokojna nauka: poznawaj litery we własnym tempie."
        : "Przygoda: znajdź Sową Olę i odkrywaj wyspy!";
    });
  });

  window.requestAnimationFrame(loop);
})();