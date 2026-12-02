/* ==========================================================================
   app.js — 부팅 · 타이틀 · 화면 연결
   ========================================================================== */
(function (CK) {
  'use strict';

  var started = false;

  function injectIcons() {
    CK.UI.$('#hudCoinIco').innerHTML = CK.Art.icon('coin', 22);
    CK.UI.$('#updateIco').innerHTML = CK.Art.icon('refresh', 20);
    CK.UI.$('#bookIco').innerHTML = CK.Art.icon('book', 20);
    CK.UI.$('#settingsIco').innerHTML = CK.Art.icon('gear', 20);
    CK.UI.$$('.nav-ico').forEach(function (el) {
      el.innerHTML = CK.Art.icon(el.getAttribute('data-ico'), 25);
    });
  }

  function applySettings() {
    var s = CK.State.get().settings;
    CK.Audio.setVolume(s.vol);
    CK.Audio.setBgm(s.bgm);
    CK.Audio.setSfx(s.sfx);
  }

  function showTitle() {
    CK.UI.$('#boot').classList.add('hidden');
    CK.UI.$('#titleScreen').classList.remove('hidden');
    var has = CK.State.hasSave();
    CK.UI.$('#btnContinue').classList.toggle('hidden', !has);
    CK.UI.$('#btnStart').textContent = has ? '새로 시작하기' : '모험 시작하기';
  }

  function startGame(isNew) {
    if (started) return;
    started = true;
    if (isNew) CK.State.reset();
    var S = CK.State.get();
    CK.Audio.init();
    applySettings();
    CK.UI.$('#titleScreen').classList.add('hidden');
    CK.UI.$('#hud').classList.remove('hidden');
    CK.UI.$('#nav').classList.remove('hidden');
    CK.UI.syncHud();
    CK.State.refreshUnlocks();
    CK.State.unlockRecipes();
    if (!S.seen.intro) {
      S.seen.intro = true;
      CK.State.touch();
      CK.UI.go('home');
      setTimeout(showIntro, 450);
    } else {
      CK.UI.go('home');
    }
  }

  function showIntro() {
    CK.UI.modal({
      title: '포근한 골목의 작은 라멘집',
      cls: 'intro-card',
      body:
        '<div class="intro-art">' +
          '<div class="ia-char">' + CK.Art.char('chiikawa') + '</div>' +
          '<div class="ia-char big">' + CK.Art.char('hachiware') + '</div>' +
          '<div class="ia-char">' + CK.Art.char('usagi') + '</div>' +
        '</div>' +
        '<p class="intro-line">어느 포근한 골목, 작은 라멘집 <b>「랑」</b>이 문을 열었어요.</p>' +
        '<p class="intro-line">치이카와와 친구들은 가게를 돕고, 방을 꾸미고,<br>가끔은 무서운 괴이를 토벌하러 나가요.</p>' +
        '<p class="intro-line muted">느긋하게, 하루씩. 당신의 방에서 기다릴게요.</p>',
      buttons: [{
        label: '문을 열어 볼까요?', primary: true, cb: function () {}
      }]
    });
  }

  function bind() {
    CK.UI.$('#btnStart').addEventListener('click', function () {
      CK.Audio.init();
      CK.Audio.sfx('tap');
      if (CK.State.hasSave()) {
        CK.UI.confirm('새로 시작할까요?', '지금 저장된 기록이 있어요.<br>새로 시작하면 기존 세이브는 지워져요.', '새로 시작', function () {
          startGame(true);
        });
      } else {
        startGame(true);
      }
    });
    CK.UI.$('#btnContinue').addEventListener('click', function () {
      CK.Audio.init();
      CK.Audio.sfx('tap');
      startGame(false);
    });

    CK.UI.installNav();
    CK.UI.installUpdate();

    document.addEventListener('pointerdown', function () { CK.Audio.init(); }, { once: true });

    window.addEventListener('pagehide', function () { CK.State.save(true); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) CK.State.save(true);
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    try {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    } catch (e) {}
  }

  function boot() {
    try {
      CK.State.load();
      CK.UI.initFx();
      injectIcons();
      bind();
      registerSW();
      setTimeout(showTitle, 380);
    } catch (e) {
      if (window.console) console.error('[치이카와] 부팅 실패', e);
      CK.UI.$('#boot').innerHTML = '<p>앱을 여는 중 문제가 생겼어요.<br>새로고침해 주세요.</p>';
    }
  }

  CK.App = {
    start: startGame,
    showIntro: showIntro,
    isStarted: function () { return started; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})(window.CK = window.CK || {});
