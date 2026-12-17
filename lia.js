/* Miami Versum - Lia on the page (v1, 2026-12-03).
   "Talk to Lia" section: one tap starts a live voice conversation with Lia (ElevenLabs agent),
   right on the page, no chat window. Booking button appears when Lia offers the discovery call. */
(function () {
  const AGENT_ID = 'agent_2601m8yahkxqetp9yq04f3x7zzrz';
  const BOOKING = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1Obt1IWFLU2HiJd-t5baaXSSGHxNQjJ5ceiggys7mwXJx8nUoFpmHFYILWhJnh-bU17iaD-1hG';
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.38.0/dist/lib.iife.js';
  const MAX_S = 420;

  const sec = document.getElementById('lia');
  if (!sec) return;
  const $ = s => sec.querySelector(s);

  const TX = {
    en: {
      label: 'Creative Intelligence · Live',
      h2: 'Your brand starts<br>with a conversation.<br><em>Talk to Lia.</em>',
      p: 'Lia is the Creative Intelligence Executive of Miami Versum. Tell her what you are building and she will show you how your brand can look as good as you really are, then book your free discovery call with Marcos and the team.',
      m1: 'Role', v1: 'Creative Intelligence Executive', m2: 'Languages', v2: 'English · Português · Español', m3: 'Conversation', v3: 'Live, by voice',
      go: 'Talk to Lia', alt: 'Prefer to type?', altA: 'Open the chat',
      ready: 'Tap to talk', connecting: 'Connecting to Lia…', listening: 'Lia is listening', speaking: 'Lia is speaking',
      sReady: 'Ready', sConn: 'Connecting', sLive: 'Live',
      notice: 'You are talking with Lia, the AI of Miami Versum. Voice conversations are transcribed so our team can follow up.',
      ended: 'Conversation ended. Thank you for talking with Lia.',
      denied: 'Microphone access was blocked. Allow the microphone to talk with Lia.',
      fail: 'Voice isn’t available right now. You can book your free call below.',
      book: 'Book your free discovery call', ai: 'Lia · AI', rt: 'Real-time conversation', mic: 'Talk to Lia by voice', endMic: 'End conversation',
      greet: "Hi! I'm Lia, from Miami Versum. Who am I talking to?"
    },
    pt: {
      label: 'Inteligência Criativa · Ao vivo',
      h2: 'Sua marca começa<br>com uma conversa.<br><em>Fale com a Lia.</em>',
      p: 'A Lia é a Executiva de Inteligência Criativa da Miami Versum. Conte o que você está construindo e ela mostra como a sua marca pode parecer tão boa quanto você realmente é, e já agenda a sua call de descoberta grátis com o Marcos e o time.',
      m1: 'Função', v1: 'Executiva de Inteligência Criativa', m2: 'Idiomas', v2: 'English · Português · Español', m3: 'Conversa', v3: 'Ao vivo, por voz',
      go: 'Falar com a Lia', alt: 'Prefere digitar?', altA: 'Abrir o chat',
      ready: 'Toque para falar', connecting: 'Conectando com a Lia…', listening: 'A Lia está ouvindo', speaking: 'A Lia está falando',
      sReady: 'Pronta', sConn: 'Conectando', sLive: 'Ao vivo',
      notice: 'Você está falando com a Lia, a IA da Miami Versum. As conversas por voz são transcritas para o nosso time dar retorno.',
      ended: 'Conversa encerrada. Obrigada por falar com a Lia.',
      denied: 'O acesso ao microfone foi bloqueado. Libere o microfone para falar com a Lia.',
      fail: 'A voz não está disponível agora. Você pode agendar a sua call grátis abaixo.',
      book: 'Agendar call de descoberta grátis', ai: 'Lia · IA', rt: 'Conversa em tempo real', mic: 'Falar com a Lia por voz', endMic: 'Encerrar conversa',
      greet: 'Oi! Eu sou a Lia, da Miami Versum. Com quem eu falo?'
    },
    es: {
      label: 'Inteligencia Creativa · En vivo',
      h2: 'Tu marca empieza<br>con una conversación.<br><em>Habla con Lia.</em>',
      p: 'Lia es la Ejecutiva de Inteligencia Creativa de Miami Versum. Cuéntale qué estás construyendo y te mostrará cómo tu marca puede verse tan bien como realmente eres, y agenda tu llamada de descubrimiento gratis con Marcos y el equipo.',
      m1: 'Rol', v1: 'Ejecutiva de Inteligencia Creativa', m2: 'Idiomas', v2: 'English · Português · Español', m3: 'Conversación', v3: 'En vivo, por voz',
      go: 'Hablar con Lia', alt: '¿Prefieres escribir?', altA: 'Abrir el chat',
      ready: 'Toca para hablar', connecting: 'Conectando con Lia…', listening: 'Lia te está escuchando', speaking: 'Lia está hablando',
      sReady: 'Lista', sConn: 'Conectando', sLive: 'En vivo',
      notice: 'Estás hablando con Lia, la IA de Miami Versum. Las conversaciones de voz se transcriben para que nuestro equipo te dé seguimiento.',
      ended: 'Conversación terminada. Gracias por hablar con Lia.',
      denied: 'Se bloqueó el micrófono. Permite el micrófono para hablar con Lia.',
      fail: 'La voz no está disponible ahora. Puedes agendar tu llamada gratis abajo.',
      book: 'Agendar llamada de descubrimiento gratis', ai: 'Lia · IA', rt: 'Conversación en tiempo real', mic: 'Hablar con Lia por voz', endMic: 'Terminar conversación',
      greet: '¡Hola! Soy Lia, de Miami Versum. ¿Con quién hablo?'
    }
  };
  const L = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return TX[l] ? l : 'en'; };
  const t = () => TX[L()];

  const card = $('.lv-card'), mic = $('.lv-mic'), say = $('.lv-say'), tm = $('.lv-tm'), msg = $('.lv-msg'), book = $('.lv-book'), stEl = $('.lv-st'), ring = $('.lv-ring');
  book.href = BOOKING; sec.querySelectorAll('[data-lia-book]').forEach(a => { a.href = BOOKING; });

  let state = 'off', speaking = false, conv = null, startedAt = 0, timer = null, raf = 0, sdkP = null, notice = '';

  function paint() {
    const x = t();
    sec.querySelectorAll('[data-lk]').forEach(el => { const v = x[el.dataset.lk]; if (v != null) el.innerHTML = v; });
    card.dataset.s = state;
    stEl.textContent = state === 'live' ? x.sLive : state === 'connecting' ? x.sConn : x.sReady;
    say.textContent = state === 'off' ? x.ready : state === 'connecting' ? x.connecting : (speaking ? x.speaking : x.listening);
    mic.setAttribute('aria-label', state === 'off' ? x.mic : x.endMic); mic.title = mic.getAttribute('aria-label');
    if (notice) msg.textContent = x[notice] || '';
  }
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function setState(s) { state = s; paint(); }
  function note(k) { notice = k; paint(); }
  function tick() {
    const s = Math.floor((Date.now() - startedAt) / 1000);
    tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (s >= MAX_S) stop('ended');
  }
  function animate() {
    let v = 0;
    try { if (conv) v = speaking ? conv.getOutputVolume() : conv.getInputVolume() * 0.6; } catch (_) {}
    ring.style.setProperty('--v', Math.min(1, v * 2.2).toFixed(3));
    raf = requestAnimationFrame(animate);
  }
  function loadSdk() {
    const ok = () => window.ElevenLabsClient && window.ElevenLabsClient.Conversation;
    if (ok()) return Promise.resolve(window.ElevenLabsClient);
    if (sdkP) return sdkP;
    sdkP = new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = SDK_URL; sc.async = true; sc.crossOrigin = 'anonymous';
      sc.onload = () => ok() ? res(window.ElevenLabsClient) : (sdkP = null, rej(new Error('sdk')));
      sc.onerror = () => { sdkP = null; rej(new Error('sdk')); };
      document.head.appendChild(sc);
    });
    return sdkP;
  }
  function context() {
    const now = new Date();
    const miami = now.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: '2-digit' });
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    const local = now.toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' });
    const lang = { en: 'English', pt: 'Portuguese', es: 'Spanish' }[L()];
    return 'Website context (from the site, not the visitor): page ' + location.href + '. Site language selected: ' + lang + ' (the visitor\'s spoken words still decide the language). Miami time: ' + miami + '. Visitor time zone: ' + (tz || 'unknown') + ', local time ' + local + '.';
  }
  function showBooking() { book.classList.add('on'); }

  async function start() {
    if (state !== 'off') return;
    notice = ''; msg.textContent = ''; book.classList.remove('on'); tm.textContent = '';
    setState('connecting');
    try { const ms = await navigator.mediaDevices.getUserMedia({ audio: true }); ms.getTracks().forEach(tr => tr.stop()); }
    catch (_) { setState('off'); note(navigator.mediaDevices ? 'denied' : 'fail'); return; }
    let C;
    try { C = await loadSdk(); } catch (_) { setState('off'); note('fail'); showBooking(); return; }
    if (state === 'off') return;
    const opts = {
      agentId: AGENT_ID,
      overrides: { agent: { firstMessage: t().greet, language: L() } },
      clientTools: {
        save_contact: async a => {
          let ok = false;
          try { ok = window.MVLead ? await window.MVLead(Object.assign({ via: 'voice' }, a || {})) : false; } catch (_) {}
          if (!ok) showBooking();
          return JSON.stringify(ok ? { saved: true } : { saved: false, note: 'The contact was NOT saved. Do not say it was saved. Apologize briefly and ask the visitor to email marcos@miamiversum.com or book the free discovery call with the link on screen.' });
        },
        show_booking_link: () => { showBooking(); return JSON.stringify({ shown: true }); }
      },
      onConnect: () => { if (state === 'off') return; setState('live'); startedAt = Date.now(); clearInterval(timer); timer = setInterval(tick, 500); tick(); },
      onDisconnect: () => { if (state !== 'off') stop('ended'); },
      onModeChange: m => { speaking = !!(m && m.mode === 'speaking'); paint(); },
      onError: (m, c) => console.warn('Lia', m, c || '')
    };
    let c = null;
    try { c = await C.Conversation.startSession(Object.assign({ connectionType: 'webrtc' }, opts)); }
    catch (e1) {
      console.warn('Lia (webrtc)', e1);
      // the agent may not accept overrides yet: retry without them, then over websocket
      try { const o2 = Object.assign({}, opts); delete o2.overrides; c = await C.Conversation.startSession(Object.assign({ connectionType: 'websocket' }, o2)); }
      catch (e2) { console.warn('Lia (websocket)', e2); if (state !== 'off') { setState('off'); note('fail'); showBooking(); } return; }
    }
    if (state === 'off') { try { c.endSession(); } catch (_) {} return; }
    conv = c;
    if (state === 'connecting') { setState('live'); startedAt = Date.now(); clearInterval(timer); timer = setInterval(tick, 500); tick(); }
    try { conv.sendContextualUpdate(context()); } catch (_) {}
    note('notice');
    cancelAnimationFrame(raf); animate();
  }
  function stop(why) {
    const c = conv; conv = null;
    clearInterval(timer); cancelAnimationFrame(raf); ring.style.setProperty('--v', 0);
    speaking = false; setState('off');
    if (c) { try { c.endSession(); } catch (_) {} }
    if (why) { note(why); showBooking(); }
  }

  mic.addEventListener('click', () => { state === 'off' ? start() : stop('ended'); });
  $('.lv-go')?.addEventListener('click', () => { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); start(); });
  addEventListener('pagehide', () => { if (conv) stop(); });

  // reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 }) : null;
  sec.querySelectorAll('.lv-in').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  paint();
})();
