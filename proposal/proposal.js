// Miami Versum · proposta do cliente. O código fica depois do # no endereço: o navegador não o manda para servidor nenhum
// nem para medição de visitas. Só esta página o usa, para pedir a proposta ao banco.
const URL_ = 'https://yalsbvpprodoyitkikff.supabase.co';
const KEY = 'sb_publishable_xZ3m9c07A7NToo4AhmY0Vg_wIuCxlm3';
const T = {
  en: { doc: 'Proposal', for: 'Proposal for {0}', understanding: 'What we understood', goal: 'The goal', structure: 'Our recommendation', included: 'What is included', steps: 'How we move forward', timing: 'Timing', price: 'Investment', pay: 'Approve and pay', safe: 'Secure payment by PayPal, Venmo or card.', paid: 'Payment received. Thank you.', pdf: 'Save as PDF', making: 'Preparing…', draft: 'Draft. Only you can see this page.', gone: 'This proposal is not available', goneP: 'The link may have changed. Write to marcos@miamiversum.com and we will send you the current one.', err: 'We could not open the proposal', errP: 'Check your connection and try again.', again: 'Try again' },
  pt: { doc: 'Proposta', for: 'Proposta para {0}', understanding: 'O que entendemos', goal: 'O objetivo', structure: 'Nossa recomendação', included: 'O que está incluído', steps: 'Como seguimos', timing: 'Prazo', price: 'Investimento', pay: 'Aprovar e pagar', safe: 'Pagamento seguro por PayPal, Venmo ou cartão.', paid: 'Pagamento recebido. Obrigado.', pdf: 'Salvar em PDF', making: 'Preparando…', draft: 'Rascunho. Só você vê esta página.', gone: 'Esta proposta não está disponível', goneP: 'O link pode ter mudado. Escreva para marcos@miamiversum.com e enviamos o atual.', err: 'Não conseguimos abrir a proposta', errP: 'Confira sua conexão e tente de novo.', again: 'Tentar de novo' },
  es: { doc: 'Propuesta', for: 'Propuesta para {0}', understanding: 'Lo que entendimos', goal: 'El objetivo', structure: 'Nuestra recomendación', included: 'Qué está incluido', steps: 'Cómo avanzamos', timing: 'Plazo', price: 'Inversión', pay: 'Aprobar y pagar', safe: 'Pago seguro con PayPal, Venmo o tarjeta.', paid: 'Pago recibido. Gracias.', pdf: 'Guardar en PDF', making: 'Preparando…', draft: 'Borrador. Solo tú ves esta página.', gone: 'Esta propuesta no está disponible', goneP: 'El enlace puede haber cambiado. Escribe a marcos@miamiversum.com y te enviamos el actual.', err: 'No pudimos abrir la propuesta', errP: 'Revisa tu conexión e inténtalo de nuevo.', again: 'Intentar de nuevo' },
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.getElementById('root');
const mine = (navigator.language || 'en').slice(0, 2);
const words = (l) => T[l] || T.en;
const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
const paras = (s) => lines(s).map((x) => `<p>${esc(x)}</p>`).join('');

// Dono com o back-office aberto neste navegador: vê o rascunho, e a visita dele não conta como visualizada.
function session() {
  try {
    const s = JSON.parse(localStorage.getItem('sb-yalsbvpprodoyitkikff-auth-token'));
    return s?.access_token && s.expires_at * 1000 > Date.now() + 5000 ? s.access_token : null;
  } catch { return null; }
}
function say(title, text, retry) {
  const w = words(mine);
  document.documentElement.lang = T[mine] ? mine : 'en';
  root.innerHTML = `<div class="say"><h1>${w[title]}</h1><p>${w[text]}</p>${retry ? `<button class="btn" id="again">${w.again}</button>` : ''}</div>`;
  if (retry) document.getElementById('again').onclick = open;
}
async function open() {
  const token = location.hash.slice(1);
  if (!/^[0-9a-f-]{36}$/i.test(token)) return say('gone', 'goneP');
  let p;
  try {
    const own = session();
    const r = await fetch(`${URL_}/rest/v1/rpc/office_proposal_open`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, ...(own ? { Authorization: `Bearer ${own}` } : {}) }, body: JSON.stringify({ p_token: token }),
    });
    if (!r.ok) throw new Error(r.status);
    p = await r.json();
  } catch (e) { console.warn(e); return say('err', 'errP', true); }
  return p ? show(p) : say('gone', 'goneP');
}
function show(p) {
  const w = words(p.lang), d = p.data;
  const part = (k, html) => (html ? `<section><h2>${w[k]}</h2><div>${html}</div></section>` : '');
  document.documentElement.lang = p.lang;
  document.title = `${w.doc} · ${p.client} · Miami Versum`;
  document.getElementById('client').textContent = w.for.replace('{0}', p.client);
  const price = p.amount ? new Intl.NumberFormat(p.lang === 'en' ? 'en-US' : p.lang === 'pt' ? 'pt-BR' : 'es-US', { style: 'currency', currency: 'USD' }).format(p.amount) : '';
  // Só o código vai no endereço: o valor a pagar é lido do banco pela página de pagamento.
  const pay = `/payment/${p.lang === 'en' ? '' : `?lang=${p.lang}`}${location.hash}`;
  root.innerHTML = `${p.draft ? `<p class="draft">${w.draft}</p>` : ''}<h1>${esc(d.title)}</h1>
    ${part('understanding', paras(d.understanding))}${part('goal', paras(d.goal))}
    ${part('structure', `<p class="pick">${esc(d.structure)}</p>${paras(d.why)}`)}
    ${part('included', lines(d.included).length && `<ul>${lines(d.included).map((x) => { const i = x.indexOf(':'); return `<li>${i > 0 ? `<b>${esc(x.slice(0, i))}</b>${esc(x.slice(i + 1).trim())}` : `<b>${esc(x)}</b>`}</li>`; }).join('')}</ul>`)}
    ${part('steps', lines(d.steps).length && `<ol>${lines(d.steps).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`)}
    ${part('timing', paras(d.timing))}
    ${p.paid ? part('price', `<p class="pick">${w.paid}</p>`) : part('price', price && `<p class="pick">${price}</p><p class="act"><a class="btn" href="${esc(pay)}">${w.pay}</a></p><p class="small">${w.safe}</p>`)}
    <div class="end">${paras(d.closing)}<button class="btn ghost" id="pdf">${w.pdf}</button></div>`;
  const content = (x) => ({
    title: d.title, file: `Miami Versum - ${w.doc} - ${p.client}`, side: w.for.replace('{0}', p.client),
    sections: [
      { h: w.understanding, blocks: x.paras(d.understanding) }, { h: w.goal, blocks: x.paras(d.goal) },
      { h: w.structure, blocks: [x.pick(d.structure), ...x.paras(d.why)] },
      { h: w.included, blocks: x.points(d.included) }, { h: w.steps, blocks: x.steps(d.steps) }, { h: w.timing, blocks: x.paras(d.timing) },
      // No rascunho o link de pagamento ainda não abre, então ele fica de fora.
      { h: w.price, blocks: p.paid ? [x.pick(w.paid)] : price ? [x.pick(price), ...(p.draft ? [] : [{ kind: 'link', text: w.pay, url: new URL(pay, 'https://miamiversum.com').href }, { kind: 'note', text: w.safe }])] : [] },
      { blocks: x.paras(d.closing) },
    ],
  });
  const button = document.getElementById('pdf');
  button.onclick = async () => {
    button.disabled = true; button.textContent = w.making;
    try { const pdf = await import('./pdf.js'); pdf.download(content(pdf)); } catch (e) { console.error(e); window.print(); }
    button.disabled = false; button.textContent = w.pdf;
  };
}
window.addEventListener('hashchange', open);
open();
