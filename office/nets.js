// Miami Versum · back-office · as redes: quais estão ligadas, o texto de cada uma e o vídeo
import { app } from './state.js';
import { $, $$, esc, NET, busy, warnAvoid, fmtNum, listOf } from './util.js';
import { t, lang as ui } from './i18n.js';

export const NETS = Object.keys(NET);
export const META = ['instagram', 'facebook'];
export const IMAGE_NETS = ['instagram', 'facebook', 'threads', 'x'];
export const VIDEO_NETS = ['instagram', 'facebook', 'threads', 'x', 'tiktok', 'youtube'];
export const netsFor = (video) => (video ? VIDEO_NETS : IMAGE_NETS);
export const X_IMAGE_MAX = 4;
// Ao criar: carrossel do X marca só o X. Carrossel com mais de 4 slides deixa o X de fora, porque o X só leva 4 imagens.
export function seedCreateNets(list, { xOnly = false, slides = 1 } = {}) {
  if (xOnly) return list.includes('x') ? ['x'] : [];
  const c = list.filter(linked);
  const base = c.length ? c : list.filter((n) => n === 'instagram' || n === 'facebook');
  return slides > X_IMAGE_MAX ? base.filter((n) => n !== 'x') : base;
}
export const linked = (n) => !!app.settings[META.includes(n) ? 'meta' : n];
export const anyLinked = () => NETS.some(linked);
export const names = (list) => listOf(list.map((n) => NET[n]));
// Rede nova só aparece para marcar depois de ligada e quando o formato aceita.
export const offered = (n, p) => p.networks.includes(n) || META.includes(n) || (netsFor(!!p.video).includes(n) && linked(n));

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
const hashtagsIn = (s) => (String(s || '').match(/#[\p{L}\p{N}_]+/gu) || []).length;

// Limites de cada rede (os mesmos do servidor em copy.ts).
export const FIELDS = {
  instagram: { max: 2200, size: plain, rows: 8, inputMax: 5000, over: 'A legenda passou do limite do Instagram, que é 2.200 letras.' },
  facebook: { max: 63206, size: plain, rows: 7, inputMax: 10000, over: 'O texto do Facebook passou de 63.206 letras.' },
  threads: { max: 500, size: threadsLength, rows: 4, inputMax: 1500, over: 'O texto do Threads passou de 500 letras.' },
  x: { max: 280, size: xLength, rows: 3, inputMax: 1000, over: 'O texto do X passou de 280 letras.' },
  tiktok: { max: 4000, size: plain, rows: 4, inputMax: 5000, over: 'O texto do TikTok passou de 4.000 letras.' },
  youtube: { max: 4900, titleMax: 100, size: plain, rows: 6, inputMax: 6000, over: 'A descrição do YouTube passou de 4.900 letras.' },
};
export const tabsOf = (p) => NETS.filter((n) => p.networks.includes(n));

// Compatibilidade: posts antigos só têm caption/hashtags (e às vezes texts).
export const fullCaption = (p) => [p.caption || '', (p.hashtags || []).map((h) => `#${h}`).join(' ')].filter(Boolean).join('\n\n');
export function networkValue(p, n) {
  p.network_copy ||= {};
  const nc = p.network_copy, tx = p.texts || {};
  if (n === 'youtube') {
    if (nc.youtube && typeof nc.youtube === 'object') return { title: String(nc.youtube.title ?? ''), description: String(nc.youtube.description ?? '') };
    return { title: String(tx.youtube || p.slides?.[0]?.headline || p.title || ''), description: String(p.caption || '') };
  }
  if (typeof nc[n] === 'string') return nc[n];
  if ((n === 'threads' || n === 'x') && typeof tx[n] === 'string' && tx[n].trim()) return tx[n];
  if (n === 'instagram' || n === 'facebook') return fullCaption(p);
  return p.caption || '';
}
export function setNetworkValue(p, n, value) {
  p.network_copy ||= {};
  if (n === 'youtube') p.network_copy.youtube = { title: String(value?.title ?? ''), description: String(value?.description ?? '') };
  else p.network_copy[n] = String(value ?? '');
}
export const tabText = (p, n) => {
  const v = networkValue(p, n);
  return n === 'youtube' ? [v.title, v.description].filter(Boolean).join('\n\n') : String(v || '');
};

// ------------------------------------------------------------------ validação antes de publicar/agendar
// Devolve o problema em texto, ou null.
export function wrong(p) {
  const off = p.networks.filter((n) => !linked(n));
  if (off.length) return t('Falta conectar: {0}. Conecte ou desmarque.', names(off));
  if (p.networks.includes('youtube') && !p.video) return t('O YouTube só recebe vídeo.');
  for (const n of tabsOf(p)) {
    if (n === 'youtube') {
      const v = networkValue(p, 'youtube');
      if (!v.title.trim()) return t('Escreva o título do YouTube.');
      if (v.title.length > FIELDS.youtube.titleMax) return t('O título do YouTube passou de 100 letras.');
      if (v.description.length > FIELDS.youtube.max) return t('A descrição do YouTube passou de 4.900 letras.');
      continue;
    }
    const raw = String(networkValue(p, n) ?? ''), v = raw.trim(), f = FIELDS[n];
    if (n === 'threads' && !v) return t('Escreva o texto do Threads.');
    if (n === 'x' && !v) return t('Escreva o texto do X.');
    if (n === 'tiktok' && p.video && !v) return t('Escreva o texto do TikTok.');
    if (f.size(raw) > f.max) return t(f.over);
    if (n === 'instagram') {
      const tags = hashtagsIn(raw);
      if (tags > 5) return t('O Instagram aceita até {0} hashtags por post, contando as da legenda. Este tem {1}.', 5, tags);
    }
  }
  return null;
}

// ------------------------------------------------------------------ textos por rede no editor
export function copyFields(box, p, opts = {}) {
  const { ai, locked, touch, onActive, onAvoid } = opts;
  p.network_copy ||= {}; p.texts ||= {};
  const list = tabsOf(p);
  let active = opts.active && list.includes(opts.active) ? opts.active : list[0] || null;
  onActive?.(active);
  if (!list.length) {
    box.innerHTML = `<p class="hint">${t('Escolha pelo menos uma rede para ver os textos.')}</p>`;
    return;
  }
  const pane = (n) => {
    if (n === 'youtube') {
      const v = networkValue(p, 'youtube'), dis = locked ? ' disabled' : '';
      return `<label class="field">${t('Título no YouTube')}<input data-copy="youtube.title" maxlength="200" value="${esc(v.title)}" aria-describedby="n-youtube-title"${dis}></label><p class="limits" id="n-youtube-title" role="status"></p>
        <label class="field">${t('Descrição no YouTube')}<textarea data-copy="youtube.description" rows="${FIELDS.youtube.rows}" maxlength="${FIELDS.youtube.inputMax}" aria-describedby="n-youtube-desc"${dis}>${esc(v.description)}</textarea></label><p class="limits" id="n-youtube-desc" role="status"></p>`;
    }
    const f = FIELDS[n], dis = locked ? ' disabled' : '';
    return `<textarea data-copy="${n}" rows="${f.rows}" maxlength="${f.inputMax}" aria-label="${NET[n]}" aria-describedby="n-${n}"${dis}>${esc(networkValue(p, n))}</textarea><p class="limits" id="n-${n}" role="status"></p>
      ${n === 'tiktok' ? `<p class="hint">${p.video ? t('O TikTok recebe o vídeo como rascunho no Sandbox, sem a legenda. Copie o texto desta aba, abra o aviso no app e termine de publicar por lá.') : t('O TikTok recebe o post como rascunho no Sandbox, com a legenda. Abra o aviso no app e termine de publicar por lá.')}</p>` : ''}
      ${n === 'tiktok' ? `<p class="ai-reminder">${t('No rascunho do TikTok no celular, ative também “Conteúdo gerado por IA” antes de publicar.')}</p>` : ''}
      ${n === 'x' && p.slides.length > 4 ? `<p class="hint">${t('O X aceita quatro imagens: vão os três primeiros slides e o último.')}</p>` : ''}`;
  };
  // Texto de TikTok e YouTube só é gerado para vídeo; em post antigo de imagem a aba mostra a legenda e não regenera.
  const canRegen = (n) => !!ai && (p.video || (n !== 'youtube' && n !== 'tiktok'));
  box.innerHTML = `<div class="copy-tabs" role="tablist" aria-label="${t('Redes de destino')}">${list.map((n) => `<button type="button" role="tab" id="tab-${n}" data-tab="${n}" aria-controls="pane-${n}" aria-selected="${n === active}"${locked ? ' disabled' : ''}>${NET[n]}</button>`).join('')}</div>
    ${list.map((n) => `<div class="copy-pane" role="tabpanel" id="pane-${n}" aria-labelledby="tab-${n}"${n === active ? '' : ' hidden'}>
      ${pane(n)}
      ${canRegen(n) ? `<div class="acts"><button type="button" class="btn ghost" data-regen="${n}"${locked ? ' disabled' : ''}>${t('Regenerar esta rede com o Claude')}</button></div>` : ''}
    </div>`).join('')}`;

  const count = (n) => {
    if (n === 'youtube') {
      const v = networkValue(p, 'youtube');
      for (const [suffix, val, max, id] of [['title', v.title, FIELDS.youtube.titleMax, 'n-youtube-title'], ['description', v.description, FIELDS.youtube.max, 'n-youtube-desc']]) {
        const size = val.length, over = size > max, pEl = $(`#${id}`, box), input = $(`[data-copy="youtube.${suffix}"]`, box);
        if (pEl) { pEl.classList.toggle('over', over); pEl.textContent = `${t('{0} de {1} letras', fmtNum(size), fmtNum(max))}.${over ? ` ${t('Diminua antes de publicar.')}` : ''}`; }
        if (input) { input.classList.toggle('over', over); input.setAttribute('aria-invalid', over ? 'true' : 'false'); }
      }
      const tabBtn = $('[data-tab="youtube"]', box);
      if (tabBtn) tabBtn.classList.toggle('over', v.title.length > FIELDS.youtube.titleMax || v.description.length > FIELDS.youtube.max);
      return;
    }
    const f = FIELDS[n], raw = String(networkValue(p, n) ?? ''), size = f.size(raw), over = size > f.max;
    const tags = n === 'instagram' ? hashtagsIn(raw) : 0, tagsOver = n === 'instagram' && tags > 5, bad = over || tagsOver;
    const pEl = $(`#n-${n}`, box), input = $(`[data-copy="${n}"]`, box), tabBtn = $(`[data-tab="${n}"]`, box);
    if (pEl) {
      pEl.classList.toggle('over', bad);
      const base = n === 'instagram' ? `${t('{0} de {1} letras', fmtNum(size), fmtNum(f.max))}, ${t('{0} de {1} hashtags', fmtNum(tags), fmtNum(5))}.` : `${t('{0} de {1} letras', fmtNum(size), fmtNum(f.max))}.`;
      const cost = n === 'x' && raw ? ` ${hasLink(raw) ? t('Com link, o X cobra cerca de US$ 0,20 neste post.') : t('Sem link, o X cobra cerca de US$ 0,015 neste post.')}` : '';
      pEl.textContent = `${base}${cost}${bad ? ` ${t('Diminua antes de publicar.')}` : ''}`;
    }
    if (input) { input.classList.toggle('over', bad); input.setAttribute('aria-invalid', bad ? 'true' : 'false'); }
    if (tabBtn) tabBtn.classList.toggle('over', bad);
  };
  list.forEach(count);

  $$('[data-tab]', box).forEach((b) => { b.onclick = () => {
    active = b.dataset.tab; onActive?.(active);
    $$('[data-tab]', box).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    $$('.copy-pane', box).forEach((x) => { x.hidden = x.id !== `pane-${active}`; });
  }; });
  $$('[data-copy]', box).forEach((i) => { i.oninput = () => {
    const key = i.dataset.copy;
    if (key === 'youtube.title' || key === 'youtube.description') {
      const cur = networkValue(p, 'youtube');
      setNetworkValue(p, 'youtube', { ...cur, [key.split('.')[1]]: i.value });
      count('youtube');
    } else { setNetworkValue(p, key, i.value); count(key); }
    touch?.();
  }; });
  $$('[data-regen]', box).forEach((b) => { b.onclick = () => busy(b, t('Reescrevendo, leva até um minuto…'), async () => {
    const n = b.dataset.regen;
    const { data, avoid } = await rewriteNetwork(p, n);
    setNetworkValue(p, n, data); onAvoid?.(avoid); touch?.();
    if (box.isConnected) copyFields(box, p, { ...opts, active: n });
  }); });
}

// Chama o Claude para slides + legenda base + textos de cada rede selecionada em uma única resposta.
export const write = (p) => app.be.call('write', { brief: p.brief, caption: p.caption, slides: p.slides, count: p.video ? 1 : Math.max(1, p.slides?.length || 1), lang: p.lang, video: !!p.video, networks: p.networks || [], ui });
export const rewriteNetwork = (p, network) => app.be.call('network', {
  network, brief: p.brief || '', caption: p.caption || '', hashtags: p.hashtags || [], slides: (p.slides || []).map(({ kicker, headline, body }) => ({ kicker, headline, body })),
  video: !!p.video, network_copy: p.network_copy || {}, current: network === 'youtube' ? '' : String(networkValue(p, network) || ''), lang: p.lang, ui,
});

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
