// 機内手帳：note 上の題名・本文を原稿と突き合わせる。
//   node scripts/note-volo-check.mjs <editor|public URL>
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const url = process.argv[2];
const md = readFileSync('articles/2026-12-volo/article.md', 'utf8').trim();
const [t, ...rest] = md.split('\n');
const wantTitle = t.replace(/^# /, '');
const want = rest.join('\n').trim().split(/\n{2,}/).map((b) => b.trim());
const b = await chromium.launch({ channel: 'chrome' });
const c = await b.newContext({ storageState: 'secrets/note-state.json', locale: 'ja-JP' });
const p = await c.newPage();
await p.goto(url); await p.waitForTimeout(6000);
const isEditor = url.includes('editor.note.com');
const title = isEditor ? await p.getByPlaceholder('記事タイトル').inputValue() : await p.locator('h1').first().innerText();
const root = isEditor ? p.locator('[contenteditable="true"]').first() : p.locator('.note-common-styles__textnote-body, [class*="textnote-body"]').first();
const paras = await root.evaluate((el) => [...el.children].map((n) => n.innerText.replace(/\n+$/, '')));
console.log('TITLE', title === wantTitle ? 'OK' : 'NG ' + title);
const got = paras.filter((x) => x.trim());
let ng = 0;
want.forEach((w, i) => { if ((got[i] || '').trim() !== w) { ng++; console.log('DIFF', i, JSON.stringify(w), '<>', JSON.stringify(got[i])); } });
console.log('BLOCKS want', want.length, 'got', got.length, 'diff', ng, 'star', got.join('').includes('*'));
await b.close();
