import fs from 'node:fs/promises';
const families: ReadonlyArray<readonly [name: string, query: string, file: string, weight: string]> = [
  ['Barlow Condensed', 'Barlow+Condensed:wght@700', 'barlow-condensed', '700'],
  ['DM Sans', 'DM+Sans:wght@400..700', 'dm-sans', '400 700'],
  ['Space Mono', 'Space+Mono:wght@400', 'space-mono', '400'],
];
await fs.mkdir('public/fonts', {recursive:true});
let output = '';
for (const [name, query, file, weight] of families) {
  const response = await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, {headers:{'User-Agent':'Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36'}});
  if (!response.ok) throw new Error(`Font stylesheet: ${response.status}`);
  const css = await response.text();
  const block = css.split('/* latin */').pop() ?? '';
  const url = block.match(/url\((https:[^)]+)\)/)?.[1];
  if (!url) throw new Error(`No latin font found: ${name}`);
  const font = await fetch(url);
  if (!font.ok) throw new Error(`Font file: ${font.status}`);
  const extension = url.endsWith('.woff2') ? 'woff2' : 'ttf';
  await fs.writeFile(`public/fonts/${file}.${extension}`, Buffer.from(await font.arrayBuffer()));
  output += `@font-face{font-family:'${name}';font-style:normal;font-weight:${weight};font-display:swap;src:url('/fonts/${file}.${extension}') format('${extension === 'ttf' ? 'truetype' : 'woff2'}')}\n`;
}
await fs.writeFile('app/fonts.css', output);
console.log('Downloaded three Latin font families for local hosting.');
