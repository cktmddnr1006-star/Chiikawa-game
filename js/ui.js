/* ==========================================================================
   ui.js — 화면 전환 · 모달 · 토스트 · HUD · 작은 효과들
   ========================================================================== */
(function (CK) {
  'use strict';

  var UI = {};
  CK.Screens = CK.Screens || {};
  var current = null;
  var modalEl = null;
  var toastTimer = [];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  UI.$ = $;
  UI.$$ = $$;

  UI.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  UI.label = function (t) {
    return ({ day: '아침', sunset: '노을', night: '밤' })[t] || '아침';
  };

  /* ------------------------------ HUD ------------------------------ */
  UI.syncHud = function () {
    var S = CK.State.get();
    if (!S) return;
    var coins = $('#hudCoins');
    if (coins) coins.textContent = CK.F.fmt(S.coins);
    var day = $('#hudDay');
    if (day) day.textContent = S.day + '일차';
    var time = $('#hudTime');
    if (time) time.textContent = UI.label(S.time);
  };

  /* ------------------------------ 토스트 ------------------------------ */
  UI.toast = function (text, icon) {
    var root = $('#toastRoot');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast';
    var ico = icon && CK.Art.has(icon) ? CK.Art.icon(icon, 20) : (icon === 'heart' ? CK.Art.icon('heart', 20) : CK.Art.icon('sparkle', 20));
    el.innerHTML = '<span class="toast-ico">' + ico + '</span><span class="toast-txt">' + UI.esc(text) + '</span>';
    root.appendChild(el);
    while (root.children.length > 3) root.removeChild(root.firstChild);
    requestAnimationFrame(function () { el.classList.add('on'); });
    var t = setTimeout(function () {
      el.classList.remove('on');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, 2400);
    toastTimer.push(t);
  };

  /* ------------------------------ 모달 ------------------------------ */
  UI.modal = function (opts) {
    UI.closeModal(true);
    var root = $('#modalRoot');
    if (!root) return;
    modalEl = document.createElement('div');
    modalEl.className = 'modal-card ' + (opts.cls || '');
    var actions = '';
    if (opts.buttons && opts.buttons.length) {
      actions = '<div class="modal-actions">' + opts.buttons.map(function (b, i) {
        return '<button class="btn ' + (b.primary ? 'btn-primary' : 'btn-ghost') + '" data-mbtn="' + i + '">' + UI.esc(b.label) + '</button>';
      }).join('') + '</div>';
    }
    modalEl.innerHTML =
      '<div class="modal-grip"></div>' +
      (opts.title ? '<h3 class="modal-title">' + opts.title + '</h3>' : '') +
      (opts.sub ? '<p class="modal-sub">' + opts.sub + '</p>' : '') +
      '<div class="modal-body">' + (opts.body || '') + '</div>' + actions;
    root.innerHTML = '';
    root.appendChild(modalEl);
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { modalEl.classList.add('on'); });

    (opts.buttons || []).forEach(function (b, i) {
      var btn = modalEl.querySelector('[data-mbtn="' + i + '"]');
      if (!btn) return;
      btn.addEventListener('click', function () {
        if (CK.Audio) CK.Audio.sfx('tap');
        if (b.close !== false) UI.closeModal();
        if (b.cb) b.cb();
      });
    });

    root.addEventListener('click', function (e) {
      if (e.target === root) UI.closeModal();
    }, { once: true });

    var closeBtn = modalEl.querySelector('[data-close]');
    if (closeBtn) closeBtn.addEventListener('click', function () { UI.closeModal(); });
  };

  UI.closeModal = function (silent) {
    var root = $('#modalRoot');
    if (!root) return;
    if (!silent && modalEl) {
      modalEl.classList.remove('on');
    }
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    modalEl = null;
  };

  UI.confirm = function (title, text, okLabel, cb) {
    UI.modal({
      title: title,
      body: '<p class="confirm-text">' + text + '</p>',
      buttons: [
        { label: '취소' },
        { label: okLabel || '좋아요', primary: true, cb: cb }
      ]
    });
  };

  /* ------------------------------ 화면 전환 ------------------------------ */
  UI.go = function (name, opts) {
    var view = $('#view');
    if (!view) return;
    if (current && CK.Screens[current] && CK.Screens[current].destroy) {
      try { CK.Screens[current].destroy(); } catch (e) {}
    }
    UI.closeModal(true);
    current = name;
    var scr = CK.Screens[name];
    if (!scr) return;
    view.scrollTop = 0;
    view.innerHTML = '';
    var section = document.createElement('section');
    section.className = 'screen screen-' + name;
    section.setAttribute('data-screen', name);
    view.appendChild(section);
    scr.render(section, opts || {});
    $$('.nav-btn').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-nav') === name);
    });
    UI.syncHud();
  };

  UI.current = function () { return current; };

  /* ------------------------------ 이펙트 ------------------------------ */
  var cv, cx2d, parts = [], raf = null;

  function sizeCanvas() {
    if (!cv) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = window.innerWidth * dpr;
    cv.height = window.innerHeight * dpr;
    cv.style.width = window.innerWidth + 'px';
    cv.style.height = window.innerHeight + 'px';
    cx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  UI.initFx = function () {
    cv = $('#fx');
    if (!cv) return;
    cx2d = cv.getContext('2d');
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);
  };

  function loop() {
    if (!cx2d) return;
    cx2d.clearRect(0, 0, window.innerWidth, window.innerHeight);
    parts = parts.filter(function (p) { return p.life > 0; });
    parts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life -= 1; p.rot += p.vr;
      cx2d.save();
      cx2d.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      cx2d.translate(p.x, p.y); cx2d.rotate(p.rot);
      cx2d.fillStyle = p.color;
      if (p.shape === 'heart') {
        cx2d.beginPath();
        cx2d.arc(-p.s * 0.28, 0, p.s * 0.42, 0, Math.PI * 2);
        cx2d.arc(p.s * 0.28, 0, p.s * 0.42, 0, Math.PI * 2);
        cx2d.moveTo(-p.s * 0.66, p.s * 0.1);
        cx2d.lineTo(0, p.s * 0.9);
        cx2d.lineTo(p.s * 0.66, p.s * 0.1);
        cx2d.fill();
      } else if (p.shape === 'star') {
        cx2d.beginPath();
        for (var i = 0; i < 5; i++) {
          var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
          var a2 = a + Math.PI / 5;
          cx2d.lineTo(Math.cos(a) * p.s, Math.sin(a) * p.s);
          cx2d.lineTo(Math.cos(a2) * p.s * 0.45, Math.sin(a2) * p.s * 0.45);
        }
        cx2d.closePath(); cx2d.fill();
      } else {
        cx2d.beginPath();
        cx2d.arc(0, 0, p.s, 0, Math.PI * 2);
        cx2d.fill();
      }
      cx2d.restore();
    });
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = null; cx2d.clearRect(0, 0, window.innerWidth, window.innerHeight); }
  }

  UI.burst = function (x, y, opts) {
    if (!cx2d) return;
    opts = opts || {};
    var n = opts.n || 12;
    var colors = opts.colors || ['#f7d774', '#f6b49b', '#a9d6bd', '#cfc2ea', '#fff'];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 1.2 + Math.random() * 3.2;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.6,
        g: 0.11, life: 40 + Math.random() * 26, maxLife: 66,
        s: 3 + Math.random() * 4, color: colors[Math.floor(Math.random() * colors.length)],
        shape: opts.shape || 'circle', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2
      });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  };

  UI.coinBurst = function (el, amount) {
    var r = el ? el.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    UI.burst(x, y, { n: 14, colors: ['#f7d774', '#ffe9a8', '#f2b95e'], shape: 'circle' });
    if (amount) UI.floatText('+' + CK.F.fmt(amount), x, y, 'gold');
  };

  UI.floatText = function (text, x, y, cls) {
    var el = document.createElement('div');
    el.className = 'float-text ' + (cls || '');
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1100);
  };

  UI.shake = function (el) {
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    setTimeout(function () { el.classList.remove('shake'); }, 420);
  };

  UI.flashHearts = function (charId) {
    var el = document.querySelector('[data-char="' + charId + '"]');
    if (!el) return;
    var r = el.getBoundingClientRect();
    UI.burst(r.left + r.width / 2, r.top + r.height * 0.35, { n: 10, shape: 'heart', colors: ['#f6a5a5', '#f8c9c9', '#fff'] });
  };

  UI.modalOpen = function () { return !$('#modalRoot').classList.contains('hidden'); };

  /* ------------------------------ 업데이트 버튼 ------------------------------ */
  UI.installUpdate = function () {
    var btn = $('#btnUpdate');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (btn.classList.contains('busy')) return;
      btn.classList.add('busy');
      if (CK.Audio) CK.Audio.sfx('select');
      UI.applyUpdate();
    });
  };

  UI.applyUpdate = async function () {
    var overlay = $('#updateOverlay');
    try { CK.State.save(true); } catch (e) {}
    if (overlay) overlay.classList.remove('hidden');
    try {
      if ('caches' in window) {
        var keys = await caches.keys();
        await Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }
      if (navigator.serviceWorker) {
        var reg = await navigator.serviceWorker.getRegistration();
        if (reg) { try { await reg.update(); } catch (e) {} }
      }
      await fetch('sw.js?ts=' + Date.now(), { cache: 'no-store' }).catch(function () {});
    } catch (e) {}
    setTimeout(function () {
      location.replace(location.pathname + '?v=' + Date.now());
    }, 520);
  };

  UI.installNav = function () {
    $$('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (CK.Audio) CK.Audio.sfx('tap');
        UI.go(b.getAttribute('data-nav'));
      });
    });
    $('#btnBook').addEventListener('click', function () { if (CK.Audio) CK.Audio.sfx('tap'); UI.go('book'); });
    $('#btnSettings').addEventListener('click', function () { if (CK.Audio) CK.Audio.sfx('tap'); UI.go('settings'); });
  };

  CK.UI = UI;

})(window.CK = window.CK || {});
