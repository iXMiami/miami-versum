/* Miami Versum, homepage v3 (2026-12-16): reveals, the 9:47 PM story, Lia buttons and Lia contact capture. */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IO = 'IntersectionObserver' in window;

  /* gentle reveal for narrative lines */
  const rev = $$('.st-lines li, .st-q, .st-ans, .st-p, .ie-story p, .ml-lines li, .mc, .ind, .proc > div');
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
      li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    set(rm ? 4 : 1);
    if (IO) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : pause()), { threshold: .35 }).observe(demo);
    document.addEventListener('click', e => { if (e.target.closest('.langs [data-lang]')) setTimeout(() => set(cur), 0); });
  }

  /* "Explore our work" in Selected work opens the first project */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-work]')) { const t = $('.grid .tile'); if (t) t.click(); }
  });

  /* "Talk to Lia" starts the voice conversation on the Lia card */
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-lia-talk]')) return;
    const card = $('#lia'), mic = $('#lia .lv-mic');
    if (card) card.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' });
    if (mic && $('#lia .lv-card').dataset.s === 'off') mic.click();
  });

  /* Lia's save_contact tool fires "lia-contact"; send it to the Netlify form "lia-lead" so the team gets it */
  let last = '';
  document.addEventListener('lia-contact', e => {
    const d = e.detail || {};
    const body = new URLSearchParams({
      'form-name': 'lia-lead', name: d.name || '', phone: d.phone || '', email: d.email || '', business: d.business || '',
      via: d.via || 'voice', language: document.documentElement.lang || '', page: location.pathname
    }).toString();
    if (body === last) return; last = body;
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body }).catch(() => {});
  });
})();
