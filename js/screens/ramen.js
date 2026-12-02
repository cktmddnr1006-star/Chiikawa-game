/* ==========================================================================
   screens/ramen.js — 라멘 랑 타이쿤 (주문 조합 · 콤보 · 피버)
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;
  var game = null;
  var timerId = null;

  var DURATION = 75;

  function metChars() {
    return CK.CHARS.filter(function (c) { return S.chars[c.id].met; });
  }

  function makeOrder() {
    var recs = CK.State.recipes();
    var r = recs[Math.floor(Math.random() * recs.length)] || CK.RECIPES[0];
    var steps = r.steps.slice();
    if (Math.random() < 0.22) {
      var extras = ['chashu', 'egg', 'nori', 'garlic', 'onion'];
      var ex = extras[Math.floor(Math.random() * extras.length)];
      if (steps.indexOf(ex) < 0) steps.push(ex);
    }
    return { recipe: r, steps: steps };
  }

  function start() {
    S = CK.State.get();
    var order = makeOrder();
    game = {
      timeLeft: DURATION,
      patience: 100,
      idx: 0,
      combo: 0,
      maxCombo: 0,
      coins: 0,
      served: 0,
      missed: 0,
      fever: 0,
      order: order.steps,
      recipe: order.recipe,
      customer: null,
      startAt: Date.now(),
      lastAction: Date.now(),
      over: false
    };
    pickCustomer();
    renderGame();
    timerId = setInterval(tick, 100);
    CK.Audio.background('ramen');
    CK.Audio.sfx('select');
  }

  function pickCustomer() {
    var list = metChars();
    var c = list[Math.floor(Math.random() * list.length)] || CK.CHARS[0];
    var o = makeOrder();
    game.customer = c.id;
    game.order = o.steps;
    game.recipe = o.recipe;
    game.idx = 0;
    game.patience = 100;
    game.orderStart = Date.now();
  }

  function drainRate() {
    var up = S.upgrades || {};
    var lv = up.up_seat || 0;
    return 4.6 * (1 - lv * 0.2);
  }

  function tick() {
    if (!game || game.over) return;
    game.timeLeft -= 0.1;
    if (game.timeLeft <= 0) { game.timeLeft = 0; updateHud(); finish(); return; }
    if (game.fever > 0) game.fever = Math.max(0, game.fever - 0.1);
    game.patience -= drainRate() * 0.1;
    if (game.patience <= 0) {
      game.patience = 0;
      customerLeft();
      return;
    }
    updateHud();
  }

  function customerLeft() {
    game.missed++;
    game.combo = 0;
    if (CK.UI) CK.UI.toast('손님이 가 버렸어요…', 'close');
    CK.Audio.sfx('wrong');
    var cust = document.getElementById('custArt');
    if (cust) cust.classList.remove('enter');
    game.patience = 100;
    game.idx = 0;
    setTimeout(function () {
      if (!game || game.over) return;
      pickCustomer();
      renderCustomer();
      renderOrder();
      renderBowl();
      updateHud();
    }, 620);
  }

  function tapIngredient(id) {
    if (!game || game.over) return;
    var need = game.order[game.idx];
    var btn = document.querySelector('[data-testid="ramen-ing-' + id + '"]');
    if (id === need) {
      game.idx++;
      game.patience = Math.min(100, game.patience + 2);
      game.lastAction = Date.now();
      if (btn) { btn.classList.add('good'); setTimeout(function () { btn.classList.remove('good'); }, 160); }
      CK.Audio.sfx('correct');
      if (game.idx >= game.order.length) serve();
      else { renderOrder(); renderBowl(); updateHud(); }
    } else {
      game.combo = 0;
      game.patience = Math.max(0, game.patience - 24);
      if (btn) { btn.classList.add('bad'); setTimeout(function () { btn.classList.remove('bad'); }, 320); }
      CK.Audio.sfx('wrong');
      var bubble = document.querySelector('.order-bubble');
      if (bubble) CK.UI.shake(bubble);
      updateHud();
      if (game.patience <= 0) customerLeft();
    }
  }

  function serve() {
    var steps = game.order.length;
    var elapsed = (Date.now() - game.orderStart) / 1000;
    var expect = 0.55 * steps + 1.4;
    var speed = 1 + Math.max(0, Math.min(0.5, (expect - elapsed) / expect * 0.5));
    var mult = 1 + Math.min(10, game.combo) * 0.05;
    var feverMult = game.fever > 0 ? 2 : 1;
    var broth = ((S.upgrades && S.upgrades.up_broth) || 0) * 8;
    var base = (18 + steps * 5) * (game.recipe.base || 1);
    var coins = Math.round((base + broth) * mult * feverMult * speed * CK.State.coinBonus());
    game.combo += 1;
    game.maxCombo = Math.max(game.maxCombo, game.combo);
    game.served += 1;
    game.coins += coins;
    S.stats.served += 1;
    S.stats.bestCombo = Math.max(S.stats.bestCombo || 0, game.combo);
    if (game.customer) CK.State.addAff(game.customer, 1);
    CK.State.addCoins(coins, true);
    CK.State.unlockRecipes();
    CK.State.refreshUnlocks();
    if (CK.UI) CK.UI.syncHud();

    CK.Audio.sfx('serve');
    var zone = document.getElementById('bowlZone');
    if (zone) {
      zone.classList.add('pop');
      setTimeout(function () { zone.classList.remove('pop'); }, 300);
      var r = zone.getBoundingClientRect();
      CK.UI.burst(r.left + r.width / 2, r.top + r.height * 0.6, { n: 10, colors: ['#ffe08a', '#f7c9b8', '#fff'] });
      CK.UI.floatText('+' + CK.F.fmt(coins), r.left + r.width / 2, r.top + r.height * 0.35, 'gold');
    }
    if (game.combo > 0 && game.combo % 5 === 0 && game.fever <= 0) startFever();
    game.idx = 0;
    game.patience = 100;
    setTimeout(function () {
      if (!game || game.over) return;
      pickCustomer();
      renderCustomer();
      renderOrder();
      renderBowl();
      updateHud();
    }, 520);
    updateHud();
  }

  function startFever() {
    var extra = (S.upgrades && S.upgrades.up_charm) ? 4 : 0;
    game.fever = 10 + extra;
    CK.Audio.sfx('fever');
    var band = document.createElement('div');
    band.className = 'fever-band';
    band.textContent = '피버 타임!';
    var g = document.querySelector('.ramen-game');
    if (g) {
      g.appendChild(band);
      var flash = document.createElement('div');
      flash.className = 'fever-flash';
      g.appendChild(flash);
      setTimeout(function () { band.remove(); flash.remove(); }, 1000);
    }
    CK.UI.toast('콤보 5! 피버 타임 ' + (10 + extra) + '초', 'star');
  }

  /* ------------------------------ 렌더 ------------------------------ */
  function renderIntro() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-ramen');
    if (!root) return;
    var lv = CK.State.shopLevel();
    var recs = CK.State.recipes();
    root.classList.remove('full');
    root.innerHTML =
      '<div class="ramen-hero" style="background-image:url(assets/bg-ramen.webp)">' +
        '<div class="ramen-hero-in">' +
          '<div class="rh-badges"><span class="chip peach">가게 Lv.' + lv + '</span><span class="chip mint">누적 ' + S.stats.served + '그릇</span></div>' +
          '<h2>라멘 랑</h2>' +
          '<div class="rh-sub">시사 점장과 갑옷 씨가 기다리고 있어요</div>' +
        '</div>' +
      '</div>' +
      '<div class="stat-row">' +
        '<div class="stat-box"><b>' + S.stats.served + '</b><span>지금까지 서빙</span></div>' +
        '<div class="stat-box"><b>×' + (S.stats.bestCombo || 0) + '</b><span>최고 콤보</span></div>' +
        '<div class="stat-box"><b>' + Math.round(CK.State.coinBonus() * 100) + '%</b><span>포근함 보너스</span></div>' +
      '</div>' +
      '<button class="btn btn-primary btn-lg" id="ramenStart" data-testid="ramen-start" style="margin:12px 0 4px">영업 시작! · 75초</button>' +
      '<p class="tiny muted" style="text-align:center;margin:0 0 6px">손님이 부른 순서대로 재료를 누르면 자동으로 서빙돼요</p>' +
      '<div class="section-title">' + CK.Art.icon('bowl', 19) + '오늘의 메뉴<span class="st-more">' + recs.length + '/' + CK.RECIPES.length + '</span></div>' +
      '<div class="menu-list">' + recs.map(function (r) {
        return '<div class="menu-item"><span class="mi-ico">' + CK.Art.icon('ramen', 30) + '</span>' +
          '<div><b>' + CK.UI.esc(r.name) + '</b><span>재료 ' + r.steps.length + '가지 · 기본 단가 ×' + r.base.toFixed(2) + '</span></div>' +
          '<div class="mi-steps">' + r.steps.map(function (id) {
            var ing = CK.INGREDIENTS.filter(function (x) { return x.id === id; })[0];
            return CK.Art.icon(ing.icon, 18);
          }).join('') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:12px;display:flex;gap:10px;align-items:center">' +
        '<div style="font-size:26px">' + CK.Art.icon('heart', 30) + '</div>' +
        '<div style="flex:1"><b style="font-size:12.5px">가게를 키우는 중</b><div class="tiny muted">' + nextLevelText() + '</div></div>' +
        '<button class="btn btn-sm btn-ghost" id="ramenUp">단골 만들기</button>' +
      '</div>' +
      '<div class="card" style="margin-top:10px;display:flex;gap:10px;align-items:center">' +
        '<div style="width:54px;flex:0 0 auto">' + CK.Art.char('sisa') + '</div>' +
        '<div style="flex:1"><b style="font-size:12px">시사 점장</b><div class="tiny muted" style="line-height:1.5">“손님이 기다리는 동안 마음을 담아 끓여 봐!<br>5콤보를 넘기면 피버 타임이야.”</div></div>' +
      '</div>' +
      '<p class="tiny muted" style="text-align:center;margin:12px 8px 0">' + CK.UI.esc(CK.TIPS[1]) + '</p>';

    root.querySelector('#ramenStart').addEventListener('click', function () {
      CK.Audio.init();
      start();
    });
    root.querySelector('#ramenUp').addEventListener('click', function () {
      CK.UI.confirm('단골 만들기', '가게 업그레이드는 상점의 <b>업그레이드</b> 탭에서 할 수 있어요.<br>지금 상점으로 갈까요?', '상점 가기', function () { CK.UI.go('shop', { tab: 'up' }); });
    });
  }

  function nextLevelText() {
    var t = [0, 12, 35, 70, 120];
    var lv = CK.State.shopLevel();
    if (lv >= 5) return '가게가 최고 레벨이에요!';
    return '다음 레벨까지 ' + (t[lv] - S.stats.served) + '그릇 남았어요';
  }

  function renderGame() {
    var root = CK.UI.$('.screen-ramen');
    if (!root) return;
    root.classList.add('full');
    root.innerHTML =
      '<div class="ramen-game" style="background-image:url(assets/bg-ramen.webp)">' +
        '<div class="rg-top">' +
          '<button class="rg-quit" id="rgQuit" data-testid="ramen-quit" aria-label="그만두기">' + CK.Art.icon('close', 17) + '</button>' +
          '<div class="rg-meter">' + CK.Art.icon('clockui', 16) +
            '<div class="bar butter" id="rgTimeBar"><i style="width:100%"></i></div>' +
            '<span class="rg-timer" id="rgTimer" data-testid="ramen-timer">75</span>' +
          '</div>' +
          '<div class="rg-combo" id="rgCombo" data-testid="ramen-combo">×1</div>' +
        '</div>' +
        '<div class="rg-stage">' +
          '<div class="rg-customer">' +
            '<div class="customer-art enter" id="custArt"></div>' +
            '<div class="order-wrap">' +
              '<div class="order-bubble">' +
                '<div class="order-name" id="orderName">주문</div>' +
                '<div class="order-icons" id="orderIcons"></div>' +
                '<div class="patience"><span class="pico">' + CK.Art.icon('heart', 14) + '</span><div class="bar" id="patienceBar"><i style="width:100%"></i></div></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="bowl-zone" id="bowlZone"><div class="bowl-shadow"></div></div>' +
        '</div>' +
        '<div class="ing-grid" id="ingGrid">' + CK.INGREDIENTS.map(function (ing) {
          return '<button class="ing-btn" data-ing="' + ing.id + '" data-testid="ramen-ing-' + ing.id + '">' +
            CK.Art.icon(ing.icon, 28) + '<span>' + ing.name + '</span></button>';
        }).join('') + '</div>' +
      '</div>';

    CK.UI.$('#ingGrid', root).addEventListener('click', function (e) {
      var b = e.target.closest('[data-ing]');
      if (b) tapIngredient(b.getAttribute('data-ing'));
    });
    CK.UI.$('#rgQuit', root).addEventListener('click', function () {
      CK.UI.confirm('영업을 마감할까요?', '지금까지 번 코인은 그대로 쌓여요.', '마감하기', function () { finish(); });
    });

    renderCustomer();
    renderOrder();
    renderBowl();
    updateHud();
  }

  function renderCustomer() {
    var el = document.getElementById('custArt');
    if (!el || !game) return;
    var c = CK.charById(game.customer);
    el.innerHTML = CK.Art.char(game.customer);
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
    var nameEl = document.getElementById('orderName');
    if (nameEl) nameEl.textContent = c.name + '의 주문';
  }

  function renderOrder() {
    var wrap = document.getElementById('orderIcons');
    if (!wrap || !game) return;
    wrap.innerHTML = game.order.map(function (id, i) {
      var ing = CK.INGREDIENTS.filter(function (x) { return x.id === id; })[0];
      var cls = i < game.idx ? 'done' : (i === game.idx ? 'next' : '');
      return (i ? '<span class="oi-arrow">›</span>' : '') + '<span class="oi ' + cls + '" data-oi="' + i + '">' + CK.Art.icon(ing.icon, 22) + '</span>';
    }).join('');
  }

  function renderBowl() {
    var zone = document.getElementById('bowlZone');
    if (!zone || !game) return;
    var layers = game.order.slice(0, game.idx);
    zone.innerHTML = '<div class="bowl-shadow"></div>' + CK.Art.bowl(layers) +
      '<span class="bowl-hint">' + (game.idx ? game.idx + '/' + game.order.length + ' 재료' : '그릇 준비') + '</span>';
  }

  function updateHud() {
    if (!game) return;
    var timer = document.getElementById('rgTimer');
    if (timer) timer.textContent = Math.ceil(game.timeLeft);
    var tb = document.querySelector('#rgTimeBar > i');
    if (tb) tb.style.width = Math.max(0, game.timeLeft / DURATION * 100) + '%';
    var combo = document.getElementById('rgCombo');
    if (combo) {
      combo.textContent = '콤보 ' + game.combo + (game.fever > 0 ? ' 🔥' : '');
      combo.classList.toggle('hot', game.fever > 0);
    }
    var pb = document.getElementById('patienceBar');
    if (pb) {
      pb.firstElementChild.style.width = Math.max(0, game.patience) + '%';
      pb.classList.toggle('warn', game.patience < 55 && game.patience >= 28);
      pb.classList.toggle('danger', game.patience < 28);
    }
  }

  /* ------------------------------ 종료 ------------------------------ */
  function finish() {
    if (!game || game.over) return;
    game.over = true;
    clearInterval(timerId);
    timerId = null;
    S = CK.State.get();
    S.stats.bestCombo = Math.max(S.stats.bestCombo || 0, game.maxCombo);
    if (game.served > 0) {
      CK.State.addDiary('라멘 랑에서 ' + game.served + '그릇을 서빙했어요. 최고 콤보 ×' + game.maxCombo + ', ' + game.coins + '코인.');
    }
    CK.State.refreshUnlocks();
    CK.State.unlockRecipes();
    CK.State.save();
    var summary = { served: game.served, coins: game.coins, maxCombo: game.maxCombo, missed: game.missed, lv: CK.State.shopLevel() };
    game = null;
    CK.Audio.background('home');
    CK.Audio.sfx('win');
    showResult(summary);
  }

  function showResult(r) {
    var root = CK.UI.$('.screen-ramen');
    if (root) {
      root.classList.remove('full');
      root.innerHTML =
        '<div class="ramen-result" style="padding-top:calc(var(--hud-h) + 6px)">' +
          '<img class="rr-bowl" src="assets/ramen-bowl.webp" alt="라멘 한 그릇">' +
          '<h3>영업 끝!</h3>' +
          '<div class="tiny muted">오늘도 정성껏 끓였어요</div>' +
          '<div class="rr-coins" style="margin-top:8px">+' + CK.F.fmt(r.coins) + '<span style="font-size:14px"> 코인</span></div>' +
          '<div class="rr-stats">' +
            '<div class="rr-stat"><b>' + r.served + '</b><span>서빙한 그릇</span></div>' +
            '<div class="rr-stat"><b>×' + r.maxCombo + '</b><span>최고 콤보</span></div>' +
            '<div class="rr-stat"><b>' + r.missed + '</b><span>놓친 손님</span></div>' +
          '</div>' +
          '<div class="card" style="text-align:left;display:flex;gap:10px;align-items:center">' +
            '<div style="flex:1"><b style="font-size:12.5px">가게 Lv.' + r.lv + '</b><div class="tiny muted">' + nextLevelText() + '</div></div>' +
            '<button class="btn btn-sm btn-sun" id="againBtn">한 번 더!</button>' +
          '</div>' +
          '<div class="row" style="margin-top:12px;gap:8px">' +
            '<button class="btn btn-ghost btn-block" id="toIntro">가게로 돌아가기</button>' +
            '<button class="btn btn-primary btn-block" id="toShop">상점 가기</button>' +
          '</div>' +
        '</div>';
      root.querySelector('#againBtn').addEventListener('click', start);
      root.querySelector('#toIntro').addEventListener('click', function () { renderIntro(); });
      root.querySelector('#toShop').addEventListener('click', function () { CK.UI.go('shop'); });
    } else {
      renderIntro();
      CK.UI.modal({
        title: '영업 끝!',
        body: '<p class="confirm-text">' + r.served + '그릇 서빙 · +' + CK.F.fmt(r.coins) + '코인<br>최고 콤보 ×' + r.maxCombo + '</p>',
        buttons: [{ label: '좋아요', primary: true }]
      });
    }
  }

  CK.Ramen = {
    start: start,
    finish: finish,
    state: function () { return game; },
    tap: tapIngredient,
    DURATION: DURATION
  };

  CK.Screens.ramen = {
    render: function (root) {
      S = CK.State.get();
      if (!S.upgrades) S.upgrades = {};
      renderIntro();
    },
    destroy: function () {
      if (timerId) clearInterval(timerId);
      timerId = null;
      if (game && !game.over) {
        // 화면을 떠나도 번 코인과 기록은 유지
        S = CK.State.get();
        S.stats.bestCombo = Math.max(S.stats.bestCombo || 0, game.maxCombo);
        CK.State.save();
        game = null;
      }
      game = null;
    }
  };

})(window.CK = window.CK || {});
