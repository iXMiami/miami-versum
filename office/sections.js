// Miami Versum · back-office · Desk, pagamento, briefs e conexões
import { app, go } from './state.js';
import { $, $$, esc, fmtDate, busy, toast, dialog } from './util.js';

// Desk e pagamento são as páginas que já existem, abertas aqui dentro com o mesmo login e sem o topo repetido.
function inside(el, src, title, css, ready) {
  el.innerHTML = `<iframe src="${src}" title="${title}" allow="clipboard-write; microphone"></iframe>`;
  const f = $('iframe', el);
  f.onload = () => {
    try { const s = f.contentDocument.createElement('style'); s.textContent = css; f.contentDocument.head.append(s); ready?.(f.contentDocument); } catch (e) { console.warn(e); }
  };
}
export const desk = (el) => inside(el, '/desk/', 'Desk dos clientes', '.top{display:none!important}:root{--top:0px!important}');
export const payment = (el) => inside(el, '/payment/', 'Criar link de pagamento', 
  'header,footer,.pay-h1,.pay-grid>div:first-child{display:none!important}#contact{min-height:100dvh!important;padding-top:32px!important}.pay-grid{display:block!important}.pbox{max-width:520px;margin:0 auto}',
  // Abre em português sem mudar o idioma que a pessoa usa no site.
  (doc) => { const old = localStorage.getItem('mv-lang'); doc.querySelector('.langs [data-lang=pt]')?.click(); if (old) localStorage.setItem('mv-lang', old); else localStorage.removeItem('mv-lang'); });

export async function briefs(el) {
  const list = await app.be.briefs();
  const show = (v) => (Array.isArray(v) ? v.map(show).join(', ') : v && typeof v === 'object' ? Object.values(v).map(show).join(', ') : String(v ?? ''));
  el.innerHTML = `<header class="head"><div><h1>Briefs</h1><p>Pedidos que chegaram pelo miamiversum.com/brief.</p></div><button class="btn ghost" id="cp">Copiar link do brief</button></header>
    ${list.length ? list.map((b) => `<details class="brief"><summary><b>${esc(b.company || b.name)}</b><span>${esc((b.scope || []).join(', '))}</span><time>${fmtDate(b.created_at)}</time></summary>
      <dl><div><dt>Contato</dt><dd>${esc(b.name)}, <a href="mailto:${esc(b.email)}">${esc(b.email)}</a></dd></div>
      ${Object.entries(b.data || {}).filter(([, v]) => show(v)).map(([k, v]) => `<div><dt>${esc(k.replace(/_/g, ' '))}</dt><dd>${esc(show(v))}</dd></div>`).join('')}</dl><a class="btn ghost" href="#/desk">Responder no Desk</a></details>`).join('')
    : '<div class="empty"><h2>Nenhum brief ainda</h2><p>Mande o link do brief para o cliente. A resposta aparece aqui e no Desk.</p></div>'}`;
  $('#cp', el).onclick = async () => { try { await navigator.clipboard.writeText('https://miamiversum.com/brief/'); toast('Link copiado.'); } catch { toast('O link é miamiversum.com/brief'); } };
}

export async function connections(el) {
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const [staff, usage] = await Promise.all([app.be.staff(), app.be.usage(month.toISOString())]);
  const { meta, anthropic } = app.settings;
  const spent = usage.reduce((a, u) => a + Number(u.cost_usd), 0);
  const again = () => go('#/conexoes');
  el.innerHTML = `<header class="head"><div><h1>Conexões</h1><p>As chaves ficam guardadas no cofre do banco. Depois de salvas, ninguém consegue ler por aqui.</p></div></header>
    <section class="conn"><h2>Claude</h2>
      ${anthropic ? `<p class="on">Conectado. Chave com final ${esc(anthropic.hint)}</p><p>Este mês: <b>US$ ${spent.toFixed(2).replace('.', ',')}</b> em ${usage.length} ${usage.length === 1 ? 'pedido' : 'pedidos'}.</p><button class="link danger" data-off="anthropic">Desconectar</button>`
    : `<ol><li>Entre em <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a> e coloque crédito em Billing.</li><li>Em API keys, crie uma chave chamada “Miami Versum back-office”.</li><li>Cole a chave aqui.</li></ol>
      <form id="fa"><label class="field">Chave da Anthropic<input type="password" autocomplete="off" placeholder="sk-ant-…" required></label><button class="btn">Conectar</button></form>`}</section>
    <section class="conn"><h2>Instagram e Facebook</h2>
      ${meta ? `<p class="on">Conectado. Página ${esc(meta.page_name)}${meta.ig_username ? ` e Instagram @${esc(meta.ig_username)}` : ''}</p>
        ${meta.ig_id ? '' : '<p class="warn">Esta Página não tem um Instagram profissional ligado a ela. Ligue no Meta Business Suite e conecte de novo.</p>'}
        ${meta.missing?.length ? `<p class="warn">Faltam permissões no token: ${esc(meta.missing.join(', '))}. Gere outro token com elas marcadas.</p>` : ''}
        ${meta.missing == null ? '<p class="warn">A Meta não deixou conferir a validade deste token. Faça um post de teste para ter certeza.</p>' : ''}
        ${meta.expires_at ? `<p class="warn">Este token vence em ${fmtDate(meta.expires_at * 1000)}. Gere um que não vence para não parar.</p>` : ''}
        <button class="link danger" data-off="meta">Desconectar</button>`
    : `<ol><li>Deixe o @miamiversum como conta profissional e ligada à Página do Facebook da Miami Versum.</li><li>Em <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a>, crie um app do tipo Empresa e publique o app.</li><li>No Gerenciador de Negócios, em Usuários do sistema, crie um usuário, dê acesso à Página, ao Instagram e ao app, e gere um token que não vence.</li><li>Cole o token aqui.</li></ol>
      <form id="fm"><label class="field">Token da Meta<input type="password" autocomplete="off" required></label><button class="btn">Conectar</button></form>`}</section>
    <section class="conn"><h2>Equipe</h2><p>Quem está aqui cria, agenda e publica posts. Desk, briefs e conexões continuam só com você.</p>
      ${staff.map((s) => `<div class="row"><b>${esc(s.name)}</b><span>${esc(s.email)}</span><button class="link danger" data-rm="${esc(s.email)}">Tirar acesso</button></div>`).join('')}
      <form id="fs" class="cols"><label class="field">Nome<input id="sn" required maxlength="80"></label><label class="field">Email<input id="se" type="email" required></label><button class="btn ghost">Dar acesso</button></form></section>`;

  const fa = $('#fa', el), fm = $('#fm', el);
  if (fa) fa.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fa), 'Conferindo…', async () => { await app.be.call('connect_anthropic', { key: $('input', fa).value.trim() }); toast('Claude conectado.'); again(); }); };
  if (fm) fm.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fm), 'Conferindo…', async () => {
    const token = $('input', fm).value.trim();
    const r = await app.be.call('connect_meta', { token });
    if (!r.choose) { toast('Redes conectadas.'); again(); return; }
    const d = dialog(`<h2>Qual é a Página da Miami Versum?</h2>${r.choose.map((c) => `<button class="row" data-p="${esc(c.page_id)}"><b>${esc(c.page_name)}</b><span>${c.ig_username ? `@${esc(c.ig_username)}` : 'Sem Instagram ligado'}</span></button>`).join('')}<button class="link" data-close>Cancelar</button>`);
    $$('[data-p]', d).forEach((b) => { b.onclick = () => busy(b, null, async () => { await app.be.call('connect_meta', { token, page_id: b.dataset.p }); d.close(); toast('Redes conectadas.'); again(); }); });
  }); };
  $$('[data-off]', el).forEach((b) => { b.onclick = () => {
    const isMeta = b.dataset.off === 'meta';
    const d = dialog(`<h2>Desconectar?</h2><p>${isMeta ? 'Os posts agendados param de sair até você conectar de novo.' : 'O Claude para de escrever até você conectar de novo.'}</p><div class="acts"><button class="btn" id="yes">Desconectar</button><button class="btn ghost" data-close>Cancelar</button></div>`);
    $('#yes', d).onclick = (e) => busy(e.currentTarget, null, async () => { await app.be.call('disconnect', { what: b.dataset.off }); d.close(); again(); });
  }; });
  $$('[data-rm]', el).forEach((b) => { b.onclick = () => busy(b, null, async () => { await app.be.removeStaff(b.dataset.rm); again(); }); });
  $('#fs', el).onsubmit = (e) => { e.preventDefault(); busy($('#fs .btn', el), null, async () => {
    await app.be.addStaff({ name: $('#sn', el).value.trim(), email: $('#se', el).value.trim().toLowerCase(), active: true });
    toast('Acesso liberado. A pessoa entra com o email dela.'); again();
  }); };
}
