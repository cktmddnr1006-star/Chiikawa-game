/* ==========================================================================
   sw.js — 치이카와 라이프 서비스 워커
   앱 셸은 설치 시 선캐시, 이미지는 캐시 우선 + 백그라운드 갱신
   상단 '최신 패치' 버튼이 캐시를 비우고 이 파일을 no-store로 다시 받아옵니다.
   ========================================================================== */
const VERSION = 'v1.0.2';
const SHELL = 'ck-life-' + VERSION;

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/data.js',
  './js/art.js',
  './js/audio.js',
  './js/state.js',
  './js/ui.js',
  './js/screens/home.js',
  './js/screens/ramen.js',
  './js/screens/jobs.js',
  './js/screens/battle.js',
  './js/screens/shop.js',
  './js/screens/book.js',
  './js/screens/settings.js',
  './js/app.js',
  './assets/chars/chiikawa.webp',
  './assets/chars/hachiware.webp',
  './assets/chars/usagi.webp',
  './assets/chars/momonga.webp',
  './assets/chars/kurimanju.webp',
  './assets/chars/rako.webp',
  './assets/chars/sisa.webp',
  './assets/chars/armor_ramen.webp',
  './assets/chars/armor_pochette.webp',
  './assets/chars/armor_labor.webp',
  './assets/chars/furuhonya.webp',
  './assets/chars/e_weed.webp',
  './assets/chars/e_bee.webp',
  './assets/chars/e_mole.webp',
  './assets/chars/e_shroom.webp',
  './assets/chars/e_tree.webp',
  './assets/chars/e_squirrel.webp',
  './assets/chars/e_golem.webp',
  './assets/title-banner.webp',
  './assets/bg-room-day.webp',
  './assets/bg-room-sunset.webp',
  './assets/bg-room-night.webp',
  './assets/bg-ramen.webp',
  './assets/bg-meadow.webp',
  './assets/bg-forest.webp',
  './assets/bg-cave.webp',
  './assets/ramen-bowl.webp',
  './assets/mascot-usagi.webp',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-64.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await Promise.all(SHELL_FILES.map(async (url) => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res && res.ok) await cache.put(url, res);
      } catch (e) { /* 일부 실패해도 설치 계속 */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== SHELL).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // 문서(HTML)는 네트워크 우선 → 새 패치가 바로 반영
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        const cache = await caches.open(SHELL);
        cache.put('./index.html', res.clone());
        return res;
      } catch (e) {
        const cache = await caches.open(SHELL);
        return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 그림(에셋): 네트워크 우선 → 새 그림 패치가 첫 화면부터 바로 보인다
  if (req.destination === 'image' || /\.(webp|png|jpe?g|gif|svg)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL);
      try {
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (e) {
        return (await cache.match(req)) || Response.error();
      }
    })());
    return;
  }

  // 나머지: 캐시 우선 + 백그라운드 갱신
  event.respondWith((async () => {
    const cache = await caches.open(SHELL);
    const hit = await cache.match(req);
    if (hit) {
      fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
      return hit;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (e) {
      return hit || Response.error();
    }
  })());
});
