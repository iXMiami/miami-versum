/* "See who gets found": Lia's video, full screen, nothing written on it, only a Back button
   and a small "Talk to Lia" in the corner.
   A tap on [data-watch] opens it on the spot and plays WITH sound. It has to happen inside that tap: Safari and
   Chrome block sound on a page that has just loaded. The address changes to /watch, so it behaves like a page
   (the browser's back works too). watch.html is the same screen for whoever opens /watch directly. */
(function () {
  // one video per language: today the English one serves all; swap the pt/es entries when they are ready
  const EN = { hd: 'work/lia/see-who-gets-found.mp4', sd: 'work/lia/see-who-gets-found-720.mp4', poster: 'work/lia/see-who-gets-found.webp' };
  const VIDEOS = { en: EN, pt: EN, es: EN };
  const TX = { en: ['Back', 'Play video', 'Talk to Lia'], pt: ['Voltar', 'Reproduzir vídeo', 'Falar com a Lia'], es: ['Volver', 'Reproducir video', 'Hablar con Lia'] };

  const root = new URL('../', document.currentScript.src);
  const at = p => new URL(p, root).href;
  const standalone = document.body.classList.contains('watch-page');
  const lang = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return TX[l] ? l : 'en'; };
  let box = null, vid = null, opener = null, scroll = 0, toLia = false;

  function build() {
    const t = TX[lang()], v = VIDEOS[lang()];
    box = document.createElement('div'); box.className = 'mvw'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Lia · Miami Versum');
    box.innerHTML = '<video playsinline preload="auto"></video><button type="button" class="mvw-back"><span aria-hidden="true">←</span> ' + t[0] + '</button>' +
      '<button type="button" class="mvw-play" aria-label="' + t[1] + '" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>' +
      '<a class="mvw-lia" href="' + at('lia') + '#lia">' + t[2] + '</a>';
    vid = box.querySelector('video');
    vid.poster = at(v.poster);
    vid.src = at(Math.min(innerWidth, innerHeight) <= 760 ? v.sd : v.hd);
    const big = box.querySelector('.mvw-play');
    const paint = () => { big.hidden = !vid.paused || vid.ended; };
    vid.addEventListener('play', paint); vid.addEventListener('pause', paint); vid.addEventListener('ended', paint);
    vid.addEventListener('click', () => { vid.paused ? play() : vid.pause(); });
    big.addEventListener('click', play);
    box.querySelector('.mvw-back').addEventListener('click', back);
    box.querySelector('.mvw-lia').addEventListener('click', e => {
      if (standalone) return; // opened by its own link: goes to /lia
      e.preventDefault(); toLia = true; history.back(); // opened over a page: close and land on Lia's card there
    });
    document.body.appendChild(box);
    document.documentElement.classList.add('mvw-on');
  }
  function play() {
    vid.muted = false; vid.volume = 1;
    const p = vid.play();
    if (p) p.catch(() => { if (box) box.querySelector('.mvw-play').hidden = false; });
  }
  function open(from) {
    if (box) return;
    opener = from; scroll = scrollY;
    document.dispatchEvent(new CustomEvent('mv-watch')); // a live conversation with Lia ends, so the two don't talk over each other
    build(); play();
    history.pushState({ mvWatch: true }, '', at('watch'));
    box.querySelector('.mvw-back').focus({ preventScroll: true });
  }
  function close() {
    if (!box) return;
    vid.pause(); vid.removeAttribute('src'); vid.load(); box.remove(); box = vid = null;
    document.documentElement.classList.remove('mvw-on');
    scrollTo({ top: scroll, behavior: 'instant' });
    if (toLia) { toLia = false; const m = document.querySelector('#lia .lv-mic'), h = document.documentElement; if (m) { h.classList.add('measuring'); const y = m.getBoundingClientRect().top + scrollY; h.classList.remove('measuring'); const jump = () => scrollTo({ top: Math.max(0, y - innerHeight * .72), behavior: 'instant' }); jump(); setTimeout(jump, 80); /* after the browser restores its own position */ m.focus({ preventScroll: true }); return; } }
    if (opener) opener.focus({ preventScroll: true });
  }
  function back() { standalone ? location.href = at('lia') : history.back(); }

  document.addEventListener('keydown', e => { if (box && e.key === 'Escape') back(); });
  if (standalone) {
    const s = (() => { try { return localStorage.getItem('mv-lang'); } catch (_) { return ''; } })() || (navigator.language || 'en').slice(0, 2);
    document.documentElement.lang = TX[s] ? s : 'en';
    build(); play();
    return;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-watch]'); if (b) { e.preventDefault(); open(b); } });
  addEventListener('popstate', close);
})();
