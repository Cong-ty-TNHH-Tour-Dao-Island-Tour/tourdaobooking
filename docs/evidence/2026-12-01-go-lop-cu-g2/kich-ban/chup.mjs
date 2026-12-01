// Chụp ảnh đợt G2 (gỡ lớp kiểu cũ họ Đơn hàng, 1/12/2026): mỗi màn mở trang trên máy thử cục bộ, bấm mở bảng trượt / khung hỏi lại nếu có, rồi chụp.
// Không bấm nút ghi nào (chỉ nút MỞ: mở bảng, mở khung hỏi lại); không lưu. Ảnh ghi NGOÀI kho (ADR-0215 Đ3).
// Chạy từ GỐC kho: node docs/evidence/2026-12-01-go-lop-cu-g2/kich-ban/chup.mjs --nhan truoc|sau [--base http://127.0.0.1:8893] [--ra ~/tourdao-go-lop-cu-g2] [--so 1,2]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const lay = (k) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : undefined; };
const base = lay("--base") ?? "http://127.0.0.1:8893";
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) { console.error("Chỉ chụp trên máy chủ thử cục bộ."); process.exit(2); }
const ra = resolve((lay("--ra") ?? join(homedir(), "tourdao-go-lop-cu-g2")).replace(/^~/, homedir()));
const nhan = lay("--nhan") ?? "truoc";
const chon = lay("--so") ? new Set(lay("--so").split(",").map(Number)) : null;
const RONG = (lay("--rong") ?? "390,1280").split(",").map(Number);
const { moChrome, dangNhap, sleep } = await import(pathToFileURL(join(process.cwd(), "scripts/giao-dien/cdp.mjs")).href);
const tk = Object.fromEntries(JSON.parse(readFileSync(join(ra, "tai-khoan.json"), "utf8")).taiKhoan.map((t) => [t.khoa, t]));
const DON = "e7ee8ad3-713f-4ef4-a8c9-2d74dbac531a", DON_DT = "ba337c53-9e0e-4fda-966d-5494776dbccb", NHAP = "242be16e-395d-404f-a132-8985169f65d5";
// cuon: sau khi bấm, cuộn phần tử CUỐI khớp bộ chọn vào giữa khung; bam: các bộ chọn bấm lần lượt (chờ 700 ms sau mỗi lần); ca: chụp cả trang (mặc định chỉ khung nhìn khi có bấm).
const MAN = [
  { so: 1, tk: "sales", url: `/order?id=${DON}`, ten: "chi-tiet-ban-hang", ca: true },
  { so: 2, tk: "ketoan", url: `/order?id=${DON}`, ten: "chi-tiet-ke-toan", ca: true },
  { so: 3, tk: "ctv", url: `/order?id=${DON_DT}`, ten: "chi-tiet-doi-tac", ca: true },
  { so: 4, tk: "sales", url: `/order?id=${DON}`, ten: "huy-don", bam: ['[data-action="cancel-order"]'], cuon: 'button[type="submit"]' },
  { so: 5, tk: "ketoan", url: `/order?id=${DON}`, ten: "ghi-lan-thu", bam: ['[data-action="ghi-lan-thu"]'], cuon: 'button[type="submit"]' },
  { so: 6, tk: "sales", url: `/order?id=${DON}`, ten: "qr", bam: ['[data-action="qr-thanh-toan"]'] },
  { so: 7, tk: "sales", url: `/order?id=${DON}`, ten: "sua-dua-don", bam: ['[data-action="sua-dua-don"]'] },
  { so: 8, tk: "sales", url: `/order?id=${DON}`, ten: "sua-hanh-khach", bam: ['[data-action="sua-danh-sach"]'] },
  { so: 9, tk: "sales", url: `/order?id=${DON}`, ten: "sua-so-khach", bam: ['[data-action="sua-so-khach"]'] },
  { so: 10, tk: "sales", url: `/order?id=${DON}`, ten: "sua-chuyen", bam: ['[data-action="edit-trip"]'] },
  { so: 11, tk: "sales", url: `/order?id=${DON}`, ten: "doi-khach", bam: ['[data-action="change-booker"]'] },
  { so: 12, tk: "quantri", url: `/order?id=${DON}`, ten: "doi-hdv", bam: ['[data-action="change-handler"]'] },
  { so: 13, tk: "sales", url: `/order-form?id=${NHAP}`, ten: "sua-don-nhap", ca: true },
  { so: 14, tk: "sales", url: `/order-form?id=${NHAP}`, ten: "sua-don-mo-the", bam: [".svc-mo"], ca: true },
  { so: 15, tk: "sales", url: "/orders", ten: "danh-sach-don", ca: true },
  { so: 16, tk: "ctv", url: `/order?id=${DON_DT}`, ten: "doi-tac-cong-no", bam: ['[data-action="cong-no-dai-ly"]'] },
  { so: 17, tk: "sales", url: "/order-form", ten: "tao-don", ca: true },
  { so: 18, tk: "sales", url: `/order?id=${DON}`, ten: "huy-don-da-chon", bam: ['[data-action="cancel-order"]', 'input[name="huy-ly-do"]'], cuon: 'button[type="submit"]' },
  { so: 19, tk: "hdv", url: "/viec-cua-toi", ten: "tu-choi-hdv", bam: ['[data-action="tu-choi"]'] },
].filter((m) => !chon || chon.has(m.so));

const thu = join(ra, "anh", nhan);
mkdirSync(thu, { recursive: true });
const { moNgan, tat } = await moChrome();
const ketQua = [];
try {
  for (const m of MAN) {
    const t = tk[m.tk]; if (!t) throw new Error(`thiếu tài khoản ${m.tk}`);
    const c = await dangNhap(base, t.sdt, t.pin);
    for (const w of RONG) {
      const n = await moNgan();
      try {
        await n.khung(w, w < 641 ? 844 : 800, w < 641, w < 641 ? 2 : 1);
        await n.cookie(c, base);
        await n.di(base + m.url);
        await sleep(400);
        let thay = true;
        for (const sel of m.bam ?? []) {
          thay = await n.ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.offsetParent !== null); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; })()`);
          await sleep(700);
          if (!thay) break;
        }
        if (m.cuon) { await n.ev(`(() => { const ds = [...document.querySelectorAll(${JSON.stringify(m.cuon)})].filter((x) => x.offsetParent !== null); ds.at(-1)?.scrollIntoView({ block: "center" }); })()`); await sleep(300); }
        const tep = join(thu, `${String(m.so).padStart(2, "0")}-${m.ten}-${w}.jpg`);
        await n.chup(tep, Boolean(m.ca));
        ketQua.push({ so: m.so, ten: m.ten, w, tep, thay, loi: [...n.loi] });
        console.log(m.so, m.ten, w, thay ? "" : "KHÔNG THẤY NÚT", n.loi.length ? n.loi.join(" | ") : "");
      } finally { await n.dong(); }
    }
  }
} finally { await tat(); }
writeFileSync(join(ra, `chup-${nhan}.json`), JSON.stringify(ketQua, null, 1));
