// ════════════════════════════════════════════════════════════
//  새벽 자동 실행이 쓰는 규칙 모음 (계산만 하고, 저장은 update-guides.mjs 가 함)
//  지역 이름과 30일은 index.html 의 ZONES · TRASH_DAYS 와 같게 유지하세요.
// ════════════════════════════════════════════════════════════
export const TRASH_DAYS = 30;                                  // 지운 앱을 보관하는 날
export const ZONES = {
  "나들이": "밖에 나갈 때 쓰는 앱", "일": "일과 공부, 투자를 돕는 앱", "살림": "용돈과 휴대폰, 집안일을 챙기는 앱",
  "모임": "가족, 친구와 함께 쓰는 앱", "쉼": "듣고, 놀고, 비우는 앱",
};
const OLD = { "업무": "일", "분석": "일", "소통": "모임", "관리": "살림", "기타": "쉼" };   // 예전 카테고리 → 지역
const DAY = 864e5;
export const ms = t => !t ? 0 : typeof t.toMillis === "function" ? t.toMillis() : t.seconds ? t.seconds * 1000 : Number(t) || 0;

export const zoneOf = ap => ZONES[ap.category] ? ap.category : OLD[ap.category] || "쉼";
export const inTrash = ap => !!ap.deletedAt;
// 지운 지 30일이 지난 앱 (이때 후기와 가이드까지 완전히 정리)
export const toPurge = (apps, now = Date.now()) => apps.filter(a => inTrash(a) && ms(a.deletedAt) && now - ms(a.deletedAt) > TRASH_DAYS * DAY);
// 막 올라와서 아직 한 번도 살펴보지 않은 앱
export const isFresh = ap => !inTrash(ap) && !ap.guideStatus && !ap.autoFp;

// 주소가 열렸는지: 없는 주소(404·410)와 서버 고장(5xx)만 '안 열림'. 로봇을 막는 응답(401·403·429)은 사람에게는 열리므로 정상
export const opened = status => !(status === 404 || status === 410 || status >= 500);
// '며칠째 안 열려요' 세기: 하루에 한 번만 더하고, 열리면 0으로. 바꿀 것이 없으면 null
export function nextOpen(ap, ok, now = Date.now()) {
  const n = ap.openFail || 0;
  if (ok) return n ? { openFail: 0 } : null;
  if (n && now - ms(ap.openAt) < DAY / 2) return null;
  return { openFail: n + 1 };
}
// 모든 앱이 한꺼번에 안 열리면 앱이 아니라 실행 컴퓨터의 인터넷 문제 → 세지 않음
export const netDown = results => results.length > 1 && results.every(r => !r.ok);

// 관리자가 정하지 않은 것(이름·지역)만 AI 답으로 채움. 실제 화면을 봤을 때 한 번만 하고, 그 뒤로는 바꾸지 않음
export function autoFill(ap, ai, sawScreen) {
  const u = {};
  if (ai.want) u.want = ai.want;
  if (!sawScreen) return u;
  if (ap.nameAuto) { u.nameAuto = false; if (ai.name) u.name = ai.name; }
  if (ap.catAuto) { u.catAuto = false; if (ZONES[ai.category] && ai.category !== zoneOf(ap)) { u.category = ai.category; u.village = ""; } }   // 동네는 앱스토어가 다시 붙임
  return u;
}
