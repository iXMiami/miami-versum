/* Miami Versum, site v2 (2026-12-12): languages, work grid, hero, film, forms. */
(function () {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const T = {
en: {
  c_life:'Lifestyle film', c_fashion:'Fashion film', c_hosp:'Hospitality', c_city:'City film', c_beauty:'Beauty spot', c_auto:'Auto film', c_food:'Food spot', c_brand:'Brand identity', c_estate:'Real estate', c_product:'Product spot', c_local:'Local business', c_pimage:'Product image', c_web:'Website', c_avatar:'AI avatar', c_biz:'Business creator', t1a:'Naming', t1b:'Visual identity', t1c:'Brand voice', t1d:'Guidelines', t2a:'Landing pages', t2b:'Brand sites', t2c:'Mobile first', t2d:'Forms & booking', t3a:'Shoots', t3b:'Short films', t3c:'Campaigns', t3d:'Ad testing', t5a:'Ads', t5b:'Brand films', t5c:'Product spots', t5d:'Vertical cuts', t6a:'Product shots', t6b:'Lifestyle scenes', t6c:'Campaign visuals', t6d:'Social sets', t4a:'Digital spokesperson', t4b:'Voice-over', t4c:'Dubbing', t4d:'EN / PT / ES',
  n_work:'Work', n_studio:'Studio', n_about:'About', n_services:'Services', n_contact:'Contact', start:'Start a project',
  tag:'Creative studio &nbsp; / &nbsp; Miami, FL', h1:'Get seen.<br>Get chosen', sub:'Branding, websites and social campaigns for businesses ready to grow.',
  prev:'Previous project', next:'Next project', view:'View', drag:'Drag to see more', work_h:'Selected work', work_k:'01 — 08 &nbsp; / &nbsp; Web design',
  st_tag:'The studio', st_p:'We design the whole path from a first impression to a booked appointment. Our studio works in English, Portuguese and Spanish.',
  s1:'Brand identity', s1t:'We define what makes you different, then give it a name, a voice and a visual identity your team can use every day.',
  s2:'Web design', s2t:'From the first sketch to a working mobile site, we build around the decision your customer needs to make.',
  s3:'Social & paid media', s3t:'We plan shoots, produce short films and test campaigns against inquiries and bookings.',
  s5:'AI video', s5t:'Ads, brand films and product spots made with AI. We write the script, plan every frame, generate, edit and finish with sound, in wide and vertical cuts for Reels and TikTok.', s6:'AI imagery', s6t:'Product shots, lifestyle scenes and campaign visuals built from your real product and logo, without a studio day.', rl_h:'In motion', rl_k:'Video &nbsp; / &nbsp; Imagery &nbsp; / &nbsp; AI',
  s4:'AI avatars & voice', s4t:'A digital spokesperson with a distinct voice and a knowledge base built around your business, plus voice-over and dubbing in English, Portuguese and Spanish.', film:'Watch Mia for Miami iX ▶',
  p1:'Discover', p1t:'A short call to understand your business, your client and your goals. You get a clear proposal, scope and timeline.',
  p2:'Build', p2t:'Fast iterations with frequent previews. You see brand, site and content take shape every few days.',
  p3:'Launch', p3t:'We go live, connect your forms, ads and analytics, then test and scale what works.',
  fd_tag:'Founder', fd_h:'Directed<br>by Marcos', fd_p:'20+ years in creative, design and branding, with work for major brands. Every Miami Versum project is directed with that eye, from the first sketch to launch day.', fd_role:'Founder, Miami Versum & Miami iX',
  lia_role:'Creative Intelligence Executive', lia_watch:'See who gets found', lia_h:'Lia', lia_p:'Strategies for<br>winning brands.', lia_title:'Talk to Lia · Miami Versum — Creative Intelligence, live by voice', c_h:'What are you<br>building?',
  c_p:"Talk to Lia by voice, chat with her, or send us a message.", book:'Book a free discovery call',
  f_h:'Send a message', ph_name:'Full name', ph_email:'Your e-mail', ph_msg:'What are you building?', send:'Send message',
  err:'Add your name and a valid e-mail.', thanks:"Thank you, {n}. We'll be in touch soon.", offline:'The form works once the site is live.',
  f_menu:'Menu', f_news:'Versum newsletter', ph_news:'Your e-mail', news_ok:"You're in.", sub_btn:'Subscribe', f_ai:'Websites with AI built in', f_follow:'Follow', f_contact:'Contact', f_tag:'Brands, websites and social media. Built in Miami.',
  privacy:'Privacy Policy', terms:'Terms & Conditions', top:'Back to top ↑', visit:'Visit site ↗', close:'Close',
  w0:'Luxury automotive', w0t:'An exotic car takes center stage. A step-by-step financing form lets interested buyers move straight from browsing to an inquiry.',
  w1:'Real estate & financial services', w1t:'An editorial layout brings property, insurance and investment advice together around one person, Tamires.',
  w2:'AI avatar', w2t:'Mia introduces the business on camera and gives visitors a face to associate with Miami iX.',
  w3:'Personal brand · Grooming', w3t:'A portrait and a direct booking invitation put the stylist and his work first.',
  w4:'Private holding company', w4t:'A restrained monochrome identity introduces a private holding company in multiple languages.',
  w5:'Solar energy', w5t:'A trilingual landing page helps Orlando homeowners request a solar estimate.',
  w6:'Mentoring · Personal brand', w6t:'An editorial portrait site invites women into a mentoring club and weekly gatherings, in three languages.',
  w7:'Marketing, websites & AI', w7t:'A clear services site for a Conway, Arkansas partner, with packages, AI teammates and a direct path to a call.'
},
pt: {
  c_life:'Filme lifestyle', c_fashion:'Filme de moda', c_hosp:'Hotelaria', c_city:'Filme urbano', c_beauty:'Beleza', c_auto:'Filme automotivo', c_food:'Gastronomia', c_brand:'Identidade de marca', c_estate:'Imóveis', c_product:'Vídeo de produto', c_local:'Negócio local', c_pimage:'Imagem de produto', c_web:'Site', c_avatar:'Avatar de IA', c_biz:'Criador de negócios', t1a:'Naming', t1b:'Identidade visual', t1c:'Voz da marca', t1d:'Manual de marca', t2a:'Landing pages', t2b:'Sites de marca', t2c:'Pensado para o celular', t2d:'Formulários e agenda', t3a:'Ensaios', t3b:'Filmes curtos', t3c:'Campanhas', t3d:'Teste de anúncios', t5a:'Anúncios', t5b:'Filmes de marca', t5c:'Vídeos de produto', t5d:'Versões verticais', t6a:'Fotos de produto', t6b:'Cenas lifestyle', t6c:'Visuais de campanha', t6d:'Kits para redes', t4a:'Porta-voz digital', t4b:'Locução', t4c:'Dublagem', t4d:'EN / PT / ES',
  n_work:'Trabalhos', n_studio:'Estúdio', n_about:'Sobre', n_services:'Serviços', n_contact:'Contato', start:'Começar um projeto',
  tag:'Estúdio criativo &nbsp; / &nbsp; Miami, FL', h1:'Seja visto.<br>Seja escolhido', sub:'Marca, sites e campanhas sociais para negócios prontos para crescer.',
  prev:'Projeto anterior', next:'Próximo projeto', view:'Ver', drag:'Arraste para ver mais', work_h:'Trabalhos', work_k:'01 — 08 &nbsp; / &nbsp; Web design',
  st_tag:'O estúdio', st_p:'Desenhamos todo o caminho, da primeira impressão ao horário marcado. Nosso estúdio trabalha em inglês, português e espanhol.',
  s1:'Identidade de marca', s1t:'Definimos o que te diferencia e damos a isso um nome, uma voz e uma identidade visual que o seu time usa todos os dias.',
  s2:'Web design', s2t:'Do primeiro rascunho ao site funcionando no celular, construímos em volta da decisão que o seu cliente precisa tomar.',
  s3:'Social e mídia paga', s3t:'Planejamos ensaios, produzimos filmes curtos e testamos campanhas pelo número de contatos e agendamentos.',
  s5:'Vídeo com IA', s5t:'Anúncios, filmes de marca e vídeos de produto feitos com IA. Escrevemos o roteiro, planejamos cada cena, geramos, editamos e finalizamos com som, em versões horizontais e verticais para Reels e TikTok.', s6:'Imagens com IA', s6t:'Fotos de produto, cenas lifestyle e visuais de campanha feitos a partir do seu produto e logo reais, sem precisar de estúdio.', rl_h:'Em movimento', rl_k:'Vídeo &nbsp; / &nbsp; Imagens &nbsp; / &nbsp; IA',
  s4:'Avatares e voz com IA', s4t:'Um porta-voz digital com voz própria e uma base de conhecimento construída em volta do seu negócio, além de locução e dublagem em inglês, português e espanhol.', film:'Assista à Mia da Miami iX ▶',
  p1:'Descobrir', p1t:'Uma call curta para entender seu negócio, seu cliente e seus objetivos. Você recebe proposta, escopo e prazo claros.',
  p2:'Construir', p2t:'Iterações rápidas com prévias frequentes. Você vê marca, site e conteúdo tomando forma a cada poucos dias.',
  p3:'Lançar', p3t:'Colocamos no ar, conectamos formulários, anúncios e analytics, e escalamos o que funciona.',
  fd_tag:'Fundador', fd_h:'Dirigido<br>por Marcos', fd_p:'Mais de 20 anos em criação, design e branding, com trabalhos para grandes marcas. Cada projeto da Miami Versum é dirigido com esse olhar, do primeiro rascunho ao dia do lançamento.', fd_role:'Fundador da Miami Versum e da Miami iX',
  lia_role:'Executiva de Inteligência Criativa', lia_watch:'Veja quem é encontrado', lia_h:'Lia', lia_p:'Estratégias de<br>marcas vencedoras.', lia_title:'Falar com a Lia · Miami Versum — Inteligência Criativa, ao vivo por voz', c_h:'O que você está<br>construindo?',
  c_p:'Fale com a Lia por voz, converse no chat ou mande uma mensagem.', book:'Agende sua call de descoberta grátis',
  f_h:'Mande uma mensagem', ph_name:'Nome completo', ph_email:'Seu e-mail', ph_msg:'O que você está construindo?', send:'Enviar mensagem',
  err:'Informe seu nome e um e-mail válido.', thanks:'Obrigado, {n}. Entraremos em contato em breve.', offline:'O formulário funciona quando o site estiver no ar.',
  f_menu:'Menu', f_news:'Newsletter Versum', ph_news:'Seu e-mail', news_ok:'Pronto, você está dentro.', sub_btn:'Assinar', f_ai:'Sites com IA integrada', f_follow:'Siga', f_contact:'Contato', f_tag:'Marcas, sites e redes sociais. Feito em Miami.',
  privacy:'Política de Privacidade', terms:'Termos e Condições', top:'Voltar ao topo ↑', visit:'Ver site ↗', close:'Fechar',
  w0:'Automóveis de luxo', w0t:'Um carro exótico no centro da cena. Um formulário de financiamento passo a passo leva o comprador direto da vitrine ao contato.',
  w1:'Imóveis e serviços financeiros', w1t:'Um layout editorial reúne imóveis, seguros e investimentos em volta de uma pessoa, a Tamires.',
  w2:'Avatar de IA', w2t:'A Mia apresenta o negócio em vídeo e dá aos visitantes um rosto para associar à Miami iX.',
  w3:'Marca pessoal · Barbearia', w3t:'Um retrato e um convite direto para agendar colocam o barbeiro e o trabalho dele em primeiro lugar.',
  w4:'Holding privada', w4t:'Uma identidade monocromática e contida apresenta uma holding privada em vários idiomas.',
  w5:'Energia solar', w5t:'Uma landing page trilíngue ajuda donos de casa em Orlando a pedir um orçamento de energia solar.',
  w6:'Mentoria · Marca pessoal', w6t:'Um site editorial de retrato convida mulheres para um clube de mentoria e encontros semanais, em três idiomas.',
  w7:'Marketing, sites e IA', w7t:'Um site de serviços claro para um parceiro de Conway, Arkansas, com pacotes, colegas de IA e um caminho direto para a call.'
},
es: {
  c_life:'Film lifestyle', c_fashion:'Film de moda', c_hosp:'Hotelería', c_city:'Film urbano', c_beauty:'Belleza', c_auto:'Film automotriz', c_food:'Gastronomía', c_brand:'Identidad de marca', c_estate:'Bienes raíces', c_product:'Video de producto', c_local:'Negocio local', c_pimage:'Imagen de producto', c_web:'Sitio web', c_avatar:'Avatar de IA', c_biz:'Creador de negocios', t1a:'Naming', t1b:'Identidad visual', t1c:'Voz de marca', t1d:'Manual de marca', t2a:'Landing pages', t2b:'Sitios de marca', t2c:'Pensado para móvil', t2d:'Formularios y citas', t3a:'Sesiones', t3b:'Cortometrajes', t3c:'Campañas', t3d:'Pruebas de anuncios', t5a:'Anuncios', t5b:'Films de marca', t5c:'Videos de producto', t5d:'Versiones verticales', t6a:'Fotos de producto', t6b:'Escenas lifestyle', t6c:'Visuales de campaña', t6d:'Sets para redes', t4a:'Vocero digital', t4b:'Locución', t4c:'Doblaje', t4d:'EN / PT / ES',
  n_work:'Trabajos', n_studio:'Estudio', n_about:'Nosotros', n_services:'Servicios', n_contact:'Contacto', start:'Empezar un proyecto',
  tag:'Estudio creativo &nbsp; / &nbsp; Miami, FL', h1:'Que te vean.<br>Que te elijan', sub:'Marca, sitios web y campañas sociales para negocios listos para crecer.',
  prev:'Proyecto anterior', next:'Proyecto siguiente', view:'Ver', drag:'Arrastra para ver más', work_h:'Trabajos', work_k:'01 — 08 &nbsp; / &nbsp; Diseño web',
  st_tag:'El estudio', st_p:'Diseñamos todo el camino, de la primera impresión a la cita agendada. Nuestro estudio trabaja en inglés, portugués y español.',
  s1:'Identidad de marca', s1t:'Definimos lo que te hace diferente y le damos un nombre, una voz y una identidad visual que tu equipo usa todos los días.',
  s2:'Diseño web', s2t:'Del primer boceto al sitio funcionando en el móvil, construimos alrededor de la decisión que tu cliente necesita tomar.',
  s3:'Social y medios pagados', s3t:'Planeamos sesiones, producimos cortometrajes y medimos campañas por consultas y citas.',
  s5:'Video con IA', s5t:'Anuncios, films de marca y videos de producto hechos con IA. Escribimos el guion, planeamos cada escena, generamos, editamos y terminamos con sonido, en versiones horizontales y verticales para Reels y TikTok.', s6:'Imágenes con IA', s6t:'Fotos de producto, escenas lifestyle y visuales de campaña creados a partir de tu producto y logo reales, sin día de estudio.', rl_h:'En movimiento', rl_k:'Video &nbsp; / &nbsp; Imágenes &nbsp; / &nbsp; IA',
  s4:'Avatares y voz con IA', s4t:'Un vocero digital con voz propia y una base de conocimiento construida alrededor de tu negocio, además de locución y doblaje en inglés, portugués y español.', film:'Mira a Mia para Miami iX ▶',
  p1:'Descubrir', p1t:'Una llamada breve para entender tu negocio, tu cliente y tus metas. Recibes propuesta, alcance y plazos claros.',
  p2:'Construir', p2t:'Iteraciones rápidas con avances frecuentes. Ves tu marca, sitio y contenido tomar forma cada pocos días.',
  p3:'Lanzar', p3t:'Publicamos, conectamos formularios, anuncios y analítica, y escalamos lo que funciona.',
  fd_tag:'Fundador', fd_h:'Dirigido<br>por Marcos', fd_p:'Más de 20 años en creatividad, diseño y branding, con trabajos para grandes marcas. Cada proyecto de Miami Versum se dirige con esa mirada, del primer boceto al día del lanzamiento.', fd_role:'Fundador de Miami Versum y Miami iX',
  lia_role:'Ejecutiva de Inteligencia Creativa', lia_watch:'Mira a quién encuentran', lia_h:'Lia', lia_p:'Estrategias de<br>marcas ganadoras.', lia_title:'Hablar con Lia · Miami Versum — Inteligencia Creativa, en vivo por voz', c_h:'¿Qué estás<br>construyendo?',
  c_p:'Habla con Lia por voz, chatea con ella o envíanos un mensaje.', book:'Agenda tu llamada de descubrimiento gratis',
  f_h:'Envíanos un mensaje', ph_name:'Nombre completo', ph_email:'Tu correo', ph_msg:'¿Qué estás construyendo?', send:'Enviar mensaje',
  err:'Escribe tu nombre y un correo válido.', thanks:'Gracias, {n}. Te contactaremos pronto.', offline:'El formulario funciona cuando el sitio esté publicado.',
  f_menu:'Menú', f_news:'Newsletter Versum', ph_news:'Tu correo', news_ok:'Listo, ya estás dentro.', sub_btn:'Suscribirse', f_ai:'Sitios web con IA integrada', f_follow:'Síguenos', f_contact:'Contacto', f_tag:'Marcas, sitios y redes sociales. Hecho en Miami.',
  privacy:'Política de Privacidad', terms:'Términos y Condiciones', top:'Volver arriba ↑', visit:'Ver sitio ↗', close:'Cerrar',
  w0:'Autos de lujo', w0t:'Un auto exótico al centro de la escena. Un formulario de financiamiento paso a paso lleva al comprador de mirar a consultar.',
  w1:'Bienes raíces y servicios financieros', w1t:'Un diseño editorial reúne propiedades, seguros e inversiones alrededor de una persona, Tamires.',
  w2:'Avatar de IA', w2t:'Mia presenta el negocio en video y da a los visitantes un rostro para asociar con Miami iX.',
  w3:'Marca personal · Barbería', w3t:'Un retrato y una invitación directa a reservar ponen al estilista y su trabajo primero.',
  w4:'Holding privado', w4t:'Una identidad monocromática y sobria presenta un holding privado en varios idiomas.',
  w5:'Energía solar', w5t:'Una landing page trilingüe ayuda a propietarios de Orlando a pedir un presupuesto solar.',
  w6:'Mentoría · Marca personal', w6t:'Un sitio editorial de retrato invita a mujeres a un club de mentoría y encuentros semanales, en tres idiomas.',
  w7:'Marketing, sitios web e IA', w7t:'Un sitio de servicios claro para un socio de Conway, Arkansas, con paquetes, compañeros de IA y un camino directo a la llamada.'
}};

if (window.MV3) Object.keys(window.MV3).forEach(l => { if (T[l]) Object.assign(T[l], window.MV3[l]); }); /* copy v3, 2026-12-16 */

let lang = 'en';
const tr = k => (T[lang] && T[lang][k] != null) ? T[lang][k] : T.en[k];

const W = [
  ['DANIGOL', 'https://danigol.club', 'danigol'],
  ['Tamires Castro', 'https://tamirescastro.com', 'tamires'],
  ['Miami iX', 'https://miamiix.one', 'miamiix'],
  ['Tiago Canuto', 'https://tiagocanuto.com', 'tiago'],
  ['Miami Società', 'https://miamisocieta.com', 'societa'],
  ['Solar Master', 'https://solarmasterusa.com', 'solar'],
  ['Flavia Duarte', 'https://www.flaviaduarte.com', 'flavia'],
  ['YOENSO', 'https://yoenso.com', 'yoenso']
].map(([name, url, f], j) => ({ name, url, pic: (document.documentElement.dataset.homeRoot || '') + 'work/v2/' + f + '.webp', j }));

function apply(l, save) {
  lang = T[l] ? l : 'en';
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
  $$('[data-i18n-html]').forEach(el => { el.innerHTML = tr(el.dataset.i18nHtml); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = tr(el.dataset.i18nPh); el.setAttribute('aria-label', tr(el.dataset.i18nPh)); });
  $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', tr(el.dataset.i18nAria)); });
  $$('.langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $$('.tile').forEach(el => { el.querySelector('p').textContent = tr('w' + el.dataset.j); });
  if (window.__heroShow) window.__heroShow();
  if (document.body.dataset.page === 'home' && T[lang].meta_title) { document.title = tr('meta_title'); const md = $('meta[name=description]'); if (md) md.content = tr('meta_desc'); }
  if (document.body.dataset.page === 'about' && T[lang].ab_title) { document.title = tr('ab_title'); const md = $('meta[name=description]'); if (md) md.content = tr('ab_desc'); }
  if (document.body.classList.contains('lia-page') && T[lang].lia_title) document.title = tr('lia_title');
  if (save) { try { localStorage.setItem('mv-lang', lang); } catch (_) {} }
  document.dispatchEvent(new CustomEvent('mv-lang', { detail: lang }));
}
function initial() {
  const f = document.documentElement.dataset.langPage; if (f && T[f]) return f; /* /pt/ and /es/ pages */
  /* the URL commands on the home: / = EN, /pt/ = PT, /es/ = ES. The saved preference never overrides it. */
  if (location.pathname.replace(/index\.html$/, '') === '/') return 'en';
  const q = new URLSearchParams(location.search).get('lang'); if (q && T[q]) return q;
  try { const s = localStorage.getItem('mv-lang'); if (s && T[s]) return s; } catch (_) {}
  const n = (navigator.language || 'en').slice(0, 2); return T[n] ? n : 'en';
}
document.addEventListener('click', e => { const b = e.target.closest('.langs [data-lang]'); if (b) apply(b.dataset.lang, true); });

/* work grid, hero and film (home page only) */
const grid = $('.grid'), modal = $('dialog'), home = $('#home.hero');
const ORDER = [2, 0, 1, 3, 4, 5, 6]; /* selected work: Miami iX first, then DANIGOL, then the rest (YOENSO has its own Business & Industry section) */
if (grid) ORDER.forEach(j => {
  const w = W[j];
  const el = document.createElement('button'); el.className = 'tile'; el.dataset.j = w.j;
  el.innerHTML = '<span><img loading="lazy" alt="" width="1600" height="842"></span><h3></h3><p></p>';
  const img = el.querySelector('img'); img.src = w.pic; img.alt = w.name + ' website';
  el.querySelector('h3').innerHTML = w.name + ' <b>↗</b>';
  el.onclick = () => view(w.j); grid.append(el);
});
/* portfolio photos approved after this deploy (branch portfolio-fotos, robo-portfolio): newer ones replace the bundled files; on any failure the bundled photo stays */
if (grid) {
  const base = 'https://raw.githubusercontent.com/iXMiami/miami-versum/portfolio-fotos/', bundled = '202612251922';
  fetch(base + 'fotos.json').then(r => r.ok ? r.json() : {}).then(list => Object.entries(list).forEach(([id, v]) => {
    if (!/^[a-z-]+$/.test(id) || !/^\d{12}$/.test(v) || v <= bundled) return;
    const file = 'work/v2/' + id + '.webp', pic = new Image();
    pic.onload = () => {
      $$('img[src$="' + file + '"]').forEach(im => { im.src = pic.src; });
      W.forEach(w => { if (w.pic.endsWith(file)) w.pic = pic.src; });
    };
    pic.src = base + 'fotos/' + id + '-' + v + '.webp';
  })).catch(() => {});
}
/* horizontal work slider: drag with the mouse, arrows, keyboard */
if (grid) {
  const bar = grid.parentElement.querySelector('.wk-bar');
  const fill = bar.querySelector('.wk-line i');
  const prev = bar.querySelector('[data-wk="-1"]'), next = bar.querySelector('[data-wk="1"]');
  const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const unit = () => {
    const t = grid.querySelector('.tile');
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 24;
    return (t ? t.getBoundingClientRect().width : grid.clientWidth * .7) + gap;
  };
  const step = dir => grid.scrollBy({ left: dir * unit(), behavior: rm() ? 'instant' : 'smooth' });
  prev.onclick = () => step(-1); next.onclick = () => step(1);
  const sync = () => {
    const max = grid.scrollWidth - grid.clientWidth;
    const x = Math.max(0, Math.min(max, grid.scrollLeft));
    const thumb = Math.max(10, (grid.clientWidth / grid.scrollWidth) * 100);
    const p = max ? x / max : 0;
    fill.style.width = thumb + '%';
    fill.style.left = (p * (100 - thumb)) + '%';
    prev.disabled = x < 2;
    next.disabled = x > max - 2;
  };
  grid.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync, { passive: true });
  grid.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
  });
  let down = false, dragging = false, sx = 0, sl = 0, lastDrag = -1e9;
  grid.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; dragging = false; sx = e.clientX; sl = grid.scrollLeft;
  });
  grid.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!dragging && Math.abs(dx) > 6) {
      dragging = true; grid.classList.add('dragging');
      try { grid.setPointerCapture(e.pointerId); } catch (_) {}
    }
    if (!dragging) return;
    e.preventDefault();
    grid.scrollLeft = sl - dx;
  });
  const stop = e => {
    if (!down) return;
    down = false;
    if (dragging) {
      lastDrag = performance.now();
      grid.classList.remove('dragging');
      const u = unit();
      grid.scrollTo({ left: Math.round(grid.scrollLeft / u) * u, behavior: rm() ? 'instant' : 'smooth' });
      try { grid.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    dragging = false;
  };
  grid.addEventListener('pointerup', stop);
  grid.addEventListener('pointercancel', stop);
  grid.addEventListener('click', e => {
    if (performance.now() - lastDrag < 220) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  sync();
}
const film = modal && modal.querySelector('video');
function view(j, watch) {
  const w = W[j];
  $('#title').textContent = w.name;
  const im = modal.querySelector('img'); im.src = w.pic; im.alt = w.name + ' website'; im.style.display = watch ? 'none' : 'block';
  film.style.display = watch ? 'block' : 'none';
  if (watch && !film.getAttribute('src')) film.src = film.dataset.src;
  modal.querySelector('.row:last-child p').textContent = tr('w' + j + 't');
  const a = modal.querySelector('.row:last-child a'); a.href = w.url; a.textContent = tr('visit');
  modal.showModal(); modal.scrollTop = 0; if (watch) film.play().catch(() => {});
}
if (modal) {
  modal.querySelector('.row button').onclick = () => modal.close();
  modal.onclose = () => { film.pause(); film.currentTime = 0; };
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  const fb = $('#film'); if (fb) fb.onclick = () => view(2, true);
}
if (home) {
  let i = 0, sx, sy;
  const show = j => {
    i = (j + 3) % 3; home.dataset.i = i;
    $$('.scene').forEach((im, k) => im.classList.toggle('on', k === i));
    $('#num').textContent = '0' + (i + 1); $('.track i').style.transform = 'translateX(' + 100 * i + '%)';
    $('.preview img').src = W[i].pic; $('.preview span').textContent = tr('view') + ' ' + W[i].name;
  };
  window.__heroShow = () => show(i);
  $('.preview').onclick = () => view(i);
  $('.controls button').onclick = () => show(i - 1); $('.controls button:last-child').onclick = () => show(i + 1);
  home.ontouchstart = e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
  home.ontouchend = e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - sy) * 1.5) show(i - Math.sign(dx)); };
  document.addEventListener('keydown', e => { if (!modal.open && home.getBoundingClientRect().bottom > 100 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) show(i + (e.key === 'ArrowRight' ? 1 : -1)); });
  show(0);
}

/* forms (Netlify) */
const post = f => fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() }).then(r => { if (!r.ok) throw 0; });
const cf = $('[data-form]');
if (cf) cf.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, m = f.querySelector('.msg'), n = f.name.value.trim(), em = f.email.value.trim();
  if (!n || !/^\S+@\S+\.\S+$/.test(em)) { m.textContent = tr('err'); return; }
  try { await post(f); m.textContent = tr('thanks').replace('{n}', n.split(' ')[0]); f.reset(); } catch (_) { m.textContent = tr('offline'); }
});
const nf = $('[data-news]');
if (nf) nf.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, m = $('.nmsg');
  if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) { m.textContent = tr('err'); return; }
  try { await post(f); m.textContent = tr('news_ok'); f.reset(); } catch (_) { m.textContent = tr('offline'); }
});

/* keep the Lia chat button off the hero rail */
if (home && 'IntersectionObserver' in window) {
  document.body.classList.add('at-hero');
  new IntersectionObserver(es => es.forEach(x => document.body.classList.toggle('at-hero', x.intersectionRatio > .35)), { threshold: [0, .35, 1] }).observe(home);
}

apply(initial(), false);

/* reel marquee and service clips: load and play only when visible */
(function(){
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.mq-t').forEach(tr => { tr.innerHTML += tr.innerHTML; });
  const vids = [...document.querySelectorAll('#reel video, video.svc-media')];
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.getAttribute('src')) v.src = v.dataset.src; if (!rm) v.play().catch(() => {}); }
    else if (v.getAttribute('src')) v.pause();
  }), { rootMargin: '200px' });
  vids.forEach(v => io.observe(v));
})();
})();

/* stacking sections: each section pins by its bottom edge, the next one slides over it */
(function(){
  if (document.body.classList.contains('lia-page')) return;
  /* Chrome and other Chromium browsers draw stale pieces of one section over another with this effect: there the sections simply scroll (2026-12-25) */
  if (navigator.userAgentData) { document.documentElement.classList.add('flat'); return; }
  const secs = [...document.querySelectorAll('main > section')];
  if (!secs.length) return;
  let tops = [], tick = false;
  /* a section already covered by the next one (plus one screen of margin) goes back to the normal flow, off screen:
     it looks the same, and the browser no longer keeps every past section stacked (Chrome drew them mixed up) */
  const free = () => {
    tick = false;
    const y = scrollY - innerHeight;
    secs.forEach((s, i) => { const pos = i + 1 < secs.length && y > tops[i + 1] ? 'relative' : ''; if (s.style.position !== pos) { s.style.position = pos; s.style.top = pos ? 'auto' : ''; } });
  };
  const set = () => {
    const vh = innerHeight, de = document.documentElement;
    secs.forEach(s => s.style.setProperty('--stick', Math.round(Math.min(0, vh - s.offsetHeight)) + 'px'));
    de.classList.add('measuring');
    tops = secs.map(s => s.getBoundingClientRect().top + scrollY);
    de.classList.remove('measuring');
    free();
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(free); } }, { passive: true });
  addEventListener('resize', set, { passive: true });
  addEventListener('load', set);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(set);
  if ('ResizeObserver' in window) new ResizeObserver(set).observe(document.body);
  set();
})();

/* anchor jumps by flow position: sticky sections would otherwise report their pinned offset */
(function(){
  if (document.body.classList.contains('lia-page')) return;
  const flowTop = el => {
    document.documentElement.classList.add('measuring');
    const y = el.getBoundingClientRect().top + scrollY;
    document.documentElement.classList.remove('measuring');
    return y;
  };
  const go = (hash, smooth) => {
    if (!hash || hash === '#') return false;
    let el; try { el = document.querySelector(hash); } catch (e) { return false; }
    if (!el) return false;
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: Math.max(0, flowTop(el)), behavior: smooth && !rm ? 'smooth' : 'instant' });
    return true;
  };
  document.addEventListener('click', e => {
    const t = e.target;
    const a = t && t.closest ? t.closest('a[href^="#"]') : null;
    if (!a) return;
    const hash = a.getAttribute('href');
    if (!go(hash, true)) return;
    e.preventDefault();
    history.pushState(null, '', hash);
  });
  addEventListener('hashchange', () => go(location.hash, false));
  // the contact section is gone (2026-12-23): old /#contact links land on Lia
  if (location.hash === '#contact' && !document.getElementById('contact') && document.getElementById('meet')) history.replaceState(null, '', '#meet');
  if (location.hash) setTimeout(() => go(location.hash, false), 80);
})();
