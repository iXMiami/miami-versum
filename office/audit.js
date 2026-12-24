// Miami Versum · back-office · Auditoria Relâmpago: o site de um prospect vira um diagnóstico antes da primeira conversa
import { app, go } from './state.js';
import { $, $$, esc, safeUrl, toast, busy, dialog, warnAvoid, autosave, fmtDate, fmtTime, LANGS, PROPOSAL } from './util.js';
import { t, lang as ui } from './i18n.js';

const FIELDS = [
  ['openers', 'Para abrir a conversa', 'Só você vê. Não aparece no link nem no PDF.', 6],
  ['summary', 'Resumo', '', 4],
  ['strengths', 'Pontos fortes', 'Um por linha, no formato Nome: detalhe.', 5],
  ['positioning', 'Posicionamento digital', '', 4],
  ['offer', 'Clareza da oferta', '', 4],
  ['premium', 'Percepção premium', '', 4],
  ['ai', 'Visibilidade em IA (GEO)', '', 4],
  ['structure', 'Estrutura recomendada', '', 0],
  ['why', 'Por que esta estrutura', '', 4],
];
const link = (a) => `${location.origin}/audit/#${a.token}`;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const ask = (title, text, yes, fn) => {
  const d = dialog(`<h2>${title}</h2><p>${text}</p><div class="acts"><button class="btn" id="yes">${yes}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
  $('#yes', d).onclick = () => { d.close(); fn(); };
};

export const audit = (el, id) => (id ? editor(el, id) : list(el));

async function list(el) {
  const rows = await app.be.audits();
  el.innerHTML = `<header class="head"><div><h1>${t('Auditoria Relâmpago')}</h1><p>${t('Cole o site de um prospect. O Claude lê a página inicial e escreve um diagnóstico para você chegar pronto na conversa.')}</p></div></header>
    ${app.settings.anthropic ? `<form class="write"><label class="field">${t('Site')}<input id="u" required maxlength="500" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="empresa.com"></label>
      <div class="cols"><label class="field">${t('Empresa')}<input id="c" maxlength="120" placeholder="${t('Opcional')}"></label><label class="field">${t('Cidade')}<input id="ci" maxlength="80" placeholder="${t('Opcional')}"></label><label class="field">${t('Nicho')}<input id="n" maxlength="120" placeholder="${t('Opcional')}"></label>
      <label class="field">${t('Idioma do diagnóstico')}<select id="l">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label></div>
      <div class="acts"><button class="btn">${t('Gerar auditoria')}</button></div></form>` : `<p>${t('O Claude ainda não está conectado.')} <a href="#/conexoes">${t('Abrir Conexões')}</a></p>`}
    <section><h2>${t('Auditorias')}</h2>${rows.length ? rows.map((a) => `<a class="row" href="#/auditoria/${a.id}"><b>${esc(a.company)}</b><span>${esc(host(a.url))}, ${fmtDate(a.created_at)}</span><span class="chip ${a.status}">${PROPOSAL[a.status]}</span></a>`).join('') : `<p class="none">${t('Nenhuma auditoria ainda.')}</p>`}</section>`;
  const f = $('form', el);
  if (f) f.onsubmit = (e) => { e.preventDefault(); busy($('.btn', f), t('Lendo o site e escrevendo, leva até um minuto…'), async () => {
    const r = await app.be.call('audit', { url: $('#u', f).value, company: $('#c', f).value, city: $('#ci', f).value, niche: $('#n', f).value, lang: $('#l', f).value, ui });
    if (el.isConnected) go(`#/auditoria/${r.id}`); warnAvoid(r.avoid);
  }); };
}

async function editor(el, id) {
  let a = await app.be.audit(id);
  if (!a) { el.innerHTML = `<div class="empty"><h2>${t('Esta auditoria não existe mais')}</h2><a class="btn" href="#/auditoria">${t('Ver auditorias')}</a></div>`; return undefined; }
  const draft = () => a?.status === 'draft';
  const auto = autosave(() => (draft() ? { data: a.data, company: a.company } : null), (v) => app.be.saveAudit(id, v), (s) => { const x = $('#saved', el); if (x) x.textContent = s; });
  const load = async () => { a = await app.be.audit(id); auto.reset(); if (el.isConnected) view(); };
  const move = async (status) => { await auto.flush(); await app.be.saveAudit(id, { status }); await load(); };
  const copy = async () => { try { await navigator.clipboard.writeText(link(a)); toast(t('Link copiado.')); } catch { toast(t('Não consegui copiar. Selecione o texto.')); } };
  const when = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;

  function view() {
    const off = draft() ? '' : 'disabled', site = safeUrl(a.url);
    el.innerHTML = `<header class="head"><div><h1>${esc(a.company)}</h1><p>${site ? `<a href="${esc(site)}" target="_blank" rel="noopener noreferrer">${esc(host(a.url))} ↗</a>` : esc(host(a.url))} <span class="chip ${a.status}">${PROPOSAL[a.status]}</span> <span id="saved" role="status"></span></p></div>
        <div class="acts"><a class="btn ghost" href="#/auditoria">${t('Voltar')}</a>${draft() ? `<button class="btn ghost" id="redo">${t('Refazer')}</button>` : ''}</div></header>
      <div class="write unfold">
        ${draft() ? '' : `<div class="setup"><h2>${t('Link privado')}</h2><input id="url" readonly aria-label="${t('Link privado')}" value="${esc(link(a))}"><p>${t('Liberada em {0}', when(a.sent_at))}<br>${a.viewed_at ? t('Visualizada em {0}', when(a.viewed_at)) : t('Ainda não foi aberta')}</p>
          <div class="acts"><button class="btn" id="copy">${t('Copiar link')}</button><button class="btn ghost" id="revoke">${t('Revogar link')}</button></div></div>`}
        <section class="narrow"><label class="field" for="a-company">${t('Empresa')}</label><input id="a-company" maxlength="120" value="${esc(a.company)}" ${off}></section>
        ${FIELDS.map(([k, l, h, rows]) => `<section><label class="field" for="a-${k}">${t(l)}</label>${h ? `<p class="hint" id="ah-${k}">${t(h)}</p>` : ''}
          ${rows ? `<textarea id="a-${k}" data-f="${k}" rows="${rows}" maxlength="4000" ${h ? `aria-describedby="ah-${k}"` : ''} ${off}>${esc(a.data[k])}</textarea>`
    : `<select id="a-${k}" data-f="${k}" ${off}>${['Foundation', 'Signature', 'Authority'].map((x) => `<option ${a.data[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`}</section>`).join('')}
        <div class="acts"><a class="btn ghost" id="see" href="${esc(link(a))}" target="_blank" rel="noopener">${t('Ver e salvar em PDF')}</a>${draft() ? `<button class="btn" id="send">${t('Liberar link')}</button><button class="link danger" id="del">${t('Apagar auditoria')}</button>` : ''}</div></div>`;
    const on = (q, fn) => { const x = $(q, el); if (x) x.onclick = () => fn(x); };
    $$('[data-f]', el).forEach((x) => { x.oninput = () => { a.data[x.dataset.f] = x.value; auto.touch(); }; });
    $('#a-company', el).oninput = (e) => { a.company = e.target.value; auto.touch(); };
    on('#copy', copy);
    on('#revoke', (b) => ask(t('Revogar o link?'), t('O endereço enviado para de abrir para sempre. Se você liberar de novo, o link será outro.'), t('Revogar link'), () => busy(b, t('Salvando…'), () => move('draft'))));
    on('#send', (b) => {
      if (!a.company.trim() || !a.data.summary.trim()) { toast(t('Preencha a empresa e o resumo.')); return; }
      ask(t('Liberar o link?'), t('Quem tiver o link consegue ver a auditoria, sem as frases para abrir a conversa. Nada é enviado sozinho: você copia o link e manda.'), t('Liberar e copiar link'), () => busy(b, t('Salvando…'), async () => { await move('sent'); await copy(); }));
    });
    on('#redo', (b) => ask(t('Refazer a auditoria?'), t('O Claude lê o site de novo e troca o texto, e o que você editou aqui se perde.'), t('Refazer'), async () => {
      await auto.flush().catch(() => {});
      await busy(b, t('Lendo o site e escrevendo, leva até um minuto…'), async () => { const r = await app.be.call('audit', { id, url: a.url, company: a.company, city: a.city, niche: a.niche, lang: a.lang, ui }); await load(); warnAvoid(r.avoid); });
    }));
    on('#del', (b) => ask(t('Apagar esta auditoria?'), t('Não dá para desfazer.'), t('Apagar'), () => busy(b, null, async () => { await auto.flush().catch(() => {}); await app.be.deleteAudit(id); a = null; auto.reset(); go('#/auditoria'); })));
    // Salva antes de abrir a página, para ela mostrar o texto de agora.
    $('#see', el).onclick = (e) => { if (!auto.dirty()) return; e.preventDefault(); const w = window.open('', '_blank'); auto.flush().then(() => { if (w) { w.opener = null; w.location = link(a); } }, (x) => { w?.close(); toast(x.message); }); };
  }
  view();
  return auto.stop;
}
