// Miami Versum · diagnóstico de presença digital. O código fica depois do # no endereço, como em /proposal/:
// não vai para servidor nenhum nem para medição de visitas. Só esta página o usa, para pedir o texto ao banco.
const URL_ = 'https://yalsbvpprodoyitkikff.supabase.co';
const KEY = 'sb_publishable_xZ3m9c07A7NToo4AhmY0Vg_wIuCxlm3';
const T = {
  en: { doc: 'Digital presence diagnosis', for: 'Diagnosis for {0}', from: 'Based on the home page of {0}, read on {1}.', strengths: 'What already works', positioning: 'Digital positioning', offer: 'Clarity of the offer', premium: 'Premium perception', ai: 'Visibility in AI', structure: 'Our recommendation', next: 'Next step', nextP: 'A conversation to confirm this reading with you and define what comes first.', talk: 'Talk to Lia', pdf: 'Save as PDF', making: 'Preparing…', draft: 'Draft. Only you can see this page.', gone: 'This diagnosis is not available', goneP: 'The link may have changed. Write to marcos@miamiversum.com and we will send you the current one.', err: 'We could not open the diagnosis', errP: 'Check your connection and try again.', again: 'Try again' },
  pt: { doc: 'Diagnóstico da presença digital', for: 'Diagnóstico para {0}', from: 'Com base na página inicial de {0}, lida em {1}.', strengths: 'O que já funciona', positioning: 'Posicionamento digital', offer: 'Clareza da oferta', premium: 'Percepção premium', ai: 'Visibilidade em IA', structure: 'Nossa recomendação', next: 'Próximo passo', nextP: 'Uma conversa para confirmar esta leitura com você e definir o que vem primeiro.', talk: 'Falar com a Lia', pdf: 'Salvar em PDF', making: 'Preparando…', draft: 'Rascunho. Só você vê esta página.', gone: 'Este diagnóstico não está disponível', goneP: 'O link pode ter mudado. Escreva para marcos@miamiversum.com e enviamos o atual.', err: 'Não conseguimos abrir o diagnóstico', errP: 'Confira sua conexão e tente de novo.', again: 'Tentar de novo' },
  es: { doc: 'Diagnóstico de presencia digital', for: 'Diagnóstico para {0}', from: 'Con base en la página de inicio de {0}, leída el {1}.', strengths: 'Lo que ya funciona', positioning: 'Posicionamiento digital', offer: 'Claridad de la oferta', premium: 'Percepción premium', ai: 'Visibilidad en IA', structure: 'Nuestra recomendación', next: 'Próximo paso', nextP: 'Una conversación para confirmar esta lectura contigo y definir qué va primero.', talk: 'Hablar con Lia', pdf: 'Guardar en PDF', making: 'Preparando…', draft: 'Borrador. Solo tú ves esta página.', gone: 'Este diagnóstico no está disponible', goneP: 'El enlace puede haber cambiado. Escribe a marcos@miamiversum.com y te enviamos el actual.', err: 'No pudimos abrir el diagnóstico', errP: 'Revisa tu conexión e inténtalo de nuevo.', again: 'Intentar de nuevo' },
};
// Textos do formato novo: prévia, prova, teste de IA e verificações.
const N = {
  en: { doc: 'Digital presence audit', for: 'Audit for {0}', summary: 'The diagnosis', from: 'Based on {0} pages of {1}, read on {2}.', score: 'Checks passed', scoreV: '{0} of {1}', scoreP: 'Each one is a yes or no our server verified on the site itself. The full list is at the end.', journey: 'A customer’s path today', tests: 'We asked AI', testsP: 'On {0} we asked Claude, Anthropic’s AI, with live web search, what a buyer would ask. We never mentioned {1}. Answers can change from one day to the next.', named: 'It named', you: '{0} was in the answer.', notYou: '{0} was not in the answer.', sources: 'Sources', findings: 'What we found', proof: 'Proof', fix: 'What to change', critical: 'Critical', important: 'Important', improve: 'To improve', first: 'What comes first', checks: 'Everything we checked', bad: 'Did not pass', good: 'Passed', shut: 'In the full audit', shutF: { critical: ['{0} more critical problem', '{0} more critical problems'], important: ['{0} more important problem', '{0} more important problems'], improve: ['{0} more point to improve', '{0} more points to improve'] }, shutL: ['Each one with its proof and what to change', 'What AI answered when asked who to hire, and who it named', 'The path of a customer on your site today, step by step', 'All {0} checks, one by one', 'What to do first, in order'], price: 'Open the full audit', pay: 'Pay and open the audit', safe: 'Secure payment by PayPal, Venmo or card. The audit opens on this same page.', preview: 'This is how the client sees it before paying.', fail: 'The PDF could not be created. Try again' },
  pt: { doc: 'Auditoria da presença digital', for: 'Auditoria para {0}', summary: 'O diagnóstico', from: 'Com base em {0} páginas de {1}, lidas em {2}.', score: 'Verificações aprovadas', scoreV: '{0} de {1}', scoreP: 'Cada uma é um sim ou não que o nosso servidor conferiu no próprio site. A lista completa está no final.', journey: 'O caminho de um cliente hoje', tests: 'Perguntamos à IA', testsP: 'Em {0} perguntamos ao Claude, a IA da Anthropic, com busca na web, o que um comprador perguntaria. Em nenhum momento citamos {1}. As respostas podem mudar de um dia para o outro.', named: 'A IA citou', you: '{0} estava na resposta.', notYou: '{0} não estava na resposta.', sources: 'Fontes', findings: 'O que encontramos', proof: 'Prova', fix: 'O que mudar', critical: 'Crítico', important: 'Importante', improve: 'A melhorar', first: 'O que vem primeiro', checks: 'Tudo o que conferimos', bad: 'Não passou', good: 'Passou', shut: 'Na auditoria completa', shutF: { critical: ['Mais {0} problema crítico', 'Mais {0} problemas críticos'], important: ['Mais {0} problema importante', 'Mais {0} problemas importantes'], improve: ['Mais {0} ponto a melhorar', 'Mais {0} pontos a melhorar'] }, shutL: ['Cada um com a prova e o que mudar', 'O que a IA respondeu quando perguntamos quem contratar, e quem ela citou', 'O caminho de um cliente no seu site hoje, passo a passo', 'As {0} verificações, uma por uma', 'O que fazer primeiro, em ordem'], price: 'Abrir a auditoria completa', pay: 'Pagar e abrir a auditoria', safe: 'Pagamento seguro por PayPal, Venmo ou cartão. A auditoria abre nesta mesma página.', preview: 'É assim que o cliente vê antes de pagar.', fail: 'Não foi possível criar o PDF. Tente de novo' },
  es: { doc: 'Auditoría de presencia digital', for: 'Auditoría para {0}', summary: 'El diagnóstico', from: 'Con base en {0} páginas de {1}, leídas el {2}.', score: 'Verificaciones aprobadas', scoreV: '{0} de {1}', scoreP: 'Cada una es un sí o un no que nuestro servidor verificó en el propio sitio. La lista completa está al final.', journey: 'El camino de un cliente hoy', tests: 'Le preguntamos a la IA', testsP: 'El {0} le preguntamos a Claude, la IA de Anthropic, con búsqueda en la web, lo que preguntaría un comprador. En ningún momento mencionamos a {1}. Las respuestas pueden cambiar de un día a otro.', named: 'La IA mencionó a', you: '{0} estaba en la respuesta.', notYou: '{0} no estaba en la respuesta.', sources: 'Fuentes', findings: 'Lo que encontramos', proof: 'Prueba', fix: 'Qué cambiar', critical: 'Crítico', important: 'Importante', improve: 'Por mejorar', first: 'Qué va primero', checks: 'Todo lo que verificamos', bad: 'No pasó', good: 'Pasó', shut: 'En la auditoría completa', shutF: { critical: ['{0} problema crítico más', '{0} problemas críticos más'], important: ['{0} problema importante más', '{0} problemas importantes más'], improve: ['{0} punto más por mejorar', '{0} puntos más por mejorar'] }, shutL: ['Cada uno con su prueba y qué cambiar', 'Lo que respondió la IA cuando preguntamos a quién contratar, y a quién mencionó', 'El camino de un cliente en tu sitio hoy, paso a paso', 'Las {0} verificaciones, una por una', 'Qué hacer primero, en orden'], price: 'Abrir la auditoría completa', pay: 'Pagar y abrir la auditoría', safe: 'Pago seguro con PayPal, Venmo o tarjeta. La auditoría se abre en esta misma página.', preview: 'Así lo ve el cliente antes de pagar.', fail: 'No se pudo crear el PDF. Inténtalo de nuevo' },
};
const put = (s, ...v) => s.replace(/\{(\d)\}/g, (_, i) => v[i]);
// O dono abre com ?preview para ver a página como o cliente vê antes de pagar.
const peek = location.search === '?preview';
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
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, ...(own ? { Authorization: `Bearer ${own}` } : {}) }, body: JSON.stringify({ p_token: token, ...(peek ? { p_preview: true } : {}) }),
    });
    if (!r.ok) throw new Error(r.status);
    a = await r.json();
  } catch (e) { console.warn(e); return say('err', 'errP', true); }
  return a ? (a.data.findings ? full(a) : show(a)) : say('gone', 'goneP');
}
const items = (s) => `<ul>${lines(s).map((x) => { const i = x.indexOf(':'); return `<li>${i > 0 ? `<b>${esc(x.slice(0, i))}</b>${esc(x.slice(i + 1).trim())}` : `<b>${esc(x)}</b>`}</li>`; }).join('')}</ul>`;
const steps = (s) => items(s).replace('<ul>', '<ol class="steps">').replace(/<\/ul>$/, '</ol>');
const part = (title, html, cls = '') => (html ? `<section${cls && ` class="${cls}"`}><h2>${title}</h2><div>${html}</div></section>` : '');
function dress(a, w) {
  document.documentElement.lang = a.lang;
  document.title = `${w.doc} · ${a.company} · Miami Versum`;
  document.getElementById('client').textContent = put(w.for, a.company);
  return { site: new URL(a.url).hostname.replace(/^www\./, ''), day: (d) => new Intl.DateTimeFormat(LOCALE[a.lang], { dateStyle: 'long' }).format(new Date(d)) };
}
function pdf(w, content) {
  const button = document.getElementById('pdf');
  button.onclick = async () => {
    button.disabled = true; button.textContent = w.making;
    let label = w.pdf;
    try { const x = await import('/proposal/pdf.js?v=3'); x.download(content(x)); } catch (e) { console.error(e); label = w.fail || w.pdf; }
    button.disabled = false; button.textContent = label;
  };
}

// ------------------------------------------------------------------ auditoria completa, ou a prévia enquanto não foi paga
function full(a) {
  const w = { ...(T[a.lang] || T.en), ...(N[a.lang] || N.en) }, d = a.data, { site, day } = dress(a, w);
  const checks = d.checks || [], tests = d.tests || [], bad = checks.filter((c) => !c.ok), good = checks.filter((c) => c.ok);
  const total = a.locked ? a.closed.checks : checks.length, passed = a.locked ? a.closed.passed : good.length;
  const from = put(w.from, d.read.pages, site, day(d.read.at)), asked = put(w.testsP, day(d.read.at), a.company);
  const finding = (f) => `<article class="find"><p class="tag ${f.level}">${w[f.level]}</p><h3>${esc(f.title)}</h3><p>${esc(f.cost)}</p>
    <p class="k">${w.proof}</p><ul class="proof">${f.proof.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="k">${w.fix}</p><p>${esc(f.fix)}</p></article>`;
  const head = `${a.draft ? `<p class="draft">${a.locked ? w.preview : w.draft}</p>` : ''}<h1 class="long">${esc(d.headline)}</h1>
    ${part(w.summary, `${paras(d.summary)}<p class="note">${esc(from)}</p>`)}
    ${total ? part(w.score, `<p class="pick">${put(w.scoreV, passed, total)}</p><p>${w.scoreP}</p>`) : ''}`;
  if (a.locked) {
    const price = new Intl.NumberFormat(LOCALE[a.lang], { style: 'currency', currency: 'USD' }).format(a.amount), left = { ...a.closed.findings }, one = d.findings[0];
    if (one) left[one.level]--;
    const more = ['critical', 'important', 'improve'].filter((k) => left[k] > 0).map((k) => `<li><b>${put(w.shutF[k][left[k] === 1 ? 0 : 1], left[k])}</b></li>`);
    const rest = w.shutL.filter((_, i) => i !== 1 || a.closed.tests).map((x) => `<li>${put(x, total)}</li>`);
    root.innerHTML = `${head}${part(w.findings, one && finding(one))}${part(w.shut, `<ul class="shut">${[...more, ...rest].join('')}</ul>`)}
      ${part(w.price, `<p class="pick">${price}</p><p class="act"><a class="btn" href="/payment/${a.lang === 'en' ? '' : `?lang=${a.lang}`}${location.hash}">${w.pay}</a></p><p class="small">${w.safe}</p>`)}
      <div class="end"><p>${w.nextP}</p><p class="act"><a class="btn ghost" href="/lia">${w.talk}</a></p><p class="note">miamiversum.com/lia</p></div>`;
    return;
  }
  const row = (c) => `<li class="${c.ok ? 'yes' : 'no'}"><b>${esc(c.label)}</b>${esc(c.value)}</li>`;
  root.innerHTML = `${head}
    ${part(w.journey, lines(d.journey).length && steps(d.journey))}
    ${part(w.tests, tests.length && `<p>${esc(asked)}</p>${tests.map((x) => `<article class="find"><h3>“${esc(x.q)}”</h3><p><b>${w.named}:</b> ${esc(x.named.join(', '))}.</p><p class="${x.you ? 'in' : 'out'}">${esc(put(x.you ? w.you : w.notYou, a.company))}</p>
      ${x.sources.length ? `<p class="note">${w.sources}: ${x.sources.filter((s) => /^https?:\/\//.test(s.url)).map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer nofollow">${esc(s.title)}</a>`).join(', ')}</p>` : ''}</article>`).join('')}`)}
    ${part(w.findings, d.findings.map(finding).join(''))}
    ${part(w.strengths, lines(d.strengths).length && items(d.strengths))}
    ${['positioning', 'offer', 'premium', 'ai'].map((k) => part(w[k], paras(d[k]))).join('')}
    ${part(w.first, lines(d.first).length && steps(d.first))}
    ${part(w.structure, `<p class="pick">${esc(d.structure)}</p>${paras(d.why)}`)}
    ${part(w.next, `<p>${w.nextP}</p><p class="act"><a class="btn" href="/lia">${w.talk}</a></p><p class="note">miamiversum.com/lia</p>`)}
    ${part(w.checks, checks.length && `${bad.length ? `<p class="k">${w.bad} (${bad.length})</p><ul class="list">${bad.map(row).join('')}</ul>` : ''}${good.length ? `<p class="k">${w.good} (${good.length})</p><ul class="list">${good.map(row).join('')}</ul>` : ''}`)}
    <div class="end"><button class="btn ghost" id="pdf">${w.pdf}</button></div>`;
  pdf(w, (x) => {
    const p = (text, gap = 6) => ({ kind: 'p', text, gap }), k = (text, gap = 9) => ({ kind: 'tag', text, gap, keep: true, soft: true });
    const found = (f, n) => [{ kind: 'tag', text: w[f.level].toUpperCase(), gap: n ? 20 : 0, rule: n > 0, keep: true }, { kind: 'b', text: f.title, keep: true }, p(f.cost, 3),
      k(w.proof), ...f.proof.map((t) => ({ kind: 'note', text: t, gap: 2, mark: '–' })), k(w.fix), p(f.fix, 1)];
    return {
      title: d.headline, small: true, file: `Miami Versum - ${w.doc} - ${a.company}`, side: put(w.for, a.company),
      sections: [
        { h: w.summary, blocks: [...x.paras(d.summary), { kind: 'note', gap: 8, text: from }] },
        { h: w.score, blocks: total ? [x.pick(put(w.scoreV, passed, total)), p(w.scoreP, 0)] : [] },
        { h: w.journey, blocks: x.points(d.journey) },
        { h: w.tests, blocks: tests.length ? [p(asked, 0), ...tests.flatMap((t) => [{ kind: 'b', text: `“${t.q}”`, gap: 16, rule: true, keep: true }, p(`${w.named}: ${t.named.join(', ')}.`, 3), { kind: t.you ? 'b' : 'link', text: put(t.you ? w.you : w.notYou, a.company), gap: 3 },
          ...(t.sources.length ? [{ kind: 'note', text: `${w.sources}: ${t.sources.map((s) => new URL(s.url).hostname.replace(/^www\./, '')).join(', ')}`, gap: 3 }] : [])])] : [] },
        { h: w.findings, blocks: d.findings.flatMap(found) },
        { h: w.strengths, blocks: x.points(d.strengths) },
        ...['positioning', 'offer', 'premium', 'ai'].map((n) => ({ h: w[n], blocks: x.paras(d[n]) })),
        { h: w.first, blocks: x.points(d.first) },
        { h: w.structure, blocks: [x.pick(d.structure), ...x.paras(d.why)] },
        { h: w.next, blocks: [...x.paras(w.nextP), { kind: 'link', gap: 8, text: `${w.talk} · miamiversum.com/lia`, url: 'https://miamiversum.com/lia' }] },
        { h: w.checks, blocks: [[bad, w.bad], [good, w.good]].flatMap(([l, name], n) => (l.length ? [{ kind: 'tag', text: `${name} (${l.length})`, gap: n ? 18 : 0, keep: true }, ...l.flatMap((c) => [{ kind: 'p', text: c.label, gap: 6, keep: true }, { kind: 'note', text: c.value }])] : [])) },
      ],
    };
  });
}

// ------------------------------------------------------------------ auditorias do primeiro formato
function show(a) {
  const w = T[a.lang] || T.en, d = a.data, { site, day } = dress(a, w), from = put(w.from, site, day(a.at));
  root.innerHTML = `${a.draft ? `<p class="draft">${w.draft}</p>` : ''}<h1>${w.doc}</h1>
    ${part(esc(a.company), `${paras(d.summary)}<p class="note">${esc(from)}</p>`)}
    ${part(w.strengths, lines(d.strengths).length && items(d.strengths))}
    ${['positioning', 'offer', 'premium', 'ai'].map((k) => part(w[k], paras(d[k]))).join('')}
    ${part(w.structure, `<p class="pick">${esc(d.structure)}</p>${paras(d.why)}`)}
    ${part(w.next, `<p>${w.nextP}</p><p class="act"><a class="btn" href="/lia">${w.talk}</a></p><p class="note">miamiversum.com/lia</p>`)}
    <div class="end"><button class="btn ghost" id="pdf">${w.pdf}</button></div>`;
  pdf(w, (x) => ({
    title: w.doc, file: `Miami Versum - ${w.doc} - ${a.company}`, side: put(w.for, a.company),
    sections: [
      { h: a.company, blocks: [...x.paras(d.summary), { kind: 'note', gap: 8, text: from }] },
      { h: w.strengths, blocks: x.points(d.strengths) },
      ...['positioning', 'offer', 'premium', 'ai'].map((k) => ({ h: w[k], blocks: x.paras(d[k]) })),
      { h: w.structure, blocks: [x.pick(d.structure), ...x.paras(d.why)] },
      { h: w.next, blocks: [...x.paras(w.nextP), { kind: 'link', gap: 8, text: `${w.talk} · miamiversum.com/lia`, url: 'https://miamiversum.com/lia' }] },
    ],
  }));
}
window.addEventListener('hashchange', open);
open();
