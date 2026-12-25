# KS 앱스토어

직접 만든 앱을 친구·가족과 나눠 쓰는 작은 앱스토어입니다. 첫 화면은 제주도 지도이고, 지역이 분류, 동네 하나가 앱 하나예요.

- 주소: https://aznail1980-ctrl.github.io/ks-app-store/
- 화면: GitHub Pages / 로그인·데이터: Firebase(ks-app-store) Authentication + Firestore

## 파일 구성

| 파일 | 하는 일 |
|---|---|
| `index.html` | 앱 전체 (화면, 동작). 맨 위 `:root` 블록에서 색·글꼴·간격을 바꿀 수 있어요 |
| `jeju/map.js` | 제주 지도 (지역·동네 자리, 앱마다 나오는 장면, 움직임) |
| `jeju/art/` | 직접 만든 그림. 고친 뒤에는 `index.html`의 `ASSET_V` 값을 바꿔 주세요 |
| `jeju/font/` | 제목 글꼴 제주명조 (SIL OFL, 사용 조건은 같은 폴더의 `OFL.txt`) |
| `jeju/gsap.min.js` | 움직임 도구 GSAP (gsap.com 표준 무료 사용권) |
| `assets/illust/guide-*.svg` | 설치 방법 안내 그림 |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | 홈 화면 아이콘 (마지막 것은 안드로이드의 둥근 자르기용) |
| `assets/brand/favicon-48.png` | 브라우저 탭 아이콘 |
| `manifest.json` | 홈 화면에 추가했을 때의 이름·아이콘 |
| `firestore.rules` | 보안 규칙. **진짜 보안은 여기서 지켜요** |
| `redirect/` | 예전 주소(ks-app-store.web.app)에 남겨 둔 '이사 안내' 페이지 |
| `scripts/app-rules.mjs` | 자동 실행이 따르는 규칙 (지역 이름, 지운 앱 보관 기간, 새 앱 판단) |
| `scripts/update-guides.mjs` | 화면을 찍고 AI가 가이드·소개를 쓰고, 안 열리는 앱과 지운 앱을 살피는 자동 실행 |
| `scripts/check-new.mjs` | 두 시간마다 새 앱이 있는지만 가볍게 보는 확인 |
| `.github/workflows/app-guides.yml` | 위 스크립트가 도는 시간표 |

## 앱 올리기와 지우기

- **올리기**: 관리 → 앱 올리기에 주소만 붙여 넣기 (여러 개면 한 줄에 하나씩). 이름·소개·할 수 있는 일·지역·아이콘·동네 자리는 저절로 정해져요. 마음에 안 드는 것만 ⋯ 에서 고치면 돼요.
- **지우기**: 관리 → 앱 목록 ⋯ → 지우기. 바로 사라지고 8초 동안 되돌리기가 나와요. 그 뒤에도 '지운 앱'에서 30일 동안 되살릴 수 있고, 30일이 지나면 후기·가이드와 함께 저절로 정리돼요.
- 코드를 고치거나 다시 올릴 필요는 없어요.

## 저절로 하는 일

- **두 시간마다**: 새로 올린 앱이 있을 때만 화면을 찍어 초간단 가이드를 만들어요.
- **매일 새벽 3시 무렵**: 모든 앱을 휴대폰 크기로 열어 보고, 어제와 달라진 앱만 가이드·소개를 새로 써요. 안 열리는 앱은 이틀째부터 관리 화면 '지금 하실 일'에 나와요.
- 결과는 Firestore `guides/앱ID`(사진·설명)와 `apps/앱ID`(소개)에 저장돼요. 사진은 공개 저장소에 올라가지 않아요.
- 가이드를 만들지 않는 앱: 이름에 `업무관리지원`, `네모냥이`가 들어간 앱 (`index.html`과 스크립트의 `GUIDE_EXCLUDE`).
- 처음 한 번: Firebase 서비스 계정 키를 GitHub 비밀값 `FIREBASE_SERVICE_ACCOUNT`로 넣어 주세요 (관리 → 설정에 순서가 있어요).
- 지금 바로 돌리기: 저장소 → Actions → ‘앱 가이드·소개 자동 만들기’ → Run workflow.
- 저장소가 60일 동안 아무 변화가 없으면 GitHub이 예약 실행을 멈춰요. 사흘 넘게 멈추면 관리 화면에 '다시 켜기'가 나와요.

## 고친 내용을 사이트에 반영하기

```bash
git add -A
git commit -m "무엇을 바꿨는지"
git push
```

push 하고 1~2분 뒤 사이트에 반영돼요.

## 관리자가 한 번 해 둘 일

1. **보안 규칙 반영**: `firebase deploy --only firestore:rules --project ks-app-store` 또는 Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 내용을 붙여 넣고 게시
2. **AI 연결**: 앱에 관리자로 로그인 → 관리 → 설정에서 Gemini API 키 입력.
   키는 Google Cloud 콘솔에서 사용처를 `https://aznail1980-ctrl.github.io/*` 로 제한해 두세요.
3. **로그인 허용 주소**: Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 `aznail1980-ctrl.github.io` 추가

## 화면 주소

- `#/` 지도 · `#/me` 내 정보 · `#/admin` 관리 (`/users` 회원, `/reviews` 후기, `/trash` 지운 앱, `/settings` 설정)
- `#/app/앱ID` 특정 앱 상세 (이 주소를 친구에게 보내면 그 앱이 바로 열려요)
