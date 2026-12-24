// Miami Versum · back-office · desenha os slides na identidade da marca (1080×1350, o 4:5 do Instagram)
import { t } from './i18n.js';
export const W = 1080, H = 1350;
const M = 84;
const RED = '#ff3316';
const THEMES = {
  white: { bg: '#ffffff', ink: '#111111', soft: '#3a3a3a', accent: RED },
  black: { bg: '#111111', ink: '#ffffff', soft: '#d6d6d6', accent: RED },
  red: { bg: RED, ink: '#ffffff', soft: '#ffffff', accent: '#111111' },
  photo: { bg: '#111111', ink: '#ffffff', soft: '#f0f0f0', accent: '#ffffff' },
};
// Fotos da Lia já no formato do slide: rosto em cima, espaço para o texto embaixo.
export const LIA_PHOTOS = ['lia-wynwood.webp', 'lia-baia.webp', 'lia-preto.webp', 'lia-cinza.webp'].map((f) => `/work/office/${f}`);
// Fotos da marca que já estão no site.
export const BRAND_PHOTOS = ['hero-lia-miami.webp', 'hero-office.webp', 'hero-residence.webp', 'founder.webp'].map((f) => `/work/v2/${f}`);

let fonts;
export function loadFonts() {
  fonts ??= Promise.all(['800 80px Inter', '500 40px Inter', '500 24px "IBM Plex Mono"', '800 60px "Bricolage Grotesque"'].map((f) => document.fonts.load(f, 'Aãç').catch(() => {})));
  return fonts;
}
const cache = new Map();
export function loadImage(url) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((ok, no) => {
      const i = new Image(); i.crossOrigin = 'anonymous';
      i.onload = () => ok(i); i.onerror = () => { cache.delete(url); no(new Error(t('Não consegui abrir a foto do slide.'))); };
      i.src = url;
    }));
  }
  return cache.get(url);
}

function tracked(ctx, s, x, y, gap, align = 'left') {
  const w = [...s].reduce((a, c) => a + ctx.measureText(c).width + gap, -gap);
  let cx = align === 'right' ? x - w : x;
  for (const c of s) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + gap; }
  return w;
}
function wrap(ctx, text, max) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.replace(/(\d) (AM|PM)\b/gi, '$1\u00a0$2').split(/[ \t]+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > max) { out.push(line); line = word; } else line = next;
    }
    if (line) out.push(line);
  }
  return out;
}
// Maior corpo em que o título cabe na largura e na altura.
function fit(ctx, text, max, maxH, from, to) {
  for (let size = from; ; size -= 4) {
    ctx.font = `800 ${size}px Inter, Arial, sans-serif`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(-0.035 * size).toFixed(1)}px`;
    const lines = wrap(ctx, text, max);
    const ok = lines.every((l) => ctx.measureText(l).width <= max) && lines.length * size * 0.98 <= maxH;
    if (ok || size <= to) return { size, lines };
  }
}

export function drawSlide(canvas, slide, i, n, theme, img) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const t = img ? THEMES.photo : THEMES[theme] || THEMES.white;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
  if (img) {
    const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.2, 'rgba(0,0,0,.05)'); g.addColorStop(.42, 'rgba(0,0,0,.05)'); g.addColorStop(.62, 'rgba(0,0,0,.66)'); g.addColorStop(1, 'rgba(0,0,0,.92)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // topo: logo e número
  ctx.fillStyle = t.ink;
  ctx.font = '500 15px "IBM Plex Mono", monospace'; tracked(ctx, 'MIAMI', M + 4, M + 12, 6);
  ctx.font = '800 60px "Bricolage Grotesque", Arial, sans-serif'; ctx.fillText('versum', M, M + 60);
  if (n > 1) {
    ctx.font = '500 26px "IBM Plex Mono", monospace';
    tracked(ctx, `${String(i + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}`, W - M, M + 50, 2, 'right');
  }
  // rodapé
  ctx.font = '500 26px "IBM Plex Mono", monospace'; ctx.fillStyle = t.ink;
  tracked(ctx, '@miamiversum', M, H - M, 1);
  if (n > 1 && i < n - 1) {
    ctx.strokeStyle = t.accent; ctx.lineWidth = 5; ctx.beginPath();
    const y = H - M - 9, x = W - M;
    ctx.moveTo(x - 74, y); ctx.lineTo(x, y); ctx.moveTo(x - 22, y - 20); ctx.lineTo(x, y); ctx.lineTo(x - 22, y + 20); ctx.stroke();
  }
  // texto, apoiado embaixo; com foto, fica na metade de baixo para não cobrir o rosto
  const max = W - M * 2;
  let y = H - M - 110;
  if (slide.body) {
    let size = img ? 36 : 40, lines;
    for (;; size -= 2) { ctx.font = `500 ${size}px Inter, Arial, sans-serif`; lines = wrap(ctx, slide.body, max - 40); if (lines.length * size * 1.42 <= (img ? 210 : 420) || size <= 24) break; }
    ctx.fillStyle = t.soft;
    y -= (lines.length - 1) * size * 1.42;
    lines.forEach((l, k) => ctx.fillText(l, M, y + k * size * 1.42));
    y -= size + 58;
  }
  const { size, lines } = fit(ctx, (slide.headline || '').toLocaleUpperCase(), max, y - (img ? 730 : 300), !img && i === 0 ? 172 : 132, 40);
  ctx.fillStyle = t.ink;
  y -= (lines.length - 1) * size * 0.98;
  lines.forEach((l, k) => ctx.fillText(l, M - size * 0.04, y + k * size * 0.98));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  if (slide.kicker) {
    ctx.font = '500 26px "IBM Plex Mono", monospace'; ctx.fillStyle = t.accent;
    const ky = y - size * 0.74 - 42;
    ctx.fillRect(M, ky - 17, 14, 14);
    tracked(ctx, slide.kicker.toLocaleUpperCase(), M + 32, ky, 4);
  }
}
export const toJpeg = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error(t('Não consegui gerar a imagem.')))), 'image/jpeg', 0.92));
