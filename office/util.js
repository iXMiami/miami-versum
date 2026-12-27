// Miami Versum · back-office · utilidades
import { t, locale } from './i18n.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = (u) => (/^https:\/\//i.test(String(u || '')) ? u : null);
export const pad = (n) => String(n).padStart(2, '0');

// Datas: "dia" é sempre AAAA-MM-DD no fuso de quem está usando.
export const dayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
export const fromDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const monday = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return addDays(x, -((x.getDay() + 6) % 7)); };
const f = (o) => new Intl.DateTimeFormat(locale, o);
export const fmtTime = (d) => f({ hour: '2-digit', minute: '2-digit' }).format(new Date(d));
export const fmtDate = (d) => f({ day: 'numeric', month: 'short' }).format(new Date(d)).replace('.', '');
export const fmtWeekday = (d) => f({ weekday: 'short' }).format(new Date(d)).replace('.', '');
export const fmtFull = (d) => f({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d));
export const listOf = (list) => new Intl.ListFormat(locale).format(list);
export const fmtNum = (n) => (n == null ? t('sem dado') : n >= 10000 ? new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n) : new Intl.NumberFormat(locale).format(n));

let timer;
export function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(timer); timer = setTimeout(() => { el.hidden = true; }, 5000);
}
// Trava o botão enquanto a ação roda e mostra o erro em texto simples.
export async function busy(btn, label, fn) {
  const old = btn.innerHTML;
  btn.disabled = true; btn.setAttribute('aria-busy', 'true'); if (label) btn.textContent = label;
  try { return await fn(); }
  catch (e) { console.warn(e); toast(e.message || t('Algo deu errado. Tente de novo.')); return undefined; }
  finally { if (btn.isConnected) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = old; } }
}
// O servidor confere a lista "evitar" do Brand Vault e devolve o que escapou.
export const warnAvoid = (list) => { if (list?.length) toast(t('Revise o texto: usa {0}, que está na sua lista do que evitar.', list.map((x) => `“${x}”`).join(', '))); };
export function dialog(html) {
  const d = document.createElement('dialog');
  d.innerHTML = html; document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.showModal();
  return d;
}
// Salva sozinho enquanto a pessoa escreve: um salvamento por vez, sempre com o texto mais novo.
// read() devolve o que salvar, ou null quando não há o que salvar.
export function autosave(read, put, state) {
  const shot = () => JSON.stringify(read());
  let saved = shot(), timer, last = Promise.resolve();
  const dirty = () => read() !== null && shot() !== saved;
  const flush = () => {
    clearTimeout(timer);
    last = last.catch(() => {}).then(async () => {
      if (!dirty()) return;
      const now = shot();
      try { await put(JSON.parse(now)); saved = now; state(t('Salvo')); } catch (e) { state(t('Não salvou')); throw e; }
    });
    return last;
  };
  // Fechar a aba ou trocar de app: salva o que falta. No celular só pagehide e visibilitychange são garantidos.
  const warn = (e) => { if (!dirty()) return; flush().catch(() => {}); if (e.type === 'beforeunload') { e.preventDefault(); e.returnValue = ''; } };
  const hide = (e) => { if (document.visibilityState === 'hidden') warn(e); };
  window.addEventListener('beforeunload', warn); window.addEventListener('pagehide', warn); document.addEventListener('visibilitychange', hide);
  return {
    dirty, flush,
    reset: () => { clearTimeout(timer); saved = shot(); },
    touch: () => { state(t('Salvando…')); clearTimeout(timer); timer = setTimeout(() => flush().catch((e) => toast(e.message)), 900); },
    stop: async () => { window.removeEventListener('beforeunload', warn); window.removeEventListener('pagehide', warn); document.removeEventListener('visibilitychange', hide); await flush(); },
  };
}
export const PROPOSAL = { draft: t('Rascunho'), sent: t('Enviada'), viewed: t('Visualizada'), paid: t('Paga') };
export const NET = { instagram: 'Instagram', facebook: 'Facebook', threads: 'Threads', x: 'X', tiktok: 'TikTok', youtube: 'YouTube' };
export const STATUS = { draft: t('Rascunho'), scheduled: t('Agendado'), publishing: t('Publicando'), published: t('Postado'), failed: t('Não saiu') };
export const LANGS = { en: t('Inglês'), pt: t('Português'), es: t('Espanhol') };
