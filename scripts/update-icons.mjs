// 앱 아이콘 따라가기: 두 시간마다 앱의 아이콘을 보고, 바뀐 앱만 새 그림으로 바꿉니다.
// 설치 파일(APK)은 커서 새벽에만 다시 받고, 아직 아이콘이 없는 앱은 바로 받습니다. 로그가 공개라 개수만 찍습니다.
import admin from "firebase-admin";
import { inTrash } from "./app-rules.mjs";
import { iconOf } from "./icons.mjs";

if (!process.env.FIREBASE_SERVICE_ACCOUNT) { console.log("Firebase 연결 값이 없어 건너뜁니다."); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore(), light = process.env.NEW_ONLY === "true";
const list = (await db.collection("apps").get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(a => !inTrash(a) && !a.iconPin);
let changed = 0, none = 0;
const one = async ap => {
  try {
    const u = await iconOf(ap, { apk: !light || !ap.autoIcon });
    if (u) { await db.doc(`apps/${ap.id}`).update(u); changed++; } else if (!ap.autoIcon) none++;
  } catch { if (!ap.autoIcon) none++; }                             // 잠깐 안 열리는 앱은 지금 아이콘을 그대로 둠
};
await Promise.all([0, 1, 2, 3].map(async () => { while (list.length) await one(list.shift()); }));
console.log(`아이콘 바뀐 앱 ${changed}개${none ? `, 아이콘을 못 찾은 앱 ${none}개` : ""}`);
