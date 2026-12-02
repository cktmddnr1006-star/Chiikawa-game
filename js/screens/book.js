/* ==========================================================================
   screens/book.js — 도감 (캐릭터 · 가구 · 라멘 · 파자마)
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;
  var tab = 'chars';

  var TABS = [
    { id: 'chars', name: '친구들' },
    { id: 'furniture', name: '가구' },
    { id: 'recipes', name: '라멘' },
    { id: 'pajamas', name: '파자마' }
  ];

  function hearts(n) {
    var out = '';
    for (var i = 0; i < 5; i++) {
      out += '<span style="color:' + (i < n ? '#f19b9b' : '#ead9c8') + '">' + CK.Art.icon('heart', 8) + '</span>';
    }
    return out;
  }

  function render() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-book');
    if (!root) return;
    var total = 0, got = 0, body = '';

    if (tab === 'chars') {
      total = CK.CHARS.length;
      got = CK.CHARS.filter(function (c) { return S.chars[c.id].met; }).length;
      body = '<div class="book-grid">' + CK.CHARS.map(function (c) {
        var met = S.chars[c.id].met;
        var h = CK.State.hearts(c.id);
        return '<div class="book-card ' + (met ? 'met' : 'locked') + '" data-char="' + c.id + '">' +
          '<div class="bc-art">' + CK.Art.char(c.id) + '</div>' +
          '<b>' + (met ? CK.UI.esc(c.name) : '???') + '</b>' +
          '<div class="bc-sub">' + (met ? c.role : '아직 만나지 못했어요') + '</div>' +
          (met ? '<div class="bc-hearts">' + hearts(h) + '</div>' : '') +
          '</div>';
      }).join('') + '</div>';
    } else if (tab === 'furniture') {
      total = CK.FURNITURE.length;
      got = CK.FURNITURE.filter(function (f) { return CK.State.ownCount(f.id) > 0; }).length;
      body = '<div class="book-grid">' + CK.FURNITURE.map(function (f) {
        var own = CK.State.ownCount(f.id) > 0;
        return '<div class="book-card ' + (own ? 'met' : 'locked') + '">' +
          '<div class="bc-art">' + (own ? CK.Art.icon(f.icon, 58) : CK.Art.icon('star', 40)) + '</div>' +
          '<b>' + (own ? CK.UI.esc(f.name) : '???') + '</b>' +
          '<div class="bc-sub">' + (own ? '포근함 +' + f.cozy : '상점에서 만나요') + '</div></div>';
      }).join('') + '</div>';
    } else if (tab === 'recipes') {
      total = CK.RECIPES.length;
      got = CK.RECIPES.filter(function (r) { return S.recipes[r.id]; }).length;
      body = '<div class="menu-list">' + CK.RECIPES.map(function (r) {
        var has = !!S.recipes[r.id];
        return '<div class="menu-item" style="' + (has ? '' : 'opacity:.6') + '">' +
          '<span class="mi-ico">' + CK.Art.icon('ramen', 30) + '</span>' +
          '<div><b>' + (has ? CK.UI.esc(r.name) : '???') + '</b><span>' + (has ? '재료 ' + r.steps.length + '가지' : '가게 Lv.' + r.lv + '에 해금') + '</span></div>' +
          '<div class="mi-steps">' + (has ? r.steps.map(function (id) {
            var ing = CK.INGREDIENTS.filter(function (x) { return x.id === id; })[0];
            return CK.Art.icon(ing.icon, 20);
          }).join('') : '<span class="tiny muted">🔒</span>') + '</div></div>';
      }).join('') + '</div>';
    } else {
      total = CK.PAJAMAS.length;
      got = CK.PAJAMAS.filter(function (p) { return CK.State.ownCount(p.id) > 0; }).length;
      body = '<div class="book-grid">' + CK.PAJAMAS.map(function (p) {
        var own = CK.State.ownCount(p.id) > 0;
        return '<div class="book-card ' + (own ? 'met' : 'locked') + '">' +
          '<div class="bc-art">' + (own ? CK.Art.icon('pajama', 54) : CK.Art.icon('star', 40)) + '</div>' +
          '<b>' + (own ? CK.UI.esc(p.name) : '???') + '</b>' +
          '<div class="bc-sub">' + (own ? p.desc : '상점에서 만나요') + '</div></div>';
      }).join('') + '</div>';
    }

    root.innerHTML =
      '<div class="row-between" style="margin:0 2px 8px">' +
        '<div><b style="font-size:17px;letter-spacing:-.4px">포근한 도감</b><div class="tiny muted">모은 추억을 한눈에</div></div>' +
        '<span class="chip peach">' + got + ' / ' + total + '</span>' +
      '</div>' +
      '<div class="book-progress"><div class="bar mint"><i style="width:' + (total ? got / total * 100 : 0) + '%"></i></div><span>' + Math.round(total ? got / total * 100 : 0) + '%</span></div>' +
      '<div class="book-tabs">' + TABS.map(function (t) {
        return '<button class="tab-btn ' + (tab === t.id ? 'on' : '') + '" data-tab="' + t.id + '" data-testid="book-tab-' + t.id + '">' + t.name + '</button>';
      }).join('') + '</div>' +
      body +
      '<p class="tiny muted" style="text-align:center;margin:16px 8px 0">' + CK.UI.esc(CK.TIPS[3]) + '</p>';

    CK.UI.$$('[data-tab]', root).forEach(function (el) {
      el.addEventListener('click', function () {
        tab = el.getAttribute('data-tab');
        CK.Audio.sfx('tap');
        render();
      });
    });
    CK.UI.$$('.book-card[data-char]', root).forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-char');
        if (!S.chars[id].met) { CK.UI.toast('아직 만나지 못한 친구예요', 'close'); return; }
        var c = CK.charById(id);
        CK.UI.modal({
          title: c.name,
          sub: c.role,
          body: '<div style="text-align:center;padding:2px 0 6px">' + CK.Art.char(id) + '</div>' +
            '<p class="confirm-text">' + CK.UI.esc(c.desc) + '</p>' +
            '<div class="chip peach" style="display:flex;justify-content:center;width:fit-content;margin:8px auto 0">마음 ' + CK.State.hearts(id) + '/5 · 선물 ' + (S.chars[id].gifts || 0) + '번</div>',
          buttons: [{ label: '닫기', primary: true }]
        });
      });
    });
  }

  CK.Screens.book = {
    render: function (root) {
      S = CK.State.get();
      render();
      CK.Audio.background('home');
    },
    destroy: function () {}
  };

})(window.CK = window.CK || {});
