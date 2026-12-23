/* "See who gets found": Lia's video, full screen, nothing written on it, only a Back button
   and a small "Talk to Lia" in the corner.
   A tap on [data-watch] opens it on the spot and plays WITH sound. It has to happen inside that tap: Safari and
   Chrome block sound on a page that has just loaded. The address changes to /watch, so it behaves like a page
   (the browser's back works too). watch.html is the same screen for whoever opens /watch directly: there the browser
   may refuse sound until the first tap, so the video starts by itself without sound and the first tap anywhere
   restarts it with sound. */
(function () {
  // one video per language: today the English one serves all; swap the pt/es entries when they are ready
  const EN = { hd: 'work/lia/see-who-gets-found.mp4', sd: 'work/lia/see-who-gets-found-720.mp4', poster: 'work/lia/see-who-gets-found.webp' };
  const VIDEOS = { en: EN, pt: EN, es: EN };
  const TX = { en: ['Back', 'Play video', 'Talk to Lia', 'Watch with sound', 'Sound off', 'Sound on'], pt: ['Voltar', 'Reproduzir vídeo', 'Falar com a Lia', 'Assistir com som', 'Desligar som', 'Ligar som'], es: ['Volver', 'Reproducir video', 'Hablar con Lia', 'Ver con sonido', 'Quitar sonido', 'Activar sonido'] };

  const root = new URL('../', document.currentScript.src);
  const at = p => new URL(p, root).href;
  const standalone = document.body.classList.contains('watch-page');
  const lang = () => { const l = (document.documentElement.lang || 'en').slice(0, 2); return TX[l] ? l : 'en'; };
  let box = null, vid = null, opener = null, scroll = 0, toLia = false, silent = false, off = false; // silent: the browser refused sound; off: the visitor turned it off

  function build() {
    const t = TX[lang()], v = VIDEOS[lang()];
    box = document.createElement('div'); box.className = 'mvw'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Lia · Miami Versum');
    box.innerHTML = '<video playsinline preload="auto"></video><button type="button" class="mvw-back"><span aria-hidden="true">←</span> ' + t[0] + '</button>' +
      '<button type="button" class="mvw-play" aria-label="' + t[1] + '" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>' +
      '<button type="button" class="mvw-sound" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>' + t[3] + '</button>' +
      '<button type="button" class="mvw-mute">' + t[4] + '</button>' +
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
    box.querySelector('.mvw-mute').addEventListener('click', () => { off = !off; sound(true); });
    box.addEventListener('click', e => {
      if (!silent || e.target.closest('.mvw-back,.mvw-lia')) return;
      e.stopPropagation(); vid.currentTime = 0; play(); // first tap: from the start, with sound
    }, true);
    document.body.appendChild(box);
    document.documentElement.classList.add('mvw-on');
  }
  function sound(on) {
    const m = box.querySelector('.mvw-mute');
    silent = !on; vid.muted = !on || off; vid.loop = !on;
    box.querySelector('.mvw-sound').hidden = on;
    m.hidden = !on; m.textContent = TX[lang()][off ? 5 : 4];
  }
  function play() {
    const v = vid;
    sound(true); v.volume = 1;
    const p = v.play();
    if (p) p.catch(e => {
      if (v !== vid || e.name !== 'NotAllowedError') return;
      sound(false); // sound refused before a tap: run without it
      v.play().catch(() => { if (v !== vid) return; box.querySelector('.mvw-sound').hidden = true; box.querySelector('.mvw-play').hidden = false; });
    });
  }
  function open(from) {
    if (box) return;
    opener = from; scroll = scrollY;
    document.dispatchEvent(new CustomEvent('mv-watch')); // a live conversation with Lia ends, so the two don't talk over each other
    off = false; build(); play();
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
