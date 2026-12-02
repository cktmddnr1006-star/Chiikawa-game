/* ==========================================================================
   screens/jobs.js — 알바 미니게임 (제초 · 스티커 붙이기)
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;
  var job = null;
  var tickId = null;
  var spawnId = null;

  function weedSVG() {
    return '<svg viewBox="0 0 70 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="35" cy="63" rx="20" ry="5" fill="#7c9a63" opacity=".25"/>' +
      '<path d="M35 62C22 50 16 36 20 24c8 4 12 14 15 30z" fill="#7fae72" stroke="#5f8a56" stroke-width="2"/>' +
      '<path d="M35 62c13-12 19-26 15-38-8 4-12 14-15 30z" fill="#94c185" stroke="#5f8a56" stroke-width="2"/>' +
      '<path d="M35 62C30 44 30 30 36 16c6 14 6 30-1 46z" fill="#a9d18e" stroke="#5f8a56" stroke-width="2"/>' +
      '<path d="M35 60C24 52 18 42 16 32" fill="none" stroke="#5f8a56" stroke-width="1.6" opacity=".5"/>' +
      '<circle cx="52" cy="56" r="3" fill="#f7d774" opacity=".9"/></svg>';
  }
  function flowerSVG() {
    return '<svg viewBox="0 0 70 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="35" cy="63" rx="14" ry="4" fill="#7c9a63" opacity=".2"/>' +
      '<path d="M35 62V36" stroke="#7fa76e" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M35 52c-8 0-11-4-11-9 6 0 10 3 11 9z" fill="#a9cf9a"/>' +
      '<circle cx="35" cy="26" r="6" fill="#f7d774"/>' +
      '<circle cx="24" cy="31" r="7" fill="#f8c2b8"/><circle cx="46" cy="31" r="7" fill="#f8c2b8"/>' +
      '<circle cx="28" cy="20" r="7" fill="#fbd5cd"/><circle cx="42" cy="20" r="7" fill="#fbd5cd"/>' +
      '<circle cx="35" cy="31" r="6.5" fill="#ffe08a" stroke="#e8b45c" stroke-width="1.6"/></svg>';
  }
  function paperSVG() {
    return '<svg viewBox="0 0 70 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M22 24l9 3 6-7 8 5 8-2 3 10 6 5-4 10 1 8-11 4-5 7-9-4-9 3-5-8-7-4 3-11-2-8 9-4z" fill="#d9c6ae" stroke="#9b8268" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M30 34l4 4M40 44l4 3M28 47l6-2M44 30l-3 5" stroke="#9b8268" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>';
  }
  function stickerSVG(kind) {
    var shapes = {
      star: '<path d="M35 10l7 16 17 2-13 12 4 17-15-9-15 9 4-17-13-12 17-2z" fill="#ffd66e" stroke="#c98a3b" stroke-width="2.4" stroke-linejoin="round"/>',
      heart: '<path d="M35 56C18 44 12 34 12 26a11 11 0 0 1 23-4 11 11 0 0 1 23 4c0 8-6 18-23 30z" fill="#f7a4a4" stroke="#c96a6a" stroke-width="2.4" stroke-linejoin="round"/>',
      flower: '<circle cx="35" cy="35" r="8" fill="#ffe08a" stroke="#c98a3b" stroke-width="2"/><circle cx="35" cy="20" r="8" fill="#f8c2b8"/><circle cx="49" cy="30" r="8" fill="#f8c2b8"/><circle cx="44" cy="47" r="8" fill="#f8c2b8"/><circle cx="26" cy="47" r="8" fill="#f8c2b8"/><circle cx="21" cy="30" r="8" fill="#f8c2b8"/>',
      cloud: '<path d="M20 46a9 9 0 0 1 1-18 12 12 0 0 1 23-3 9 9 0 0 1 5 21z" fill="#dcebf8" stroke="#8aa9c2" stroke-width="2.2"/>',
      ramen: '<path d="M12 32h46q-5 18-23 18T12 32z" fill="#fff8ea" stroke="#8a6a4c" stroke-width="2.4"/><path d="M20 32q4-8 15-8t15 8" fill="#f2d9a6" stroke="#8a6a4c" stroke-width="2"/><circle cx="35" cy="27" r="4" fill="#e29074"/>',
      fish: '<path d="M14 35q14-13 30 0-16 13-30 0z" fill="#b8dcef" stroke="#6f97ac" stroke-width="2.2"/><path d="M44 35l10-7v14z" fill="#b8dcef" stroke="#6f97ac" stroke-width="2.2"/><circle cx="25" cy="33" r="1.8" fill="#38566a"/>',
      paw: '<circle cx="35" cy="40" r="10" fill="#f7c9b8" stroke="#b9866a" stroke-width="2"/><circle cx="24" cy="28" r="5" fill="#f7c9b8" stroke="#b9866a" stroke-width="1.6"/><circle cx="34" cy="24" r="5" fill="#f7c9b8" stroke="#b9866a" stroke-width="1.6"/><circle cx="44" cy="26" r="5" fill="#f7c9b8" stroke="#b9866a" stroke-width="1.6"/>'
    };
    return '<svg viewBox="0 0 70 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + shapes[kind] + '</svg>';
  }

  /* ------------------------------ 인트로 ------------------------------ */
  function renderIntro() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-jobs');
    if (!root || job) return;
    root.classList.remove('full');
    root.innerHTML =
      '<div class="card" style="display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,#fdf6ea,#eef6ea)">' +
        '<div style="width:58px">' + CK.Art.char('armor_labor') + '</div>' +
        '<div style="flex:1"><b style="font-size:13px">노동 갑옷 씨</b><div class="tiny muted" style="line-height:1.5">“잡초는 뿌리까지! 스티커는 반듯하게!<br>오늘도 안전 제일로 가요.”</div></div>' +
      '</div>' +
      '<div class="section-title">' + CK.Art.icon('spade', 19) + '오늘의 알바<span class="st-more">누적 ' + S.stats.jobs + '회</span></div>' +
      '<div class="job-card">' +
        '<div class="jc-top">' +
          '<div class="jc-art" style="background:#e9f4e2">' + weedSVG() + '</div>' +
          '<div><h3>제초 알바</h3><p>잡초를 뽑고 꽃은 남겨 주세요.<br>30초 동안 얼마나 뽑을 수 있을까요?</p></div>' +
          '<div class="jc-meta"><b>' + (S.stats.bestWeed || 0) + '</b><span>최고 점수</span></div>' +
        '</div>' +
        '<div class="jc-foot"><button class="btn btn-mint btn-block" data-testid="job-weed-start" id="startWeed">제초 시작 · 30초</button></div>' +
      '</div>' +
      '<div class="job-card">' +
        '<div class="jc-top">' +
          '<div class="jc-art" style="background:#fdf1df">' + stickerSVG('star') + '</div>' +
          '<div><h3>스티커 붙이기</h3><p>벽에 붙는 스티커를 재빨리 붙여요.<br>종이 뭉치는 누르면 안 돼요!</p></div>' +
          '<div class="jc-meta"><b>' + (S.stats.bestSticker || 0) + '</b><span>최고 점수</span></div>' +
        '</div>' +
        '<div class="jc-foot"><button class="btn btn-sun btn-block" data-testid="job-sticker-start" id="startSticker">스티커 시작 · 30초</button></div>' +
      '</div>' +
      '<div class="card" style="margin-top:12px">' +
        '<b style="font-size:12.5px">알바 보상</b>' +
        '<div class="tiny muted" style="line-height:1.6;margin-top:3px">점수 1점당 제초 4코인 · 스티커 5코인<br>노동 갑옷 씨의 마음도 조금씩 자라요 (+2)</div>' +
      '</div>' +
      '<p class="tiny muted" style="text-align:center;margin:14px 8px 0">' + CK.UI.esc(CK.TIPS[2]) + '</p>';

    root.querySelector('#startWeed').addEventListener('click', function () { CK.Audio.init(); startWeed(); });
    root.querySelector('#startSticker').addEventListener('click', function () { CK.Audio.init(); startSticker(); });
  }

  /* ------------------------------ 제초 ------------------------------ */
  function startWeed() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-jobs');
    root.classList.add('full');
    job = { type: 'weed', timeLeft: 30, score: 0, combo: 0, cells: [], over: false };
    for (var i = 0; i < 12; i++) {
      var r = Math.random();
      job.cells.push(r < 0.62 ? 'weed' : r < 0.82 ? 'flower' : 'empty');
    }
    root.innerHTML =
      '<div class="job-play">' +
        '<div class="job-hud">' +
          '<div class="jh-timer">' + CK.Art.icon('clockui', 16) + '<div class="bar mint" id="jobBar"><i style="width:100%"></i></div><b id="jobTime" style="font-size:12px">30</b></div>' +
          '<div class="jh-score" id="jobScore" data-testid="job-score">0점</div>' +
        '</div>' +
        '<div class="job-board"><div class="weed-grid" id="weedGrid">' + job.cells.map(function (c, i) {
          return '<button class="weed-cell" data-cell="' + i + '" data-testid="weed-cell-' + i + '"></button>';
        }).join('') + '</div></div>' +
        '<div class="job-hint">잡초는 콕! 꽃은 남겨 주세요 🌼 <b id="weedCombo"></b></div>' +
        '<button class="btn btn-ghost" id="jobQuit" style="margin-top:8px">그만두기</button>' +
      '</div>';
    paintWeed();
    CK.UI.$('#weedGrid', root).addEventListener('click', function (e) {
      var b = e.target.closest('[data-cell]');
      if (b) pullWeed(parseInt(b.getAttribute('data-cell'), 10), b);
    });
    root.querySelector('#jobQuit').addEventListener('click', function () { finishJob(); });
    tickId = setInterval(function () {
      if (!job || job.over) return;
      job.timeLeft -= 0.1;
      updateJobHud();
      if (job.timeLeft <= 0) finishJob();
    }, 100);
    CK.Audio.background('ramen');
  }

  function paintWeed() {
    if (!job || job.type !== 'weed') return;
    job.cells.forEach(function (c, i) {
      var el = document.querySelector('[data-testid="weed-cell-' + i + '"]');
      if (!el) return;
      el.className = 'weed-cell' + (c === 'flower' ? ' flower' : '') + (c === 'empty' ? ' pulled' : '');
      el.innerHTML = c === 'weed' ? '<div class="wc-art">' + weedSVG() + '</div>' :
        c === 'flower' ? '<div class="wc-art">' + flowerSVG() + '</div>' : '';
    });
  }

  function pullWeed(i, el) {
    if (!job || job.over) return;
    var cell = job.cells[i];
    if (cell === 'flower') {
      job.combo = 0;
      job.score = Math.max(0, job.score - 2);
      CK.Audio.sfx('wrong');
      CK.UI.toast('꽃은 남겨 두어야 해요! (-2)', 'flower');
      CK.UI.shake(el);
      updateJobHud();
      return;
    }
    if (cell !== 'weed') return;
    job.cells[i] = 'empty';
    job.combo++;
    job.score += 1 + Math.floor(job.combo / 5);
    CK.Audio.sfx('weed');
    var r = el.getBoundingClientRect();
    CK.UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 7, colors: ['#8fbb7c', '#b7d9a5', '#fff'] });
    if (el) el.classList.add('pulled');
    updateJobHud();
    setTimeout(function () {
      if (!job || job.over) return;
      var empty = [];
      job.cells.forEach(function (c, k) { if (c === 'empty') empty.push(k); });
      if (empty.length) {
        var k = empty[Math.floor(Math.random() * empty.length)];
        job.cells[k] = Math.random() < 0.85 ? 'weed' : 'flower';
        paintWeed();
      }
    }, 650 + Math.random() * 600);
  }

  /* ------------------------------ 스티커 ------------------------------ */
  var STICKERS = ['star', 'heart', 'flower', 'cloud', 'ramen', 'fish', 'paw'];

  function startSticker() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-jobs');
    root.classList.add('full');
    job = { type: 'sticker', timeLeft: 30, score: 0, combo: 0, spots: [], over: false };
    for (var i = 0; i < 6; i++) job.spots.push(null);
    root.innerHTML =
      '<div class="job-play">' +
        '<div class="job-hud">' +
          '<div class="jh-timer">' + CK.Art.icon('clockui', 16) + '<div class="bar butter" id="jobBar"><i style="width:100%"></i></div><b id="jobTime" style="font-size:12px">30</b></div>' +
          '<div class="jh-score" id="jobScore" data-testid="job-score">0점</div>' +
        '</div>' +
        '<div class="job-board" style="background:#fdf3e4">' +
          '<div class="sticker-wall" id="stickerWall">' + job.spots.map(function (c, i) {
            return '<button class="sticker-spot" data-spot="' + i + '" data-testid="sticker-spot-' + i + '"></button>';
          }).join('') + '</div>' +
        '</div>' +
        '<div class="job-hint">스티커를 콕! 종이 뭉치는 누르지 마세요 <b id="weedCombo"></b></div>' +
        '<button class="btn btn-ghost" id="jobQuit" style="margin-top:8px">그만두기</button>' +
      '</div>';
    CK.UI.$('#stickerWall', root).addEventListener('click', function (e) {
      var b = e.target.closest('[data-spot]');
      if (b) hitSticker(parseInt(b.getAttribute('data-spot'), 10), b);
    });
    root.querySelector('#jobQuit').addEventListener('click', function () { finishJob(); });
    tickId = setInterval(function () {
      if (!job || job.over) return;
      job.timeLeft -= 0.1;
      updateJobHud();
      if (job.timeLeft <= 0) finishJob();
    }, 100);
    scheduleSpawn();
    CK.Audio.background('ramen');
  }

  function scheduleSpawn() {
    spawnId = setTimeout(function () {
      if (!job || job.over || job.type !== 'sticker') return;
      spawnSticker();
      scheduleSpawn();
    }, 620 + Math.random() * 260);
  }

  function spawnSticker() {
    var empty = [];
    job.spots.forEach(function (s, i) { if (!s) empty.push(i); });
    if (!empty.length) return;
    var i = empty[Math.floor(Math.random() * empty.length)];
    var bad = Math.random() < 0.22;
    var kind = bad ? 'paper' : STICKERS[Math.floor(Math.random() * STICKERS.length)];
    job.spots[i] = { kind: kind, bad: bad, until: Date.now() + 1450 };
    var el = document.querySelector('[data-testid="sticker-spot-' + i + '"]');
    if (!el) return;
    el.innerHTML = '<div class="ss-art">' + (bad ? paperSVG() : stickerSVG(kind)) + '</div>';
    el.dataset.bad = bad ? '1' : '0';
    setTimeout(function () {
      if (!job || job.over) return;
      job.spots[i] = null;
      if (!el || el.dataset.bad !== (bad ? '1' : '0')) return;
      el.innerHTML = '';
      el.dataset.bad = '';
    }, 1450);
  }

  function hitSticker(i, el) {
    if (!job || job.over) return;
    var s = job.spots[i];
    if (!s) return;
    if (s.bad) {
      job.combo = 0;
      job.score = Math.max(0, job.score - 2);
      CK.Audio.sfx('wrong');
      CK.UI.toast('종이 뭉치였다! (-2)', 'close');
      CK.UI.shake(el);
    } else {
      job.combo++;
      job.score += 1 + Math.floor(job.combo / 6);
      CK.Audio.sfx('sticker');
      var r = el.getBoundingClientRect();
      CK.UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 8, colors: ['#ffe08a', '#f8c2b8', '#cfe4f6', '#fff'], shape: 'star' });
    }
    job.spots[i] = null;
    el.innerHTML = '';
    el.dataset.bad = '';
    updateJobHud();
  }

  /* ------------------------------ 공통 ------------------------------ */
  function updateJobHud() {
    if (!job) return;
    var t = document.getElementById('jobTime');
    if (t) t.textContent = Math.ceil(job.timeLeft);
    var bar = document.querySelector('#jobBar > i');
    if (bar) bar.style.width = Math.max(0, job.timeLeft / 30 * 100) + '%';
    var sc = document.getElementById('jobScore');
    if (sc) sc.textContent = job.score + '점';
    var cb = document.getElementById('weedCombo');
    if (cb) cb.textContent = job.combo >= 3 ? ' 콤보 ×' + job.combo + '!' : '';
  }

  function finishJob() {
    if (!job || job.over) return;
    job.over = true;
    clearInterval(tickId); tickId = null;
    clearTimeout(spawnId); spawnId = null;
    var type = job.type, score = job.score;
    var coins = type === 'weed' ? score * 4 : score * 5;
    if (score >= 30) coins += 30;
    S = CK.State.get();
    S.stats.jobs += 1;
    if (type === 'weed') S.stats.bestWeed = Math.max(S.stats.bestWeed || 0, score);
    else S.stats.bestSticker = Math.max(S.stats.bestSticker || 0, score);
    CK.State.addCoins(coins, true);
    CK.State.addAff('armor_labor', 2);
    CK.State.addDiary((type === 'weed' ? '제초 알바' : '스티커 알바') + '를 마쳤어요. ' + score + '점 · ' + coins + '코인.');
    CK.State.refreshUnlocks();
    CK.State.save();
    CK.UI.syncHud();
    CK.Audio.sfx(score > 0 ? 'win' : 'lose');
    var root = CK.UI.$('.screen-jobs');
    job = null;
    if (root) {
      root.classList.remove('full');
      root.innerHTML =
        '<div style="padding-top:calc(var(--hud-h) + 10px);text-align:center">' +
          '<div style="width:120px;margin:0 auto">' + CK.Art.char('armor_labor') + '</div>' +
          '<h2 style="margin:6px 0 2px;font-size:22px">알바 끝!</h2>' +
          '<p class="tiny muted">수고했어요. 다음에 또 와요!</p>' +
          '<div style="font-size:32px;font-weight:900;color:#c98a4b;margin:10px 0 2px">+' + coins + ' 코인</div>' +
          '<div class="chip butter" style="display:inline-flex">점수 ' + score + '점 · 최고 ' + (type === 'weed' ? S.stats.bestWeed : S.stats.bestSticker) + '점</div>' +
          '<div class="row" style="gap:8px;margin-top:16px">' +
            '<button class="btn btn-ghost btn-block" id="jobAgain">한 번 더</button>' +
            '<button class="btn btn-primary btn-block" id="jobHome">방으로</button>' +
          '</div>' +
        '</div>';
      root.querySelector('#jobAgain').addEventListener('click', function () {
        if (type === 'weed') startWeed(); else startSticker();
      });
      root.querySelector('#jobHome').addEventListener('click', function () { CK.UI.go('home'); });
    }
    CK.Audio.background('home');
  }

  CK.Jobs = {
    startWeed: startWeed,
    startSticker: startSticker,
    finish: finishJob,
    state: function () { return job; },
    pull: pullWeed,
    hit: hitSticker
  };

  CK.Screens.jobs = {
    render: function (root) {
      S = CK.State.get();
      renderIntro();
    },
    destroy: function () {
      if (tickId) clearInterval(tickId);
      clearTimeout(spawnId);
      tickId = null; spawnId = null; job = null;
    }
  };

})(window.CK = window.CK || {});
