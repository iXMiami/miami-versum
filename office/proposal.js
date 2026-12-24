// Miami Versum · back-office · proposta consultiva a partir de um brief
import { app } from './state.js';
import { $, $$, esc, toast, busy, dialog, warnAvoid, autosave, fmtDate, fmtTime, PROPOSAL } from './util.js';
import { t, lang as ui, locale } from './i18n.js';

const FIELDS = [
  ['title', 'Título da proposta', '', 2],
  ['understanding', 'O que entendemos', '', 8],
  ['goal', 'O objetivo', '', 3],
  ['structure', 'Estrutura recomendada', '', 0],
  ['why', 'Por que esta estrutura', '', 5],
  ['included', 'O que está incluído', 'Uma entrega por linha, no formato Nome: detalhe.', 9],
  ['steps', 'Próximos passos', 'Um passo por linha.', 6],
  ['timing', 'Prazo', 'Opcional. O Claude não escreve prazo. Vazio, não aparece para o cliente.', 2],
  ['closing', 'Fechamento', '', 3],
];
const money = (n) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(n);
const link = (p) => `${location.origin}/proposal/#${p.token}`;

export async function proposal(el, briefId) {
  const brief = (await app.be.briefs()).find((b) => b.id === briefId);
  if (!brief) { el.innerHTML = `<div class="empty"><h2>${t('Este brief não existe mais')}</h2><a class="btn" href="#/briefs">${t('Ver briefs')}</a></div>`; return undefined; }
  let p = await app.be.proposal(briefId);
  const draft = () => p?.status === 'draft';
  const auto = autosave(() => (draft() ? { data: p.data, amount: p.amount } : null), (v) => app.be.saveProposal(p.id, v), (s) => { const x = $('#saved', el); if (x) x.textContent = s; });
  const load = async () => { p = await app.be.proposal(briefId); auto.reset(); if (el.isConnected) view(); };
  const create = (btn) => busy(btn, t('Escrevendo, leva até um minuto…'), async () => {
    const r = await app.be.call('proposal', { brief_id: briefId, ui });
    await load(); warnAvoid(r.avoid);
  });
  const move = async (status) => { await auto.flush(); await app.be.saveProposal(p.id, { status }); await load(); };
  const copy = async () => { try { await navigator.clipboard.writeText(link(p)); toast(t('Link copiado.')); } catch { toast(t('Não consegui copiar. Selecione o texto.')); } };
  const when = (d) => `${fmtDate(d)}, ${fmtTime(d)}`;

  function view() {
    const off = draft() ? '' : 'disabled';
    el.innerHTML = `<header class="head"><div><h1>${t('Proposta consultiva')}</h1><p>${esc(brief.company || brief.name)} ${p ? `<span class="chip ${p.status}">${PROPOSAL[p.status]}</span>` : ''} <span id="saved" role="status"></span></p></div>
        <div class="acts"><a class="btn ghost" href="#/briefs">${t('Voltar')}</a>${draft() ? `<button class="btn ghost" id="redo">${t('Refazer')}</button>` : ''}</div></header>
      ${p ? `<div class="write unfold">
        ${p.data.gaps && draft() ? `<div class="setup"><h2>${t('Confirme antes de enviar')}</h2><p>${t('Só você vê estes pontos.')}</p><ul>${p.data.gaps.split('\n').map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        ${draft() ? '' : `<div class="setup"><h2>${t('Link do cliente')}</h2><input id="url" readonly aria-label="${t('Link do cliente')}" value="${esc(link(p))}">
          <p>${[[t('Liberada em {0}', when(p.sent_at))], p.viewed_at ? [t('Visualizada em {0}', when(p.viewed_at))] : [t('Ainda não foi aberta pelo cliente')], p.paid_at ? [p.pay_receipt ? t('Paga pelo PayPal em {0}. Recibo {1}.', when(p.paid_at), esc(p.pay_receipt)) : t('Marcada como paga em {0}', when(p.paid_at))] : []].flat().join('<br>')}</p>
          <div class="acts"><button class="btn" id="copy">${t('Copiar link')}</button>${p.status === 'paid' ? `<button class="btn ghost" id="unpaid">${t('Desfazer paga')}</button>` : `<button class="btn ghost" id="paid">${t('Marcar como paga')}</button><button class="btn ghost" id="back">${t('Voltar para rascunho')}</button>`}</div></div>`}
        ${FIELDS.map(([k, l, h, rows]) => `<section><label class="field" for="p-${k}">${t(l)}</label>${h ? `<p class="hint" id="ph-${k}">${t(h)}</p>` : ''}
          ${rows ? `<textarea id="p-${k}" data-f="${k}" rows="${rows}" maxlength="5000" ${h ? `aria-describedby="ph-${k}"` : ''} ${off}>${esc(p.data[k])}</textarea>`
    : `<select id="p-${k}" data-f="${k}" ${off}>${['Foundation', 'Signature', 'Authority'].map((x) => `<option ${p.data[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`}</section>`).join('')}
        <section class="narrow"><label class="field" for="amount">${t('Valor em dólar')}</label><input id="amount" type="number" inputmode="decimal" min="1" max="1000000" step="0.01" value="${p.amount ?? ''}" aria-describedby="amount-n" ${off}><p class="hint" id="amount-n" role="status"></p></section>
        <div class="acts"><a class="btn ghost" id="see" href="${esc(link(p))}" target="_blank" rel="noopener">${t('Ver como o cliente')}</a>${draft() ? `<button class="btn" id="send">${t('Liberar link')}</button>` : ''}</div></div>`
    : `<div class="empty"><h2>${t('Do brief para a proposta')}</h2><p>${t('O Claude lê as respostas do cliente e escreve um rascunho, com a estrutura que recomenda. Você revisa, coloca o valor e só então libera o link.')}</p>
        ${app.settings.anthropic ? `<button class="btn" id="make">${t('Gerar proposta com o Claude')}</button>` : `<p>${t('O Claude ainda não está conectado.')}</p>`}</div>`}`;
    const on = (id, fn) => { const x = $(id, el); if (x) x.onclick = () => fn(x); };
    on('#make', create);
    if (!p) return;
    const note = () => { $('#amount-n', el).textContent = p.amount ? t('O cliente vê {0} e o botão de pagar.', money(p.amount)) : t('Sem valor, a proposta sai sem o botão de pagar.'); };
    note();
    $$('[data-f]', el).forEach((x) => { x.oninput = () => { p.data[x.dataset.f] = x.value; auto.touch(); }; });
    $('#amount', el).oninput = (e) => { p.amount = e.target.value && e.target.checkValidity() ? Number(e.target.value) : null; note(); auto.touch(); };
    on('#copy', copy);
    on('#paid', (b) => busy(b, t('Salvando…'), () => move('paid')));
    on('#unpaid', (b) => busy(b, t('Salvando…'), () => move(p.viewed_at ? 'viewed' : 'sent')));
    on('#back', (b) => ask(t('Voltar para rascunho?'), t('O link que o cliente recebeu para de abrir até você liberar de novo. O endereço continua o mesmo.'), t('Voltar para rascunho'), () => busy(b, t('Salvando…'), () => move('draft'))));
    on('#redo', (b) => ask(t('Refazer a proposta?'), t('O Claude escreve tudo de novo, e o que você editou aqui se perde. O valor e o prazo ficam.'), t('Refazer'), async () => { await auto.flush().catch(() => {}); create(b); }));
    on('#send', (b) => {
      const bad = $('#amount', el); if (!bad.checkValidity()) { bad.reportValidity(); return; }
      if (!p.data.title.trim() || !p.data.understanding.trim()) { toast(t('Preencha o título e o que entendemos.')); return; }
      ask(t('Liberar o link?'), `${p.amount ? t('Valor: {0}.', money(p.amount)) : t('Sem valor, a proposta sai sem o botão de pagar.')} ${t('Quem tiver o link consegue ver a proposta. Nada é enviado sozinho: você copia o link e manda para o cliente.')}`, t('Liberar e copiar link'), () => busy(b, t('Salvando…'), async () => { await move('sent'); await copy(); }));
    });
    // Salva antes de abrir a página do cliente, para ela mostrar o texto de agora.
    $('#see', el).onclick = (e) => { if (!auto.dirty()) return; e.preventDefault(); const w = window.open('', '_blank'); auto.flush().then(() => { if (w) { w.opener = null; w.location = link(p); } }, (x) => { w?.close(); toast(x.message); }); };
  }
  function ask(title, text, yes, fn) {
    const d = dialog(`<h2>${title}</h2><p>${text}</p><div class="acts"><button class="btn" id="yes">${yes}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
    $('#yes', d).onclick = () => { d.close(); fn(); };
  }
  view();
  return auto.stop;
}
