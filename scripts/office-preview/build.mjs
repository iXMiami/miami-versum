// Gera a prévia em um arquivo só. Uso: node scripts/office-preview/build.mjs <fontes.css> <pasta das fotos .jpg> <saida.html> <claude.ts>  (precisa do esbuild; claude.ts fica em iXMiami/miami-ix-production, supabase/functions/office)
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const [, , fonts, photos, out, claude] = process.argv, root = path.resolve(import.meta.dirname, '../..');
const src = fs.readFileSync(claude, 'utf8');
const pick = (n) => src.match(new RegExp(`const ${n} = \`([\\s\\S]*?)\`;`))[1];
const r = await build({
  entryPoints: [`${root}/scripts/office-preview/demo.js`], bundle: true, format: 'esm', write: false, target: 'es2022', charset: 'utf8',
  define: { 'location.hash': 'OFFICE_LOC.hash' },
  plugins: [{ name: 'previa', setup(b) {
    b.onResolve({ filter: /^brand$/ }, () => ({ path: 'brand', namespace: 'v' }));
    b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({ contents: `export const BRAND=${JSON.stringify(pick('BRAND'))},RULES=${JSON.stringify(pick('FORMAT_RULES'))};` }));
    b.onLoad({ filter: /office\/(slides|content|sections)\.js$/ }, ({ path: p }) => {
      let s = fs.readFileSync(p, 'utf8'); const swap = (a, z) => { if (!s.includes(a)) throw new Error(`prévia desatualizada: ${a}`); s = s.replace(a, () => z); };
      if (p.endsWith('slides.js')) swap('.map((f) => `/work/v2/${f}`)', `.map((f) => (${JSON.stringify(Object.fromEntries(fs.readdirSync(photos).map((f) => [f.replace('.jpg', '.webp'), `data:image/jpeg;base64,${fs.readFileSync(`${photos}/${f}`, 'base64')}`])))})[f])`);
      if (p.endsWith('slides.js')) swap('.map((f) => `/work/office/${f}`)', `.map((f) => (${JSON.stringify(Object.fromEntries(fs.readdirSync(`${root}/work/office`).map((f) => [f, `data:image/webp;base64,${fs.readFileSync(`${root}/work/office/${f}`, 'base64')}`])))})[f])`);
      if (p.endsWith('content.js')) swap("image.startsWith('/work/')", '/^(\\/work\\/|data:)/.test(image)');
      if (p.endsWith('sections.js')) swap('  el.innerHTML = `<iframe', '  el.className = ""; el.innerHTML = `<div class="empty"><h2>${title}</h2><p>No back-office de verdade, esta página que você já usa abre aqui dentro, com o mesmo login. A prévia não carrega dados de clientes.</p></div>`; return;\n  el.innerHTML = `<iframe');
      return { contents: s, loader: 'js' };
    });
  } }],
});
const css = fs.readFileSync(fonts, 'utf8') + fs.readFileSync(`${root}/office/office.css`, 'utf8');
fs.writeFileSync(out, `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Back-office Miami Versum, prévia</title>
<meta name="claude:search" content="Prévia clicável do back-office da Miami Versum, com dados de exemplo. Painel com calendário de posts, editor de carrossel para Instagram e Facebook, posts publicados, números, briefs e conexões. Branco, preto e vermelho.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}
:root{color-scheme:light}.ex{background:#ff3316;color:#111;font-weight:600;text-align:center;padding:9px 14px;font-size:14px}</style></head>
<body><p class="ex">Prévia com dados de exemplo. Nada aqui é publicado nem salvo.</p>
<div id="root"><p class="boot">Carregando…</p></div><div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
<script>{let h='#/hoje';window.OFFICE_LOC={get hash(){return h},set hash(v){if(v===h)return;h=v;dispatchEvent(new Event('hashchange'))}}}</script>
<script type="module">${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></body></html>`);
console.log(out, fs.statSync(out).size);
