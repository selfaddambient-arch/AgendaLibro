// 機内手帳：本文末尾のURL 2本を、同じURLへのリンクにする（表示の文字はURLのまま）。公開は note-publish.mjs --update。
//   node scripts/note-volo-link.mjs [--save]   （--save なしは編集画面で付けて結果を出すだけ。一時保存しない）
//   公開：NOMAG=1 TAGS='[]' KEY=n223118cb71c6 node scripts/note-publish.mjs volo --update
import { chromium } from 'playwright';
const KEY = 'n223118cb71c6';
const URLS = ['https://line.me/R/ti/p/%40607kvhyo', 'https://bontallc.com/agenda/volo'];
const save = process.argv.includes('--save');
const browser = await chromium.launch({ headless: false, channel: 'chrome', ignoreDefaultArgs: ['--enable-automation'], args: ['--disable-blink-features=AutomationControlled'] });
const ctx = await browser.newContext({ storageState: 'secrets/note-state.json', locale: 'ja-JP', viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
await page.goto(`https://editor.note.com/notes/${KEY}/edit/`);
await page.getByPlaceholder('記事タイトル').waitFor({ timeout: 60000 }).catch(() => {});
if (!page.url().includes('editor.note.com/notes')) { console.log('LOGIN_NG', page.url()); await browser.close(); process.exit(4); }
await page.waitForTimeout(4000);
const body = page.locator('[contenteditable="true"]').first();
for (const u of URLS) {
  const st = await body.evaluate((el, u) => {
    if ([...el.querySelectorAll('a')].some((a) => a.getAttribute('href') === u)) return 'already';
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const i = n.data.indexOf(u);
      if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + u.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return 'selected'; }
    }
    return 'notfound';
  }, u);
  console.log(u, st);
  if (st !== 'selected') continue;
  await body.evaluate((el, u) => {
    const dt = new DataTransfer();
    dt.setData('text/html', `<a href="${u}">${u}</a>`);
    dt.setData('text/plain', u);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, u);
  await page.waitForTimeout(1200);
}
console.log(JSON.stringify(await body.evaluate((el) => [...el.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent]))));
if (save) {
  await page.getByRole('button', { name: '一時保存' }).click();
  await page.getByText('保存しました').first().waitFor({ timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
  console.log('SAVED');
}
await browser.close();
