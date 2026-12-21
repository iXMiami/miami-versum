/* Miami Versum, homepage v3 (2026-12-16): reveals, the 9:47 PM story, Lia buttons and Lia contact capture. */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IO = 'IntersectionObserver' in window;

  /* gentle reveal for narrative lines */
  const rev = $$('.st-lines li, .st-q, .st-ans, .st-p, .ie-story p, .ml-lines li, .mc, .ind-feat, .proc > div, .fq');
  if (IO && !rm) {
    document.documentElement.classList.add('v3-anim');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .2 });
    rev.forEach((el, i) => { el.style.setProperty('--d', (i % 4) * 0.12 + 's'); io.observe(el); });
  }

  /* 09:47 PM story: the demo window follows the timeline */
  const demo = $('.ie-demo'), steps = $$('.tl li'), clock = demo && demo.querySelector('.dm-clock');
  if (demo && steps.length) {
    let cur = 1, timer = null;
    const set = n => {
      cur = n; demo.dataset.step = n;
      steps.forEach(li => li.classList.toggle('on', +li.dataset.step <= n));
      steps.forEach(li => li.classList.toggle('now', +li.dataset.step === n));
      if (clock) { const src = steps[n - 1].querySelector('small'); clock.textContent = src ? src.textContent : ''; }
    };
    const play = () => { if (timer || rm) return; timer = setInterval(() => set(cur % 4 + 1), 2600); };
    const pause = () => { clearInterval(timer); timer = null; };
    steps.forEach(li => {
      li.tabIndex = 0; li.setAttribute('role', 'button');
      const go = () => { pause(); set(+li.dataset.step); };
      li.addEventListener('click', go);
      li.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pause(); const n = (cur + (e.key === 'ArrowRight' ? 0 : 2)) % 4 + 1; set(n); steps[n - 1].focus(); }
      });
    });
    set(rm ? 4 : 1);
    if (IO) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : pause()), { threshold: .35 }).observe(demo);
    document.addEventListener('click', e => { if (e.target.closest('.langs [data-lang]')) setTimeout(() => set(cur), 0); });
  }

  /* v4: mobile menu */
  const mb = $('.mbtn'), ms = $('#msheet');
  if (mb && ms) {
    const open = on => {
      ms.hidden = !on; mb.setAttribute('aria-expanded', on); document.body.classList.toggle('ms-open', on);
      if (on) { const f = ms.querySelector('.ms-x'); if (f) f.focus(); } else mb.focus();
    };
    mb.addEventListener('click', () => open(true));
    ms.addEventListener('click', e => { if (e.target.closest('.ms-x') || e.target.closest('a[href]')) { const a = e.target.closest('a[href]'); ms.hidden = true; mb.setAttribute('aria-expanded', false); document.body.classList.remove('ms-open'); if (!a) mb.focus(); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ms.hidden) open(false); });
  }

  /* v4: capabilities as tabs (click, keyboard, touch); without JS every panel stays visible */
  const cap = $('[data-cap]');
  if (cap) {
    const tabs = [...cap.querySelectorAll('[role=tab]')], panels = [...cap.querySelectorAll('[role=tabpanel]')];
    document.documentElement.classList.add('cap-js'); cap.classList.add('cap-on');
    const sel = (i, focus) => {
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach((p, j) => { p.hidden = j !== i; });
      panels.forEach((p, j) => { const v = p.querySelector('video'); if (v && j !== i && v.getAttribute('src')) v.pause(); });
      if (focus) { tabs[i].focus(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: rm ? 'auto' : 'smooth' }); }
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(i));
      t.addEventListener('keydown', e => {
        const k = e.key, n = tabs.length;
        const to = k === 'ArrowDown' || k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowUp' || k === 'ArrowLeft' ? (i + n - 1) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if (to > -1) { e.preventDefault(); sel(to, true); }
      });
    });
    sel(0);
  }

  /* v4: multilingual demo follows the page language; the picker tries other combinations */
  const ml = $('[data-ml]'), D = window.MV4_ML, M4 = window.MV4;
  if (ml && D && M4) {
    let c = null, o = null;
    const L = () => (M4[document.documentElement.lang] ? document.documentElement.lang : 'en');
    const btns = (box, cur, pick) => {
      box.innerHTML = '';
      ['en', 'pt', 'es'].forEach(k => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = k.toUpperCase();
        b.setAttribute('aria-pressed', k === cur); b.setAttribute('aria-label', M4[L()].ml_names[k]);
        b.addEventListener('click', () => pick(k)); box.append(b);
      });
    };
    const draw = anim => {
      const t = M4[L()], nm = t.ml_names;
      const put = () => {
        ml.querySelector('[data-ml-lc]').textContent = t.ml_cust + ' — ' + nm[c];
        ml.querySelector('[data-ml-la]').textContent = t.ml_ai + ' — ' + nm[c];
        ml.querySelector('[data-ml-lo]').textContent = t.ml_you + ' — ' + nm[o];
        const tc = ml.querySelector('[data-ml-tc]'), ta = ml.querySelector('[data-ml-ta]'), to = ml.querySelector('[data-ml-to]');
        tc.textContent = D.c[c]; tc.lang = c === 'pt' ? 'pt-BR' : c;
        ta.textContent = D.a[c]; ta.lang = tc.lang;
        to.innerHTML = D.o[o]; to.lang = o === 'pt' ? 'pt-BR' : o;
        btns(ml.querySelector('[data-ml-c]'), c, k => { c = k; draw(true); });
        btns(ml.querySelector('[data-ml-o]'), o, k => { o = k; draw(true); });
      };
      if (anim && !rm) { ml.classList.add('swap'); setTimeout(() => { put(); ml.classList.remove('swap'); }, 280); } else put();
    };
    const reset = () => { [c, o] = D.def[L()]; draw(false); };
    reset();
    document.addEventListener('mv-lang', reset);
  }

  /* v4: subtle parallax on the featured project (no scroll hijacking) */
  const par = $$('.if-desk2, .if-phone');
  if (par.length && !rm) {
    let tick = false;
    const run = () => {
      tick = false;
      par.forEach(el => {
        const r = el.parentElement.getBoundingClientRect(), mid = r.top + r.height / 2 - innerHeight / 2;
        const k = el.classList.contains('if-phone') ? -0.08 : 0.05;
        el.style.transform = 'translate3d(0,' + Math.max(-60, Math.min(60, mid * k)).toFixed(1) + 'px,0)';
      });
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* v4: on the home pages, the language buttons open the matching URL (/, /pt/, /es/) */
  const root = document.documentElement.dataset.homeRoot;
  if (root != null && document.body.dataset.page === 'home') {
    document.addEventListener('click', e => {
      const b = e.target.closest('.langs [data-lang]'); if (!b) return;
      const want = b.dataset.lang, here = document.documentElement.dataset.langPage || 'en';
      if (want === here) return;
      location.href = root + (want === 'en' ? '' : want + '/') + location.hash;
    });
  }

  /* "Explore our work" in Selected work opens the first project */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-work]')) { const t = $('.grid .tile'); if (t) t.click(); }
  });

  /* "Talk to Lia" starts the voice conversation on the Lia card.
     The card is brought on screen at once (no smooth scroll) BEFORE Lia starts, so the start is the same
     as a tap on her mic: with the smooth scroll the conversation began while the card was still off screen
     and Safari did not play her live face/voice. */
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-lia-talk]')) return;
    const card = $('#lia .lv-card'), mic = $('#lia .lv-mic');
    if (!card || !mic) return;
    e.preventDefault();
    const de = document.documentElement, sb = de.style.scrollBehavior;
    de.style.scrollBehavior = 'auto';
    card.scrollIntoView({ block: 'center' });
    de.style.scrollBehavior = sb;
    if (card.dataset.s === 'off') mic.click();
  });

  /* Lia's save_contact tool calls window.MVLead(details). It posts to the Netlify form "lia-lead" and
     resolves true only when Netlify answered OK, so Lia never confirms a contact that was not saved. */
  let lastOk = '';
  window.MVLead = d => {
    d = d || {};
    const body = new URLSearchParams({
      'form-name': 'lia-lead', name: d.name || '', phone: d.phone || '', email: d.email || '', business: d.business || '',
      via: d.via || 'voice', language: document.documentElement.lang || '', page: location.pathname
    }).toString();
    if (body === lastOk) return Promise.resolve(true);
    const ctl = 'AbortController' in window ? new AbortController() : null;
    const to = ctl && setTimeout(() => ctl.abort(), 10000);
    return fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, signal: ctl ? ctl.signal : undefined })
      .then(r => { if (r.ok) lastOk = body; return r.ok; })
      .catch(() => false)
      .finally(() => clearTimeout(to));
  };
})();
