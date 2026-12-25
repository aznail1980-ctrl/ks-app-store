// 두 시간마다 도는 가벼운 확인: 막 올라온 앱이 있을 때만 다음 단계(화면 찍기)로 넘어감
// 로그가 공개라서 개수만 찍습니다.
import { appendFileSync } from "node:fs";
import admin from "firebase-admin";
import { isFresh } from "./app-rules.mjs";

let n = 0;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  n = (await admin.firestore().collection("apps").get()).docs.filter(d => isFresh(d.data())).length;
}
console.log(n ? `새 앱 ${n}개를 살펴볼게요.` : "새 앱이 없어서 여기서 끝나요.");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `go=${n > 0}\n`);
