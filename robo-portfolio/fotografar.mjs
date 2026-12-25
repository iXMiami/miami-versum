// Fotografa os sites do portfólio e separa os que mudaram.
// Uso: node fotografar.mjs <pasta-das-fotos> [id ...]
// Pasta: aprovadas/<id>.webp (no ar), vistas/<id>.webp (última foto já mostrada), pendentes/, mudancas.json
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const LIMITE = 0.06; // parte da tela que precisa mudar para valer um aviso
const [pasta, ...so] = process.argv.slice(2);
const sites = JSON.parse(await fs.readFile(new URL('./sites.json', import.meta.url)))
  .filter(s => !so.length || so.includes(s.id));

const miniatura = img => sharp(img).resize(160, 84, { fit: 'fill' }).greyscale().blur(1).raw().toBuffer();
async function diferenca(a, b) {
  const [x, y] = await Promise.all([miniatura(a), miniatura(b)]);
  let n = 0;
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 28) n++;
  return n / x.length;
}
const ler = f => fs.readFile(f).catch(() => null);

async function fotos(browser, s) {
  const ctx = await browser.newContext({
    viewport: { width: s.w, height: s.h }, locale: 'en-US', reducedMotion: 'no-preference',
    isMobile: !!s.celular, hasTouch: !!s.celular, deviceScaleFactor: s.celular ? 2 : 1
  });
  try {
    const p = await ctx.newPage();
    const r = await p.goto(s.url, { waitUntil: 'load', timeout: 60000 });
    if (!r || !r.ok()) throw new Error('resposta ' + (r ? r.status() : 'vazia'));
    const takes = [];
    for (const espera of [6000, 4000, 5000]) { // várias, por causa de vídeos e carrosséis
      await p.waitForTimeout(espera);
      const png = await p.screenshot();
      takes.push(await sharp(png).resize(s.saidaW || s.w, s.saidaH || s.h, { fit: 'fill' }).webp({ quality: 84, effort: 6 }).toBuffer());
    }
    const { channels } = await sharp(takes[0]).stats();
    if (channels.every(c => c.stdev < 6)) throw new Error('tela vazia');
    return takes;
  } finally { await ctx.close(); }
}

await fs.mkdir(path.join(pasta, 'pendentes'), { recursive: true });
await fs.mkdir(path.join(pasta, 'vistas'), { recursive: true });
await fs.mkdir(path.join(pasta, 'respondidas'), { recursive: true });
const browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
const mudancas = [], falhas = [];
const quando = new Date().toISOString().slice(0, 16).replace(/\D/g, '');
for (const s of sites) {
  try {
    const takes = await fotos(browser, s);
    const menor = async base => base ? Math.min(...await Promise.all(takes.map(t => diferenca(t, base)))) : 1;
    const noAr = await menor(await ler(path.join(pasta, 'aprovadas', s.id + '.webp')));
    const vista = await menor(await ler(path.join(pasta, 'vistas', s.id + '.webp')));
    console.log(s.id, 'no ar', noAr.toFixed(3), '| última mostrada', vista.toFixed(3));
    if (noAr < LIMITE || vista < LIMITE) continue;
    for (const f of await fs.readdir(path.join(pasta, 'pendentes'))) {
      if (f.replace(/-\d+\.webp$/, '') === s.id) await fs.rename(path.join(pasta, 'pendentes', f), path.join(pasta, 'respondidas', f));
    }
    const arquivo = `pendentes/${s.id}-${quando}.webp`;
    await fs.writeFile(path.join(pasta, arquivo), takes[0]);
    await fs.writeFile(path.join(pasta, 'vistas', s.id + '.webp'), takes[0]);
    mudancas.push({ id: s.id, nome: s.nome, url: s.url, arquivo });
  } catch (e) { falhas.push(s.id); console.log(s.id, 'não fotografado:', e.message.split('\n')[0]); }
}
await browser.close();
await fs.writeFile(process.env.MUDANCAS || 'mudancas.json', JSON.stringify(mudancas));
if (falhas.length === sites.length) process.exit(1);
