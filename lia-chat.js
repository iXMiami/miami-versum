/* Miami Versum - Lia text chat (v1, 2026-12-03).
   Floating chat button + panel. Same ElevenLabs agent as the voice section, in text-only mode.
   The mic in the chat header hands over to the on-page voice section (#lia). */
(function () {
  const AGENT_ID = 'agent_2601m8yahkxqetp9yq04f3x7zzrz';
  const BOOKING = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1Obt1IWFLU2HiJd-t5baaXSSGHxNQjJ5ceiggys7mwXJx8nUoFpmHFYILWhJnh-bU17iaD-1hG';
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.38.0/dist/lib.iife.js';

  const TX = {
    en: { open: 'Chat with Lia', title: 'Lia', role: 'Creative Intelligence · Miami Versum', ph: 'Write a message…', send: 'Send', voice: 'Talk by voice', close: 'Close chat',
      hello: "Hi! I'm Lia, from Miami Versum. Who am I talking to?", typing: 'Lia is typing…', book: 'Book your free discovery call',
      notice: 'You are chatting with Lia, the AI of Miami Versum. Conversations are saved so our team can follow up.', fail: 'Chat isn’t available right now. You can book your free call here:', bubble: 'Hi! Want to talk about your brand?' },
    pt: { open: 'Chat com a Lia', title: 'Lia', role: 'Inteligência Criativa · Miami Versum', ph: 'Escreva uma mensagem…', send: 'Enviar', voice: 'Falar por voz', close: 'Fechar chat',
      hello: 'Oi! Eu sou a Lia, da Miami Versum. Com quem eu falo?', typing: 'A Lia está digitando…', book: 'Agendar call de descoberta grátis',
      notice: 'Você está conversando com a Lia, a IA da Miami Versum. As conversas são salvas para o nosso time dar retorno.', fail: 'O chat não está disponível agora. Você pode agendar a sua call grátis aqui:', bubble: 'Oi! Vamos falar da sua marca?' },
    es: { open: 'Chatear con Lia', title: 'Lia', role: 'Inteligencia Creativa · Miami Versum', ph: 'Escribe un mensaje…', send: 'Enviar', voice: 'Hablar por voz', close: 'Cerrar chat',
      hello: '¡Hola! Soy Lia, de Miami Versum. ¿Con quién hablo?', typing: 'Lia está escribiendo…', book: 'Agendar llamada de descubrimiento gratis',
      notice: 'Estás chateando con Lia, la IA de Miami Versum. Las conversaciones se guardan para que nuestro equipo te dé seguimiento.', fail: 'El chat no está disponible ahora. Puedes agendar tu llamada gratis aquí:', bubble: '¡Hola! ¿Hablamos de tu marca?' }
  };
  const L = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return TX[l] ? l : 'en'; };
  const t = () => TX[L()];

  const css = `
.lc-fab{position:fixed;right:clamp(14px,2vw,24px);bottom:clamp(14px,2vw,24px);z-index:80;display:flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 5px;border:1px solid var(--ink,#1b0401);border-radius:999px;background:rgba(255,255,255,.92);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--ink,#1b0401);font-family:var(--f-mono,monospace);font-size:11px;text-transform:uppercase;letter-spacing:.02em;transition:background .2s,color .2s}
.lc-fab:hover{background:var(--ink,#1b0401);color:#fff}
.lc-fab img{width:26px;height:26px;border-radius:50%;object-fit:cover}
.lc-fab .dot{position:absolute;left:24px;top:4px;width:7px;height:7px;border-radius:50%;background:var(--orange,#ff3316);border:1.5px solid #fff}
.lc-fab.hide{opacity:0;pointer-events:none}
@media (max-width:600px){.lc-fab{right:12px;bottom:12px;width:44px;height:44px;padding:0;gap:0;justify-content:center;transition:opacity .25s,transform .25s,background .2s}.lc-fab img{width:38px;height:38px}.lc-fab .dot{left:auto;right:3px;top:3px}.lc-fab .t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.lc-fab.away{opacity:0;transform:translateY(14px);pointer-events:none}}
.lc-p{position:fixed;right:clamp(12px,2vw,24px);bottom:clamp(12px,2vw,24px);z-index:90;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100dvh - 24px));background:#fff;border:1px solid var(--ink,#1b0401);display:flex;flex-direction:column;box-shadow:0 18px 50px rgba(27,4,1,.18);opacity:0;transform:translateY(16px) scale(.98);pointer-events:none;transition:opacity .25s,transform .25s}
.lc-p.on{opacity:1;transform:none;pointer-events:auto}
.lc-h{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;background:#fff;color:var(--ink,#1b0401);border-bottom:1px dashed var(--line,#c9c4c3)}
.lc-h img{width:42px;height:42px;border-radius:50%;object-fit:cover}
.lc-h .n{flex:1;min-width:0}
.lc-h b{display:block;font-family:var(--f-sans,sans-serif);font-size:16px;font-weight:800;text-transform:uppercase;letter-spacing:-.03em}
.lc-h small{display:block;font-family:var(--f-mono,monospace);font-size:10px;text-transform:uppercase;color:var(--mute,#7d7372);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lc-h button{width:34px;height:34px;border:1px solid var(--ink,#1b0401);border-radius:50%;background:transparent;color:var(--ink,#1b0401);display:flex;align-items:center;justify-content:center;flex:none}
.lc-h button:hover{background:var(--ink,#1b0401);color:#fff}
.lc-h button.mic{background:var(--orange,#ff3316);border-color:var(--orange,#ff3316);color:#fff}
.lc-h svg{width:17px;height:17px}
.lc-m{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:#fff}
.lc-n{font-family:var(--f-mono,monospace);font-size:10px;text-transform:uppercase;line-height:1.5;color:var(--mute,#7d7372);text-align:center;padding:0 8px 4px}
.lc-b{max-width:84%;padding:10px 13px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}
.lc-b.ai{align-self:flex-start;background:var(--soft,#f7f7f7);border:1px dashed var(--line,#c9c4c3)}
.lc-b.me{align-self:flex-end;background:var(--ink,#1b0401);color:#fff}
.lc-b.ty{color:var(--mute,#7d7372);font-style:italic}
.lc-bk{align-self:flex-start;display:inline-flex;align-items:center;height:40px;padding:0 16px;background:var(--orange,#ff3316);color:#fff;font-size:12px;font-weight:600}
.lc-bk:hover{background:var(--ink,#1b0401)}
.lc-f{display:flex;gap:8px;padding:12px;border-top:1px dashed var(--line,#c9c4c3);background:#fff}
.lc-f textarea{flex:1;resize:none;height:44px;max-height:120px;border:1px solid var(--line,#c9c4c3);padding:11px 12px;font:14px/1.4 var(--f-sans,sans-serif);color:var(--ink,#1b0401);outline:0}
.lc-f textarea:focus{border-color:var(--ink,#1b0401)}
.lc-f button{width:44px;height:44px;border:0;background:var(--orange,#ff3316);color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
.lc-f button:disabled{opacity:.4}
.lc-f svg{width:18px;height:18px}
@media (max-width:560px){.lc-p{right:0;bottom:0;width:100vw;height:100dvh;border:0}}
@media (prefers-reduced-motion:reduce){.lc-p,.lc-fab{transition:none}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const ic = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  const fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'lc-fab';
  fab.innerHTML = '<img src="/work/lia.jpg" alt=""><i class="dot"></i><span class="t"></span>';
  const p = document.createElement('div');
  p.className = 'lc-p'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'false');
  p.innerHTML = '<div class="lc-h"><img src="/work/lia.jpg" alt=""><div class="n"><b></b><small></small></div><button type="button" class="mic">' + ic.mic + '</button><button type="button" class="cl">' + ic.x + '</button></div>' +
    '<div class="lc-m" aria-live="polite"><p class="lc-n"></p></div>' +
    '<form class="lc-f"><textarea rows="1"></textarea><button type="submit">' + ic.send + '</button></form>';
  document.body.append(fab, p);
  const box = p.querySelector('.lc-m'), form = p.querySelector('form'), ta = form.querySelector('textarea'), sendB = form.querySelector('button');

  function paint() {
    const x = t();
    fab.querySelector('.t').textContent = x.open; fab.setAttribute('aria-label', x.open);
    p.setAttribute('aria-label', x.open);
    p.querySelector('.n b').textContent = x.title; p.querySelector('.n small').textContent = x.role;
    p.querySelector('.mic').setAttribute('aria-label', x.voice); p.querySelector('.mic').title = x.voice;
    p.querySelector('.cl').setAttribute('aria-label', x.close);
    p.querySelector('.lc-n').textContent = x.notice;
    ta.placeholder = x.ph; sendB.setAttribute('aria-label', x.send);
      }
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  paint();

  const clean = s => String(s || '').replace(/\[[a-z ]{2,20}\]\s*/gi, '').replace(/Miami\s+V[ée]rsum/g, 'Miami Versum').replace(/Miami I\.\s*X\.?/g, 'Miami iX').trim();
  function bubble(text, who) {
    const d = document.createElement('div'); d.className = 'lc-b ' + who; d.textContent = text;
    box.appendChild(d); box.scrollTop = box.scrollHeight; return d;
  }
  let typing = null;
  function setTyping(on) {
    if (on && !typing) { typing = bubble(t().typing, 'ai ty'); }
    if (!on && typing) { typing.remove(); typing = null; }
  }
  let booked = false;
  function showBooking() {
    if (booked) return; booked = true;
    const a = document.createElement('a'); a.className = 'lc-bk'; a.href = BOOKING; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t().book;
    box.appendChild(a); box.scrollTop = box.scrollHeight;
  }

  let sdkP = null, conv = null, starting = null, greeted = false;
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
    let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    const miami = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: '2-digit' });
    return 'Website context (from the site, not the visitor): this is the TEXT CHAT on ' + location.href + ', not a voice call. Write short, warm chat messages, no audio tags, no reading numbers back digit by digit (just confirm them). Site language: ' + L() + ' (the visitor\'s own words decide the language). Miami time: ' + miami + '. Visitor time zone: ' + (tz || 'unknown') + '.';
  }
  async function ensure() {
    if (conv) return conv;
    if (starting) return starting;
    starting = (async () => {
      const C = await loadSdk();
      const c = await C.Conversation.startSession({
        agentId: AGENT_ID,
        textOnly: true,
        overrides: { conversation: { textOnly: true }, agent: { firstMessage: t().hello, language: L() } },
        dynamicVariables: { site_context: window.MVLiaSiteContext ? window.MVLiaSiteContext() : '' },
        clientTools: {
          save_contact: async a => {
            let ok = false;
            try { ok = window.MVLead ? await window.MVLead(Object.assign({ via: 'chat' }, a || {})) : false; } catch (_) {}
            if (!ok) showBooking();
            return JSON.stringify(ok ? { saved: true } : { saved: false, note: 'The contact was NOT saved. Do not say it was saved. Apologize briefly and ask the visitor to email marcos@miamiversum.com or book the free discovery call with the link on screen.' });
          },
          show_booking_link: () => { showBooking(); return JSON.stringify({ shown: true }); }
        },
        onMessage: m => {
          const role = m.role || (m.source === 'user' ? 'user' : 'agent');
          if (role === 'user') return;
          const tx = clean(m.message);
          if (!tx) return;
          if (!greeted && tx === clean(t().hello)) { greeted = true; return; } // greeting already on screen
          greeted = true;
          setTyping(false); bubble(tx, 'ai');
        },
        onDisconnect: () => { conv = null; starting = null; setTyping(false); },
        onError: (msg, ctx) => console.warn('Lia chat', msg, ctx || '')
      });
      conv = c;
      try { c.sendContextualUpdate(context()); } catch (_) {}
      return c;
    })();
    try { return await starting; } catch (e) { starting = null; throw e; }
  }

  let opened = false;
  function open() {
    p.classList.add('on'); fab.classList.add('hide');
    if (!opened) { opened = true; bubble(t().hello, 'ai'); }
    setTimeout(() => ta.focus(), 250);
  }
  function close() { p.classList.remove('on'); fab.classList.remove('hide'); fab.focus(); }
  fab.addEventListener('click', () => p.classList.contains('on') ? close() : open());
  // phones: the button steps aside while the page scrolls and comes back when it stops
  { let y = scrollY, idle = null; const mq = matchMedia('(max-width:600px)');
    addEventListener('scroll', () => {
      if (!mq.matches) return;
      if (Math.abs(scrollY - y) > 6) fab.classList.add('away');
      y = scrollY; clearTimeout(idle); idle = setTimeout(() => fab.classList.remove('away'), 900);
    }, { passive: true }); }
  p.querySelector('.cl').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && p.classList.contains('on')) close(); });

  // mic: end the text session and hand over to the voice section
  p.querySelector('.mic').addEventListener('click', () => {
    if (conv) { try { conv.endSession(); } catch (_) {} conv = null; starting = null; }
    close();
    const sec = document.getElementById('lia'); const m = sec && sec.querySelector('.lv-mic');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (m && sec.querySelector('.lv-card').dataset.s === 'off') setTimeout(() => m.click(), 450);
  });
  // "open the chat" links anywhere on the page
  document.addEventListener('click', e => { const a = e.target.closest('[data-lia-chat]'); if (a) { e.preventDefault(); open(); } });
  // GEO check: opens the chat and sends the visitor's first message to Lia
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lia-ask]'); if (!b) return;
    e.preventDefault(); open();
    const q = b.dataset.liaAsk; if (q) send(q);
  });

  async function send(text) {
    text = text.trim(); if (!text) return;
    bubble(text, 'me'); ta.value = ''; ta.style.height = '';
    setTyping(true); sendB.disabled = true;
    try {
      const c = await ensure();
      c.sendUserMessage(text);
    } catch (e) {
      console.warn('Lia chat', e); setTyping(false);
      bubble(t().fail, 'ai'); booked = false; showBooking();
    } finally { sendB.disabled = false; }
  }
  form.addEventListener('submit', e => { e.preventDefault(); send(ta.value); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(ta.value); } });
  ta.addEventListener('input', () => { ta.style.height = ''; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
  addEventListener('pagehide', () => { if (conv) try { conv.endSession(); } catch (_) {} });
})();
