// 機内手帳：公開済み記事の「月30回」の「30」だけを「20」に打ち替える（REGIA-20261207-13）。本文の貼り直しはしない。
// 公開画面の更新は NOMAG=1 TAGS='[]' node scripts/note-publish.mjs --update（KEY=n223118cb71c6）。
//   node scripts/note-volo-free20.mjs
import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: false, channel: 'chrome', ignoreDefaultArgs: ['--enable-automation'], args: ['--disable-blink-features=AutomationControlled'] });
const ctx = await browser.newContext({ storageState: 'secrets/note-state.json', locale: 'ja-JP', viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
await page.goto('https://editor.note.com/notes/n223118cb71c6/edit/');
if (page.url().includes('login')) { console.log('LOGIN_REQUIRED'); await browser.close(); process.exit(4); }
await page.getByPlaceholder('記事タイトル').waitFor({ timeout: 60000 });
await page.waitForTimeout(12000);
const root = page.locator('[contenteditable="true"]').first();
const text = async () => root.evaluate((el) => el.innerText);
console.log('before: 月30回', (await text()).includes('月30回まで無料'), '月20回', (await text()).includes('月20回まで無料'));
if ((await text()).includes('月30回まで無料')) {
  // 「月30回」の「30」だけを選択する
  const ok = await root.evaluate((el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const i = n.data.indexOf('月30回まで無料');
      if (i >= 0) { const r = document.createRange(); r.setStart(n, i + 1); r.setEnd(n, i + 3); const s = getSelection(); s.removeAllRanges(); s.addRange(r); el.focus(); return n.data.slice(i + 1, i + 3); }
    }
    return null;
  });
  console.log('selected:', ok);
  if (ok !== '30') { console.log('SELECT_NG'); await browser.close(); process.exit(5); }
  await page.keyboard.type('20');
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: '一時保存' }).click({ timeout: 30000 });
  await page.waitForTimeout(4000);
}
const t = await text();
console.log('after: 月20回', t.includes('月20回まで無料で使える。'), '30回', t.includes('30回'));
await browser.close();
