/* Miami Versum - Lia on the page (v2, 2026-12-19: live face).
   "Talk to Lia" section: one tap starts a live conversation with Lia, right on the page.
   First choice: her live face (Anam, lip synced) running the same ElevenLabs agent server-side,
   through /api/anam-session. If the face can't start (no keys, busy, network, 12 s with no picture),
   the card falls back to the voice-only conversation (ElevenLabs agent), exactly as before.
   Booking button appears when Lia offers the discovery call. */
(function () {
  const AGENT_ID = 'agent_2601m8yahkxqetp9yq04f3x7zzrz';
  const BOOKING = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1Obt1IWFLU2HiJd-t5baaXSSGHxNQjJ5ceiggys7mwXJx8nUoFpmHFYILWhJnh-bU17iaD-1hG';
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.38.0/dist/lib.iife.js';
  let MAX_S = 420;
  const VOICE_MAX_S = 420;
  const ANAM_ON = true;
  const ANAM_SDK = 'https://cdn.jsdelivr.net/npm/@anam-ai/js-sdk@4.30.1/dist/umd/anam.js';
  const API = '/api/anam-session';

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
      ready: 'Tap to talk', hear: 'Tap to hear Lia', connecting: 'Connecting to Lia…', listening: 'Lia is listening', speaking: 'Lia is speaking',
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
      ready: 'Toque para falar', hear: 'Toque para ouvir a Lia', connecting: 'Conectando com a Lia…', listening: 'A Lia está ouvindo', speaking: 'A Lia está falando',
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
      ready: 'Toca para hablar', hear: 'Toca para escuchar a Lia', connecting: 'Conectando con Lia…', listening: 'Lia te está escuchando', speaking: 'Lia está hablando',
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
  let engine = null, anamP = null, anamClient = null, video = null, faceSpeakT = 0, faceT = 0, heard = false, blocked = false, tapped = false, soundT = null;
  const faceBox = $('.lv-face');

  // live face look: the round photo opens into a portrait frame while Lia's face is on
  if (!document.getElementById('lv-face-css')) {
    const css = document.createElement('style'); css.id = 'lv-face-css';
    css.textContent =
      '.lv-face{transition:width .45s ease,aspect-ratio .45s ease,margin .45s ease}' +
      '.lv-face img{transition:border-radius .45s ease,opacity .5s ease}' +
      '.lv-card.face .lv-face{width:min(84%,320px);aspect-ratio:2/3;margin:6px 0 10px}' +
      '.lv-card.face .lv-face img{border-radius:22px}' +
      '.lv-card.face .lv-ring{border-radius:30px;inset:-10px}.lv-card.face .lv-ring:after{border-radius:36px;inset:-10px}' +
      '.lv-face video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:22px;z-index:2;opacity:0;transition:opacity .6s ease;background:#111}' +
      '.lv-card.face-on .lv-face video{opacity:1}.lv-card.face-on .lv-face img{opacity:0}' +
      '.lv-face video.lv-idle{z-index:1;opacity:0;background:#111}' +
      // no crossfade from the photo: the frame is the video from the first moment
      '.lv-card.idle-on .lv-face video.lv-idle{opacity:1;transition:none}.lv-card.idle-on .lv-face img{opacity:0;transition:none}' +
      '.lv-card.idle-on .lv-ring{animation:none;opacity:.35}' +
      // phones: the card and the face take (almost) the whole screen, like Mia on miamiix.one
      '@media (max-width:760px){' +
        '.lia-page .cgrid.solo{margin-left:calc(-1 * var(--p));margin-right:calc(-1 * var(--p))}' +
        '.lia-page #lia .lv-card{min-height:calc(100svh - 90px)}' +
        '.lia-page #lia .lv-face{width:min(86%,380px)}' +
        '.lia-page #lia .lv-card.face .lv-face{width:min(98%,440px);margin:4px 0 10px}' +
      '}';
    document.head.appendChild(css);
  }

  // waiting loop: a short muted video of Lia (like Mia on miamiix.one) plays in the portrait frame
  // when the card scrolls into view; the live face fades in over it. If the file is missing, the round photo stays.
  const IDLE_SRC = '/api/anam-idle'; // Anam's own idle loop of Lia's avatar
  let idleOk = false, idleVid = null, idleFailed = false;
  (function idleLoop() {
    if (!faceBox || !window.IntersectionObserver) return;
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const iv = document.createElement('video');
    idleVid = iv;
    iv.className = 'lv-idle'; iv.muted = true; iv.loop = true; iv.playsInline = true;
    iv.setAttribute('playsinline', ''); iv.setAttribute('muted', ''); iv.setAttribute('aria-hidden', 'true');
    iv.disablePictureInPicture = true; iv.preload = 'auto';
    iv.addEventListener('loadeddata', () => { idleOk = true; card.classList.add('face', 'idle-on'); });
    iv.addEventListener('error', () => { idleOk = false; idleFailed = true; card.classList.remove('idle-on'); if (!anamClient) card.classList.remove('face'); iv.remove(); });
    faceBox.appendChild(iv);
    // start loading the loop now, so the portrait frame opens straight on the video, never on the still photo
    iv.src = IDLE_SRC; iv.load();
    new IntersectionObserver(es => {
      if (es[0].isIntersecting) {
        // the frame opens on the video: hide the photo before the first frame, not after it
        card.classList.add('face');
        if (!idleFailed) card.classList.add('idle-on');
        if (!still) iv.play().catch(() => {});
        // Lia's live face: if the browser held it while the card was off screen, play it now
        if (video && video.paused) video.play().catch(() => {});
      }
      else iv.pause();
    }, { rootMargin: '300px' }).observe(faceBox);
  })();

  function paint() {
    const x = t();
    sec.querySelectorAll('[data-lk]').forEach(el => { const v = x[el.dataset.lk]; if (v != null) el.innerHTML = v; });
    card.dataset.s = state;
    stEl.textContent = state === 'live' ? x.sLive : state === 'connecting' ? x.sConn : x.sReady;
    say.textContent = state === 'off' ? x.ready : state === 'connecting' ? x.connecting : blocked ? x.hear : (speaking ? x.speaking : x.listening);
    mic.setAttribute('aria-label', state === 'off' ? x.mic : x.endMic); mic.title = mic.getAttribute('aria-label');
    if (notice) msg.textContent = x[notice] || '';
  }
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // "Ask Lia" under Foundation, Signature or Authority: Lia opens the conversation on that structure
  const STRUCTURES = {
    Foundation: 'an authorial website built from scratch with integrated, responsive text and voice AI, never a static website',
    Signature: 'everything in Foundation, plus a dedicated brand avatar that represents the business, presents the company and produces ongoing commercials and videos, vertical and horizontal',
    Authority: 'everything in Signature, plus complete, ongoing GEO (Generative Engine Optimization), so the business is structured to be found and considered by ChatGPT, Grok and other AI assistants'
  };
  const ASK = {
    en: s => "Hi! I'm Lia, from Miami Versum. I see you're looking at " + s + '. Who am I talking to?',
    pt: s => 'Oi! Eu sou a Lia, da Miami Versum. Vi que você está olhando a estrutura ' + s + '. Com quem eu falo?',
    es: s => '¡Hola! Soy Lia, de Miami Versum. Veo que estás mirando la estructura ' + s + '. ¿Con quién hablo?'
  };
  let structure = '', picked = ''; // structure: this voice conversation; picked: last one tapped on the page (for the text chat)
  const greet = () => structure ? ASK[L()](structure) : t().greet;
  const structureContext = (s = structure) => !s ? '' : ' The visitor tapped "Ask Lia" under the ' + s + ' structure, so start from there. The three Miami Versum structures, each one including the one before it: ' +
    Object.keys(STRUCTURES).map(k => k + ' is ' + STRUCTURES[k]).join('; ') +
    '. Act as a consultant: explain what each step adds for this visitor\'s moment and goal, and guide interested visitors to a quick 15-minute conversation with Marcos Vorn.';
  // {{site_context}} in Lia's prompt: the voice-only call and the text chat send it too ('' when no structure was tapped)
  window.MVLiaSiteContext = () => structureContext(picked).trim();
  // capture: runs before the "Talk to Lia" handler in v3.js starts the conversation
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lia-talk]'); if (!b) return;
    structure = picked = STRUCTURES[b.dataset.liaStructure] ? b.dataset.liaStructure : '';
    if (structure && conv) { try { conv.sendContextualUpdate(structureContext().trim()); } catch (_) {} }
  }, true);

  function setState(s) { state = s; paint(); }
  function note(k) { notice = k; paint(); }
  function tick() {
    const s = Math.floor((Date.now() - startedAt) / 1000);
    tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (s >= MAX_S) stop('ended');
  }
  function animate() {
    let v = 0;
    try {
      if (conv) v = speaking ? conv.getOutputVolume() : conv.getInputVolume() * 0.6;
      else if (engine === 'anam' && speaking) v = 0.25 + 0.2 * Math.abs(Math.sin(Date.now() / 160));
    } catch (_) {}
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
    return 'Website context (from the site, not the visitor): page ' + location.href + '. Site language selected: ' + lang + ' (the visitor\'s spoken words still decide the language). Miami time: ' + miami + '. Visitor time zone: ' + (tz || 'unknown') + ', local time ' + local + '.' + structureContext();
  }
  function showBooking() { book.classList.add('on'); }
  function tools() {
    return {
      save_contact: async a => {
        let ok = false;
        try { ok = window.MVLead ? await window.MVLead(Object.assign({ via: engine === 'anam' ? 'face' : 'voice' }, a || {})) : false; } catch (_) {}
        if (!ok) showBooking();
        return JSON.stringify(ok ? { saved: true } : { saved: false, note: 'The contact was NOT saved. Do not say it was saved. Apologize briefly and ask the visitor to email marcos@miamiversum.com or book the free discovery call with the link on screen.' });
      },
      show_booking_link: () => { showBooking(); return JSON.stringify({ shown: true }); }
    };
  }
  function visitorId() {
    try {
      let v = localStorage.getItem('lia_vid');
      if (!/^v_[a-z0-9]{16,40}$/.test(v || '')) { v = 'v_' + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 20); localStorage.setItem('lia_vid', v); }
      return v;
    } catch (_) { return ''; }
  }
  function goLive() {
    if (state === 'off') return;
    setState('live'); startedAt = Date.now(); clearInterval(timer); timer = setInterval(tick, 500); tick();
    cancelAnimationFrame(raf); animate(); watchSound();
  }

  // ---- Sound. The browser (Safari above all) can hold Lia's sound when it starts seconds after the tap.
  // The face's player is made and unlocked inside the tap itself; once live, every player is checked, and if
  // the browser still refuses, the card says "Tap to hear Lia" and the next tap plays it (it does not hang up).
  function primeFace() {
    if (!ANAM_ON || !window.RTCPeerConnection || video) return;
    video = document.createElement('video'); video.id = 'lia-face'; video.autoplay = true; video.playsInline = true; video.setAttribute('playsinline', '');
    faceBox.appendChild(video);
    try { const p = video.play(); if (p) p.catch(() => {}); } catch (_) {}
  }
  const players = () => [video, ...document.querySelectorAll('audio')].filter(m => m && m.srcObject && m.paused);
  function playAll() {
    return Promise.all(players().map(m => { try { return Promise.resolve(m.play()).then(() => true, e => !(e && e.name === 'NotAllowedError')); } catch (_) { return true; } }))
      .then(r => { const b = state === 'live' && r.includes(false); if (b !== blocked) { blocked = b; paint(); } });
  }
  function watchSound() {
    clearInterval(soundT); tapped = false; let n = 0;
    playAll();
    soundT = setInterval(() => { if (state !== 'live' || ++n > 20) { clearInterval(soundT); return; } if (!blocked) playAll(); }, 700);
  }
  document.addEventListener('click', e => {
    if (!blocked) return;
    if (mic.contains(e.target)) { if (tapped) return; e.stopPropagation(); e.preventDefault(); } // a second tap on the mic still hangs up
    tapped = true;
    playAll();
  }, true);

  // ---- Lia's live face (Anam). Anam runs the same ElevenLabs agent (voice, prompt, tools) on its side. ----
  function loadAnam() {
    const ok = () => window.anam && window.anam.createClient;
    if (ok()) return Promise.resolve(window.anam);
    if (anamP) return anamP;
    anamP = new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = ANAM_SDK; sc.async = true; sc.crossOrigin = 'anonymous';
      sc.onload = () => ok() ? res(window.anam) : (anamP = null, rej(new Error('anam sdk')));
      sc.onerror = () => { anamP = null; rej(new Error('anam sdk')); };
      document.head.appendChild(sc);
    });
    return anamP;
  }
  function faceOff() {
    clearTimeout(faceSpeakT); clearTimeout(faceT);
    card.classList.remove('face-on'); if (!idleOk) card.classList.remove('face');
    if (video) { try { video.srcObject = null; } catch (_) {} video.remove(); video = null; }
  }
  // the live stream must have the same aspect as the idle loop, or the face jumps size
  // when the conversation starts (the idle is Anam's own framing of the avatar: 3:2 landscape)
  function faceOrient() {
    const w = idleVid && idleVid.videoWidth, h = idleVid && idleVid.videoHeight;
    if (w && h) return h > w ? 'portrait' : 'landscape';
    return 'landscape';
  }
  function endFace() {
    const c = anamClient; anamClient = null;
    if (c) { try { c.stopStreaming(); } catch (_) {} }
    faceOff();
  }
  // resolves true when the face took the call (or the visitor stopped), false to use the voice instead
  async function startFace() {
    if (!ANAM_ON || !window.RTCPeerConnection) return false;
    engine = 'anam'; heard = false;
    card.classList.add('face');
    let A, j;
    try {
      [A, j] = await Promise.all([
        loadAnam(),
        fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ page: location.href, vid: visitorId(), lang: L(), first: greet(), ctx: context(), orient: faceOrient() }).toString() })
          .then(async r => { const b = await r.json().catch(() => ({})); if (!r.ok || !b.sessionToken) throw new Error('anam session ' + r.status); return b; })
      ]);
    } catch (e) { console.warn('Lia (face)', e); faceOff(); return state === 'off'; }
    if (state === 'off') { faceOff(); return true; }
    MAX_S = j.maxSeconds || 180;
    if (!video) primeFace();
    const c = A.createClient(j.sessionToken); anamClient = c;
    const E = A.AnamEvent || {};
    const H = tools();
    Object.keys(H).forEach(name => {
      try { c.registerToolCallHandler(name, { onStart: async ({ arguments: args }) => String(await H[name](args || {})) }); } catch (_) {}
    });
    let fellBack = false;
    const fallback = why => {
      if (fellBack || anamClient !== c) return; fellBack = true;
      console.warn('Lia (face) ' + why + ', using the voice');
      endFace(); engine = null; MAX_S = VOICE_MAX_S;
      if (state !== 'off') startVoice();
    };
    const live = () => {
      if (anamClient !== c || state === 'live' || state === 'off') return;
      card.classList.add('face-on'); goLive(); note('notice');
      if (video && video.paused) video.play().catch(() => {});
    };
    c.addListener(E.VIDEO_PLAY_STARTED || 'VIDEO_PLAY_STARTED', live);
    c.addListener(E.CONNECTION_ESTABLISHED || 'CONNECTION_ESTABLISHED', () => setTimeout(live, 1500));
    c.addListener(E.MESSAGE_STREAM_EVENT_RECEIVED || 'MESSAGE_STREAM_EVENT_RECEIVED', ev => {
      if (!ev || anamClient !== c || ev.role !== 'persona') return;
      heard = true; speaking = true; paint(); clearTimeout(faceSpeakT);
      faceSpeakT = setTimeout(() => { speaking = false; paint(); }, 1600);
    });
    c.addListener(E.USER_SPEECH_STARTED || 'USER_SPEECH_STARTED', () => { clearTimeout(faceSpeakT); speaking = false; paint(); });
    c.addListener(E.CONNECTION_CLOSED || 'CONNECTION_CLOSED', () => {
      if (anamClient !== c) return;
      if (state !== 'live' && !heard) { fallback('closed before starting'); return; }
      anamClient = null; stop('ended');
    });
    // the face can also hang without closing (even inside streamToVideoElement): if Lia hasn't
    // appeared in 12 s, use the voice. Armed before the await so a stuck SDK still falls back.
    faceT = setTimeout(() => {
      if (state !== 'connecting') return;
      // the SDK event can be missed even when the picture is already there: check the element before giving up
      if (video && video.videoWidth > 0 && video.readyState >= 2) { live(); return; }
      fallback('no picture in 12 s');
    }, 12000);
    try { await c.streamToVideoElement('lia-face'); }
    catch (e) { console.warn('Lia (face) stream', e); if (anamClient === c) { endFace(); engine = null; } return state === 'off'; }
    if (video && video.videoWidth > 0 && state === 'connecting') live();
    return true;
  }

  async function start() {
    if (state !== 'off') return;
    notice = ''; msg.textContent = ''; book.classList.remove('on'); tm.textContent = '';
    MAX_S = VOICE_MAX_S; engine = null;
    setState('connecting');
    primeFace(); // still inside the tap
    try { const ms = await navigator.mediaDevices.getUserMedia({ audio: true }); ms.getTracks().forEach(tr => tr.stop()); }
    catch (_) { faceOff(); setState('off'); note(navigator.mediaDevices ? 'denied' : 'fail'); return; }
    let faceOk = false;
    try { faceOk = await startFace(); } catch (e) { console.warn('Lia (face)', e); endFace(); faceOk = false; }
    if (faceOk || state === 'off') return;
    engine = null; MAX_S = VOICE_MAX_S;
    startVoice();
  }

  async function startVoice() {
    engine = 'voice';
    // voice only: keep Lia's idle loop as the moving portrait instead of falling back to the still photo
    if (idleVid && !idleFailed) { card.classList.add('idle-on'); idleVid.play().catch(() => {}); }
    let C;
    try { C = await loadSdk(); } catch (_) { setState('off'); note('fail'); showBooking(); return; }
    if (state === 'off') return;
    const opts = {
      agentId: AGENT_ID,
      overrides: { agent: { firstMessage: greet(), language: L() } },
      dynamicVariables: { site_context: structureContext().trim() },
      clientTools: tools(),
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
    cancelAnimationFrame(raf); animate(); watchSound();
  }
  function stop(why) {
    endFace(); engine = null;
    const c = conv; conv = null;
    clearInterval(timer); clearInterval(soundT); blocked = false; cancelAnimationFrame(raf); ring.style.setProperty('--v', 0);
    speaking = false; structure = ''; setState('off');
    if (c) { try { c.endSession(); } catch (_) {} }
    if (why) note(why); // the booking link stays on screen only if Lia already offered it
  }

  mic.addEventListener('click', () => { state === 'off' ? start() : stop('ended'); });
  document.addEventListener('mv-watch', () => { if (state !== 'off') stop(); }); // her video opened (assets/watch.js)
  $('.lv-go')?.addEventListener('click', () => { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); start(); });
  addEventListener('pagehide', () => { if (conv || anamClient) stop(); });

  // reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 }) : null;
  sec.querySelectorAll('.lv-in').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  paint();
})();
