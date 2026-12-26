// 앱 아이콘 가져오기: 앱이 스스로 밝혀 둔 아이콘(홈 화면용 → 설치 정보 → 탭용)을 읽어 144px 그림 하나로 만듭니다.
// 두 시간마다 다시 보고, 앱에서 아이콘이 바뀌었을 때만 앱스토어의 그림도 바꿉니다. APK 앱은 설치 파일 안에서 꺼냅니다.
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import sharp from "sharp";

const SIZE = 144;
const DEFAULTS = /(^|\/)(vite|next|react|logo192|logo512)\.(svg|png)$/i;      // 만들기 도구가 넣어 둔 기본 그림은 앱 아이콘이 아님
const hash = b => createHash("sha256").update(b).digest("hex").slice(0, 20);
async function get(url, max = 4e6, ms = 15_000) {
  if (!/^https?:/i.test(url)) return null;
  const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(ms), headers: { "user-agent": "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36" } });
  if (!r.ok || +r.headers.get("content-length") > max) { await r.body?.cancel(); return null; }
  const b = Buffer.from(await r.arrayBuffer());
  return b.length && b.length <= max ? { b, url: r.url } : null;
}

// ── 웹 앱 ──────────────────────────────────────────────
const attr = (t, n) => { const m = t.match(new RegExp(`\\b${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")); return m ? (m[1] ?? m[2] ?? m[3]).replace(/&amp;/g, "&") : ""; };
const side = s => Math.max(0, ...String(s || "").split(/\s+/).map(x => parseInt(x) || 0));
export function linksOf(html, page) {
  let base = page; const bt = html.match(/<base\b[^>]*>/i); try { if (bt) base = new URL(attr(bt[0], "href"), page).href; } catch {}
  return [...html.matchAll(/<link\b[^>]*>/gi)].flatMap(([t]) => {
    const rel = attr(t, "rel").toLowerCase(), href = attr(t, "href"); if (!href || !/icon|manifest/.test(rel) || /mask-icon/.test(rel)) return [];
    try { return [{ rel, href: new URL(href, base).href, size: side(attr(t, "sizes")) }]; } catch { return []; }
  });
}
// 좋은 순서: 홈 화면용 → 설치 정보의 큰 그림 → 큰 탭용 → 흔한 이름 → 작은 탭용
export function rank(links, manifest, page) {
  const out = [], add = (href, score, maskable = false) => { if (!DEFAULTS.test(href.split(/[?#]/)[0])) out.push({ href, score, maskable }); };
  for (const l of links) {
    const svg = /\.svg([?#]|$)/i.test(l.href);
    if (/apple-touch/.test(l.rel)) add(l.href, svg ? 850 : l.size && l.size < 120 ? 500 : 1000 + Math.min(l.size, 200));
    else if (/icon/.test(l.rel)) add(l.href, svg ? 700 : l.size >= 96 ? 750 : 200 + l.size);
  }
  for (const i of manifest?.icons || []) {
    const s = side(i.sizes), any = !i.purpose || /any/.test(i.purpose);
    if (i.src && !/monochrome/.test(i.purpose || "")) add(i.src, (any ? 900 : 800) + (s >= 96 ? Math.min(s, 512) / 100 : -500), !any);
  }
  for (const [n, s] of [["apple-touch-icon.png", 420], ["icon-192.png", 410], ["favicon.svg", 400], ["favicon.png", 150], ["favicon.ico", 100]])
    for (const p of [page, new URL("/", page).href]) add(new URL(n, p).href, s);
  const seen = new Set();
  return out.sort((a, b) => b.score - a.score).filter(o => !seen.has(o.href) && seen.add(o.href)).slice(0, 14);
}
// .ico 안에 든 그림 가운데 가장 큰 PNG
function fromIco(b) {
  if (b.length < 22 || b.readUInt32LE(0) !== 0x10000) return b;
  const L = Array.from({ length: Math.min(b.readUInt16LE(4), 20) }, (_, i) => { const n = b.readUInt32LE(6 + i * 16 + 8), o = b.readUInt32LE(6 + i * 16 + 12); return b.subarray(o, o + n); }).filter(x => x.length > 8 && x.readUInt32BE(0) === 0x89504e47);
  return L.sort((x, y) => y.length - x.length)[0] || b;
}
async function draw(buf, { maskable = false, min = 48 } = {}) {
  const b = fromIco(buf), meta = await sharp(b).metadata(), svg = meta.format === "svg", m = Math.min(meta.width, meta.height);
  if (!svg && m < min) return null;
  let img = sharp(b, svg ? { density: Math.min(2400, Math.max(72, 72 * SIZE * 2 / Math.max(1, m))) } : {});
  if (maskable) {                                                                 // 휴대폰이 잘라 쓰는 그림은 가운데 80%만
    const p = await img.png().toBuffer({ resolveWithObject: true }), w = p.info.width, h = p.info.height, k = Math.round(Math.min(w, h) * .8);
    img = sharp(p.data).extract({ left: (w - k) >> 1, top: (h - k) >> 1, width: k, height: k });
  }
  const png = await img.resize(SIZE, SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().png().toBuffer();
  const c = (await sharp(png).stats()).channels;                    // 속이 빈 그림(투명하거나 한 가지 색)은 버림
  if (c[3]?.max < 40 || c.every(x => x.stdev < 2)) return null;
  return "data:image/webp;base64," + (await sharp(png).webp({ quality: 86, alphaQuality: 90 }).toBuffer()).toString("base64");
}
export async function webIcon(url, old = "", more = []) {
  const page = await get(url, 6e6); if (!page) return null;
  const links = [...linksOf(page.b.toString("utf8"), page.url), ...more], mf = links.find(l => /manifest/.test(l.rel)); let manifest = null;
  if (mf) try {
    const m = await get(mf.href, 1e6); manifest = JSON.parse(m.b.toString("utf8").replace(/^\uFEFF/, ""));
    manifest.icons = (manifest.icons || []).flatMap(i => { try { return [{ ...i, src: new URL(i.src, m.url).href }]; } catch { return []; } });
  } catch { manifest = null; }
  for (const c of rank(links.filter(l => !/manifest/.test(l.rel)), manifest, page.url)) {
    try {
      const f = await get(c.href); if (!f || /^\s*(<!doctype html|<html)/i.test(f.b.subarray(0, 200).toString("utf8"))) continue;   // 없는 파일 대신 첫 화면을 주는 사이트가 많음
      const sig = hash(f.b); if (sig === old) return { sig, same: true };
      const src = await draw(f.b, c); if (src) return { sig, src };
    } catch {}
  }
  return null;
}

// ── APK (안드로이드 설치 파일) ──────────────────────────
function unzip(b) {
  let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--; if (e < 0) return null;
  const files = new Map(); let p = b.readUInt32LE(e + 16);
  for (let n = b.readUInt16LE(e + 10); n--;) {
    if (b.readUInt32LE(p) !== 0x02014b50) break;
    const nl = b.readUInt16LE(p + 28); files.set(b.toString("utf8", p + 46, p + 46 + nl), { m: b.readUInt16LE(p + 10), c: b.readUInt32LE(p + 20), o: b.readUInt32LE(p + 42) });
    p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return { names: [...files.keys()], read(n) { const f = files.get(n); if (!f) return null; const s = f.o + 30 + b.readUInt16LE(f.o + 26) + b.readUInt16LE(f.o + 28), d = b.subarray(s, s + f.c); return f.m ? inflateRawSync(d) : d; } };
}
// 안드로이드가 쓰는 압축된 그림 설명(XML)을 읽음
function axml(b) {
  const S = [], root = { n: "", a: {}, c: [] }, st = [root]; let p = 8;
  while (p + 8 <= b.length) {
    const t = b.readUInt16LE(p), z = b.readUInt32LE(p + 4); if (!z) break;
    if (t === 1) {
      const n = b.readUInt32LE(p + 8), u8 = b.readUInt32LE(p + 16) & 256, at = p + b.readUInt32LE(p + 20), hs = b.readUInt16LE(p + 2);
      for (let i = 0; i < n; i++) {
        let o = at + b.readUInt32LE(p + hs + i * 4);
        if (u8) { o += b[o] & 128 ? 2 : 1; let l = b[o++]; if (l & 128) l = (l & 127) << 8 | b[o++]; S.push(b.toString("utf8", o, o + l)); }
        else { let l = b.readUInt16LE(o); o += 2; if (l & 32768) { l = (l & 32767) << 16 | b.readUInt16LE(o); o += 2; } S.push(b.toString("utf16le", o, o + l * 2)); }
      }
    } else if (t === 0x102) {
      const e = { n: S[b.readUInt32LE(p + 20)], a: {}, c: [] }, a0 = p + 16 + b.readUInt16LE(p + 24), az = b.readUInt16LE(p + 26);
      for (let i = 0; i < b.readUInt16LE(p + 28); i++) {
        const q = a0 + i * az, ty = b[q + 15], d = b.readUInt32LE(q + 16);
        e.a[S[b.readUInt32LE(q + 4)]] = ty === 3 ? S[d] : ty === 4 ? b.readFloatLE(q + 16) : ty === 1 ? { ref: d } : ty >= 0x1c && ty <= 0x1f ? { argb: d } : ty === 5 ? (d >> 8) / [1, 128, 32768, 8388608][d >> 4 & 3] : d | 0;
      }
      st.at(-1).c.push(e); st.push(e);
    } else if (t === 0x103) st.pop();
    p += z;
  }
  return root.c[0];
}
const css = c => c && c.argb !== undefined ? [`#${(c.argb & 0xffffff).toString(16).padStart(6, "0")}`, (c.argb >>> 24) / 255] : null;
function vector(zip, name, id) {
  const v = axml(zip.read(name)); if (v?.n !== "vector") return "";
  const stem = name.split("/").pop().replace(/\.xml$/, ""); let g = 0, defs = "";
  const paint = (c, kind, al) => {
    if (c === undefined) return ` ${kind}="none"`;
    const q = css(c); if (q) return ` ${kind}="${q[0]}" ${kind}-opacity="${q[1] * al}"`;
    const f = zip.names.find(n => n.endsWith(`/$${stem}__${g}.xml`)); if (!c.ref || !f) return ` ${kind}="none"`; g++;
    const G = axml(zip.read(f)), a = G.a, gid = `${id}${g}`, stop = (o, k) => { const s = css(k) || ["#000", 0]; return `<stop offset="${o}" stop-color="${s[0]}" stop-opacity="${s[1]}"/>`; };
    const stops = G.c.length ? G.c.map(i => stop(i.a.offset ?? 0, i.a.color)).join("") : [[0, a.startColor], [.5, a.centerColor], [1, a.endColor]].filter(x => x[1]).map(x => stop(...x)).join("");
    defs += a.type === 1 ? `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${a.centerX || 0}" cy="${a.centerY || 0}" r="${a.gradientRadius || 1}">${stops}</radialGradient>`
      : `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${a.startX || 0}" y1="${a.startY || 0}" x2="${a.endX || 0}" y2="${a.endY || 0}">${stops}</linearGradient>`;
    return ` ${kind}="url(#${gid})" ${kind}-opacity="${al}"`;
  };
  const walk = e => e.c.map(x => {
    const a = x.a;
    if (x.n === "group") { const px = a.pivotX || 0, py = a.pivotY || 0; return `<g transform="translate(${(a.translateX || 0) + px} ${(a.translateY || 0) + py}) rotate(${a.rotation || 0}) scale(${a.scaleX ?? 1} ${a.scaleY ?? 1}) translate(${-px} ${-py})">${walk(x)}</g>`; }
    if (x.n !== "path" || typeof a.pathData !== "string") return "";
    return `<path d="${a.pathData.replace(/[<>"&]/g, "")}"${paint(a.fillColor, "fill", a.fillAlpha ?? 1)}${paint(a.strokeColor, "stroke", a.strokeAlpha ?? 1)} stroke-width="${a.strokeWidth || 0}" stroke-linecap="${["butt", "round", "square"][a.strokeLineCap] || "butt"}" stroke-linejoin="${["miter", "round", "bevel"][a.strokeLineJoin] || "miter"}" fill-rule="${a.fillType === 1 ? "evenodd" : "nonzero"}"/>`;
  }).join("");
  const body = walk(v);
  return `<svg width="108" height="108" viewBox="0 0 ${v.a.viewportWidth || 108} ${v.a.viewportHeight || 108}"><defs>${defs}</defs>${body}</svg>`;
}
export async function apkIcon(buf) {
  const zip = unzip(buf); if (!zip) return null;
  const dpi = n => ["ldpi", "mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"].findIndex(d => n.includes(`-${d}`)), best = re => zip.names.filter(n => re.test(n)).sort((a, b) => dpi(b) - dpi(a))[0];
  const whole = best(/^res\/(mipmap|drawable)[^/]*\/(ic_launcher|launcher_icon|app_icon|icon)\.(png|webp)$/);
  if (whole) { const d = zip.read(whole), src = await draw(d).catch(() => null); if (src) return { src, sig: hash(d) }; }
  // 앞그림 + 바탕을 겹친 뒤, 휴대폰이 보여 주는 가운데(108 가운데 72)만 자름
  let sum = "", layers = "";
  for (const part of ["background", "foreground"]) {
    const pic = best(new RegExp(`^res/(mipmap|drawable)[^/]*/ic_launcher_${part}\\.(png|webp)$`)), vec = best(new RegExp(`^res/(mipmap|drawable)[^/]*/ic_launcher_${part}\\.xml$`));
    if (pic) { const d = zip.read(pic), png = await sharp(d).png().toBuffer(); sum += hash(d); layers += `<image width="108" height="108" href="data:image/png;base64,${png.toString("base64")}"/>`; }
    else if (vec) { sum += hash(zip.read(vec)); layers += vector(zip, vec, part[0]); }
  }
  if (!layers) return null;
  const src = await draw(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="18 18 72 72"><rect width="108" height="108" fill="#fff"/>${layers}</svg>`));
  return src && { src, sig: hash(sum) };
}
// 앱 하나: 새 아이콘이면 { autoIcon, iconSig }, 그대로거나 못 찾으면 null (지금 있는 아이콘을 그대로 둠)
export async function iconOf(ap, { apk = true, links = [] } = {}) {
  let r = null;
  if (ap.apkUrl) { const f = apk && await get(ap.apkUrl, 160e6, 90_000); if (f) r = await apkIcon(f.b); }
  else if (ap.url) r = await webIcon(ap.url, ap.autoIcon ? ap.iconSig : "", links);
  return r?.src && (r.sig !== ap.iconSig || !ap.autoIcon) ? { autoIcon: r.src, iconSig: r.sig } : null;
}
