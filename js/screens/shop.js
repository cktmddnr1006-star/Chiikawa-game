/* ==========================================================================
   screens/shop.js — 상점 (가구 · 먹거리 · 장비 · 파자마 · 업그레이드)
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;
  var tab = 'furniture';

  var TABS = [
    { id: 'furniture', name: '가구' },
    { id: 'food', name: '먹거리' },
    { id: 'gear', name: '장비' },
    { id: 'pajama', name: '파자마' },
    { id: 'up', name: '업그레이드' }
  ];

  function gearKindName(k) {
    return k === 'weapon' ? '무기' : k === 'charm' ? '부적' : '포셰트';
  }

  function card(it, opts) {
    opts = opts || {};
    var owned = CK.State.ownCount(it.id);
    var icon = it.icon;
    var sub = it.desc || '';
    var extra = '';
    if (it.slot) extra = '포근함 +' + it.cozy;
    if (it.kind) extra = gearKindName(it.kind) + (it.atk ? ' · 공격 +' + it.atk : '') + (it.hp ? ' · 체력 +' + it.hp : '') + (it.def ? ' · 방어 +' + it.def : '');
    if (it.icon === 'pajama') extra = it.desc;
    var equipped = it.kind && S.gear[it.kind] === it.id;
    var btn;
    if (it.kind) {
      btn = equipped
        ? '<button class="btn btn-sm btn-mint" disabled>장착 중</button>'
        : owned
          ? '<button class="btn btn-sm btn-ghost" data-equip="' + it.id + '" data-kind="' + it.kind + '">장착</button>'
          : '<button class="btn btn-sm btn-primary" data-buy="' + it.id + '">사기</button>';
    } else if (it.slot) {
      btn = owned
        ? '<button class="btn btn-sm btn-ghost" data-place="' + it.id + '">놓기</button>'
        : '<button class="btn btn-sm btn-primary" data-buy="' + it.id + '">사기</button>';
    } else if (it.icon === 'pajama') {
      btn = owned ? '<span class="ic-own">보유 중</span><button class="btn btn-sm btn-ghost" data-pj-go="' + it.id + '">입히기</button>'
        : '<button class="btn btn-sm btn-primary" data-buy="' + it.id + '">사기</button>';
    } else {
      btn = '<button class="btn btn-sm btn-primary" data-buy="' + it.id + '">사기</button>';
    }
    return '<div class="item-card ' + (owned && !it.stack ? 'owned' : '') + '" data-item="' + it.id + '">' +
      '<div class="ic-top"><span class="item-ico">' + CK.Art.icon(icon, 30) + '</span><span class="ic-name">' + CK.UI.esc(it.name) + '</span></div>' +
      '<div class="ic-desc">' + CK.UI.esc(sub) + '</div>' +
      '<div class="tiny muted" style="min-height:12px">' + CK.UI.esc(extra) + '</div>' +
      '<div class="ic-bottom">' +
        (owned && it.stack ? '<span class="ic-own">×' + owned + '</span>' : '') +
        (it.price ? '<span class="ic-price">' + CK.Art.icon('coin', 13) + CK.F.fmt(it.price) + '</span>' : '') +
        btn +
      '</div></div>';
  }

  function upgradeCard(u) {
    var lv = (S.upgrades && S.upgrades[u.id]) || 0;
    var maxed = lv >= u.max;
    var price = u.price * (lv + 1);
    return '<div class="item-card" style="grid-column:span 2;flex-direction:row;align-items:center;gap:10px;padding:11px">' +
      '<span class="item-ico">' + CK.Art.icon(u.icon, 30) + '</span>' +
      '<div style="flex:1;min-width:0"><div class="ic-name">' + CK.UI.esc(u.name) + (lv ? ' Lv.' + lv : '') + '</div>' +
      '<div class="tiny muted" style="line-height:1.4">' + CK.UI.esc(u.desc) + '</div></div>' +
      (maxed ? '<span class="chip mint">최대</span>' :
        '<button class="btn btn-sm btn-primary" data-up="' + u.id + '">' + CK.Art.icon('coin', 12) + CK.F.fmt(price) + '</button>') +
      '</div>';
  }

  function render() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-shop');
    if (!root) return;
    var body = '';
    if (tab === 'food') {
      body = '<div class="shop-grid">' + CK.FOODS.map(function (f) { return card(f); }).join('') + '</div>' +
        '<p class="tiny muted" style="margin:10px 4px 0">먹거리는 캐릭터에게 선물하면 마음이 자라요. 좋아하는 음식은 +8!</p>';
    } else if (tab === 'gear') {
      body = '<div class="card" style="margin-bottom:9px"><b style="font-size:12.5px">지금 장비</b>' +
        '<div class="tiny muted" style="margin-top:4px;line-height:1.7">무기 · ' + gearName('weapon') + '<br>부적 · ' + gearName('charm') + '<br>포셰트 · ' + gearName('pochette') + '</div></div>' +
        '<div class="shop-grid">' + CK.GEAR.map(function (g) { return card(g); }).join('') + '</div>';
    } else if (tab === 'pajama') {
      body = '<div class="shop-grid">' + CK.PAJAMAS.map(function (p) { return card(p); }).join('') + '</div>' +
        '<p class="tiny muted" style="margin:10px 4px 0">산 파자마는 캐릭터를 콕 찌른 뒤 입힐 수 있어요. 밤에 입고 있으면 더 귀여워요.</p>';
    } else if (tab === 'up') {
      body = '<div class="shop-grid">' + CK.UPGRADES.map(upgradeCard).join('') + '</div>' +
        '<div class="card" style="margin-top:10px"><b style="font-size:12.5px">가게 Lv.' + CK.State.shopLevel() + '</b>' +
        '<div class="tiny muted" style="margin-top:3px">그릇을 서빙할수록 새로운 레시피가 열려요.</div></div>';
    } else {
      body = '<div class="shop-grid">' + CK.FURNITURE.map(function (f) { return card(f); }).join('') + '</div>';
    }

    root.innerHTML =
      '<div class="row-between" style="margin:0 2px 8px">' +
        '<div><b style="font-size:17px;letter-spacing:-.4px">포근포근 상점</b><div class="tiny muted">코인으로 방과 가게를 키워요</div></div>' +
        '<span class="chip butter">' + CK.Art.icon('coin', 14) + CK.F.fmt(S.coins) + '</span>' +
      '</div>' +
      '<div class="shop-tabs">' + TABS.map(function (t) {
        return '<button class="tab-btn ' + (tab === t.id ? 'on' : '') + '" data-tab="' + t.id + '" data-testid="shop-tab-' + t.id + '">' + t.name + '</button>';
      }).join('') + '</div>' +
      body;

    CK.UI.$$('[data-tab]', root).forEach(function (el) {
      el.addEventListener('click', function () {
        tab = el.getAttribute('data-tab');
        CK.Audio.sfx('tap');
        render();
      });
    });
    bindBuy(root);
  }

  function gearName(kind) {
    var id = S.gear[kind];
    if (!id) return '없음';
    var it = CK.State.findItem(id);
    return it ? it.name : '없음';
  }

  function bindBuy(root) {
    CK.UI.$$('[data-buy]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-buy');
        var res = CK.State.buy(id);
        if (!res.ok) { CK.Audio.sfx('wrong'); CK.UI.toast(res.why, 'close'); return; }
        CK.Audio.sfx('coin');
        var r = btn.getBoundingClientRect();
        CK.UI.burst(r.left + r.width / 2, r.top, { n: 8, colors: ['#ffe08a', '#f7d774'] });
        CK.UI.toast('「' + res.item.name + '」을(를) 샀어요!', 'gift');
        CK.UI.syncHud();
        render();
      });
    });
    CK.UI.$$('[data-place]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-place');
        CK.State.placeFurniture(id);
        CVplaceToast(id);
        render();
      });
    });
    CK.UI.$$('[data-equip]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        CK.State.equipGear(btn.getAttribute('data-kind'), btn.getAttribute('data-equip'));
        CK.Audio.sfx('correct');
        CK.UI.toast('장비를 장착했어요', 'sword');
        render();
      });
    });
    CK.UI.$$('[data-pj-go]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        CK.Audio.sfx('tap');
        CK.UI.toast('방에서 캐릭터를 콕 찌른 뒤 입혀 주세요', 'pajama');
        CK.UI.go('home');
      });
    });
    CK.UI.$$('[data-up]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-up');
        var u = CK.UPGRADES.filter(function (x) { return x.id === id; })[0];
        var lv = (S.upgrades && S.upgrades[id]) || 0;
        if (lv >= u.max) { CK.UI.toast('이미 최대예요', 'close'); return; }
        var price = u.price * (lv + 1);
        if (!CK.State.spend(price)) { CK.Audio.sfx('wrong'); CK.UI.toast('코인이 부족해요', 'close'); return; }
        S.upgrades[id] = lv + 1;
        CK.State.touch();
        CK.State.addDiary('가게 업그레이드 「' + u.name + '」을(를) 했어요.');
        CK.Audio.sfx('levelup');
        CK.UI.toast(u.name + ' 완료!', 'star');
        CK.UI.syncHud();
        render();
      });
    });
  }

  function CVplaceToast(id) {
    var it = CK.State.findItem(id);
    CK.Audio.sfx('correct');
    CK.UI.toast('「' + it.name + '」을(를) 방에 놓았어요', 'heart');
  }

  CK.Screens.shop = {
    render: function (root, opts) {
      S = CK.State.get();
      if (opts && opts.tab && TABS.some(function (t) { return t.id === opts.tab; })) tab = opts.tab;
      render();
      CK.Audio.background('home');
    },
    destroy: function () {}
  };

})(window.CK = window.CK || {});
