# 🕹️ 채씨네 게임 오락실 (Arcade)

`seyeonac4-cell/pokemon-quest` 안에 있던 **게임 오락실(`games.html`)과 게임 18종**을 독립 PWA로 분리하고, 2026-12-24 🪂 **스카이다이브**(`skydive.html`)를 더한 저장소입니다(게임 19종).

- 주소: **https://seyeonac4-cell.github.io/Arcade/**
- 앱 이름: 채씨네 게임 오락실 (`short_name`: 게임 오락실)
- 설치: 주소를 연 뒤 **📲 앱으로 설치** (또는 브라우저 메뉴 → 앱 설치)

## 구성

| 구분 | 파일 |
|---|---|
| 오락실 메인 | `index.html` (= `games.html`, 옛 주소 호환용 동일 파일) |
| 게임 19종 | `skydive.html`(🪂 스카이다이브) · `marble.html`(부루마블) · `duo-arcade.html` · `matchstick.html` · `snake.html` · `pacman.html` · `memory-match.html` · `suika.html` · `pinball.html` · `bungeoppang.html` · `burger.html` · `tanghulu.html` · `fashion-codi.html` · `block-world.html` · `grow-garden.html` · `dress-up.html` · `world-3d.html` · `kart-race.html` · `piano.html` |
| 공용 스크립트 | `study-key.js`(오늘의 놀이 열쇠·15분 타이머) · `activity-log.js` · `pwa-install.js` · `world-coins.js` · `world-seat.js` · `world-timer.js` · `world-voice.js` · `matchstick-data.js` · `lock-1300.js` |
| 에셋 | `assets/<게임>/…` (아이콘·`matter.min.js`·`engine.wav`·`bite*.mp3` 등) |
| PWA | `manifest.webmanifest` · 각 게임 `manifest-*.json` · `sw.js` · `version.json` |

## 오프라인

- `sw.js` (캐시 `chae-arcade-shell-v3`, CDN `chae-arcade-cdn-v1`)가 위 파일 전부를 install 때 프리캐시합니다.
- 인터넷이 될 때 한 번만 열어 두면 비행기 모드에서도 오락실 메인과 게임 19종이 열립니다.
- Firebase RTDB(공부 열쇠·코인·PIN `1212`·이용 기록)는 `pokemon-quest`의 `family-lim-7660`을 **그대로** 씁니다. 오프라인에서는 이 기기에 저장된 열쇠로 동작합니다.
- 3D 게임(3D 가족 마을·피클 카트 월드)의 three.js만 CDN 캐시에 미리 담습니다. Firebase SDK·글꼴 CDN은 오프라인에서 네트워크 오류가 날 수 있지만 게임 진행에는 영향이 없습니다(기본 글꼴로 대체).
- 온라인 상태에서는 Stale-While-Revalidate 로 캐시를 즉시 보여 주고 뒤에서 새 파일로 갱신합니다.

## 업데이트할 때

1. `pokemon-quest`의 원본(`games.html`, 게임 html, 공용 js, `assets/<게임>/`, 매니페스트)을 이 저장소로 복사하고 아래 링크만 유지합니다.
   - 게임 안 **앱 모음/홈(←)** 링크 → `./` (오락실 메인)
   - 공부 미션 링크(수학·영단어)·푸터의 앱 모음/대시보드 → `https://seyeonac4-cell.github.io/pokemon-quest/…` 절대 주소
   - 각 게임 매니페스트 `id` → `/Arcade/<파일>.html`, `start_url` → `./<파일>.html`, `scope` → `./`
2. `sw.js` 의 `CACHE_NAME`(v 번호)과 `version.json` 의 `v` 를 올립니다.
3. 커밋·푸시 → GitHub Pages(`main` / 루트) 자동 배포.
