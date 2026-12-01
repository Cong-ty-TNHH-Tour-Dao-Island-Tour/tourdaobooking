// Kịch bản chụp của ĐỢT G3 gỡ lớp kiểu cũ (họ Vận chuyển, 1/12/2026). Khác `chup.mjs` của các đợt khung gốc: phần lớn nút của đợt này nằm ở CHÂN HỘP TRƯỢT,
// nên mỗi màn được BẤM MỞ hộp (chỉ nút mở hộp, theo bộ chọn CSS hoặc «chu:<chữ trên nút>» trong `bang-hop.json`) rồi chụp khung nhìn. KHÔNG bấm nút gửi trong hộp: không ghi dữ liệu nào.
// Chỉ chạy trên máy thử cục bộ (mặc định cổng 8894, kho ~/tourdao-go-lop-cu-g3 — có tai-khoan.json, phien.json). Ảnh ghi NGOÀI kho.
//
// Chạy từ GỐC kho:
//   node docs/evidence/2026-12-01-go-lop-cu-g3/kich-ban/chup-hop.mjs --ten-bo hien-tai [--so 1,2] [--rong 390,1280]
//   node docs/evidence/2026-12-01-go-lop-cu-g3/kich-ban/chup-hop.mjs --do /chuyen?id=… --bo ADMIN   (chỉ liệt kê nút có data-action của trang, không chụp)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const GOC = process.cwd();
const lay = (k) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : undefined; };
const base = lay("--base") ?? "http://127.0.0.1:8894";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) { console.error("Chỉ chụp trên máy chủ thử cục bộ."); process.exit(2); }
const ra = resolve((lay("--ra") ?? join(homedir(), "tourdao-go-lop-cu-g3")).replace(/^~/, homedir()));
const rel = relative(resolve(GOC), ra);
if (rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))) { console.error(`--ra (${ra}) nằm trong kho: ảnh không được ghi vào kho.`); process.exit(2); }
const RONG = (lay("--rong") ?? "390,1280").split(",").map(Number);
const chon = lay("--so") ? new Set(lay("--so").split(",")) : null;
const tenBo = lay("--ten-bo") ?? "hien-tai";

const { moChrome, dangNhap, sleep } = await import(pathToFileURL(join(GOC, "scripts/giao-dien/cdp.mjs")).href);
const KHOA_TK = { ADMIN: "quantri", SUPER_ADMIN: "toanquyen", DRIVER: "taixe", DRIVER_PARTNER: "taixedt", SALES: "sales" };
const dsTk = Object.fromEntries(JSON.parse(readFileSync(join(ra, "tai-khoan.json"), "utf8")).taiKhoan.map((t) => [t.khoa, t]));
const phienTep = join(ra, "phien.json");
const phien = existsSync(phienTep) ? JSON.parse(readFileSync(phienTep, "utf8")) : {};
async function cookieCua(bo) {
  const tk = dsTk[KHOA_TK[bo]];
  const cu = phien[tk.khoa];
  if (cu && (await fetch(`${base}/api/auth/me`, { headers: { cookie: `${cu.name}=${cu.value}` } }).catch(() => ({ status: 0 }))).status === 200) return cu;
  const moi = await dangNhap(base, tk.sdt, tk.pin);
  phien[tk.khoa] = moi; writeFileSync(phienTep, JSON.stringify(phien));
  return moi;
}
const KHUNG = (w) => (w < 641 ? { w, h: 844, mobile: true, dpr: 2 } : { w, h: 800, mobile: false, dpr: 1 });

async function moTrang(ngan, m, w) {
  const k = KHUNG(w);
  await ngan.khung(k.w, k.h, k.mobile, k.dpr);
  let gioId = null;
  if (m.gio) {
    const lech = Date.parse(m.gio) - Date.now();
    const r = await ngan.s("Page.addScriptToEvaluateOnNewDocument", { source: `(() => { const L = ${lech}; const D = Date; class G extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + L); } static now() { return D.now() + L; } } window.Date = G; })();` });
    gioId = r.result?.identifier ?? null;
  }
  try { await ngan.di(base + m.trang); } finally { if (gioId) await ngan.s("Page.removeScriptToEvaluateOnNewDocument", { identifier: gioId }); }
  await sleep(1300);
  if (/^\/login/.test(String(await ngan.ev("location.pathname")))) throw new Error("bị đẩy về trang Đăng nhập");
}

const chrome = await moChrome();
try {
  if (lay("--do")) {
    const ngan = await chrome.moNgan();
    await ngan.cookie(await cookieCua(lay("--bo") ?? "ADMIN"), base);
    await moTrang(ngan, { trang: lay("--do"), gio: lay("--gio") }, 1280);
    console.log(await ngan.ev(`JSON.stringify([...document.querySelectorAll("button, a[data-action]")].map((b) => [b.dataset.action ?? "", b.className, (b.textContent ?? "").trim().slice(0, 40), b.disabled ? "khoá" : ""]).filter((x) => x[0] || /nut|btn/.test(x[1])), null, 0)`));
  } else {
    const bang = JSON.parse(readFileSync(join(GOC, "docs/evidence/2026-12-01-go-lop-cu-g3/kich-ban/bang-hop.json"), "utf8")).man.filter((m) => !chon || chon.has(String(m.so)));
    const anhDir = join(ra, "anh", tenBo);
    mkdirSync(anhDir, { recursive: true });
    const ketQua = {};
    const ngans = new Map();
    for (const m of bang) {
      let ngan = ngans.get(m.bo);
      if (!ngan) { ngan = await chrome.moNgan(); await ngan.cookie(await cookieCua(m.bo), base); ngans.set(m.bo, ngan); }
      for (const w of RONG) {
        const ten = `${m.so}-${m.ten}-${w}`;
        try {
          await moTrang(ngan, m, w);
          for (const sel of m.bam ?? []) {
            const ok = await ngan.ev(`(() => { const s = ${JSON.stringify(sel)}; const b = s.startsWith("chu:") ? [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === s.slice(4) && x.offsetParent) : document.querySelector(s); if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true; })()`);
            if (!ok) throw new Error(`không thấy nút mở: ${sel}`);
            await sleep(900);
          }
          if (m.bam?.length && !(await ngan.ev(`!!document.querySelector(".sheet-root.open")`))) throw new Error("hộp không mở");
          if (m.chon) for (const sel of m.chon) { await ngan.ev(`(() => { const x = document.querySelector(${JSON.stringify(sel)}); if (x) x.click(); return 0; })()`); await sleep(300); }
          if (m.cuonCuoi) await ngan.ev(`(() => { const b = document.querySelector(".sheet-body"); if (b) b.scrollTop = b.scrollHeight; return 0; })()`);
          if (m.cuonToi) await ngan.ev(`(() => { const x = document.querySelector(${JSON.stringify(m.cuonToi)}); if (x) x.scrollIntoView({ block: "center" }); return 0; })()`);
          await sleep(400);
          const anh = await ngan.s("Page.captureScreenshot", { format: "jpeg", quality: 82, captureBeyondViewport: false });
          writeFileSync(join(anhDir, `${ten}.jpg`), Buffer.from(anh.result.data, "base64"));
          ketQua[ten] = { xong: true, nut: await ngan.ev(`JSON.stringify([...document.querySelectorAll(".sheet-foot button")].map((b) => [b.className, b.dataset.cap ?? "", b.dataset.tong ?? "", (b.textContent ?? "").trim(), b.disabled]))`) };
        } catch (e) { ketQua[ten] = { loi: String(e.message).slice(0, 200) }; }
        console.log(ten, ketQua[ten].loi ?? "xong");
      }
    }
    writeFileSync(join(ra, `trang-thai-${tenBo}.json`), JSON.stringify(ketQua, null, 1));
  }
} finally { await chrome.tat(); }
