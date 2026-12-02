/* ==========================================================================
   screens/battle.js — 가벼운 토벌 (들판 · 숲 · 동굴)
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;
  var B = null;
  var autoId = null;
  var turnId = null;

  var AREA_NAMES = { meadow: '꽃피는 들판', forest: '수런수런 숲', cave: '반짝반짝 동굴' };

  function roll(min, max) { return min + Math.random() * (max - min); }
  function crit() { return Math.random() < 0.12; }

  /* ------------------------------ 인트로 ------------------------------ */
  function renderIntro() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-battle');
    if (!root || B) return;
    root.classList.remove('full');
    var areaId = S.area || 'meadow';
    var unlocked = CK.CHARS.filter(function (c) { return S.chars[c.id].met; });
    var party = S.party.slice();

    root.innerHTML =
      '<div class="section-title" style="margin-top:2px">' + CK.Art.icon('sword', 19) + '어디로 갈까요?<span class="st-more">승리 ' + S.stats.wins + '회</span></div>' +
      '<div class="area-list">' + CK.AREAS.map(function (a) {
        return '<button class="area-card ' + (areaId === a.id ? 'on' : '') + '" data-area="' + a.id + '" data-testid="battle-area-' + a.id + '" style="background-image:url(assets/' + a.bg + '.webp)">' +
          '<div class="ac-in"><h3>' + a.name + '</h3><p>' + a.desc + '</p><span class="chip">권장 Lv.' + a.lv + '</span></div>' +
          '<div class="ac-boss">' + CK.Art.enemy(a.enemies[a.enemies.length - 1].id) + '</div></button>';
      }).join('') + '</div>' +

      '<div class="section-title">' + CK.Art.icon('heart', 19) + '함께 갈 친구 <span class="st-more">' + party.length + '/3</span></div>' +
      '<div class="party-pick" id="partyPick">' + unlocked.map(function (c) {
        var idx = party.indexOf(c.id);
        var st = CK.State.charStats(c.id);
        return '<button class="pp-card ' + (idx >= 0 ? 'on' : '') + '" data-pick="' + c.id + '" data-testid="party-' + c.id + '">' +
          (idx >= 0 ? '<span class="pp-order">' + (idx + 1) + '</span>' : '') +
          '<div class="pp-art">' + CK.Art.char(c.id) + '</div><b>' + c.name + '</b>' +
          '<span class="tiny muted">' + st.hp + '/' + st.atk + '</span></button>';
      }).join('') + '</div>' +

      '<div class="card" style="display:flex;align-items:center;gap:9px;margin-bottom:10px">' +
        '<div style="flex:1"><b style="font-size:12px">파티 공격력</b><div class="tiny muted">장비로 더 강해질 수 있어요</div></div>' +
        '<div style="font-size:20px;font-weight:900;color:#b58248">' + party.reduce(function (n, id) { return n + CK.State.charStats(id).atk; }, 0) + '</div>' +
      '</div>' +
      '<button class="btn btn-primary btn-lg" id="battleStart" data-testid="battle-start">토벌 떠나기</button>' +
      '<p class="tiny muted" style="text-align:center;margin:10px 8px 0">' + CK.UI.esc(CK.TIPS[4]) + '</p>';

    CK.UI.$$('.area-card', root).forEach(function (el) {
      el.addEventListener('click', function () {
        S.area = el.getAttribute('data-area');
        CK.State.touch();
        CK.Audio.sfx('tap');
        renderIntro();
      });
    });
    CK.UI.$$('[data-pick]', root).forEach(function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-pick');
        var list = S.party.slice();
        var i = list.indexOf(id);
        if (i >= 0) list.splice(i, 1);
        else {
          if (list.length >= 3) { CK.UI.toast('세 명까지만 데려갈 수 있어요', 'close'); return; }
          list.push(id);
        }
        if (!list.length) return;
        CK.State.setParty(list);
        CK.Audio.sfx('select');
        renderIntro();
      });
    });
    root.querySelector('#battleStart').addEventListener('click', function () {
      CK.Audio.init();
      start();
    });
  }

  /* ------------------------------ 전투 시작 ------------------------------ */
  function start() {
    S = CK.State.get();
    var area = CK.areaById(S.area || 'meadow');
    var pool = area.enemies;
    var wins = S.stats.wins || 0;
    var boss = wins > 0 && wins % 4 === 0;
    var tpl = boss ? pool[pool.length - 1] : pool[Math.floor(Math.random() * (pool.length - (boss ? 0 : 1)))];
    var scale = 1 + Math.min(0.35, wins * 0.02);
    var enemy = {
      id: tpl.id,
      name: (boss ? '대왕 ' : '') + tpl.name,
      maxHp: Math.round(tpl.hp * scale * (boss ? 1.5 : 1)),
      hp: 0,
      atk: Math.round(tpl.atk * scale * (boss ? 1.15 : 1)),
      def: tpl.def,
      coin: Math.round(tpl.coin * (boss ? 2.2 : 1)),
      aff: tpl.aff,
      boss: boss
    };
    enemy.hp = enemy.maxHp;

    var party = S.party.map(function (id) {
      var st = CK.State.charStats(id);
      return { id: id, hp: st.hp, maxHp: st.hp, atk: st.atk, def: st.def };
    });
    B = { area: area.id, enemy: enemy, party: party, round: 1, gauge: 0, guard: false, busy: false, over: false, auto: false, log: '' };
    renderBattle();
    CK.Audio.background('battle');
    CK.Audio.sfx('select');
  }

  function renderBattle() {
    var root = CK.UI.$('.screen-battle');
    if (!root) return;
    root.classList.add('full');
    var a = CK.areaById(B.area);
    root.innerHTML =
      '<div class="battle-stage" style="background-image:url(assets/' + a.bg + '.webp)">' +
        '<div class="bt-top">' +
          '<div class="bt-round" id="btRound">라운드 1</div>' +
          '<button class="chip" id="btGauge" style="margin-left:4px">기합 0/30</button>' +
          '<button class="btn btn-sm btn-ghost bt-auto" id="btAuto" data-testid="battle-auto">자동 OFF</button>' +
          '<button class="rg-quit" id="btQuit" aria-label="도망가기" style="margin-left:auto">' + CK.Art.icon('close', 17) + '</button>' +
        '</div>' +
        '<div class="bt-enemy">' +
          '<div class="enemy-name" id="btEnemyName">' + CK.UI.esc(B.enemy.name) + '</div>' +
          '<div class="enemy-art" id="btEnemyArt">' + CK.Art.enemy(B.enemy.id) + '</div>' +
          '<div class="enemy-hp"><div class="bar rose"><i id="btEnemyHp" style="width:100%"></i></div><div class="eh-num" id="btEnemyNum">' + B.enemy.hp + ' / ' + B.enemy.maxHp + '</div></div>' +
        '</div>' +
        '<div class="battle-log" id="btLog">' + (B.log || '용감하게 맞서 볼까요!') + '</div>' +
        '<div class="bt-party" id="btParty">' + B.party.map(function (p, i) {
          return '<div class="bt-pc" data-pc="' + i + '" data-testid="bt-party-' + p.id + '">' +
            '<div class="pc-art">' + CK.Art.char(p.id, { pouch: !!(S.gear && S.gear.pochette) }) + '</div><b>' + CK.charById(p.id).name + '</b>' +
            '<div class="bar mint"><i style="width:' + (p.hp / p.maxHp * 100) + '%"></i></div></div>';
        }).join('') + '</div>' +
        '<div class="battle-actions">' +
          '<button class="ba-btn primary" data-act="attack" data-testid="battle-attack">' + CK.Art.icon('sword', 22) + '공격</button>' +
          '<button class="ba-btn" data-act="skill" data-testid="battle-skill">' + CK.Art.icon('star', 22) + '기술</button>' +
          '<button class="ba-btn" data-act="guard" data-testid="battle-guard">' + CK.Art.icon('heart', 22) + '방어</button>' +
          '<button class="ba-btn" data-act="run" data-testid="battle-run">' + CK.Art.icon('close', 22) + '도망</button>' +
        '</div>' +
      '</div>';

    CK.UI.$$('[data-act]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.getAttribute('data-act');
        if (act === 'run') {
          CK.UI.confirm('도망갈까요?', '싸움을 그만두고 돌아갑니다. 보상은 없어요.', '도망가기', function () { leave(); });
        } else if (act === 'skill') {
          if (B.gauge < 30) { CK.UI.toast('기합이 부족해요 (30 필요)', 'close'); return; }
          doAction('skill');
        } else {
          doAction(act);
        }
      });
    });
    root.querySelector('#btAuto').addEventListener('click', function () {
      B.auto = !B.auto;
      this.classList.toggle('on', B.auto);
      this.textContent = '자동 ' + (B.auto ? 'ON' : 'OFF');
      CK.Audio.sfx('tap');
      if (B.auto) startAuto();
      else clearInterval(autoId);
    });
    root.querySelector('#btQuit').addEventListener('click', function () {
      CK.UI.confirm('도망갈까요?', '싸움을 그만두고 돌아갑니다. 보상은 없어요.', '도망가기', function () { leave(); });
    });
  }

  function updateBattleUI() {
    if (!B) return;
    var hp = document.getElementById('btEnemyHp');
    if (hp) hp.style.width = Math.max(0, B.enemy.hp / B.enemy.maxHp * 100) + '%';
    var num = document.getElementById('btEnemyNum');
    if (num) num.textContent = Math.max(0, B.enemy.hp) + ' / ' + B.enemy.maxHp;
    var round = document.getElementById('btRound');
    if (round) round.textContent = '라운드 ' + B.round;
    var g = document.getElementById('btGauge');
    if (g) g.textContent = '기합 ' + Math.min(30, Math.floor(B.gauge)) + '/30';
    var log = document.getElementById('btLog');
    if (log) log.innerHTML = B.log;
    CK.UI.$$('.bt-pc').forEach(function (el, i) {
      var p = B.party[i];
      if (!p) return;
      var bar = el.querySelector('.bar > i');
      if (bar) bar.style.width = Math.max(0, p.hp / p.maxHp * 100) + '%';
      el.classList.toggle('down', p.hp <= 0);
    });
  }

  function startAuto() {
    clearInterval(autoId);
    autoId = setInterval(function () {
      if (!B || B.over || B.busy) return;
      if (B.gauge >= 30 && Math.random() < 0.5) doAction('skill');
      else doAction('attack');
    }, 900);
  }

  function alive() { return B.party.filter(function (p) { return p.hp > 0; }); }

  function doAction(type) {
    if (!B || B.over || B.busy) return;
    if (!alive().length) { lose(); return; }
    B.busy = true;
    B.guard = type === 'guard';
    var total = 0;
    var lines = [];

    if (type === 'skill') {
      B.gauge -= 30;
      alive().forEach(function (p) {
        var d = Math.max(5, p.atk * 1.7 - B.enemy.def * 0.4);
        total += Math.round(d);
      });
      B.log = '모두 함께 필살기! <b>' + total + '</b> 데미지!';
      B.enemy.hp -= total;
      CK.Audio.sfx('fever');
      popDamage(total, true);
    } else if (type === 'guard') {
      B.gauge = Math.min(30, B.gauge + 8);
      B.log = '몸을 웅크렸어요. 다음 공격을 반만 받아요.';
      CK.Audio.sfx('correct');
    } else {
      alive().forEach(function (p) {
        var d = p.atk * roll(0.85, 1.15) - B.enemy.def * 0.5;
        var c = crit();
        if (c) d *= 1.6;
        d = Math.max(3, Math.round(d));
        total += d;
        if (c) lines.push('크리티컬!');
      });
      B.enemy.hp -= total;
      B.gauge = Math.min(30, B.gauge + 11);
      B.log = (lines.length ? '<b class="dmg-crit">' + lines[0] + '</b> ' : '') + '공격! <b>' + total + '</b> 데미지';
      CK.Audio.sfx('hit');
      popDamage(total, lines.length > 0);
    }

    var ea = document.getElementById('btEnemyArt');
    if (ea) { ea.classList.remove('hit'); void ea.offsetWidth; ea.classList.add('hit'); }
    updateBattleUI();

    if (B.enemy.hp <= 0) {
      B.enemy.hp = 0;
      updateBattleUI();
      setTimeout(win, 380);
      return;
    }
    turnId = setTimeout(enemyTurn, 620);
  }

  function enemyTurn() {
    if (!B || B.over) return;
    var targets = alive();
    if (!targets.length) { lose(); return; }
    var p = targets[Math.floor(Math.random() * targets.length)];
    var d = B.enemy.atk * roll(0.8, 1.15) - p.def * 0.55;
    d = Math.max(2, Math.round(d));
    if (B.guard) d = Math.max(1, Math.round(d * 0.5));
    p.hp -= d;
    B.log = CK.UI.esc(B.enemy.name) + '의 공격! ' + CK.charById(p.id).name + '이(가) ' + d + '만큼 아파요';
    CK.Audio.sfx('hurt');
    var idx = B.party.indexOf(p);
    var el = document.querySelector('[data-pc="' + idx + '"]');
    if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
    if (p.hp <= 0) { p.hp = 0; B.log += ' … 쓰러졌어요'; }
    updateBattleUI();
    B.round++;
    B.busy = false;
    if (!alive().length) { setTimeout(lose, 500); return; }
    updateBattleUI();
  }

  function popDamage(n, isCrit) {
    var el = document.getElementById('btEnemyArt');
    if (!el) return;
    var r = el.getBoundingClientRect();
    var d = document.createElement('div');
    d.className = 'dmg-pop' + (isCrit ? ' crit' : '');
    d.textContent = n;
    d.style.left = (r.left + r.width * (0.4 + Math.random() * 0.2)) + 'px';
    d.style.top = (r.top + r.height * 0.3) + 'px';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 850);
    CK.UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: isCrit ? 14 : 8, colors: ['#ffe08a', '#f7b49b', '#fff'] });
  }

  function win() {
    if (!B || B.over) return;
    B.over = true;
    clearInterval(autoId); autoId = null;
    clearTimeout(turnId);
    S = CK.State.get();
    var e = B.enemy;
    var coins = e.coin + Math.floor(Math.random() * 20);
    var bonus = Math.round(coins * 0.2 * Math.min(1, CK.State.cozy() / 8));
    coins += bonus;
    S.stats.wins += 1;
    S.stats.battles += 1;
    CK.State.addCoins(coins, true);
    B.party.forEach(function (p) { CK.State.addAff(p.id, e.aff); });
    var drop = null;
    var ownedFurn = CK.FURNITURE.filter(function (f) { return CK.State.ownCount(f.id) > 0; });
    var unowned = CK.FURNITURE.filter(function (f) { return CK.State.ownCount(f.id) === 0; });
    if (unowned.length && Math.random() < (e.boss ? 0.55 : 0.16)) {
      drop = unowned[Math.floor(Math.random() * unowned.length)];
      S.owned[drop.id] = 1;
      S.book.furniture[drop.id] = true;
    }
    var food = null;
    if (Math.random() < 0.4) {
      var f = CK.FOODS[Math.floor(Math.random() * CK.FOODS.length)];
      S.owned[f.id] = (S.owned[f.id] || 0) + 1;
      food = f;
    }
    CK.State.addDiary((e.boss ? '대왕 ' : '') + e.name + '을(를) 물리쳤어요! ' + coins + '코인.');
    CK.State.refreshUnlocks();
    CK.State.save();
    CK.UI.syncHud();
    CK.Audio.sfx('win');
    var results = { coins: coins, drop: drop, food: food, area: B.area, enemy: e.name, enemyId: e.id, party: B.party.map(function (p) { return p.id; }), aff: e.aff };
    B = null;
    showWin(results);
  }

  function lose() {
    if (!B || B.over) return;
    B.over = true;
    clearInterval(autoId); autoId = null;
    clearTimeout(turnId);
    S = CK.State.get();
    S.stats.battles += 1;
    CK.State.addCoins(10, true);
    CK.State.addDiary(B.enemy.name + '에게 졌어요. 다음엔 이길 수 있을 거예요.');
    CK.State.save();
    CK.UI.syncHud();
    CK.Audio.sfx('lose');
    var enemyName = B.enemy.name;
    B = null;
    var root = CK.UI.$('.screen-battle');
    if (root) {
      root.classList.remove('full');
      root.innerHTML =
        '<div style="padding-top:calc(var(--hud-h) + 14px);text-align:center">' +
          '<div style="width:130px;margin:0 auto">' + CK.Art.char('chiikawa') + '</div>' +
          '<h2 style="font-size:22px;margin:8px 0 2px">으앙, 졌어요…</h2>' +
          '<p class="tiny muted">' + CK.UI.esc(enemyName) + '은(는) 오늘도 강했어요.<br>장비를 챙기고 다시 도전해 봐요.</p>' +
          '<div class="chip butter" style="display:inline-flex;margin-top:10px">위로의 코인 +10</div>' +
          '<div class="row" style="gap:8px;margin-top:16px">' +
            '<button class="btn btn-ghost btn-block" id="loseHome">방으로</button>' +
            '<button class="btn btn-primary btn-block" id="loseAgain">다시 도전</button>' +
          '</div>' +
        '</div>';
      root.querySelector('#loseHome').addEventListener('click', function () { CK.UI.go('home'); });
      root.querySelector('#loseAgain').addEventListener('click', function () { renderIntro(); CK.UI.go('battle'); });
    }
    CK.Audio.background('home');
  }

  function leave() {
    if (!B) return;
    B.over = true;
    clearInterval(autoId); autoId = null;
    clearTimeout(turnId);
    B = null;
    CK.UI.go('battle');
    CK.Audio.background('home');
  }

  function showWin(r) {
    var root = CK.UI.$('.screen-battle');
    var dropHtml = '';
    if (r.drop) dropHtml += '<div class="menu-item" style="margin-top:8px"><span class="mi-ico">' + CK.Art.icon(r.drop.icon, 30) + '</span><div><b>희귀 가구 획득!</b><span>' + r.drop.name + '</span></div></div>';
    if (r.food) dropHtml += '<div class="menu-item" style="margin-top:6px"><span class="mi-ico">' + CK.Art.icon(r.food.icon, 30) + '</span><div><b>먹거리 획득</b><span>' + r.food.name + ' ×1</span></div></div>';
    if (!root) { renderIntro(); return; }
    root.classList.remove('full');
    root.innerHTML =
      '<div style="padding-top:calc(var(--hud-h) + 8px);text-align:center">' +
        '<div style="width:140px;margin:0 auto;filter:drop-shadow(0 8px 10px rgba(80,60,40,.2))">' + CK.Art.enemy(r.enemyId || 'e_weed') + '</div>' +
        '<h2 style="font-size:24px;margin:6px 0 0">토벌 성공!</h2>' +
        '<p class="tiny muted">' + CK.UI.esc(r.enemy) + '을(를) 물리쳤어요</p>' +
        '<div style="font-size:32px;font-weight:900;color:#c98a4b;margin:8px 0 2px">+' + CK.F.fmt(r.coins) + ' 코인</div>' +
        '<div class="row" style="justify-content:center;gap:4px;margin:2px 0 4px">' + (r.party || []).map(function (id) {
          return '<div style="width:48px">' + CK.Art.char(id) + '</div>';
        }).join('') + '</div>' +
        '<div class="tiny muted" style="margin-bottom:4px">함께한 친구들의 마음이 +' + r.aff + ' 자랐어요</div>' +
        dropHtml +
        '<div class="row" style="gap:8px;margin-top:16px">' +
          '<button class="btn btn-ghost btn-block" id="winHome">방으로</button>' +
          '<button class="btn btn-primary btn-block" id="winAgain">한 번 더</button>' +
        '</div>' +
      '</div>';
    root.querySelector('#winHome').addEventListener('click', function () { CK.UI.go('home'); });
    root.querySelector('#winAgain').addEventListener('click', function () { CK.UI.go('battle'); });
    CK.Audio.background('home');
  }

  CK.Battle = {
    start: start,
    action: doAction,
    state: function () { return B; },
    setEnemyHp: function (n) { if (B) { B.enemy.hp = n; updateBattleUI(); } }
  };

  CK.Screens.battle = {
    render: function (root) {
      S = CK.State.get();
      renderIntro();
    },
    destroy: function () {
      clearInterval(autoId); clearTimeout(turnId);
      autoId = null; turnId = null;
      B = null;
    }
  };

})(window.CK = window.CK || {});
