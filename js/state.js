/* ==========================================================================
   state.js — 게임 상태 · 저장/불러오기 · 경제 · 친밀도
   ========================================================================== */
(function (CK) {
  'use strict';

  var S = null;
  var saveTimer = null;

  function blankChars() {
    var o = {};
    CK.CHARS.forEach(function (c) { o[c.id] = { aff: 0, gifts: 0, met: false }; });
    return o;
  }

  function defaultState() {
    var chars = blankChars();
    ['chiikawa', 'hachiware', 'usagi', 'momonga'].forEach(function (id) { chars[id].met = true; });
    return {
      v: 1,
      day: 1,
      time: 'day',
      coins: 180,
      chars: chars,
      owned: {},
      placed: {},
      gear: { weapon: null, charm: null, pochette: null },
      pajamas: {},
      stats: {
        served: 0, wins: 0, jobs: 0, coinsEarned: 0,
        bestCombo: 0, bestWeed: 0, bestSticker: 0, battles: 0, gifts: 0
      },
      party: ['chiikawa', 'hachiware', 'usagi'],
      upgrades: {},
      area: 'meadow',
      recipes: { r_basic: true },
      diary: [],
      book: { chars: { chiikawa: true, hachiware: true, usagi: true, momonga: true }, furniture: {}, recipes: { r_basic: true }, pajamas: {} },
      settings: { bgm: true, sfx: true, vol: 0.8 },
      seen: { intro: false },
      createdAt: Date.now(),
      lastSave: Date.now()
    };
  }

  function merge(base, inc) {
    if (!inc || typeof inc !== 'object') return base;
    Object.keys(inc).forEach(function (k) {
      var v = inc[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        merge(base[k], v);
      } else if (v !== undefined) {
        base[k] = v;
      }
    });
    return base;
  }

  function normalize(s) {
    var d = defaultState();
    merge(d, s);
    CK.CHARS.forEach(function (c) {
      if (!d.chars[c.id]) d.chars[c.id] = { aff: 0, gifts: 0, met: false };
    });
    if (!Array.isArray(d.party) || !d.party.length) d.party = ['chiikawa', 'hachiware', 'usagi'];
    d.party = d.party.filter(function (id) { return CK.charById(id); }).slice(0, 3);
    while (d.party.length < 3) {
      var pick = CK.CHARS.filter(function (c) { return d.party.indexOf(c.id) < 0; })[0];
      if (!pick) break;
      d.party.push(pick.id);
    }
    if (!Array.isArray(d.diary)) d.diary = [];
    if (d.diary.length > 40) d.diary.length = 40;
    d.coins = Math.max(0, Math.floor(d.coins || 0));
    d.day = Math.max(1, Math.floor(d.day || 1));
    return d;
  }

  function load() {
    try {
      var raw = localStorage.getItem(CK.SAVE_KEY);
      if (raw) {
        S = normalize(JSON.parse(raw));
      }
    } catch (e) { /* 손상된 세이브는 새로 시작 */ }
    if (!S) S = defaultState();
    return S;
  }

  function hasSave() {
    try { return !!localStorage.getItem(CK.SAVE_KEY); } catch (e) { return false; }
  }

  function save(now) {
    if (!S) return;
    S.lastSave = Date.now();
    try { localStorage.setItem(CK.SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 저장 공간 부족 */ }
    if (now) { clearTimeout(saveTimer); saveTimer = null; }
  }

  function touch() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { save(); }, 220);
  }

  /* ------------------------------ 자원 ------------------------------ */
  function addCoins(n, silent) {
    n = Math.floor(n);
    if (!n) return 0;
    S.coins = Math.max(0, S.coins + n);
    if (n > 0) S.stats.coinsEarned += n;
    touch();
    if (!silent && CK.UI) CK.UI.syncHud();
    return S.coins;
  }

  function spend(n) {
    n = Math.floor(n);
    if (S.coins < n) return false;
    S.coins -= n;
    touch();
    if (CK.UI) CK.UI.syncHud();
    return true;
  }

  /* ------------------------------ 상점 ------------------------------ */
  function shopLevel() {
    var t = [0, 12, 35, 70, 120];
    var lv = 1;
    for (var i = 0; i < t.length; i++) if (S.stats.served >= t[i]) lv = i + 1;
    return lv;
  }

  function findItem(id) {
    var all = CK.FURNITURE.concat(CK.FOODS, CK.GEAR, CK.PAJAMAS);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function ownCount(id) { return S.owned[id] || 0; }

  function buy(id) {
    var it = findItem(id);
    if (!it) return { ok: false, why: '없는 물건이에요' };
    if (!it.stack && ownCount(id) > 0) return { ok: false, why: '이미 가지고 있어요' };
    if (S.coins < it.price) return { ok: false, why: '코인이 부족해요' };
    if (!spend(it.price)) return { ok: false, why: '코인이 부족해요' };
    S.owned[id] = (S.owned[id] || 0) + 1;
    if (it.slot) S.book.furniture[id] = true;
    if (it.kind === 'pochette') { /* 이벤트 트리거용 */ }
    var unlocked = refreshUnlocks();
    addDiary(itemLine(it));
    touch();
    return { ok: true, item: it, unlocked: unlocked };
  }

  function itemLine(it) {
    if (it.slot) return '「' + it.name + '」을(를) 들였어요. 방이 조금 더 포근해졌어요.';
    if (it.kind === 'pochette') return '「' + it.name + '」을(를) 샀어요. 포셰트 갑옷 씨가 좋아할 것 같아요.';
    if (it.kind) return '「' + it.name + '」을(를) 준비했어요.';
    if (it.icon === 'pajama') return '「' + it.name + '」을(를) 샀어요.';
    return '「' + it.name + '」을(를) 샀어요.';
  }

  function equipGear(kind, id) {
    if (!id) { S.gear[kind] = null; touch(); return true; }
    var it = findItem(id);
    if (!it || it.kind !== kind || !ownCount(id)) return false;
    S.gear[kind] = id;
    touch();
    return true;
  }

  function placeFurniture(id) {
    var it = findItem(id);
    if (!it || !it.slot || !ownCount(id)) return false;
    S.placed[it.slot] = id;
    touch();
    return true;
  }

  function clearSlot(slot) {
    delete S.placed[slot];
    touch();
  }

  function cozy() {
    var n = 0;
    Object.keys(S.placed).forEach(function (slot) {
      var it = findItem(S.placed[slot]);
      if (it && it.cozy) n += it.cozy;
    });
    return n;
  }

  function coinBonus() { return 1 + Math.min(50, cozy()) * 0.012; }

  function equipPajama(charId, id) {
    if (!id) { delete S.pajamas[charId]; touch(); return true; }
    if (!ownCount(id)) return false;
    S.pajamas[charId] = id;
    touch();
    return true;
  }

  function pajamaColor(charId) {
    var id = S.pajamas[charId];
    if (!id) return null;
    var it = findItem(id);
    return it ? it.color : null;
  }

  /* ------------------------------ 친밀도 ------------------------------ */
  function hearts(charId) {
    var c = S.chars[charId];
    return Math.min(5, Math.floor((c ? c.aff : 0) / 20));
  }

  function addAff(charId, n) {
    var c = S.chars[charId];
    if (!c) return 0;
    var before = hearts(charId);
    c.aff = Math.max(0, c.aff + n);
    var after = hearts(charId);
    touch();
    if (after > before) {
      if (CK.UI) {
        var ch = CK.charById(charId);
        CK.UI.toast(ch.name + '의 마음이 ' + after + '칸이 되었어요!', 'heart');
        CK.UI.flashHearts(charId);
      }
      if (CK.Audio) CK.Audio.sfx('levelup');
    }
    return after - before;
  }

  function gift(charId, foodId) {
    if (!ownCount(foodId)) return { ok: false, why: '그 음식이 없어요' };
    var ch = CK.charById(charId);
    var food = findItem(foodId);
    if (!ch || !food) return { ok: false, why: '선물할 수 없어요' };
    S.owned[foodId] -= 1;
    if (S.owned[foodId] <= 0) delete S.owned[foodId];
    var liked = ch.likes.indexOf(foodId) >= 0;
    var amount = liked ? 8 : 2;
    var lv = addAff(charId, amount);
    var c = S.chars[charId];
    c.gifts = (c.gifts || 0) + 1;
    S.stats.gifts += 1;
    addDiary(ch.name + '에게 ' + food.name + '을(를) 선물했어요.' + (liked ? ' 아주 좋아해요!' : ''));
    touch();
    return { ok: true, liked: liked, amount: amount, leveled: lv };
  }

  /* ------------------------------ 해금 ------------------------------ */
  function conditionMet(rule) {
    if (!rule) return true;
    switch (rule.type) {
      case 'start': return true;
      case 'served': return S.stats.served >= rule.n;
      case 'wins': return S.stats.wins >= rule.n;
      case 'jobs': return S.stats.jobs >= rule.n;
      case 'pochette': return Object.keys(S.owned).some(function (id) { var it = findItem(id); return it && it.kind === 'pochette'; });
      case 'furniture': return CK.FURNITURE.filter(function (f) { return ownCount(f.id) > 0; }).length >= rule.n;
      default: return true;
    }
  }

  function isCharUnlocked(id) {
    var c = CK.charById(id);
    return !!(c && conditionMet(c.unlock));
  }

  function refreshUnlocks() {
    var list = [];
    CK.CHARS.forEach(function (c) {
      var st = S.chars[c.id];
      if (!st) return;
      if (!st.met && conditionMet(c.unlock)) {
        st.met = true;
        S.book.chars[c.id] = true;
        list.push(c.id);
        addDiary('새로운 친구 ' + c.name + '을(를) 만났어요!');
      }
    });
    if (list.length) {
      addCoins(40 * list.length, true);
      touch();
      if (CK.UI) {
        list.forEach(function (id) {
          var c = CK.charById(id);
          CK.UI.toast('새 친구 · ' + c.name + ' (+40 코인)', 'sparkle');
        });
      }
      if (CK.Audio) CK.Audio.sfx('unlock');
    }
    return list;
  }

  function unlockRecipes() {
    var lv = shopLevel();
    CK.RECIPES.forEach(function (r) {
      if (r.lv <= lv && !S.recipes[r.id]) {
        S.recipes[r.id] = true;
        S.book.recipes[r.id] = true;
        addDiary('새 레시피 「' + r.name + '」을(를) 익혔어요!');
        if (CK.UI) CK.UI.toast('새 레시피 · ' + r.name, 'bowl');
      }
    });
    touch();
  }

  function recipes() {
    return CK.RECIPES.filter(function (r) { return S.recipes[r.id]; });
  }

  /* ------------------------------ 기록 ------------------------------ */
  function addDiary(text) {
    if (!text) return;
    S.diary.unshift({ day: S.day, time: S.time, text: text, ts: Date.now() });
    if (S.diary.length > 40) S.diary.length = 40;
    touch();
  }

  function advanceDay() {
    S.day += 1;
    S.time = 'day';
    var bonus = 30 + S.day * 5;
    addCoins(bonus, true);
    addDiary(S.day + '일차 아침이 밝았어요. 집배원이 ' + bonus + '코인을 두고 갔어요.');
    touch();
    return { day: S.day, bonus: bonus };
  }

  /* ------------------------------ 세이브 ------------------------------ */
  function reset() {
    S = defaultState();
    try { localStorage.removeItem(CK.SAVE_KEY); } catch (e) {}
    save(true);
    return S;
  }

  function exportText() {
    return JSON.stringify(S);
  }

  function importText(text) {
    try {
      var raw = String(text || '').trim();
      if (!raw) return { ok: false, why: '세이브 코드가 비어 있어요' };
      if (raw.charAt(0) === '{' && raw.charAt(raw.length - 1) === '"') raw = raw.slice(1, -1);
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object' || typeof obj.coins !== 'number') return { ok: false, why: '세이브 형식이 아니에요' };
      S = normalize(obj);
      save(true);
      refreshUnlocks();
      if (CK.UI) CK.UI.syncHud();
      return { ok: true, day: S.day, coins: S.coins };
    } catch (e) {
      return { ok: false, why: '세이브 코드를 읽을 수 없어요' };
    }
  }

  /* ------------------------------ 전투 ------------------------------ */
  function charStats(id) {
    var c = CK.charById(id);
    if (!c) return { hp: 100, atk: 10, def: 5 };
    var g = S.gear;
    var bonus = { hp: 0, atk: 0, def: 0 };
    ['weapon', 'charm', 'pochette'].forEach(function (k) {
      var it = g[k] ? findItem(g[k]) : null;
      if (it) { bonus.hp += it.hp || 0; bonus.atk += it.atk || 0; bonus.def += it.def || 0; }
    });
    return {
      hp: c.stats.hp + bonus.hp,
      atk: c.stats.atk + bonus.atk,
      def: c.stats.def + bonus.def
    };
  }

  function party() {
    return S.party.slice();
  }

  function setParty(list) {
    var clean = [];
    list.forEach(function (id) {
      if (CK.charById(id) && isCharUnlocked(id) && clean.indexOf(id) < 0) clean.push(id);
    });
    if (clean.length < 1) return false;
    S.party = clean.slice(0, 3);
    touch();
    return true;
  }

  /* ------------------------------ 공개 ------------------------------ */
  CK.State = {
    load: load, save: save, touch: touch, reset: reset,
    hasSave: hasSave,
    get: function () { return S; },
    addCoins: addCoins, spend: spend,
    shopLevel: shopLevel, buy: buy, ownCount: ownCount, findItem: findItem,
    equipGear: equipGear, placeFurniture: placeFurniture, clearSlot: clearSlot,
    cozy: cozy, coinBonus: coinBonus, equipPajama: equipPajama, pajamaColor: pajamaColor,
    hearts: hearts, addAff: addAff, gift: gift,
    isCharUnlocked: isCharUnlocked, refreshUnlocks: refreshUnlocks,
    unlockRecipes: unlockRecipes, recipes: recipes,
    addDiary: addDiary, advanceDay: advanceDay,
    exportText: exportText, importText: importText,
    charStats: charStats, party: party, setParty: setParty,
    _default: defaultState
  };

})(window.CK = window.CK || {});
