// Miami Versum · back-office · Desk, pagamento, briefs e conexões
import { app, go } from './state.js';
import { t, lang, locale } from './i18n.js';
import { linked } from './nets.js';
import { fmtPhone } from './leads.js';
import { $, $$, esc, fmtDate, busy, toast, dialog, autosave, NET, PROPOSAL } from './util.js';

// Desk e pagamento são as páginas que já existem, abertas aqui dentro com o mesmo login e sem o topo repetido.
function inside(el, src, title, css, ready) {
  el.innerHTML = `<iframe src="${src}" title="${title}" allow="clipboard-write; microphone"></iframe>`;
  const f = $('iframe', el);
  f.onload = () => {
    try { const s = f.contentDocument.createElement('style'); s.textContent = css; f.contentDocument.head.append(s); ready?.(f.contentDocument); } catch (e) { console.warn(e); }
  };
}
export const desk = (el) => inside(el, `/desk/?lang=${lang}`, t('Desk dos clientes'), '.top{display:none!important}:root{--top:0px!important}');
export const payment = (el) => inside(el, '/payment/', t('Criar link de pagamento'), 
  'header,footer,.pay-h1,.pay-grid>div:first-child{display:none!important}#contact{min-height:100dvh!important;padding-top:32px!important}.pay-grid{display:block!important}.pbox{max-width:520px;margin:0 auto}',
  // Abre no idioma do back-office sem mudar o idioma que a pessoa usa no site.
  (doc) => { const old = localStorage.getItem('mv-lang'); doc.querySelector(`.langs [data-lang=${lang}]`)?.click(); if (old) localStorage.setItem('mv-lang', old); else localStorage.removeItem('mv-lang'); });

export async function briefs(el) {
  const [list, props] = await Promise.all([app.be.briefs(), app.be.proposals()]);
  const status = Object.fromEntries(props.map((p) => [p.brief_id, p.status]));
  const show = (v) => (Array.isArray(v) ? v.map(show).join(', ') : v && typeof v === 'object' ? Object.values(v).map(show).join(', ') : String(v ?? ''));
  el.innerHTML = `<header class="head"><div><h1>Briefs</h1><p>${t('Pedidos que chegaram pelo miamiversum.com/brief.')}</p></div><button class="btn ghost" id="cp">${t('Copiar link do brief')}</button></header>
    ${list.length ? list.map((b) => `<details class="brief"><summary><b>${esc(b.company || b.name)}</b><span>${esc((b.scope || []).join(', '))}</span>${status[b.id] ? `<i class="chip ${status[b.id]}">${t('Proposta')}: ${PROPOSAL[status[b.id]]}</i>` : ''}<time>${fmtDate(b.created_at)}</time></summary>
      <dl><div><dt>${t('Contato')}</dt><dd>${esc(b.name)}, <a href="mailto:${esc(b.email)}">${esc(b.email)}</a></dd></div>
      ${Object.entries(b.data || {}).filter(([, v]) => show(v)).map(([k, v]) => `<div><dt>${esc(k.replace(/_/g, ' '))}</dt><dd>${esc(show(v))}</dd></div>`).join('')}</dl><div class="acts"><a class="btn" href="#/proposta/${b.id}">${status[b.id] ? t('Abrir proposta') : t('Gerar proposta consultiva')}</a><a class="btn ghost" href="#/desk">${t('Responder no Desk')}</a></div></details>`).join('')
    : `<div class="empty"><h2>${t('Nenhum brief ainda')}</h2><p>${t('Mande o link do brief para o cliente. A resposta aparece aqui e no Desk.')}</p></div>`}`;
  $('#cp', el).onclick = async () => { try { await navigator.clipboard.writeText('https://miamiversum.com/brief/'); toast(t('Link copiado.')); } catch { toast(t('O link é miamiversum.com/brief')); } };
}

// O que o Claude lê antes de escrever. O servidor junta isto às regras fixas da marca em todo pedido.
const VAULT = [
  ['pillars', 'Pilares editoriais', 'Os assuntos que a marca sempre volta a defender, um por linha.', 6],
  ['phrases', 'Frases do Marcos', 'Frases-assinatura que podem aparecer nos posts, uma por linha.', 5],
  ['proof', 'Cases e provas', 'Só fatos verdadeiros e que o cliente deixou mostrar. O Claude não inventa nada além disto.', 6],
  ['use', 'Palavras para usar', 'Uma por linha.', 4],
  ['avoid', 'Palavras para evitar', 'Uma por linha. Se alguma escapar, o back-office avisa.', 6],
];
export async function vault(el) {
  const data = await app.be.vault();
  el.innerHTML = `<header class="head"><div><h1>Brand Vault</h1><p>${t('O que o Claude lê antes de escrever qualquer post ou mudança. Só você vê e edita.')} <span id="saved" role="status"></span></p></div></header>
    <form class="write vault">${VAULT.map(([k, l, h, rows]) => `<label class="field" for="v-${k}">${t(l)}</label><p class="hint" id="h-${k}">${t(h)}</p><textarea id="v-${k}" rows="${rows}" maxlength="4000" aria-describedby="h-${k}">${esc(data[k])}</textarea>`).join('')}
      <p class="hint swatch">${t('A cor da marca, {0}, já está fixa na arte dos slides.', '<i></i>#ff3316')}</p>
      <div class="acts"><button class="btn">${t('Salvar')}</button></div></form>`;
  const read = () => Object.fromEntries(VAULT.map(([k]) => [k, $(`#v-${k}`, el).value.trim()]));
  const auto = autosave(read, app.be.saveVault, (x) => { const s = $('#saved', el); if (s) s.textContent = x; });
  $('form', el).oninput = auto.touch;
  $('form', el).onsubmit = (e) => { e.preventDefault(); busy($('.btn', el), t('Salvando…'), async () => { await auto.flush(); toast(t('Brand Vault salvo.')); }); };
  return auto.stop;
}

// Redes que o dono liga entrando na conta: cola o ID e a chave do app, autoriza e volta para cá.
const a = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const SOCIAL = {
  threads: { id: 'Threads App ID', secret: 'Threads App Secret', steps: (back) => [
    t('Em {0}, crie um app chamado “Miami Versum Threads” com o caso de uso da API do Threads.', a('https://developers.facebook.com/apps', 'developers.facebook.com/apps')),
    t('Nas permissões do caso de uso, adicione threads_content_publish e threads_manage_insights. Nas configurações, cole este endereço nos campos de retorno: {0}', back),
    t('Em Funções do app, adicione o @miamiversum como testador do Threads. Depois aceite o convite no Threads, em Configurações, Conta, Permissões de sites.'),
    t('Copie o Threads App ID e o Threads App Secret e cole aqui.')] },
  x: { id: 'Client ID', secret: 'Client Secret', steps: (back) => [
    t('Entre em {0} com a conta da Miami Versum, crie um app e coloque crédito. O X cobra cerca de US$ 0,015 por post, ou US$ 0,20 se o texto tiver link.', a('https://console.x.com', 'console.x.com')),
    t('Na autenticação de usuário do app, escolha Read and write e Web App. No endereço de retorno, cole: {0}', back),
    t('Copie o Client ID e o Client Secret do OAuth 2.0 e cole aqui.')] },
  tiktok: { id: 'Client key', secret: 'Client secret', note: 'O post chega como rascunho no seu TikTok, e você termina de publicar pelo celular. O TikTok não libera publicação direta para ferramenta de uso próprio.', steps: (back) => [
    t('Em {0}, crie um app e, no alto da página, mude para Sandbox e crie um.', a('https://developers.tiktok.com/apps', 'developers.tiktok.com')),
    t('No sandbox, adicione Login Kit e Content Posting API, com as permissões user.info.basic e video.upload. No Login Kit, cole o endereço de retorno: {0}', back),
    t('Em URL properties, verifique o domínio miamiversum.com. O TikTok dá um texto para colar no DNS da GoDaddy.'),
    t('Em Sandbox settings, Target users, adicione a conta do TikTok da Miami Versum. Pode levar até uma hora para aparecer.'),
    t('Copie a Client key e o Client secret do sandbox e cole aqui.')] },
  youtube: { id: 'Client ID', secret: 'Client secret', note: 'Só para posts de vídeo.', steps: (back) => [
    t('Em {0}, entre com a conta Google dona do canal, crie um projeto e ative a YouTube Data API v3.', a('https://console.cloud.google.com/apis/library/youtube.googleapis.com', 'console.cloud.google.com')),
    t('No Google Auth Platform, em Audience, escolha Personal. Se só houver External, clique em Publish app, senão a conexão vence em 7 dias.'),
    t('Em Clients, crie um do tipo Web application com este endereço de retorno: {0}', back),
    t('Copie o Client ID e o Client secret e cole aqui.')] },
};
const social = (n) => {
  const c = SOCIAL[n], on = app.settings[n];
  return `<section class="conn" id="c-${n}"><h2>${NET[n]}</h2>${on ? `<p class="on">${t('Conectado. {0}', esc(n === 'youtube' || n === 'tiktok' ? on.name : `@${on.name}`))}</p>${c.note ? `<p>${t(c.note)}</p>` : ''}<button class="link danger" data-off="${n}">${t('Desconectar')}</button>`
    : `${c.note ? `<p>${t(c.note)}</p>` : ''}<ol>${c.steps(`<code>https://miamiversum.com/office/callback/${n}</code>`).map((x) => `<li>${x}</li>`).join('')}</ol>
      <form data-net="${n}"><label class="field">${c.id}<input name="id" autocomplete="off" spellcheck="false" required></label><label class="field">${c.secret}<input name="secret" type="password" autocomplete="off" required></label><button class="btn">${t('Entrar no {0} e conectar', NET[n])}</button></form>`}</section>`;
};

export async function connections(el, _, q) {
  // Volta da rede: o resultado vem no endereço e sai dele em seguida.
  const ok = q.get('ok'), bad = q.get('erro');
  if (ok || bad) { history.replaceState(null, '', '#/conexoes'); toast(ok && Object.hasOwn(SOCIAL, ok) && linked(ok) ? t('{0} conectado.', NET[ok]) : t((bad || 'Algo deu errado. Tente de novo.').slice(0, 300))); }
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const [staff, usage] = await Promise.all([app.be.staff(), app.be.usage(month.toISOString())]);
  const { meta, anthropic, elevenlabs, paypal, treg, whatsapp } = app.settings;
  const spent = usage.reduce((a, u) => a + Number(u.cost_usd), 0);
  const again = () => go('#/conexoes');
  const brand = localStorage.getItem('mv-office-brand') || 'versum';
  const brandNames = { versum: 'Miami Versum', marcosvorn: 'Marcos Vorn' };
  el.innerHTML = `<header class="head"><div><h1>${t('Conexões')} — ${brandNames[brand] || brand}</h1><p>${t('As chaves ficam guardadas no cofre do banco. Depois de salvas, ninguém consegue ler por aqui.')}</p></div></header>
    <section class="conn"><h2>Claude</h2>
      ${anthropic ? `<p class="on">${t('Conectado. Chave com final {0}', esc(anthropic.hint))}</p><p>${t('Este mês: {0} em {1}.', `<b>${new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(spent)}</b>`, usage.length === 1 ? t('1 pedido') : t('{0} pedidos', usage.length))}</p><button class="link danger" data-off="anthropic">${t('Desconectar')}</button>`
    : `<ol><li>${t('Entre em {0} e coloque crédito em Billing.', '<a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a>')}</li><li>${t('Em API keys, crie uma chave chamada “Miami Versum back-office”.')}</li><li>${t('Cole a chave aqui.')}</li></ol>
      <form id="fa"><label class="field">${t('Chave da Anthropic')}<input type="password" autocomplete="off" placeholder="sk-ant-…" required></label><button class="btn">${t('Conectar')}</button></form>`}</section>
    <section class="conn"><h2>${t('Instagram e Facebook')}</h2>
      ${meta ? `<p class="on">${t('Conectado. Página {0}', esc(meta.page_name))}${meta.ig_username ? t(' e Instagram @{0}', esc(meta.ig_username)) : ''}</p>
        ${meta.ig_id ? '' : `<p class="warn">${t('Esta Página não tem um Instagram profissional ligado a ela. Ligue no Meta Business Suite e conecte de novo.')}</p>`}
        ${meta.missing?.length ? `<p class="warn">${t('Faltam permissões no token: {0}. Gere outro token com elas marcadas.', esc(meta.missing.join(', ')))}</p>` : ''}
        ${meta.missing == null ? `<p class="warn">${t('A Meta não deixou conferir a validade deste token. Faça um post de teste para ter certeza.')}</p>` : ''}
        ${meta.expires_at ? `<p class="warn">${t('Este token vence em {0}. Gere um que não vence para não parar.', fmtDate(meta.expires_at * 1000))}</p>` : ''}
        <button class="link danger" data-off="meta">${t('Desconectar')}</button>`
    : `<ol><li>${t('Deixe o @miamiversum como conta profissional e ligada à Página do Facebook da Miami Versum.')}</li><li>${t('Em {0}, crie um app do tipo Empresa e publique o app.', '<a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a>')}</li><li>${t('No Gerenciador de Negócios, em Usuários do sistema, crie um usuário, dê acesso à Página, ao Instagram e ao app, e gere um token que não vence.')}</li><li>${t('Cole o token aqui.')}</li></ol>
      <form id="fm"><label class="field">${t('Token da Meta')}<input type="password" autocomplete="off" required></label><button class="btn">${t('Conectar')}</button></form>`}</section>
    ${Object.keys(SOCIAL).map(social).join('')}
    <section class="conn"><h2>WhatsApp</h2>
      ${whatsapp ? `<p class="on">${t('Conectado. Número {0}', esc(fmtPhone(whatsapp.phone)))}</p><p>${t('As mensagens chegam em {0}. Nenhuma resposta sai sozinha.', `<a href="#/conversas">${t('Conversas')}</a>`)}</p><button class="link danger" data-off="whatsapp">${t('Desconectar')}</button>`
    : `<p>${t('Para receber e responder o WhatsApp da Miami Versum em Conversas.')}</p><ol><li>${t('Em {0}, abra o app Miami Versum Office e adicione o produto WhatsApp.', '<a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a>')}</li><li>${t('No {0}, adicione o número e confirme com o código que a Meta manda por SMS ou ligação.', `<a href="https://business.facebook.com/wa/manage/phone-numbers/" target="_blank" rel="noopener">${t('Gerenciador do WhatsApp')}</a>`)}</li><li>${t('No Gerenciador de Negócios, dê ao usuário do sistema acesso total à conta do WhatsApp e gere um token que não vence, com whatsapp_business_messaging e whatsapp_business_management.')}</li><li>${t('No app, em Configurações, Básico, copie a chave secreta.')}</li><li>${t('Cole tudo aqui e escolha um PIN de 6 números. Guarde o PIN: a Meta pede de novo se o número mudar de lugar.')}</li></ol>
      <form id="fw"><label class="field">${t('Token da Meta')}<input id="wt" type="password" autocomplete="off" required></label><label class="field">${t('Chave secreta do app')}<input id="ws" type="password" autocomplete="off" required></label><div class="cols"><label class="field">${t('PIN de 6 números')}<input id="wp" inputmode="numeric" autocomplete="off" pattern="[0-9]{6}" maxlength="6" required></label><label class="field">${t('ID da conta do WhatsApp Business (opcional)')}<input id="wi" inputmode="numeric" autocomplete="off" pattern="[0-9]{5,25}"></label></div><button class="btn">${t('Conectar')}</button></form>`}</section>
    <section class="conn"><h2>ElevenLabs</h2>
      ${elevenlabs ? `<p class="on">${t('Conectado. Chave com final {0}', esc(elevenlabs.hint))}</p><p>${t('Usada só para ler as conversas da Lia no {0}.', `<a href="#/radar">${t('Radar da Lia')}</a>`)}</p><button class="link danger" data-off="elevenlabs">${t('Desconectar')}</button>`
    : `<p>${t('Para o Radar da Lia ler as conversas.')}</p><ol><li>${t('Em {0}, crie uma chave chamada “Miami Versum back-office”.', '<a href="https://elevenlabs.io/app/developers/api-keys" target="_blank" rel="noopener">elevenlabs.io, API Keys</a>')}</li><li>${t('Deixe a chave restrita e marque só a leitura do ElevenAgents.')}</li><li>${t('Cole a chave aqui.')}</li></ol>
      <form id="fe"><label class="field">${t('Chave da ElevenLabs')}<input type="password" autocomplete="off" required></label><button class="btn">${t('Conectar')}</button></form>`}</section>
    <section class="conn"><h2>treg</h2>
      ${treg ? `<p class="on">${t('Conectado. Chave com final {0}', esc(treg.hint))}</p><p>${t('Usada só para buscar empresas no Google Maps em {0}.', '<a href="#/leads">Leads</a>')}</p><button class="link danger" data-off="treg">${t('Desconectar')}</button>`
    : `<p>${t('Para buscar empresas no Google Maps em Leads. É o mesmo serviço do CRM da Miami iX, e cada busca custa menos de um centavo de dólar.')}</p><ol><li>${t('Em {0}, entre na sua conta e crie uma chave de API chamada “Miami Versum back-office”.', '<a href="https://treg.to/app" target="_blank" rel="noopener">treg.to</a>')}</li><li>${t('Cole a chave aqui.')}</li></ol>
      <form id="ft"><label class="field">${t('Chave do treg')}<input type="password" autocomplete="off" required></label><button class="btn">${t('Conectar')}</button></form>`}</section>
    <section class="conn"><h2>PayPal</h2>
      ${paypal ? `<p class="on">${t('Conectado. Client ID com final {0}', esc(paypal.hint))}</p><p>${t('O servidor cobra o valor exato da proposta e marca como paga quando o PayPal confirma.')}</p><button class="link danger" data-off="paypal">${t('Desconectar')}</button>`
    : `<p>${t('Para o servidor cobrar o valor exato da proposta e marcar como paga sozinho. Até conectar, o cliente paga normalmente e você confere o valor e marca como paga.')}</p><ol><li>${t('Em {0}, entre com a conta PayPal que recebe os pagamentos.', '<a href="https://developer.paypal.com/dashboard/applications/live" target="_blank" rel="noopener">developer.paypal.com, Apps &amp; Credentials</a>')}</li><li>${t('Mude para Live e crie um app chamado “Miami Versum back-office”.')}</li><li>${t('Copie o Client ID e o Secret e cole aqui.')}</li></ol>
      <form id="fp"><label class="field">Client ID<input id="pi" autocomplete="off" spellcheck="false" required></label><label class="field">Secret<input id="ps" type="password" autocomplete="off" required></label><button class="btn">${t('Conectar')}</button></form>`}</section>
    <section class="conn"><h2>${t('Equipe')}</h2><p>${staff.length ? t('Quem está aqui cria, agenda e publica posts. Desk, briefs e conexões continuam só com você.') : t('Hoje só você entra. Quem você colocar aqui cria, agenda e publica posts. Desk, briefs e conexões continuam só com você.')}</p>
      ${staff.map((s) => `<div class="row"><b>${esc(s.name)}</b><span>${esc(s.email)}</span><button class="link danger" data-rm="${esc(s.email)}">${t('Tirar acesso')}</button></div>`).join('')}
      <form id="fs" class="cols"><label class="field">${t('Nome')}<input id="sn" required maxlength="80"></label><label class="field">Email<input id="se" type="email" required></label><button class="btn ghost">${t('Dar acesso')}</button></form></section>`;

  const fa = $('#fa', el), fm = $('#fm', el), fe = $('#fe', el), fp = $('#fp', el), ft = $('#ft', el), fw = $('#fw', el);
  $$('form[data-net]', el).forEach((f) => { f.onsubmit = (e) => { e.preventDefault(); busy($('.btn', f), t('Abrindo…'), async () => {
    const { url } = await app.be.call('oauth_start', { net: f.dataset.net, id: f.elements.id.value.trim(), secret: f.elements.secret.value.trim() });
    location.href = url;
  }); }; });
  if (fw) fw.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fw), t('Conferindo…'), async () => {
    const keys = { token: $('#wt', fw).value.trim(), secret: $('#ws', fw).value.trim(), pin: $('#wp', fw).value.trim(), waba: $('#wi', fw).value.trim() }, done = () => { toast(t('WhatsApp conectado.')); again(); };
    const r = await app.be.call('connect_whatsapp', keys);
    if (!r.choose) { done(); return; }
    const d = dialog(`<h2>${t('Qual é o número da Miami Versum?')}</h2>${r.choose.map((c) => `<button class="row" data-n="${esc(c.phone_id)}"><b>${esc(fmtPhone(c.phone))}</b><span>${esc(c.name)}</span></button>`).join('')}<button class="link" data-close>${t('Cancelar')}</button>`);
    $$('[data-n]', d).forEach((b) => { b.onclick = () => busy(b, null, async () => { await app.be.call('connect_whatsapp', { ...keys, phone_id: b.dataset.n }); d.close(); done(); }); });
  }); };
  if (ft) ft.onsubmit = (e) => { e.preventDefault(); busy($('.btn', ft), t('Conferindo…'), async () => { await app.be.call('connect_treg', { key: $('input', ft).value.trim() }); toast(t('treg conectado.')); again(); }); };
  if (fp) fp.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fp), t('Conferindo…'), async () => { await app.be.call('connect_paypal', { client_id: $('#pi', fp).value.trim(), secret: $('#ps', fp).value.trim() }); toast(t('PayPal conectado.')); again(); }); };
  if (fe) fe.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fe), t('Conferindo…'), async () => { await app.be.call('connect_elevenlabs', { key: $('input', fe).value.trim() }); toast(t('ElevenLabs conectada.')); again(); }); };
  if (fa) fa.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fa), t('Conferindo…'), async () => { await app.be.call('connect_anthropic', { key: $('input', fa).value.trim() }); toast(t('Claude conectado.')); again(); }); };
  if (fm) fm.onsubmit = (e) => { e.preventDefault(); busy($('.btn', fm), t('Conferindo…'), async () => {
    const token = $('input', fm).value.trim();
    const r = await app.be.call('connect_meta', { token });
    if (!r.choose) { toast(t('Redes conectadas.')); again(); return; }
    const d = dialog(`<h2>${t('Qual é a Página da Miami Versum?')}</h2>${r.choose.map((c) => `<button class="row" data-p="${esc(c.page_id)}"><b>${esc(c.page_name)}</b><span>${c.ig_username ? `@${esc(c.ig_username)}` : t('Sem Instagram ligado')}</span></button>`).join('')}<button class="link" data-close>${t('Cancelar')}</button>`);
    $$('[data-p]', d).forEach((b) => { b.onclick = () => busy(b, null, async () => { await app.be.call('connect_meta', { token, page_id: b.dataset.p }); d.close(); toast(t('Redes conectadas.')); again(); }); });
  }); };
  $$('[data-off]', el).forEach((b) => { b.onclick = () => {
    const why = { whatsapp: t('As mensagens novas param de chegar até você conectar de novo. As conversas continuam aqui.'), treg: t('A busca de empresas para até você conectar de novo. Os leads continuam aqui.'), meta: t('Os posts agendados param de sair até você conectar de novo.'), anthropic: t('O Claude para de escrever até você conectar de novo.'), elevenlabs: t('O Radar da Lia para de ler conversas até você conectar de novo.'), paypal: t('O cliente continua pagando, mas você volta a conferir o valor e marcar como paga à mão.') }[b.dataset.off] || t('Os posts param de sair no {0} até você conectar de novo.', NET[b.dataset.off]);
    const d = dialog(`<h2>${t('Desconectar?')}</h2><p>${why}</p><div class="acts"><button class="btn" id="yes">${t('Desconectar')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
    $('#yes', d).onclick = (e) => busy(e.currentTarget, null, async () => { await app.be.call('disconnect', { what: b.dataset.off }); d.close(); again(); });
  }; });
  $$('[data-rm]', el).forEach((b) => { b.onclick = () => busy(b, null, async () => { await app.be.removeStaff(b.dataset.rm); again(); }); });
  // Dar acesso sempre pede confirmação, com o email por extenso.
  $('#fs', el).onsubmit = (e) => {
    e.preventDefault();
    const person = { name: $('#sn', el).value.trim(), email: $('#se', el).value.trim().toLowerCase() };
    const d = dialog(`<h2>${t('Dar acesso a {0}?', esc(person.email))}</h2><p>${t('Essa pessoa vai poder entrar no back-office, criar e publicar posts.')}</p><div class="acts"><button class="btn" id="yes">${t('Dar acesso')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
    $('#yes', d).onclick = (x) => busy(x.currentTarget, null, async () => { await app.be.call('add_staff', person); d.close(); toast(t('Acesso liberado. A pessoa entra com o email dela.')); again(); });
  };
}
