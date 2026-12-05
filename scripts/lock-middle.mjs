// 중등 퀴즈 문제 잠그기 / 풀기 (어휘 퀴즈 한자 페이지와 같은 방식: PBKDF2 + AES-GCM)
//
//   잠그기: node scripts/lock-middle.mjs lock   middle-world 1919
//           → middle-world/data/*.js 를 모아 middle-world/data.enc.js 로 암호화
//   풀기  : node scripts/lock-middle.mjs unlock middle-world 1919
//           → middle-world/data.enc.js 를 풀어 middle-world/data/*.js 로 되돌림(고칠 때)
//
// data/ 폴더(풀린 문제)는 .gitignore 에 들어 있어 저장소에 올라가지 않아요.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";
import vm from "node:vm";

const [mode, dir, pw] = process.argv.slice(2);
if (!["lock", "unlock"].includes(mode) || !dir || !pw) {
  console.error("사용법: node scripts/lock-middle.mjs lock|unlock <middle|middle-world> <비밀번호>");
  process.exit(1);
}
const IT = 200000;
const b64 = (u8) => Buffer.from(u8).toString("base64");
const unb64 = (s) => new Uint8Array(Buffer.from(s, "base64"));
async function keyFor(pw, salt) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: IT, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

if (mode === "lock") {
  const ctx = { QUIZ: {} };
  vm.createContext(ctx);
  const files = readdirSync(`${dir}/data`).filter((f) => f.endsWith(".js")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  for (const f of files) vm.runInContext(readFileSync(`${dir}/data/${f}`, "utf8"), ctx, { filename: f });
  const json = JSON.stringify(ctx.QUIZ);
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFor(pw, salt), new TextEncoder().encode(json)));
  writeFileSync(`${dir}/data.enc.js`, `/* 문제는 비밀번호로 잠겨 있어요 (scripts/lock-middle.mjs) */\nwindow.MID_LOCK=${JSON.stringify({ it: IT, salt: b64(salt), iv: b64(iv), data: b64(data) })};\n`);
  console.log(`${dir}: ${files.length}개 단원을 잠갔어요 → ${dir}/data.enc.js`);
} else {
  const src = readFileSync(`${dir}/data.enc.js`, "utf8");
  const L = JSON.parse(src.slice(src.indexOf("{"), src.lastIndexOf("}") + 1));
  const buf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(L.iv) }, await keyFor(pw, unb64(L.salt)), unb64(L.data));
  const Q = JSON.parse(new TextDecoder().decode(buf));
  if (!existsSync(`${dir}/data`)) mkdirSync(`${dir}/data`);
  for (const id in Q) writeFileSync(`${dir}/data/${id}.js`, `QUIZ['${id}']=${JSON.stringify(Q[id], null, 1)};\n`);
  console.log(`${dir}: ${Object.keys(Q).length}개 단원을 풀었어요 → ${dir}/data/`);
}
