/* ==========================================================================
   screens/home.js — 내 방 (힐링 홈 · 꾸미기 · 선물 · 잠자기)
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;
  var timers = [];
  var decorating = false;

  var SPOTS = [
    { l: 24, b: 12, size: 'big' },
    { l: 54, b: 23, size: '' },
    { l: 79, b: 12, size: '' },
    { l: 39, b: 47, size: 'small' },
    { l: 69, b: 43, size: 'small' }
  ];

  var SLOTS = {
    rug: { l: 50, b: 13, label: '러그' },
    floor: { l: 17, b: 8, label: '바닥' },
    table: { l: 77, b: 31, label: '탁자' },
    shelf: { l: 88, b: 49, label: '선반' },
    wall: { l: 28, b: 63, label: '벽' },
    ceiling: { l: 50, b: 89, label: '천장' }
  };

  function bgFor(time) {
    return time === 'night' ? 'assets/bg-room-night.webp' : time === 'sunset' ? 'assets/bg-room-sunset.webp' : 'assets/bg-room-day.webp';
  }

  function visibleChars() {
    var met = CK.CHARS.filter(function (c) { return S.chars[c.id].met; });
    var main = met.filter(function (c) { return ['chiikawa', 'hachiware', 'usagi'].indexOf(c.id) >= 0; });
    var rest = met.filter(function (c) { return ['chiikawa', 'hachiware', 'usagi'].indexOf(c.id) < 0; });
    if (rest.length) {
      var start = (S.day - 1) % rest.length;
      for (var i = 0; i < 2 && i < rest.length; i++) main.push(rest[(start + i) % rest.length]);
    }
    return main.slice(0, 5);
  }

  function showBubble(charId, text) {
    var bubble = CK.UI.$('#homeBubble');
    if (!bubble) return;
    var c = CK.charById(charId);
    bubble.innerHTML = '<b>' + CK.UI.esc(c.name) + '</b> · ' + CK.UI.esc(text);
    bubble.classList.remove('hidden');
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    clearTimeout(bubble._t);
    bubble._t = setTimeout(function () { bubble.classList.add('hidden'); }, 3200);
  }

  function renderStage(root) {
    var time = S.time;
    var chars = visibleChars();
    var stage = root.querySelector('.home-stage');
    var html = '';

    // 시간 선택
    html += '<div class="home-time">' +
      ['day', 'sunset', 'night'].map(function (t) {
        var ico = t === 'day' ? 'sun' : t === 'sunset' ? 'sunset' : 'moonui';
        return '<button class="time-chip ' + (time === t ? 'on' : '') + '" data-time="' + t + '" data-testid="time-' + t + '" aria-label="' + CK.UI.label(t) + '">' + CK.Art.icon(ico) + '</button>';
      }).join('') + '</div>';

    html += '<div class="home-cozy" title="포근함">' + CK.Art.icon('heart', 14) + '포근함 <b>' + CK.stateCozy() + '</b></div>';

    // 꾸민 가구
    Object.keys(S.placed).forEach(function (slot) {
      var id = S.placed[slot];
      var it = CK.State.findItem(id);
      var pos = SLOTS[slot];
      if (!it || !pos) return;
      html += '<div class="deco-item" style="left:' + pos.l + '%;bottom:' + pos.b + '%" data-placed="' + slot + '">' +
        CK.Art.icon(it.icon, 54) + '<span class="di-label">' + CK.UI.esc(it.name) + '</span></div>';
    });

    // 캐릭터
    chars.forEach(function (c, i) {
      var sp = SPOTS[i] || SPOTS[4];
      var pj = time === 'night' ? CK.State.pajamaColor(c.id) : null;
      html += '<div class="home-char ' + sp.size + ' ' + (decorating ? 'mute' : '') + '" data-char="' + c.id + '" data-testid="home-char-' + c.id + '" style="left:' + sp.l + '%;bottom:' + sp.b + '%">' +
        '<div class="hc-inner" style="animation-delay:' + (i * 0.43) + 's">' + CK.Art.char(c.id, { pajama: pj }) + '</div>' +
        '<span class="hc-name">' + CK.UI.esc(c.name) + '</span></div>';
    });

    // 꾸미기 슬롯
    if (decorating) {
      Object.keys(SLOTS).forEach(function (slot) {
        var pos = SLOTS[slot];
        var placed = S.placed[slot];
        if (placed) return;
        html += '<button class="deco-slot" data-slot="' + slot + '" style="left:' + pos.l + '%;bottom:' + pos.b + '%" data-testid="slot-' + slot + '">' +
          '<span>+</span><span class="ds-label">' + pos.label + '</span></button>';
      });
    }

    html += '<div id="homeBubble" class="char-bubble hidden"></div>';

    stage.innerHTML = html;

    // 이벤트
    CK.UI.$$('.home-char', stage).forEach(function (el) {
      el.addEventListener('click', function () {
        if (decorating) return;
        CK.Audio.sfx('tap');
        openChar(el.getAttribute('data-char'));
      });
    });
    CK.UI.$$('.time-chip', stage).forEach(function (el) {
      el.addEventListener('click', function () {
        var t = el.getAttribute('data-time');
        if (t === S.time) return;
        S.time = t;
        CK.State.touch();
        CK.Audio.sfx('select');
        render();
        refreshDock();
        showBubble(t === 'night' ? 'usagi' : 'chiikawa', t === 'night' ? '밤이 되었어요. 쿨쿨…' : t === 'sunset' ? '노을이 예뻐요.' : '좋은 아침이에요!');
      });
    });
    CK.UI.$$('.deco-slot', stage).forEach(function (el) {
      el.addEventListener('click', function () {
        CK.Audio.sfx('tap');
        openSlot(el.getAttribute('data-slot'));
      });
    });
    CK.UI.$$('.deco-item', stage).forEach(function (el) {
      el.addEventListener('click', function () {
        if (!decorating) return;
        CK.Audio.sfx('tap');
        openPlaced(el.getAttribute('data-placed'));
      });
    });
  }

  function openChar(charId) {
    var c = CK.charById(charId);
    S = CK.State.get();
    var aff = S.chars[charId].aff;
    var hearts = CK.State.hearts(charId);
    var quote = c.quotes[Math.floor(Math.random() * c.quotes.length)];
    var pj = S.time === 'night' ? CK.State.pajamaColor(charId) : null;
    var hasPouch = !!(S.gear && S.gear.pochette);
    var foods = CK.FOODS.filter(function (f) { return CK.State.ownCount(f.id) > 0; });
    var pajamas = CK.PAJAMAS.filter(function (p) { return CK.State.ownCount(p.id) > 0; });

    var giftHtml = foods.length ? '<div class="gift-grid">' + foods.map(function (f) {
      var cnt = CK.State.ownCount(f.id);
      var liked = c.likes.indexOf(f.id) >= 0;
      return '<button class="gift-btn" data-gift="' + f.id + '" data-testid="gift-' + f.id + '">' +
        CK.Art.icon(f.icon, 26) + '<span>' + CK.UI.esc(f.name) + (liked ? ' ♥' : '') + '</span><span class="cnt">×' + cnt + '</span></button>';
    }).join('') + '</div>' : '<p class="empty">선물할 음식이 없어요.<br>상점에서 먹거리를 사 와 보세요.</p>';

    var pjHtml = pajamas.length ? '<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">' +
      '<button class="chip ' + (!S.pajamas[charId] ? 'peach' : '') + '" data-pj="">벗기</button>' +
      pajamas.map(function (p) {
        return '<button class="chip ' + (S.pajamas[charId] === p.id ? 'peach' : '') + '" data-pj="' + p.id + '">' + CK.Art.icon('pajama', 14) + CK.UI.esc(p.name) + '</button>';
      }).join('') + '</div>' : '';

    var body =
      '<div class="char-hero">' +
        '<div class="ch-art">' + CK.Art.char(charId, { pajama: pj, pouch: hasPouch }) + '</div>' +
        '<div class="ch-info">' +
          '<h4>' + CK.UI.esc(c.name) + '</h4>' +
          '<div class="ch-role">' + CK.UI.esc(c.role) + ' · ' + hearts + '/5 ♥</div>' +
          '<div class="aff-line">' +
            '<span class="heart-row">' + heartIcons(hearts) + '</span>' +
          '</div>' +
          '<div class="bar" style="margin-top:5px"><i style="width:' + Math.min(100, (aff % 20) * 5 + (hearts >= 5 ? 100 : 0)) + '%"></i></div>' +
          '<div class="ch-quote">“' + CK.UI.esc(quote) + '”</div>' +
        '</div>' +
      '</div>' +
      '<p class="tiny muted" style="margin:2px 4px 0">' + CK.UI.esc(c.desc) + '</p>' +
      '<div class="gift-title">선물하기 <span class="tiny muted">(좋아하는 음식은 마음 +8)</span></div>' +
      giftHtml +
      (pjHtml ? '<div class="gift-title">파자마</div>' + pjHtml : '');

    CK.UI.modal({
      title: '',
      body: body,
      buttons: [{ label: '닫기' }]
    });

    var card = CK.UI.$('#modalRoot .modal-card');
    CK.UI.$$('[data-gift]', card).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var res = CK.State.gift(charId, btn.getAttribute('data-gift'));
        if (!res.ok) { CK.UI.toast(res.why, 'close'); return; }
        CK.Audio.sfx(res.liked ? 'correct' : 'tap');
        var r = btn.getBoundingClientRect();
        CK.UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: res.liked ? 12 : 6, shape: 'heart', colors: ['#f6a5a5', '#f8c9c9', '#ffe0d5'] });
        CK.UI.toast(res.liked ? '아주 좋아해요! 마음 +' + res.amount : '고마워요. 마음 +' + res.amount, 'heart');
        openChar(charId);
      });
    });
    CK.UI.$$('[data-pj]', card).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-pj');
        CK.State.equipPajama(charId, id || null);
        CK.Audio.sfx('select');
        CK.UI.toast(id ? '파자마를 입혔어요. 밤에 보여 줄게요!' : '파자마를 벗겼어요.', 'sparkle');
        openChar(charId);
      });
    });
  }

  function heartIcons(n) {
    var out = '';
    for (var i = 0; i < 5; i++) out += '<span class="' + (i < n ? '' : 'off') + '">' + CK.Art.icon('heart', 14) + '</span>';
    return out;
  }

  function openSlot(slot) {
    S = CK.State.get();
    var list = CK.FURNITURE.filter(function (f) { return f.slot === slot && CK.State.ownCount(f.id) > 0; });
    var label = SLOTS[slot].label;
    if (!list.length) {
      CK.UI.modal({
        title: label + ' 자리',
        body: '<p class="empty">이 자리에 놓을 가구가 없어요.<br>상점에서 가구를 들여 보세요.</p>',
        buttons: [{ label: '상점 가기', primary: true, cb: function () { CK.UI.go('shop'); } }, { label: '닫기' }]
      });
      return;
    }
    var body = '<div class="gift-grid" style="grid-template-columns:repeat(3,1fr)">' + list.map(function (f) {
      var placed = S.placed[slot] === f.id;
      return '<button class="gift-btn" data-pick="' + f.id + '" style="min-height:92px">' + CK.Art.icon(f.icon, 40) +
        '<span>' + CK.UI.esc(f.name) + '</span><span class="cnt">' + (placed ? '놓여 있음' : '포근함 +' + f.cozy) + '</span></button>';
    }).join('') + '</div>';
    CK.UI.modal({
      title: label + ' 꾸미기',
      body: body,
      buttons: [{ label: '닫기' }]
    });
    var card = CK.UI.$('#modalRoot .modal-card');
    CK.UI.$$('[data-pick]', card).forEach(function (btn) {
      btn.addEventListener('click', function () {
        CK.State.placeFurniture(btn.getAttribute('data-pick'));
        CK.Audio.sfx('correct');
        CK.UI.toast('방이 조금 더 포근해졌어요.', 'heart');
        CK.UI.closeModal();
        render(S.seen.homeHint ? null : null);
        refreshDock();
      });
    });
  }

  function openPlaced(slot) {
    var id = S.placed[slot];
    var it = CK.State.findItem(id);
    if (!it) return;
    CK.UI.modal({
      title: it.name,
      sub: '포근함 +' + it.cozy,
      body: '<div style="text-align:center;padding:6px 0 10px">' + CK.Art.icon(it.icon, 92) + '</div><p class="confirm-text">' + CK.UI.esc(it.desc || '') + '</p>',
      buttons: [
        { label: '치우기', cb: function () {
          CK.State.clearSlot(slot);
          CK.UI.toast('가구를 치웠어요.', 'sparkle');
          render();
          refreshDock();
        } },
        { label: '그대로 두기', primary: true }
      ]
    });
  }

  function openDiary() {
    S = CK.State.get();
    var art = '<div style="text-align:center;margin-bottom:8px"><img src="assets/mascot-usagi.webp" alt="" style="width:88px;height:88px;border-radius:50%;border:3px solid #fff;box-shadow:0 6px 16px rgba(120,90,60,.18)"></div>';
    var list = S.diary.length ? '<div class="diary-list">' + S.diary.map(function (d) {
      return '<div class="diary-item"><span class="di-day">' + d.day + '일</span><p>' + CK.UI.esc(d.text) + '</p></div>';
    }).join('') + '</div>' : '<p class="empty">아직 일기가 비어 있어요.<br>라멘을 만들고 알바를 해 보세요.</p>';
    CK.UI.modal({
      title: '포근한 일기장',
      sub: '함께한 순간을 모아 두었어요',
      body: art + list,
      buttons: [{ label: '닫기' }]
    });
  }

  function openSleep() {
    S = CK.State.get();
    CK.UI.modal({
      title: '오늘 하루를 마무리할까요?',
      body: '<div class="sleep-art">' + CK.Art.char('chiikawa', { pajama: CK.State.pajamaColor('chiikawa') }) + '</div>' +
        '<p class="confirm-text">잠들면 ' + (S.day + 1) + '일차 아침이 찾아오고,<br>작은 선물이 문 앞에 놓여요.</p>',
      buttons: [
        { label: '아직은 더 놀래요' },
        { label: '잘 자요!', primary: true, cb: function () {
          var res = CK.State.advanceDay();
          CK.Audio.sfx('sleep');
          showSleepToast(res);
        } }
      ]
    });
  }

  function showSleepToast(res) {
    CK.UI.toast(res.day + '일차 아침! +' + res.bonus + ' 코인', 'sun');
    CK.State.get().seen.homeHint = true;
    setTimeout(function () {
      CK.UI.closeModal();
      render();
      refreshDock();
      CK.Audio.background('home');
      var r = CK.UI.$('.home-cozy');
      if (r) CK.UI.burst(window.innerWidth / 2, window.innerHeight * 0.4, { n: 18, shape: 'star', colors: ['#ffe08a', '#fff', '#f7c9b8'] });
    }, 300);
  }

  function refreshDock() {
    var dock = CK.UI.$('#homeDock');
    if (!dock) return;
    dock.querySelector('[data-testid="home-decorate"]').classList.toggle('primary', decorating);
    dock.querySelector('[data-testid="home-decorate"]').innerHTML = CK.Art.icon('sparkle', 16) + (decorating ? '꾸미기 끝' : '방 꾸미기');
  }

  function render() {
    S = CK.State.get();
    CK.State.refreshUnlocks();
    var root = CK.UI.$('.screen-home');
    if (!root) return;
    root.innerHTML =
      '<div class="home-bg" style="background-image:url(' + bgFor(S.time) + ')"></div>' +
      '<div class="home-stage"></div>' +
      '<div class="home-dock" id="homeDock">' +
        '<button class="dock-btn" id="btnDecorate" data-testid="home-decorate">' + CK.Art.icon('sparkle', 16) + (decorating ? '꾸미기 끝' : '방 꾸미기') + '</button>' +
        '<button class="dock-btn" id="btnSleep" data-testid="home-sleep">' + CK.Art.icon('sleep', 16) + '잠자기</button>' +
        '<button class="dock-btn" id="btnDiary" data-testid="home-diary">' + CK.Art.icon('book', 16) + '일기</button>' +
      '</div>';

    renderStage(root);

    root.querySelector('#btnDecorate').addEventListener('click', function () {
      decorating = !decorating;
      CK.Audio.sfx('tap');
      renderStage(root);
      refreshDock();
    });
    root.querySelector('#btnSleep').addEventListener('click', function () { CK.Audio.sfx('tap'); openSleep(); });
    root.querySelector('#btnDiary').addEventListener('click', function () { CK.Audio.sfx('tap'); openDiary(); });

    CK.Audio.background(S.time === 'night' ? 'night' : 'home');
  }

  function startAmbient() {
    timers.push(setInterval(function () {
      if (CK.UI.current() !== 'home') return;
      if (CK.UI.modalOpen()) return;
      var chars = visibleChars();
      if (!chars.length) return;
      var c = chars[Math.floor(Math.random() * chars.length)];
      showBubble(c.id, c.quotes[Math.floor(Math.random() * c.quotes.length)]);
    }, 11000));
  }

  CK.stateCozy = function () { return CK.State.cozy(); };

  CK.Screens.home = {
    render: function (root) {
      S = CK.State.get();
      render();
      if (!S.seen || !S.seen.homeHint) {
        setTimeout(function () {
          var st = CK.State.get();
          st.seen.homeHint = true;
          CK.State.touch();
        }, 6500);
      }
      if (!timers.length) startAmbient();
    },
    destroy: function () {
      timers.forEach(clearInterval);
      timers = [];
      decorating = false;
    },
    refresh: render
  };

})(window.CK = window.CK || {});
