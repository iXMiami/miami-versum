// Miami Versum · back-office · as redes: quais estão ligadas, o texto de cada uma e o vídeo
import { app } from './state.js';
import { $, $$, esc, NET, busy, warnAvoid, fmtNum, listOf } from './util.js';
import { t } from './i18n.js';

export const NETS = Object.keys(NET);
const META = ['instagram', 'facebook'];
export const linked = (n) => !!app.settings[META.includes(n) ? 'meta' : n];
export const anyLinked = () => NETS.some(linked);
export const names = (list) => listOf(list.map((n) => NET[n]));
// Rede nova só aparece para marcar depois de ligada. O YouTube só recebe vídeo.
export const offered = (n, p) => p.networks.includes(n) || META.includes(n) || (linked(n) && (n !== 'youtube' || !!p.video));

// ------------------------------------------------------------------ contagem de letras
const letters = new Intl.Segmenter();
const isEmoji = (s) => /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(s);
const LINK = /https?:\/\/\S+|(?<![\p{L}\p{N}@.])(?:[a-z0-9-]+\.)+(?:com|net|org|io|ai|co|one|app|us|me|tv|info|biz|store|dev)(?:\/\S*)?(?![\p{L}\p{N}])/giu;
export const hasLink = (s) => new RegExp(LINK.source, LINK.flags).test(s);
// O X conta todo link como 23 letras e emoji como 2.
export function xLength(s) {
  const text = s.normalize('NFC'), rest = text.replace(LINK, '');
  let n = (text.match(LINK) || []).length * 23;
  for (const { segment } of letters.segment(rest)) {
    if (isEmoji(segment)) n += 2;
    else for (const c of segment) { const k = c.codePointAt(0); n += k <= 4351 || (k >= 8192 && k <= 8205) || (k >= 8208 && k <= 8223) || (k >= 8242 && k <= 8247) ? 1 : 2; }
  }
  return n;
}
// O Threads conta emoji pelo tamanho em bytes.
export const threadsLength = (s) => [...letters.segment(s)].reduce((a, { segment }) => a + (isEmoji(segment) ? new TextEncoder().encode(segment).length : segment.length), 0);
const plain = (s) => s.length;

const FIELDS = {
  threads: { label: 'Texto do Threads', max: 500, size: threadsLength, rows: 4, need: 'Escreva o texto do Threads.', over: 'O texto do Threads passou de 500 letras.' },
  x: { label: 'Texto do X', max: 280, size: xLength, rows: 3, need: 'Escreva o texto do X.', over: 'O texto do X passou de 280 letras.' },
  tiktok: { label: 'Título no TikTok', max: 90, size: plain, photo: true },
  youtube: { label: 'Título no YouTube', max: 100, size: plain, need: 'Escreva o título do YouTube.' },
};
const fieldsOf = (p) => Object.keys(FIELDS).filter((n) => p.networks.includes(n) && !(FIELDS[n].photo && p.video));

// Devolve o problema em texto, ou null.
export function wrong(p) {
  const off = p.networks.filter((n) => !linked(n));
  if (off.length) return t('Falta conectar: {0}. Conecte ou desmarque.', names(off));
  if (p.networks.includes('youtube') && !p.video) return t('O YouTube só recebe vídeo.');
  for (const n of fieldsOf(p)) {
    const f = FIELDS[n], v = (p.texts[n] || '').trim();
    if (f.need && !v) return t(f.need);
    if (f.over && f.size(v) > f.max) return t(f.over);
  }
  return null;
}

// ------------------------------------------------------------------ campos no editor
export function textFields(box, p, { ai, lia, locked, touch, onCaption }) {
  const on = fieldsOf(p), tt = p.networks.includes('tiktok'), label = tt || p.networks.includes('youtube');
  // Sem escolha feita, vale o que se sabe: a Lia é feita por IA.
  if (label && p.texts.ai == null) { p.texts.ai = lia(); touch(); }
  box.hidden = !on.length && !label;
  box.disabled = locked;
  box.innerHTML = `${on.map((n) => { const f = FIELDS[n], v = esc(p.texts[n] || ''); return `<label class="field">${t(f.label)}${f.rows ? `<textarea data-net="${n}" rows="${f.rows}" maxlength="1000" aria-describedby="n-${n}">${v}</textarea>` : `<input data-net="${n}" maxlength="${f.max}" value="${v}" aria-describedby="n-${n}">`}</label><p class="limits" id="n-${n}" role="status"></p>`; }).join('')}
    ${tt ? `<p class="hint">${p.video ? t('O TikTok recebe o vídeo como rascunho, sem a legenda. Copie a legenda aqui embaixo, abra o aviso no app e termine de publicar por lá.') : t('O TikTok recebe o post como rascunho, com a legenda. Abra o aviso no app e termine de publicar por lá.')}</p>` : ''}
    ${p.networks.includes('x') && p.slides.length > 4 ? `<p class="hint">${t('O X aceita quatro imagens: vão os três primeiros slides e o último.')}</p>` : ''}
    ${label ? `<div class="checks"><label><input type="checkbox" id="isai"${p.texts.ai ? ' checked' : ''}> ${t('Tem imagem ou voz realista feita por IA')}</label></div>` : ''}
    ${ai && on.length ? `<div class="acts"><button type="button" class="btn ghost" id="fill">${t('Escrever estes textos com o Claude')}</button></div>` : ''}`;
  const count = (n) => {
    const f = FIELDS[n], v = p.texts[n] || '', size = f.size(v), x = $(`#n-${n}`, box);
    x.classList.toggle('over', size > f.max);
    x.textContent = `${t('{0} de {1} letras', fmtNum(size), fmtNum(f.max))}.${n === 'x' && v ? ` ${hasLink(v) ? t('Com link, o X cobra cerca de US$ 0,20 neste post.') : t('Sem link, o X cobra cerca de US$ 0,015 neste post.')}` : ''}${n === 'tiktok' && !v ? ` ${t('Vazio, vai o título do primeiro slide.')}` : ''}`;
  };
  on.forEach(count);
  $$('[data-net]', box).forEach((i) => { i.oninput = () => { p.texts[i.dataset.net] = i.value; count(i.dataset.net); touch(); }; });
  const isai = $('#isai', box); if (isai) isai.onchange = () => { p.texts.ai = isai.checked; touch(); };
  const fill = $('#fill', box);
  if (fill) fill.onclick = () => busy(fill, t('Escrevendo, leva até um minuto…'), async () => {
    const { data, avoid } = await write(p);
    on.forEach((n) => { p.texts[n] = data[n]; });
    if (!p.caption.trim()) onCaption(data);
    touch(); warnAvoid(avoid);
    if (box.isConnected) textFields(box, p, { ai, lia, locked, touch, onCaption });
  });
}
export const write = (p) => app.be.call('texts', { brief: p.brief, caption: p.caption, slides: p.slides, lang: p.lang, video: !!p.video });

// ------------------------------------------------------------------ vídeo
export const MAX_VIDEO = 50 * 1024 * 1024;
const TYPES = ['video/mp4', 'video/quicktime'];
const event = (v, name) => new Promise((ok, no) => { v.addEventListener(name, ok, { once: true }); v.addEventListener('error', () => no(new Error(t('Não consegui abrir este vídeo. Use MP4 (H.264).'))), { once: true }); });
// A capa é um quadro do próprio vídeo.
export function frame(v) {
  if (!v.videoWidth) throw new Error(t('Não consegui abrir este vídeo. Use MP4 (H.264).'));
  const c = document.createElement('canvas'), k = Math.min(1, 1920 / Math.max(v.videoWidth, v.videoHeight));
  c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error(t('Não consegui gerar a imagem.')))), 'image/jpeg', 0.9));
}
export async function readVideo(file) {
  if (!TYPES.includes(file.type)) throw new Error(t('Use um vídeo MP4 ou MOV.'));
  if (file.size > MAX_VIDEO) throw new Error(t('O vídeo passou de 50 MB. Exporte um arquivo menor.'));
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
  try {
    await event(v, 'loadeddata');
    if (v.duration > 180) throw new Error(t('O vídeo passou de 3 minutos.'));
    const seek = event(v, 'seeked'); v.currentTime = Math.min(0.5, v.duration / 2); await seek;
    return { cover: await frame(v), size: file.size, type: file.type, seconds: Math.round(v.duration) };
  } finally { URL.revokeObjectURL(v.src); }
}
