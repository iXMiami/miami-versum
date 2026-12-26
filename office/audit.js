// Miami Versum · back-office · Auditoria: o site de um prospect vira um diagnóstico com prova em cada ponto, aberto ou pago
import { app, go } from './state.js';
import { $, $$, esc, safeUrl, toast, busy, dialog, warnAvoid, autosave, fmtDate, fmtTime, LANGS, PROPOSAL } from './util.js';
import { t, lang as ui, locale } from './i18n.js';

const LIST = 'Um por linha, no formato Nome: detalhe.';
const TOP = [
  ['openers', 'Para abrir a conversa', 'Só você vê. Não aparece no link nem no PDF.', 6],
  ['headline', 'Frase de abertura', 'O título que o cliente lê primeiro.', 2],
  ['summary', 'Resumo', '', 5],
  ['journey', 'O caminho de um cliente hoje', LIST, 8],
];
const REST = [
  ['strengths', 'Pontos fortes', LIST, 5],
  ['positioning', 'Posicionamento digital', '', 5],
  ['offer', 'Clareza da oferta', '', 5],
  ['premium', 'Percepção premium', '', 5],
  ['ai', 'Visibilidade em IA (GEO)', '', 5],
  ['first', 'O que vem primeiro', LIST, 6],
  ['structure', 'Estrutura recomendada', '', 0],
  ['why', 'Por que esta estrutura', '', 5],
];
const LEVEL = { critical: 'Crítico', important: 'Importante', improve: 'A melhorar' };
const money = (n) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(n);
const link = (a, peek) => `${location.origin}/audit/${peek ? '?preview' : ''}#${a.token}`;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const ask = (title, text, yes, fn) => {
  const d = dialog(`<h2>${title}</h2><p>${text}</p><div class="acts"><button class="btn" id="yes">${yes}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
  $('#yes', d).onclick = () => { d.close(); fn(); };
};

// Três pedidos em sequência. Se um falhar, o que já foi lido fica guardado e dá para continuar da tela da auditoria.
async function run(btn, id, read) {
  const say = (n, s) => { if (btn.isConnected) btn.textContent = t('{0} de 3: {1}', n, t(s)); };
  if (read) {
    say(1, 'lendo as páginas do site…');
    id = (await app.be.call('audit', { ...read, ...(id ? { id } : {}), step: 'read', ui })).id;
  }
  try {
    say(2, 'perguntando à IA quem ela indicaria…');
    await app.be.call('audit', { id, step: 'ask', ui });
    say(3, 'escrevendo, leva até dois minutos…');
    return await app.be.call('audit', { id, step: 'write', ui });
  } catch (e) { e.audit = id; throw e; }
}

export const audit = (el, id, query) => (id ? editor(el, id) : list(el, query?.get('lead')));

// Vindo de um lead, o formulário já chega preenchido e a auditoria fica ligada a ele.
async function list(el, from) {
  const [rows, lead] = await Promise.all([app.be.audits(), /^[0-9a-f-]{36}$/i.test(from || '') ? app.be.lead(from) : null]);
  const bind = (id) => lead && app.be.saveLead(lead.id, { audit_id: id }).catch((e) => toast(e.message));
  el.innerHTML = `<header class="head"><div><h1>${t('Auditoria')}</h1><p>${t('Cole o site de um prospect. O servidor lê até 8 páginas e faz as medições, a IA responde quem ela indicaria, e o Claude escreve só o que tem prova. Leva de dois a quatro minutos.')}</p></div></header>
    ${app.settings.anthropic ? `<form class="write"><label class="field">${t('Site')}<input id="u" required maxlength="500" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="empresa.com" value="${esc(lead?.website)}"></label>
      <div class="cols"><label class="field">${t('Empresa')}<input id="c" maxlength="120" value="${esc(lead?.company.slice(0, 120))}" placeholder="${t('Opcional')}"></label><label class="field">${t('Cidade')}<input id="ci" maxlength="80" value="${esc(lead?.city?.slice(0, 80))}" placeholder="${t('Opcional')}"></label><label class="field">${t('Nicho')}<input id="n" maxlength="120" value="${esc(lead?.category?.slice(0, 120))}" placeholder="${t('Opcional')}"></label>
      <label class="field">${t('Idioma do diagnóstico')}<select id="l">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label></div>
      <div class="acts"><button class="btn">${t('Gerar auditoria')}</button></div></form>` : `<p>${t('O Claude ainda não está conectado.')} <a href="#/conexoes">${t('Abrir Conexões')}</a></p>`}
    <section><h2>${t('Auditorias')}</h2>${rows.length ? rows.map((a) => `<a class="row" href="#/auditoria/${a.id}"><b>${esc(a.company)}</b><span>${esc(host(a.url))}, ${fmtDate(a.created_at)}</span><span class="chip ${a.status}">${PROPOSAL[a.status]}</span></a>`).join('') : `<p class="none">${t('Nenhuma auditoria ainda.')}</p>`}</section>`;
  const f = $('form', el);
  if (f) f.onsubmit = (e) => {
    e.preventDefault();
    const btn = $('.btn', f);
    busy(btn, t('Preparando…'), async () => {
      try {
        const r = await run(btn, null, { url: $('#u', f).value, company: $('#c', f).value, city: $('#ci', f).value, niche: $('#n', f).value, lang: $('#l', f).value });
        await bind(r.id);
        if (el.isConnected) go(`#/auditoria/${r.id}`);
        warnAvoid(r.avoid);
      } catch (x) { if (x.audit) await bind(x.audit); if (x.audit && el.isConnected) go(`#/auditoria/${x.audit}`); throw x; }
    });
  };
}

async function editor(el, id) {
  let a = await app.be.audit(id);
  if (!a) { el.innerHTML = `<div class="empty"><h2>${t('Esta auditoria não existe mais')}</h2><a class="btn" href="#/auditoria">${t('Ver auditorias')}</a></div>`; return undefined; }
  const draft = () => a?.status === 'draft', written = () => a?.data.summary != null;
  const auto = autosave(() => (draft() && written() ? { data: a.data, company: a.company, amount: a.amount } : null), (v) => app.be.saveAudit(id, v), (s) => { const x = $('#saved', el); if (x) x.textContent = s; });
  const load = async () => { a = await app.be.audit(id); auto.reset(); if (el.isConnected) view(); };
  const move = async (status) => { await auto.flush(); await app.be.saveAudit(id, { status }); await load(); };
  const copy = async () => { try { await navigator.clipboard.writeText(link(a)); toast(t('Link copiado.')); } catch { toast(t('Não consegui copiar. Selecione o texto.')); } };
  const when = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;
  const opens = () => (a.amount ? t('O cliente vê a prévia e o preço de {0}. O resto abre quando ele pagar.', money(a.amount)) : t('Sem valor, a auditoria abre inteira para quem tiver o link.'));

  // ---------------------------------------------------------------- pedaços da tela
  const fields = (which, off) => which.filter(([k]) => a.data[k] != null).map(([k, l, h, rows]) => `<section><label class="field" for="a-${k}">${t(l)}</label>${h ? `<p class="hint" id="ah-${k}">${t(h)}</p>` : ''}
    ${rows ? `<textarea id="a-${k}" data-f="${k}" rows="${rows}" maxlength="4000" ${h ? `aria-describedby="ah-${k}"` : ''} ${off}>${esc(a.data[k])}</textarea>`
    : `<select id="a-${k}" data-f="${k}" ${off}>${['Foundation', 'Signature', 'Authority'].map((x) => `<option ${a.data[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`}</section>`).join('');
  const cut = (from, i, off) => (off ? '' : `<button class="link danger" data-cut="${from}" data-n="${i}">${t('Tirar')}</button>`);

  function shared() {
    const paid = a.paid_at ? `<br>${a.pay_receipt ? t('Paga pelo PayPal em {0}. Recibo {1}.', when(a.paid_at), esc(a.pay_receipt)) : t('Marcada como paga em {0}', when(a.paid_at))}` : '';
    const undo = a.pay_receipt ? '' : `<button class="btn ghost" id="unpaid">${t('Desfazer paga')}</button>`;
    return `<div class="setup"><h2>${t('Link privado')}</h2><input id="url" readonly aria-label="${t('Link privado')}" value="${esc(link(a))}"><p>${t('Liberada em {0}', when(a.sent_at))}<br>${a.viewed_at ? t('Visualizada em {0}', when(a.viewed_at)) : t('Ainda não foi aberta')}${paid}</p>
      <div class="acts"><button class="btn" id="copy">${t('Copiar link')}</button>${a.status === 'paid' ? undo : `${a.amount ? `<button class="btn ghost" id="paid">${t('Marcar como paga')}</button>` : ''}<button class="btn ghost" id="revoke">${t('Revogar link')}</button>`}</div></div>`;
  }
  const review = () => (a.data.review && draft() ? `<div class="setup"><h2>${t('Confirme antes de enviar')}</h2><p>${t('Só você vê estes pontos.')}</p><ul>${a.data.review.split('\n').map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '');
  const findings = (off) => `<section><h2>${t('Problemas encontrados')}</h2><p class="hint">${t('O primeiro aparece na prévia. A prova vem das medições e não muda.')}</p>${a.data.findings.map((f, i) => `<div class="find" data-i="${i}">
      <p class="part"><span class="chip ${f.level}">${t(LEVEL[f.level] || LEVEL.improve)}</span><span>${i && !off ? `<button class="link" data-up>${t('Subir')}</button> ` : ''}${cut('findings', i, off)}</span></p>
      ${[['title', 'Problema', 2], ['cost', 'O que isso causa', 4], ['fix', 'O que mudar', 3]].map(([k, l, rows]) => `<label class="field">${t(l)}<textarea data-k="${k}" rows="${rows}" maxlength="1500" ${off}>${esc(f[k])}</textarea></label>`).join('')}
      <ul class="proof">${(f.proof || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</section>`;
  const tests = (off) => `<section><h2>${t('Perguntas feitas à IA')}</h2>${a.data.tests?.length ? a.data.tests.map((x, i) => `<div class="find"><p class="part"><b>${esc(x.q)}</b>${cut('tests', i, off)}</p>
      <p class="hint">${x.you ? t('A IA citou esta empresa.') : t('A IA não citou esta empresa.')} ${t('Citou: {0}', esc(x.named.join(', ')))}</p></div>`).join('') : `<p class="none">${t('O teste não rodou, e o relatório não fala dele.')}</p>`}</section>`;
  const checks = (off) => (a.data.checks ? `<section><details><summary>${t('Verificações: passou em {0} de {1}', a.data.checks.filter((c) => c.ok).length, a.data.checks.length)}</summary><p class="hint">${t('Abra o site e tire a linha que não estiver certa.')}</p>
      ${a.data.checks.map((c, i) => `<div class="find"><p class="part"><b>${c.ok ? '✓' : '✕'} ${esc(c.label)}</b>${cut('checks', i, off)}</p><p class="hint">${esc(c.value)}</p></div>`).join('')}</details></section>` : '');

  function view() {
    const off = draft() ? '' : 'disabled', site = safeUrl(a.url);
    el.innerHTML = `<header class="head"><div><h1>${esc(a.company)}</h1><p>${site ? `<a href="${esc(site)}" target="_blank" rel="noopener noreferrer">${esc(host(a.url))} ↗</a>` : esc(host(a.url))} <span class="chip ${a.status}">${PROPOSAL[a.status]}</span> <span id="saved" role="status"></span></p></div>
        <div class="acts"><a class="btn ghost" href="#/auditoria">${t('Voltar')}</a>${draft() ? `<button class="btn ghost" id="redo">${t('Refazer')}</button>` : ''}</div></header>
      ${written() ? `<div class="write unfold">
        ${draft() ? '' : shared()}${review()}
        <section class="narrow"><label class="field" for="a-company">${t('Empresa')}</label><input id="a-company" maxlength="120" value="${esc(a.company)}" ${off}></section>
        <section class="narrow"><label class="field" for="amount">${t('Valor em dólar')}</label><input id="amount" type="number" inputmode="decimal" min="1" max="1000000" step="0.01" value="${a.amount ?? ''}" aria-describedby="amount-n" ${off}><p class="hint" id="amount-n" role="status"></p></section>
        ${fields(TOP, off)}${a.data.findings ? findings(off) + tests(off) : ''}${fields(REST, off)}${checks(off)}
        <div class="acts"><a class="btn ghost" id="see" href="${esc(link(a))}" target="_blank" rel="noopener">${t('Ver e salvar em PDF')}</a><a class="btn ghost" id="peek" href="${esc(link(a, true))}" target="_blank" rel="noopener">${t('Ver como o cliente')}</a>${draft() ? `<button class="btn" id="send">${t('Liberar link')}</button><button class="link danger" id="del">${t('Apagar auditoria')}</button>` : ''}</div></div>`
    : `<div class="empty"><h2>${t('Falta escrever esta auditoria')}</h2><p>${t('O site já foi lido. Continue de onde parou.')}</p><div class="acts"><button class="btn" id="more">${t('Continuar')}</button><button class="link danger" id="del">${t('Apagar auditoria')}</button></div></div>`}`;
    wire();
  }

  // ---------------------------------------------------------------- botões
  function wire() {
    const on = (q, fn) => { const x = $(q, el); if (x) x.onclick = () => fn(x); };
    on('#more', (b) => busy(b, t('Preparando…'), async () => { const r = await run(b, id); await load(); warnAvoid(r.avoid); }));
    on('#redo', (b) => ask(t('Refazer a auditoria?'), t('O Claude lê o site de novo e troca o texto, e o que você editou aqui se perde.'), t('Refazer'), async () => {
      await auto.flush().catch(() => {});
      await busy(b, t('Preparando…'), async () => { const r = await run(b, id, { url: a.url, company: a.company, city: a.city, niche: a.niche, lang: a.lang }); await load(); warnAvoid(r.avoid); });
    }));
    on('#del', (b) => ask(t('Apagar esta auditoria?'), t('Não dá para desfazer.'), t('Apagar'), () => busy(b, null, async () => { await auto.flush().catch(() => {}); await app.be.deleteAudit(id); a = null; auto.reset(); go('#/auditoria'); })));
    if (!written()) return;

    const note = () => { $('#amount-n', el).textContent = opens(); $('#peek', el).hidden = !a.amount || a.status === 'paid'; };
    note();
    $$('[data-f]', el).forEach((x) => { x.oninput = () => { a.data[x.dataset.f] = x.value; auto.touch(); }; });
    $('#a-company', el).oninput = (e) => { a.company = e.target.value; auto.touch(); };
    $('#amount', el).oninput = (e) => { a.amount = e.target.value && e.target.checkValidity() ? Number(e.target.value) : null; note(); auto.touch(); };
    // Mudou uma lista: redesenha sem tirar a pessoa do lugar.
    const again = () => { const y = scrollY, open = $('details', el)?.open; auto.touch(); view(); if (open) $('details', el).open = true; scrollTo(0, y); };
    $$('[data-k]', el).forEach((x) => { x.oninput = () => { a.data.findings[x.closest('.find').dataset.i][x.dataset.k] = x.value; auto.touch(); }; });
    $$('[data-up]', el).forEach((x) => { x.onclick = () => { const i = Number(x.closest('.find').dataset.i), l = a.data.findings; [l[i - 1], l[i]] = [l[i], l[i - 1]]; again(); }; });
    $$('[data-cut]', el).forEach((x) => { x.onclick = () => ask(t('Tirar esta linha?'), t('Ela sai da auditoria. Para trazer de volta, só refazendo.'), t('Tirar'), () => { a.data[x.dataset.cut].splice(Number(x.dataset.n), 1); again(); }); });

    on('#copy', copy);
    on('#paid', (b) => busy(b, t('Salvando…'), () => move('paid')));
    on('#unpaid', (b) => busy(b, t('Salvando…'), () => move(a.viewed_at ? 'viewed' : 'sent')));
    on('#revoke', (b) => ask(t('Revogar o link?'), t('O endereço enviado para de abrir para sempre. Se você liberar de novo, o link será outro.'), t('Revogar link'), () => busy(b, t('Salvando…'), () => move('draft'))));
    on('#send', (b) => {
      const bad = $('#amount', el); if (!bad.checkValidity()) { bad.reportValidity(); return; }
      if (!a.company.trim() || !a.data.summary.trim()) { toast(t('Preencha a empresa e o resumo.')); return; }
      ask(t('Liberar o link?'), `${opens()} ${t('As frases para abrir a conversa ficam só com você. Nada é enviado sozinho: você copia o link e manda.')}`, t('Liberar e copiar link'), () => busy(b, t('Salvando…'), async () => { await move('sent'); await copy(); }));
    });
    // Salva antes de abrir a página, para ela mostrar o texto de agora.
    ['#see', '#peek'].forEach((q) => {
      const x = $(q, el);
      x.onclick = (e) => { if (!auto.dirty()) return; e.preventDefault(); const w = window.open('', '_blank'); auto.flush().then(() => { if (w) { w.opener = null; w.location = x.href; } }, (z) => { w?.close(); toast(z.message); }); };
    });
  }
  view();
  return auto.stop;
}
