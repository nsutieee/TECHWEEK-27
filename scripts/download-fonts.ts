import fs from 'node:fs/promises';

// Re-downloads the three locally hosted OFL font files into public/fonts.
// Font-face declarations live in app/fonts.ts (next/font/local); this script no longer writes CSS.
const families: ReadonlyArray<readonly [name: string, query: string, file: string]> = [
  ['Barlow Condensed', 'Barlow+Condensed:wght@700', 'barlow-condensed'],
  ['DM Sans', 'DM+Sans:wght@400..700', 'dm-sans'],
  ['Space Mono', 'Space+Mono:wght@400', 'space-mono'],
];
await fs.mkdir('public/fonts', {recursive:true});
for (const [name, query, file] of families) {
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
}
console.log('Downloaded three Latin font families for local hosting. If an extension changed, update app/fonts.ts.');
