// Miami Versum · back-office · Conversas: o WhatsApp da Miami Versum, ligado aos leads.
// O Claude só sugere. Nada sai daqui sem a pessoa apertar Enviar.
import qrcode from './vendor/qrcode-2.0.4.js';
import { app, go } from './state.js';
import { $, $$, esc, toast, busy, dialog, warnAvoid, fmtDate, fmtTime, dayKey } from './util.js';
import { t, lang as ui } from './i18n.js';
import { SEGMENTS, STAGES, segments, options, fmtPhone, clip } from './leads.js';

const DAY = 864e5, POLL = 8000;
const who = (c) => c.name || (c.phone ? fmtPhone(c.phone) : c.username ? `@${c.username}` : t('Sem nome'));
const KIND = { image: 'Foto', video: 'Vídeo', audio: 'Áudio', document: 'Arquivo', sticker: 'Figurinha', location: 'Localização', contacts: 'Contato', reaction: 'Reação', unsupported: 'Mensagem que o WhatsApp não mostra aqui' };
const stamp = (d) => (dayKey(d) === dayKey(new Date()) ? fmtTime(d) : fmtDate(d));
const shut = (c) => c.blocked || c.lead?.stage === 'do_not_contact';
const until = (c) => (c.last_in_at ? Date.parse(c.last_in_at) + DAY : 0);
// O que a pessoa começou a escrever fica guardado enquanto ela passa de uma conversa para outra.
const drafts = new Map();
const HELLO = { en: 'Hi, I would like to talk to Miami Versum about my project.', pt: 'Oi, quero conversar com a Miami Versum sobre o meu projeto.', es: 'Hola, quiero hablar con Miami Versum sobre mi proyecto.' };

// Vale a mesma conta em todas as telas: o menu mostra quantas mensagens esperam leitura.
export async function badge() {
  if (app.role !== 'owner' || document.hidden) return;
  const n = await app.be.waUnread().catch(() => null), a = $('.side [data-k="conversas"]');
  if (n == null || !a) return;
  $('.count', a)?.remove();
  if (n) a.insertAdjacentHTML('beforeend', `<b class="count">${n}<span class="sr"> ${t('não lidas')}</span></b>`);
}

export async function conversas(el, id) {
  const conn = app.settings.whatsapp;
  let chats = await app.be.waChats(), msgs = [], open = null, timer, dead = false;
  if (!conn && !chats.length) {
    el.innerHTML = `<header class="head"><div><h1>${t('Conversas')}</h1><p>${t('O WhatsApp da Miami Versum dentro do back-office, ligado aos seus leads.')}</p></div></header>
      <div class="empty"><h2>${t('O WhatsApp ainda não está conectado')}</h2><p>${t('Depois de conectar, quem escrever para o número da Miami Versum aparece aqui. O Claude sugere a resposta, e você revisa e envia.')}</p><a class="btn" href="#/conexoes">${t('Abrir Conexões')}</a></div>`;
    return undefined;
  }
  el.innerHTML = `<header class="head"><div><h1>${t('Conversas')}</h1><p>${conn ? esc(fmtPhone(conn.phone)) : t('WhatsApp desconectado. Você lê as conversas, mas não responde.')}</p></div><div class="acts">${conn ? `<button class="btn ghost" id="entry">${t('Link e QR')}</button>` : `<a class="btn ghost" href="#/conexoes">${t('Abrir Conexões')}</a>`}</div></header>
    <div class="chat ${id ? 'one' : ''}"><nav class="chat-list" aria-label="${t('Conversas')}"></nav><section class="chat-main"></section></div>`;
  const listEl = $('.chat-list', el), main = $('.chat-main', el);

  function drawList() {
    listEl.innerHTML = chats.length ? chats.map((c) => `<a href="#/conversas/${c.id}" ${c.id === id ? 'aria-current="page"' : ''}><b>${esc(who(c))}</b><time>${c.last_at ? stamp(c.last_at) : ''}</time>
      <span>${c.last_dir === 'out' ? `${t('Você')}: ` : ''}${esc(c.last_text) || t('Arquivo')}</span>${c.unread && c.id !== id ? `<i class="count">${c.unread}<span class="sr"> ${t('não lidas')}</span></i>` : ''}</a>`).join('') : `<p class="none">${t('Ninguém escreveu ainda. Divulgue o link ou o QR para receber a primeira mensagem.')}</p>`;
  }
  const file = (m) => {
    if (!m.media) return '';
    if (!m.media.path) return `<button class="link" data-file="${m.id}">${t('Buscar arquivo')}</button>`;
    return `<span data-path="${esc(m.media.path)}" data-kind="${esc(m.kind)}" data-name="${esc(m.media.name || '')}">${t('Carregando…')}</span>`;
  };
  const TICK = { sending: 'Enviando', sent: 'Enviada', delivered: 'Entregue', read: 'Lida', failed: 'Não saiu' };
  // Uma linha parada em "enviando" quer dizer que ninguém confirmou.
  const state = (m) => (m.dir === 'in' ? '' : ` · ${m.status === 'sending' && Date.now() - Date.parse(m.at) > 12e4 ? t('Sem confirmação') : t(TICK[m.status])}`);
  const bubble = (m) => `<div class="msg ${m.dir} ${m.status === 'failed' ? 'bad' : ''}">${m.kind === 'text' || m.kind === 'button' || m.kind === 'interactive' ? '' : `<small>${t(KIND[m.kind] || 'Mensagem')}${m.media?.name ? `: ${esc(m.media.name)}` : ''}</small>`}${file(m)}${m.body ? `<p>${esc(m.body)}</p>` : ''}<time>${fmtTime(m.at)}${state(m)}</time>${m.error ? `<em>${esc(t(m.error))}</em>` : ''}</div>`;
  const urls = new Map();
  async function fill(box) {
    await Promise.all($$('[data-path]', box).map(async (s) => {
      const { path, kind, name } = s.dataset, url = urls.get(path) || await app.be.waFileUrl(path, kind === 'document' ? name || true : false);
      if (!url) { s.textContent = t('Não consegui abrir o arquivo.'); return; }
      urls.set(path, url);
      s.innerHTML = kind === 'image' || kind === 'sticker' ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><img src="${esc(url)}" alt="${t('Foto recebida')}"></a>`
        : kind === 'audio' ? `<audio controls preload="none" src="${esc(url)}"></audio>` : kind === 'video' ? `<video controls preload="none" src="${esc(url)}"></video>` : `<a href="${esc(url)}" rel="noopener noreferrer">${t('Baixar arquivo')}</a>`;
    }));
  }
  let drawn = '', stick = true;
  const bottom = () => { const box = $('#log', main); if (box && stick) box.scrollTop = box.scrollHeight; };
  async function drawLog(force) {
    const box = $('#log', main), now = JSON.stringify(msgs.map((m) => [m.id, m.status, m.media?.path]));
    if (!box || (now === drawn && !force)) return;
    drawn = now;
    let day = '';
    box.innerHTML = msgs.map((m) => { const d = dayKey(m.at), head = d === day ? '' : `<p class="day">${d === dayKey(new Date()) ? t('Hoje') : fmtDate(m.at)}</p>`; day = d; return head + bubble(m); }).join('');
    bottom();
    $$('[data-file]', box).forEach((b) => { b.onclick = () => busy(b, t('Buscando…'), async () => { await app.be.call('wa_file', { id: b.dataset.file }); await pull(); }); });
    await fill(box);
    // A foto ocupa espaço só depois de abrir.
    $$('img', box).forEach((i) => { i.onload = bottom; }); bottom();
  }

  let mode = '';
  const modeOf = () => (shut(open) ? 'shut' : !conn ? 'off' : until(open) <= Date.now() ? 'late' : 'open');
  function drawBox() {
    mode = modeOf();
    const box = $('#reply', main), keep = $('textarea', box)?.value ?? drafts.get(id) ?? '';
    if (mode === 'shut') {
      box.innerHTML = `<div class="alert"><p><b>${t('Não contatar.')}</b> ${t('Esta pessoa pediu para não receber contato, então a resposta fica bloqueada.')}</p>${open.blocked ? `<button class="link" id="free">${t('Desbloquear')}</button>` : `<a href="#/leads/${open.lead.id}">${t('Abrir o lead')}</a>`}</div>`;
      const f = $('#free', box);
      if (f) f.onclick = () => ask(t('Voltar a responder?'), t('Só desbloqueie se a pessoa voltou a falar com você. Se ela é um lead, mude a etapa dele também.'), t('Desbloquear'), async () => { await app.be.saveWaChat(id, { blocked: false }); await pull(true); });
      return;
    }
    if (mode !== 'open') {
      box.innerHTML = `<p class="hint">${mode === 'off' ? t('Conecte o WhatsApp para responder.') : t('Passaram 24 horas desde a última mensagem desta pessoa. O WhatsApp só deixa responder depois que ela escrever de novo.')}</p>`;
      return;
    }
    box.innerHTML = `<div id="note"></div><label class="sr" for="tx">${t('Sua resposta')}</label><textarea id="tx" rows="3" maxlength="4096" placeholder="${t('Sua resposta')}"></textarea>
      <div class="acts"><button class="btn" id="send">${t('Enviar')}</button>${app.settings.anthropic ? `<button class="btn ghost" id="think">${t('Sugerir com o Claude')}</button>` : ''}<span class="hint">${t('Você pode responder até {0}, {1}.', fmtDate(until(open)), fmtTime(until(open)))}</span></div>`;
    const tx = $('#tx', box); tx.value = keep;
    tx.oninput = () => { drafts.set(id, tx.value); };
    $('#send', box).onclick = (e) => {
      const body = tx.value.trim(), chat = id;
      if (!body) { toast(t('Escreva a mensagem.')); tx.focus(); return; }
      tx.disabled = true;
      busy(e.currentTarget, t('Enviando…'), async () => {
        try { await app.be.call('wa_send', { id: chat, body, key: crypto.randomUUID() }); stick = true; drafts.delete(chat); if (tx.isConnected) { tx.value = ''; $('#note', box).innerHTML = ''; } }
        finally { tx.disabled = false; await pull().catch(() => {}); }
      });
    };
    const th = $('#think', box);
    if (th) th.onclick = () => busy(th, t('O Claude está lendo…'), async () => {
      const r = await app.be.call('wa_suggest', { id, ui });
      if (!tx.isConnected) return;
      const put = () => { tx.value = r.reply; drafts.set(id, r.reply); tx.focus(); };
      // O texto que a pessoa já escreveu não some: ela decide se troca.
      if (tx.value.trim() && tx.value.trim() !== r.reply) {
        $('#note', box).innerHTML = `<div class="setup"><p>${esc(r.note)}</p><p class="say">${esc(r.reply)}</p><button class="link" id="use">${t('Usar esta resposta')}</button></div>`;
        $('#use', box).onclick = () => { put(); $('#note', box).innerHTML = r.note ? `<p class="hint">${esc(r.note)}</p>` : ''; };
      } else { put(); $('#note', box).innerHTML = r.note ? `<p class="hint">${esc(r.note)}</p>` : ''; }
      warnAvoid(r.avoid);
    });
  }
  const ask = (title, text, yes, fn) => { const d = dialog(`<h2>${title}</h2><p>${text}</p><div class="acts"><button class="btn" id="yes">${yes}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`); $('#yes', d).onclick = (e) => busy(e.currentTarget, null, async () => { await fn(); d.close(); }); };

  function drawHead() {
    const l = open.lead, sub = [open.phone && open.name ? fmtPhone(open.phone) : '', open.username ? `@${open.username}` : ''].filter(Boolean).join(' · ');
    $('#top', main).innerHTML = `<a class="back" href="#/conversas" aria-label="${t('Voltar')}">←</a><div><h2>${esc(who(open))}</h2><p>${esc(sub)}</p></div>
      <div class="acts">${l ? `<a class="btn ghost" href="#/leads/${l.id}">${esc(l.company)}</a><span class="chip sent">${STAGES[l.stage]}</span>` : `<button class="btn ghost" id="lead">${t('Ligar a um lead')}</button>`}
        <button class="link danger" id="stop" ${shut(open) ? 'hidden' : ''}>${t('Não contatar')}</button><button class="link danger" id="del" ${open.blocked ? 'hidden' : ''}>${t('Apagar')}</button></div>`;
    const b = $('#lead', main); if (b) b.onclick = () => busy(b, null, link);
    $('#stop', main).onclick = () => ask(t('Bloquear esta conversa?'), t('A resposta fica bloqueada aqui. As mensagens que a pessoa mandar continuam chegando.'), t('Não contatar'), async () => { await app.be.saveWaChat(id, { blocked: true }); await pull(true); });
    $('#del', main).onclick = () => ask(t('Apagar esta conversa?'), t('As mensagens e os arquivos somem daqui e não voltam. O lead continua.'), t('Apagar'), async () => { await app.be.deleteWaChat(id); drafts.delete(id); go('#/conversas'); });
  }
  // Um lead que já existe aparece na lista; qualquer outro nome cria um novo.
  async function link() {
    const leads = await app.be.leads(), label = (l) => [l.company, l.city].filter(Boolean).join(', '), by = new Map(leads.map((l) => [label(l), l]));
    const d = dialog(`<h2>${t('Ligar a um lead')}</h2><p>${t('Escolha um lead da lista ou escreva um nome novo para criar.')}</p><form><label class="field">${t('Empresa ou pessoa')}<input id="lc" required maxlength="200" list="ll" autocomplete="off"></label><datalist id="ll">${leads.map((l) => `<option value="${esc(label(l))}">`).join('')}</datalist>
      <label class="field" id="lsw">${t('Público')}<select id="ls">${options(segments(), Object.keys(SEGMENTS)[0])}</select></label><p class="hint" id="lh"></p><div class="acts"><button class="btn"></button><button type="button" class="btn ghost" data-close>${t('Cancelar')}</button></div></form>`);
    const input = $('#lc', d), sync = () => { const l = by.get(input.value.trim()); $('#lsw', d).hidden = Boolean(l); $('form .btn', d).textContent = l ? t('Ligar a este lead') : t('Criar lead'); $('#lh', d).textContent = l ? t('Este lead já existe. A conversa vai aparecer na página dele.') : t('O lead novo entra na etapa Responded, com o próximo passo para hoje.'); };
    input.value = open.name || ''; input.oninput = sync; sync(); input.select();
    $('form', d).onsubmit = (e) => { e.preventDefault(); const l = by.get(input.value.trim()); busy($('form .btn', d), t('Salvando…'), async () => { await app.be.call('wa_lead', l ? { id, lead_id: l.id } : { id, company: input.value.trim(), segment: $('#ls', d).value, day: dayKey(new Date()), ui }); d.close(); await pull(true); toast(t('Conversa ligada ao lead.')); }); };
  }

  // Busca o que mudou sem mexer no que a pessoa está escrevendo.
  async function pull(full) {
    chats = await app.be.waChats();
    if (dead) return;
    drawList();
    if (!id) return;
    const next = chats.find((c) => c.id === id);
    if (!next) return;
    msgs = await app.be.waMessages(id);
    if (dead) return;
    const was = JSON.stringify([open?.lead, open?.blocked, open?.name, open?.last_in_at]);
    open = next;
    const changed = full || was !== JSON.stringify([open.lead, open.blocked, open.name, open.last_in_at]);
    if (changed) drawHead();
    if ((changed || mode !== modeOf()) && !$('#reply [aria-busy]', main)) drawBox();
    await drawLog();
    if (open.unread && !document.hidden) { await app.be.saveWaChat(id, { unread: 0 }); badge(); }
  }

  drawList();
  open = id ? chats.find((c) => c.id === id) : null;
  if (open) {
    main.innerHTML = `<header id="top"></header><div id="log" tabindex="0" role="log" aria-label="${t('Mensagens')}"></div><div id="reply"></div>`;
    const log = $('#log', main); log.onscroll = () => { stick = log.scrollHeight - log.scrollTop - log.clientHeight < 80; };
    drawHead(); drawBox(); await pull();
  } else main.innerHTML = `<div class="empty"><h2>${id ? t('Esta conversa não existe mais') : chats.length ? t('Escolha uma conversa') : t('Pronto para receber')}</h2><p>${chats.length ? t('As mais recentes ficam em cima.') : t('Quem escrever para o número da Miami Versum aparece aqui.')}</p></div>`;
  const en = $('#entry', el); if (en) en.onclick = () => entry(conn);
  const tick = async () => { if (!document.hidden) await pull().catch((e) => console.warn(e)); if (!dead) timer = setTimeout(tick, POLL); };
  timer = setTimeout(tick, POLL);
  return () => { dead = true; clearTimeout(timer); };
}

// ------------------------------------------------------------------ link e QR
function entry(conn) {
  const d = dialog(`<h2>${t('Link e QR')}</h2><p>${t('Quem abre já encontra a primeira mensagem escrita, e a conversa começa pela pessoa. Use na bio, no cartão, na assinatura do email ou em um impresso.')}</p>
    <div class="cols"><label class="field">${t('Idioma da mensagem')}<select id="el">${options({ en: t('Inglês'), pt: t('Português'), es: t('Espanhol') }, 'en')}</select></label></div><label class="field">${t('Primeira mensagem')}<textarea id="et" rows="2" maxlength="200"></textarea></label>
    <div class="qr" id="qr"></div><p class="hint" id="eu"></p><div class="acts"><button class="btn" id="ec">${t('Copiar link')}</button><button class="btn ghost" id="ed">${t('Baixar QR')}</button><button class="btn ghost" data-close>${t('Fechar')}</button></div>`);
  const tx = $('#et', d), url = () => `https://wa.me/${conn.phone.slice(1)}${tx.value.trim() ? `?text=${encodeURIComponent(tx.value.trim())}` : ''}`;
  let svg = '';
  const draw = () => {
    const q = qrcode(0, 'M'); q.addData(url()); q.make();
    const n = q.getModuleCount(); let path = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 8} ${n + 8}" width="1200" height="1200" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#111" d="${path}"/></svg>`;
    $('#qr', d).innerHTML = svg; $('#eu', d).textContent = url();
  };
  $('#el', d).onchange = (e) => { tx.value = HELLO[e.target.value]; draw(); };
  tx.value = HELLO.en; tx.oninput = draw; draw();
  $('#ec', d).onclick = () => clip(url(), t('Copiado.'));
  $('#ed', d).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = 'miami-versum-whatsapp-qr.svg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
}
