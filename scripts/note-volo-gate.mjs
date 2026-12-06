import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ locale: 'ja-JP' })).newPage();
await p.goto('https://note.com/bontallc/n/n223118cb71c6'); await p.waitForTimeout(6000);
console.log(JSON.stringify(await p.evaluate(() => ({
  title: document.querySelector('h1')?.innerText, url: location.href,
  line: [...document.querySelectorAll('a')].filter(a => a.getAttribute('href') === 'https://line.me/R/ti/p/%40607kvhyo').length,
  volo: [...document.querySelectorAll('a')].filter(a => a.getAttribute('href') === 'https://bontallc.com/agenda/volo').length,
  tags: document.querySelectorAll('a[href*="/hashtag/"]').length, mag: document.querySelectorAll('a[href*="/m/"]').length,
  og: !!document.querySelector('meta[property="og:image"]')?.content }))));
await b.close();
