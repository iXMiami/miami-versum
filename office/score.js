// Miami Versum · back-office · Placar Editorial: os posts que mais renderam e a semana que nasce deles
import { app } from './state.js';
import { $, $$, esc, toast, busy, warnAvoid, dayKey, fromDay, addDays, monday, fmtDate, fmtWeekday, fmtNum } from './util.js';
import { t, lang as ui } from './i18n.js';
import { add, carousel, langSelect, name, when } from './content.js';

// Salvar e compartilhar dizem mais do que curtir. Curtida só desempata.
const WEIGHT = { saves: 5, shares: 5, clicks: 4, comments: 3, likes: 1 };
const LABEL = { saves: ['salvo', 'salvos'], shares: ['compartilhamento', 'compartilhamentos'], clicks: ['clique', 'cliques'], comments: ['comentário', 'comentários'], likes: ['curtida', 'curtidas'] };
const NEED = 3, DAYS = 90, KEY = 'mv-office-week';

// Um post só concorre se alguém fez mais do que curtir. Com menos de três assim, não há placar.
export function rank(posts, metrics, now = Date.now()) {
  const live = posts.filter((p) => p.status === 'published' && now - new Date(p.published_at) < DAYS * 864e5)
    .map((p) => ({ p, m: metrics.filter((x) => x.post_id === p.id) })).filter((x) => x.m.length)
    .map(({ p, m }) => { const n = Object.fromEntries(Object.keys(WEIGHT).map((k) => [k, add(m, (x) => x[k])])); return { p, n, reach: add(m, (x) => x.reach) || 0, score: Object.entries(WEIGHT).reduce((a, [k, w]) => a + (n[k] || 0) * w, 0) }; });
  const able = live.filter(({ n }) => n.saves || n.shares || n.clicks || n.comments).sort((a, b) => b.score - a.score || b.reach - a.reach);
  return { top: able.length >= NEED ? able.slice(0, 3) : [], able: able.length, live: live.length };
}
const numbers = (n) => Object.entries(LABEL).filter(([k]) => n[k]).map(([k, [one, many]]) => `${fmtNum(n[k])} ${t(n[k] === 1 ? one : many)}`).join(', ');
const waiting = (r) => (r.live ? t('Ainda é cedo para um placar: {0} de {1} posts com salvamento, compartilhamento, clique ou comentário nos últimos 90 dias.', r.able, NEED) : t('Ainda não há números de posts publicados.'));

// Resumo curto para a tela Hoje.
export function brief(metrics) {
  const r = rank(app.posts, metrics);
  return `<section><h2>${t('Placar editorial')}</h2>${r.top.length ? r.top.map((x, i) => `<a class="row" href="#/numeros"><b>${i + 1}. ${esc(name(x.p))}</b><span>${numbers(x.n)}</span></a>`).join('') : `<p class="none">${waiting(r)}</p>`}</section>`;
}

// ------------------------------------------------------------------ próxima semana
// O plano fica guardado neste navegador: sair da tela não perde o que o Claude escreveu.
const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x?.items?.some((i) => i.day >= dayKey(new Date())) ? x : null; } catch { return null; } };
const store = (x) => { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch { /* vale só nesta visita */ } };
const freeDays = () => { const start = addDays(monday(new Date()), 7); return [...Array(7)].map((_, i) => dayKey(addDays(start, i))).filter((d) => !app.posts.some((p) => when(p) === d)).slice(0, 5); };

export function board(el, metrics) {
  const r = rank(app.posts, metrics);
  let plan = load(), making = false;
  const make = async (b) => {
    if (making) { toast(t('Espere o rascunho que está sendo escrito.')); return; }
    making = true;
    const x = plan.items[+b.dataset.make];
    await busy(b, t('Escrevendo, leva até um minuto…'), async () => {
      const text = `${x.hook}\n\n${x.angle}`;
      const { draft, avoid } = await app.be.call('write', { brief: text, lang: plan.lang, count: x.format === 'single' ? 1 : 6, ui });
      // Sempre rascunho: agendar e publicar continuam sendo só na tela do post.
      const p = await app.be.createPost({ brief: text, lang: plan.lang, planned_on: x.day, ...carousel(draft) });
      app.posts.unshift(p); x.post_id = p.id; store(plan);
      toast(t('Rascunho no Calendário, em {0}.', fmtDate(fromDay(x.day)))); warnAvoid(avoid);
    });
    making = false;
    if (el.isConnected) view();
  };
  function view() {
    el.innerHTML = `<h2>${t('Placar editorial')}</h2>
      ${r.top.length ? `<p class="hint">${t('Últimos 90 dias. Salvamentos e compartilhamentos pesam mais, depois cliques e comentários. Curtida pesa pouco.')}</p>
      <ol class="podium">${r.top.map((x) => `<li><b>${esc(name(x.p))}</b><span>${numbers(x.n)}</span><small>${fmtDate(x.p.published_at)}, ${t('{0} de alcance', fmtNum(x.reach))}</small></li>`).join('')}</ol>
      ${app.settings.anthropic ? `<div class="acts plan"><label class="field">${t('Idioma dos posts')}${langSelect('wl', plan?.lang || 'en')}</label><button class="btn" id="week">${t('Planejar próxima semana com base nos vencedores')}</button></div>` : `<p>${t('O Claude ainda não está conectado.')}</p>`}`
    : `<p class="none">${waiting(r)}</p><p class="hint">${t('O placar e o plano da semana aparecem aqui quando houver três.')}</p>`}
      ${plan ? `<h3>${t('Sugestão para a semana')}</h3><div class="radar">${plan.items.map((x, i) => { const p = x.post_id && app.posts.find((y) => y.id === x.post_id); return `<section>
        <p class="meta"><span class="chip">${x.format === 'single' ? t('Imagem única') : t('Carrossel')}</span> ${fmtWeekday(fromDay(x.day))}, ${fmtDate(fromDay(x.day))}</p>
        <h2>${esc(x.hook)}</h2><p>${esc(x.angle)}</p><p class="meta">${esc(x.why)}</p>
        <div class="acts">${p ? `<a class="btn ghost" href="${p.status === 'published' ? '#/publicados' : `#/post/${p.id}`}">${p.status === 'draft' ? t('Abrir rascunho') : t('Ver post')}</a>` : `<button class="btn" data-make="${i}">${t('Criar rascunho')}</button>`}</div></section>`; }).join('')}</div>` : ''}`;
    const week = $('#week', el);
    if (week) week.onclick = () => busy(week, t('Pensando, leva até um minuto…'), async () => {
      const days = freeDays();
      if (!days.length) throw new Error(t('A próxima semana já tem post todos os dias.'));
      const lang = $('#wl', el).value;
      const { items } = await app.be.call('plan_winners', { days, ids: r.top.map((x) => x.p.id), lang, ui });
      plan = { lang, items }; store(plan);
      if (el.isConnected) view();
    });
    $$('[data-make]', el).forEach((b) => { b.onclick = () => make(b); });
  }
  view();
}
