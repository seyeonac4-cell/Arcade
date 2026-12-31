/* 🕹️ 채씨네 게임 오락실(Arcade) 전용 서비스 워커 — 2026-12-22 독립 앱 런칭
 * 범위(scope): /Arcade/  →  https://seyeonac4-cell.github.io/Arcade/
 *
 * 원칙
 *  - 오락실 메인(index.html·games.html) + 게임 21종 + 공용 스크립트 + 아이콘·오디오·매니페스트를
 *    install 때 전부 프리캐시한다 → 인터넷이 될 때 한 번 열어 두면 비행기 모드에서도 오락실 전체가 열린다.
 *  - 같은 출처라도 /Arcade/ 밖(/pokemon-quest/ 등 다른 앱)은 절대 가로채지 않는다.
 *  - Firebase RTDB·Firebase SDK·YouTube API 등 외부 API는 캐시하지 않는다(그대로 네트워크).
 *  - 3D 엔진(three.js)만 CDN_CACHE 에 미리 담는다(이게 없으면 3D 화면 자체가 안 뜨므로).
 *    글꼴 CDN(Pretendard·Jua)은 온라인에 열 때 지나가면 그때그때 담아 둔다(Cache-First).
 *  - fetch: 프리캐시 목록 경로 → Stale-While-Revalidate
 *      (캐시가 있으면 '즉시' 보여 주고, 뒤에서 조용히 새 파일로 갱신 → 오프라인에서 바로 뜬다)
 *  - 버전: CACHE_NAME('chae-arcade-shell-v3') + 루트 version.json 의 v 를 함께 올린다.
 */
const CACHE_NAME = 'chae-arcade-shell-v18';   /* v18: 2026-12-31 🎯 키보드 대탈출 문제 퀘스트 매 실행 초기화(pokemon-quest와 동기화) — 실행(페이지 로드·새로고침)할 때마다 잠긴 문 열림(opened)·탄별 문 클리어/해금(cleared)·퀘스트 스위치(quests)·보너스 배터리(gems)·맞힌 문제(solved)를 0/빈 값으로 새로 시작, 입장 배지 '매번 퀘스트·단계 초기화', 코인·트로피·레벨·XP·배터리·구매 장비·캐릭터·설정은 그대로 유지 · */ /* v17: 2026-12-31 🧮 키보드 대탈출 수학 문제 단계·단원 선택을 게임을 껐다 켤 때마다(새로고침 포함) '자동(캐릭터 추천)'으로 초기화 — 입장 박스에 '매번 새로 골라요 · 지금: 초N · 자동' 배지(코인·트로피·장비·기록·캐릭터는 그대로 유지) pokemon-quest와 동기화 · */ /* v16: 2026-12-31 🧮 키보드 대탈출 입장 화면 수학 문제 단계 선택(초1~초6+자동·'지금: 초N' 배지·localStorage 저장·문/수학/바로 풀기 모두 선택 단계) pokemon-quest와 동기화 · */ /* v15: 2026-12-31 💅 네일아트 샵 🖌️ 매니큐어 붓질(따라오는 붓 커서·문질러 칠하기·1탭 붓질 채우기·솜 리무버 문지르기·WebAudio 슥- 소리) + 🔄 손 방향(네일샵 시점 기본·손끝 아래) pokemon-quest와 동기화 · */ /* v14: 2026-12-31 💅 네일아트 샵 실사 손 교체 + 📷 내 손 사진 업로드·영구 저장·손톱 위치 조정 pokemon-quest와 동기화 · */ /* v13: 2026-12-31 🔨 키보드 대탈출·시윤이의 키보드 대탈출 — 별무늬 뿅망치 비주얼/오른쪽 바깥 스윙 아크·별 반짝임·스쿼시, LEVEL 카드 상단 컴팩트 한 줄(터치), 다음 구역 버튼 문 앞에서만·상단 여백, 기능 아이템(돌진·시간 멈춤·2단 점프·보호막) 1회 1분 유효 + 카운트다운 배지, 공방 ⏱ 1분 유효 / ♾️ 영구 라벨 pokemon-quest와 동기화 · version arcade-13 */ /* v12: 2026-12-31 🔨 키보드 대탈출 윤진 디렉터 기획서(뿅망치·하트 3개·2~13탄 기믹) + 🏟️ 4배 넓은 스타디움 무대(84행×39열·5칸 길) pokemon-quest와 동기화 · version arcade-12 */ /* v11: 2026-12-30 🌈 네일아트 샵 무지개 별 반짝이(무지개 별 파츠·무지개 글리터·전체 무지개 별 뿌리기·UV 무지개 별 폭발) pokemon-quest와 동기화 · version arcade-11 */ /* v10: 2026-12-30 👨‍👩‍👧‍👧 우리 가족 동시접속(실시간 친구 아바타·이름표·모자/옷색·거인 2.6배 동기화·HUD 접속 배지·옆으로 이동!) pokemon-quest와 동기화 · version arcade-10 */ /* v9: 2026-12-30 🦖 거인 치트키 추가(상단/메뉴 토글·G키·2.6배 거인+카메라·3×3 멀티 키캡 스톰프) */ /* v8: 2026-12-30 ⌨️ 키보드 대탈출 13탄 리뉴얼(블록월드 테마 대형 탐험 맵·퀘스트·정답 즉시 닫힘·문 즉시 통과) */ /* v6: 윤진·형원 키보드 대탈출+duck-audio+아이콘/매니페스트 */
const CDN_CACHE = 'chae-arcade-cdn-v1';
const VERSION = 'arcade-7';

/* 오프라인 플레이에 필요한 파일 전부 (경로는 sw.js 위치 기준 상대경로) */
const SHELL_FILES = [
  './',
  './index.html',
  './games.html',
  './activity-log.js',
  './assets/block-world/block-world-icon-180.png',
  './assets/block-world/block-world-icon-192.png',
  './assets/block-world/block-world-icon-512-maskable.png',
  './assets/block-world/block-world-icon-512.png',
  './assets/bungeoppang/bungeoppang-icon-1024.png',
  './assets/bungeoppang/bungeoppang-icon-180.png',
  './assets/bungeoppang/bungeoppang-icon-192.png',
  './assets/bungeoppang/bungeoppang-icon-512-maskable.png',
  './assets/bungeoppang/bungeoppang-icon-512.png',
  './assets/burger/burger-icon-1024.png',
  './assets/burger/burger-icon-180.png',
  './assets/burger/burger-icon-192.png',
  './assets/burger/burger-icon-512-maskable.png',
  './assets/burger/burger-icon-512.png',
  './assets/dress-up/dress-up-icon-180.png',
  './assets/dress-up/dress-up-icon-192.png',
  './assets/dress-up/dress-up-icon-512-maskable.png',
  './assets/dress-up/dress-up-icon-512.png',
  './assets/duo-arcade/duo-arcade-icon-180.png',
  './assets/duo-arcade/duo-arcade-icon-192.png',
  './assets/duo-arcade/duo-arcade-icon-512-maskable.png',
  './assets/duo-arcade/duo-arcade-icon-512.png',
  './assets/fashion-codi/fashion-codi-icon-180.png',
  './assets/fashion-codi/fashion-codi-icon-192.png',
  './assets/fashion-codi/fashion-codi-icon-512-maskable.png',
  './assets/fashion-codi/fashion-codi-icon-512.png',
  './assets/games/games-icon-180.png',
  './assets/games/games-icon-192.png',
  './assets/games/games-icon-512-maskable.png',
  './assets/games/games-icon-512.png',
  './assets/grow-garden/grow-garden-icon-180.png',
  './assets/grow-garden/grow-garden-icon-192.png',
  './assets/grow-garden/grow-garden-icon-512-maskable.png',
  './assets/grow-garden/grow-garden-icon-512.png',
  './assets/kart/engine.wav',
  './assets/kart/kart-icon-180.png',
  './assets/kart/kart-icon-192.png',
  './assets/kart/kart-icon-512-maskable.png',
  './assets/kart/kart-icon-512.png',
  './assets/marble/marble-icon-180.png',
  './assets/marble/marble-icon-192.png',
  './assets/marble/marble-icon-512-maskable.png',
  './assets/marble/marble-icon-512.png',
  './assets/matchstick/matchstick-icon-180.png',
  './assets/matchstick/matchstick-icon-192.png',
  './assets/matchstick/matchstick-icon-512-maskable.png',
  './assets/matchstick/matchstick-icon-512.png',
  './assets/memory-match/memory-match-icon-180.png',
  './assets/memory-match/memory-match-icon-192.png',
  './assets/memory-match/memory-match-icon-512-maskable.png',
  './assets/memory-match/memory-match-icon-512.png',
  './assets/pacman/pacman-icon-180.png',
  './assets/pacman/pacman-icon-192.png',
  './assets/pacman/pacman-icon-512-maskable.png',
  './assets/pacman/pacman-icon-512.png',
  './assets/piano/piano-icon-180.png',
  './assets/piano/piano-icon-192.png',
  './assets/piano/piano-icon-512-maskable.png',
  './assets/piano/piano-icon-512.png',
  './assets/pinball/pinball-icon-1024.png',
  './assets/pinball/pinball-icon-180.png',
  './assets/pinball/pinball-icon-192.png',
  './assets/pinball/pinball-icon-512-maskable.png',
  './assets/pinball/pinball-icon-512.png',
  './assets/skydive/skydive-icon-180.png',
  './assets/skydive/skydive-icon-192.png',
  './assets/skydive/skydive-icon-512-maskable.png',
  './assets/skydive/skydive-icon-512.png',
  './assets/snake/snake-icon-180.png',
  './assets/snake/snake-icon-192.png',
  './assets/snake/snake-icon-512-maskable.png',
  './assets/snake/snake-icon-512.png',
  './assets/suika/matter.min.js',
  './assets/suika/suika-icon-180.png',
  './assets/suika/suika-icon-192.png',
  './assets/suika/suika-icon-512-maskable.png',
  './assets/suika/suika-icon-512.png',
  './assets/tanghulu/bite1.mp3',
  './assets/tanghulu/bite2.mp3',
  './assets/tanghulu/bite3.mp3',
  './assets/tanghulu/bite4.mp3',
  './assets/tanghulu/hyungwon-photo.png',
  './assets/tanghulu/tanghulu-icon-180.png',
  './assets/tanghulu/tanghulu-icon-192.png',
  './assets/tanghulu/tanghulu-icon-512-maskable.png',
  './assets/tanghulu/tanghulu-icon-512.png',
  './assets/world-3d/world-3d-icon-180.png',
  './assets/world-3d/world-3d-icon-192.png',
  './assets/world-3d/world-3d-icon-512-maskable.png',
  './assets/world-3d/world-3d-icon-512.png',
  './block-world.html',
  './bungeoppang.html',
  './burger.html',
  './dress-up.html',
  './duo-arcade.html',
  './fashion-codi.html',
  './grow-garden.html',
  './kart-race.html',
  './lock-1300.js',
  './manifest-block-world.json',
  './manifest-bungeoppang.json',
  './manifest-burger.json',
  './manifest-dress-up.json',
  './manifest-duo-arcade.json',
  './manifest-fashion-codi.json',
  './manifest-games.json',
  './manifest-grow-garden.json',
  './manifest-kart.json',
  './manifest-marble.json',
  './manifest-matchstick.json',
  './manifest-memory-match.json',
  './manifest-pacman.json',
  './manifest-piano.json',
  './manifest-pinball.json',
  './manifest-skydive.json',
  './manifest-snake.json',
  './manifest-suika.json',
  './manifest-tanghulu.json',
  './manifest-world-3d.json',
  './manifest.webmanifest',
  './marble.html',
  './matchstick-data.js',
  './matchstick.html',
  './memory-match.html',
  './pacman.html',
  './piano.html',
  './pinball.html',
  './pwa-install.js',
  './skydive.html',
  './snake.html',
  './study-key.js',
  './suika.html',
  './tanghulu.html',
  './world-3d.html',
  './world-coins.js',
  './world-seat.js',
  './world-timer.js',
  './world-voice.js',
  /* 🧪 슬라임·스퀴시 ASMR + 실녹음 CC0 슬라임·키캡·크런치 소리 */
  './slime-asmr.html',
  './assets/slime/slime-icon-180.png',
  './assets/slime/slime-icon-192.png',
  './assets/slime/slime-icon-512-maskable.png',
  './assets/slime/slime-icon-512.png',
  './slime-audio/bubble1.mp3',
  './slime-audio/bubble2.mp3',
  './slime-audio/crunch-candy.mp3',
  './slime-audio/crunch-chew.mp3',
  './slime-audio/crunch-crack.mp3',
  './slime-audio/crunch-crisp.mp3',
  './slime-audio/key-enter.mp3',
  './slime-audio/key-mech.mp3',
  './slime-audio/key-tap1.mp3',
  './slime-audio/slime-gooey.mp3',
  './slime-audio/slime-impact.mp3',
  './slime-audio/slime-splat.mp3',
  './slime-audio/slime-squish1.mp3',
  './slime-audio/slime-squish2.mp3',
  './slime-audio/slime-stretch.mp3',
  /* 💅 네일아트 샵 + 실녹음 CC0 붓·파일·팝·스프레이·차임·스파클·클릭·코인 소리 */
  './manifest-nail.json',
  './nail-salon.html',
  './assets/nail/nail-icon-180.png',
  './assets/nail/nail-icon-192.png',
  './assets/nail/nail-icon-512-maskable.png',
  './assets/nail/nail-hand-default.webp',
  './assets/nail/nail-icon-512.png',
  './nail-audio/brush.mp3',
  './nail-audio/chime.mp3',
  './nail-audio/click.mp3',
  './nail-audio/coin.mp3',
  './nail-audio/nail-file.mp3',
  './nail-audio/pop.mp3',
  './nail-audio/sparkle.mp3',
  './nail-audio/spray.mp3',
  /* ⌨️ 윤진·형원 키보드 대탈출 — 3D 키캡 오비 + 실녹음 CC0 기계식 키캡 소리 + PWA 아이콘/매니페스트 */
  './duck-keyboard-escape.html',
  './manifest-keyboard.json',
  './assets/keyboard/keyboard-icon-180.png',
  './assets/keyboard/keyboard-icon-192.png',
  './assets/keyboard/keyboard-icon-512.png',
  './assets/keyboard/keyboard-icon-512-maskable.png',
  './duck-audio/key-cream1.mp3',
  './duck-audio/key-cream2.mp3',
  './duck-audio/key-cream3.mp3',
  './duck-audio/key-thock1.mp3',
  './duck-audio/key-thock2.mp3',
  './duck-audio/key-thock3.mp3',
  './duck-audio/key-clack1.mp3',
  './duck-audio/key-clack2.mp3',
  './duck-audio/key-clack3.mp3',
  './duck-audio/key-clack4.mp3',
  './duck-audio/key-space.mp3',
  './duck-audio/key-space2.mp3',
  './duck-audio/jump.mp3',
  './duck-audio/chime.mp3',
  './duck-audio/levelup.mp3',
  './duck-audio/pop.mp3',
  './duck-audio/tap.mp3',
  './duck-audio/coin.mp3',
  './duck-audio/unlock.mp3',
  './duck-audio/ding-bell.mp3',
  './duck-audio/ding-sparkle.mp3',
  './duck-audio/ding-shine.mp3',
  './duck-audio/ding-burst.mp3',
  './duck-audio/hammer-pop.mp3',
  './duck-audio/wax-crunch.mp3',
  './duck-audio/pillow-soft.mp3',
  './duck-audio/bubble-rise.mp3',
  './duck-audio/gooey-splat.mp3',
  './duck-audio/candy-crack.mp3',
];

/* 🧱 게임이 CDN에서 불러오는 것들 중 '없으면 화면이 못 열리는' 것만 미리 담는다
   (3D 가족 마을·피클 카트 월드의 three.js — 이게 없으면 3D 화면 자체가 안 뜬다) */
const CDN_FILES = [
  'https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.module.min.js'
];

/* sw.js 위치를 기준으로 절대 URL/경로를 만든다 (GitHub Pages 하위 경로 /Arcade/ 에서도 동작) */
const BASE = new URL('./', self.location).pathname;            // '/Arcade/'
const SHELL_URLS = SHELL_FILES.map(function (p) { return new URL(p, self.location).href; });
const SHELL_PATHS = {};
SHELL_URLS.forEach(function (u) { SHELL_PATHS[new URL(u).pathname] = u; });

/* ---------- 캐시에 담기 (하나가 실패해도 설치는 끝나게 하나씩) ---------- */
function addOne(cache, url) {
  return cache.add(new Request(url, { cache: 'reload' })).catch(function () {
    /* CORS 헤더가 없는 파일은 opaque 로라도 담아 둔다 */
    return fetch(url, { mode: 'no-cors', cache: 'reload' })
      .then(function (res) { return cache.put(url, res); })
      .catch(function () { /* 개별 실패 무시 */ });
  });
}

function precacheAll() {
  return Promise.all([
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(SHELL_URLS.map(function (url) { return addOne(cache, url); }));
    }),
    caches.open(CDN_CACHE).then(function (cache) {
      return Promise.all(CDN_FILES.map(function (url) { return addOne(cache, url); }));
    })
  ]);
}

self.addEventListener('install', function (event) {
  event.waitUntil(precacheAll().then(function () { return self.skipWaiting(); }));
});

/* 오락실의 '📴 지금 저장' 버튼 → 지금 다시 받아 담는다 */
self.addEventListener('message', function (event) {
  const d = event.data || {};
  if (d.type !== 'ARCADE_PRECACHE') return;
  event.waitUntil(precacheAll().then(function () {
    if (event.source && event.source.postMessage) {
      event.source.postMessage({ type: 'ARCADE_PRECACHE_DONE', total: SHELL_FILES.length });
    }
  }).catch(function () {}));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (n) {
        // 이 앱의 옛 셸 캐시만 정리 — CDN 캐시·다른 앱 캐시는 건드리지 않는다
        if (n !== CACHE_NAME && n.indexOf('chae-arcade-shell-') === 0) return caches.delete(n);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

/* ---------- CDN 화이트리스트 ---------- */
function isCdnAsset(url) {
  const h = url.host, p = url.pathname;
  if (h === 'cdn.jsdelivr.net') {
    return p.indexOf('/gh/orioncactus/pretendard@') === 0 || p.indexOf('/npm/three@') === 0;
  }
  if (h === 'unpkg.com') return p.indexOf('/three@') === 0;
  if (h === 'cdnjs.cloudflare.com') return p.indexOf('/ajax/libs/three.js/') === 0;
  if (h === 'fonts.googleapis.com') return p.indexOf('/css') === 0;
  if (h === 'fonts.gstatic.com') return true;
  return false;
}

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin !== self.location.origin) {
    /* 외부 CDN에 있는 3D 엔진·글꼴만 캐시 우선. Firebase·YouTube 등은 손대지 않는다. */
    if (isCdnAsset(url)) event.respondWith(cdnFirst(req));
    return;
  }

  if (url.pathname.indexOf(BASE) !== 0) return;    // /Arcade/ 밖(다른 앱)은 그대로 네트워크

  const hit = SHELL_PATHS[url.pathname];
  if (!hit) return;                                 // 프리캐시 목록에 없으면(version.json 등) 그대로 네트워크

  event.respondWith(staleWhileRevalidate(req, hit));
});

/* 캐시 먼저 → 있으면 '즉시' 응답하고 뒤에서 조용히 새 파일로 바꿔 둔다 (오프라인에서 바로 뜬다) */
function staleWhileRevalidate(req, canonUrl) {
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(canonUrl, { ignoreSearch: true }).then(function (cached) {
      const fresh = fetch(req).then(function (res) {
        if (res && res.ok) cache.put(canonUrl, res.clone()).catch(function () {});
        return res;
      }).catch(function () { return null; });

      if (cached) {
        fresh.catch(function () {});
        return cached;
      }
      return fresh.then(function (res) {
        if (res) return res;
        return cache.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || offlineResponse(req);
        });
      });
    });
  });
}

/* CDN 파일 — 캐시에 있으면 그대로, 없으면 받아서 담아 둔다 */
function cdnFirst(req) {
  return caches.open(CDN_CACHE).then(function (cache) {
    return cache.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()).catch(function () {});
        return res;
      }).catch(function () {
        return new Response('', { status: 504, statusText: 'offline' });
      });
    });
  });
}

/* 캐시에도 없을 때의 최소 응답 */
function offlineResponse(req) {
  const isDoc = req.mode === 'navigate' || (req.destination === 'document');
  if (isDoc) {
    return new Response(
      '<!doctype html><html lang="ko"><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>오프라인 · 채씨네 게임 오락실</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;' +
      'font-family:system-ui,\'Apple SD Gothic Neo\',\'Malgun Gothic\',sans-serif;background:#F3F1FF;color:#2C1B6B;text-align:center">' +
      '<div><div style="font-size:44px">📴</div><p style="font-size:18px;font-weight:800;margin:12px 0 6px">오프라인 상태예요</p>' +
      '<p style="font-size:14px;color:#5A5170;margin:0;line-height:1.6">이 게임은 아직 저장되지 않았어요.<br>인터넷이 될 때 오락실을 한 번 열어 두면 다음부터는 오프라인에서도 즐길 수 있어요.</p>' +
      '<p style="margin-top:12px"><a href="./" style="color:#4B2FD1;font-weight:800">🎮 오락실로 돌아가기</a></p></div></body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
  return new Response('offline', { status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
