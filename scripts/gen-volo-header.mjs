// 機内手帳の記事（articles/2026-12-volo）の見出し画像を Nano Banana 系で作る（1回限り）。
//   node scripts/gen-volo-header.mjs [--suffix _r2]
// 画風・手本の付け方は scripts/gen-headers.mjs と同じ。鍵は secrets/.env の GEMINI_API_KEY（値は出さない）。
import { readFileSync, writeFileSync, readdirSync, appendFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const MODEL = 'gemini-nano-banana-2.1';
const key = readFileSync('secrets/.env', 'utf8').match(/GEMINI_API_KEY=(.*)/)[1].trim().replace(/^["']|["']$/g, '');
const argv = process.argv.slice(2);
const suffix = argv.includes('--suffix') ? argv[argv.indexOf('--suffix') + 1] : '';
const OUTDIR = 'articles/2026-12-volo/note-header';
const PALETTE = '色彩は、手本のベージュ基調から変えて、機内の昼の明るい色にする。壁・窓・空・背景の広い面は淡い空色と生成り（きなり）を基調にし、座席や小物はからし色と深い緑にする。紺や黒を画面の大半に使わず、茶色やオレンジが画面の大半を占めないようにする。';

const STYLE = `輪郭線・縁取り・線画を一切使わない。形は色の面だけ。手本の線の描き方は写さない。

最優先の指示（必ず守る）：
- 輪郭線・縁取り・線画を使わない。形は色の面の切り替えだけで表す。
- 添付した手本の画像は、人物の姿（髪・服の色・体つき）を写すためだけに使う。線の描き方は写さない。
- 画像の中に文字・数字・記号・看板の文字を入れない（スマートフォンの画面も、文字のない色の帯で表す）。

フラットデザインの挿絵を描いてください。手本と同じ人物（灰青の髪・緑の上着・からし色のズボン・白い靴）で、人物は30代後半の印象にしてください。
- グラデーションは使わない。ベタ塗りの色の面だけで描く。
- ${PALETTE}
- アングルやポーズは自由。手や顔を崩さない。横長16:9。
場面：`;
const SCENE = '飛行機のエコノミー席。手本の人物が窓側の席に座り、両手で持ったスマートフォンを見ている。スマートフォンの画面は、文字のない色の帯と、丸い吹き出しの形をした色の面だけで、短いやり取りをしている様子を表す。窓の外は雲の上の空（淡い空色の面と白い雲の面）。前の座席の背もたれは無地の色の面にする。人物は1人だけ。キャラクターやマスコット、ロボットは描かない。ロゴ・文字・数字・記号は描かない。';

const refs = readdirSync('books/_style/flat-character').filter((f) => /\.(png|jpg)$/.test(f)).sort().map((f) => ({
  inline_data: { mime_type: f.endsWith('png') ? 'image/png' : 'image/jpeg', data: readFileSync('books/_style/flat-character/' + f).toString('base64') },
}));
const body = { contents: [{ parts: [{ text: STYLE + SCENE }, ...refs] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '16:9' } } };
const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body),
});
const d = await r.json();
const part = d.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
const u = d.usageMetadata;
appendFileSync(`${OUTDIR}/usage.log`, `${new Date().toISOString()} volo${suffix} http=${r.status} ok=${!!part} in=${u?.promptTokenCount} out=${u?.candidatesTokenCount}\n`);
if (!part) { console.log('FAILED', r.status, JSON.stringify(d).slice(0, 300).split(key).join('***')); process.exit(1); }
const f16 = `${OUTDIR}/16x9/volo${suffix}.png`;
writeFileSync(f16, Buffer.from((part.inlineData || part.inline_data).data, 'base64'));
const fn = `${OUTDIR}/note/volo${suffix}.png`;
execFileSync('sips', ['--resampleWidth', '1280', f16, '--out', fn], { stdio: 'ignore' });
execFileSync('sips', ['-c', '670', '1280', fn], { stdio: 'ignore' });
console.log('ok', f16, fn);
