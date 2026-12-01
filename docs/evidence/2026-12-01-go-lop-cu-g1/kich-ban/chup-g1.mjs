// Kịch bản chụp ĐỢT G1 gỡ lớp kiểu cũ (Dùng chung + Quản trị, 01/12/2026). Khác chup.mjs của các đợt khung gốc: phần lớn nút của G1 chỉ hiện sau
// một cú bấm (hộp hỏi xác nhận, bảng thông báo, Trợ lý, bảng Giá mùa vụ…), nên mỗi cảnh = mở trang + một thao tác MỞ (không bấm nút ghi nào).
// Cảnh «mau:*» chèn bảng mẫu (bang-mau.ts, đóng gói bằng esbuild lúc chạy) vào trang thật rồi gọi đúng hàm thành phần.
// Chạy từ GỐC kho, máy thử đang bật (đọc thẳng public/ của cây này — chạy `npm run build:web` là thấy):
//   node docs/evidence/2026-12-01-go-lop-cu-g1/kich-ban/chup-g1.mjs --base http://127.0.0.1:8892 --ra ~/tourdao-go-lop-cu-g1 --ten-bo hien-tai [--canh 1,2] [--rong 390,1280]
// Ghi: <ra>/anh/<tên bộ>/<số>-<tên cảnh>-<rộng>.jpg (ảnh màn đầu, ngoài kho). Đăng nhập một lần mỗi tài khoản, cookie giữ ở <ra>/phien.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const GOC = process.cwd();
const lay = (k) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : undefined; };
const base = lay("--base") ?? "http://127.0.0.1:8892";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) { console.error("Chỉ chụp trên máy chủ thử cục bộ."); process.exit(2); }
const ra = resolve((lay("--ra") ?? join(homedir(), "tourdao-go-lop-cu-g1")).replace(/^~/, homedir()));
if (!resolve(ra).startsWith(resolve(GOC, "..")) && resolve(ra).startsWith(resolve(GOC))) { console.error("--ra nằm trong kho."); process.exit(2); }
const RONG = (lay("--rong") ?? "390,1280").split(",").map(Number);
const chon = lay("--canh") ? new Set(lay("--canh").split(",").map(Number)) : null;
const tenBo = lay("--ten-bo") ?? "hien-tai";
const anhDir = join(ra, "anh", tenBo);
mkdirSync(anhDir, { recursive: true });

const { moChrome, dangNhap, sleep } = await import(pathToFileURL(join(GOC, "scripts/giao-dien/cdp.mjs")).href);
const goi = execFileSync(join(GOC, "node_modules/.bin/esbuild"), [join(GOC, "docs/evidence/2026-12-01-go-lop-cu-g1/kich-ban/bang-mau.ts"), "--bundle", "--format=iife", "--log-level=error"], { encoding: "utf8", maxBuffer: 1 << 26 });

// Bấm phần tử đầu tiên khớp bộ chọn (và chứa chữ, nếu có). Chỉ nút MỞ (bảng, hộp, ngăn), không nút ghi.
const bam = (chonLoc, chu) => `(() => { const e = [...document.querySelectorAll(${JSON.stringify(chonLoc)})].find((x) => x.offsetParent !== null && (${JSON.stringify(chu ?? "")} === "" || x.textContent.includes(${JSON.stringify(chu ?? "")}))); if (!e) throw new Error("không thấy ${chonLoc} ${chu ?? ""}"); e.scrollIntoView({ block: "center" }); e.click(); return 1; })()`;
// Nút nằm trong menu «⋯» (ẩn tới khi mở menu): bấm thẳng phần tử, không cần nhìn thấy.
const bamAn = (chonLoc) => `(async () => { for (let i = 0; i < 40; i++) { const e = document.querySelector(${JSON.stringify(chonLoc)}); if (e) { e.click(); return 1; } await new Promise((r) => setTimeout(r, 250)); } throw new Error("không thấy nút trong menu"); })()`;
const mau = (ham, ...a) => `(() => { window.__g1.${ham}(${a.map((x) => JSON.stringify(x)).join(",")}); return 1; })()`;

const CANH = [
  { so: 1, ten: "thanh-tren", tk: "sales", trang: "/orders" },
  { so: 2, ten: "thong-bao", tk: "sales", trang: "/orders", lam: bam("button.bell") },
  { so: 3, ten: "tro-ly", tk: "sales", trang: "/orders", lam: bam("#tl-nut") },
  { so: 4, ten: "hoi-xac-nhan", tk: "sales", trang: "/orders", lam: mau("hoiXacNhan") },
  { so: 5, ten: "mat-mang", tk: "sales", trang: "/orders", lam: mau("matMang") },
  { so: 6, ten: "banner-loi", tk: "sales", trang: "/orders", lam: mau("banner") },
  { so: 7, ten: "canh-bao-trung", tk: "ketoan", trang: "/", lam: mau("canhBaoTrung") },
  { so: 8, ten: "canh-bao-doi-tac", tk: "sales", trang: "/orders", lam: mau("canhBaoDoiTac") },
  { so: 9, ten: "an-han", tk: "ketoan", trang: "/", lam: mau("traSau") },
  { so: 10, ten: "giao-dien", tk: "toanquyen", trang: "/giao-dien" },
  { so: 11, ten: "gia-mua-vu", tk: "toanquyen", trang: "/catalog", lam: [bamAn(".hh-viec-khac"), bamAn('[data-action="gia-mua-vu"]')] },
  { so: 12, ten: "ngung-ban-ngay", tk: "toanquyen", trang: "/catalog", lam: [bamAn(".hh-viec-khac"), bamAn('[data-action="ngung-ban-ngay"]')] },
  { so: 13, ten: "hop-dong-so-dai-ly", tk: "toanquyen", trang: "/hoa-hong", lam: mau("hopDong") },
  { so: 14, ten: "cap-dai-ly-staff", tk: "toanquyen", trang: "/staff" },
  { so: 15, ten: "cap-dai-ly-bang", tk: "toanquyen", trang: "/staff", lam: bam(".cot-cap button") },
  { so: 16, ten: "lich-su-gan", tk: "toanquyen", trang: "/hoa-hong", lam: mau("lichSu", false) },
  { so: 18, ten: "tin-quan-trong", tk: "sales", trang: "/orders", lam: [bam("button.bell"), bam("button.ntf-item", "Tạm ngưng")] }, // mở hộp đọc tin quan trọng (Để sau / Đã hiểu); chỉ đánh dấu đã đọc trên D1 thử
  { so: 19, ten: "anh-gui-khach", tk: "sales", trang: "/order?id=e7ee8ad3-713f-4ef4-a8c9-2d74dbac531a", lam: bam("#send button") }, // hộp «Ảnh gửi khách» (confirmation-dialog): chỉ dựng ảnh trong trình duyệt
  { so: 20, ten: "tao-don-thanh-tren", tk: "sales", trang: "/order-form" }, // trang Tạo đơn ≥ 900: thanh trên KHÔNG lặp nút «Tạo đơn» (kiểm độc lập G1)
  { so: 17, ten: "cap-dai-ly-man", tk: "toanquyen", trang: "/cap-dai-ly", lam: bam(".cot-cap button") },
].filter((c) => !chon || chon.has(c.so));

const dsTk = Object.fromEntries(JSON.parse(readFileSync(join(ra, "tai-khoan.json"), "utf8")).taiKhoan.map((t) => [t.khoa, t]));
const phienTep = join(ra, "phien.json");
const phien = existsSync(phienTep) ? JSON.parse(readFileSync(phienTep, "utf8")) : {};
const conSong = async (ck) => (await fetch(`${base}/api/auth/me`, { headers: { cookie: `${ck.name}=${ck.value}` } }).catch(() => ({ status: 0 }))).status === 200;
async function cookieCua(khoa) {
  if (phien[khoa] && await conSong(phien[khoa])) return phien[khoa];
  phien[khoa] = await dangNhap(base, dsTk[khoa].sdt, dsTk[khoa].pin);
  writeFileSync(phienTep, JSON.stringify(phien));
  return phien[khoa];
}

const chrome = await moChrome();
const ngans = new Map();
const ketQua = [];
try {
  for (const c of CANH) {
    let ngan = ngans.get(c.tk);
    if (!ngan) { ngan = await chrome.moNgan(); await ngan.cookie(await cookieCua(c.tk), base); ngans.set(c.tk, ngan); }
    for (const w of RONG) {
      const mobile = w < 641;
      try {
        await ngan.khung(w, mobile ? 844 : 800, mobile, mobile ? 2 : 1);
        await ngan.di(base + c.trang);
        await sleep(1200);
        if (/^\/login/.test(String(await ngan.ev("location.pathname")))) throw new Error("bị đẩy về Đăng nhập");
        const buoc = c.lam === undefined ? [] : [c.lam].flat();
        if (buoc.some((b) => b.includes("__g1"))) await ngan.ev(goi + ";0");
        for (const b of buoc) { await ngan.ev(b); await sleep(1200); }
        const anh = await ngan.s("Page.captureScreenshot", { format: "jpeg", quality: 82, captureBeyondViewport: false });
        writeFileSync(join(anhDir, `${String(c.so).padStart(2, "0")}-${c.ten}-${w}.jpg`), Buffer.from(anh.result.data, "base64"));
        ketQua.push(`${c.so} ${c.ten} ${w}: ok`);
      } catch (e) { ketQua.push(`${c.so} ${c.ten} ${w}: LỖI ${String(e.message).slice(0, 200)}`); }
    }
  }
} finally { await chrome.dong?.(); }
console.log(ketQua.join("\n"));
process.exit(0);
