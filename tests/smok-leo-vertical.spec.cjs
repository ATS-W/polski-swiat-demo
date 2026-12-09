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
    await page.waitForFunction(() => window.__smokLeoDebug().player.onGround);

    let state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.tiers.length, 11, "the route must have eleven distinct vertical tiers");
    assert.equal(state.letterCount, 32, "the climb must retain the full Polish alphabet");
    assert.ok(state.tiers.every((y, i, a) => i === 0 || y < a[i - 1]),
      "each tier must be higher than the previous one");
    assert.equal(state.platforms.length >= 60, true, "the route should contain a continuous platform chain");
    const route = state.platforms.filter(platform => platform.h <= 20).sort((a, b) => a.x - b.x);
    for (let i = 1; i < route.length; i++) {
      const previous = route[i - 1];
      const current = route[i];
      assert.ok(current.x <= previous.x + previous.w + 42,
        "every next platform must be reachable without a horizontal gap");
      assert.ok(Math.abs(current.y - previous.y) <= 90,
        "the vertical step between neighboring platforms must remain jumpable");
    }

    await page.keyboard.down("ArrowRight");
    await page.waitForTimeout(900);
    await page.keyboard.up("ArrowRight");
    await page.waitForFunction(() => !document.querySelector("#talk-button").hidden);
    await page.locator("#talk-button").click();
    await page.locator("#owl-dialog").waitFor({ state: "visible" });
    await page.locator("#owl-close").click();
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.owlMet, true, "the first Owl Ola encounter must unlock the alphabet");

    await page.keyboard.down("Space");
    await page.waitForTimeout(100);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.player.jumpsRemaining, 1, "first jump must consume one jump");
    await page.keyboard.up("Space");
    await page.waitForTimeout(80);

    await page.keyboard.down("Space");
    await page.waitForTimeout(100);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.equal(state.player.jumpsRemaining, 0, "second jump must be available in mid-air");
    assert.ok(state.player.vy < 0, "second jump must send Leo upward");
    await page.keyboard.up("Space");

    await page.waitForFunction(() => window.__smokLeoDebug().player.vy > 0, { timeout: 4000 });
    await page.keyboard.down("Space");
    await page.waitForTimeout(350);
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.ok(state.player.vy <= 4.25, "holding jump while falling must cap descent speed");
    assert.ok(state.player.y < 430, "Leo should still be airborne while gliding");
    await page.keyboard.up("Space");

    assert.equal(await page.evaluate(() => window.__smokLeoTestOpenSwitch("sun")), true,
      "approaching a forest station must open its matching challenge");
    await page.locator("#match-dialog").waitFor({ state: "visible" });
    assert.equal(await page.locator("#match-cards .match-card").count(), 6,
      "each forest challenge must contain three letter-picture pairs");
    await page.locator('.match-card[data-pair="A"]').first().click();
    await page.locator('.match-card[data-pair="B"]').last().click();
    await page.waitForFunction(() => document.querySelector("#match-feedback").textContent.includes("Spróbuj"),
      { timeout: 1500 });
    await page.waitForTimeout(700);
    for (const pair of ["A", "B", "C"]) {
      await page.locator('.match-card[data-pair="' + pair + '"][data-kind="letter"]').click();
      await page.locator('.match-card[data-pair="' + pair + '"][data-kind="picture"]').click();
    }
    await page.locator("#match-dialog").waitFor({ state: "hidden", timeout: 2500 });
    state = await page.evaluate(() => window.__smokLeoDebug());
    assert.ok(state.switches.includes("sun"),
      "the secret forest route must unlock only after all three pairs are matched");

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
    await mobilePage.waitForFunction(() => window.__smokLeoDebug().player.onGround);
    assert.equal(await mobilePage.locator("#jump-zone").isVisible(), true,
      "touch jump control must be visible on a phone-sized screen");
    await mobilePage.locator("#jump-zone").tap();
    await mobilePage.waitForFunction(() => window.__smokLeoDebug().player.jumpsRemaining === 1);
    await mobilePage.screenshot({ path: path.join(artifactDir, "vertical-mobile.png"), fullPage: true });
    assert.deepEqual(errors, [], "mobile browser must not produce runtime errors");
    await mobile.close();

    console.log("PASS: vertical tiers, Owl introduction, double jump, slow fall, and mobile jump control.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

// CI runner: Ubuntu 24.04 with Chromium.
