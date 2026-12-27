// Miami Versum · back-office · conteúdo: hoje, criar, editar, calendário, postados e números
import { app, go, reload } from './state.js';
import { $, $$, esc, safeUrl, pad, dayKey, fromDay, addDays, monday, fmtTime, fmtDate, fmtWeekday, fmtFull, fmtNum, toast, busy, dialog, warnAvoid, NET, STATUS, LANGS } from './util.js';
import { t, lang as ui } from './i18n.js';
import { drawSlide, loadFonts, loadImage, toJpeg, headlineIssue, carouselType } from './slides.js';
import { canUnfold } from './unfold.js';
import { board, brief as boardBrief } from './score.js';
import { NETS, netsFor, seedCreateNets, X_IMAGE_MAX, linked, anyLinked, names, offered, wrong, copyFields, tabText, fullCaption, readVideo, frame } from './nets.js';
import { hasLia, keepPhotos, applyBrandPhotos, pickerPhotos } from './photos.js';

const blank = () => ({ kicker: '', headline: '', body: '', alt: '', image: null });
const brandPhotos = (slides) => applyBrandPhotos(slides, { brand: app.brand, photos: app.photos, posts: app.posts });
// O que o Claude escreveu, pronto para virar post: com os campos de imagem e a foto da Lia no fim.
export const carousel = (d, lang = d.lang || 'en') => ({ ...d, is_ai_generated: true, slides: brandPhotos(d.slides.map((s) => ({ ...blank(), ...s }))).map(s => withAlt(s, lang)) });
const LIA_ALT = { en: 'Photo of Lia, Creative Intelligence Executive at Miami Versum.', pt: 'Foto da Lia, Creative Intelligence Executive da Miami Versum.', es: 'Foto de Lia, Creative Intelligence Executive de Miami Versum.' };
const liaPhoto = s => hasLia(s) || s.image === '/work/v2/hero-lia-miami.webp';
const requiredAI = p => !!p.video || p.slides.some(liaPhoto);
const aiFlag = p => requiredAI(p) || p.is_ai_generated !== false;
function slideAlt(s, lang) {
  if (!liaPhoto(s)) return s.alt || s.headline || '';
  return [LIA_ALT[lang] || LIA_ALT.en, s.kicker, s.headline, s.body].filter(Boolean).join(' ').slice(0, 1000);
}
function withAlt(s, lang) {
  return liaPhoto(s) ? { ...s, alt: slideAlt(s, lang) } : s;
}
// A Meta devolve o link do Facebook com o número da Página, que o app do iPhone não abre. Com o nome da Página, vale o endereço público.
const openable = (u) => u?.replace(/^https:\/\/www\.facebook\.com\/\d+\/posts\//, 'https://www.facebook.com/miamiversum/posts/');
const written = (p) => p.slides.some((s) => s.headline);
export const when = (p) => (p.status === 'published' ? dayKey(p.published_at) : p.scheduled_at && p.status !== 'draft' ? dayKey(p.scheduled_at) : p.planned_on);
export const name = (p) => p.title || p.slides[0]?.headline || t('Post sem nome');
const live = anyLinked;
const ai = () => !!app.settings.anthropic;
const chip = (p) => `<span class="chip ${p.status}">${p.status === 'draft' && !written(p) && !p.video ? t('Ideia') : STATUS[p.status]}</span>`;
const nets = (p) => names(p.networks);
const href = (p) => (p.status === 'published' ? '#/publicados' : `#/post/${p.id}`);
const imageUrl = (image) => (!image ? null : /^(https?:|blob:|\/)/.test(image) ? image : app.be.fileUrl(image));
const connectHint = (what) => (app.role === 'owner' ? `<a href="#/conexoes">${t('Conectar {0}', what)}</a>` : t('Peça ao Marcos para conectar {0}.', what));
export const langSelect = (id, v) => `<select id="${id}">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`;

// ------------------------------------------------------------------ hoje
export async function today(el) {
  // O resumo do placar é um extra: se os números não vierem, a tela abre sem ele.
  const metrics = live() ? await app.be.metrics().catch((e) => { console.warn(e); return null; }) : null;
  const now = new Date(), start = monday(now), key = dayKey(now);
  const week = [...Array(7)].map((_, i) => dayKey(addDays(start, i)));
  const inWeek = app.posts.filter((p) => week.includes(when(p)));
  const next = app.posts.filter((p) => p.status === 'scheduled' || p.status === 'publishing').sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at));
  const drafts = app.posts.filter((p) => p.status === 'draft');
  const failed = app.posts.filter((p) => p.status === 'failed');
  const count = (s) => inWeek.filter((p) => p.status === s).length;
  const row = (p, side) => `<a class="row" href="${href(p)}"><b>${esc(name(p))}</b><span>${side}</span>${chip(p)}</a>`;
  el.innerHTML = `
    <header class="head"><div><h1>${t('Hoje')}</h1><p>${esc(fmtFull(now))}</p></div><a class="btn" href="#/criar">${t('Criar post')}</a></header>
    ${failed.length ? `<section class="alert"><h2>${failed.length === 1 ? t('Um post não saiu') : t('{0} posts não saíram', failed.length)}</h2>${failed.map((p) => row(p, t('Ver o motivo'))).join('')}</section>` : ''}
    ${!linked('instagram') || !ai() ? `<section class="setup"><h2>${t('Falta conectar')}</h2>
      ${ai() ? '' : `<p><b>Claude.</b> ${t('Sem a chave da Anthropic, os textos são escritos à mão.')} ${connectHint(t('o Claude'))}</p>`}
      ${linked('instagram') ? '' : `<p><b>${t('Instagram e Facebook')}.</b> ${t('Até conectar, você baixa as imagens e posta pelo celular.')} ${connectHint(t('as redes'))}</p>`}</section>` : ''}
    <section><h2>${t('Esta semana')}</h2>
      <div class="strip">${week.map((d) => `<a href="#/calendario" class="${d === key ? 'now' : ''}"><small>${fmtWeekday(fromDay(d))}</small><b>${fromDay(d).getDate()}</b><i>${inWeek.filter((p) => when(p) === d).map((p) => `<u class="${p.status}"></u>`).join('')}</i><span class="sr">${t('{0} posts', inWeek.filter((p) => when(p) === d).length)}</span></a>`).join('')}</div>
      <p class="sum"><b>${count('published')}</b> ${count('published') === 1 ? t('postado') : t('postados')}, <b>${count('scheduled')}</b> ${count('scheduled') === 1 ? t('agendado') : t('agendados')}${t(' e ')}<b>${count('draft')}</b> ${t('em preparo')}.</p></section>
    ${metrics ? boardBrief(metrics) : ''}
    <section><h2>${t('Próximos a sair')}</h2>${next.length ? next.slice(0, 6).map((p) => row(p, `${fmtWeekday(p.scheduled_at)}, ${fmtDate(p.scheduled_at)}, ${fmtTime(p.scheduled_at)}`)).join('') : `<p class="none">${t('Nada agendado.')}</p>`}</section>
    <section><h2>${t('Em preparo')}</h2>${drafts.length ? drafts.slice(0, 8).map((p) => row(p, p.planned_on ? t('Para {0}', fmtDate(fromDay(p.planned_on))) : t('Sem data'))).join('') : `<p class="none">${t('Nenhum rascunho. {0} ou crie um post.', `<a href="#/calendario">${t('Planeje a semana')}</a>`)}</p>`}</section>`;
}

// ------------------------------------------------------------------ criar
function writeForm(el, { brief = '', lang = 'en', count = 6, title, lead, networks = null, onWrite, onBlank, onVideo }) {
  const xIdea = count === X_IMAGE_MAX && Array.isArray(networks) && networks.length === 1 && networks[0] === 'x';
  const startSlides = xIdea ? X_IMAGE_MAX : count > 1 ? count : 6;
  el.innerHTML = `
    <header class="head"><div><h1>${title}</h1><p>${lead}</p></div></header>
    <form class="write">
      <label class="field">${t('Sobre o que é o post?')}<textarea id="brief" rows="5" maxlength="4000" placeholder="${t('Ex.: por que empresas fortes no boca a boca ficam invisíveis quando um cliente pergunta à IA quem contratar')}">${esc(brief)}</textarea></label>
      <div class="cols">
        <fieldset class="field"><legend>${t('Formato')}</legend><div class="seg">
          <label><input type="radio" name="fmt" value="many"${count > 1 && !xIdea ? ' checked' : ''}><span>${t('Carrossel')}</span></label>
          <label><input type="radio" name="fmt" value="x4"${xIdea ? ' checked' : ''}><span>${t('Carrossel X (4 slides)')}</span></label>
          <label><input type="radio" name="fmt" value="one"${count > 1 ? '' : ' checked'}><span>${t('Imagem única')}</span></label>${onVideo ? `
          <label><input type="radio" name="fmt" value="video"><span>${t('Vídeo')}</span></label>` : ''}</div></fieldset>
        <label class="field" id="nw">${t('Slides')}<input id="n" type="number" min="2" max="10" value="${startSlides}"></label>
        <label class="field">${t('Idioma do post')}${langSelect('lang', lang)}</label>
      </div>
      <fieldset class="field"><legend>${t('Redes de destino')}</legend><div class="checks" id="nets"></div></fieldset>
      <p class="hint" id="x4hint" hidden>${t('O X aceita só 4 imagens. Para o X, use Carrossel X (4 slides).')}</p>
      <label class="checks arte-pronta"><input type="checkbox" id="artePronta"${app.artePronta ? ' checked' : ''}> <b>${t('Arte pronta (sem template)')}</b></label>
      <p class="hint">${t('Quando marcado, a imagem vai exatamente como foi enviada, sem corte 4:5, sem logo e sem texto por cima.')}</p>
      ${onVideo ? `<div id="vw" hidden><label class="field">${t('Arquivo do vídeo')}<input id="vf" type="file" accept="video/mp4,video/quicktime"></label><p class="hint">${t('MP4 ou MOV, até 3 minutos e 50 MB. Em pé (9:16) serve para Reels, TikTok e Shorts. O Claude não assiste ao vídeo: conte acima o que ele mostra.')}</p></div>` : ''}
      ${ai() ? '' : `<p class="hint">${t('O Claude ainda não está conectado.')} ${connectHint(t('o Claude'))}</p>`}
      <div class="acts">${ai() ? `<button class="btn" id="go">${t('Escrever com o Claude')}</button>` : ''}<button type="button" class="btn ghost" id="blank">${t('Começar em branco')}</button></div>
    </form>`;
  const fmt = () => $('[name=fmt]:checked', el).value, x4 = () => fmt() === 'x4', many = () => fmt() === 'many' || x4();
  const slideCount = () => (x4() ? X_IMAGE_MAX : many() ? Math.min(10, Math.max(2, +$('#n', el).value || 6)) : 1);
  const compat = () => netsFor(fmt() === 'video');
  const explicit = Array.isArray(networks) && networks.length > 0;
  const picked = new Set(explicit ? networks : []);
  let touched = false, held = explicit, savedSlides = xIdea ? 6 : startSlides, prevFmt = xIdea ? 'x4' : count > 1 ? 'many' : 'one';
  const seed = (list) => {
    if (fmt() === 'video') { const c = list.filter(linked); return c.length ? c : list.filter((n) => n === 'instagram' || n === 'facebook'); }
    return seedCreateNets(list, { xOnly: x4(), slides: slideCount() });
  };
  const drawHint = () => { const h = $('#x4hint', el); if (h) h.hidden = !(fmt() === 'many' && slideCount() > X_IMAGE_MAX && picked.has('x')); };
  const drawNets = () => {
    const list = compat();
    if (!held && !touched) picked.clear();
    for (const n of [...picked]) if (!list.includes(n)) picked.delete(n);
    if (![...picked].some((n) => list.includes(n))) seed(list).forEach((n) => picked.add(n));
    $('#nets', el).innerHTML = list.map((n) => `<label><input type="checkbox" value="${n}"${picked.has(n) ? ' checked' : ''}> ${NET[n]}</label>`).join('');
    drawHint();
  };
  $('#nets', el).onchange = (e) => { touched = true; held = false; const n = e.target.value; if (e.target.checked) picked.add(n); else picked.delete(n); drawHint(); };
  const sync = () => {
    $('#nw', el).hidden = !many();
    $('#n', el).disabled = !many() || x4();
    if (x4()) $('#n', el).value = String(X_IMAGE_MAX);
    if (onVideo) $('#vw', el).hidden = fmt() !== 'video';
    drawNets();
  };
  $$('[name=fmt]', el).forEach((r) => { r.onchange = () => {
    if (prevFmt === 'many') savedSlides = Math.min(10, Math.max(2, +$('#n', el).value || 6));
    touched = false; held = false; picked.clear();
    if (fmt() === 'many') $('#n', el).value = String(savedSlides);
    prevFmt = fmt();
    sync();
  }; });
  $('#n', el).oninput = () => { if (!touched) { held = false; picked.clear(); } drawNets(); };
  sync();
  const ap = $('#artePronta', el); if (ap) ap.onchange = () => { app.artePronta = ap.checked; };
  const read = () => ({ brief: $('#brief', el).value.trim(), lang: $('#lang', el).value, count: slideCount(), networks: $$('#nets input:checked', el).map((x) => x.value), artePronta: !!$('#artePronta', el)?.checked });
  $('form', el).onsubmit = (e) => {
    e.preventDefault();
    if (ai()) busy($('#go', el), t('Escrevendo, leva até um minuto…'), async () => {
      const v = read();
      if (!v.brief) throw new Error(t('Escreva sobre o que é o post.'));
      if (!v.networks.length) throw new Error(t('Escolha pelo menos uma rede.'));
      if (fmt() === 'video') { await onVideo(v, $('#vf', el).files[0], true); return; }
      const { draft, avoid } = await app.be.call('write', { ...v, video: false, ui });
      await onWrite(v, draft); warnAvoid(avoid);
    });
  };
  $('#blank', el).onclick = (e) => busy(e.currentTarget, fmt() === 'video' ? t('Subindo o vídeo…') : null, () => {
    const v = read();
    if (!v.networks.length) v.networks = x4() ? ['x'] : ['instagram', 'facebook'];
    return fmt() === 'video' ? onVideo(v, $('#vf', el).files[0], false) : onBlank(v);
  });
}
export function create(el, _, q) {
  const planned_on = /^\d{4}-\d\d-\d\d$/.test(q.get('dia') || '') ? q.get('dia') : null;
  const open = async (v, extra) => { const p = await app.be.createPost({ brief: v.brief, lang: v.lang, planned_on, networks: v.networks, ...extra }); go(`#/post/${p.id}`); };
  writeForm(el, {
    title: t('Criar post'), lead: planned_on ? t('Para {0}.', esc(fmtFull(fromDay(planned_on)))) : t('Diga o assunto. O Claude escreve os slides e a legenda, e você ajusta.'),
    onWrite: (v, d) => open(v, carousel(d, v.lang)),
    onBlank: (v) => open(v, { slides: v.artePronta ? Array.from({ length: v.count }, blank) : brandPhotos(Array.from({ length: v.count }, blank)), title: v.brief.slice(0, 60) }),
    onVideo: async (v, file, claude) => {
      if (!file) throw new Error(t('Escolha o arquivo do vídeo.'));
      const { cover, ...video } = await readVideo(file);
      const p = await app.be.createPost({ brief: v.brief, lang: v.lang, planned_on, networks: v.networks, title: v.brief.slice(0, 60) || t('Vídeo') });
      try {
        video.path = await app.be.uploadVideo(`${p.id}/${crypto.randomUUID()}.${file.type === 'video/mp4' ? 'mp4' : 'mov'}`, file);
        await app.be.updatePost(p.id, { video, media: [{ path: await app.be.upload(`${p.id}/${Date.now().toString(36)}-01.jpg`, cover), alt: '' }] });
      } catch (e) { if (video.path) app.be.deleteVideo(video.path); await app.be.deletePost(p.id).catch(console.warn); throw e; }
      // O vídeo já está salvo: se o Claude falhar, o post abre do mesmo jeito e os textos ficam para a tela.
      if (claude) try {
        const { draft, avoid } = await app.be.call('write', { brief: v.brief, lang: v.lang, count: 1, video: true, networks: v.networks, ui });
        await app.be.updatePost(p.id, { caption: draft.caption || '', hashtags: draft.hashtags || [], network_copy: draft.network_copy || {}, networks: v.networks, ...(draft.title ? { title: draft.title.slice(0, 120) } : {}) });
        warnAvoid(avoid);
      } catch (e) { toast(e.message); }
      go(`#/post/${p.id}`);
    },
  });
}

// ------------------------------------------------------------------ editor
export async function editor(el, id) {
  let p = app.posts.find((x) => x.id === id);
  if (!p) { el.innerHTML = `<div class="empty"><h2>${t('Post não encontrado')}</h2><a class="btn" href="#/calendario">${t('Ver calendário')}</a></div>`; return; }
  if (p.status === 'published' || p.status === 'publishing') { go('#/publicados'); return; }
  if (!p.slides.length && !p.video) p.slides = [blank()];
  p.texts ||= {};
  p.network_copy ||= {};
  p.artePronta = p.artePronta ?? app.artePronta;
  let blankOk = false, activeNet = null;
  const wasIdea = () => p.brief && !p.video && !written(p) && !blankOk && p.status === 'draft';

  // Salva sozinho, um salvamento de cada vez.
  let timer, saving = Promise.resolve(), dirty = false, busySaving = 0;
  const fields = () => ({ title: p.title, slides: p.slides.map(s => withAlt(s, p.lang)), is_ai_generated: aiFlag(p), caption: p.caption, hashtags: p.hashtags, networks: p.networks, texts: p.texts, network_copy: p.network_copy, theme: p.theme, lang: p.lang, planned_on: p.planned_on, brief: p.brief });
  const flush = () => {
    clearTimeout(timer);
    saving = saving.catch(() => {}).then(async () => {
      if (!dirty) return;
      dirty = false; busySaving += 1;
      try { await app.be.updatePost(id, fields()); state(t('Salvo')); } catch (e) { dirty = true; state(t('Não salvou')); throw e; } finally { busySaving -= 1; }
    });
    return saving;
  };
  const state = (s) => { const x = $('#saved', el); if (x) x.textContent = s; };
  const touch = () => { dirty = true; state(t('Salvando…')); clearTimeout(timer); timer = setTimeout(() => flush().catch((e) => toast(e.message)), 900); };

  let cur = 0, drawTurn = 0;
  const imgOf = async (s) => { const u = await imageUrl(s.image); if (s.image && !u) throw new Error(t('Não consegui abrir a foto do slide.')); return u ? loadImage(u) : null; };
  const drawRaw = (canvas, img) => {
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#111111'; ctx.fillRect(0, 0, 1080, 1350);
    if (!img) return;
    const k = Math.min(1080 / img.width, 1350 / img.height), iw = img.width * k, ih = img.height * k;
    ctx.drawImage(img, (1080 - iw) / 2, (1350 - ih) / 2, iw, ih);
  };
  async function draw(all) {
    const t = ++drawTurn;
    await loadFonts();
    // No template, o tamanho do título é o mesmo em todos os slides de texto: redesenha o carrossel inteiro.
    const list = all || !p.artePronta ? p.slides.map((_, i) => i) : [cur];
    const type = p.artePronta ? null : carouselType(p.slides, app.brand);
    for (const i of list) {
      let img = null;
      try { img = await imgOf(p.slides[i]); } catch (e) { toast(e.message); }
      if (t !== drawTurn || !el.isConnected) return;
      const th = $$('.thumbs canvas', el)[i];
      if (p.artePronta) {
        if (th) await drawRaw(th, img);
        if (i === cur && $('#big', el)) await drawRaw($('#big', el), img);
      } else {
        if (th) drawSlide(th, p.slides[i], i, p.slides.length, p.theme, img, p.lang, app.brand, type);
        if (i === cur && $('#big', el)) drawSlide($('#big', el), p.slides[i], i, p.slides.length, p.theme, img, p.lang, app.brand, type);
      }
    }
  }
  async function originalBlobs() {
    const out = [];
    for (let i = 0; i < p.slides.length; i++) {
      const s = p.slides[i];
      const src = await imageUrl(s.image);
      if (!src) throw new Error(t('Envie a imagem do post antes de publicar.'));
      const r = await fetch(src);
      if (!r.ok) throw new Error(t('Não consegui abrir a imagem do slide.'));
      out.push(await r.blob());
    }
    if (!out.length) throw new Error(t('Envie a imagem do post antes de publicar.'));
    return out;
  }
  async function renderAll() {
    // Post de vídeo: a única imagem é a capa.
    if (p.video) { const u = await app.be.fileUrl(p.media[0]?.path), r = u && await fetch(u); if (!r?.ok) throw new Error(t('Não consegui abrir a capa do vídeo.')); return [await r.blob()]; }
    if (p.artePronta) return originalBlobs();
    await loadFonts();
    const c = document.createElement('canvas'), out = [], type = carouselType(p.slides, app.brand);
    for (let i = 0; i < p.slides.length; i++) { drawSlide(c, p.slides[i], i, p.slides.length, p.theme, await imgOf(p.slides[i]), p.lang, app.brand, type); out.push(await toJpeg(c)); }
    return out;
  }
  const check = () => {
    if (!p.artePronta && p.slides.some((s) => !s.headline.trim())) throw new Error(t('Tem slide sem título. Escreva ou apague o slide.'));
    if (p.artePronta && !p.video && !p.slides.some((s) => s.image)) throw new Error(t('Envie a imagem do post antes de publicar.'));
    if (!p.networks.length) throw new Error(t('Escolha pelo menos uma rede.'));
    const w = wrong(p); if (w) throw new Error(w);
  };

  function view() {
    if (wasIdea()) {
      writeForm(el, {
        brief: p.brief, lang: p.lang, count: p.slides.length, title: esc(name(p)), networks: p.networks,
        lead: p.planned_on ? t('Ideia para {0}.', esc(fmtFull(fromDay(p.planned_on)))) : t('Ideia guardada.'),
        onWrite: async (v, d) => { Object.assign(p, v, carousel(d, v.lang)); delete p.count; dirty = true; await flush(); view(); },
        onBlank: async (v) => { Object.assign(p, { brief: v.brief, lang: v.lang, slides: v.artePronta ? Array.from({ length: v.count }, blank) : brandPhotos(Array.from({ length: v.count }, blank)), networks: v.networks, artePronta: v.artePronta }); blankOk = true; dirty = true; await flush(); view(); },
      });
      return;
    }
    const locked = p.status === 'scheduled';
    const errs = p.status === 'failed' ? [p.results.error && t(p.results.error), ...NETS.map((n) => p.results[n]?.error && `${NET[n]}: ${t(p.results[n].error)}`)].filter(Boolean) : [];
    const done = NETS.filter((n) => p.results[n]?.id);
    el.innerHTML = `
      <header class="head"><div><h1><input id="title" class="title" value="${esc(p.title)}" placeholder="${t('Nome do post')}" aria-label="${t('Nome do post')}" maxlength="120" ${locked ? 'disabled' : ''}></h1><p>${chip(p)} <span id="saved" role="status"></span></p></div></header>
      ${errs.length ? `<section class="alert"><h2>${t('Não saiu')}</h2>${errs.map((e) => `<p>${esc(e)}</p>`).join('')}${done.length ? `<p>${t('Já está no ar no {0}. Ao tentar de novo, só vai para a rede que faltou.', names(done))}</p>` : ''}</section>` : ''}
      ${locked ? `<section class="setup"><h2>${t('Agendado')}</h2><p>${NETS.some((n) => p.results[n]?.container) ? t('Uma rede ainda está processando o vídeo. Ele termina de sair sozinho em alguns minutos.') : t('Sai {0}, às {1}, no {2}.', esc(fmtFull(p.scheduled_at)), fmtTime(p.scheduled_at), nets(p))}</p><button class="btn ghost" id="unlock">${t('Voltar para rascunho e editar')}</button></section>` : ''}
      <div class="edit">
        <section class="stage">${p.video ? `
          <div class="frame"><video id="vid" controls playsinline crossorigin="anonymous" preload="metadata"></video></div>
          ${locked ? '' : `<div class="acts small"><button class="link" id="cover">${t('Usar este momento como capa')}</button></div>`}` : `
          <div class="frame"><button id="prev" aria-label="${t('Slide anterior')}">←</button><canvas id="big" width="1080" height="1350" role="img"></canvas><button id="next" aria-label="${t('Próximo slide')}">→</button></div>
          <div class="thumbs">${p.slides.map((s, i) => `<button data-i="${i}" aria-label="${t('Slide {0}', i + 1)}"><canvas width="1080" height="1350"></canvas></button>`).join('')}${!locked && p.slides.length < 10 ? `<button id="add" class="add" aria-label="${t('Adicionar slide')}">+</button>` : ''}</div>`}
        </section>
        <fieldset class="panel" ${locked ? 'disabled' : ''}>
          ${p.video ? '' : `<section id="slide"></section>
          <section><h2>${t('Visual')}</h2>
            <div class="seg">${[['white', t('Começa branco')], ['black', t('Começa preto')], ['red', t('Vermelho')]].map(([k, l]) => `<label><input type="radio" name="theme" value="${k}"${p.theme === k ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></section>`}
          <section id="copy-sec"><h2>${t('Textos por rede')}</h2><div id="nt"></div><div class="ai-label" id="ai-label"></div></section>
          ${ai() && !p.video ? `<section><h2>${t('Pedir mudança ao Claude')}</h2><textarea id="ask" rows="2" aria-label="${t('O que mudar')}" placeholder="${t('Ex.: deixe o primeiro slide mais direto')}"></textarea><button type="button" class="btn ghost" id="refine">${t('Mudar')}</button></section>` : ''}
        </fieldset>
      </div>
      <section class="ship"><h2>${t('Publicar')}</h2>
        <div class="checks" id="nw-nets">${NETS.filter((n) => offered(n, p)).map((n) => `<label><input type="checkbox" value="${n}"${p.networks.includes(n) ? ' checked' : ''} ${locked || done.includes(n) ? 'disabled' : ''}> ${NET[n]}</label>`).join('')}</div>
        ${app.role === 'owner' && NETS.some((n) => !linked(n)) ? `<p class="hint">${t('Para publicar também no {0}, conecte em {1}.', names(NETS.filter((n) => !linked(n))), `<a href="#/conexoes">${t('Conexões')}</a>`)}</p>` : ''}
        <label class="checks arte-pronta"><input type="checkbox" id="artePronta"${p.artePronta ? ' checked' : ''}${locked ? ' disabled' : ''}> <b>${t('Arte pronta (sem template)')}</b></label>
        <p class="hint" id="arte-pronta-note">${t('Quando marcado, a imagem vai exatamente como foi enviada, sem corte 4:5, sem logo e sem texto por cima.')}</p>
        ${live()
    ? `${locked ? '' : `<div class="cols"><label class="field">${t('Dia')}<input type="date" id="d" value="${p.planned_on >= dayKey(new Date()) ? p.planned_on : dayKey(addDays(new Date(), 1))}"></label><label class="field">${t('Hora')}<input type="time" id="h" value="${p.scheduled_at ? `${pad(new Date(p.scheduled_at).getHours())}:${pad(new Date(p.scheduled_at).getMinutes())}` : '10:00'}"></label></div>`}
           <div class="acts">${locked ? '' : `<button class="btn" id="sched">${t('Agendar')}</button>`}<button class="btn ghost" id="now">${t('Publicar agora')}</button></div>`
    : `<label class="field narrow">${t('Dia no calendário')}<input type="date" id="plan" value="${p.planned_on || ''}"></label><p class="hint">${t('Baixe as imagens, poste pelo celular e marque aqui como postado.')} ${connectHint(t('as redes'))}</p>`}
        <div class="acts small"><button class="link" id="dl">${p.video ? t('Baixar vídeo') : t('Baixar imagens')}</button><button class="link" id="copy">${t('Copiar legenda')}</button>${canUnfold(p) ? `<a class="btn ghost" href="#/desdobrar/${id}">${t('Desdobrar semana')}</a>` : ''}<button class="link" id="mark">${t('Marcar como postado')}</button><button class="link danger" id="del">${t('Apagar post')}</button></div>
      </section>`;
    wire(locked); renderCopy(locked); state(locked ? '' : t('Salvo'));
    if (p.video) showVideo(); else { slideForm(); draw(true); }
  }
  function renderLabel() {
    const box = $('#ai-label', el), required = requiredAI(p);
    p.is_ai_generated = aiFlag(p);
    const automatic = p.networks.filter(n => n !== 'threads' && !(n === 'tiktok' && p.video));
    const hints = [required ? t('Obrigatório para fotos da Lia e vídeos.') : t('Desative apenas se a mídia não foi gerada por IA.')];
    if (p.is_ai_generated) {
      if (automatic.length) hints.push(t('Selo solicitado no envio para {0}.', names(automatic)));
      if (p.networks.includes('threads')) hints.push(t('Threads: confira o selo no aplicativo.'));
      if (p.video && p.networks.includes('tiktok')) hints.push(t('No rascunho do TikTok no celular, ative também “Conteúdo gerado por IA” antes de publicar.'));
    }
    box.innerHTML = `<div class="checks"><label><input id="isai" type="checkbox" aria-describedby="ai-note"${p.is_ai_generated ? ' checked' : ''}${required || p.status === 'scheduled' ? ' disabled' : ''}>
      <b>AI label</b> ${t('Conteúdo gerado por IA')} <strong>${p.is_ai_generated ? t('Ativo') : t('Desativado')}</strong></label></div>
      <div id="ai-note" role="status">${hints.map(h => `<p>${esc(h)}</p>`).join('')}</div>`;
    $('#isai', box).onchange = e => { p.is_ai_generated = e.target.checked; renderLabel(); $('#isai', box).focus(); touch(); };
  }
  function renderCopy(locked) {
    renderLabel();
    copyFields($('#nt', el), p, { ai: ai(), locked, touch, onActive: (n) => { activeNet = n; }, onAvoid: warnAvoid });
  }
  async function showVideo() {
    const v = $('#vid', el), [src, poster] = await Promise.all([app.be.videoUrl(p.video.path), p.media[0] && app.be.fileUrl(p.media[0].path)]);
    if (poster) v.poster = poster;
    if (src) v.src = src; else toast(t('Não consegui abrir este vídeo. Use MP4 (H.264).'));
  }

  function slideForm() {
    const s = p.slides[cur], n = p.slides.length;
    $$('.thumbs [data-i]', el).forEach((b, i) => b.setAttribute('aria-current', i === cur));
    $('#prev', el).disabled = cur === 0; $('#next', el).disabled = cur === n - 1;
    $('#big', el).setAttribute('aria-label', `${t('Slide {0} de {1}', cur + 1, n)}: ${s.headline}`);
    const box = $('#slide', el);
    box.innerHTML = `<h2>${t('Slide {0} de {1}', cur + 1, n)}</h2>
      <label class="field">${t('Etiqueta')}<input data-f="kicker" maxlength="40" value="${esc(s.kicker)}"></label>
      <label class="field">${t('Título')}<textarea data-f="headline" rows="2" maxlength="140" aria-describedby="head-warn">${esc(s.headline)}</textarea></label>
      <p class="hint" id="head-warn" role="status"${headlineIssue(s.headline, app.brand === 'marcosvorn' ? false : !!s.image, app.brand) ? '' : ' hidden'}>${t('Use palavras curtas no título para manter o impacto visual.')}</p>
      <label class="field">${t('Texto')}<textarea data-f="body" rows="3" maxlength="320">${esc(s.body)}</textarea></label>
      <label class="field">${t('Descrição para quem não enxerga')}<input data-f="alt" maxlength="400" value="${esc(liaPhoto(s) ? slideAlt(s, p.lang) : s.alt)}"${liaPhoto(s) ? ' readonly' : ''}></label>
      <div class="acts small">${app.brand === 'marcosvorn' && !(n > 1 && cur === n - 1) ? '' : `<button type="button" class="link" id="photo">${s.image ? t('Trocar foto') : t('Pôr foto de fundo')}</button>${s.image ? `<button type="button" class="link" id="nophoto">${t('Tirar foto')}</button>` : ''}`}
        ${cur > 0 ? `<button type="button" class="link" id="left">${t('Mover para trás')}</button>` : ''}${cur < n - 1 ? `<button type="button" class="link" id="right">${t('Mover para a frente')}</button>` : ''}
        ${n > 1 ? `<button type="button" class="link danger" id="rm">${t('Apagar slide')}</button>` : ''}</div>`;
    $$('[data-f]', box).forEach((x) => { x.oninput = () => {
      s[x.dataset.f] = x.value;
      if (liaPhoto(s)) $('[data-f="alt"]', box).value = slideAlt(s, p.lang);
      const warn = $('#head-warn', box); if (warn) warn.hidden = !headlineIssue(s.headline, app.brand === 'marcosvorn' ? false : !!s.image, app.brand);
      touch(); draw();
    }; });
    const on = (q, fn) => { const b = $(q, box); if (b) b.onclick = fn; };
    const swap = (a, b) => { [p.slides[a], p.slides[b]] = [p.slides[b], p.slides[a]]; cur = b; touch(); view(); };
    const setPhoto = path => {
      if (liaPhoto(s)) s.alt = [s.kicker, s.headline, s.body].filter(Boolean).join(' ').slice(0, 400);
      s.image = path;
      if (path) p.is_ai_generated = true;
      renderLabel(); touch(); slideForm(); draw();
    };
    on('#photo', () => pickPhoto(setPhoto));
    on('#nophoto', () => setPhoto(null));
    on('#left', () => swap(cur, cur - 1)); on('#right', () => swap(cur, cur + 1));
    on('#rm', () => { p.slides.splice(cur, 1); cur = Math.min(cur, p.slides.length - 1); touch(); view(); });
  }
  function pickPhoto(done) {
    const pool = pickerPhotos({ brand: app.brand, photos: app.photos });
    const d = dialog(`<h2>${t('Foto de fundo')}</h2><div class="photos">${pool.map((u) => `<button data-u="${esc(u)}" aria-label="${t('Usar esta foto')}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>
      <label class="btn ghost file">${t('Subir uma foto')}<input type="file" accept="image/jpeg,image/png,image/webp"></label><button class="link" data-close>${t('Cancelar')}</button>`);
    $$('[data-u]', d).forEach((b) => { b.onclick = () => { done(b.dataset.u); d.close(); }; });
    $('input', d).onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 8 * 1024 * 1024) { toast(t('A foto passou de 8 MB. Use uma menor.')); return; }
      try { done(await app.be.upload(`${id}/fotos/${crypto.randomUUID()}.${f.type.split('/')[1]}`, f)); d.close(); } catch (x) { toast(x.message); }
    };
  }

  function wire(locked) {
    const on = (q, fn) => { const b = $(q, el); if (b) b.onclick = fn; };
    const move = (i) => { cur = Math.min(p.slides.length - 1, Math.max(0, i)); slideForm(); draw(); };
    on('#prev', () => move(cur - 1)); on('#next', () => move(cur + 1));
    $$('.thumbs [data-i]', el).forEach((b) => { b.onclick = () => move(+b.dataset.i); });
    on('#add', () => { p.slides.splice(cur + 1, 0, blank()); cur += 1; touch(); view(); });
    $('#title', el).oninput = (e) => { p.title = e.target.value; touch(); };
    $$('[name=theme]', el).forEach((r) => { r.onchange = () => { p.theme = r.value; touch(); draw(true); }; });
    $$('#nw-nets input', el).forEach((c) => { c.onchange = () => { p.networks = $$('#nw-nets input:checked', el).map((x) => x.value); touch(); renderCopy(locked); }; });
    const plan = $('#plan', el); if (plan) plan.onchange = () => { p.planned_on = plan.value || null; touch(); };
    const ap = $('#artePronta', el); if (ap) ap.onchange = () => { p.artePronta = ap.checked; app.artePronta = ap.checked; touch(); view(); };
    on('#cover', (e) => busy(e.currentTarget, t('Salvando…'), async () => {
      p.media = [{ path: await app.be.upload(`${id}/${Date.now().toString(36)}-01.jpg`, await frame($('#vid', el))), alt: '' }];
      await app.be.updatePost(id, { media: p.media }); tidy(); toast(t('Capa trocada.'));
    }));
    on('#refine', (e) => busy(e.currentTarget, t('Mudando, leva até um minuto…'), async () => {
      const instruction = $('#ask', el).value.trim();
      if (!instruction) throw new Error(t('Escreva o que mudar.'));
      // Cada slide vai com um id, e o Claude devolve o mesmo id: é por ele que a foto volta ao slide certo.
      const before = p.slides.map((s, i) => ({ ...s, id: `s${i + 1}` }));
      const { draft, avoid } = await app.be.call('refine', { instruction, lang: p.lang, ui, is_ai_generated: aiFlag(p), post: { title: p.title, slides: before.map(({ image, ...s }) => s), caption: p.caption, hashtags: p.hashtags } });
      Object.assign(p, draft, { slides: keepPhotos(before, draft.slides) });
      warnAvoid(avoid);
      cur = Math.min(cur, p.slides.length - 1); touch(); if (el.isConnected) view();
    }));
    on('#unlock', (e) => busy(e.currentTarget, null, async () => { p = await app.be.updatePost(id, { status: 'draft', planned_on: dayKey(p.scheduled_at) }); view(); }));

    // Deixa as imagens prontas no servidor e agenda. "Agora" é um agendamento para este minuto.
    const schedule = async (at) => {
      check(); await flush();
      const blobs = await renderAll(), run = Date.now().toString(36);
      const media = await Promise.all(blobs.map(async (b, i) => ({ path: await app.be.upload(`${id}/${run}-${pad(i + 1)}.jpg`, b), alt: p.video ? '' : slideAlt(p.slides[i], p.lang) })));
      p = await app.be.updatePost(id, { is_ai_generated: aiFlag(p), status: 'scheduled', scheduled_at: at.toISOString(), media, planned_on: dayKey(at) });
      tidy();
    };
    on('#sched', (e) => busy(e.currentTarget, t('Preparando as imagens…'), async () => {
      const [h, m] = ($('#h', el).value || '').split(':').map(Number);
      if (!$('#d', el).value || Number.isNaN(h)) throw new Error(t('Escolha o dia e a hora.'));
      const at = fromDay($('#d', el).value); at.setHours(h, m);
      if (at < Date.now()) throw new Error(t('Este horário já passou.'));
      await schedule(at); toast(t('Agendado.')); go('#/calendario');
    }));
    on('#now', () => {
      try { check(); } catch (e) { toast(e.message); return; }
      const left = p.networks.filter((n) => !p.results[n]?.id), air = left.filter((n) => n !== 'tiktok');
      const d = dialog(`<h2>${t('Publicar agora?')}</h2>${air.length ? `<p>${t('O post vai para o ar no {0} assim que você confirmar.', esc(names(air)))}</p>` : ''}${left.includes('tiktok') ? `<p>${t('No TikTok ele chega como rascunho, e você termina no app.')}</p>` : ''}<div class="acts"><button class="btn" id="yes">${t('Publicar')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
      $('#yes', d).onclick = (e) => busy(e.currentTarget, t('Publicando, não feche…'), async () => {
        try {
          // Publicar agora passa por scheduled: o banco recusa draft → publishing (P0001).
          // Arte pronta usa o mesmo caminho, e renderAll já devolve a imagem original, sem template.
          if (locked) p = await app.be.updatePost(id, { is_ai_generated: aiFlag(p), status: 'scheduled', scheduled_at: new Date().toISOString() }); else await schedule(new Date());
          const r = await app.be.call('publish', { id });
          d.close();
          if (r.ok) { toast(p.networks.includes('tiktok') ? t('Pronto. Falta abrir o aviso no app do TikTok e publicar por lá.') : t('Post no ar.')); go('#/publicados'); return; }
          if (r.waiting) { toast(t('Uma rede ainda está processando o vídeo. Ele termina de sair sozinho em alguns minutos.')); go('#/calendario'); return; }
        } catch (x) { d.close(); toast(x.message); }
        await reload(); const fresh = app.posts.find((x) => x.id === id);
        if (fresh && fresh.status !== 'published' && fresh.status !== 'publishing') { p = fresh; view(); } else go('#/publicados');
      });
    });
    on('#dl', (e) => busy(e.currentTarget, t('Gerando…'), async () => {
      if (p.video) { const u = await app.be.videoUrl(p.video.path, 'miami-versum.mp4'); if (!u) throw new Error(t('Não consegui abrir este vídeo. Use MP4 (H.264).')); const a = document.createElement('a'); a.href = u; a.click(); return; }
      if (!p.artePronta && p.slides.some((s) => !s.headline.trim())) throw new Error(t('Tem slide sem título. Escreva ou apague o slide.'));
      const files = (await renderAll()).map((b, i) => new File([b], `miami-versum-${pad(i + 1)}.jpg`, { type: 'image/jpeg' }));
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files })) { try { await navigator.share({ files }); } catch (x) { if (x.name !== 'AbortError') throw x; } return; }
      for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); await new Promise((r) => setTimeout(r, 250)); }
    }));
    on('#copy', async () => { const text = (activeNet && tabText(p, activeNet)) || fullCaption(p); try { await navigator.clipboard.writeText(text); toast(t('Legenda copiada.')); } catch { toast(t('Não consegui copiar. Selecione o texto da legenda.')); } });
    on('#mark', () => {
      const d = dialog(`<h2>${t('Marcar como postado')}</h2><form><label class="field">${t('Link do post, se tiver')}<input id="lk" type="url" placeholder="https://www.instagram.com/p/…"></label><div class="acts"><button class="btn">${t('Marcar')}</button><button type="button" class="btn ghost" data-close>${t('Cancelar')}</button></div></form>`);
      $('form', d).onsubmit = (e) => { e.preventDefault(); busy($('.btn', d), null, async () => {
        const link = $('#lk', d).value.trim();
        if (link && !safeUrl(link)) throw new Error(t('O link precisa começar com https://'));
        await flush();
        // Guarda a capa para aparecer em Postados.
        if (p.slides.every((s) => s.headline.trim()) && p.status !== 'scheduled') { const [b] = await renderAll(); p = await app.be.updatePost(id, { media: [{ path: await app.be.upload(`${id}/${Date.now().toString(36)}-01.jpg`, b), alt: p.slides[0] ? slideAlt(p.slides[0], p.lang) : '' }] }); }
        await app.be.markPosted(id, link); d.close(); go('#/publicados');
      }); };
    });
    on('#del', () => {
      const d = dialog(`<h2>${t('Apagar este post?')}</h2><p>${t('Não dá para desfazer.')}</p><div class="acts"><button class="btn" id="yes">${t('Apagar')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
      $('#yes', d).onclick = (e) => busy(e.currentTarget, null, async () => { clearTimeout(timer); dirty = false; await app.be.deletePost(id); gone = true; app.be.cleanFiles(id, [], true).catch(console.warn); if (p.video?.path) app.be.deleteVideo(p.video.path); d.close(); go('#/calendario'); });
    });
  }
  // Imagens que o post deixou de usar: trocadas, tiradas ou de um agendamento antigo.
  let gone = false;
  const tidy = () => { if (!gone) app.be.cleanFiles(id, [...p.media.map((m) => m.path), ...p.slides.map((s) => s.image).filter(Boolean)]).catch(console.warn); };
  // Fechar a aba ou trocar de app: salva o que falta, e avisa se ainda não terminou.
  const onLeave = (e) => { if (!dirty && !busySaving) return; flush().catch(() => {}); if (e.type === 'beforeunload') { e.preventDefault(); e.returnValue = ''; } };
  const onHide = (e) => { if (document.visibilityState === 'hidden') onLeave(e); };
  window.addEventListener('beforeunload', onLeave); window.addEventListener('pagehide', onLeave); document.addEventListener('visibilitychange', onHide);
  view();
  return async () => {
    try { await flush(); if (!gone) tidy(); } finally {
      window.removeEventListener('beforeunload', onLeave); window.removeEventListener('pagehide', onLeave); document.removeEventListener('visibilitychange', onHide);
    }
  };
}

// ------------------------------------------------------------------ calendário
export function calendar(el, _, q) {
  const start = /^\d{4}-\d\d-\d\d$/.test(q.get('semana') || '') ? monday(fromDay(q.get('semana'))) : monday(new Date());
  const days = [...Array(7)].map((_, i) => dayKey(addDays(start, i))), key = dayKey(new Date());
  const loose = app.posts.filter((p) => !when(p) && p.status !== 'published');
  const card = (p) => `<a class="card ${p.status}" href="${href(p)}">${chip(p)}<b>${esc(name(p))}</b><small>${p.status === 'published' ? fmtTime(p.published_at) : p.status === 'scheduled' ? fmtTime(p.scheduled_at) : `${p.video ? t('Vídeo') : p.slides.length > 1 ? t('Carrossel, {0} slides', p.slides.length) : t('Imagem única')}`}</small></a>`;
  el.innerHTML = `
    <header class="head"><div><h1>${t('Calendário')}</h1><p>${t('{0} a {1}', fmtDate(fromDay(days[0])), fmtDate(fromDay(days[6])))}</p></div>
      <div class="acts"><a class="btn ghost sq" href="#/calendario?semana=${dayKey(addDays(start, -7))}" aria-label="${t('Semana anterior')}">←</a><a class="btn ghost" href="#/calendario">${t('Hoje')}</a><a class="btn ghost sq" href="#/calendario?semana=${dayKey(addDays(start, 7))}" aria-label="${t('Próxima semana')}">→</a>${ai() ? `<button class="btn" id="plan">${t('Planejar com o Claude')}</button>` : ''}</div></header>
    <div class="week">${days.map((d) => `<section class="${d === key ? 'now' : ''}"><h2><small>${fmtWeekday(fromDay(d))}</small> ${fromDay(d).getDate()}</h2>
      ${app.posts.filter((p) => when(p) === d).sort((a, b) => String(a.scheduled_at || a.published_at || '').localeCompare(String(b.scheduled_at || b.published_at || ''))).map(card).join('')}
      ${d >= key ? `<a class="plus" href="#/criar?dia=${d}" aria-label="${t('Criar post para {0}', esc(fmtFull(fromDay(d))))}">+</a>` : ''}</section>`).join('')}</div>
    ${loose.length ? `<section><h2>${t('Sem data')}</h2>${loose.map((p) => `<a class="row" href="${href(p)}"><b>${esc(name(p))}</b>${chip(p)}</a>`).join('')}</section>` : ''}`;
  if (!ai()) return;
  $('#plan', el).onclick = () => {
    const free = days.filter((d) => d >= key);
    if (!free.length) { toast(t('Esta semana já passou. Avance para a próxima.')); return; }
    const d = dialog(`<h2>${t('Planejar a semana')}</h2><form>
      <fieldset class="field"><legend>${t('Dias com post')}</legend><div class="checks">${free.map((k) => `<label><input type="checkbox" value="${k}"${app.posts.some((p) => when(p) === k) ? '' : ' checked'}> ${fmtWeekday(fromDay(k))} ${fromDay(k).getDate()}</label>`).join('')}</div></fieldset>
      <label class="field">${t('Tem algum foco esta semana?')}<textarea id="fc" rows="3" placeholder="${t('Opcional. Ex.: mostrar o que é GEO para donos de clínica')}"></textarea></label>
      <label class="field">${t('Idioma dos posts')}${langSelect('lg', 'en')}</label>
      <div class="acts"><button class="btn">${t('Montar a semana')}</button><button type="button" class="btn ghost" data-close>${t('Cancelar')}</button></div></form>`);
    $('form', d).onsubmit = (e) => { e.preventDefault(); busy($('form .btn', d), t('Pensando, leva até um minuto…'), async () => {
      const lang = $('#lg', d).value;
      const { items } = await app.be.call('plan', { days: $$('.checks input:checked', d).map((x) => x.value), focus: $('#fc', d).value, lang, ui });
      d.innerHTML = `<h2>${t('Sugestão para a semana')}</h2><form>${items.map((x, i) => `<label class="idea"><input type="checkbox" value="${i}" checked><span><small>${fmtWeekday(fromDay(x.day))} ${fromDay(x.day).getDate()}, ${x.format === 'single' ? t('imagem única') : t('carrossel')}</small><b>${esc(x.title)}</b>${esc(x.brief)}<em>${esc(x.why)}</em></span></label>`).join('')}
        <div class="acts"><button class="btn">${t('Guardar no calendário')}</button><button type="button" class="btn ghost" data-close>${t('Descartar')}</button></div></form>`;
      $('form', d).onsubmit = (e2) => { e2.preventDefault(); busy($('form .btn', d), null, async () => {
        const keep = $$('input:checked', d).map((c) => items[+c.value]);
        if (!keep.length) throw new Error(t('Escolha pelo menos uma ideia.'));
        await app.be.createPosts(keep.map((x) => ({ title: x.title, brief: x.brief, lang, planned_on: x.day, slides: Array.from({ length: x.format === 'single' ? 1 : 6 }, blank) })));
        d.close(); go(`#/calendario?semana=${days[0]}`); if (location.hash.endsWith(days[0])) await reload();
      }); };
    }); };
  };
}

// ------------------------------------------------------------------ postados
const interactions = (m) => { const v = [m.likes, m.comments, m.saves, m.shares].filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
export const add = (list, f) => { const v = list.map(f).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
const syncButton = (el, again) => {
  const b = $('#sync', el); if (!b) return;
  b.onclick = () => busy(b, t('Buscando os números…'), async () => { await app.be.call('sync'); toast(t('Números atualizados.')); again(); });
};
const syncNote = () => (app.settings.last_sync ? t('Números de {0}, {1}.', fmtDate(app.settings.last_sync.at), fmtTime(app.settings.last_sync.at)) : '');

const stuck = (p) => p.status === 'publishing' && p.claimed_at && Date.now() - new Date(p.claimed_at) > 5 * 6e4;
export async function published(el) {
  const list = app.posts.filter((p) => p.status === 'published' || p.status === 'publishing').sort((a, b) => String(b.published_at || '9').localeCompare(String(a.published_at || '9')));
  const metrics = await app.be.metrics();
  const cover = async (p) => safeUrl(p.results.instagram?.thumb) || (p.media[0] ? app.be.fileUrl(p.media[0].path) : null);
  const covers = await Promise.all(list.map(cover));
  el.innerHTML = `
    <header class="head"><div><h1>${t('Postados')}</h1><p>${syncNote() || t('O que já foi para o ar.')}</p></div>${live() ? `<button class="btn ghost" id="sync">${t('Atualizar')}</button>` : ''}</header>
    ${list.length ? `<div class="grid">${list.map((p, i) => {
    const m = metrics.filter((x) => x.post_id === p.id);
    const links = [...NETS.map((n) => [NET[n], openable(p.results[n]?.permalink)]), [t('Ver post'), p.results.manual?.permalink]].filter(([, u]) => safeUrl(u));
    const brand = localStorage.getItem('mv-office-brand') || 'versum';
    const publishedNets = new Set(Object.keys(p.results || {}).map((k) => String(k)).filter((n) => p.results[n]?.id));
    const pendingNets = NETS.filter((n) => p.status === 'published' && linked(n) && offered(n, p) && !publishedNets.has(n) && (p.brand || 'versum') === brand);
    const pendingHtml = pendingNets.map((n) => `<button class="btn ghost small" data-net="${n}" data-id="${esc(p.id)}">${t('Publicar em rede pendente')} · ${NET[n]}</button>`).join('');
    return `<article>${covers[i] ? `<img src="${esc(covers[i])}" alt="${esc(p.media[0]?.alt || '')}" loading="lazy">` : `<div class="noimg">${t('Sem capa')}</div>`}
        <h2>${esc(name(p))}</h2><p>${p.status === 'publishing' ? t('Publicando agora') : `${fmtDate(p.published_at)}, ${fmtTime(p.published_at)}`}${p.results.manual ? t(', postado à mão') : ''}</p>
        ${m.length ? `<dl><div><dt>${t('Visualizações')}</dt><dd>${fmtNum(add(m, (x) => x.views))}</dd></div><div><dt>${t('Interações')}</dt><dd>${fmtNum(add(m, interactions))}</dd></div></dl>` : ''}
        ${p.results.tiktok?.id ? `<p>${t('TikTok: rascunho enviado ao app')}</p>` : ''}
        ${stuck(p) ? `<button class="btn ghost" data-stuck="${p.id}">${t('Destravar')}</button>` : ''}
        ${links.length ? `<p class="links">${links.map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${l} ↗</a>`).join('')}</p>` : ''}
        ${pendingHtml}
        ${canUnfold(p) ? `<a class="btn" href="#/desdobrar/${p.id}">${t('Desdobrar semana')}</a>` : ''}</article>`;
  }).join('')}</div>` : `<div class="empty"><h2>${t('Nada postado ainda')}</h2><p>${t('Quando um post sair, ele aparece aqui com os números.')}</p><a class="btn" href="#/criar">${t('Criar post')}</a></div>`}`;
  // Capas do Instagram vêm da Meta e o endereço vence: sem ela, mostra o aviso.
  $$('.grid img', el).forEach((i) => { i.onerror = () => { const x = document.createElement('div'); x.className = 'noimg'; x.textContent = t('Sem capa'); i.replaceWith(x); }; });
  // Destravar não publica nada: o post vai para "Não saiu", e quem decide tentar de novo é a pessoa.
  $$('[data-stuck]', el).forEach((b) => { b.onclick = () => {
    const d = dialog(`<h2>${t('Destravar este post?')}</h2><p>${t('Antes, abra as redes deste post e veja se ele já saiu. Se saiu, marque como postado na próxima tela. Se não saiu, agende de novo.')}</p><div class="acts"><button class="btn" id="yes">${t('Já conferi, destravar')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
    $('#yes', d).onclick = (e) => busy(e.currentTarget, null, async () => { await app.be.unstick(b.dataset.stuck); d.close(); go(`#/post/${b.dataset.stuck}`); });
  }; });
  syncButton(el, () => go('#/publicados'));
}

// ------------------------------------------------------------------ números
export async function numbers(el, _, q) {
  const range = q.get('dias') === '90' ? 90 : 30;
  const [metrics, fol] = await Promise.all([app.be.metrics(), app.be.followers()]);
  // O TikTok não entra: o back-office manda o rascunho e não fica sabendo do resto.
  const with_ = NETS.filter((n) => n !== 'tiktok' && (linked(n) || metrics.some((m) => m.network === n))), net = with_.includes(q.get('rede')) ? q.get('rede') : 'todas';
  const since = addDays(new Date(), -range), on = net === 'todas' ? with_ : [net];
  const posts = app.posts.filter((p) => p.status === 'published' && new Date(p.published_at) >= since)
    .map((p) => ({ p, m: metrics.filter((x) => x.post_id === p.id && on.includes(x.network)) })).filter((x) => x.m.length);
  const all = posts.flatMap((x) => x.m);
  const latest = (n) => fol.find((f) => f.network === n), before = (n) => fol.filter((f) => f.network === n && f.day >= dayKey(since)).at(-1);
  const total = add(on, (n) => latest(n)?.followers);
  const comparable = on.every((n) => !latest(n) || before(n)?.day !== latest(n).day);
  const delta = total != null && comparable ? total - add(on, (n) => before(n)?.followers) : null;
  const tile = (l, v, note = '') => `<div class="tile"><p>${l}</p><b>${fmtNum(v)}</b>${note ? `<small>${note}</small>` : ''}</div>`;
  const top = posts.map((x) => ({ ...x, v: add(x.m, (k) => k.views) })).filter((x) => x.v != null).sort((a, b) => b.v - a.v).slice(0, 10);
  const max = Math.max(1, ...top.map((x) => x.v));
  const opt = (label, r, d, cur) => `<a href="#/numeros?rede=${r}&dias=${d}"${cur ? ' aria-current="true"' : ''}>${label}</a>`;
  el.innerHTML = `
    <header class="head"><div><h1>${t('Números')}</h1><p>${syncNote() || t('Desempenho dos posts.')}</p></div>${live() ? `<button class="btn ghost" id="sync">${t('Atualizar')}</button>` : ''}</header>
    ${live() ? '<section id="board"></section>' : ''}
    <div class="filters"><div class="seg links">${opt(t('Todas'), 'todas', range, net === 'todas')}${with_.map((n) => opt(NET[n], n, range, net === n)).join('')}</div><div class="seg links">${opt(t('30 dias'), net, 30, range === 30)}${opt(t('90 dias'), net, 90, range === 90)}</div></div>
    ${all.length || total != null ? `
    <div class="tiles">${tile(t('Visualizações'), add(all, (m) => m.views))}${tile(t('Interações'), add(all, interactions), t('Curtidas, comentários, salvos e compartilhamentos'))}${tile(t('Posts no período'), posts.length)}${tile(t('Seguidores'), total, delta != null ? t('{0} no período', `${delta >= 0 ? '+' : '−'}${fmtNum(Math.abs(delta))}`) : '')}</div>
    ${top.length ? `<section><h2>${t('Posts mais vistos')}</h2><div class="bars">${top.map((x) => `<div class="bar" tabindex="0"><span>${esc(name(x.p))}</span><div><i style="width:${Math.max(0.5, x.v / max * 100)}%"></i><b>${fmtNum(x.v)}</b></div><p class="tip">${t('{0}. {1} de alcance, {2} interações.', fmtDate(x.p.published_at), fmtNum(add(x.m, (m) => m.reach)), fmtNum(add(x.m, interactions)))}</p></div>`).join('')}</div></section>
    <section><h2>${t('Todos os números')}</h2><div class="scroll"><table><thead><tr><th>${t('Post')}</th><th>${t('Data')}</th><th>${t('Visualizações')}</th><th>${t('Alcance')}</th><th>${t('Curtidas')}</th><th>${t('Coment.')}</th><th>${t('Salvos')}</th><th>${t('Compart.')}</th><th>${t('Cliques')}</th></tr></thead><tbody>
      ${posts.map((x) => `<tr><td>${esc(name(x.p))}</td><td>${fmtDate(x.p.published_at)}</td>${['views', 'reach', 'likes', 'comments', 'saves', 'shares', 'clicks'].map((k) => { const v = add(x.m, (m) => m[k]); return `<td>${v == null ? '·' : fmtNum(v)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>` : ''}`
    : `<div class="empty"><h2>${t('Ainda sem números')}</h2><p>${live() ? t('Eles chegam uma vez por dia, ou agora se você tocar em Atualizar.') : `${t('Os números vêm direto das redes.')} ${connectHint(t('as redes'))}`}</p></div>`}`;
  syncButton(el, () => go(location.hash));
  if (live()) board($('#board', el), metrics);
}
