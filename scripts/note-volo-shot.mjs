// 機内手帳：公開ページの上部を撮り、見出し画像・タグ・マガジンを実測する。
import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ locale: 'ja-JP', viewport: { width: 1280, height: 900 } })).newPage();
await p.goto('https://note.com/bontallc/n/n223118cb71c6'); await p.waitForTimeout(6000);
const info = await p.evaluate(() => ({
  og: document.querySelector('meta[property="og:image"]')?.content,
  hero: [...document.images].filter((i) => i.naturalWidth > 600).map((i) => [i.naturalWidth, i.naturalHeight, i.src.slice(0, 90)]).slice(0, 3),
  title: document.querySelector('h1')?.innerText,
  tags: [...document.querySelectorAll('a[href*="/hashtag/"]')].length,
  mag: [...document.querySelectorAll('a[href*="/m/"]')].length,
}));
console.log(JSON.stringify(info));
await p.screenshot({ path: 'articles/2026-12-volo/shots/public.png' });
await b.close();
