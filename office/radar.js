// Miami Versum · back-office · Radar da Lia: o que as pessoas perguntam e contestam, pronto para virar carrossel
import { app } from './state.js';
import { $, $$, esc, toast, busy, dialog, warnAvoid, autosave, dayKey, fromDay, addDays, fmtDate, fmtTime, LANGS } from './util.js';
import { t, lang as ui } from './i18n.js';
import { carousel, when } from './content.js';

const KIND = { doubt: t('Dúvida'), objection: t('Objeção'), friction: t('Atrito') };
const LANG_KEY = 'mv-office-radar-lang';
// O rascunho cai no próximo dia sem post. É só o lugar no calendário: nada fica agendado.
const freeDay = () => { let d = addDays(new Date(), 1); while (app.posts.some((p) => when(p) === dayKey(d))) d = addDays(d, 1); return dayKey(d); };

export async function radar(el) {
  let rows = await app.be.radar(), making = false;
  const shot = (r) => JSON.stringify(r.data);
  let saved = new Map(rows.map((r) => [r.id, shot(r)]));
  // Salva só as pautas que mudaram.
  const put = async () => { for (const r of rows) { const now = shot(r); if (saved.get(r.id) !== now) { await app.be.saveRadar(r.id, { data: JSON.parse(now) }); saved.set(r.id, now); } } };
  const auto = autosave(() => rows.map((r) => r.data), put, (x) => { const s = $('#saved', el); if (s) s.textContent = x; });
  const post = (r) => r.post_id && app.posts.find((p) => p.id === r.post_id);
  const readAll = (btn) => busy(btn, t('Lendo as conversas, leva até dois minutos…'), async () => {
    await app.be.call('radar');
    [rows, app.settings] = await Promise.all([app.be.radar(), app.be.settings()]);
    saved = new Map(rows.map((r) => [r.id, shot(r)])); auto.reset();
    if (el.isConnected) view();
  });
  const make = async (r, btn) => {
    if (making) { toast(t('Espere o rascunho que está sendo escrito.')); return; }
    making = true;
    const lang = $('#lang', el).value;
    await busy(btn, t('Escrevendo, leva até um minuto…'), async () => {
      const brief = r.data[ui].angle.trim();
      if (!brief) throw new Error(t('Escreva a pauta antes.'));
      await auto.flush();
      const { draft, avoid } = await app.be.call('write', { brief, lang, count: 6, ui });
      // Sempre rascunho, igual a Criar post: agendar e publicar continuam sendo só na tela do post.
      const p = await app.be.createPost({ brief, lang, planned_on: freeDay(), ...carousel(draft) });
      app.posts.unshift(p); r.post_id = p.id;
      await app.be.saveRadar(r.id, { post_id: p.id });
      toast(t('Rascunho no Calendário, em {0}.', fmtDate(fromDay(p.planned_on)))); warnAvoid(avoid);
    });
    making = false;
    if (el.isConnected) view();
  };

  function view() {
    const { elevenlabs, anthropic, radar: last } = app.settings, ready = elevenlabs && anthropic;
    const lang = localStorage.getItem(LANG_KEY) || 'en';
    const seen = last ? `${last.read === 1 ? t('1 conversa lida') : t('{0} conversas lidas', last.read)}${last.empty ? `, ${last.empty === 1 ? t('1 visita sem fala ignorada') : t('{0} visitas sem fala ignoradas', last.empty)}` : ''}. ${fmtDate(last.at)}, ${fmtTime(last.at)}.` : t('O que as pessoas perguntam e contestam nas conversas com a Lia.');
    el.innerHTML = `<header class="head"><div><h1>${t('Radar da Lia')}</h1><p>${seen} <span id="saved" role="status"></span></p></div>${rows.length && ready ? `<button class="btn ghost" id="again">${t('Ler conversas de novo')}</button>` : ''}</header>
      ${rows.length ? `<label class="field narrow">${t('Idioma do post')}<select id="lang">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}"${k === lang ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <div class="radar">${rows.map((r, i) => { const d = r.data[ui]; const p = post(r); return `<section>
        <p class="meta"><span class="chip">${KIND[r.kind]}</span> ${r.hits === 1 ? t('1 conversa') : t('{0} conversas', r.hits)}, ${t('a última em {0}', fmtDate(r.last_at))}</p>
        <h2>${esc(d.title)}</h2><p>${esc(d.summary)}</p>
        <label class="field" for="a-${i}">${t('Pauta do carrossel')}</label><textarea id="a-${i}" rows="4" maxlength="1500">${esc(d.angle)}</textarea>
        <div class="acts">${p ? `<a class="btn ghost" href="${p.status === 'published' || p.status === 'publishing' ? '#/publicados' : `#/post/${p.id}`}">${p.status === 'draft' ? t('Abrir rascunho') : t('Ver post')}</a>` : anthropic ? `<button class="btn" data-make="${i}" aria-describedby="a-${i}">${t('Gerar rascunho de carrossel')}</button>` : ''}</div></section>`; }).join('')}</div>`
    : `<div class="empty"><h2>${last && ready ? t('Nenhuma dúvida real ainda') : t('Das conversas para o conteúdo')}</h2><p>${last && ready ? t('As conversas lidas eram testes, recados ou ligações sem resposta. Leia de novo quando houver mais.') : t('O Claude lê as conversas dos últimos 90 dias, junta as dúvidas e objeções por tema e sugere uma pauta para cada uma. Nomes, empresas e contatos ficam de fora.')}</p>
        ${ready ? `<button class="btn" id="read">${t('Ler conversas')}</button>` : `<p>${!elevenlabs ? t('A ElevenLabs ainda não está conectada.') : t('O Claude ainda não está conectado.')}</p><a class="btn" href="#/conexoes">${t('Abrir Conexões')}</a>`}</div>`}`;
    const read = $('#read', el); if (read) read.onclick = () => readAll(read);
    const again = $('#again', el);
    if (again) again.onclick = () => {
      const d = dialog(`<h2>${t('Ler conversas de novo?')}</h2><p>${t('Os temas desta tela são trocados pelos novos, e o que você editou aqui se perde. Os rascunhos já criados ficam no Calendário.')}</p><div class="acts"><button class="btn" id="yes">${t('Ler conversas')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
      $('#yes', d).onclick = async () => { d.close(); await auto.flush().catch(() => {}); readAll(again); };
    };
    const pick = $('#lang', el); if (pick) pick.onchange = () => { try { localStorage.setItem(LANG_KEY, pick.value); } catch { /* vale só nesta visita */ } };
    $$('.radar textarea', el).forEach((x, i) => { x.oninput = () => { rows[i].data[ui].angle = x.value; auto.touch(); }; });
    $$('[data-make]', el).forEach((b) => { b.onclick = () => make(rows[+b.dataset.make], b); });
  }
  view();
  return auto.stop;
}
