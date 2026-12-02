/* ==========================================================================
   screens/settings.js — 설정 · 세이브 · 최신 패치
   ========================================================================== */
(function (CK) {
  'use strict';

  var S;

  function render() {
    S = CK.State.get();
    var root = CK.UI.$('.screen-settings');
    if (!root) return;
    var st = S.settings;
    root.innerHTML =
      '<div class="row-between" style="margin:0 2px 10px">' +
        '<div><b style="font-size:17px;letter-spacing:-.4px">설정</b><div class="tiny muted">포근함을 조절해요</div></div>' +
        '<span class="chip">v' + CK.VERSION + '</span>' +
      '</div>' +

      '<div class="section-title">' + CK.Art.icon('sound', 19) + '소리</div>' +
      '<div class="set-list">' +
        '<div class="set-row"><span class="sr-ico">' + CK.Art.icon('bowl', 22) + '</span>' +
          '<div class="sr-txt"><b>배경 음악</b><span>방·가게·토벌마다 다른 곡</span></div>' +
          '<button class="switch ' + (st.bgm ? 'on' : '') + '" id="swBgm" data-testid="settings-bgm" aria-label="배경 음악"></button></div>' +
        '<div class="set-row"><span class="sr-ico">' + CK.Art.icon('star', 22) + '</span>' +
          '<div class="sr-txt"><b>효과음</b><span>버튼·서빙·보상 소리</span></div>' +
          '<button class="switch ' + (st.sfx ? 'on' : '') + '" id="swSfx" data-testid="settings-sfx" aria-label="효과음"></button></div>' +
        '<div class="set-row"><span class="sr-ico">' + CK.Art.icon('sound', 22) + '</span>' +
          '<div class="sr-txt"><b>전체 볼륨</b><span id="volLabel">' + Math.round(st.vol * 100) + '%</span></div>' +
          '<input type="range" class="slider" id="volRange" min="0" max="100" value="' + Math.round(st.vol * 100) + '"></div>' +
      '</div>' +

      '<div class="section-title">' + CK.Art.icon('download', 19) + '세이브</div>' +
      '<div class="set-list">' +
        '<div class="set-row" style="flex-direction:column;align-items:stretch;gap:9px">' +
          '<div class="row" style="gap:8px"><span class="sr-ico">' + CK.Art.icon('download', 22) + '</span>' +
            '<div class="sr-txt"><b>세이브 파일</b><span>내보내기 · 불러오기 (.json)</span></div></div>' +
          '<div class="save-actions">' +
            '<button class="btn btn-sm btn-ghost" id="btnExport" data-testid="settings-export">' + CK.Art.icon('download', 15) + '파일로 저장</button>' +
            '<button class="btn btn-sm btn-ghost" id="btnImport" data-testid="settings-import">' + CK.Art.icon('upload', 15) + '파일 불러오기</button>' +
          '</div>' +
          '<input type="file" id="importFile" accept=".json,application/json" class="hidden">' +
          '<div class="save-actions">' +
            '<button class="btn btn-sm btn-ghost" id="btnCopy">' + CK.Art.icon('book', 15) + '세이브 코드 복사</button>' +
            '<button class="btn btn-sm btn-ghost" id="btnPaste">' + CK.Art.icon('plus', 15) + '코드로 불러오기</button>' +
          '</div>' +
          '<p class="file-note">세이브는 이 기기에 자동 저장돼요. 파일이나 코드로 백업해 두면 다른 기기에서도 이어서 할 수 있어요.</p>' +
        '</div>' +
        '<div class="set-row"><span class="sr-ico">' + CK.Art.icon('trash', 22) + '</span>' +
          '<div class="sr-txt"><b>처음부터</b><span>모든 기록을 지우고 새로 시작해요</span></div>' +
          '<button class="btn btn-sm btn-ghost" id="btnReset" data-testid="settings-reset">초기화</button></div>' +
      '</div>' +

      '<div class="section-title">' + CK.Art.icon('gear', 19) + '앱</div>' +
      '<div class="set-list">' +
        '<div class="set-row"><span class="sr-ico">' + CK.Art.icon('bowl', 22) + '</span>' +
          '<div class="sr-txt"><b>최신 패치 적용</b><span>캐시를 지우고 새 버전을 받아요</span></div>' +
          '<button class="btn btn-sm btn-sun" id="btnPatch" data-testid="settings-patch">새로고침</button></div>' +
        '<div class="set-row"><span class="sr-ico">' + CK.Art.icon('home', 22) + '</span>' +
          '<div class="sr-txt"><b>홈 화면에 추가</b><span>사파리 공유 → 홈 화면에 추가</span></div>' +
          '<button class="btn btn-sm btn-ghost" id="btnInstall">보기</button></div>' +
      '</div>' +

      '<div class="credit">' +
        '치이카와 라이프 · 라멘 랑과 포근한 나날<br>' +
        '이미지 · 음악 · 코드를 정성껏 만들었어요<br>' +
        '버전 ' + CK.VERSION + ' · 저장 ' + saveTime() +
      '</div>';

    bind(root);
  }

  function saveTime() {
    try {
      var d = new Date(S.lastSave || Date.now());
      return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    } catch (e) { return '-'; }
  }

  function bind(root) {
    var st = S.settings;
    var bgm = root.querySelector('#swBgm');
    bgm.addEventListener('click', function () {
      st.bgm = !st.bgm;
      bgm.classList.toggle('on', st.bgm);
      CK.Audio.setBgm(st.bgm);
      if (st.bgm) CK.Audio.background('home');
      CK.State.touch();
      CK.Audio.sfx('tap');
    });
    var sfx = root.querySelector('#swSfx');
    sfx.addEventListener('click', function () {
      st.sfx = !st.sfx;
      sfx.classList.toggle('on', st.sfx);
      CK.Audio.setSfx(st.sfx);
      CK.State.touch();
      CK.Audio.sfx('tap');
    });
    var vol = root.querySelector('#volRange');
    vol.addEventListener('input', function () {
      var v = parseInt(vol.value, 10) / 100;
      st.vol = v;
      root.querySelector('#volLabel').textContent = Math.round(v * 100) + '%';
      CK.Audio.setVolume(v);
      CK.State.touch();
    });

    root.querySelector('#btnExport').addEventListener('click', exportFile);
    root.querySelector('#btnImport').addEventListener('click', function () { root.querySelector('#importFile').click(); });
    root.querySelector('#importFile').addEventListener('change', importFile);
    root.querySelector('#btnCopy').addEventListener('click', copySave);
    root.querySelector('#btnPaste').addEventListener('click', pasteSave);
    root.querySelector('#btnPatch').addEventListener('click', function () {
      CK.UI.confirm('최신 패치 적용', '지금 화면을 새로 불러옵니다.<br>세이브는 먼저 안전하게 저장돼요.', '새로고침', function () {
        CK.UI.applyUpdate();
      });
    });
    root.querySelector('#btnInstall').addEventListener('click', showInstall);
    root.querySelector('#btnReset').addEventListener('click', function () {
      CK.UI.confirm('정말 처음부터 시작할까요?', '지금까지의 코인, 친구, 가구 기록이<br>모두 사라져요. 되돌릴 수 없어요.', '모두 지우기', function () {
        CK.State.reset();
        location.reload();
      });
    });
  }

  function exportFile() {
    CK.State.save(true);
    var txt = CK.State.exportText();
    var blob = new Blob([txt], { type: 'application/json' });
    var a = document.createElement('a');
    var d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = 'chiikawa_life_save_' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
    CK.Audio.sfx('coin');
    CK.UI.toast('세이브 파일을 저장했어요', 'download');
  }

  function importFile(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var res = CK.State.importText(reader.result);
      if (!res.ok) { CK.UI.toast(res.why, 'close'); return; }
      CK.Audio.sfx('levelup');
      CK.UI.toast(res.day + '일차 세이브를 불러왔어요!', 'check');
      setTimeout(function () { CK.UI.go('home'); }, 700);
    };
    reader.readAsText(f);
    e.target.value = '';
  }

  function copySave() {
    var txt = CK.State.exportText();
    var done = function () {
      CK.Audio.sfx('coin');
      CK.UI.toast('세이브 코드를 복사했어요', 'copy');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { CK.UI.toast('복사가 안 됐어요. 파일로 저장해 주세요', 'close'); }
      ta.remove();
    }
  }

  function pasteSave() {
    CK.UI.modal({
      title: '세이브 코드로 불러오기',
      sub: '복사해 둔 세이브 코드를 붙여넣어 주세요',
      body: '<textarea id="saveCode" class="save-code" placeholder="여기에 붙여넣기"></textarea>',
      buttons: [
        { label: '취소' },
        { label: '불러오기', primary: true, cb: function () {
          var ta = document.getElementById('saveCode');
          var res = CK.State.importText(ta ? ta.value : '');
          if (!res.ok) { CK.UI.toast(res.why, 'close'); return; }
          CK.Audio.sfx('levelup');
          CK.UI.toast(res.day + '일차 세이브를 불러왔어요!', 'check');
          setTimeout(function () { CK.UI.go('home'); }, 700);
        } }
      ]
    });
  }

  function showInstall() {
    CK.UI.modal({
      title: '아이폰 홈 화면에 추가',
      body:
        '<div class="install-steps">' +
          '<div class="is-row"><span class="is-num">1</span><div>사파리로 게임 주소를 열어요</div></div>' +
          '<div class="is-row"><span class="is-num">2</span><div>화면 아래 <b>공유 버튼</b>(□↑)을 눌러요</div></div>' +
          '<div class="is-row"><span class="is-num">3</span><div><b>홈 화면에 추가</b>를 눌러요</div></div>' +
          '<div class="is-row"><span class="is-num">4</span><div>홈 화면의 아이콘을 누르면 앱처럼 열려요!</div></div>' +
        '</div>' +
        '<p class="tiny muted" style="text-align:center">게임을 내려도 세이브는 기기에 남아 있어요.</p>',
      buttons: [{ label: '좋아요', primary: true }]
    });
  }

  CK.Screens.settings = {
    render: function (root) {
      S = CK.State.get();
      render();
      CK.Audio.background('home');
    },
    destroy: function () {}
  };

})(window.CK = window.CK || {});
