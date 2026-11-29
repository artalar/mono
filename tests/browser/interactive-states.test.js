import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright';

async function snapshot(page, el) {
  const box = await el.boundingBox();
  return page.screenshot({ clip: { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 } });
}

const css = await readFile(new URL('../../mono.css', import.meta.url), 'utf8');

// Actual browser input is important: dispatchEvent does not activate CSS states.
test('interactive states remain visible in both opt-in modes and both palettes', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
    for (const scoped of [false, true]) {
      for (const dark of [false, true]) {
        const opt = scoped ? 'class="mono"' : '';
        await page.setContent(`<style>${css}
          body { padding: 30px; display: block !important; }
          * { transition: none !important; }
          .row { margin: 25px 0; }
          :root { --mono-main: ${dark ? '#eee' : '#111'}; --mono-back: ${dark ? '#111' : '#eee'}; }
        </style><body ${scoped ? '' : 'class="mono-all"'}>
          <div class="row"><a ${opt} href="#destination">A link</a></div>
          <div class="row"><button ${opt}>An action</button></div>
          <div class="row"><label>Check <input ${opt} type="checkbox"></label></div>
          <div class="row"><label>Choose <input ${opt} type="radio"></label></div>
          <div class="row"><label>Color <input ${opt} type="color" value="#777777"></label></div>
          <div class="row"><label>Range <input ${opt} type="range" value="50"></label></div>
          <details ${opt}><summary ${opt}>More information</summary>Details</details>
        </body>`);

        for (const selector of ['a', 'button', '[type=checkbox]', '[type=radio]', '[type=color]', '[type=range]', 'summary']) {
          const el = page.locator(selector);
          await page.mouse.move(780, 880);
          await el.evaluate(node => node.blur());
          const resting = await snapshot(page, el);
          await el.hover();
          const hovering = await snapshot(page, el);
          assert.notDeepEqual(hovering, resting, `${selector}: visible hover (${scoped}, ${dark})`);

          // Hold the pointer down without opening the native color chooser.
          await page.mouse.down();
          const pressed = await snapshot(page, el);
          assert.notDeepEqual(pressed, hovering, `${selector}: visible press (${scoped}, ${dark})`);
          await page.mouse.move(780, 880);
          await page.mouse.up();
          await el.evaluate(node => node.blur());
          // Move focus through the keyboard, including the range's own thumb ring.
          await el.focus();
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          assert.equal(await el.evaluate(node => node.matches(':focus-visible')), true, `${selector}: keyboard focus`);
          if (selector !== '[type=range]') {
            assert.notEqual(await el.evaluate(node => getComputedStyle(node).outlineStyle), 'none', `${selector}: focus outline`);
          }
          if (selector === '[type=range]') {
            await el.evaluate(node => { node.value = '50'; });
            const box = await el.boundingBox();
            const thumbClip = { x: box.x + box.width / 2 - 20, y: box.y + box.height / 2 - 20, width: 40, height: 40 };
            const focused = await page.screenshot({ clip: thumbClip });
            await el.evaluate(node => node.blur());
            assert.notDeepEqual(focused, await page.screenshot({ clip: thumbClip }), 'range thumb responds to keyboard focus');
            await el.focus();
            const before = Number(await el.inputValue());
            await page.keyboard.press('ArrowRight');
            assert.equal(Number(await el.inputValue()), before + 1, 'range supports native keyboard adjustment');
          }
        }
        for (const el of await page.locator('button, input').all()) {
          await el.evaluate(node => { node.disabled = true; node.blur(); });
          await page.mouse.move(780, 880);
          const resting = await snapshot(page, el);
          await el.hover({ force: true });
          assert.deepEqual(await snapshot(page, el), resting, 'disabled control must not respond to hover');
          assert.equal(await el.evaluate(node => getComputedStyle(node).cursor), 'not-allowed');
          const checked = await el.evaluate(node => node.checked);
          await page.mouse.down();
          assert.deepEqual(await snapshot(page, el), resting, 'disabled control must not respond to press');
          await page.mouse.up();
          assert.equal(await el.evaluate(node => node.checked), checked);
        }
      }
    }
  } finally {
    await browser.close();
  }
});
