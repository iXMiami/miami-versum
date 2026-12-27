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
  fonts ??= Promise.all(['800 80px Inter', '500 40px Inter', '400 30px Inter', '500 24px "IBM Plex Mono"', '800 60px "Bricolage Grotesque"', '400 22px Michroma'].map((f) => document.fonts.load(f, 'AãçMV').catch(() => {})));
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
export function headlineIssue(text, photo = false, brand = 'versum') {
  const c = (headlineIssue._c ??= typeof document !== 'undefined' && Object.assign(document.createElement('canvas'), { width: W, height: H }));
  if (!c) return false;
  const ctx = c.getContext('2d');
  if (brand === 'marcosvorn') {
    // Foto só no CTA: a medida do título segue o layout de tipografia, sem faixa de foto.
    const { tight, forced } = fitMarcos(ctx, String(text || '').trim().toUpperCase(), 904, 420, 92, 64);
    return tight || forced;
  }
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
// Texto de apoio. Várias linhas viram lista numerada. lock prende o corpo no tamanho comum do carrossel.
function bodyOf(ctx, text, maxH, lock) {
  const items = String(text).split('\n').map((l) => l.trim()).filter(Boolean), list = items.length > 1, pad = list ? 70 : 0;
  for (let size = lock || 38; ; size -= 2) {
    ctx.font = `500 ${size}px Inter, Arial, sans-serif`;
    const rows = items.map((l) => wrap(ctx, l, R - L - pad)), lh = size * 1.32, gap = list ? size * 0.5 : 0;
    const h = rows.flat().length * lh + (rows.length - 1) * gap;
    if (h <= maxH || size <= 24 || lock) return { size, rows, lh, gap, h, pad, list };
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

function measureCtx() {
  const c = (measureCtx._c ??= typeof document !== 'undefined' && Object.assign(document.createElement('canvas'), { width: W, height: H }));
  return c ? c.getContext('2d') : null;
}
function versumTitle(slide) {
  const text = String(slide.headline || '').trim().toLocaleUpperCase(), cut = turnAt(text);
  return { text, cut, title: cut ? `${text.slice(0, cut)}\n${text.slice(cut).trim()}` : text };
}
function versumFit(ctx, slide, i, n, photo, body, lock) {
  const { title } = versumTitle(slide);
  const more = !photo && n > 1 && i === 0, bottom = more ? 1040 : 1130;
  const room = photo ? 300 : bottom - 322 - (body ? body.h + 44 : 0);
  return fit(ctx, title, R - L, room, lock || (photo ? 88 : 172), lock || (photo ? 84 : 116));
}
const slideHasCta = (slide, i, n) => n > 1 && i === n - 1 && !`${slide.headline} ${slide.body}`.toLowerCase().includes(LINK);
// Um tamanho de título e de corpo para o carrossel. Nas fotos, o topo do bloco também fica igual.
export function carouselType(slides, brand = 'versum') {
  const ctx = measureCtx();
  if (!ctx || !slides?.length || slides.length < 2) return null;
  const n = slides.length;
  if (brand === 'marcosvorn') {
    let headline = 112;
    for (let i = 0; i < n - 1; i++) {
      const title = String(slides[i].headline || '').trim().toUpperCase();
      headline = Math.min(headline, fitMarcos(ctx, title, W - 88 * 2, i === 0 ? 640 : 520, 112, 64).size);
    }
    // Slides 01–05: um bloco só (pílula, título e texto), centrado entre os filetes e com o mesmo Y em todos.
    const lock = mvTypeLock(ctx, slides, n, headline);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    return { headline, body: 29, ...lock };
  }
  const typeIdx = slides.map((s, i) => (s.image ? -1 : i)).filter((i) => i >= 0);
  const photoIdx = slides.map((s, i) => (s.image ? i : -1)).filter((i) => i >= 0);
  const out = {};
  if (typeIdx.length) {
    let body = 38;
    for (const i of typeIdx) {
      if (slides[i].body) body = Math.min(body, bodyOf(ctx, slides[i].body, 330).size);
    }
    let headline = 172;
    for (const i of typeIdx) {
      const b = slides[i].body ? bodyOf(ctx, slides[i].body, 330, body) : null;
      headline = Math.min(headline, versumFit(ctx, slides[i], i, n, false, b).size);
    }
    out.headline = headline;
    out.body = body;
  }
  if (photoIdx.length) {
    let photoBody = 38;
    for (const i of photoIdx) {
      if (slides[i].body) photoBody = Math.min(photoBody, bodyOf(ctx, slides[i].body, 160).size);
    }
    let photoHeadline = 88;
    for (const i of photoIdx) {
      const b = slides[i].body ? bodyOf(ctx, slides[i].body, 160, photoBody) : null;
      photoHeadline = Math.min(photoHeadline, versumFit(ctx, slides[i], i, n, true, b).size);
    }
    // Reserva 3 linhas de corpo, o título mais alto e o CTA do último slide, para o bloco não subir nem cortar.
    let maxTall = 0, maxBodyH = 0, anyBody = false;
    for (const i of photoIdx) {
      const b = slides[i].body ? bodyOf(ctx, slides[i].body, 160, photoBody) : null;
      const { size, lines } = versumFit(ctx, slides[i], i, n, true, b, photoHeadline);
      maxTall = Math.max(maxTall, (lines.length - 1) * size * 0.95);
      if (b) { anyBody = true; maxBodyH = Math.max(maxBodyH, b.h); }
    }
    const bodyReserve = anyBody ? Math.max(3 * photoBody * 1.32, maxBodyH) : 0;
    const reserveCta = photoIdx.includes(n - 1) && slideHasCta(slides[n - 1], n - 1, n);
    out.photoHeadline = photoHeadline;
    out.photoBody = photoBody;
    out.photoY = GRID.b - 48 - (reserveCta ? 74 : 0) - (bodyReserve ? bodyReserve + 34 : 0) - maxTall;
    out.photoKickerY = out.photoY - photoHeadline * 0.73 - 34;
  }
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return Object.keys(out).length ? out : null;
}

export function drawSlide(canvas, slide, i, n, theme, img, lang = 'en', brand = 'versum', type = null) {
  if (brand === 'marcosvorn') return drawMarcosSlide(canvas, slide, i, n, img, lang, type);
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

  const { text, cut } = versumTitle(slide);
  const cta = img && slideHasCta(slide, i, n);
  const photoLock = type && img && n > 1 && type.photoY != null ? type : null;
  const lock = type && !img && n > 1 && type.headline ? type : null;
  const b = slide.body ? bodyOf(ctx, slide.body, img ? 160 : 330, photoLock ? photoLock.photoBody : lock?.body) : null;
  const more = !img && n > 1 && i === 0;
  // com foto, o texto se apoia embaixo para não cobrir o rosto; sem foto, começa no alto
  const { size, lines } = versumFit(ctx, slide, i, n, !!img, b, photoLock ? photoLock.photoHeadline : lock?.headline);
  // sem virada na frase, o destaque é a última linha
  const from = cut ? letters(text.slice(0, cut)) : lines.length > 1 ? letters(lines.slice(0, -1).join('')) : letters(text.slice(0, text.lastIndexOf(' ') + 1)), tall = (lines.length - 1) * size * 0.95;
  let y = 322 + size * 0.73;
  if (img) y = photoLock ? photoLock.photoY : GRID.b - 48 - (cta ? 74 : 0) - (b ? b.h + 34 : 0) - tall;
  headline(ctx, lines, size, y, t.ink, t.accent, from);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  if (b) drawBody(ctx, b, y + tall + (img ? 34 : 44), t);
  if (slide.kicker) { ctx.font = mono(24); ctx.fillStyle = small; tracked(ctx, up(slide.kicker), L, img ? (photoLock ? photoLock.photoKickerY : y - size * 0.73 - 34) : 231, 3); }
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

// ------------------------------------------------------------------ Marcos Vorn · Option 2 Miami Vice Editorial
const MV = {
  light: '#F6F5F2', dark: '#0B0B0D', ink: '#0B0B0D', inkOnDark: '#F6F5F2',
  body: '#3E3E42', bodyDark: '#C4C7CA', mute: '#6E6E72', muteDark: '#9A9A9E',
  line: '#D9D6CF', lineDark: 'rgba(246,245,242,0.16)',
  mono: '#8A8D91', monoDark: '#8E9296',
  accent: '#00A8B5', accentDark: '#18D2DE',
  side: 88,
};
const mvMono = (size, weight = 500) => `${weight} ${size}px "IBM Plex Mono", monospace`;

function fitMarcos(ctx, text, max, maxH, from, to) {
  const source = String(text || '');
  const explicit = source.includes('\n');
  for (let size = from; ; size -= 2) {
    ctx.font = `800 ${size}px Inter, Arial, sans-serif`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${(-0.02 * size).toFixed(1)}px`;
    let lines = explicit ? source.split('\n').map((l) => l.trim()).filter(Boolean) : wrap(ctx, source, max);
    const natural = lines.every((l) => ctx.measureText(l).width <= max) && lines.length * size * 1.06 <= maxH;
    let forced = false;
    if (size <= to && !natural) {
      forced = lines.some((l) => ctx.measureText(l).width > max);
      if (forced && !explicit) {
        lines = [];
        for (const para of source.split('\n')) {
          let line = '';
          for (const word of para.split(/[ \t]+/).filter(Boolean)) {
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
    if (natural || size <= to) return { size, lines, tight: !natural, forced };
  }
}

function drawBw(ctx, img, dx, dy, dw, dh, sx = 0, sy = 0, sw = img.width, sh = img.height) {
  ctx.save();
  ctx.filter = 'grayscale(100%) contrast(1.08)';
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

// Recorte vertical enviesado para o alto: o ponto de interesse fica a ~18% do topo,
// para o topo da cabeça nunca sair do quadro.
function faceSafeSquare(img, bias = 0.18) {
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const leftover = Math.max(0, img.height - side);
  const sy = Math.max(0, Math.min(leftover, img.height * bias - side / 2));
  return { sx, sy, side };
}

function coverCircle(ctx, img, cx, cy, r) {
  const { sx, sy, side } = faceSafeSquare(img);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  drawBw(ctx, img, cx - r, cy - r, r * 2, r * 2, sx, sy, side, side);
  ctx.restore();
}

function mvHeader(ctx, dark, i, n) {
  const ink = dark ? MV.monoDark : MV.mono;
  const mute = dark ? MV.muteDark : MV.mute;
  ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
  ctx.strokeRect(MV.side, 48, 60, 60);
  ctx.fillStyle = ink;
  ctx.font = '400 20px Michroma, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.2px';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('MV', MV.side + 30, 79);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = mvMono(21, 500);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4.6px';
  ctx.fillStyle = mute;
  tracked(ctx, 'MARCOS VORN', MV.side + 76, 86, 4.6);
  ctx.font = mvMono(20, 400);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3.2px';
  tracked(ctx, `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`, W - MV.side, 86, 3.2, 'right');
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function mvFooter(ctx, dark, i, n, cta = false) {
  const mute = dark ? MV.muteDark : MV.mute;
  const accent = dark ? MV.accentDark : MV.accent;
  const line = dark ? MV.lineDark : MV.line;
  const y = H - 58;
  ctx.strokeStyle = line; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(MV.side, H - 96); ctx.lineTo(W - MV.side, H - 96); ctx.stroke();
  ctx.fillStyle = mute; ctx.font = mvMono(20, 400);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3.2px';
  tracked(ctx, '@MARCOSVORN', MV.side, y, 3.2);
  const segs = Math.max(n, 1), gap = 8, total = 220, sw = (total - gap * (segs - 1)) / segs;
  let x = (W - total) / 2;
  for (let k = 0; k < segs; k++) {
    ctx.fillStyle = k === i ? (cta ? MV.accentDark : accent) : line;
    ctx.fillRect(x, y - 10, sw, 3);
    x += sw + gap;
  }
  if (cta) {
    ctx.fillStyle = mute;
    tracked(ctx, 'MIAMI', W - MV.side, y, 3.2, 'right');
  } else if (i < n - 1) {
    ctx.fillStyle = mute;
    tracked(ctx, 'SWIPE →', W - MV.side, y, 3.2, 'right');
  }
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function pillPath(ctx, x, y, w, h) {
  const r = h / 2;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

function mvPill(ctx, label, x, y, accent, cover = false) {
  const text = String(label || '').toUpperCase();
  if (!text) return;
  const size = cover ? 15 : 16;
  const tracking = cover ? 2.2 : 2.4;
  const h = cover ? 36 : 34;
  ctx.font = mvMono(size, 500);
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking}px`;
  const tw = [...text].reduce((a, c) => a + ctx.measureText(c).width + tracking, -tracking);
  const padL = cover ? 14 : 13, padR = cover ? 16 : 14, dot = cover ? 3.2 : 3;
  const w = padL + dot * 2 + 10 + tw + padR;
  pillPath(ctx, x, y, w, h);
  if (cover) {
    ctx.fillStyle = 'rgba(11,11,13,0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,245,242,0.38)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  ctx.fillStyle = cover ? MV.accentDark : accent;
  ctx.beginPath(); ctx.arc(x + padL + dot, y + h / 2, dot, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = cover ? MV.light : accent;
  ctx.textBaseline = 'middle';
  tracked(ctx, text, x + padL + dot * 2 + 10, y + h / 2 + 0.5, tracking);
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function mvHeadline(ctx, lines, size, x, y, ink, accent) {
  ctx.font = `800 ${size}px Inter, Arial, sans-serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${(-0.02 * size).toFixed(1)}px`;
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, k) => {
    ctx.fillStyle = k === lines.length - 1 ? accent : ink;
    ctx.fillText(line, x, y + k * size * 1.06);
  });
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function mvBody(ctx, text, x, y, maxW, color) {
  const copy = String(text || '').trim();
  if (!copy) return 0;
  const size = 29, lh = size * 1.5;
  ctx.font = `400 ${size}px Inter, Arial, sans-serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-0.12px';
  const lines = wrap(ctx, copy, maxW).slice(0, 4);
  ctx.fillStyle = color;
  lines.forEach((line, k) => ctx.fillText(line, x, y + k * lh));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return lines.length * lh;
}
function mvBodyCount(ctx, text, maxW) {
  const copy = String(text || '').trim();
  if (!copy) return 0;
  ctx.font = `400 29px Inter, Arial, sans-serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-0.12px';
  const n = Math.min(4, wrap(ctx, copy, maxW).length);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return n;
}
const MV_BAND = { top: 160, bottom: H - 96 };
const MV_HEAD_GAP = 128;
function mvInkDescent(ctx, font, sample) {
  ctx.font = font;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return ctx.measureText(sample).actualBoundingBoxDescent || 0;
}
// Centra o bloco mais alto dos slides 01–05. Pílula e título ficam no mesmo Y em todos.
function mvTypeLock(ctx, slides, n, headline) {
  const maxW = W - MV.side * 2;
  let maxHeadLines = 1, maxBodyLines = 0;
  for (let i = 0; i < n - 1; i++) {
    const title = String(slides[i].headline || '').trim().toUpperCase();
    const { lines } = fitMarcos(ctx, title, maxW, i === 0 ? 640 : 520, headline, headline);
    maxHeadLines = Math.max(maxHeadLines, lines.length || 1);
    maxBodyLines = Math.max(maxBodyLines, mvBodyCount(ctx, slides[i].body, 640));
  }
  const lastHead = 72 + headline + (maxHeadLines - 1) * headline * 1.06;
  const bodyDescent = mvInkDescent(ctx, '400 29px Inter, Arial, sans-serif', 'Agjp');
  const headDescent = mvInkDescent(ctx, `800 ${headline}px Inter, Arial, sans-serif`, 'H');
  const blockH = maxBodyLines
    ? lastHead + MV_HEAD_GAP + (maxBodyLines - 1) * 29 * 1.5 + bodyDescent
    : lastHead + headDescent;
  const mvPillY = Math.round(MV_BAND.top + Math.max(0, (MV_BAND.bottom - MV_BAND.top - blockH) / 2));
  return { mvPillY, mvHeadlineY: mvPillY + 72 + headline, mvHeadLines: maxHeadLines };
}
function mvLockedYs(ctx, slide, n, type, size) {
  if (type && n > 1 && type.mvPillY != null && type.mvHeadlineY != null) {
    return { pillY: type.mvPillY, y: type.mvHeadlineY };
  }
  const lock = mvTypeLock(ctx, [slide], 2, size);
  return { pillY: lock.mvPillY, y: lock.mvHeadlineY };
}

function drawMarcosSlide(canvas, slide, i, n, img, lang = 'en', type = null) {
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const last = n > 1 && i === n - 1;
  const cover = i === 0;
  const dark = last || (!cover && i % 2 === 0);
  const bg = dark ? MV.dark : MV.light;
  const ink = dark ? MV.inkOnDark : MV.ink;
  const body = dark ? MV.bodyDark : MV.body;
  const accent = dark ? MV.accentDark : MV.accent;
  const maxW = W - MV.side * 2;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Foto só no CTA final. Capa e slides 01–05 ficam em tipografia editorial, mesmo se houver imagem salva.
  const photo = last ? img : null;

  if (cover) {
    mvHeader(ctx, false, i, n);
    ctx.strokeStyle = MV.line; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(W, 150); ctx.stroke();
    const title = String(slide.headline || '').trim().toUpperCase();
    const lock = type && n > 1 ? type.headline : null;
    const { size, lines } = fitMarcos(ctx, title, maxW, 640, lock || 92, lock || 64);
    const { pillY, y } = mvLockedYs(ctx, slide, n, type, size);
    mvPill(ctx, slide.kicker || 'REAL LIFE · AI · TECH', MV.side, pillY, MV.accent);
    mvHeadline(ctx, lines, size, MV.side, y, MV.ink, MV.accent);
    mvBody(ctx, slide.body, MV.side, y + (lines.length - 1) * size * 1.06 + MV_HEAD_GAP, 640, MV.body);
    mvFooter(ctx, false, i, n);
    return;
  }

  if (last) {
    mvHeader(ctx, true, i, n);
    if (photo) coverCircle(ctx, photo, MV.side + 125, 280, 125);
    const title = String(slide.headline || '').trim().toUpperCase();
    const { size, lines } = fitMarcos(ctx, title, maxW, 420, 112, 72);
    const bodyLines = mvBodyCount(ctx, slide.body, 680);
    const blockH = size + (lines.length - 1) * size * 1.06 + (bodyLines ? 118 + (bodyLines - 1) * 29 * 1.5 + 10 : Math.round(size * 0.2));
    const bandTop = photo ? 280 + 125 + 40 : 200;
    const bandBottom = H - 96 - 28;
    const y = Math.round(bandTop + Math.max(0, (bandBottom - bandTop - blockH) / 2) + size);
    mvHeadline(ctx, lines, size, MV.side, y, MV.inkOnDark, MV.accentDark);
    mvBody(ctx, slide.body, MV.side, y + (lines.length - 1) * size * 1.06 + 118, 680, MV.bodyDark);
    mvFooter(ctx, true, i, n, true);
    return;
  }

  mvHeader(ctx, dark, i, n);
  ctx.strokeStyle = dark ? MV.lineDark : MV.line; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(MV.side, 160); ctx.lineTo(W - MV.side, 160); ctx.stroke();
  const title = String(slide.headline || '').trim().toUpperCase();
  const lock = type && n > 1 ? type.headline : null;
  const { size, lines } = fitMarcos(ctx, title, maxW, 520, lock || 112, lock || 64);
  const { pillY, y } = mvLockedYs(ctx, slide, n, type, size);
  if (slide.kicker) mvPill(ctx, slide.kicker, MV.side, pillY, accent);
  mvHeadline(ctx, lines, size, MV.side, y, ink, accent);
  mvBody(ctx, slide.body, MV.side, y + (lines.length - 1) * size * 1.06 + MV_HEAD_GAP, 640, body);
  mvFooter(ctx, dark, i, n);
}
