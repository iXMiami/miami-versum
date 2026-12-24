// Miami Versum · diagnóstico de presença digital. O código fica depois do # no endereço, como em /proposal/:
// não vai para servidor nenhum nem para medição de visitas. Só esta página o usa, para pedir o texto ao banco.
const URL_ = 'https://yalsbvpprodoyitkikff.supabase.co';
const KEY = 'sb_publishable_xZ3m9c07A7NToo4AhmY0Vg_wIuCxlm3';
const T = {
  en: { doc: 'Digital presence diagnosis', for: 'Diagnosis for {0}', from: 'Based on the home page of {0}, read on {1}.', strengths: 'What already works', positioning: 'Digital positioning', offer: 'Clarity of the offer', premium: 'Premium perception', ai: 'Visibility in AI', structure: 'Our recommendation', next: 'Next step', nextP: 'A conversation to confirm this reading with you and define what comes first.', talk: 'Talk to Lia', pdf: 'Save as PDF', making: 'Preparing…', draft: 'Draft. Only you can see this page.', gone: 'This diagnosis is not available', goneP: 'The link may have changed. Write to marcos@miamiversum.com and we will send you the current one.', err: 'We could not open the diagnosis', errP: 'Check your connection and try again.', again: 'Try again' },
  pt: { doc: 'Diagnóstico da presença digital', for: 'Diagnóstico para {0}', from: 'Com base na página inicial de {0}, lida em {1}.', strengths: 'O que já funciona', positioning: 'Posicionamento digital', offer: 'Clareza da oferta', premium: 'Percepção premium', ai: 'Visibilidade em IA', structure: 'Nossa recomendação', next: 'Próximo passo', nextP: 'Uma conversa para confirmar esta leitura com você e definir o que vem primeiro.', talk: 'Falar com a Lia', pdf: 'Salvar em PDF', making: 'Preparando…', draft: 'Rascunho. Só você vê esta página.', gone: 'Este diagnóstico não está disponível', goneP: 'O link pode ter mudado. Escreva para marcos@miamiversum.com e enviamos o atual.', err: 'Não conseguimos abrir o diagnóstico', errP: 'Confira sua conexão e tente de novo.', again: 'Tentar de novo' },
  es: { doc: 'Diagnóstico de presencia digital', for: 'Diagnóstico para {0}', from: 'Con base en la página de inicio de {0}, leída el {1}.', strengths: 'Lo que ya funciona', positioning: 'Posicionamiento digital', offer: 'Claridad de la oferta', premium: 'Percepción premium', ai: 'Visibilidad en IA', structure: 'Nuestra recomendación', next: 'Próximo paso', nextP: 'Una conversación para confirmar esta lectura contigo y definir qué va primero.', talk: 'Hablar con Lia', pdf: 'Guardar en PDF', making: 'Preparando…', draft: 'Borrador. Solo tú ves esta página.', gone: 'Este diagnóstico no está disponible', goneP: 'El enlace puede haber cambiado. Escribe a marcos@miamiversum.com y te enviamos el actual.', err: 'No pudimos abrir el diagnóstico', errP: 'Revisa tu conexión e inténtalo de nuevo.', again: 'Intentar de nuevo' },
};
const LOCALE = { en: 'en-US', pt: 'pt-BR', es: 'es-US' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.getElementById('root');
const mine = T[(navigator.language || 'en').slice(0, 2)] ? navigator.language.slice(0, 2) : 'en';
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
  const w = T[mine];
  document.documentElement.lang = mine;
  root.innerHTML = `<div class="say"><h1>${w[title]}</h1><p>${w[text]}</p>${retry ? `<button class="btn" id="again">${w.again}</button>` : ''}</div>`;
  if (retry) document.getElementById('again').onclick = open;
}
async function open() {
  const token = location.hash.slice(1);
  if (!/^[0-9a-f-]{36}$/i.test(token)) return say('gone', 'goneP');
  let a;
  try {
    const own = session();
    const r = await fetch(`${URL_}/rest/v1/rpc/office_audit_open`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, ...(own ? { Authorization: `Bearer ${own}` } : {}) }, body: JSON.stringify({ p_token: token }),
    });
    if (!r.ok) throw new Error(r.status);
    a = await r.json();
  } catch (e) { console.warn(e); return say('err', 'errP', true); }
  return a ? show(a) : say('gone', 'goneP');
}
function show(a) {
  const w = T[a.lang] || T.en, d = a.data;
  const part = (k, html) => (html ? `<section><h2>${w[k]}</h2><div>${html}</div></section>` : '');
  document.documentElement.lang = a.lang;
  document.title = `${w.doc} · ${a.company} · Miami Versum`;
  document.getElementById('client').textContent = w.for.replace('{0}', a.company);
  const site = new URL(a.url).hostname.replace(/^www\./, ''), day = new Intl.DateTimeFormat(LOCALE[a.lang], { dateStyle: 'long' }).format(new Date(a.at));
  root.innerHTML = `${a.draft ? `<p class="draft">${w.draft}</p>` : ''}<h1>${w.doc}</h1>
    <section><h2>${esc(a.company)}</h2><div>${paras(d.summary)}<p class="note">${w.from.replace('{0}', esc(site)).replace('{1}', day)}</p></div></section>
    ${part('strengths', lines(d.strengths).length && `<ul>${lines(d.strengths).map((x) => { const i = x.indexOf(':'); return `<li>${i > 0 ? `<b>${esc(x.slice(0, i))}</b>${esc(x.slice(i + 1).trim())}` : `<b>${esc(x)}</b>`}</li>`; }).join('')}</ul>`)}
    ${['positioning', 'offer', 'premium', 'ai'].map((k) => part(k, paras(d[k]))).join('')}
    ${part('structure', `<p class="pick">${esc(d.structure)}</p>${paras(d.why)}`)}
    ${part('next', `<p>${w.nextP}</p><p class="act"><a class="btn" href="/lia">${w.talk}</a></p><p class="note">miamiversum.com/lia</p>`)}
    <div class="end"><button class="btn ghost" id="pdf">${w.pdf}</button></div>`;
  const content = (x) => ({
    title: w.doc, file: `Miami Versum - ${w.doc} - ${a.company}`, side: w.for.replace('{0}', a.company),
    sections: [
      { h: a.company, blocks: [...x.paras(d.summary), { kind: 'note', gap: 8, text: w.from.replace('{0}', site).replace('{1}', day) }] },
      { h: w.strengths, blocks: x.points(d.strengths) },
      ...['positioning', 'offer', 'premium', 'ai'].map((k) => ({ h: w[k], blocks: x.paras(d[k]) })),
      { h: w.structure, blocks: [x.pick(d.structure), ...x.paras(d.why)] },
      { h: w.next, blocks: [...x.paras(w.nextP), { kind: 'link', gap: 8, text: `${w.talk} · miamiversum.com/lia`, url: 'https://miamiversum.com/lia' }] },
    ],
  });
  const button = document.getElementById('pdf');
  button.onclick = async () => {
    button.disabled = true; button.textContent = w.making;
    try { const pdf = await import('/proposal/pdf.js'); pdf.download(content(pdf)); } catch (e) { console.error(e); window.print(); }
    button.disabled = false; button.textContent = w.pdf;
  };
}
window.addEventListener('hashchange', open);
open();
