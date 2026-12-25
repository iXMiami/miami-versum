// Descobre a largura de janela com que cada foto atual foi tirada.
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
const [base, saida] = process.argv.slice(2);
const mini = img => sharp(img).resize(160, 84, { fit: 'fill' }).greyscale().blur(1).raw().toBuffer();
async function dif(a, b) {
  const [x, y] = await Promise.all([mini(a), mini(b)]);
  let n = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 28) n++;
  return n / x.length;
}
const d = [760, 800, 820, 860, 900, 960, 1000, 1024, 1100, 1200, 1280, 1366, 1440, 1600];
const alvos = [
  ['danigol', 'https://danigol.club', d, 842 / 1600], ['tamires', 'https://tamirescastro.com', d, 842 / 1600],
  ['tiago', 'https://tiagocanuto.com', d, 842 / 1600], ['solar', 'https://solarmasterusa.com', d, 842 / 1600],
  ['yoenso-desktop', 'https://yoenso.com', [1448, 1520, 1560, 1600, 1640, 1680], 823 / 1448],
  ['yoenso-web', 'https://yoenso.com/web-design', [1448, 1520, 1560, 1600, 1640, 1680], 823 / 1448],
  ['yoenso-mobile', 'https://yoenso.com', [390, 430, 460, 486, 500], 992 / 486]
];
await fs.mkdir(saida, { recursive: true });
const b = await chromium.launch();
await Promise.all(alvos.map(async ([id, url, ws, prop]) => {
  const ref = await fs.readFile(`${base}/aprovadas/${id}.webp`);
  let melhor = null; const linhas = [];
  for (const w of ws) {
    try {
      const ctx = await b.newContext({ viewport: { width: w, height: Math.round(w * prop) }, locale: 'en-US', deviceScaleFactor: 2, isMobile: id.endsWith('mobile') });
      const p = await ctx.newPage();
      await p.goto(url, { waitUntil: 'load', timeout: 60000 });
      for (const t of [4000, 5000]) {
        await p.waitForTimeout(t);
        const png = await p.screenshot(); const v = await dif(png, ref);
        if (!melhor || v < melhor.v) melhor = { v, w, png };
        linhas.push(`${w}@${t}:${v.toFixed(3)}`);
      }
      await ctx.close();
    } catch (e) { linhas.push(`${w}: ${e.message.split('\n')[0]}`); }
  }
  console.log('CAL', id, melhor && `${melhor.w} ${melhor.v.toFixed(3)}`, '|', linhas.join(' '));
  if (melhor) await sharp(melhor.png).resize(1000).webp({ quality: 80 }).toFile(`${saida}/${id}.webp`);
}));
await b.close();
