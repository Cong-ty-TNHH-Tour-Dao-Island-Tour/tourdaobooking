// BẢN CHÉP đợt D2 khung gốc (30/11/2026) từ docs/evidence/2026-11-20-ngung-ban-theo-ngay/kich-ban/ngung-ban-ngay-smoke.mjs (bản gốc là hồ sơ có ngày, không sửa).
// Đổi theo D2 (khuôn Danh sách của /catalog): nút «Ngừng bán theo ngày» của dòng dịch vụ và của nhóm nằm sau nút «⋯» (bảng trượt `.hh-viec-ds`); nhãn ngừng bán
// của dòng ở dòng phụ `tr[data-code-phu]` ở bảng máy tính. Thêm kiểm (assert) cho các chỗ bản gốc chỉ in ra: nhãn sau khi lưu, có nút ở nhóm, không tràn ngang.
// Chạy: CHROME_BIN=docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh node docs/evidence/2026-11-26-khung-goc-dot-d2/kich-ban/ngung-ban-ngay-smoke.mjs (ảnh ra $OUT, mặc định thư mục tạm)
// ---- chú thích của bản gốc ----
// Kịch bản Chrome bấm thử «Ngừng bán theo ngày» (ADR-0220): đặt khoảng cho TD101, nhãn trên dòng, nút ở nhóm, lập đơn bị chặn (390 + 1280), bảng trượt điện thoại.
// Chỉ đụng D1 tạm. Chạy từ GỐC worktree sau `npm run build:web`: node docs/evidence/2026-11-20-ngung-ban-theo-ngay/kich-ban/ngung-ban-ngay-smoke.mjs. Ảnh chỉ nằm trên máy (ADR-0215 Đ3).
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ACCOUNTS, setInput, sleep, startEnv, vnDate } from "../../2026-09-20-a2/kich-ban/a2-cdp.mjs";
const OUT = process.env.OUT ?? mkdtempSync(join(tmpdir(), "ngung-ban-ngay-d2-")); // D2: không ghi vào thư mục hồ sơ cũ
// D2: bấm «⋯» của phần tử `goc` (bộ chọn CSS), rồi nút `chon` trong bảng trượt «⋯»
const quaMenu = async (p, goc, chon, nhan) => {
  await p.waitFor("!document.querySelector('.sheet-root')", "không còn bảng trượt nào đang mở");
  assert.equal(await p.ev(`(() => { const b = document.querySelector(${JSON.stringify(goc)})?.querySelector('.hh-viec-khac'); if (!b) return false; b.click(); return true; })()`), true, `nút «⋯» (${nhan})`);
  await p.waitFor(`!!document.querySelector('.sheet .hh-viec-ds ${chon}')`, `bảng «⋯» có nút (${nhan})`);
  await p.ev(`document.querySelector('.sheet .hh-viec-ds ${chon}').click(); true`);
};
const DESK = { width: 1280, height: 860, mobile: false };
const MOB = { width: 390, height: 844, mobile: true };
const chup = async (p, ten) => { await sleep(350); writeFileSync(join(OUT, ten), Buffer.from((await p.send("Page.captureScreenshot", { format: "png" })).result.data, "base64")); console.log("ảnh", ten); };
const env = await startEnv();
try {
  // 1) Quản trị, máy tính: dòng dịch vụ có nút, mở bảng trượt, đặt khoảng
  let p = await env.as(ACCOUNTS.admin, "/catalog", DESK);
  await p.waitFor("document.querySelector('#list tr[data-code=\"TD101\"] .hh-viec-khac')", "nút «⋯» ở dòng TD101", 15000);
  await p.ev("document.querySelector('#list tr[data-code=\"TD101\"]').scrollIntoView({ block: 'center' }); true");
  await chup(p, "1-may-tinh-dong-dich-vu.png");
  await quaMenu(p, '#list tr[data-code="TD101"]', '[data-action="ngung-ban-ngay"]', "dòng TD101");
  await p.waitFor("document.getElementById('nbn-tu')", "bảng trượt");
  await p.ev(setInput("document.getElementById('nbn-tu')", vnDate(5)));
  await p.ev(setInput("document.getElementById('nbn-den')", vnDate(9)));
  await p.ev(setInput("document.getElementById('nbn-ghi-chu')", "Tàu bảo dưỡng"));
  await chup(p, "2-may-tinh-bang-dat-khoang.png");
  await p.ev("document.querySelector('[data-action=\"ngung-ban-ngay-luu\"]').click(); true");
  const NHAN = "document.querySelector('#list tr[data-code-phu=\"TD101\"] [data-ngung-ngay], #list tr[data-code=\"TD101\"] [data-ngung-ngay]')"; // D2: nhãn ở dòng phụ
  await p.waitFor(NHAN, "nhãn sau khi lưu");
  const nhan = await p.ev(`${NHAN}.textContent`);
  console.log("nhãn:", nhan);
  assert.match(nhan, /^Ngừng bán /, "nhãn ngừng bán theo ngày trên dòng");
  console.log("toast:", await p.ev("document.querySelector('.toast')?.textContent ?? '(không thấy)'"));
  await p.ev("document.querySelector('#list tr[data-code=\"TD101\"]').scrollIntoView({ block: 'center' }); true");
  await chup(p, "3-may-tinh-sau-khi-luu.png");
  // nhóm: nút ở dòng nhóm
  // D2: nút của nhóm nằm sau «⋯» của dòng nhóm — mở thử «⋯» của nhóm đầu, đếm nút, đóng
  await p.ev("document.querySelector('#nhom-dv .nhom-dong .hh-viec-khac').click(); true");
  await p.waitFor("!!document.querySelector('.sheet .hh-viec-ds')", "bảng «⋯» của nhóm");
  const nutNhom = await p.ev("document.querySelectorAll('.sheet .hh-viec-ds [data-action=\"ngung-ban-ngay\"]').length");
  console.log("nút ở nhóm:", nutNhom);
  assert.equal(nutNhom, 1, "nhóm có nút «Ngừng bán theo ngày» trong «⋯»");
  await p.ev("document.querySelector('.sheet .sheet-close').click(); true");
  await p.ev("document.getElementById('nhom-dv').scrollIntoView({ block: 'start' }); true");
  await chup(p, "4-may-tinh-nhom.png");
  // mở lại bảng: thấy khoảng đang có + nút Kết thúc
  await quaMenu(p, '#list tr[data-code="TD101"]', '[data-action="ngung-ban-ngay"]', "dòng TD101 lần 2");
  await p.waitFor("document.querySelector('[data-action=\"ngung-ban-ngay-ket-thuc\"]')", "nút Kết thúc");
  await p.ev("document.querySelector('[data-action=\"ngung-ban-ngay-ket-thuc\"]').scrollIntoView({ block: 'center' }); true");
  await chup(p, "5-may-tinh-khoang-dang-co.png");
  console.log("lỗi console (quản trị):", JSON.stringify(p.consoleErrors));
  p.close();
  console.log("bảng:", JSON.stringify(env.sql("SELECT scope, catalog_code, from_date, to_date, note, ended_at FROM ctl_sales_pause")));

  // 2) Bán hàng lập đơn TD101 ngày trong khoảng → bị chặn (điện thoại và máy tính)
  for (const [vp, ten] of [[MOB, "6-dien-thoai-lap-don-bi-chan.png"], [DESK, "7-may-tinh-lap-don-bi-chan.png"]]) {
    p = await env.as(ACCOUNTS.salesA, "/order-form", vp);
    await p.waitFor("document.getElementById('catalog-q')", "form mới", 15000);
    await p.ev("document.getElementById('catalog-q').focus(); true");
    await p.ev(setInput("document.getElementById('catalog-q')", "TD101"));
    await p.waitFor("document.querySelectorAll('#catalog-list .catalog-pick').length === 1", "TD101");
    await p.ev("document.querySelector('#catalog-list .catalog-pick').click(); true");
    await p.waitFor("document.querySelectorAll('#services .svc').length === 1", "thẻ");
    await p.ev(setInput("document.getElementById('orderDate')", vnDate(7)));
    await p.ev(setInput("document.getElementById('customerName')", "Khách Thử Ngày Nghỉ"));
    await p.ev(setInput("document.getElementById('customerPhone')", "0902 222 333"));
    await p.ev("document.getElementById('save').click(); true");
    await p.waitFor("!document.getElementById('save-error').hidden", "banner lỗi", 15000);
    console.log("câu báo:", await p.ev("document.getElementById('save-error').textContent"));
    await p.ev("document.getElementById('save-error').scrollIntoView({ block: 'center' }); true");
    await chup(p, ten);
    p.close();
  }
  console.log("số đơn đã ghi:", JSON.stringify(env.sql("SELECT count(*) AS n FROM orders")));

  // 3) Điện thoại, Quản trị: thẻ dịch vụ + bảng trượt
  p = await env.as(ACCOUNTS.admin, "/catalog", MOB);
  await p.waitFor("document.querySelector('#list-cards [data-code=\"TD101\"] .hh-viec-khac')", "nút «⋯» ở dòng TD101 (điện thoại)", 15000);
  await p.ev("document.querySelector('#list-cards [data-code=\"TD101\"]').scrollIntoView({ block: 'center' }); true");
  await chup(p, "8-dien-thoai-the-dich-vu.png");
  await quaMenu(p, '#list-cards [data-code="TD101"]', '[data-action="ngung-ban-ngay"]', "dòng TD101 điện thoại");
  await p.waitFor("document.getElementById('nbn-tu')", "bảng trượt");
  await chup(p, "9-dien-thoai-bang-truot.png");
  const tran = await p.ev("document.documentElement.scrollWidth - innerWidth");
  console.log("tràn ngang (điện thoại):", tran);
  assert.ok(tran <= 0, "điện thoại không tràn ngang");
  console.log("NGỪNG BÁN THEO NGÀY SMOKE OK");
  p.close();
} finally { await env.stop(); }
