// 機内手帳：公開済み記事に見出し画像だけを足す（本文・題名には触れない）。公開画面の更新は note-publish.mjs --update。
//   node scripts/note-volo-header.mjs <画像> [--shot <保存先.png>]
import { chromium } from 'playwright';
import { resolve } from 'node:path';
const image = resolve(process.argv[2]);
const shot = process.argv.includes('--shot') ? process.argv[process.argv.indexOf('--shot') + 1] : null;
const browser = await chromium.launch({ headless: false, channel: 'chrome', ignoreDefaultArgs: ['--enable-automation'], args: ['--disable-blink-features=AutomationControlled'] });
const ctx = await browser.newContext({ storageState: 'secrets/note-state.json', locale: 'ja-JP', viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
await page.goto('https://editor.note.com/notes/n223118cb71c6/edit/');
if (page.url().includes('login')) { console.log('LOGIN_REQUIRED'); await browser.close(); process.exit(4); }
await page.getByPlaceholder('記事タイトル').waitFor({ timeout: 60000 });
await page.waitForTimeout(12000);
const outside = async () => (await page.locator('img').count()) - (await page.locator('[contenteditable="true"] img').count());
console.log('header imgs before:', await outside());
if ((await outside()) === 0) {
  const r = await page.evaluate(() => { const e = [...document.querySelectorAll('button')].find((b) => { const q = b.getBoundingClientRect(); return !b.textContent.trim() && !b.getAttribute('aria-label') && Math.round(q.width) === 40 && Math.round(q.height) === 40 && q.top > 60 && q.top < 200; }); if (!e) return null; const q = e.getBoundingClientRect(); return [q.x + 20, q.y + 20]; });
  if (!r) { console.log('UPLOAD_BUTTON_NOT_FOUND'); if (shot) await page.screenshot({ path: shot }); await browser.close(); process.exit(5); }
  await page.mouse.click(r[0], r[1]);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByText('画像をアップロード').click()]);
  await chooser.setFiles(image);
  await page.waitForTimeout(3500);
  await page.getByRole('button', { name: '保存', exact: true }).click({ timeout: 30000 });
  await page.waitForTimeout(4000);
}
console.log('header imgs after:', await outside());
if (shot) await page.screenshot({ path: shot });
await browser.close();
