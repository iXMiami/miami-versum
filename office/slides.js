// Miami Versum · back-office · desenha os slides na identidade da marca (1080×1350, o 4:5 do Instagram)
import { t } from './i18n.js';
export const W = 1080, H = 1350;
const RED = '#ff3316';
// small: cor do texto pequeno. No vermelho, branco não tem contraste para letra miúda (3,7:1); preto tem 5,2:1.
const THEMES = {
  white: { bg: '#ffffff', ink: '#111111', soft: '#111111', accent: RED, line: 'rgba(17,17,17,.3)' },
  black: { bg: '#111111', ink: '#ffffff', soft: '#ffffff', accent: RED, line: 'rgba(255,255,255,.32)' },
  red: { bg: RED, ink: '#ffffff', soft: '#ffffff', accent: '#111111', small: '#111111', line: 'rgba(255,255,255,.55)' },
  photo: { bg: '#111111', ink: '#ffffff', soft: '#ffffff', accent: RED, line: 'rgba(255,255,255,.4)' },
};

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
function breakWord(ctx, word, max) {
  const parts = []; let part = '';
  for (const ch of [...word]) {
    const next = part + ch;
    if (part && ctx.measureText(next).width > max) { parts.push(part); part = ch; } else part = next;
  }
  if (part) parts.push(part);
  return parts.length ? parts : [word];
}
function fit(ctx, text, max, maxH, from, to) {
  for (let size = from; ; size -= 4) {
    ctx.font = `800 ${size}px Inter, Arial, sans-serif`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(-0.035 * size).toFixed(1)}px`;
    let lines = wrap(ctx, text, max);
    const natural = lines.every((l) => ctx.measureText(l).width <= max) && lines.length * size * 0.98 <= maxH;
    let forced = false;
    if (size <= to && !natural) {
      forced = lines.some((l) => ctx.measureText(l).width > max);
      if (forced) {
        lines = [];
        for (const para of String(text).split('\n')) {
          let line = '';
          for (const word of para.replace(/(\d) (AM|PM)\b/gi, '$1\u00a0$2').split(/[ \t]+/).filter(Boolean)) {
            if (ctx.measureText(word).width > max) {
              if (line) { lines.push(line); line = ''; }
              lines.push(...breakWord(ctx, word, max));
              continue;
            }
            const next = line ? `${line} ${word}` : word;
            if (line && ctx.measureText(next).width > max) { lines.push(line); line = word; } else line = next;
          }
          if (line) lines.push(line);
        }
      }
    }
    const ok = lines.every((l) => ctx.measureText(l).width <= max) && lines.length * size * 0.98 <= maxH;
    if (natural || size <= to) return { size, lines, tight: !natural, forced };
  }
}
// Avisa quando uma palavra longa força o título para baixo do padrão visual.
export function headlineIssue(text, photo = false) {
  const c = (headlineIssue._c ??= typeof document !== 'undefined' && Object.assign(document.createElement('canvas'), { width: W, height: H }));
  if (!c) return false;
  const ctx = c.getContext('2d');
  const { tight, forced } = fit(ctx, String(text || '').trim().toUpperCase(), R - L, photo ? 572 : 604, photo ? 88 : 172, photo ? 84 : 116);
  return tight || forced;
}

// Medidas da arte: uma grade tracejada que continua de um slide para o outro, e o texto dentro dela.
const GRID = { l: 64, r: W - 64, t: 154, b: 1183 };
const L = 107, R = W - 107;
const WORDS = {
  en: { made: 'Built in Miami', swipe: 'Swipe', more: 'Keep reading', talk: 'Talk to Lia' },
  pt: { made: 'Feito em Miami', swipe: 'Arraste', more: 'Continue lendo', talk: 'Fale com a Lia' },
  es: { made: 'Hecho en Miami', swipe: 'Desliza', more: 'Sigue leyendo', talk: 'Habla con Lia' },
};
const mono = (size, weight = 500) => `${weight} ${size}px "IBM Plex Mono", monospace`;
const LINK = 'miamiversum.com/lia';

// Branco e preto se alternam a cada slide; o vermelho vale para o carrossel todo.
const themeOf = (theme, i) => (theme === 'red' ? THEMES.red : THEMES[(theme === 'black') === (i % 2 === 0) ? 'black' : 'white']);

function arrow(ctx, x, y, w) {
  ctx.lineWidth = 3; ctx.setLineDash([]); ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.moveTo(x + w - 7, y - 7); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 7, y + 7); ctx.stroke();
}
function grid(ctx, t) {
  ctx.save();
  ctx.strokeStyle = t.line; ctx.lineWidth = 2; ctx.setLineDash([9, 6]); ctx.beginPath();
  for (const x of [GRID.l, GRID.r]) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (const y of [GRID.t, GRID.b]) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = t.accent;
  for (const x of [GRID.l, GRID.r]) for (const y of [GRID.t, GRID.b]) { ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); }
  ctx.restore();
}
// Onde a frase vira: depois da penúltima frase ou da última vírgula. Dali em diante o título sai em destaque, em linha nova.
function turnAt(text) {
  const ends = [...text.matchAll(/[.?!:](?=\s+\S)/g)].map((m) => m.index + 1);
  return ends.length ? ends.at(-1) : text.lastIndexOf(', ') + 1;
}
const letters = (s) => s.replace(/\s/g, '').length;
function headline(ctx, lines, size, y, ink, accent, from) {
  let seen = 0;
  lines.forEach((l, k) => {
    let x = L - size * 0.04;
    for (const word of l.split(/( )/)) {
      ctx.fillStyle = seen >= from ? accent : ink;
      ctx.fillText(word, x, y + k * size * 0.95);
      x += ctx.measureText(word).width; seen += word.replace(/\s/g, '').length;
    }
  });
}
// Texto de apoio. Várias linhas viram lista numerada.
function bodyOf(ctx, text, maxH) {
  const items = String(text).split('\n').map((l) => l.trim()).filter(Boolean), list = items.length > 1, pad = list ? 70 : 0;
  for (let size = 38; ; size -= 2) {
    ctx.font = `500 ${size}px Inter, Arial, sans-serif`;
    const rows = items.map((l) => wrap(ctx, l, R - L - pad)), lh = size * 1.32, gap = list ? size * 0.5 : 0;
    const h = rows.flat().length * lh + (rows.length - 1) * gap;
    if (h <= maxH || size <= 24) return { size, rows, lh, gap, h, pad, list };
  }
}
function drawBody(ctx, b, y, t) {
  let top = y;
  b.rows.forEach((r, k) => {
    if (b.list) { ctx.font = mono(b.size * 0.68, 500); ctx.fillStyle = t.accent; ctx.fillText(String(k + 1).padStart(2, '0'), L, top + b.size); }
    ctx.font = `500 ${b.size}px Inter, Arial, sans-serif`; ctx.fillStyle = t.soft;
    r.forEach((l) => { ctx.fillText(l, L + b.pad, top + b.size); top += b.lh; });
    top += b.gap;
  });
}

export function drawSlide(canvas, slide, i, n, theme, img, lang = 'en') {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const t = img ? THEMES.photo : themeOf(theme, i), w = WORDS[lang] || WORDS.en, up = (s) => s.toLocaleUpperCase(), small = t.small || t.ink;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
  if (img) {
    const k = Math.max(W / img.width, H / img.height), iw = img.width * k, ih = img.height * k;
    ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.16, 'rgba(0,0,0,.08)'); g.addColorStop(.42, 'rgba(0,0,0,.05)'); g.addColorStop(.62, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,.94)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  grid(ctx, t);
  // topo: logo e número
  ctx.fillStyle = t.ink;
  ctx.font = mono(18, 500); tracked(ctx, 'MIAMI', L + 2, 64, 6);
  ctx.font = '800 64px "Bricolage Grotesque", Arial, sans-serif'; ctx.fillText('versum', L - 2, 126);
  ctx.font = mono(23); ctx.fillStyle = small;
  if (n > 1) tracked(ctx, `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`, R, 126, 1, 'right');
  // rodapé
  tracked(ctx, up(w.made), L, 1241, 2);
  ctx.fillStyle = ctx.strokeStyle = t.accent;
  if (n > 1 && i < n - 1) { tracked(ctx, up(w.swipe), R - 38, 1241, 2, 'right'); arrow(ctx, R - 24, 1233, 22); }
  else { ctx.fillStyle = small; tracked(ctx, '@MIAMIVERSUM', R, 1241, 1, 'right'); }

  const text = up((slide.headline || '').trim()), cut = turnAt(text), title = cut ? `${text.slice(0, cut)}\n${text.slice(cut).trim()}` : text;
  const cta = img && n > 1 && i === n - 1 && !`${slide.headline} ${slide.body}`.toLowerCase().includes(LINK);
  const b = slide.body ? bodyOf(ctx, slide.body, img ? 160 : 330) : null;
  const more = !img && n > 1 && i === 0, bottom = more ? 1040 : 1130;
  // com foto, o texto se apoia embaixo para não cobrir o rosto; sem foto, começa no alto
  const room = img ? 300 : bottom - 322 - (b ? b.h + 44 : 0);
  const { size, lines } = fit(ctx, title, R - L, room, img ? 88 : 172, img ? 84 : 116);
  // sem virada na frase, o destaque é a última linha
  const from = cut ? letters(text.slice(0, cut)) : lines.length > 1 ? letters(lines.slice(0, -1).join('')) : letters(text.slice(0, text.lastIndexOf(' ') + 1)), tall = (lines.length - 1) * size * 0.95;
  let y = 322 + size * 0.73;
  if (img) y = GRID.b - 48 - (cta ? 74 : 0) - (b ? b.h + 34 : 0) - tall;
  headline(ctx, lines, size, y, t.ink, t.accent, from);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  if (b) drawBody(ctx, b, y + tall + (img ? 34 : 44), t);
  if (slide.kicker) { ctx.font = mono(24); ctx.fillStyle = small; tracked(ctx, up(slide.kicker), L, img ? y - size * 0.73 - 34 : 231, 3); }
  if (cta) {
    ctx.font = mono(29); ctx.fillStyle = t.accent;
    const x = L + tracked(ctx, up(w.talk), L, GRID.b - 44, 1);
    ctx.fillStyle = t.ink; tracked(ctx, ` · ${up(LINK)}`, x, GRID.b - 44, 1);
  }
  if (more) {
    ctx.font = mono(21); ctx.fillStyle = ctx.strokeStyle = small;
    const tw = [...up(w.more)].reduce((a, c) => a + ctx.measureText(c).width + 2, 0), bw = tw + 90;
    ctx.lineWidth = 3; ctx.strokeRect(R - bw, 1082, bw, 60);
    tracked(ctx, up(w.more), R - bw + 28, 1119, 2); arrow(ctx, R - 48, 1112, 20);
  }
}
export const toJpeg = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error(t('Não consegui gerar a imagem.')))), 'image/jpeg', 0.92));
