/* Shared UI steps: honour modal click protection and exercise the real actions. */
const assert = require('node:assert/strict');

async function waitUI(pg, clock = false) {
  if (clock) await pg.clock.runFor(700);
  else await pg.waitForTimeout(700);
}

async function clickUI(pg, selector, clock = false) {
  const button = pg.locator(selector).first();   // some screens repeat an action (the grid has Next at the top and the bottom)
  if (!(await button.count())) return false;
  // Virtual time must advance for transient notices to disappear.
  if (await pg.locator('.toast').count()) {
    if (clock) await pg.clock.runFor(2700);
    else await pg.waitForTimeout(2700);
  }
  // Keep mobile controls clear of the fixed bottom navigation.
  // A live screen can remove the button between the count above and here: then there is nothing to press (was a 30 s wait and a timeout).
  try { await button.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'center' }), undefined, { timeout: 2000 }); }
  catch (e) { if (!(await button.count())) return false; throw e; }
  try { await button.click({ timeout: 5000 }); }
  catch (e) {
    // A live screen (the race) re-renders every tick, so the button never looks "stable" to Playwright: press it in the page instead.
    if (!/not stable|detached|intercepts pointer/.test(String(e && e.message))) throw e;
    if (!(await pg.evaluate(sel => { const el = document.querySelector(sel); if (!el) return false; el.click(); return true; }, selector))) return false;
  }
  return true;
}

async function chooseStyle(pg, clock = false) {
  await waitUI(pg, clock);
  await pg.locator('[data-act=onb-style][data-v=casual]').click();
  assert.equal(await pg.evaluate('S.settings.style'), 'casual');
}

async function seasonIntro(pg, clock = false) {
  if (await pg.locator('[data-act=cm-ok]').count()) {
    await waitUI(pg, clock);
    await pg.locator('[data-act=cm-ok]').click();
  }
  if (await pg.locator('[data-act=pre-a]').count()) {
    await waitUI(pg, clock);
    await pg.locator('[data-act=pre-a]').first().click();
    await waitUI(pg, clock);
    await pg.locator('[data-act=pre-ok]').click();
  }
}

async function signOffer(pg, reserve = false, clock = false) {
  const season = await pg.evaluate('S.season');
  await pg.locator('[data-act=sign-pre][data-sit="' + (reserve ? 1 : 0) + '"]').first().click();
  await waitUI(pg, clock);
  await pg.locator('#modal [data-act=sign]').click();
  assert.equal(await pg.evaluate('S.season'), season + 1, 'sign advances one season');
  assert.equal(await pg.evaluate('!!S.sit'), reserve, 'correct contract type');
  assert.equal(await pg.locator('#modal .contract').count(), 0, 'signed contract must close');
  await seasonIntro(pg, clock);
  assert.equal(await pg.locator('#modal > *').count(), 0, 'season is ready to play');
}

/* Qualifying to the grid: play each session, or finish it, until "Next: strategy" shows. Sessions animate, so give each step time. */
async function throughQuali(pg, clock = false) {
  for (let i = 0; i < 40; i++) {
    if (await pg.locator('[data-act=q-next]').count()) return true;
    const fin = await pg.locator('[data-act=q-fin]').count(), play = await pg.locator('[data-act=q-play]').count();
    if (fin || play) await clickUI(pg, fin ? '[data-act=q-fin]' : '[data-act=q-play]', clock);
    if (clock) await pg.clock.runFor(1500); else await pg.waitForTimeout(1500);
  }
  return !!(await pg.locator('[data-act=q-next]').count());
}

module.exports = { assert, chooseStyle, seasonIntro, signOffer, waitUI, clickUI, throughQuali };
