// Miami Versum · back-office · utilidades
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
const f = (o) => new Intl.DateTimeFormat('pt-BR', o);
export const fmtTime = (d) => f({ hour: '2-digit', minute: '2-digit' }).format(new Date(d));
export const fmtDate = (d) => f({ day: 'numeric', month: 'short' }).format(new Date(d)).replace('.', '');
export const fmtWeekday = (d) => f({ weekday: 'short' }).format(new Date(d)).replace('.', '');
export const fmtFull = (d) => f({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d));
export const fmtNum = (n) => (n == null ? 'sem dado' : n >= 10000 ? new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(n) : new Intl.NumberFormat('pt-BR').format(n));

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
  catch (e) { console.warn(e); toast(e.message || 'Algo deu errado. Tente de novo.'); return undefined; }
  finally { if (btn.isConnected) { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = old; } }
}
export function dialog(html) {
  const d = document.createElement('dialog');
  d.innerHTML = html; document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.showModal();
  return d;
}
export const NET = { instagram: 'Instagram', facebook: 'Facebook' };
export const STATUS = { draft: 'Rascunho', scheduled: 'Agendado', publishing: 'Publicando', published: 'Postado', failed: 'Não saiu' };
export const LANGS = { en: 'Inglês', pt: 'Português', es: 'Espanhol' };
