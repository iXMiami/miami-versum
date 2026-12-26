// Miami Versum · back-office · Leads: o CRM da casa. Busca empresas, o Claude escolhe quem abordar, e o funil guarda o próximo passo.
// Nada aqui manda mensagem sozinho: a pessoa copia, liga ou abre o WhatsApp.
import { app, go } from './state.js';
import { $, $$, esc, toast, busy, dialog, warnAvoid, autosave, fmtDate, fmtTime, fmtNum, dayKey, fromDay, addDays, LANGS } from './util.js';
import { t, lang as ui, locale } from './i18n.js';

// Os oito públicos, na ordem de prioridade. O segundo valor são sugestões para o campo "tipo".
export const SEGMENTS = {
  home: ['Casa, construção e energia', ['Roofing contractor', 'Pool builder', 'HVAC contractor', 'Kitchen and bath remodeling', 'Solar energy company', 'Custom home builder', 'Impact windows']],
  people: ['Marca pessoal', ['Business coach', 'Keynote speaker', 'Fitness creator', 'Fashion influencer', 'Celebrity chef', 'Author and consultant']],
  realestate: ['Imóveis de alto padrão', ['Luxury real estate agent', 'Real estate developer', 'Waterfront real estate', 'Luxury brokerage']],
  beauty: ['Beleza, estética e saúde premium', ['Med spa', 'Plastic surgeon', 'Cosmetic dentist', 'Wellness clinic', 'Luxury hair salon']],
  luxury: ['Carros exóticos, náutica e aviação', ['Exotic car rental', 'Yacht charter', 'Private jet charter', 'Exotic car dealer', 'Boat dealer']],
  professional: ['Serviços profissionais e B2B', ['Immigration attorney', 'Translation agency', 'Accounting firm', 'Commercial printing', 'Business consultant']],
  design: ['Arquitetura, interiores e moda', ['Interior designer', 'Architect', 'Luxury furniture store', 'Fashion designer', 'Landscape architect']],
  hospitality: ['Hotéis e gastronomia', ['Boutique hotel', 'Fine dining restaurant', 'Private chef', 'Luxury event venue']],
};
const COUNTRIES = ['us', 'br', 'mx', 'co', 'do', 'pa', 'es'];
// Os nomes das etapas ficam em inglês nos dois idiomas, como no CRM da Miami iX.
export const STAGES = { researched: 'Researched', qualified: 'Qualified', contacted: 'Contacted', responded: 'Responded', interested: 'Interested', preview_delivered: 'Preview Delivered', meeting_scheduled: 'Meeting Scheduled', meeting_completed: 'Meeting Completed', proposal_sent: 'Proposal Sent', negotiation: 'Negotiation', won: 'Won', lost: 'Lost', nurture: 'Nurture', do_not_contact: 'Do Not Contact' };
const ORDER = Object.keys(STAGES), rank = (s) => ORDER.indexOf(s);
const active = (s) => rank(s) >= 1 && rank(s) <= 9;
const FIT = { high: 'Abordar primeiro', medium: 'Pode servir', low: 'Fraco', out: 'Fora do público' };
const KIND = { note: 'Nota', call: 'Ligação', whatsapp: 'WhatsApp', email: 'Email', dm: 'Direct', meeting: 'Reunião' };
const MAX = 60;

const today = () => dayKey(new Date());
const due = (l) => Boolean(l.next_action_date) && l.next_action_date <= today() && (active(l.stage) || l.stage === 'nurture');
const fresh = (l) => ['researched', 'qualified'].includes(l.stage) && !l.contacted_at;
const segment = (k) => (SEGMENTS[k] ? t(SEGMENTS[k][0]) : t('Sem público'));
const country = (c) => new Intl.DisplayNames([ui], { type: 'region' }).of(c.toUpperCase());
const usd = (n) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const web = (u) => (/^https?:\/\//i.test(String(u || '')) ? u : null);
export const fmtPhone = (p) => (/^\+1\d{10}$/.test(p) ? p.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '+1 ($1) $2-$3') : p);
export const clip = async (text, ok) => { try { await navigator.clipboard.writeText(text); toast(ok); } catch { toast(t('Não consegui copiar. Selecione o texto.')); } };
export const options = (map, now, empty) => (empty ? `<option value="">${empty}</option>` : '') + Object.entries(map).map(([k, l]) => `<option value="${k}" ${k === now ? 'selected' : ''}>${l}</option>`).join('');
export const segments = () => Object.fromEntries(Object.keys(SEGMENTS).map((k) => [k, segment(k)]));
// A data sugerida pula fim de semana e feriado federal dos Estados Unidos.
function holiday(d) {
  const m = d.getMonth() + 1, day = d.getDate(), w = d.getDay(), nth = Math.ceil(day / 7);
  return ['1-1', '6-19', '7-4', '11-11', '12-25'].includes(`${m}-${day}`) || (w === 1 && ((nth === 3 && m <= 2) || (m === 5 && day > 24) || (m === 9 && nth === 1) || (m === 10 && nth === 2))) || (w === 4 && m === 11 && nth === 4);
}
function suggest(n) { let d = addDays(new Date(), n); while (d.getDay() % 6 === 0 || holiday(d)) d = addDays(d, 1); return dayKey(d); }

// A lista volta do mesmo jeito quando a pessoa abre um lead e retorna.
const F = { view: 'first', segment: '', stage: '', search: '', q: '', shown: MAX };
const last = () => { try { return JSON.parse(localStorage.getItem('mv-office-search')) || {}; } catch { return {}; } };
const VIEWS = {
  first: ['Para abordar', (l) => fresh(l) && ['high', 'medium', null].includes(l.fit)],
  due: ['Retornar hoje', due],
  open: ['Em andamento', (l) => rank(l.stage) >= 2 && rank(l.stage) <= 9],
  won: ['Vendas', (l) => l.stage === 'won'],
  all: ['Todos', () => true],
};
const WEIGHT = { high: 0, medium: 1, low: 3, out: 4 };

// Planilha: aceita a do CRM da Miami iX, a baixada aqui e qualquer outra com estes títulos, em inglês ou português.
const HEAD = { company: 'business|empresa|company', category: 'category|categoria', phone: 'phone|telefone', website: 'website|site', email: 'email|e-mail', address: 'address|endereco', city: 'city|cidade', rating: 'rating|nota|estrelas|stars', reviews: 'reviews|avaliacoes', stage: 'stage|etapa', notes: 'notes|notas',
  next_action: 'next action|proxima acao', next_action_date: 'next action date|data da proxima acao|date|data', owner: 'owner|responsavel', estimated_value: 'estimated value (us$)|valor estimado (us$)|estimated value|valor estimado', final_value: 'final value (us$)|valor final (us$)|final value|valor final',
  payment_confirmed: 'payment confirmed|pagamento confirmado', loss_reason: 'loss reason|motivo da perda', do_not_contact: 'do not contact|nao contatar' };
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
export function readSheet(text) {
  const rows = [[]]; let cell = '', quoted = false;
  text = text.replace(/^\ufeff/, '');
  const first = text.split(/\r?\n/)[0], sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === sep || c === '\n') { rows.at(-1).push(cell); cell = ''; if (c === '\n') rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  const titles = rows[0].map(plain), at = Object.fromEntries(Object.entries(HEAD).map(([k, names]) => [k, names.split('|').map((n) => titles.indexOf(n)).find((n) => n >= 0) ?? -1]));
  if (at.company < 0) return null;
  const byName = Object.fromEntries(Object.entries(STAGES).map(([k, l]) => [plain(l), k])), yes = (v) => /^(yes|sim|true|1)$/i.test(v);
  return rows.slice(1).map((r) => {
    // O apóstrofo na frente é a proteção contra fórmula que a exportação põe.
    const x = Object.fromEntries(Object.entries(at).map(([k, i]) => [k, i < 0 ? '' : (r[i] ?? '').trim().replace(/^'(?=[=+\-@])/, '')]));
    return { ...x, stage: byName[plain(x.stage)] || '', payment_confirmed: yes(x.payment_confirmed), do_not_contact: yes(x.do_not_contact) };
  }).filter((x) => x.company);
}

export const leads = (el, id) => (id ? card(el, id) : list(el));

// ------------------------------------------------------------------ lista e busca
async function list(el) {
  let [rows, searches] = await Promise.all([app.be.leads(), app.be.leadSearches()]);
  const s = app.settings, was = last();
  el.innerHTML = `<header class="head"><div><h1>Leads</h1><p>${t('Busque empresas do nosso público. O Claude diz quem abordar primeiro, e cada lead guarda o próximo passo.')}</p></div>
      <div class="acts"><button class="btn ghost" id="add">${t('Adicionar à mão')}</button><button class="btn ghost" id="bring">${t('Trazer planilha')}</button><button class="btn ghost" id="csv">${t('Baixar planilha')}</button></div></header>
    ${s.anthropic && s.treg ? '' : `<div class="setup lead-gap"><p>${s.treg ? '' : `${t('A busca no Google Maps precisa da chave do treg.')} `}${s.anthropic ? '' : `${t('O Claude ainda não está conectado.')} `}<a href="#/conexoes">${t('Abrir Conexões')}</a></p></div>`}
    <details class="find-box" ${rows.length ? '' : 'open'}><summary>${t('Buscar empresas')}</summary>
      <form class="write" id="find"><div class="cols">
        <label class="field grow">${t('Público')}<select id="fs">${options(segments(), was.segment || 'home')}</select></label>
        <label class="field">${t('Região')}<input id="fa" required maxlength="100" value="${esc(was.area || 'Miami, FL')}"></label>
        <label class="field">${t('País')}<select id="fc">${options(Object.fromEntries(COUNTRIES.map((c) => [c, country(c)])), was.country || 'us')}</select></label></div>
        <label class="field" for="fk" id="fkl"></label><input id="fk" maxlength="100" list="kinds" autocomplete="off" aria-describedby="fkh"><datalist id="kinds"></datalist><p class="hint" id="fkh"></p>
        <div class="acts"><button class="btn">${t('Buscar')}</button><button type="button" class="btn ghost" id="plan">${t('Deixar o Claude montar as buscas')}</button></div></form>
      <div id="planned"></div></details>
    <div id="tiles"></div>
    <div class="filters" id="views" role="group" aria-label="${t('Mostrar')}"></div>
    <div class="cols lead-filters"><label class="field">${t('Procurar')}<input id="q" type="search" value="${esc(F.q)}" placeholder="${t('Empresa, cidade, telefone')}"></label>
      <label class="field">${t('Público')}<select id="vs">${options(segments(), F.segment, t('Todos'))}</select></label>
      <label class="field">${t('Etapa')}<select id="ve">${options(STAGES, F.stage, t('Todas'))}</select></label>
      <label class="field">${t('Busca')}<select id="vb"></select></label></div>
    <div id="rows" aria-live="polite"></div>`;

  const visible = () => {
    const q = F.q.trim().toLowerCase(), test = F.stage || F.search ? () => true : VIEWS[F.view][1];
    return rows.filter((l) => test(l) && (!F.segment || l.segment === F.segment) && (!F.stage || l.stage === F.stage) && (!F.search || l.search_id === F.search) &&
      (!q || [l.company, l.category, l.city, l.address, l.phone, l.website, l.email, l.contact, l.next_action].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => (F.view === 'due' && !F.stage ? a.next_action_date.localeCompare(b.next_action_date) : 0) || (WEIGHT[a.fit] ?? 2) - (WEIGHT[b.fit] ?? 2) || b.score - a.score || a.company.localeCompare(b.company));
  };
  function draw() {
    const won = rows.filter((l) => l.stage === 'won'), n = (f) => rows.filter(f).length, blank = n((l) => fresh(l) && !l.fit);
    $('#tiles', el).innerHTML = rows.length ? `<div class="tiles">${[['Leads', fmtNum(rows.length)], [t('Contatados'), fmtNum(n((l) => l.contacted_at))], [t('Retornar hoje'), fmtNum(n(due))], [t('Vendas'), `${fmtNum(won.length)} <small>${usd(won.reduce((a, l) => a + Number(l.final_value), 0))}</small>`]].map(([l, v]) => `<div class="tile"><p>${l}</p><b>${v}</b></div>`).join('')}</div>
      ${blank && s.anthropic ? `<p class="hint lead-rank">${blank === 1 ? t('1 lead ainda sem avaliação.') : t('{0} leads ainda sem avaliação.', fmtNum(blank))} <button class="link" id="rank">${t('Avaliar com o Claude')}</button></p>` : ''}` : '';
    $('#views', el).innerHTML = `<div class="seg">${Object.entries(VIEWS).map(([k, [l, f]]) => `<a href="#/leads" role="button" data-v="${k}" ${F.view === k && !F.stage && !F.search ? 'aria-current="true"' : ''}>${t(l)} ${n(f)}</a>`).join('')}</div>`;
    $('#vb', el).innerHTML = options(Object.fromEntries(searches.filter((x) => x.status === 'ok').map((x) => [x.id, esc(`${x.kind}, ${x.area} (${x.added})`)])), F.search, t('Todas'));
    const found = visible();
    $('#rows', el).innerHTML = found.length ? found.slice(0, F.shown).map(row).join('') + (found.length > F.shown ? `<button class="btn ghost" id="more">${t('Mostrar mais {0}', Math.min(MAX, found.length - F.shown))}</button>` : '')
      : `<p class="none">${rows.length ? t('Nenhum lead aqui. Troque o filtro ou faça outra busca.') : t('Ainda não há leads. Faça a primeira busca aqui em cima.')}</p>`;
    $$('[data-v]', el).forEach((a) => { a.onclick = (e) => { e.preventDefault(); Object.assign(F, { view: a.dataset.v, stage: '', search: '', shown: MAX }); $('#ve', el).value = ''; draw(); }; });
    const more = $('#more', el); if (more) more.onclick = () => { F.shown += MAX; draw(); };
    const r = $('#rank', el); if (r) r.onclick = () => busy(r, t('Avaliando…'), async () => { const x = await app.be.call('lead_rank', {}); await refresh(); toast(x.left ? t('{0} avaliados. Faltam {1}.', x.ranked, x.left) : t('{0} avaliados.', x.ranked)); });
  }
  const refresh = async () => { [rows, searches] = await Promise.all([app.be.leads(), app.be.leadSearches()]); if (el.isConnected) draw(); };
  const bind = (q, k, ev) => { $(q, el)[ev] = (e) => { F[k] = e.target.value; F.shown = MAX; draw(); }; };
  bind('#q', 'q', 'oninput'); bind('#vs', 'segment', 'onchange'); bind('#ve', 'stage', 'onchange'); bind('#vb', 'search', 'onchange');

  // ---------------------------------------------------------------- busca
  const f = $('#find', el), kind = $('#fk', f);
  const labels = () => {
    const k = $('#fs', f).value, people = k === 'people';
    $('#fkl', f).textContent = people ? t('Tipo de pessoa') : t('Tipo de empresa');
    $('#kinds', f).innerHTML = SEGMENTS[k][1].map((x) => `<option value="${x}">`).join('');
    kind.placeholder = SEGMENTS[k][1].slice(0, 2).join(', ');
    $('#fkh', f).textContent = people ? t('Pessoas não estão no Google Maps: aqui o Claude procura na web e traz até 15 por busca. Custa alguns centavos de dólar.') : t('Escreva em inglês para buscar nos Estados Unidos. Cada busca traz até 100 empresas e leva uns 20 segundos.');
    $('#plan', f).hidden = people;
  };
  $('#fs', f).onchange = () => { kind.value = ''; $('#planned', el).innerHTML = ''; labels(); };
  labels();
  const where = () => { const v = { segment: $('#fs', f).value, area: $('#fa', f).value.trim(), country: $('#fc', f).value }; try { localStorage.setItem('mv-office-search', JSON.stringify(v)); } catch { /* sem armazenamento */ } return v; };
  // Busca e, em seguida, avalia o que entrou. Se a avaliação falhar, os leads já estão salvos.
  async function hunt(btn, jobs) {
    let added = 0, found = 0, one = '';
    for (const [i, j] of jobs.entries()) {
      const n = jobs.length > 1 ? `${i + 1}/${jobs.length} ` : '';
      if (btn.isConnected) btn.textContent = n + t('Buscando…');
      const r = await app.be.call('lead_search', j);
      added += r.added; found += r.found; one = r.search_id;
      if (el.isConnected) await refresh();
      for (let k = 0, left = r.added; app.settings.anthropic && left > 0 && k < 3; k++) {
        if (btn.isConnected) btn.textContent = n + t('O Claude está avaliando…');
        const x = await app.be.call('lead_rank', { search_id: r.search_id });
        if (el.isConnected) await refresh();
        if (!x.ranked) break; ({ left } = x);
      }
    }
    Object.assign(F, { view: 'first', segment: '', stage: '', search: jobs.length === 1 && added ? one : '', q: '', shown: MAX });
    if (el.isConnected) { $('#q', el).value = ''; $('#vs', el).value = ''; $('#ve', el).value = ''; if (added) $('.find-box', el).open = false; draw(); }
    toast(added === 1 ? t('1 lead novo, de {0} encontrados.', found) : added ? t('{0} leads novos, de {1} encontrados.', added, found) : t('Nada novo: {0} encontrados, todos já estavam aqui.', found));
  }
  f.onsubmit = (e) => {
    e.preventDefault();
    if (!kind.value.trim()) { toast(t('Escreva o que buscar, ou deixe o Claude montar as buscas.')); kind.focus(); return; }
    const btn = $('.btn', f);
    busy(btn, t('Buscando…'), () => hunt(btn, [{ ...where(), kind: kind.value.trim() }]));
  };
  $('#plan', f).onclick = (e) => busy(e.currentTarget, t('Pensando…'), async () => {
    if (!f.reportValidity()) return;
    const base = where(), { searches: plan } = await app.be.call('lead_plan', { ...base, ui });
    const box = $('#planned', el); if (!box) return;
    box.innerHTML = `<form class="write">${plan.map((x, i) => `<label class="idea"><input type="checkbox" value="${i}" ${i < 3 ? 'checked' : ''}><span><b>${esc(x.kind)}, ${esc(x.area)}</b><em>${esc(x.why)}</em></span></label>`).join('')}<div class="acts"><button class="btn">${t('Fazer estas buscas')}</button></div></form>`;
    const g = $('form', box);
    g.onsubmit = (v) => {
      v.preventDefault();
      const jobs = $$(':checked', g).map((x) => ({ ...base, kind: plan[x.value].kind, area: plan[x.value].area }));
      if (!jobs.length) { toast(t('Marque pelo menos uma busca.')); return; }
      const btn = $('.btn', g);
      busy(btn, t('Buscando…'), async () => { await hunt(btn, jobs); box.innerHTML = ''; });
    };
  });

  // ---------------------------------------------------------------- à mão e planilha
  $('#add', el).onclick = () => {
    const d = dialog(`<h2>${t('Adicionar lead')}</h2><form><label class="field">${t('Empresa ou pessoa')}<input id="nc" required maxlength="200"></label><label class="field">${t('Público')}<select id="ns">${options(segments(), F.segment || 'home')}</select></label>
      <div class="cols"><label class="field">${t('Telefone')}<input id="np" inputmode="tel" maxlength="40"></label><label class="field">${t('País')}<select id="nk">${options(Object.fromEntries(COUNTRIES.map((c) => [c, country(c)])), 'us')}</select></label></div>
      <label class="field">${t('Site')}<input id="nw" inputmode="url" autocapitalize="off" maxlength="500" placeholder="empresa.com"></label><div class="cols"><label class="field">Email<input id="ne" type="email" maxlength="200"></label><label class="field">${t('Cidade')}<input id="ny" maxlength="120"></label></div>
      <div class="acts"><button class="btn">${t('Adicionar')}</button><button type="button" class="btn ghost" data-close>${t('Cancelar')}</button></div></form>`);
    const v = (q) => $(q, d).value.trim();
    $('form', d).onsubmit = (e) => { e.preventDefault(); busy($('.btn', d), t('Salvando…'), async () => { const r = await app.be.call('lead_add', { company: v('#nc'), segment: v('#ns'), phone: v('#np'), country: v('#nk'), website: v('#nw'), email: v('#ne'), city: v('#ny') }); d.close(); go(`#/leads/${r.id}`); }); };
  };
  $('#bring', el).onclick = () => {
    const d = dialog(`<h2>${t('Trazer planilha')}</h2><p>${t('Um arquivo CSV com uma empresa por linha. No CRM da Miami iX, use o botão de exportar. Etapa, notas e próxima ação vêm junto, e o que já está aqui não entra de novo.')}</p><form><label class="field">${t('Arquivo CSV')}<input id="bf" type="file" accept=".csv,text/csv" required></label>
      <div class="cols"><label class="field">${t('Público')}<select id="bs">${options(segments(), F.segment || 'home')}</select></label><label class="field">${t('País')}<select id="bc">${options(Object.fromEntries(COUNTRIES.map((c) => [c, country(c)])), 'us')}</select></label></div>
      <div class="acts"><button class="btn">${t('Trazer')}</button><button type="button" class="btn ghost" data-close>${t('Cancelar')}</button></div></form>`);
    $('form', d).onsubmit = (e) => { e.preventDefault(); const btn = $('.btn', d); busy(btn, t('Lendo…'), async () => {
      const list = readSheet(await $('#bf', d).files[0].text());
      if (!list?.length) throw new Error(t('Não achei a coluna Empresa nesta planilha. Confira se é um arquivo CSV.'));
      let added = 0;
      try { for (let i = 0; i < list.length; i += 100) { btn.textContent = `${i}/${list.length}`; added += (await app.be.call('lead_import', { segment: $('#bs', d).value, country: $('#bc', d).value, ui, rows: list.slice(i, i + 100) })).added; } } finally { await refresh(); }
      d.close(); toast(t('{0} de {1} entraram. O resto já estava aqui.', added, list.length));
    }); };
  };
  $('#csv', el).onclick = () => {
    const cols = [[t('Empresa'), 'company'], [t('Público'), (l) => segment(l.segment)], [t('Categoria'), 'category'], [t('Cidade'), 'city'], [t('Endereço'), 'address'], [t('Telefone'), 'phone'], [t('Site'), 'website'], ['Email', 'email'], [t('Quem decide'), 'contact'], [t('Estrelas'), 'rating'], [t('Avaliações'), 'reviews'],
      [t('Avaliação do Claude'), (l) => (l.fit ? t(FIT[l.fit]) : '')], [t('Etapa'), (l) => STAGES[l.stage]], [t('Próxima ação'), 'next_action'], [t('Data'), 'next_action_date'], [t('Valor estimado'), 'estimated_value'], [t('Valor final'), 'final_value']];
    // Texto que começa com = + - @ viraria fórmula na planilha.
    const cell = (v) => { v = v == null ? '' : String(v); if (/^\s*[=+\-@]/.test(v)) v = `'${v}`; return /[",\r\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + [cols.map(([n]) => cell(n)).join(','), ...visible().map((l) => cols.map(([, k]) => cell(typeof k === 'function' ? k(l) : l[k])).join(','))].join('\n')], { type: 'text/csv' }));
    a.download = `leads-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  draw();
}
const when = (l) => (l.next_action_date && (active(l.stage) || l.stage === 'nurture') ? `<span class="${due(l) ? 'late' : ''}">${l.next_action_date < today() ? t('Atrasado') : l.next_action_date === today() ? t('Hoje') : fmtDate(fromDay(l.next_action_date))}${l.next_action ? `: ${esc(l.next_action)}` : ''}</span>` : '');
const fitChip = (l) => (l.fit ? `<span class="chip fit-${l.fit}">${t(FIT[l.fit])}</span>` : '');
const row = (l) => `<a class="lead" href="#/leads/${l.id}"><span class="lead-who"><b>${esc(l.company)}</b><small>${esc([l.category, l.city].filter(Boolean).join(', '))}${l.reviews ? ` · ★ ${Number(l.rating || 0).toFixed(1)} (${fmtNum(l.reviews)})` : ''}${l.website ? '' : ` · ${t('sem site')}`}</small></span>
    <span class="lead-why">${when(l) || esc(l.why?.[ui] || '')}</span><span class="lead-tags">${fresh(l) ? fitChip(l) : `<span class="chip ${l.stage === 'won' ? 'paid' : 'sent'}">${STAGES[l.stage]}</span>`}</span></a>`;

// ------------------------------------------------------------------ um lead
async function card(el, id) {
  let [l, events, chat] = await Promise.all([app.be.lead(id), app.be.leadEvents(id), app.be.waLead(id)]);
  if (!l) { el.innerHTML = `<div class="empty"><h2>${t('Este lead não existe mais')}</h2><a class="btn" href="#/leads">${t('Ver leads')}</a></div>`; return undefined; }
  const shut = () => l.stage === 'do_not_contact';
  const v = (q) => $(q, el)?.value.trim() || null;
  // Dados da empresa salvam sozinhos. A etapa e o próximo passo têm botão, porque o funil confere os campos juntos.
  const auto = autosave(() => (l ? { segment: l.segment, contact: l.contact, email: l.email, website: l.website } : null), (x) => app.be.saveLead(id, x), (x) => { const e = $('#saved', el); if (e) e.textContent = x; });
  const load = async () => { await auto.flush().catch(() => {}); [l, events, chat] = await Promise.all([app.be.lead(id), app.be.leadEvents(id), app.be.waLead(id)]); auto.reset(); if (el.isConnected) view(); };

  const prep = () => {
    const p = l.prep;
    if (shut()) return `<div class="alert"><p><b>${t('Não contatar.')}</b> ${t('Esta empresa pediu para não receber contato. Sem ligação, mensagem ou email.')}</p></div>`;
    if (!p) return `<section><h2>${t('Preparar a conversa')}</h2><p>${t('O Claude lê o site, diz por onde começar e escreve a ligação, a mensagem e o email. Você revisa e manda.')}</p>
      ${app.settings.anthropic ? `<div class="acts"><label class="sr" for="pl">${t('Idioma da mensagem')}</label><select id="pl" class="slim">${options(LANGS, 'en')}</select><button class="btn" id="prep">${t('Preparar com o Claude')}</button></div>` : `<p><a href="#/conexoes">${t('Abrir Conexões')}</a></p>`}</section>`;
    const block = (k, title, text) => (text ? `<div class="find"><p class="part"><b>${title}</b><button class="link" data-copy="${k}">${t('Copiar')}</button></p><p class="say">${esc(text)}</p></div>` : '');
    return `<section><h2>${t('Por onde começar')}</h2><p>${esc(p.angle)}</p>${p.seen?.length ? `<ul class="proof">${p.seen.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${p.read ? '' : `<p class="hint">${l.website ? t('O site não abriu para leitura. O texto usa só os dados públicos da empresa.') : t('Sem site para ler. O texto usa só os dados públicos da empresa.')}</p>`}
      ${block('call', t('Ligação'), p.call)}${block('message', t('Mensagem'), p.message)}${block('email', p.subject ? `Email: ${esc(p.subject)}` : 'Email', p.email)}
      <div class="acts"><label class="sr" for="pl">${t('Idioma da mensagem')}</label><select id="pl" class="slim">${options(LANGS, 'en')}</select><button class="btn ghost" id="prep">${t('Refazer')}</button></div></section>`;
  };
  const talk = () => (chat ? `<section><h2>${t('Conversa no WhatsApp')}</h2>${chat.messages.map((m) => `<div class="log"><time>${fmtDate(m.at)}, ${fmtTime(m.at)}</time><p><b>${m.dir === 'in' ? esc(chat.name || t('Cliente')) : t('Você')}.</b> ${esc(m.body) || t('Arquivo')}</p></div>`).join('')}<div class="acts"><a class="btn ghost" href="#/conversas/${chat.id}">${t('Abrir conversa')}</a></div></section>` : '');
  const history = () => `<section><h2>${t('Histórico')}</h2><form id="log"><div class="cols"><label class="field slim">${t('Tipo')}<select id="lk">${options(Object.fromEntries(Object.entries(KIND).map(([k, x]) => [k, t(x)])), 'note')}</select></label><label class="field grow">${t('O que aconteceu')}<textarea id="lb" rows="2" maxlength="5000" required></textarea></label></div><div class="acts"><button class="btn ghost">${t('Registrar')}</button></div></form>
    ${events.map((e) => `<div class="log"><time>${fmtDate(e.at)}, ${fmtTime(e.at)}</time><p>${e.kind === 'stage' ? esc(e.body.split(' > ').map((x) => STAGES[x] || x).join(' → ')) : `<b>${t(KIND[e.kind])}.</b> ${esc(e.body)}`}</p>${e.kind === 'stage' ? '' : `<button class="link danger" data-drop="${e.id}">${t('Tirar')}</button>`}</div>`).join('') || `<p class="none">${t('Nada registrado ainda.')}</p>`}</section>`;

  function view() {
    const site = web(l.website), map = web(l.source_url), digits = l.phone?.replace(/\D/g, ''), wa = digits && l.phone_kind !== 'landline';
    el.innerHTML = `<header class="head"><div><h1>${esc(l.company)}</h1><p>${esc([l.category, l.city].filter(Boolean).join(', '))}${l.reviews ? ` · ★ ${Number(l.rating || 0).toFixed(1)} (${fmtNum(l.reviews)})` : ''} <span class="chip ${l.stage === 'won' ? 'paid' : 'sent'}">${STAGES[l.stage]}</span> <span id="saved" role="status"></span></p></div><a class="btn ghost" href="#/leads">${t('Voltar')}</a></header>
      ${l.why?.[ui] ? `<p class="lead-verdict">${fitChip(l)} ${esc(l.why[ui])}</p>` : ''}
      <div class="acts lead-acts">${shut() ? '' : `${l.phone ? `<a class="btn" href="tel:${esc(l.phone)}" data-did="call">${t('Ligar')} ${esc(fmtPhone(l.phone))}</a>` : ''}${wa ? `<a class="btn ghost" href="https://wa.me/${digits}${l.prep?.message ? `?text=${encodeURIComponent(l.prep.message)}` : ''}" target="_blank" rel="noopener noreferrer" data-did="whatsapp">WhatsApp</a>` : ''}${l.email ? `<a class="btn ghost" href="mailto:${esc(encodeURIComponent(l.email).replace('%40', '@'))}${l.prep?.email ? `?subject=${encodeURIComponent(l.prep.subject || '')}&body=${encodeURIComponent(l.prep.email)}` : ''}" data-did="email">Email</a>` : ''}`}
        ${site ? `<a class="btn ghost" href="${esc(site)}" target="_blank" rel="noopener noreferrer">${esc(host(site))} ↗</a>` : ''}${map ? `<a class="btn ghost" href="${esc(map)}" target="_blank" rel="noopener noreferrer">${l.source === 'web' ? t('Onde achamos') : 'Google Maps'} ↗</a>` : ''}
        ${l.audit_id ? `<a class="btn ghost" href="#/auditoria/${l.audit_id}">${t('Abrir auditoria')}</a>` : site && !shut() ? `<a class="btn ghost" href="#/auditoria?lead=${l.id}">${t('Gerar auditoria')}</a>` : ''}</div>
      ${wa && !l.phone_kind && !shut() ? `<p class="hint">${t('O número pode ser fixo: nem sempre tem WhatsApp.')}</p>` : ''}
      <div class="lead-cols"><div class="unfold">${prep()}${talk()}${history()}</div>
      <div class="lead-side"><form id="step"><h2>${t('Próximo passo')}</h2><label class="field">${t('Etapa')}<select id="st">${options(STAGES, l.stage)}</select></label><div id="need"></div><p class="no" id="no" role="alert"></p><div class="acts"><button class="btn">${t('Salvar')}</button></div></form>
        <section><h2>${t('Dados')}</h2><label class="field">${t('Público')}<select data-f="segment">${options(segments(), l.segment, t('Sem público'))}</select></label>
          <label class="field">${t('Quem decide')}<input data-f="contact" maxlength="160" value="${esc(l.contact)}" placeholder="${t('Nome e cargo')}"></label><label class="field">Email<input data-f="email" type="email" maxlength="200" value="${esc(l.email)}" list="mails"></label><datalist id="mails">${(l.prep?.emails || []).map((x) => `<option value="${esc(x)}">`).join('')}</datalist>
          <label class="field">${t('Site')}<input data-f="website" inputmode="url" autocapitalize="off" maxlength="500" value="${esc(l.website)}"></label>${l.address ? `<p class="hint">${esc(l.address)}</p>` : ''}
          ${shut() ? '' : `<button class="link danger" id="del">${t('Apagar lead')}</button>`}</section></div></div>`;
    wire();
  }
  // Campos que cada etapa pede, os mesmos que o banco confere.
  function need() {
    const s = $('#st', el).value, box = $('#need', el), keep = (q, x) => $(q, el)?.value ?? x ?? '';
    const next = active(s) || s === 'nurture', deal = rank(s) >= 4 && rank(s) <= 10, req = active(s) ? 'required' : '';
    box.innerHTML = `${next ? `<label class="field">${t('Próxima ação')}<input id="na" maxlength="500" ${req} value="${esc(keep('#na', l.next_action))}" placeholder="${t('Ex.: ligar de novo e falar com o dono')}"></label><div class="cols"><label class="field">${t('Data')}<input id="nd" type="date" ${req} value="${esc(keep('#nd', l.next_action_date) || (active(s) ? suggest(3) : ''))}"></label><label class="field">${t('Responsável')}<input id="no-who" maxlength="120" ${req} value="${esc(keep('#no-who', l.owner) || 'Marcos')}"></label></div>` : ''}
      ${deal && s !== 'won' ? `<label class="field">${t('Valor estimado em dólar')}<input id="ev" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(keep('#ev', l.estimated_value))}"></label>` : ''}
      ${s === 'won' ? `<label class="field">${t('Valor final em dólar')}<input id="fv" type="number" inputmode="decimal" min="1" step="0.01" required value="${esc(keep('#fv', l.final_value ?? l.estimated_value))}"></label><div class="checks"><label><input type="checkbox" id="pc" required ${l.payment_confirmed ? 'checked' : ''}> ${t('Pagamento confirmado')}</label></div>` : ''}
      ${s === 'lost' ? `<label class="field">${t('Motivo da perda')}<textarea id="lr" rows="2" maxlength="500" required>${esc(keep('#lr', l.loss_reason))}</textarea></label>` : ''}
      ${s === 'do_not_contact' && !shut() ? `<p class="hint">${t('O lead fica guardado para não voltar em outra busca, e os botões de contato somem.')}</p>` : ''}`;
  }
  function wire() {
    need(); $('#st', el).onchange = need;
    const save = (btn) => busy(btn, t('Salvando…'), async () => {
      const s = v('#st'), x = { stage: s };
      if ($('#na', el)) Object.assign(x, { next_action: v('#na'), next_action_date: v('#nd'), owner: v('#no-who') });
      if ($('#ev', el)) x.estimated_value = v('#ev') && Number(v('#ev'));
      if ($('#fv', el)) Object.assign(x, { final_value: Number(v('#fv')), payment_confirmed: $('#pc', el).checked });
      if ($('#lr', el)) x.loss_reason = v('#lr');
      try { await app.be.saveLead(id, x); } catch (e) { $('#no', el).textContent = e.message; return; }
      await load(); toast(t('Salvo'));
    });
    $('#step', el).onsubmit = (e) => {
      e.preventDefault(); $('#no', el).textContent = '';
      const btn = $('#step .btn', el);
      if (!shut() || v('#st') === 'do_not_contact') { save(btn); return; }
      const d = dialog(`<h2>${t('Voltar a contatar?')}</h2><p>${t('Esta empresa pediu para não ser contatada. Só mude se ela voltou a falar com você.')}</p><div class="acts"><button class="btn" id="yes">${t('Mudar a etapa')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
      $('#yes', d).onclick = () => { d.close(); save(btn); };
    };
    $$('[data-f]', el).forEach((x) => { x.oninput = () => {
      const k = x.dataset.f, now = x.value.trim();
      if (k === 'website') { if (now && !/^https?:\/\/\S+\.\S+/i.test(now) && !/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(now)) return; l.website = now ? (/^https?:/i.test(now) ? now : `https://${now}`) : null; }
      else if (k === 'email' && now && !x.checkValidity()) return;
      else l[k] = now || null;
      auto.touch();
    }; });
    const p = $('#prep', el);
    if (p) p.onclick = () => busy(p, t('Lendo o site e escrevendo…'), async () => { await auto.flush(); const r = await app.be.call('lead_prepare', { id, lang: $('#pl', el).value, ui }); await load(); warnAvoid(r.avoid); });
    $$('[data-copy]', el).forEach((b) => { b.onclick = () => clip(b.dataset.copy === 'email' && l.prep.subject ? `${l.prep.subject}\n\n${l.prep.email}` : l.prep[b.dataset.copy], t('Copiado.')); });
    // Depois de ligar ou abrir a mensagem, o registro já fica no tipo certo, pronto para a pessoa contar o que houve.
    $$('[data-did]', el).forEach((a) => a.addEventListener('click', () => { $('#lk', el).value = a.dataset.did; if (['researched', 'qualified'].includes(l.stage)) { $('#st', el).value = 'contacted'; need(); } toast(t('Depois do contato, registre o que houve e salve o próximo passo.')); }));
    const log = $('#log', el);
    log.onsubmit = (e) => { e.preventDefault(); busy($('.btn', log), t('Salvando…'), async () => { await app.be.addLeadEvent({ lead_id: id, kind: v('#lk'), body: v('#lb') }); events = await app.be.leadEvents(id); redraw(); }); };
    $$('[data-drop]', el).forEach((b) => { b.onclick = () => busy(b, null, async () => { await app.be.dropLeadEvent(b.dataset.drop); events = await app.be.leadEvents(id); redraw(); }); });
    const del = $('#del', el);
    if (del) del.onclick = () => {
      const d = dialog(`<h2>${t('Apagar este lead?')}</h2><p>${t('O histórico vai junto, e a empresa pode voltar em outra busca. Se ela pediu para não ser contatada, use a etapa Do Not Contact.')}</p><div class="acts"><button class="btn" id="yes">${t('Apagar')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
      $('#yes', d).onclick = (e) => busy(e.currentTarget, null, async () => { await auto.flush().catch(() => {}); await app.be.deleteLead(id); l = null; auto.reset(); d.close(); go('#/leads'); });
    };
  }
  // Registrar no histórico não pode apagar a etapa e o próximo passo que ainda não foram salvos.
  function redraw() {
    if (!el.isConnected) return;
    const old = {}; ['#st', '#na', '#nd', '#no-who', '#ev', '#fv', '#lr'].forEach((q) => { const x = $(q, el); if (x) old[q] = x.value; });
    const y = scrollY; view();
    $('#st', el).value = old['#st']; need();
    Object.entries(old).forEach(([q, x]) => { const f = $(q, el); if (f) f.value = x; });
    scrollTo(0, y);
  }
  view();
  return auto.stop;
}
