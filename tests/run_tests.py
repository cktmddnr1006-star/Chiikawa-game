#!/usr/bin/env python3
"""
치이카와 라이프 — 자동 검증 스크립트
- 엔진 단위 검증(경제·친밀도·저장/불러오기·주문 생성)
- Playwright 헤드리스로 모든 화면 실제 클릭 플레이
- 390×844 아이폰 세로 화면 기준 가로 넘침 · 콘솔 에러 0건 확인
- 주요 화면 스크린샷을 downloads/chiikawa/ 에 저장

실행:  python3 tests/run_tests.py
"""
import functools
import http.server
import os
import re
import socketserver
import sys
import tempfile
import threading
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORKSPACE = os.path.dirname(ROOT)
SHOT_DIR = os.path.join(WORKSPACE, "downloads", "chiikawa")
PORT = 8791

# 워크스페이스에 준비된 브라우저 라이브러리(없으면 시스템 기본)
_libs = os.path.join(WORKSPACE, "tmp", "libs", "usr", "lib", "x86_64-linux-gnu")
if os.path.isdir(_libs):
    os.environ["LD_LIBRARY_PATH"] = _libs + ":" + os.environ.get("LD_LIBRARY_PATH", "")

from playwright.sync_api import sync_playwright  # noqa: E402

PASS, FAIL = [], []


def check(name, cond, detail=""):
    if cond:
        PASS.append(name)
        print(f"  ✅ {name}")
    else:
        FAIL.append((name, detail))
        print(f"  ❌ {name} {detail}")


def section(title):
    print(f"\n■ {title}")


class Server:
    def __init__(self):
        socketserver.TCPServer.allow_reuse_address = True
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
        self.httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)

    def __enter__(self):
        self.thread.start()
        return self

    def __exit__(self, *a):
        self.httpd.shutdown()


def boot(page):
    page.goto(f"http://127.0.0.1:{PORT}/index.html")
    page.wait_for_selector("#titleScreen:not(.hidden)", timeout=8000)


def new_game(page):
    page.click('[data-testid="btn-start"]')
    page.wait_for_timeout(850)
    if page.is_visible("#modalRoot"):
        page.click("#modalRoot .modal-actions .btn")
    page.wait_for_timeout(500)


def nav(page, name):
    page.click(f'[data-testid="nav-{name}"]')
    page.wait_for_timeout(320)


def overflow(page):
    return page.evaluate("""() => {
      const v = document.querySelector('#view');
      const b = document.body;
      return Math.max(v.scrollWidth - v.clientWidth, b.scrollWidth - window.innerWidth, document.documentElement.scrollWidth - window.innerWidth);
    }""")


def main():
    os.makedirs(SHOT_DIR, exist_ok=True)
    console_errors = []
    page_errors = []

    with Server(), sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        # ---------------------------------------------------------------- 부팅
        section("부팅 · 타이틀")
        boot(page)
        check("타이틀 화면 표시", page.is_visible("#titleScreen"))
        check("타이틀 배너 이미지 로드", page.evaluate("document.querySelector('.title-art').naturalWidth > 0"))
        check("새로 시작 버튼 표시", page.is_visible('[data-testid="btn-start"]'))
        check("PWA 매니페스트 연결", page.evaluate("!!document.querySelector('link[rel=manifest]')"))
        page.screenshot(path=os.path.join(SHOT_DIR, "01_title.png"))

        # ---------------------------------------------------------------- 시작
        section("새 게임 시작")
        new_game(page)
        check("인트로/홈 진입", page.is_visible(".screen-home"))
        check("HUD 표시", page.is_visible("#hud"))
        check("하단 내비 5개", page.locator(".nav-btn").count() == 5)
        check("시작 코인 180", page.inner_text("#hudCoins").replace(",", "") == "180")
        check("첫 방에 캐릭터 4명", page.locator(".home-char").count() == 4)

        # ---------------------------------------------------------------- 엔진
        section("엔진: 경제 · 친밀도 · 저장")
        engine = page.evaluate("""() => {
          const S = CK.State.get();
          const out = {};
          out.coins0 = S.coins;
          CK.State.addCoins(100); out.coins1 = S.coins;
          out.spendFail = CK.State.spend(999999);
          out.buyRug = CK.State.buy('f_rug');
          out.owned = CK.State.ownCount('f_rug');
          out.buyAgain = CK.State.buy('f_rug');
          out.buyFood = CK.State.buy('food_apple');
          out.buyFood2 = CK.State.buy('food_apple');
          out.foodCount = CK.State.ownCount('food_apple');
          out.cozy0 = CK.State.cozy();
          CK.State.placeFurniture('f_rug');
          out.placed = S.placed.rug;
          out.cozy1 = CK.State.cozy();
          out.bonus = CK.State.coinBonus();
          const g = CK.State.gift('chiikawa', 'food_apple');
          out.gift = g;
          out.aff = S.chars.chiikawa.aff;
          S.chars.hachiware.aff = 41;
          out.hearts = CK.State.hearts('hachiware');
          out.lv1 = CK.State.shopLevel();
          S.stats.served = 40;
          out.lv2 = CK.State.shopLevel();
          out.coinsAtExport = S.coins;
          CK.State.unlockRecipes();
          out.recipes = Object.keys(S.recipes);
          const txt = CK.State.exportText();
          out.exportLen = txt.length;
          S.coins = 5;
          const imp = CK.State.importText(txt);
          out.importOk = imp.ok;
          out.coinsRestored = CK.State.get().coins;
          out.ownedRestored = CK.State.ownCount('f_rug');
          out.dayRestored = CK.State.get().day;
          return out;
        }""")
        check("코인 증가", engine["coins1"] == engine["coins0"] + 100)
        check("부족한 코인 결제 거부", engine["spendFail"] is False)
        check("가구 구매", engine["buyRug"]["ok"] and engine["owned"] == 1)
        check("중복 가구 구매 차단", engine["buyAgain"]["ok"] is False)
        check("먹거리 중첩 구매", engine["foodCount"] == 2)
        check("가구 배치 → 포근함 증가", engine["placed"] == "f_rug" and engine["cozy1"] > engine["cozy0"])
        check("포근함 코인 보너스", engine["bonus"] > 1)
        check("선물로 친밀도 상승", engine["aff"] == 2 and engine["gift"]["ok"])
        check("하트 계산(41 → 2칸)", engine["hearts"] == 2)
        check("가게 레벨 임계값", engine["lv1"] == 1 and engine["lv2"] == 3, str(engine["lv2"]))
        check("레시피 해금", "r_chashu" in engine["recipes"])
        check("세이브 내보내기/되돌리기", engine["importOk"] and engine["ownedRestored"] == 1 and engine["coinsRestored"] >= engine["coinsAtExport"], f'{engine["coinsRestored"]}/{engine["coinsAtExport"]}')

        # ---------------------------------------------------------------- 화면
        section("화면 이동 · 390×844 가로 넘침")
        for name in ["ramen", "jobs", "battle", "shop", "book", "settings", "home"]:
            if name in ("book", "settings"):
                page.click('[data-testid="btn-book"]' if name == "book" else '[data-testid="btn-settings"]')
                page.wait_for_timeout(300)
            else:
                nav(page, name)
            ov = overflow(page)
            check(f"{name} 화면 가로 넘침 없음", ov <= 1, f"overflow={ov}px")
            check(f"{name} 화면 렌더", page.locator(f".screen-{name}").count() == 1)

        # ---------------------------------------------------------------- 라멘
        section("라멘 랑 플레이")
        nav(page, "ramen")
        check("메뉴판 표시", page.is_visible('[data-testid="ramen-start"]'))
        page.click('[data-testid="ramen-start"]')
        page.wait_for_timeout(700)
        check("영업 시작 · 주문 표시", page.is_visible(".ramen-game") and page.locator(".order-icons .oi").count() >= 3)
        check("재료 버튼 7개", page.locator(".ing-btn").count() == 7)
        coins_before = page.evaluate("CK.State.get().coins")
        served_before = page.evaluate("CK.State.get().stats.served")
        for _ in range(3):
            order = page.evaluate("CK.Ramen.state().order.slice()")
            for ing in order:
                page.click(f'[data-testid="ramen-ing-{ing}"]')
                page.wait_for_timeout(50)
            page.wait_for_timeout(750)
        coins_after = page.evaluate("CK.State.get().coins")
        served_after = page.evaluate("CK.State.get().stats.served")
        check("3그릇 서빙 성공", served_after - served_before == 3, f"{served_before}->{served_after}")
        check("서빙 코인 획득", coins_after > coins_before, f"{coins_before}->{coins_after}")
        pat_before = page.evaluate("CK.Ramen.state().patience")
        order = page.evaluate("CK.Ramen.state().order.slice()")
        wrong = [x for x in ["men", "soup", "garlic", "chashu", "egg", "nori", "onion"] if x != order[0]][0]
        page.click(f'[data-testid="ramen-ing-{wrong}"]')
        page.wait_for_timeout(250)
        pat_after = page.evaluate("CK.Ramen.state().patience")
        check("틀린 재료 → 인내심 감소", pat_after < pat_before)
        page.screenshot(path=os.path.join(SHOT_DIR, "04_ramen_play.png"))
        page.evaluate("CK.Ramen.finish()")
        page.wait_for_timeout(500)
        check("영업 결과 화면", "영업 끝" in page.inner_text(".screen-ramen"))

        # ---------------------------------------------------------------- 제초
        section("알바: 제초")
        nav(page, "jobs")
        page.click('[data-testid="job-weed-start"]')
        page.wait_for_timeout(450)
        weed_clicked = 0
        for i in range(12):
            cls = page.evaluate(f"document.querySelector('[data-testid=weed-cell-{i}]').className")
            if "flower" not in cls and "pulled" not in cls:
                page.click(f'[data-testid="weed-cell-{i}"]')
                weed_clicked += 1
                page.wait_for_timeout(70)
                if weed_clicked == 3:
                    page.screenshot(path=os.path.join(SHOT_DIR, "05_job_weed.png"))
        score = page.evaluate("CK.Jobs.state().score")
        check("잡초 뽑기 점수", weed_clicked >= 5 and score > 0, f"score={score}")
        if weed_clicked < 3:
            page.screenshot(path=os.path.join(SHOT_DIR, "05_job_weed.png"))
        page.evaluate("CK.Jobs.finish()")
        page.wait_for_timeout(400)
        check("제초 결과 화면", "알바 끝" in page.inner_text(".screen-jobs"))

        # ---------------------------------------------------------------- 스티커
        section("알바: 스티커")
        page.click("#jobHome")
        page.wait_for_timeout(400)
        nav(page, "jobs")
        page.click('[data-testid="job-sticker-start"]')
        page.wait_for_timeout(300)
        page.wait_for_function("""() => Array.from(document.querySelectorAll('[data-testid^=sticker-spot]')).some(e => e.dataset.bad === '0')""", timeout=6000)
        idx = page.evaluate("""() => Array.from(document.querySelectorAll('[data-testid^=sticker-spot]')).findIndex(e => e.dataset.bad === '0')""")
        page.click(f'[data-testid="sticker-spot-{idx}"]')
        page.wait_for_timeout(200)
        sscore = page.evaluate("CK.Jobs.state().score")
        check("스티커 붙이기 점수", sscore > 0, f"score={sscore}")
        page.evaluate("CK.Jobs.finish()")
        page.wait_for_timeout(400)

        # ---------------------------------------------------------------- 토벌
        section("토벌")
        nav(page, "battle")
        check("지역 3곳", page.locator(".area-card").count() == 3)
        page.click('[data-testid="battle-area-meadow"]')
        page.wait_for_timeout(250)
        page.click('[data-testid="battle-start"]')
        page.wait_for_timeout(600)
        check("전투 진입", page.is_visible(".battle-stage"))
        check("파티 3명", page.locator(".bt-pc").count() == 3)
        page.evaluate("CK.Battle.setEnemyHp(1)")
        page.click('[data-testid="battle-attack"]')
        page.wait_for_timeout(900)
        check("적 처치 → 보상 화면", "토벌 성공" in page.inner_text(".screen-battle"))
        check("승리 기록", page.evaluate("CK.State.get().stats.wins") >= 1)
        page.screenshot(path=os.path.join(SHOT_DIR, "06_battle.png"))
        page.click("#winHome")
        page.wait_for_timeout(400)

        # ---------------------------------------------------------------- 상점
        section("상점 UI")
        nav(page, "shop")
        page.evaluate("CK.State.addCoins(1500)")
        page.wait_for_timeout(150)
        page.click('[data-testid="shop-tab-food"]')
        page.wait_for_timeout(250)
        page.click('[data-item="food_curry"] [data-buy]')
        try:
            page.wait_for_function("CK.State.ownCount('food_curry') === 1", timeout=2500)
        except Exception:
            page.click('[data-item="food_curry"] [data-buy]')
            page.wait_for_timeout(400)
        check("상점에서 먹거리 구매", page.evaluate("CK.State.ownCount('food_curry')") == 1)
        page.click('[data-testid="shop-tab-gear"]')
        page.wait_for_timeout(250)
        page.click('[data-item="c_luck"] [data-buy]')
        page.wait_for_timeout(250)
        page.click('[data-item="c_luck"] [data-equip]')
        page.wait_for_timeout(300)
        if page.evaluate("CK.State.get().gear.charm") != "c_luck":
            page.click('[data-item="c_luck"] [data-equip]')
            page.wait_for_timeout(300)
        check("장비 장착", page.evaluate("CK.State.get().gear.charm") == "c_luck")
        check("장비 능력치 반영", page.evaluate("CK.State.charStats('chiikawa').hp") > 95)
        page.click('[data-testid="shop-tab-furniture"]')
        page.wait_for_timeout(250)
        page.screenshot(path=os.path.join(SHOT_DIR, "07_shop.png"))

        # ---------------------------------------------------------------- 도감
        section("도감")
        page.click('[data-testid="btn-book"]')
        page.wait_for_timeout(350)
        check("도감 캐릭터 탭", page.locator(".book-card").count() == 11)
        page.click('[data-testid="book-tab-furniture"]')
        page.wait_for_timeout(250)
        check("도감 가구 탭", page.locator(".book-card").count() == 16)
        page.click('[data-testid="book-tab-recipes"]')
        page.wait_for_timeout(250)
        check("도감 라멘 탭", page.locator(".menu-item").count() == 4)
        page.screenshot(path=os.path.join(SHOT_DIR, "08_book.png"))

        # ---------------------------------------------------------------- 설정
        section("설정 · 세이브")
        page.click('[data-testid="btn-settings"]')
        page.wait_for_timeout(350)
        bgm0 = page.evaluate("CK.State.get().settings.bgm")
        page.click('[data-testid="settings-bgm"]')
        page.wait_for_timeout(150)
        check("BGM 토글", page.evaluate("CK.State.get().settings.bgm") != bgm0)
        page.click('[data-testid="settings-bgm"]')
        page.wait_for_timeout(150)
        check("BGM 토글 복구", page.evaluate("CK.State.get().settings.bgm") == bgm0)
        with page.expect_download(timeout=5000) as dl:
            page.click('[data-testid="settings-export"]')
        download = dl.value
        check("세이브 파일 내보내기", download.suggested_filename.endswith(".json"), download.suggested_filename)
        save_path = os.path.join(tempfile.gettempdir(), "chiikawa_test_save.json")
        download.save_as(save_path)
        check("세이브 파일 크기", os.path.getsize(save_path) > 100)
        page.screenshot(path=os.path.join(SHOT_DIR, "09_settings.png"))

        # ---------------------------------------------------------------- 반응형
        section("반응형 375 · 430")
        for w, h in [(375, 667), (430, 932)]:
            page.set_viewport_size({"width": w, "height": h})
            for name in ["home", "ramen", "battle", "shop"]:
                nav(page, name)
                ov = overflow(page)
                check(f"{w}px {name} 넘침 없음", ov <= 1, f"overflow={ov}")
            nav_h = page.evaluate("document.querySelector('.nav-btn').getBoundingClientRect().height")
            check(f"{w}px 하단 내비 터치 높이", nav_h >= 40, f"{nav_h}px")
        page.set_viewport_size({"width": 390, "height": 844})

        # ---------------------------------------------------------------- PWA
        section("PWA · 서비스 워커")
        sw = page.evaluate("async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r; }")
        check("서비스 워커 등록", sw)
        check("매니페스트 아이콘 3종", page.evaluate("""async () => {
            const r = await fetch('manifest.json'); const m = await r.json(); return m.icons.length >= 3;
        }"""))

        # ---------------------------------------------------------------- 스크린샷
        section("대표 스크린샷 촬영")
        page.evaluate("""() => {
          const S = CK.State.reset();
          S.coins = 2480;
          ['chiikawa','hachiware','usagi','momonga','kurimanju','rako','sisa','armor_ramen','armor_labor','armor_pochette','furuhonya']
            .forEach(id => { S.chars[id].met = true; S.book.chars[id] = true; });
          S.chars.chiikawa.aff = 74; S.chars.hachiware.aff = 52; S.chars.usagi.aff = 38;
          S.chars.momonga.aff = 26; S.chars.kurimanju.aff = 14; S.chars.rako.aff = 41;
          S.chars.sisa.aff = 33; S.chars.armor_ramen.aff = 25; S.chars.armor_labor.aff = 22;
          S.stats.served = 46; S.stats.wins = 5; S.stats.jobs = 4; S.stats.bestCombo = 9;
          S.owned = { f_rug:1, f_plant:1, f_lamp:1, f_lights:1, f_bear:1, f_teapot:1, food_apple:3, food_curry:2, food_manju:2,
                      w_spade:1, c_luck:1, p_star:1, pj_star:1, pj_cloud:1 };
          S.placed = { rug:'f_rug', shelf:'f_plant', table:'f_lamp', wall:'f_lights' };
          S.gear = { weapon:'w_spade', charm:'c_luck', pochette:'p_star' };
          S.pajamas = { chiikawa:'pj_star', hachiware:'pj_cloud' };
          S.recipes = { r_basic:true, r_garlic:true, r_chashu:true, r_special:true };
          S.book.furniture = { f_rug:true, f_plant:true, f_lamp:true, f_lights:true, f_bear:true, f_teapot:true };
          S.day = 6; S.time = 'day'; S.seen.intro = true; S.seen.homeHint = true;
          CK.State.save(true);
        }""")
        page.reload()
        page.wait_for_timeout(900)
        page.click('[data-testid="btn-continue"]')
        page.wait_for_timeout(900)
        page.screenshot(path=os.path.join(SHOT_DIR, "02_home_day.png"))
        page.click('[data-testid="time-night"]')
        page.wait_for_timeout(900)
        page.screenshot(path=os.path.join(SHOT_DIR, "03_home_night.png"))
        nav(page, "shop")
        page.wait_for_timeout(400)
        page.evaluate("document.querySelector('#toastRoot').innerHTML = ''")
        page.click('[data-testid="shop-tab-furniture"]')
        page.wait_for_timeout(350)
        page.screenshot(path=os.path.join(SHOT_DIR, "07_shop.png"))

        page.click('[data-testid="btn-book"]')
        page.wait_for_timeout(350)
        page.click('[data-testid="book-tab-chars"]')
        page.wait_for_timeout(350)
        page.evaluate("document.querySelector('#toastRoot').innerHTML = ''")
        page.screenshot(path=os.path.join(SHOT_DIR, "08_book.png"))

        page.click('[data-testid="btn-settings"]')
        page.wait_for_timeout(350)
        page.evaluate("document.querySelector('#toastRoot').innerHTML = ''")
        page.screenshot(path=os.path.join(SHOT_DIR, "09_settings.png"))

        nav(page, "ramen")
        page.click('[data-testid="ramen-start"]')
        page.wait_for_timeout(900)
        page.evaluate("document.querySelector('#toastRoot').innerHTML = ''")
        order = page.evaluate("CK.Ramen.state().order.slice()")
        for ing in order[:2]:
            page.click(f'[data-testid="ramen-ing-{ing}"]')
            page.wait_for_timeout(80)
        page.wait_for_timeout(300)
        page.screenshot(path=os.path.join(SHOT_DIR, "04_ramen_play.png"))
        page.evaluate("CK.Ramen.finish()")
        page.wait_for_timeout(300)
        nav(page, "battle")
        page.evaluate("CK.State.get().time = 'day'; CK.UI.syncHud()")
        page.click('[data-testid="battle-start"]')
        page.wait_for_timeout(700)
        page.screenshot(path=os.path.join(SHOT_DIR, "06_battle.png"))
        page.evaluate("CK.Screens.battle.destroy(); CK.UI.go('home')")
        page.wait_for_timeout(300)

        # ---------------------------------------------------------------- 최신 패치
        section("원터치 최신 패치")
        page.evaluate("CK.State.save(true)")
        page.click('[data-testid="btn-update"]')
        page.wait_for_timeout(400)
        check("패치 오버레이 표시", page.is_visible("#updateOverlay"))
        try:
            page.wait_for_url(re.compile(r"\?v=\d+"), timeout=8000)
            ok = True
        except Exception:
            ok = False
        check("캐시 우회 새로고침 URL", ok, page.url)
        page.wait_for_timeout(900)
        check("새로고침 후 타이틀", page.is_visible("#titleScreen"))
        check("새로고침 후 세이브 유지", page.is_visible('[data-testid="btn-continue"]'))

        # ---------------------------------------------------------------- 콘솔
        section("콘솔")
        check("콘솔 에러 0건", len(console_errors) == 0, str(console_errors[:5]))
        check("페이지 예외 0건", len(page_errors) == 0, str(page_errors[:5]))

        browser.close()

    print("\n" + "=" * 58)
    print(f"통과 {len(PASS)} · 실패 {len(FAIL)}")
    if FAIL:
        for n, d in FAIL:
            print(f"  - {n} {d}")
    print(f"스크린샷: {SHOT_DIR}")
    print("=" * 58)
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
