// Miami Versum · back-office · desdobrar: um carrossel vira Reel, Stories, post curto e outra legenda
import { app } from './state.js';
import { $, $$, esc, toast, busy, dialog, warnAvoid } from './util.js';
import { t, lang as ui } from './i18n.js';

const MAX_SHORT = 280;
const PARTS = [
  ['reel', 'Roteiro de Reel', 'De 30 a 45 segundos, com gancho, corpo e chamada.', 12],
  ['stories', 'Sequência de Stories', 'De 4 a 5 telas, com chamada para o vídeo ou para o direct.', 12],
  ['short', 'Post curto', 'Só texto, para o X.', 5],
  ['caption', 'Outra legenda', 'Pensada para a pessoa salvar e compartilhar.', 9],
];
// Só dá para desdobrar o que tem texto nos slides. Post importado do Instagram não tem.
export const canUnfold = (p) => p.slides.length > 1 && p.slides.some((s) => s.headline);

export async function unfold(el, id) {
  const p = app.posts.find((x) => x.id === id);
  if (!p || !canUnfold(p)) { el.innerHTML = `<div class="empty"><h2>${t('Este post não dá para desdobrar')}</h2><p>${t('Precisa ser um carrossel com texto nos slides.')}</p><a class="btn" href="#/calendario">${t('Ver calendário')}</a></div>`; return undefined; }
  let data = await app.be.spinoff(id), saved = JSON.stringify(data), timer, saving = Promise.resolve();
  const dirty = () => data && JSON.stringify(data) !== saved;
  const state = (s) => { const x = $('#saved', el); if (x) x.textContent = s; };
  // Um salvamento de cada vez, sempre com o texto mais novo.
  const save = () => {
    clearTimeout(timer);
    saving = saving.catch(() => {}).then(async () => {
      if (!dirty()) return;
      const now = JSON.stringify(data);
      try { await app.be.saveSpinoff(id, JSON.parse(now)); saved = now; state(t('Salvo')); } catch (e) { state(t('Não salvou')); throw e; }
    });
    return saving;
  };
  const create = (btn) => busy(btn, t('Escrevendo, leva até um minuto…'), async () => {
    const r = await app.be.call('unfold', { id, ui });
    data = r.data; saved = JSON.stringify(data);
    if (el.isConnected) view();
    warnAvoid(r.avoid);
  });
  const back = p.status === 'published' || p.status === 'publishing' ? '#/publicados' : `#/post/${id}`;
  function view() {
    el.innerHTML = `<header class="head"><div><h1>${t('Desdobrar semana')}</h1><p>${esc(p.title || p.slides[0].headline)} <span id="saved" role="status"></span></p></div>
        <div class="acts"><a class="btn ghost" href="${back}">${t('Voltar')}</a>${data ? `<button class="btn ghost" id="redo">${t('Refazer')}</button>` : ''}</div></header>
      ${data ? `<div class="write unfold">${PARTS.map(([k, l, h, rows]) => `<section><div class="part"><label for="u-${k}">${t(l)}</label><button type="button" class="link" data-copy="${k}" aria-label="${t('Copiar')}: ${t(l)}">${t('Copiar')}</button></div>
          <p class="hint" id="uh-${k}">${t(h)}</p><textarea id="u-${k}" rows="${rows}" maxlength="5000" aria-describedby="uh-${k}">${esc(data[k])}</textarea>${k === 'short' ? '<p class="limits" id="short-n" role="status"></p>' : ''}</section>`).join('')}</div>`
    : `<div class="empty"><h2>${t('Um carrossel, quatro conteúdos')}</h2><p>${t('O Claude lê este carrossel e escreve um roteiro de Reel, uma sequência de Stories, um post curto e outra legenda. Nada é publicado: você edita e copia.')}</p>
        ${app.settings.anthropic ? `<button class="btn" id="make">${t('Desdobrar com o Claude')}</button>` : `<p>${t('O Claude ainda não está conectado.')}</p>`}</div>`}`;
    const make = $('#make', el); if (make) make.onclick = () => create(make);
    if (!data) return;
    // Letras contadas como a pessoa vê; o X conta emoji e link de outro jeito, por isso é um aviso e não uma trava.
    const count = () => { const n = [...data.short].length, box = $('#short-n', el); box.classList.toggle('over', n > MAX_SHORT); box.textContent = t('{0} de {1} letras', n, MAX_SHORT); };
    count();
    $$('textarea', el).forEach((x) => { x.oninput = () => { data[x.id.slice(2)] = x.value; count(); state(t('Salvando…')); clearTimeout(timer); timer = setTimeout(() => save().catch((e) => toast(e.message)), 900); }; });
    $$('[data-copy]', el).forEach((b) => { b.onclick = async () => { try { await navigator.clipboard.writeText(data[b.dataset.copy]); toast(t('Copiado.')); } catch { toast(t('Não consegui copiar. Selecione o texto.')); } }; });
    $('#redo', el).onclick = () => {
      const d = dialog(`<h2>${t('Refazer tudo?')}</h2><p>${t('O Claude escreve os quatro de novo, e o que você editou aqui se perde.')}</p><div class="acts"><button class="btn" id="yes">${t('Refazer')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
      $('#yes', d).onclick = async () => { d.close(); await save().catch(() => {}); create($('#redo', el)); };
    };
  }
  const warn = (e) => { if (dirty()) { save().catch(() => {}); e.preventDefault(); e.returnValue = ''; } };
  window.addEventListener('beforeunload', warn);
  view();
  return async () => { window.removeEventListener('beforeunload', warn); await save(); };
}
