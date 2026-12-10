const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const artifactDir = path.join(process.cwd(), "artifacts");
  fs.mkdirSync(artifactDir, { recursive: true });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => localStorage.clear());
    await page.goto("http://127.0.0.1:4173/games/platformer/vertical/index.html?test=1");
    await page.waitForFunction(() => typeof window.__smokLeoDebug === "function");
    await page.locator("#mode-select [data-mode=\"adventure\"]").click();
    await page.waitForFunction(() => window.__smokLeoDebug().player.onGround);
    const desktopFit = await page.locator(".stage-wrap").evaluate(el => { const r=el.getBoundingClientRect(); return {ratio:r.width/r.height,width:r.width,height:r.height,fit:getComputedStyle(el.querySelector("canvas")).objectFit}; });
    assert.ok(Math.abs(desktopFit.ratio - 16/9) < 0.04, "Level 1 stage must preserve its 16:9 canvas ratio on desktop");
    assert.equal(desktopFit.fit, "contain", "Level 1 must never stretch its canvas");

    let state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.tiers.length, 32, "the route must have thirty-two distinct vertical tiers");
    assert.equal(state.letterCount, 32, "the climb must retain the full Polish alphabet");
    assert.ok(state.lettersPerTier.every(count => count === 1), "each island must carry exactly one letter");
    assert.equal(state.lettersPerTier.reduce((sum, count) => sum + count, 0), 32);
    assert.equal(state.islandCount, 32, "each Polish letter must have its own island");
    assert.equal(state.zoneCount, 4, "the alphabet route must have four themed zones");
    assert.deepEqual([0,1,2,3].map(zone => state.letterZones.filter(value => value === zone).length), [8,8,8,8]);
    assert.ok(state.letterPositions.every(letter =>
      Math.abs(letter.y - (state.tiers[letter.tier] + 5)) < 0.01),
      "each collectible must float directly above its own island, not between islands");
    assert.equal(state.enemyCount, 12, "twelve guardians should protect the climbing route");
    assert.equal(state.enemyTypes[0], "glutek", "the first forest guardian must be Leśny Glutek");
    assert.equal(state.enemyTypes.filter(type => type === "smok").length, 7, "the seven classic red dragons must remain");
    assert.equal(state.enemyTypes.filter(type => type === "nietoperz").length, 2, "two fluttering bats should guard upper islands");
    assert.equal(state.enemyTypes.filter(type => type === "pszczola").length, 2, "two zig-zag bees should guard upper islands");
    assert.equal(state.catTier, 5, "Kropka should be moved much lower, about 80 percent down from the summit");
    assert.equal(state.enemySpeedMultiplier, 0.6, "all guardian movement should be reduced by forty percent");
    const catDepth = (state.catPlatformY - state.gatePlatformY) / (456 - state.gatePlatformY);
    assert.ok(catDepth > 0.78 && catDepth < 0.86, "Kropka should stand about eighty percent below the top");
    assert.ok(state.tierGaps.every((gap, i, all) => i === 0 || gap !== all[i - 1]),
      "vertical island gaps should vary instead of repeating one fixed distance");
    assert.ok(new Set(state.tierGaps).size >= 8, "the climb should use a visibly varied range of island spacing");
    assert.equal(state.defeatedEnemies, 0, "guardians begin undefeated");
    assert.ok(state.tiers.every((y, i, a) => i === 0 || y < a[i - 1]),
      "each tier must be higher than the previous one");
    assert.equal(state.platforms.filter(platform => platform.island).length, 32, "the world must contain thirty-two broad canopy islands");
    assert.ok(state.platforms.length < 40, "the route should use broad islands, not narrow secret-path chains");
    assert.equal(state.worldWidth, 960, "the route should stay within one screen horizontally");
    assert.ok(state.topTierY < -2500, "the route must climb through a tall vertical world");
    assert.ok(state.islandXs.some((x, i, a) => i > 0 && x !== a[i - 1]),
      "islands should alternate lanes while the route advances upward");

    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(900);
    await page.keyboard.up("ArrowRight");
    await page.waitForFunction(() => !document.querySelector("#talk-button").hidden);
    await page.locator("#talk-button").click();
    await page.locator("#owl-dialog").waitFor({ state: "visible" });
    assert.equal(
      await page.locator("#owl-line").textContent(),
      "Witaj, Leo! Jestem Sowa Ola i pomogę ci poznać polski alfabet. Na każdej wyspie czeka litera. Podejdź do niej, posłuchaj jej brzmienia i wybierz właściwą literę. Uważaj na przeszkody, a gdy spotkasz strażnika, użyj tęczowego ognia. Powodzenia!"
    );
    await page.locator("#owl-listen").click();
    await page.locator("#owl-close").click();
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.owlMet, true, "the first Owl Ola encounter must unlock the alphabet");
    assert.equal(state.livingWorldDecor, true, "the forest must include animated ambient life");
    assert.equal(await page.evaluate(() => window.__smokLeoTestOpenAlbum()), true,
      "the discovery album must open from the HUD");
    assert.equal(await page.locator("#album-grid .album-entry").count(), 32,
      "the album must contain one entry for every Polish letter");
    assert.equal(await page.locator("#album-grid .album-entry.known").count(), 0,
      "undiscovered letters must not appear as completed album entries");
    assert.equal(await page.evaluate(() => window.__smokLeoTestCloseAlbum()), true);
    assert.equal(await page.evaluate(() => window.__smokLeoTestOpenLetter("A")), true);
    assert.equal(await page.locator("#letter-example .letter-pictogram svg").count(), 1,
      "the letter lesson may show a picture-word example as a learning cue");
    const polishAlphabet = [..."AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ"];
    for (const char of polishAlphabet) {
      assert.equal(await page.evaluate(value => window.__smokLeoTestOpenLetter(value), char), true,
        "every Polish alphabet letter must open its lesson");
      assert.equal(await page.evaluate(() => window.__smokLeoDebug().lessonType), 0,
        "every Level 1 task must use letter recognition only");
      assert.equal(await page.locator("#letter-answers button").count(), 3);
      const choices = await page.locator("#letter-answers button").allTextContents();
      assert.ok(choices.every(choice => /^[AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ]$/.test(choice.trim())),
        "Level 1 answer choices must always be single Polish letters, never words or syllables");
      await page.evaluate(() => window.__smokLeoTestCloseLetter());
    }

    await page.keyboard.press("q");
    await page.waitForFunction(() => window.__smokLeoDebug().fireballCount > 0, { timeout: 1500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.ok(state.fireballCount > 0, "Q must fire a forward rainbow shot after meeting Ola");
    assert.equal(await page.evaluate(() => window.__smokLeoTestFireAtEnemy(0)), true);
    await page.waitForFunction(() => window.__smokLeoDebug().enemyHits[0] === 1, { timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.defeatedEnemies, 0, "one real projectile hit must only stun a guardian");
    assert.match(await page.locator("#mission").textContent(), /Glutek jest oszołomiony/,
      "the first hit on Leśny Glutek must show its own Polish feedback");
    assert.equal(await page.evaluate(() => window.__smokLeoTestFireAtEnemy(0)), true);
    await page.waitForFunction(() => window.__smokLeoDebug().defeatedEnemies === 1, { timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.enemyHits[0], 2, "a second real projectile must hit a stunned guardian");
    assert.equal(state.defeatedEnemies, 1, "two real hits must remove a guardian");
    assert.match(await page.locator("#mission").textContent(), /Glutek rozpłynął się/,
      "the second hit must remove Leśny Glutek with its own feedback");
    assert.ok(state.sparkleCount >= 20, "defeating Glutek must create a burst of green sparkles");
    assert.equal(state.leafTokens, 0, "defeating guardians must never grant collectible rewards");
    assert.doesNotMatch(await page.locator("#mission").textContent(), /Liść odwagi|nagrod/,
      "guardian defeat must not announce a kill reward");

    assert.equal(await page.evaluate(() => window.__smokLeoTestFireAtEnemy(2)), true);
    await page.waitForFunction(() => window.__smokLeoDebug().enemyHits[2] === 1, { timeout: 2500 });
    assert.equal(await page.evaluate(() => window.__smokLeoTestFireAtEnemy(2)), true);
    await page.waitForFunction(() => window.__smokLeoDebug().enemyHits[2] === 2, { timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.ok(state.explosionParticleCount >= 30, "defeated red dragons should burst into colorful particles");

    assert.equal(await page.evaluate(() => window.__smokLeoTestTouchEnemy(1)), true);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.player.y, state.platforms.find(p => p.island && p.y === state.tiers[3] + 43).y - state.player.h,
      "actual guardian contact on tier six must move Leo down three islands to tier three");
    assert.equal(await page.evaluate(() => window.__smokLeoTestHazard(8)), true);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.player.y, state.platforms.find(p => p.island && p.y === state.tiers[5] + 43).y - state.player.h,
      "a thorn hit on tier eight must send Leo down three islands to tier five");
    assert.equal(await page.evaluate(() => window.__smokLeoTestHazard(4)), true);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(await page.evaluate(() => window.__smokLeoTestSpawnIsClear()), true,
      "after a thorn hit on tier four, Leo must spawn outside the thorn patch on target tier one");
    assert.ok(state.hazardGrace >= 170,
      "the respawn grace period must be long enough to leave the landing area safely");

    assert.equal(await page.evaluate(() => window.__smokLeoTestQueueJump()), true);
    await page.waitForFunction(() => {
      const player = window.__smokLeoDebug().player;
      return !player.onGround && player.jumpsRemaining === 1;
    }, null, { timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.player.jumpsRemaining, 1, "first jump must consume one jump");
    assert.equal(await page.evaluate(() => window.__smokLeoTestQueueJump()), true);
    await page.waitForFunction(() => window.__smokLeoDebug().player.jumpsRemaining === 0,
      null, { timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.player.jumpsRemaining, 0, "second jump must be available in mid-air");
    assert.ok(state.player.vy < 0, "second jump must send Leo upward");

    await page.waitForFunction(() => window.__smokLeoDebug().player.vy > 0, null, { timeout: 4000 });
    await page.keyboard.down("Space");
    await page.waitForTimeout(350);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.ok(state.player.vy <= 4.25, "holding jump while falling must cap descent speed");
    assert.ok(state.player.y < 430, "Leo should still be airborne while gliding");
    await page.keyboard.up("Space");

    assert.equal(await page.evaluate(() => window.__smokLeoTestOpenMap()), true, "the world map must open");
    assert.equal(await page.locator("#world-map-zones .map-zone").count(), 4, "the map must show four themed zones");
    assert.equal(await page.locator("#world-map-zones .map-island").count(), 32, "the map must show all 32 islands");
    assert.equal(await page.evaluate(() => window.__smokLeoTestCloseMap()), true, "the world map must close");

    assert.equal(await page.evaluate(() => window.__smokLeoTestOpenSwitch("sun")), true,
      "approaching a forest station must open its matching challenge");
    await page.locator("#match-dialog").waitFor({ state: "visible" });
    assert.equal(await page.locator("#match-cards .match-card").count(), 6,
      "each letter-search station must offer six letter choices");
    assert.equal(await page.locator("#match-title").textContent(), "Leśna misja");
    assert.equal(await page.locator("#match-prompt").textContent(), "Szukamy: A");
    assert.equal(await page.locator(".match-card small").count(), 0,
      "letter choices should not repeat the word 'LITERA' under every symbol");
    assert.equal(await page.locator('.match-card[aria-label="Wybierz znak A"]').count(), 1);
    await page.locator('.match-card:not([data-letter="A"])').first().click();
    await page.waitForFunction(() => document.querySelector("#match-feedback").textContent.includes("nie ten znak"));
    await page.locator('.match-card[data-letter="A"]').click();
    await page.waitForFunction(() => document.querySelector("#match-prompt").textContent === "Szukamy: B");
    await page.locator('.match-card[data-letter="B"]').click();
    await page.waitForFunction(() => document.querySelector("#match-prompt").textContent === "Szukamy: C");
    await page.locator('.match-card[data-letter="C"]').click();
    await page.locator("#match-dialog").waitFor({ state: "hidden", timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.ok(state.switches.includes("sun"),
      "the island station must register completion only after all three letters are found");
    assert.ok(state.cameraY < 0, "the camera must follow Leo upward to higher islands");

    await page.screenshot({ path: path.join(artifactDir, "vertical-desktop.png"), fullPage: true });
    assert.deepEqual(errors, [], "the game must not produce browser runtime errors");
    await context.close();

    const mobile = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true
    });
    const mobilePage = await mobile.newPage();
    mobilePage.on("pageerror", error => errors.push(error.message));
    await mobilePage.addInitScript(() => localStorage.clear());
    await mobilePage.goto("http://127.0.0.1:4173/games/platformer/vertical/index.html?test=1");
    await mobilePage.waitForFunction(() => typeof window.__smokLeoDebug === "function");
    const mobileFit = await mobilePage.locator(".stage-wrap").evaluate(el => { const r=el.getBoundingClientRect(); return {ratio:r.width/r.height,width:r.width,height:r.height,fit:getComputedStyle(el.querySelector("canvas")).objectFit}; });
    assert.ok(mobileFit.width > 300 && mobileFit.height > 200, "Level 1 must use the available landscape phone viewport");
    assert.equal(mobileFit.fit, "contain", "mobile layout must not stretch Level 1");
    await mobilePage.locator("#mode-select [data-mode=\"practice\"]").click();
    await mobilePage.waitForFunction(() => window.__smokLeoDebug().player.onGround);
    assert.equal(await mobilePage.locator("#jump-zone").isVisible(), true,
      "touch jump control must be visible on a phone-sized screen");
    assert.equal(await mobilePage.locator("#drop-button").count(), 1,
      "mobile descent must remain available as a separate button");
    await mobilePage.locator("#jump-button").click();
    await mobilePage.waitForFunction(() => window.__smokLeoDebug().player.jumpsRemaining === 1,
      "pressing the jump button must trigger a jump");
    const rightJump = await mobilePage.evaluate(() => window.__smokLeoTestPressJump("right"));
    assert.ok(rightJump.vx > 0 && rightJump.face === 1,
      "Leo must jump to the right while moving right");
    const leftJump = await mobilePage.evaluate(() => window.__smokLeoTestPressJump("left"));
    assert.ok(leftJump.vx < 0 && leftJump.face === -1,
      "Leo must jump to the left while moving left");
    await mobilePage.waitForFunction(() => window.__smokLeoDebug().player.jumpsRemaining === 1);
    await mobilePage.screenshot({ path: path.join(artifactDir, "vertical-mobile.png"), fullPage: true });
    await mobilePage.evaluate(() => window.__smokLeoTestOpenMap());
    const mapReturn = mobilePage.locator("#map-close");
    await mapReturn.waitFor({ state: "visible" });
    const mapBox = await mapReturn.boundingBox();
    const stageBox = await mobilePage.locator(".stage-wrap").boundingBox();
    assert.ok(mapBox && stageBox && mapBox.y >= stageBox.y &&
      mapBox.y + mapBox.height <= stageBox.y + stageBox.height + 1,
      "map return button must remain visible inside the portrait game viewport");
    assert.equal(await mobilePage.locator("#world-map-zones .map-zone").count(), 4);
    await mapReturn.tap();
    assert.equal(await mobilePage.locator("#map-dialog").isVisible(), false,
      "the map return button must close the map on touch devices");
    assert.deepEqual(errors, [], "mobile browser must not produce runtime errors");
    await mobile.close();

    const levelTwo = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const levelTwoPage = await levelTwo.newPage();
    levelTwoPage.on("pageerror", error => errors.push(error.message));
    await levelTwoPage.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("smokLeoLevelProgressV1", JSON.stringify({ level1Completed: true, unlockedLevel: 2 }));
    });
    await levelTwoPage.goto("http://127.0.0.1:4173/games/platformer/vertical/level2.html");
    await levelTwoPage.waitForFunction(() => typeof window.__smokLeoLevel2Test === "object");
    await levelTwoPage.locator("#mode-select").waitFor({ state: "visible" });
    assert.equal(await levelTwoPage.locator("#intro").isVisible(), false,
      "level 2 must first show the same mode-selection screen as level 1");
    await levelTwoPage.locator("#mode-select [data-mode=\"adventure\"]").tap();
    await levelTwoPage.waitForFunction(() => window.__smokLeoLevel2Test.debug().mode === "playing");
    assert.equal(await levelTwoPage.locator("#intro").isVisible(), false,
      "level 2 must start directly after the same mode choice as level 1");
    assert.equal(await levelTwoPage.locator("#word-count").count(), 0,
      "the four end-of-level word cards and their counter must be removed");
    const levelTwoCanvas = await levelTwoPage.locator("#game").evaluate(el => [el.width, el.height]);
    assert.deepEqual(levelTwoCanvas, [960, 540], "level 2 must use the same 16:9 canvas dimensions as level 1");
    assert.equal(await levelTwoPage.locator("#game").evaluate(el => getComputedStyle(el).objectFit), "contain",
      "level 2 must preserve its portrait canvas without stretching");
    assert.equal(await levelTwoPage.locator(".touch-caption").count(), 0,
      "level 2 must not show text labels on the touch controls");
    assert.equal(await levelTwoPage.locator("#rainbow-button").evaluate(el => el.parentElement.id), "touch-layer",
      "level 2 must use the same touch-control layer structure as level 1");
    const sharedPhoneFrame = await levelTwoPage.locator(".stage-wrap").evaluate(el => {
      const r=el.getBoundingClientRect(); return {width:r.width,height:r.height};
    });
    assert.ok(sharedPhoneFrame.width > 250 && sharedPhoneFrame.height > 400,
      "the level 2 mobile game area must use the available phone viewport");
    await levelTwoPage.setViewportSize({ width: 844, height: 390 });
    const levelTwoLandscape = await levelTwoPage.locator(".stage-wrap").evaluate(el => { const r=el.getBoundingClientRect(); return {ratio:r.width/r.height,height:r.height,width:r.width}; });
    assert.ok(levelTwoLandscape.height > 200 && levelTwoLandscape.width >= 300,
      "level 2 must use the same full-width mobile game frame in landscape orientation");
    await levelTwoPage.setViewportSize({ width: 390, height: 844 });
    const verticalState = await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.debug());
    assert.equal(verticalState.platformCount, 27, "level 2 must have a ground platform, twenty-four main islands and two secret side islands");
    assert.deepEqual(verticalState.zoneNames, ["Leśna Polana","Jezioro Słów","Chmurne Szczyty","Zamek Opowieści"], "level 2 must contain four visually distinct themed regions");
    assert.equal(verticalState.hazardCount, 4, "level 2 must include four avoidable obstacles");
    assert.deepEqual(verticalState.hazardTypes, ["thorns","geyser","wind","crystal"], "each themed region must use its own obstacle type");
    assert.deepEqual(verticalState.hazardTypes, ["thorns","geyser","wind","crystal"], "each themed region must use its own obstacle type");
    assert.equal(verticalState.milestoneEvery, 6, "level 2 must schedule a milestone trial after each six completed words");
    assert.equal(verticalState.mainIslandCount, 24, "level 2 must contain twenty-four main climbing islands");
    assert.equal(verticalState.gateBaseY, verticalState.topPlatformY, "the exit gate must stand directly on the top island");
    assert.equal(verticalState.secretIslandCount, 2, "two optional secret islands must be available for Kropka's side quest");
    assert.equal(verticalState.cardCount, 24, "level 2 must contain twenty-four picture-and-syllable learning cards");
    assert.equal(verticalState.enemyCount, 12, "level 2 must reuse the twelve guardians from level 1");
    assert.deepEqual(verticalState.enemyTypes.slice().sort(), ["glutek","smok","smok","smok","smok","smok","smok","smok","nietoperz","nietoperz","pszczola","pszczola"].sort(), "level 2 must use the same guardian types as level 1");
    assert.equal(await levelTwoPage.locator("#talk-button").count(), 1, "Kropka interaction button must be present");
    assert.equal(await levelTwoPage.locator("#cat-dialog").count(), 1, "Kropka side-quest dialogue must be present");
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.talkToKropka()), true, "Leo must be able to start Kropka's side quest");
    assert.match(await levelTwoPage.locator("#cat-text").textContent(), /trzy magiczne nutki/);
    await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.closeCatDialog());
    for (const noteIndex of [0,1,2]) assert.equal(await levelTwoPage.evaluate(index => window.__smokLeoLevel2Test.collectSecretNote(index), noteIndex), true);
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.talkToKropka()), true);
    assert.match(await levelTwoPage.locator("#cat-text").textContent(), /wszystkie trzy nutki/);
    await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.closeCatDialog());
    assert.equal((await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.debug())).catReward, true, "Kropka must grant the side-quest reward after all notes are returned");
    assert.deepEqual(verticalState.controls, { joystick: true, jump: true, jumpButton: true, drop: true, fire: true },
      "level 2 must use the same joystick, jump and rainbow controls as level 1");
    assert.deepEqual([verticalState.player.w, verticalState.player.h], [42, 48], "Leo must keep the same gameplay proportions as level 1");
    assert.equal(verticalState.jumpImpulse, -10.4, "level 2 must use the exact same jump impulse as level 1");
    assert.equal(verticalState.gravity, 0.48, "level 2 must use the exact same gravity as level 1");
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.openQuiz(0)), true,
      "the first picture-and-syllable challenge must open");
    assert.equal(await levelTwoPage.locator("#rainbow-button").count(), 1,
      "the first-level rainbow action button must be present in level 2");
    assert.equal(await levelTwoPage.locator("#jump-button").count(), 1,
      "the separate jump button must be present in level 2");
    assert.equal(await levelTwoPage.locator("#drop-button").count(), 1,
      "the separate mobile descent button must be present in level 2");
    const levelTwoRightJump = await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.testJump("right"));
    assert.ok(levelTwoRightJump.vx > 0 && levelTwoRightJump.face === 1,
      "level 2 Leo must jump to the right while moving right");
    const levelTwoLeftJump = await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.testJump("left"));
    assert.ok(levelTwoLeftJump.vx < 0 && levelTwoLeftJump.face === -1,
      "level 2 Leo must jump to the left while moving left");
    assert.equal(await levelTwoPage.locator("#answers .answer").count(), 2,
      "the first learning stage must offer two picture-choice cards");
    assert.equal(await levelTwoPage.locator("#answers .answer-art svg").count(), 2,
      "the first two picture cards must show their vector illustrations");
    assert.equal(await levelTwoPage.locator("#answers .answer").first().isVisible(), true,
      "picture cards must be visible above the game canvas");
    assert.equal(await levelTwoPage.locator("#learning-letter").count(), 0,
      "Level 2 must not display a letter-choice task marker");
    assert.match(await levelTwoPage.locator(".collect-counter").textContent(), /📖/,
      "Level 2 progress must be presented as collected words, not letters");
    assert.match(await levelTwoPage.locator("#quiz-prompt").textContent(), /wybierz właściwe słowo/i);
    assert.deepEqual((await levelTwoPage.locator("#answers .answer span:not(.answer-art)").allTextContents()).sort(), ["ekran","radio"].sort(),
      "Level 2 first-stage choices must be words, not letters");
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.openQuiz(6)), true);
    assert.match(await levelTwoPage.locator("#quiz-prompt").textContent(), /wybierz właściwe słowo/i);
    assert.deepEqual((await levelTwoPage.locator("#answers .answer span:not(.answer-art)").allTextContents()).sort(), ["ryby","żaby"].sort(),
      "the Y card must ask the learner to choose a complete word");
    await levelTwoPage.getByRole("button", { name: "ryby", exact: true }).click();
    await levelTwoPage.waitForFunction(() => document.querySelector("#quiz-prompt").textContent === "Ułóż słowo: RYBY");
    await levelTwoPage.locator("#quiz").evaluate(el => { el.hidden = true; });
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.openQuiz(7)), true);
    assert.match(await levelTwoPage.locator("#quiz-prompt").textContent(), /wybierz właściwe słowo/i);
    assert.deepEqual((await levelTwoPage.locator("#answers .answer span:not(.answer-art)").allTextContents()).sort(), ["mydło","ryby"].sort());
    await levelTwoPage.locator("#quiz").evaluate(el => { el.hidden = true; });
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.openQuiz(0)), true);
    await levelTwoPage.getByRole("button", { name: "ekran", exact: true }).click();
    await levelTwoPage.waitForFunction(() => document.querySelector("#quiz-prompt").textContent === "Ułóż słowo: EKRAN");
    assert.equal(await levelTwoPage.locator("#answers .answer").count(), 4,
      "the syllable stage must render all four prepared syllable cards");
    assert.equal(await levelTwoPage.locator("#answers .answer").first().isVisible(), true,
      "syllable cards must remain visible on the portrait screen");
    await levelTwoPage.getByRole("button", { name: "E", exact: true }).click();
    await levelTwoPage.getByRole("button", { name: "KRAN", exact: true }).click();
    await levelTwoPage.waitForFunction(() => document.querySelector("#quiz").hidden);
    const levelTwoState = await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.debug());
    assert.equal(levelTwoState.completed, 1, "the first syllable word must be completed from prepared choices");
    for (const extraCardIndex of [1, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]) {
      assert.equal(await levelTwoPage.evaluate(index => window.__smokLeoLevel2Test.openQuiz(index), extraCardIndex), true,
        "each additional learning card must open");
      const expectedChoices = extraCardIndex < 8 ? 2 : extraCardIndex < 16 ? 3 : 4;
      assert.equal(await levelTwoPage.locator("#answers .answer").count(), expectedChoices,
        "word-choice difficulty must grow from two to three and then four options");
      assert.equal(await levelTwoPage.locator("#answers .answer-art svg").count(), expectedChoices,
        "every word option must display its matching vector illustration");
      assert.match(await levelTwoPage.locator("#quiz-prompt").textContent(), /wybierz właściwe słowo/i,
        "every Level 2 card must consistently ask for a word");
      assert.equal(await levelTwoPage.locator("#learning-letter").count(), 0,
        "no Level 2 card may display a letter-choice marker");
      const wordLabels = await levelTwoPage.locator("#answers .answer span:not(.answer-art)").allTextContents();
      assert.ok(wordLabels.every(label => /^[A-ZĄĆĘŁŃÓŚŹŻa-ząćęłńóśźż]+$/.test(label.trim())),
        "Level 2 picture choices must be complete words, never isolated letters");
      await levelTwoPage.locator("#quiz").evaluate(el => { el.hidden = true; });
    }
    assert.equal(await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.startMilestone()), true, "the six-word milestone trial must open");
    assert.equal(await levelTwoPage.locator("#answers .answer").count(), 3, "each milestone step must show three illustrated word choices");
    for (const word of ["elf","iskra","ucho"]) {
      await levelTwoPage.getByRole("button", { name: word, exact: true }).click();
      if (word !== "ucho") await levelTwoPage.waitForTimeout(400);
    }
    await levelTwoPage.getByRole("button", { name: /Kontynuuj wyprawę/ }).click();
    assert.equal((await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.debug())).mode, "playing", "passing the milestone must resume the adventure");
    const hitResult = await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.testTouchEnemy(0));
    assert.equal(hitResult.tier, 0, "an enemy collision must send Leo back exactly three islands to the last safe checkpoint");
    const postHitState = await levelTwoPage.evaluate(() => window.__smokLeoLevel2Test.debug());
    assert.ok(postHitState.enemyGrace >= 140,
      "level 2 must protect Leo after a checkpoint respawn so the same enemy cannot hit him again immediately");
    await levelTwoPage.screenshot({ path: path.join(artifactDir, "level-two-mobile.png"), fullPage: true });
    assert.deepEqual(errors, [], "the second level must not produce browser runtime errors");
    await levelTwo.close();

    const resumeContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const resumePage = await resumeContext.newPage();
    await resumePage.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("smokLeoLevelProgressV1", JSON.stringify({ level1Completed: true, unlockedLevel: 2 }));
      localStorage.setItem("smokLeoLevel2ProgressV6", JSON.stringify({ completed: 6, checkpointTier: 6, checkpointX: 650, checkpointY: 127, letters: ["e-ekran","e-elf","i-igla","i-iskra","u-ul","u-ucho"], milestones: [] }));
    });
    await resumePage.goto("http://127.0.0.1:4173/games/platformer/vertical/level2.html");
    await resumePage.waitForFunction(() => typeof window.__smokLeoLevel2Test === "object");
    await resumePage.locator("#mode-select [data-mode=\"adventure\"]").tap();
    await resumePage.waitForFunction(() => window.__smokLeoLevel2Test.debug().mode === "milestone");
    for (const word of ["elf","iskra","ucho"]) {
      await resumePage.getByRole("button", { name: word, exact: true }).click();
      if (word !== "ucho") await resumePage.waitForTimeout(400);
    }
    await resumePage.getByRole("button", { name: /Kontynuuj wyprawę/ }).click();
    const savedMilestones = await resumePage.evaluate(() => JSON.parse(localStorage.getItem("smokLeoLevel2ProgressV6")).milestones);
    assert.deepEqual(savedMilestones, [6], "passing a milestone must be saved so it is not repeated after reload");
    await resumeContext.close();

    console.log("PASS: level 1 regression checks, four level-2 regions, four obstacle types, milestone trials, saved milestone progress, shared controls, word cards, guardians and Kropka side quest.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

// CI runner: Ubuntu 24.04 with Chromium.
