// Miami Versum · back-office · entrada, menu e rotas
import { createBackend } from './backend.js';
import { app, go, loadBrands, loadPhotos, setBrand } from './state.js';
import { $, $$, esc, toast, busy, fmtTime, NET } from './util.js';
import { t, setLang, langSwitch } from './i18n.js';
import { today, create, editor, calendar, published, numbers } from './content.js';
import { unfold } from './unfold.js';
import { proposal } from './proposal.js';
import { radar } from './radar.js';
import { audit } from './audit.js';
import { leads } from './leads.js';
import { conversas, badge } from './conversas.js';
import { desk, payment, briefs, connections, vault } from './sections.js';
import { photoVault } from './vault-photos.js';

const be = window.OFFICE_BACKEND || createBackend();
app.be = be; app.open = () => route();

const ICON = {
  today: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  cal: '<rect x="4" y="5" width="16" height="15"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  posted: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  chart: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  desk: '<path d="M4 5h16v11H9l-5 4z"/>',
  brief: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  pay: '<rect x="3" y="6" width="18" height="13"/><path d="M3 10h18"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0zM12 18v3"/>',
  vault: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  photos: '<rect x="4" y="6" width="16" height="13" rx="1"/><circle cx="9" cy="11" r="1.6"/><path d="M4 16l4.5-4 3.5 3 3-2.5L20 16"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>',
  audit: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.7-4.7M9 11h4M11 9v4"/>',
  leads: '<circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a4 4 0 010 7M18.5 14.5c2.3.8 3.5 2.7 3.5 5.5"/>',
  chat: '<path d="M20 11.5a8 8 0 01-11.8 7L4 20l1.5-4.2A8 8 0 1120 11.5z"/><path d="M9 10h6M9 13.5h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${ICON[n]}</svg>`;

const ROUTES = {
  hoje: { label: t('Hoje'), icon: 'today', view: today, group: '' },
  criar: { label: t('Criar post'), icon: 'plus', view: create, group: t('Conteúdo') },
  calendario: { label: t('Calendário'), icon: 'cal', view: calendar, group: t('Conteúdo') },
  radar: { label: t('Radar da Lia'), icon: 'radar', view: radar, group: t('Conteúdo'), owner: true },
  publicados: { label: t('Postados'), icon: 'posted', view: published, group: t('Conteúdo') },
  numeros: { label: t('Números'), icon: 'chart', view: numbers, group: t('Conteúdo') },
  leads: { label: 'Leads', icon: 'leads', view: leads, group: t('Clientes'), owner: true },
  conversas: { label: t('Conversas'), icon: 'chat', view: conversas, group: t('Clientes'), owner: true },
  desk: { label: 'Desk', icon: 'desk', view: desk, group: t('Clientes'), owner: true, full: true },
  auditoria: { label: t('Auditoria'), icon: 'audit', view: audit, group: t('Clientes'), owner: true },
  briefs: { label: 'Briefs', icon: 'brief', view: briefs, group: t('Clientes'), owner: true },
  pagamento: { label: t('Pagamento'), icon: 'pay', view: payment, group: t('Clientes'), owner: true, full: true },
  marca: { label: 'Brand Vault', icon: 'vault', view: vault, group: t('Ajustes'), owner: true },
  fotos: { label: t('Banco de Fotos'), icon: 'photos', view: photoVault, group: t('Ajustes'), owner: true },
  conexoes: { label: t('Conexões'), icon: 'plug', view: connections, group: t('Ajustes'), owner: true },
  post: { view: editor, parent: 'calendario' },
  proposta: { view: proposal, parent: 'briefs', owner: true },
  desdobrar: { view: unfold, parent: 'calendario' },
};
const LOGO = '<span class="logo"><small>Miami</small>versum</span>';
const root = $('#root');

// ------------------------------------------------------------------ login
function gate(html) { root.innerHTML = `<main class="gate"><div class="gate-card"><div class="gate-top">${LOGO}${langSwitch()}</div>${html}</div></main>`; }
function login(email = '') {
  gate(`<h1>Back-office</h1><p>${t('Acesso restrito. Só entra quem tem o email liberado, com um código enviado para esse email.')}</p>
    <form><label class="field">Email<input id="em" type="email" autocomplete="email" autocapitalize="off" required value="${esc(email)}" aria-describedby="no"></label><p class="no" id="no" role="alert"></p>
    <button class="btn wide">${t('Enviar código')}</button></form>`);
  $('#em').focus();
  $('form').onsubmit = (e) => {
    e.preventDefault();
    const v = $('#em').value.trim().toLowerCase();
    $('#no').textContent = '';
    busy($('form .btn'), t('Enviando…'), async () => {
      await be.sendCode(v);
      code(v);
    });
  };
}
function code(email) {
  let sent = new Date(), tick;
  gate(`<h1>${t('Digite o código')}</h1><p id="sent" role="status"></p>
    <form><label class="field">${t('Código')}<input id="cd" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required aria-describedby="no"></label><p class="no" id="no" role="alert"></p>
    <button class="btn wide">${t('Entrar')}</button></form>
    <button class="btn ghost wide" id="resend"></button><button class="link" id="other">${t('Usar outro email')}</button>`);
  const cd = $('#cd'), no = $('#no'), again = $('#resend');
  // O servidor só aceita um pedido por minuto: o botão conta o tempo que falta.
  const wait = () => {
    clearInterval(tick);
    $('#sent').textContent = t('Se {0} tiver acesso, o código chega em instantes. Pedido às {1}. Só o email mais novo vale.', email, fmtTime(sent));
    const show = () => {
      const left = Math.ceil((sent.getTime() + 60e3 - Date.now()) / 1000);
      if (!again.isConnected || left <= 0) clearInterval(tick);
      again.disabled = left > 0;
      again.textContent = left > 0 ? t('Pedir outro código em {0} s', left) : t('Pedir outro código');
    };
    tick = setInterval(show, 1000); show();
  };
  wait(); cd.focus();
  $('#other').onclick = () => { clearInterval(tick); login(email); };
  again.onclick = async () => {
    no.textContent = ''; again.disabled = true; again.textContent = t('Enviando…');
    try { await be.sendCode(email); sent = new Date(); cd.value = ''; cd.focus(); wait(); }
    catch (e) { no.textContent = e.message; again.disabled = false; again.textContent = t('Pedir outro código'); }
  };
  $('form').onsubmit = (e) => {
    e.preventDefault(); no.textContent = '';
    busy($('form .btn'), t('Entrando…'), async () => {
      try { await be.verify(email, cd.value.replace(/\D/g, '')); } catch (x) { no.textContent = x.message; cd.select(); return; }
      clearInterval(tick); await start();
    });
  };
}

// ------------------------------------------------------------------ casca
function shell() {
  const items = Object.entries(ROUTES).filter(([, r]) => r.label && (!r.owner || app.role === 'owner'));
  const groups = [...new Set(items.map(([, r]) => r.group))];
  const link = ([k, r]) => `<a href="#/${k}" data-k="${k}">${icon(r.icon)}<span>${r.label}</span></a>`;
  const brandOptions = `<label class="field">${t('Marca')}<select id="brand-selector">${app.brands.map((b) => `<option value="${esc(b.slug)}"${b.slug === app.brand ? ' selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>${app.role === 'owner' ? `<button class="link" id="new-brand">${t('+ Nova marca')}</button>` : ''}`;
  root.innerHTML = `
    <a class="skip" href="#view">${t('Ir para o conteúdo')}</a>
    <nav class="side" id="side" aria-label="${t('Menu do back-office')}">
      <a href="#/hoje" class="home" aria-label="${t('Início')}">${LOGO}</a>
      ${brandOptions}
      ${groups.map((g) => `<div class="grp">${g ? `<p>${g}</p>` : ''}${items.filter(([, r]) => r.group === g).map(link).join('')}</div>`).join('')}
      <div class="foot"><span title="${esc(app.email)}">${esc(app.email)}</span><button class="link" id="out">${t('Sair')}</button></div>${langSwitch()}
    </nav>
    <main id="view" tabindex="-1"></main>
    <nav class="tabs" aria-label="${t('Atalhos')}">${['hoje', 'calendario', 'criar', 'publicados'].map((k) => link([k, ROUTES[k]])).join('')}<button id="more" aria-expanded="false">${icon('menu')}<span>Menu</span></button></nav>`;
  // Leva o foco para a tela sem mexer no endereço, que é a rota.
  $('.skip').onclick = (e) => { e.preventDefault(); $('#view').focus(); };
  $('#out').onclick = async () => { await be.signOut(); login(); };
  const more = (on) => { $('#side').classList.toggle('open', on); $('#more').setAttribute('aria-expanded', on); };
  $('#more').onclick = () => more(!$('#side').classList.contains('open'));
  $('#side').onclick = (e) => { if (e.target.closest('a')) more(false); };
  $('#brand-selector').onchange = async (e) => {
    try { await leave?.(); leave = null; setBrand(e.target.value); }
    catch (error) { e.target.value = app.brand; toast(error.message); }
  };
  const newBrandButton = $('#new-brand');
  if (newBrandButton) newBrandButton.onclick = () => {
    const name = prompt(t('Nova marca (nome):'))?.trim();
    if (!name) return;
    const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) return toast(t('Informe um nome válido.'));
    busy(newBrandButton, t('Salvando…'), async () => {
      await be.createBrand({ slug, name, handle: `@${slug}`, accent_color: '#ff3316' });
      await loadBrands();
      await leave?.(); leave = null;
      setBrand(slug);
    });
  };
  // Handle 'Publicar em rede pendente' buttons
  root.onclick = (e) => {
    const btn = e.target.closest('button[data-net][data-id]');
    if (!btn) return;
    const net = btn.dataset.net;
    const id = btn.dataset.id;
    if (!id) return;
    busy(btn, t('Publicando em rede pendente…'), async () => {
      const r = await app.be.call('publish_missing_network', { id, network: net });
      if (r.ok) { toast(t('Post publicado na rede {0}.', NET[net])); } else { toast(t('Erro: {0}', r.error || 'unknown')); }
      go('#/publicados');
    });
  };
}

let leave = null, turn = 0;
async function route() {
  if (!app.role) return;
  const mine = ++turn;
  if (leave) { const fn = leave; leave = null; try { await fn(); } catch (e) { toast(e.message); } }
  if (mine !== turn) return;
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  const [key, arg] = path.split('/');
  let r = ROUTES[key];
  if (!r || (r.owner && app.role !== 'owner')) r = ROUTES.hoje;
  const active = r.parent || Object.keys(ROUTES).find((k) => ROUTES[k] === r);
  $$('[data-k]').forEach((a) => (a.dataset.k === active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  // Cada tela recebe um elemento novo: resposta atrasada de uma tela antiga não aparece na atual.
  const old = $('#view');
  const el = document.createElement('main');
  el.id = 'view'; el.tabIndex = -1; el.className = r.full ? 'full' : '';
  el.innerHTML = `<p class="boot">${t('Carregando…')}</p>`;
  old.replaceWith(el); window.scrollTo(0, 0);
  try {
    if (!r.full) [app.posts, app.settings] = await Promise.all([be.posts(), be.settings(), loadPhotos()]);
    if (mine !== turn) return;
    leave = (await r.view(el, arg, new URLSearchParams(query))) || null;
  } catch (e) {
    console.warn(e);
    el.innerHTML = `<div class="empty"><h2>${t('Não consegui abrir esta tela')}</h2><p>${esc(e.message)}</p><button class="btn" id="again">${t('Tentar de novo')}</button></div>`;
    $('#again', el).onclick = route;
  }
}

async function start() {
  const session = await be.session();
  if (!session) return login();
  app.role = await be.role();
  app.email = session.user.email;
  if (!app.role) {
    gate(`<h1>${t('Sem acesso')}</h1><p>${t('{0} não tem acesso ao back-office.', esc(app.email))}</p><button class="btn wide" id="out">${t('Entrar com outro email')}</button>`);
    $('#out').onclick = async () => { await be.signOut(); login(); };
    return;
  }
  await loadBrands();
  shell();
  route();
  badge(); setInterval(badge, 60e3);
}
window.addEventListener('hashchange', route);
// Troca de idioma: salva o post aberto antes de recarregar.
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-setlang]');
  if (!b || b.getAttribute('aria-pressed') === 'true') return;
  try { await leave?.(); setLang(b.dataset.setlang); } catch (x) { toast(x.message); }
});
be.onSignOut(() => { app.role = null; login(); });
start().catch((e) => {
  gate(`<h1>${t('Sem conexão')}</h1><p>${esc(e.message)}</p><button class="btn wide" id="again">${t('Tentar de novo')}</button>`);
  $('#again').onclick = () => location.reload();
});
