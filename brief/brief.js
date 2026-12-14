/* Miami Versum · Brief do projeto · miamiversum.com/brief/
   Baseado no brief da Miami iX (miamiix.one/brief/brief.js): o cliente escolhe os serviços e só vê as perguntas deles.
   Link personalizado: /brief/#c=Empresa  (mostra "Prepared for Empresa")
   Idioma: ?lang=pt|es ou os botões (o mesmo do site, chave mv-lang). Respostas ficam no aparelho até enviar.
   Envio: arquivos → Storage "briefs/<id>/", depois rpc submit_brief com brand 'versum':
   o banco cria o cliente, o projeto e a primeira demanda no Desk da Versum. */
(function () {
  'use strict';
  var C = window.PORTAL_CONFIG, B = window.BRIEF;
  var UI = B.UI, SECTIONS = B.SECTIONS, SERVICES = B.SERVICES, TYPE_OF = B.TYPE_OF;
  var MAX_MB = 50, MAX_FILES = 20;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var sb = window.supabase.createClient(C.url, C.key, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'mv-brief-anon' } , global: { headers: { 'x-portal-brand': 'versum' } } });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  function safeName(n) {
    var parts = String(n || 'file').split('.');
    var ext = parts.length > 1 ? '.' + parts.pop().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) : '';
    var base = parts.join('.').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'file';
    return base + ext;
  }
  function fmtSize(b) { return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; }

  // ------------------------------------------------------------ estado
  var ref = (function () {
    var m = location.hash.match(/[#&]c=([^&]+)/);
    try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).trim().slice(0, 80) : ''; } catch (e) { return ''; }
  })();
  var KEY = 'mv-brief:' + (ref || '_');
  var S = { lang: 'en', a: {}, files: [], sending: false, done: false };
  try { var saved = JSON.parse(lsGet(KEY) || 'null'); if (saved && typeof saved === 'object') S.a = saved; } catch (e) {}
  if (ref && !S.a.company) S.a.company = ref;

  function T(k, v) { var s = (UI[S.lang] && UI[S.lang][k]) || UI.en[k] || k; if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); }); return s; }
  function L(o) { return o ? (o[S.lang] || o.en) : ''; }

  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { lsSet(KEY, JSON.stringify(S.a)); progress(); }, 250);
  }

  // ------------------------------------------------------------ idioma
  function initLang() {
    var q = (location.search.match(/[?&]lang=(en|pt|es)/) || [])[1];
    var l = q || lsGet('mv-lang');
    if (!UI[l]) {
      var n = (navigator.languages || [navigator.language || 'en']).map(function (x) { return String(x).slice(0, 2).toLowerCase(); });
      l = n.filter(function (x) { return UI[x]; })[0] || 'en';
    }
    S.lang = l; document.documentElement.lang = l;
    var box = $('#lang');
    box.innerHTML = ['en', 'pt', 'es'].map(function (x) { return '<button type="button" data-l="' + x + '" class="' + (x === l ? 'on' : '') + '">' + x.toUpperCase() + '</button>'; }).join('');
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      S.lang = b.dataset.l; lsSet('mv-lang', S.lang); document.documentElement.lang = S.lang;
      $$('button', box).forEach(function (x) { x.classList.toggle('on', x === b); });
      var y = window.scrollY; render(); window.scrollTo(0, y);
    };
  }

  // ------------------------------------------------------------ campos
  function fieldHtml(f, wide) {
    var v = S.a[f.id];
    var head = f.label ? '<span>' + esc(L(f.label)) + (f.req ? ' <i>' + esc(T('req')) + '</i>' : '') + '</span>' : '';
    var ph = f.ph ? ' placeholder="' + esc(L(f.ph)) + '"' : '';
    var cls = 'field' + (wide ? ' wide' : '');
    switch (f.type) {
      case 'text': case 'email': case 'tel':
        return '<label class="' + cls + '" data-f="' + f.id + '">' + head + '<input class="input" type="' + f.type + '" name="' + f.id + '"' + ph +
          (f.auto ? ' autocomplete="' + f.auto + '"' : '') + (f.req ? ' required' : '') + ' maxlength="300" value="' + esc(v || '') + '"></label>';
      case 'textarea':
        return '<label class="' + cls + '" data-f="' + f.id + '">' + head + '<textarea class="textarea" name="' + f.id + '"' + ph + (f.req ? ' required' : '') + ' maxlength="4000">' + esc(v || '') + '</textarea></label>';
      case 'chips': case 'radio':
        var sel = f.type === 'chips' ? (Array.isArray(v) ? v : []) : [v];
        return '<div class="' + cls + '" data-f="' + f.id + '" role="group">' +
          '<span>' + esc(L(f.label)) + ' <i>' + esc(T(f.type === 'chips' ? 'pick' : 'pickOne')) + '</i></span><div class="chips">' +
          f.opts.map(function (o) {
            return '<button type="button" class="chip" data-k="' + f.type + '" data-id="' + f.id + '" data-v="' + o.v + '" aria-pressed="' + (sel.indexOf(o.v) > -1) + '">' + esc(o[S.lang] || o.en) + '</button>';
          }).join('') + '</div></div>';
      case 'colors':
        var cs = Array.isArray(v) ? v : [];
        return '<div class="' + cls + '" data-f="' + f.id + '"><span>' + esc(L(f.label)) + '</span><div class="colors">' +
          cs.map(function (c, i) {
            return '<div class="sw"><input type="color" value="' + esc(c) + '" data-ci="' + i + '" aria-label="' + esc(L(f.label)) + ' ' + (i + 1) + '"><code>' + esc(c.toUpperCase()) + '</code>' +
              '<button type="button" data-cx="' + i + '" aria-label="' + esc(T('removeColor')) + '">×</button></div>';
          }).join('') + (cs.length < 6 ? '<button type="button" class="add-c" data-cadd="1">' + esc(T('addColor')) + '</button>' : '') + '</div></div>';
      case 'files':
        return '<div class="' + cls + '" data-f="files"><span>' + esc(L(f.label)) + '</span>' +
          '<label class="drop" id="drop"><input type="file" id="fin" multiple><b>' + esc(T('drop')) + '</b><small>' + esc(T('dropSub')) + '</small></label>' +
          '<ul class="flist" id="flist"></ul></div>';
    }
    return '';
  }

  function picked() { return (Array.isArray(S.a.services) ? S.a.services : []).filter(function (v) { return TYPE_OF[v]; }); }
  function visible(sec) { return !sec.show || picked().indexOf(sec.show) > -1; }

  function render() {
    if (S.done) return renderDone();
    $('#tag').textContent = T('tag');
    var n = 0;
    var html = '<form class="bf" id="bf" novalidate>' +
      '<header class="bf-hero"><div class="k">' + (ref ? esc(T('prepared', { c: ref })) : esc(T('tag'))) + '</div>' +
      '<h1>' + esc(T('h1')) + '</h1><p>' + esc(T('lead')) + '</p><div class="bf-meta">' + esc(T('meta')) + '</div></header>';
    SECTIONS.forEach(function (sec) {
      var vis = visible(sec);
      if (vis) n++;
      var grid = sec.id === 'you';
      html += '<section class="bf-sec" data-sec="' + sec.id + '"' + (vis ? '' : ' hidden') + '>' +
        '<div class="k" data-num>' + (vis ? String(n).padStart(2, '0') + ' · ' : '') + esc(L(sec.title)) + '</div>' +
        (sec.sub ? '<h2>' + esc(L(sec.sub)) + '</h2>' : '<h2>' + esc(L(sec.title)) + '</h2>') +
        '<div class="' + (grid ? 'bf-grid' : '') + '">' + sec.fields.map(function (f) { return fieldHtml(f, grid && (f.type === 'textarea')); }).join('') + '</div></section>';
    });
    html += '<div class="bf-send"><button type="submit" class="btn" id="send">' + esc(T('send')) + '</button>' +
      '<div class="bf-msg" id="msg" role="alert"></div><p>' + esc(T('privacy')) + '</p></div>' +
      '<div class="bf-foot"><span id="saved"></span><button type="button" id="clear">' + esc(T('clear')) + '</button></div></form>';
    $('#root').innerHTML = html;
    renderFiles();
    bind();
    progress();
  }

  function renumber() {
    var n = 0;
    SECTIONS.forEach(function (sec) {
      var el = $('[data-sec="' + sec.id + '"]'); var vis = visible(sec);
      if (!el) return;
      var was = el.hidden;
      el.hidden = !vis;
      if (vis) { n++; $('[data-num]', el).textContent = String(n).padStart(2, '0') + ' · ' + L(sec.title); }
      if (was && vis) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
    });
  }

  function renderColors(id) {
    var f; SECTIONS.forEach(function (s) { s.fields.forEach(function (x) { if (x.id === id) f = x; }); });
    var box = $('[data-f="' + id + '"]');
    var tmp = document.createElement('div'); tmp.innerHTML = fieldHtml(f);
    box.replaceWith(tmp.firstChild);
  }

  // ------------------------------------------------------------ arquivos
  function addFiles(list) {
    Array.prototype.forEach.call(list || [], function (file) {
      if (S.files.length >= MAX_FILES) { toast(T('tooMany')); return; }
      if (file.size > MAX_MB * 1048576) { toast(T('tooBig', { n: file.name })); return; }
      if (S.files.some(function (x) { return x.file.name === file.name && x.file.size === file.size; })) return;
      S.files.push({ file: file, url: /^image\//.test(file.type) ? URL.createObjectURL(file) : null });
    });
    renderFiles();
  }
  function renderFiles() {
    var ul = $('#flist'); if (!ul) return;
    ul.innerHTML = S.files.map(function (x, i) {
      var ext = (x.file.name.split('.').pop() || '').slice(0, 4);
      return '<li>' + (x.url ? '<img src="' + x.url + '" alt="">' : '<span class="ph">' + esc(ext) + '</span>') +
        '<span class="fn">' + esc(x.file.name) + '</span><span class="fs">' + fmtSize(x.file.size) + '</span>' +
        '<button type="button" data-fx="' + i + '">' + esc(T('remove')) + '</button></li>';
    }).join('');
  }

  // ------------------------------------------------------------ progresso
  function progress() {
    if (S.done) { var b0 = $('#prog'); if (b0) b0.style.width = '100%'; return; }
    var req = [], done = 0;
    SECTIONS.forEach(function (s) { if (visible(s)) s.fields.forEach(function (f) { if (f.type !== 'files') req.push(f.id); }); });
    req.forEach(function (id) { var v = S.a[id]; if (Array.isArray(v) ? v.length : String(v || '').trim()) done++; });
    var pct = Math.min(100, Math.round(done / req.length * 100));
    var bar = $('#prog'); if (bar) bar.style.width = pct + '%';
    var sv = $('#saved'); if (sv && done) sv.textContent = T('saved');
  }

  // ------------------------------------------------------------ eventos
  function bind() {
    var form = $('#bf');
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.dataset.ci != null) {
        var box = t.closest('[data-f]'); var id = box.dataset.f;
        S.a[id][+t.dataset.ci] = t.value; t.nextElementSibling.textContent = t.value.toUpperCase(); save(); return;
      }
      if (t.name) { S.a[t.name] = t.value; var fl = t.closest('.field'); if (fl) fl.classList.remove('err'); save(); }
    });
    form.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === 'chips') {
        var a = Array.isArray(S.a[b.dataset.id]) ? S.a[b.dataset.id] : (S.a[b.dataset.id] = []);
        var j = a.indexOf(b.dataset.v);
        if (j > -1) a.splice(j, 1); else a.push(b.dataset.v);
        b.setAttribute('aria-pressed', j < 0);
        if (b.dataset.id === 'services') { var fs = b.closest('.field'); if (fs) fs.classList.remove('err'); renumber(); }
        save(); return;
      }
      if (b.dataset.k === 'radio') {
        var on = S.a[b.dataset.id] === b.dataset.v;
        S.a[b.dataset.id] = on ? '' : b.dataset.v;
        $$('[data-id="' + b.dataset.id + '"]').forEach(function (x) { x.setAttribute('aria-pressed', !on && x === b); });
        save(); return;
      }
      if (b.dataset.cadd) {
        var id = b.closest('[data-f]').dataset.f;
        (S.a[id] = Array.isArray(S.a[id]) ? S.a[id] : []).push(['#000000', '#ffffff', '#c8a96a', '#1f3a5f', '#7a7a7a', '#e9e4da'][S.a[id].length % 6]);
        renderColors(id); save(); return;
      }
      if (b.dataset.cx != null) {
        var id2 = b.closest('[data-f]').dataset.f;
        S.a[id2].splice(+b.dataset.cx, 1); renderColors(id2); save(); return;
      }
      if (b.dataset.fx != null) {
        var x = S.files.splice(+b.dataset.fx, 1)[0]; if (x && x.url) URL.revokeObjectURL(x.url);
        renderFiles(); return;
      }
      if (b.id === 'clear') {
        if (!confirm(T('clearConfirm'))) return;
        S.a = {}; if (ref) S.a.company = ref; S.files = []; lsSet(KEY, null); render(); window.scrollTo(0, 0);
      }
    });
    var fin = $('#fin'), drop = $('#drop');
    fin.onchange = function () { addFiles(fin.files); fin.value = ''; };
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { addFiles(e.dataTransfer && e.dataTransfer.files); });
    form.onsubmit = onSubmit;
  }

  // ------------------------------------------------------------ envio
  function validate() {
    var bad = [];
    $$('.field.err').forEach(function (x) { x.classList.remove('err'); });
    SECTIONS.forEach(function (s) {
      if (!visible(s)) return;
      s.fields.forEach(function (f) {
        if (f.req && !String(S.a[f.id] || '').trim()) bad.push(f.id);
      });
    });
    var emailBad = S.a.email && !EMAIL_RE.test(String(S.a.email).trim());
    if (emailBad && bad.indexOf('email') < 0) bad.push('email');
    bad.forEach(function (id) { var el = $('[data-f="' + id + '"]'); if (el) el.classList.add('err'); });
    var first = bad.length ? $('[data-f="' + bad[0] + '"]') : null;
    if (first) {
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var inp = $('input,textarea', first); if (inp) setTimeout(function () { inp.focus({ preventScroll: true }); }, 400);
      return bad.length === 1 && emailBad ? T('badEmail') : T('missing');
    }
    return null;
  }

  // Texto do brief que vira a primeira mensagem da demanda no Desk (no idioma do cliente).
  function briefText() {
    var a = S.a, out = [T('sentBy', { n: String(a.name).trim(), d: new Intl.DateTimeFormat(S.lang, { dateStyle: 'medium' }).format(new Date()) }), ''];
    var info = [a.company, a.email, a.role, a.phone, a.site].map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    if (info.length) out.push(info.join(' · '), '');
    SECTIONS.forEach(function (sec) {
      if (sec.id === 'you' || !visible(sec)) return;
      var rows = sec.fields.filter(function (f) { return f.type !== 'files' && (Array.isArray(a[f.id]) ? a[f.id].length : String(a[f.id] || '').trim()); });
      if (!rows.length) return;
      out.push('— ' + L(sec.title).toUpperCase() + ' —');
      rows.forEach(function (f) {
        var v = a[f.id];
        if (f.opts) v = (Array.isArray(v) ? v : [v]).map(function (x) { var o = f.opts.filter(function (y) { return y.v === x; })[0]; return o ? (o[S.lang] || o.en) : x; }).join(' · ');
        out.push(L(f.label) + ': ' + String(v).trim());
      });
      out.push('');
    });
    var txt = out.join('\n').trim();
    return txt.length > 7900 ? txt.slice(0, 7880) + '\n[…]' : txt;
  }

  // Título e tipo da demanda no Desk: "Brief · Site + Vídeo com IA"; tipo único quando todos os serviços batem.
  function briefTitle() {
    var names = picked().map(function (v) { var o = SERVICES.filter(function (x) { return x.v === v; })[0]; return o[S.lang] || o.en; });
    return (T('title') + ' · ' + names.join(' + ')).slice(0, 160);
  }
  function briefType() {
    var ts = picked().map(function (v) { return TYPE_OF[v]; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    return ts.length === 1 ? ts[0] : 'other';
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (S.sending) return;
    var msg = $('#msg'); msg.textContent = '';
    var err = validate(); if (err) { msg.textContent = err; return; }
    S.sending = true;
    var btn = $('#send'); btn.disabled = true; btn.textContent = T('sending');
    var id = S.a._id || (S.a._id = uid()); save();
    try {
      for (var i = 0; i < S.files.length; i++) {
        var x = S.files[i];
        if (x.done) continue;
        btn.textContent = T('uploading', { i: i + 1, n: S.files.length });
        var path = id + '/' + String(i + 1).padStart(2, '0') + '-' + safeName(x.file.name);
        var up = await sb.storage.from('briefs').upload(path, x.file, { contentType: x.file.type || 'application/octet-stream', upsert: false });
        if (up.error && !/exists|duplicate/i.test(up.error.message || '')) throw up.error;
        x.done = true;
      }
      btn.textContent = T('sending');
      var answers = {}, keep = {};
      SECTIONS.forEach(function (sec) { if (visible(sec)) sec.fields.forEach(function (f) { keep[f.id] = 1; }); });
      Object.keys(S.a).forEach(function (k) {
        if (k[0] === '_' || k === 'name' || k === 'email' || k === 'company' || !keep[k]) return;
        var v = S.a[k];
        if (Array.isArray(v) ? v.length : String(v || '').trim()) answers[k] = v;
      });
      var r = await sb.rpc('submit_brief', { p_id: id, p_brief: {
        brand: 'versum', title: briefTitle(), type: briefType(), text: briefText(),
        name: String(S.a.name).trim(), email: String(S.a.email).trim(), company: String(S.a.company || '').trim(),
        lang: S.lang, ref: ref, scope: picked(), answers: answers
      } });
      if (r.error) throw r.error;
      S.done = true; lsSet(KEY, null);
      renderDone(); window.scrollTo(0, 0);
    } catch (ex) {
      console.warn('brief send failed', ex);
      msg.textContent = T('failed');
      btn.disabled = false; btn.textContent = T('send');
      // Se o id já foi usado (envio anterior completou no banco), gera outro na próxima tentativa.
      if (/invalid brief id/i.test((ex && ex.message) || '')) { delete S.a._id; S.files.forEach(function (f) { f.done = false; }); save(); }
    }
    S.sending = false;
  }

  function renderDone() {
    $('#tag').textContent = T('tag');
    var bar = $('#prog'); if (bar) bar.style.width = '100%';
    $('#root').innerHTML = '<div class="bf-done"><div class="card"><div class="k">' + esc(T('doneK')) + '</div><h1>' + esc(T('doneH')) + '</h1><p>' + esc(T('doneP')) + '</p>' +
      '<a class="btn" href="/">' + esc(T('doneBack')) + '</a></div></div>';
  }

  var toastTimer;
  function toast(m) { var el = $('#toast'); el.textContent = m; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 4200); }

  initLang();
  render();
})();
