// BẢN CHÉP LÔ 2 (kế hoạch 2026-12-05, Task 12) của docs/evidence/2026-11-26-khung-goc-dot-d2/kich-ban/danh-muc-nhom-smoke.mjs (bản D2 là hồ sơ có ngày, không sửa).
// Đổi theo Dịch vụ & giá lô 2 — dòng `[lô 2]`: khối «Nhóm dịch vụ» đứng TRƯỚC khối dịch vụ (DV-2); dòng nhóm `.nhom-dong` = nút chọn `.dv-mo` (tên `.nhom-ten`,
// chữ tóm tắt `.o-phu` «N dịch vụ · …») + «⋯»; «Đổi tên» vào «⋯» (DV-3, DV-4); chọn nhóm tại chỗ: tên khối «Dịch vụ trong nhóm «…»» + dải công tắc `#dai-nhom` (DV-5);
// bỏ bảng tám cột — MỘT danh sách `#list-cards > .dong[data-code]`, dòng phụ `.dv-mo .o-phu` «MÃ · đơn vị · giá · Nhóm: X», việc của dòng ở phần mở rộng (bấm `.dv-mo`)
// rồi «⋯» (DV-6, DV-8); dòng «Chưa phân loại» `#nhom-chua` có chữ phụ «N dịch vụ (kể cả dịch vụ đã ngừng bán)». Dòng `[trước lô 2]`: bước 8b bám `.btn` / `.btn-danger`
// của hộp hỏi, lớp đã gỡ ở đợt G1 (01/12) — đổi sang `button` / `[data-tong="nguy-hiem"]`.
// ---- chú thích của bản D2 ----
// BẢN CHÉP đợt D2 khung gốc (26/11/2026) từ docs/evidence/2026-09-30-nhom-dich-vu/kich-ban/danh-muc-nhom-smoke.mjs (bản gốc là hồ sơ có ngày, không sửa).
// Đổi theo D2 (khuôn Danh sách của /catalog): bảng `table.bang` tám cột (không còn cột Chọn / Nhóm / Đơn vị — nhóm nằm ở `.o-phu` dưới tên dịch vụ, ô chọn trong
// ô Mã); danh sách hẹp `#list-cards > .dong`; việc của dòng (Ghi đè giá, Ngừng bán / Mở bán lại…) và của nhóm (Lên, Xuống, Tắt / Bật) nằm sau nút «⋯» (.hh-viec-khac)
// — bấm «⋯» mở bảng trượt `.sheet .hh-viec-ds` rồi mới có nút; Thêm nhóm / Đổi tên mở bảng trượt (ô #nhom-ten-moi, lỗi 409 ở #nhom-loi-bang); «Ghi đè giá» là
// bảng trượt (`.sheet-title`), không còn khung #edit; huy hiệu «Đã tắt» là `.huy-hieu` (không còn `.badge`). Mỗi lúc chỉ MỘT bảng trượt: chờ bảng cũ rời trang.
// Chạy: CHROME_BIN=docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh node docs/evidence/2026-11-26-khung-goc-dot-d2/kich-ban/danh-muc-nhom-smoke.mjs  (ảnh ra $OUT, mặc định thư mục tạm)
// ---- chú thích của bản gốc ----
// Kịch bản Chrome (bằng chứng giao diện) cho ADR-0058 Đ4, Đ8 — Task A7 lượt 1: màn Danh mục (/catalog, chỉ Quản trị / Toàn quyền) quản lý nhóm dịch vụ
// theo khuôn có sẵn của web/catalog.ts: khối "Nhóm dịch vụ" đầu trang (thêm, đổi tên, lên / xuống, tắt / bật; 409 hiện đúng câu máy chủ), cột / dòng "Nhóm",
// ô lọc "Nhóm: …" / "Chưa phân loại", chọn nhiều → "Chuyển N dịch vụ" (≤ 50 một lần), hộp "Ghi đè giá" có ô chọn nhóm + lịch sử nhóm (tên người ghép từ
// GET /api/staff tải MỘT lần; id không còn → "Người dùng cũ"; null → "Hệ thống").
// Dùng lại cơ chế CDP của A2 (startEnv()/ACCOUNTS từ ../../2026-09-20-a2/kich-ban/a2-cdp.mjs). startEnv() chèn 3 dịch vụ giả (TD101/TTB03/TTB06) SAU migration gieo
// nhóm nên cả ba ở "Chưa phân loại"; kịch bản chèn thêm 52 dịch vụ NDV01…NDV52 (để thử > 50), một dịch vụ ẨN chưa phân loại ZZH1 (để thấy "kể cả dịch vụ đã ngừng bán" — nợ N-2)
// 2026-11-08: chữ "ẩn" trên màn và hai nút "Ẩn" / "Hiện lại" đã đổi theo ADR-0166 câu 12 (chủ duyệt 4/11) thành "đã ngừng bán" và "Ngừng bán" / "Mở bán lại";
// nút "Sửa giá" đổi thành "Ghi đè giá" ở đợt 2 của bảng tham chiếu (chủ chọn 5/11). Kịch bản đổi chữ theo, không đổi điều kiện kiểm nào.
// và hai dòng lịch sử nhóm của TD101 (người ghi NULL → "Hệ thống", id không có → "Người dùng cũ").
// Chỉ đụng D1 tạm. Chạy từ GỐC repo (worktree), sau `npm run build:web` (không cần mạng ngoài):
//   node docs/evidence/2026-09-30-nhom-dich-vu/kich-ban/danh-muc-nhom-smoke.mjs
// Ảnh ghi vào $OUT (mặc định docs/evidence/2026-09-30-nhom-dich-vu).
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ACCOUNTS, setInput, sleep, startEnv } from "../../2026-09-20-a2/kich-ban/a2-cdp.mjs";

const OUT = process.env.OUT ?? mkdtempSync(join(tmpdir(), "danh-muc-nhom-d2-")); // D2: không ghi ảnh vào thư mục hồ sơ cũ
mkdirSync(OUT, { recursive: true });
const MOB = { width: 390, height: 844, mobile: true };
const DESK = { width: 1280, height: 800, mobile: false }; // D2: 1280 — bước cần BẢNG (như đợt D1)
const shot = async (p, name, sel) => {
  // Điện thoại: thanh đầu trang dính che mép trên → lùi thêm một khoảng bằng thanh đó.
  if (sel) await p.ev(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: 'start' }); if (innerWidth < 700) scrollBy(0, -72); true`);
  await sleep(200);
  writeFileSync(join(OUT, name), Buffer.from((await p.send("Page.captureScreenshot", { format: "png" })).result.data, "base64"));
};

let passed = 0;
async function step(id, name, fn) {
  try {
    await fn();
    passed++;
    console.log(`✓ ${id}) ${name}`);
  } catch (e) {
    console.log(`✗ ${id}) ${name}\n    ${String(e?.message ?? e).split("\n").join("\n    ")}`);
    console.log(`${passed} bước ✓, 1 bước ✗ (dừng ở bước ${id})`);
    throw e;
  }
}

// ---- Biểu thức đọc DOM ----
const DONG = "[...document.querySelectorAll('#nhom-dv .nhom-dong')]";
const tenNhom = `${DONG}.map((d) => d.querySelector('.nhom-ten')?.textContent ?? '')`;
const dongNhom = (ten) => `${DONG}.find((d) => d.querySelector('.nhom-ten')?.textContent === ${JSON.stringify(ten)})`;
// D2: Đổi tên đứng trên dòng; Lên / Xuống / Tắt / Bật nằm sau «⋯» của dòng nhóm (bảng trượt). Hàm trả biểu thức JS; bấm «⋯» rồi nút trong bảng do moViec() lo.
const bamNhom = (ten, act) => `(() => { const b = (${dongNhom(ten)}).querySelector('[data-act="${act}"]'); b.click(); return true; })()`;
const KHONG_BANG = "!document.querySelector('.sheet-root')";
/** Bấm «⋯» của phần tử `goc` (biểu thức JS), chờ bảng trượt mở; trả về hàm đọc / bấm trong bảng. */
async function moViec(p, goc) {
  await p.waitFor(KHONG_BANG, "không còn bảng trượt nào đang mở (trước khi bấm «⋯»)");
  assert.equal(await p.ev(`(() => { const b = (${goc}).querySelector('.hh-viec-khac'); if (!b) return false; b.click(); return true; })()`), true, "có nút «⋯»");
  await p.waitFor("!!document.querySelector('.sheet .hh-viec-ds')", "bảng «⋯» mở");
}
const nutTrongBang = (sel) => `document.querySelector('.sheet .hh-viec-ds ${sel}')`;
const bamTrongBang = (sel) => `(() => { const b = ${nutTrongBang(sel)}; if (!b) return false; b.click(); return true; })()`;
const bamChuTrongBang = (chu) => `(() => { const b = [...document.querySelectorAll('.sheet .hh-viec-ds button')].find((x) => x.textContent.trim() === ${JSON.stringify(chu)}); if (!b) return false; b.click(); return true; })()`;
const dongBang = "(() => { const b = document.querySelector('.sheet .sheet-close'); if (b) b.click(); return true; })()";
async function bamNhomMenu(p, ten, act) {
  await moViec(p, dongNhom(ten));
  assert.equal(await p.ev(bamTrongBang(`[data-act="${act}"]`)), true, `nút ${act} của nhóm ${ten} trong bảng «⋯»`);
}
const dongDv = (code) => `document.querySelector('#list-cards > .dong[data-code="${code}"]')`; // [lô 2] một danh sách ở mọi bề rộng (DV-6)
async function bamDv(p, code, chu) {
  // [lô 2] DV-8: «⋯» của dòng dịch vụ nằm ở phần mở rộng — bấm dòng (nút `.dv-mo`) để mở trước, như người dùng.
  await p.ev(`(() => { const b = (${dongDv(code)}).querySelector('.dv-mo'); if (b.getAttribute('aria-expanded') !== 'true') b.click(); return true; })()`);
  await p.waitFor(`!(${dongDv(code)}).querySelector('.dv-mo-rong').hidden`, `phần mở rộng của ${code} mở`);
  await moViec(p, dongDv(code));
  assert.equal(await p.ev(bamChuTrongBang(chu)), true, `nút «${chu}» của ${code} trong bảng «⋯»`);
}
const nhomCuaDong = (code) => `(${dongDv(code)}).querySelector('.dv-mo .o-phu')?.textContent.split(' · ').find((x) => x.startsWith('Nhóm: '))?.slice('Nhóm: '.length)`; // [lô 2] «Nhóm: X» cuối dòng phụ (DV-6)
const tatHieu = (ten) => `[...(${dongNhom(ten)}).querySelectorAll('.huy-hieu')].some((x) => x.textContent.includes('Đã tắt'))`; // D2: .huy-hieu thay .badge
const soNhom = (ten) => `(${dongNhom(ten)}).querySelector('.o-phu').textContent.split(' · ')[0]`; // [lô 2] «N dịch vụ» đầu chữ tóm tắt của dòng nhóm (DV-3)
const loiNhom = "(() => { const e = document.getElementById('nhom-loi'); return e.hidden ? '' : e.textContent; })()";
const hangBang = "[...document.querySelectorAll('#list-cards > .dong[data-code]')].map((r) => r.dataset.code)"; // [lô 2] không còn bảng
const chuaPhanLoai = "document.querySelector('#nhom-chua .o-phu').textContent"; // [lô 2] dòng cuối khối nhóm: «N dịch vụ (kể cả dịch vụ đã ngừng bán)»
const theThe = "[...document.querySelectorAll('#list-cards > .dong[data-code]')].map((r) => r.dataset.code)"; // D2: .dong thay .card
const nhanLoc = "[...document.getElementById('filter').options].map((o) => o.textContent)";
const chonLoc = (value) => `(() => { const s = document.getElementById('filter'); s.value = ${JSON.stringify(value)}; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value === ${JSON.stringify(value)}; })()`;
const khongTranNgang = "document.documentElement.scrollWidth - innerWidth <= 0";
const lichSu = "[...document.querySelectorAll('.sheet #nhom-lich-su li')].map((x) => x.textContent)"; // D2: lịch sử nằm trong bảng trượt «Ghi đè giá"
const soPut = (p) => p.requests.filter((r) => r.method === "PUT" && r.url.includes("/api/catalog/group-assignments")).length;
// Đếm từ lần tải trang gần nhất (bước 4 tải lại trang — lần tải mới gọi lại /api/staff là đúng).
let mocTai = 0;
const soStaff = (p) => p.requests.slice(mocTai).filter((r) => r.method === "GET" && new URL(r.url).pathname === "/api/staff").length;
/** Vùng bấm (cao, rộng) nhỏ nhất của các phần tử đang hiện khớp `sel`. */
const vungBam = (sel) => `(() => { const r = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect()); return r.length ? { n: r.length, h: Math.min(...r.map((x) => x.height)), w: Math.min(...r.map((x) => x.width)) } : { n: 0, h: 0, w: 0 }; })()`;
/** Cỡ chữ nhỏ nhất (px) của các phần tử đang hiện khớp `sel`; không có phần tử nào → 0 (để bước kiểm đỏ thay vì đạt suông). */
const coChu = (sel) => `(() => { const a = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.offsetParent !== null).map((e) => parseFloat(getComputedStyle(e).fontSize)); return a.length ? Math.min(...a) : 0; })()`;

const env = await startEnv();
const loiConsole = [];
const dong = (p) => {
  loiConsole.push(...p.consoleErrors.filter((e) => !/favicon/.test(e)));
  p.close();
};
try {
  // ---- Dữ liệu (D1 tạm) ----
  const T = "'2026-01-01T00:00:00.000Z'";
  const ndv = Array.from({ length: 52 }, (_, i) => `NDV${String(i + 1).padStart(2, "0")}`);
  env.sql(`INSERT INTO catalog_item (code,name,unit,price_adult,sheet_row,in_sheet,first_seen_at,updated_at) VALUES ${[...ndv.map((c, i) => `('${c}','Dịch vụ thử ${i + 1}','perPax',${200000 + i * 1000},${10 + i},1,${T},${T})`), `('ZZH1','Dịch vụ ẩn chưa phân loại','perPax',500000,90,1,${T},${T})`].join(",")}`);
  env.sql(`INSERT INTO catalog_override (code,hidden,updated_at) VALUES ('ZZH1',1,${T})`);
  // Lịch sử nhóm của TD101: 30/09 14:05 (giờ VN) Hệ thống gieo "Tour đảo"; 30/09 15:10 một tài khoản không còn trong danh sách đổi sang "Long Phú".
  env.sql(`INSERT INTO ctl_service_group (id,service_code,group_code,seq,valid_from_at,created_at,created_by,updated_at,updated_by) VALUES
    ('ls-td101-1','TD101','TDA',1,'2026-09-30T07:05:00.000Z','2026-09-30T07:05:00.000Z',NULL,'2026-09-30T07:05:00.000Z',NULL),
    ('ls-td101-2','TD101','LPH',2,'2026-09-30T08:10:00.000Z','2026-09-30T08:10:00.000Z','tai-khoan-da-bi-xoa','2026-09-30T08:10:00.000Z','tai-khoan-da-bi-xoa')`);
  // 30/10 (T13): đăng nhập mới của cùng tài khoản làm phiên cũ hết dùng (401) — kịch bản cũ giữ một vé từ đầu rồi mở trang (đăng nhập lần hai) nên đỏ ở bước 2.
  // Nay: trước khi có trang thì đăng nhập riêng; có trang rồi thì gọi TỪ TRONG trang (cùng phiên của trang).
  let trangApi = null;
  const apiGet = async (path) => {
    if (trangApi) {
      const r = await trangApi.ev(`fetch(${JSON.stringify(path)}).then(async (r) => ({ status: r.status, json: await r.json() }))`);
      assert.equal(r.status, 200, `${path}: ${r.status}`);
      return r.json;
    }
    const ad = await env.login(ACCOUNTS.admin);
    const r = await fetch(`${env.base}${path}`, { headers: { cookie: `${ad.name}=${ad.value}` } });
    assert.equal(r.status, 200, `${path}: ${r.status}`);
    return r.json();
  };
  const nhomApi = () => apiGet("/api/catalog/groups");
  const g0 = await nhomApi();
  assert.equal(g0.groups.length, 14, "14 nhóm gieo");
  // 3 dịch vụ của startEnv + 52 NDV + ZZH1 (ẩn) chưa phân loại; TD101 ở Long Phú → 55.
  assert.equal(g0.chuaPhanLoai, 55, `chuaPhanLoai của máy chủ = 55 (kể cả ZZH1 ẩn) — là ${g0.chuaPhanLoai}`);
  const TEN14 = [...g0.groups].sort((a, b) => a.sortOrder - b.sortOrder).map((g) => g.name);
  console.log(`  (dữ liệu: 52 dịch vụ NDV + ZZH1 ẩn; TD101 có 2 dòng lịch sử nhóm; máy chủ: 14 nhóm, chuaPhanLoai = ${g0.chuaPhanLoai})`);

  // ================= Máy tính 1040 =================
  const d = await env.as(ACCOUNTS.admin, "/catalog", DESK);
  trangApi = d;

  await step("1", "1280: khối 'Nhóm dịch vụ' ([lô 2] DV-2: đứng TRƯỚC khối dịch vụ) — 14 nhóm theo thứ tự, số dịch vụ mỗi nhóm, dòng 'Chưa phân loại' «55 dịch vụ (kể cả dịch vụ đã ngừng bán)» khớp máy chủ; [lô 2] một danh sách dòng, không bảng", async () => {
    await d.waitFor("!!document.getElementById('nhom-dv') && document.querySelectorAll('#nhom-dv .nhom-dong').length > 0", "không thấy khối Nhóm dịch vụ", 10000);
    assert.equal(await d.ev("document.querySelector('#nhom-dv h2').textContent"), "Nhóm dịch vụ");
    assert.deepEqual(await d.ev(tenNhom), TEN14, "thứ tự nhóm = sortOrder của máy chủ");
    assert.equal(await d.ev(soNhom("Long Phú")), "1 dịch vụ");
    assert.equal(await d.ev(soNhom("Tour đảo")), "0 dịch vụ");
    assert.equal(await d.ev(chuaPhanLoai), `${g0.chuaPhanLoai} dịch vụ (kể cả dịch vụ đã ngừng bán)`);
    await d.waitFor(`${hangBang}.length === 56`, "danh sách đủ 56 dịch vụ");
    // [lô 2] DV-1, DV-2, DV-6: tên trang «Dịch vụ & giá», nút đồng bộ ở đầu trang cấp phụ; khối nhóm đứng trước khối dịch vụ; không còn bảng tám cột — danh sách dòng hiện ở 1280
    assert.equal(await d.ev("document.querySelector('main h1').textContent.trim()"), "Dịch vụ & giá");
    assert.equal(await d.ev("(() => { const b = document.getElementById('pull'); return !!b.closest('.dau-trang') && b.dataset.cap === 'phu'; })()"), true, "nút «Đồng bộ ngay từ Google Sheet» ở đầu trang, cấp phụ");
    assert.equal(await d.ev("!!(document.getElementById('nhom-dv').compareDocumentPosition(document.getElementById('dv-khoi')) & Node.DOCUMENT_POSITION_FOLLOWING)"), true, "khối Nhóm dịch vụ đứng trước khối dịch vụ");
    assert.equal(await d.ev("!document.querySelector('table.bang')"), true, "không còn bảng tám cột");
    assert.equal(await d.ev("document.getElementById('list-cards').offsetParent !== null"), true, "1280: danh sách dòng đang hiện");
    assert.equal(await d.ev(nhomCuaDong("TD101")), "Long Phú");
    assert.equal(await d.ev(nhomCuaDong("NDV01")), "Chưa phân loại");
    assert.ok(await d.ev(khongTranNgang), "1280: không tràn ngang");
  });

  await step("2", "1280: 'Thêm nhóm' → 'Nhóm thử' hiện cuối khối với '0 dịch vụ'; ô lọc có 'Nhóm: Nhóm thử'; tên trùng → câu tiếng Việt của máy chủ", async () => {
    await d.ev("document.getElementById('nhom-them').click(); true");
    await d.waitFor("!!document.querySelector('.sheet #nhom-ten-moi')", "ô tên nhóm mới (bảng trượt)");
    await d.ev(setInput("document.getElementById('nhom-ten-moi')", "Tour đảo"));
    await d.ev("document.querySelector('.sheet-foot [data-act=\"luu-moi\"]').click(); true");
    // D2: lỗi 409 hiện trong bảng trượt (#nhom-loi-bang), không ở #nhom-loi của khối
    const loiBang = "(() => { const e = document.getElementById('nhom-loi-bang'); return !e || e.hidden ? '' : e.textContent; })()";
    await d.waitFor(`${loiBang} !== ''`, "báo lỗi tên trùng trong bảng trượt");
    const loi = await d.ev(loiBang);
    assert.match(loi, /Tour đảo/, `câu trùng tên của máy chủ: ${loi}`);
    assert.doesNotMatch(loi, /[a-z]+_[a-z]+/, "không lộ mã lỗi thô");
    assert.equal(await d.ev("document.getElementById('nhom-ten-moi').value"), "Tour đảo", "lỗi 409: chữ đã gõ vẫn còn trong ô");
    await d.ev(setInput("document.getElementById('nhom-ten-moi')", "Nhóm thử"));
    await d.ev("document.querySelector('.sheet-foot [data-act=\"luu-moi\"]').click(); true");
    await d.waitFor(`${tenNhom}.at(-1) === 'Nhóm thử'`, "Nhóm thử cuối khối");
    await d.waitFor(KHONG_BANG, "bảng trượt Thêm nhóm đóng sau khi lưu");
    assert.equal(await d.ev(soNhom("Nhóm thử")), "0 dịch vụ");
    assert.equal(await d.ev(loiNhom), "", "hết lỗi sau khi thêm được");
    assert.ok((await d.ev(nhanLoc)).includes("Nhóm: Nhóm thử"), "ô lọc có Nhóm: Nhóm thử");
    assert.ok((await nhomApi()).groups.some((g) => g.name === "Nhóm thử" && g.active), "máy chủ có Nhóm thử");
  });

  await step("3", "1280: 'Đổi tên' Nhóm thử ([lô 2] DV-4: trong «⋯» của dòng nhóm) → 'Nhóm kiểm' — khối, ô lọc, máy chủ cùng đổi", async () => {
    await bamNhomMenu(d, "Nhóm thử", "doi-ten"); // [lô 2] «Đổi tên» vào «⋯»
    await d.waitFor("!!document.querySelector('.sheet #nhom-ten-moi')", "ô đổi tên (bảng trượt)");
    await d.ev(setInput("document.getElementById('nhom-ten-moi')", "Nhóm kiểm"));
    await d.ev("document.querySelector('.sheet-foot [data-act=\"luu-ten\"]').click(); true");
    await d.waitFor(`${tenNhom}.at(-1) === 'Nhóm kiểm'`, "tên mới trong khối");
    await d.waitFor(KHONG_BANG, "bảng trượt Đổi tên đóng sau khi lưu");
    assert.ok((await d.ev(nhanLoc)).includes("Nhóm: Nhóm kiểm") && !(await d.ev(nhanLoc)).includes("Nhóm: Nhóm thử"), "ô lọc đổi theo");
    assert.ok((await nhomApi()).groups.some((g) => g.name === "Nhóm kiểm"), "máy chủ đổi tên");
  });

  await step("4", "1280: 'Lên' đưa Nhóm kiểm lên trên Bus — thứ tự đổi, tải lại trang vẫn giữ (máy chủ đổi sortOrder); 'Xuống' của nhóm cuối bị khoá", async () => {
    const truoc = await d.ev(tenNhom);
    const keTren = truoc.at(-2);
    await bamNhomMenu(d, "Nhóm kiểm", "len");
    await d.waitFor(`JSON.stringify(${tenNhom}.slice(-2)) === ${JSON.stringify(JSON.stringify(["Nhóm kiểm", keTren]))}`, "Nhóm kiểm lên một bậc");
    const api = [...(await nhomApi()).groups].sort((a, b) => a.sortOrder - b.sortOrder).map((g) => g.name);
    assert.deepEqual(api.slice(-2), ["Nhóm kiểm", keTren], `máy chủ: ${api.slice(-3)}`);
    mocTai = d.requests.length;
    await d.send("Page.reload", {});
    await sleep(300);
    await d.waitFor(`${DONG}.length === 15`, "khối sau tải lại", 10000);
    assert.deepEqual((await d.ev(tenNhom)).slice(-2), ["Nhóm kiểm", keTren], "tải lại vẫn giữ thứ tự");
    await moViec(d, dongNhom(keTren));
    assert.equal(await d.ev(`${nutTrongBang('[data-act="xuong"]')}.disabled`), true, "nhóm cuối: Xuống bị khoá");
    await d.ev(dongBang);
    await moViec(d, dongNhom(TEN14[0]));
    assert.equal(await d.ev(`${nutTrongBang('[data-act="len"]')}.disabled`), true, "nhóm đầu: Lên bị khoá");
    await d.ev(dongBang);
  });

  await step("5", "1280: 'Tắt' Long Phú (còn 1 dịch vụ) → 409, hiện đúng câu máy chủ 'Nhóm còn 1 dịch vụ, chuyển chúng sang nhóm khác trước.'; tắt Nhóm kiểm (rỗng) → 'Đã tắt', rời ô lọc; 'Bật' lại được", async () => {
    await bamNhomMenu(d, "Long Phú", "tat");
    await d.waitFor(`${loiNhom} !== ''`, "báo 409");
    assert.equal(await d.ev(loiNhom), "Nhóm còn 1 dịch vụ, chuyển chúng sang nhóm khác trước.");
    assert.equal(await d.ev(tatHieu("Long Phú")), false, "Long Phú vẫn đang dùng");
    await bamNhomMenu(d, "Nhóm kiểm", "tat");
    await d.waitFor(tatHieu("Nhóm kiểm"), "Nhóm kiểm Đã tắt");
    assert.equal(await d.ev(loiNhom), "", "hết lỗi sau thao tác thành công");
    assert.ok(!(await d.ev(nhanLoc)).includes("Nhóm: Nhóm kiểm"), "nhóm tắt rời ô lọc");
    await moViec(d, dongNhom("Nhóm kiểm"));
    assert.equal(await d.ev(`${nutTrongBang('[data-act="bat"]')}.textContent`), "Bật");
    assert.equal(await d.ev(bamTrongBang('[data-act="bat"]')), true);
    await d.waitFor(`!(${tatHieu("Nhóm kiểm")})`, "Nhóm kiểm bật lại");
    assert.ok((await nhomApi()).groups.find((g) => g.name === "Nhóm kiểm").active, "máy chủ: đang dùng");
  });

  await step("6", "1280: [lô 2] DV-5 bấm dòng nhóm Long Phú → chọn tại chỗ: ô lọc 'Nhóm: Long Phú', tên khối «Dịch vụ trong nhóm «Long Phú»», dải công tắc của nhóm, tiêu điểm ở tên khối, chỉ TD101; 'Chưa phân loại' → 55 dịch vụ (kể cả ZZH1 ẩn)", async () => {
    await d.ev("document.querySelector('#nhom-dv .nhom-dong[data-nhom=\"LPH\"] .dv-mo').click(); true");
    await d.waitFor(`document.getElementById('filter').value === 'nhom:LPH' && JSON.stringify(${hangBang}) === '["TD101"]'`, "chọn nhóm Long Phú tại chỗ");
    assert.equal(await d.ev("document.getElementById('dv-tieu-de')?.textContent"), "Dịch vụ trong nhóm «Long Phú»");
    assert.equal(await d.ev("document.activeElement?.id"), "dv-tieu-de", "tiêu điểm theo tới tên khối");
    assert.equal(await d.ev("document.querySelector('#nhom-dv .nhom-dong[data-nhom=\"LPH\"] .dv-mo').getAttribute('aria-current')"), "true", "dòng nhóm đang chọn mang aria-current");
    assert.equal(await d.ev("(() => { const g = document.getElementById('dai-nhom'); return !g.hidden && !!g.querySelector('[data-action=\"dua-don\"]') && !!g.querySelector('[data-action=\"ca-nhom\"]'); })()"), true, "dải công tắc của nhóm (Có đưa đón, Cần kiểm vé cả nhóm) hiện ở đầu khối dịch vụ");
    assert.ok(await d.ev(chonLoc("nhom:LPH")), "có lựa chọn nhom:LPH");
    await d.waitFor(`JSON.stringify(${hangBang}) === '["TD101"]'`, "lọc Long Phú");
    assert.ok(await d.ev(chonLoc("nhom:")), "có lựa chọn Chưa phân loại");
    await d.waitFor(`${hangBang}.length === 55`, "lọc Chưa phân loại = 55");
    assert.ok((await d.ev(hangBang)).includes("ZZH1"), "kể cả dịch vụ ẩn");
    assert.ok((await d.ev(nhanLoc)).includes("Chưa phân loại"));
  });

  await step("7", "1280: 'Chọn tất cả đang hiện' (55) → nút báo 'Tối đa 50 dịch vụ một lần', bấm KHÔNG gửi; chọn 3 → 'Chuyển 3 dịch vụ' sang Thể thao biển = đúng MỘT lần PUT, số nhóm cập nhật, bỏ chọn", async () => {
    await d.ev("document.getElementById('chon-het').click(); true");
    await d.waitFor("document.getElementById('chon-dem').textContent === 'Đã chọn 55 dịch vụ'", "đếm 55");
    assert.equal(await d.ev("document.getElementById('chuyen-nut').textContent"), "Tối đa 50 dịch vụ một lần");
    const put0 = soPut(d);
    await d.ev("document.getElementById('chuyen-nut').click(); true");
    await sleep(500);
    assert.equal(soPut(d), put0, "chọn > 50: không gửi PUT");
    await d.ev("document.getElementById('bo-chon').click(); true");
    await d.waitFor("document.getElementById('chon-dem').textContent === ''", "bỏ chọn");
    for (const c of ["NDV01", "NDV02", "NDV03"]) await d.ev(`document.querySelector('#list-cards input.chon-dv[data-code="${c}"]').click(); true`); // [lô 2] #list-cards
    await d.waitFor("document.getElementById('chon-dem').textContent === 'Đã chọn 3 dịch vụ'", "đếm 3");
    assert.equal(await d.ev("document.getElementById('chuyen-nut').textContent"), "Chuyển 3 dịch vụ");
    assert.ok(await d.ev("(() => { const s = document.getElementById('chuyen-nhom'); s.value = 'TTB'; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value === 'TTB'; })()"), "chọn nhóm đích Thể thao biển");
    await d.ev("document.getElementById('chuyen-nut').click(); true");
    await d.waitFor(`${soNhom("Thể thao biển")} === '3 dịch vụ'`, "Thể thao biển 3 dịch vụ", 10000);
    assert.equal(soPut(d), put0 + 1, "đúng một lần PUT");
    const put = d.requests.filter((r) => r.method === "PUT" && r.url.includes("/api/catalog/group-assignments")).at(-1);
    assert.deepEqual(JSON.parse(put.postData), { codes: ["NDV01", "NDV02", "NDV03"], groupCode: "TTB" });
    assert.equal(await d.ev("document.getElementById('notice').textContent"), "Đã chuyển 3 dịch vụ sang nhóm Thể thao biển.");
    assert.equal(await d.ev(chuaPhanLoai), "52 dịch vụ (kể cả dịch vụ đã ngừng bán)"); // [lô 2] chữ phụ của dòng «Chưa phân loại»
    assert.equal(await d.ev("document.getElementById('chon-dem').textContent"), "", "hết chọn");
    await d.waitFor(`${hangBang}.length === 52`, "lọc Chưa phân loại còn 52");
    assert.equal((await nhomApi()).chuaPhanLoai, 52, "máy chủ 52");
  });

  await step("8", "1280: hộp 'Ghi đè giá' TD101 — ô 'Nhóm dịch vụ' = Long Phú, lịch sử 'Người dùng cũ' / 'Hệ thống'; đổi sang Hòn Tằm → dòng mới 'Quản Trị: Long Phú → Hòn Tằm'; /api/staff chỉ tải MỘT lần", async () => {
    assert.ok(await d.ev(chonLoc("")), "bỏ lọc");
    await d.waitFor(`${hangBang}.length === 56`, "bảng đủ");
    await bamDv(d, "TD101", "Ghi đè giá");
    await d.waitFor("!!document.querySelector('.sheet #sua-nhom')", "bảng trượt Ghi đè giá có ô nhóm");
    assert.equal(await d.ev("document.getElementById('sua-nhom').value"), "LPH");
    assert.ok(await d.ev("[...document.getElementById('sua-nhom').options].some((o) => o.value === '' && o.textContent === 'Chưa phân loại')"), "ô nhóm có Chưa phân loại");
    await d.waitFor(`${lichSu}.length === 2`, "lịch sử 2 dòng");
    assert.deepEqual(await d.ev(lichSu), ["30/09 15:10 — Người dùng cũ: Tour đảo → Long Phú", "30/09 14:05 — Hệ thống: Chưa phân loại → Tour đảo"]);
    assert.ok(await d.ev("(() => { const s = document.getElementById('sua-nhom'); s.value = 'HTA'; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value === 'HTA'; })()"));
    await d.ev("document.getElementById('sua-nhom-luu').click(); true");
    await d.waitFor(`${lichSu}.length === 3`, "lịch sử 3 dòng", 10000);
    assert.match((await d.ev(lichSu))[0], /^\d\d\/\d\d \d\d:\d\d — Quản Trị: Long Phú → Hòn Tằm$/);
    await d.waitFor(`${nhomCuaDong("TD101")} === 'Hòn Tằm'`, "nhóm của TD101 đổi");
    assert.equal(await d.ev(soNhom("Hòn Tằm")), "1 dịch vụ");
    // Route một dịch vụ (PATCH /api/catalog/:code — Ngừng bán / Mở bán lại) trả `item` thay vào danh sách: cột Nhóm phải giữ nhóm thật, không rơi về "Chưa phân loại".
    // D2: đóng bảng «Ghi đè giá» trước — mỗi lúc chỉ một bảng trượt; Ngừng bán / Mở bán lại nằm sau «⋯»; dòng ngừng bán mang [data-ngung]
    await d.ev(dongBang);
    await bamDv(d, "TD101", "Ngừng bán");
    // B-5 (9/11): Ngừng bán hỏi lại ở màn đủ; bấm nút «Ngừng bán» trong hộp
    await d.waitFor("[...document.querySelectorAll('.sheet-foot button')].some((b) => b.textContent.trim() === 'Ngừng bán')", "hộp hỏi Ngừng bán");
    await d.ev("[...document.querySelectorAll('.sheet-foot button')].find((b) => b.textContent.trim() === 'Ngừng bán').click(); true");
    await d.waitFor(`(${dongDv("TD101")}).hasAttribute('data-ngung')`, "TD101 đã ngừng bán");
    assert.equal(await d.ev(nhomCuaDong("TD101")), "Hòn Tằm", "ngừng bán xong vẫn đúng nhóm");
    await bamDv(d, "TD101", "Mở bán lại");
    await d.waitFor(`!(${dongDv("TD101")}).hasAttribute('data-ngung')`, "TD101 mở bán lại");
    assert.equal(await d.ev(nhomCuaDong("TD101")), "Hòn Tằm", "mở bán lại vẫn đúng nhóm");
    await bamNhomMenu(d, "Long Phú", "tat"); // nay rỗng → tắt được
    await d.waitFor(tatHieu("Long Phú"), "Long Phú rỗng → tắt được");
    await bamNhomMenu(d, "Long Phú", "bat");
    await d.waitFor(`!(${tatHieu("Long Phú")})`, "bật lại Long Phú");
    await bamDv(d, "TTB06", "Ghi đè giá");
    await d.waitFor("document.querySelector('.sheet .sheet-title')?.textContent.includes('TTB06')", "bảng trượt Ghi đè giá TTB06");
    await d.waitFor(`${lichSu}.length === 0 && /Chưa có lần đổi nhóm/.test(document.querySelector('.sheet').textContent)`, "TTB06 chưa có lịch sử");
    assert.equal(soStaff(d), 1, `GET /api/staff đúng một lần — là ${soStaff(d)}`);
    await d.ev(dongBang);
    await bamDv(d, "TD101", "Ghi đè giá");
    await d.waitFor(`${lichSu}.length === 3`, "mở lại TD101: 3 dòng");
    await shot(d, "danh-muc-nhom-1280-sua-lich-su.png");
    await d.ev(dongBang);
    await d.waitFor(KHONG_BANG, "bảng trượt đóng");
  });

  // T13 (kế hoạch 2026-10-30; ADR-0146 Đ3, ADR-0152 Đ4 (c)): có luật bán «cả nhóm» Thể thao biển ⇒ chuyển NDV01 ra khỏi nhóm phải HỎI LẠI kèm câu
  // «thôi chặn … cho: <loại>»; «Không chuyển» = không gửi PUT; «Vẫn chuyển» = đúng một PUT.
  // Đặt TRƯỚC bước 9 (bước 9, 10 đỏ sẵn ở nút khối nhóm 26px — NỢ-NHOM-DV-44PX) để kịch bản commit chạy tới được bước này.
  await step("8b", "1280: luật bán cả nhóm Thể thao biển ⇒ 'Chuyển 1 dịch vụ' sang Hòn Tằm hỏi lại «Chuyển nhóm sẽ thôi chặn «Dịch vụ thử 1» cho: …»; Không chuyển = không PUT; Vẫn chuyển = một PUT", async () => {
    // Gọi từ trong trang (cùng phiên của trang — đăng nhập lại từ ngoài sẽ làm phiên trang hết dùng).
    const goi = (method, path, body) => d.ev(`fetch(${JSON.stringify(path)}, { method: ${JSON.stringify(method)}, headers: { "content-type": "application/json" }, body: ${body ? JSON.stringify(JSON.stringify(body)) : "undefined"} }).then(async (r) => ({ status: r.status, json: await r.json() }))`);
    const loai = (await goi("GET", "/api/pricing/loai-doi-tac")).json.loai.find((l) => l.dangBat);
    const r = await goi("POST", "/api/pricing/luat-ban", { loai: loai.code, phamVi: "GROUP", groupCode: "TTB" });
    assert.equal(r.status, 201, JSON.stringify(r.json));
    await d.ev("document.getElementById('bo-chon')?.click(); true");
    await d.waitFor("document.getElementById('chon-dem').textContent === ''", "bỏ chọn");
    await d.ev(`document.querySelector('#list-cards input.chon-dv[data-code="NDV01"]').click(); true`); // [lô 2] #list-cards
    await d.waitFor("document.getElementById('chon-dem').textContent === 'Đã chọn 1 dịch vụ'", "đếm 1");
    assert.ok(await d.ev("(() => { const s = document.getElementById('chuyen-nhom'); s.value = 'HTA'; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value === 'HTA'; })()"));
    const put0 = soPut(d);
    const cau = `Chuyển nhóm sẽ thôi chặn «Dịch vụ thử 1» cho: ${loai.ten}.`;
    await d.ev("document.getElementById('chuyen-nut').click(); true");
    await d.waitFor("!!document.querySelector('.sheet-root.open .sheet')", "hộp hỏi lại mở", 10000);
    assert.equal(await d.ev("document.querySelector('.sheet-root.open .sheet p').textContent"), cau);
    assert.ok(await d.ev(khongTranNgang), "1280: hộp hỏi không tràn ngang");
    await shot(d, "danh-muc-nhom-1280-canh-bao-luat-ban.png");
    await d.ev("[...document.querySelectorAll('.sheet-foot button')].find((b) => b.textContent === 'Không chuyển').click(); true"); // [trước lô 2] .btn gỡ ở G1
    await d.waitFor("!document.querySelector('.sheet-root')", "hộp đóng");
    await sleep(400);
    assert.equal(soPut(d), put0, "Không chuyển: không gửi PUT");
    assert.equal(await d.ev("document.getElementById('chon-dem').textContent"), "Đã chọn 1 dịch vụ", "vẫn giữ chọn");
    await d.ev("document.getElementById('chuyen-nut').click(); true");
    await d.waitFor("!!document.querySelector('.sheet-root.open .sheet')", "hộp hỏi lại mở lần 2", 10000);
    await d.ev("document.querySelector('.sheet-foot [data-tong=\"nguy-hiem\"]').click(); true"); // [trước lô 2] .btn-danger gỡ ở G1
    await d.waitFor("document.getElementById('notice').textContent === 'Đã chuyển 1 dịch vụ sang nhóm Hòn Tằm.'", "đã chuyển", 10000);
    assert.equal(soPut(d), put0 + 1, "Vẫn chuyển: đúng một PUT");
  });
  await step("9", "1280: vùng bấm ≥ 44px (nút khối nhóm, ô chọn, nút chuyển), cỡ chữ ô gõ / ô chọn mới ≥ 16px, không tràn ngang, không lỗi console", async () => {
    await d.ev("document.querySelector('#list-cards input.chon-dv[data-code=\"NDV10\"]').click(); true");
    await d.waitFor("!!document.getElementById('chuyen-nhom')", "thanh chuyển hiện khi có chọn");
    const loiVung = [];
    for (const sel of ["#nhom-dv button", "#list-cards label.chon-o", "#chon-bar label.chon-o", "#chon-bar button"]) { // [lô 2] #list-cards
      const v = await d.ev(vungBam(sel));
      if (!(v.n > 0 && v.h >= 44 && v.w >= 44)) loiVung.push(`${sel}: ${JSON.stringify(v)}`);
    }
    // D2: «#edit button» → nút trong bảng trượt «Ghi đè giá» (mở, đo, đóng)
    await d.ev("document.getElementById('bo-chon').click(); true");
    await bamDv(d, "TD101", "Ghi đè giá");
    await d.waitFor("!!document.querySelector('.sheet #sua-nhom')", "bảng trượt Ghi đè giá");
    const vSheet = await d.ev(vungBam(".sheet button:not(.sheet-close)"));
    if (!(vSheet.n > 0 && vSheet.h >= 44 && vSheet.w >= 44)) loiVung.push(`.sheet button: ${JSON.stringify(vSheet)}`);
    assert.ok((await d.ev(coChu("#sua-nhom"))) >= 16, "ô chọn nhóm (bảng trượt) ≥ 16px");
    await d.ev(dongBang);
    await d.waitFor(KHONG_BANG, "bảng trượt đóng");
    await d.ev("document.querySelector('#list-cards input.chon-dv[data-code=\"NDV10\"]').click(); true");
    await d.waitFor("!!document.getElementById('chuyen-nhom')", "thanh chuyển hiện lại");
    assert.ok((await d.ev(coChu("#chuyen-nhom"))) >= 16, "ô chọn ≥ 16px");
    await d.ev("document.getElementById('nhom-them').click(); true");
    await d.waitFor("!!document.querySelector('.sheet #nhom-ten-moi')", "bảng trượt Thêm nhóm");
    assert.ok((await d.ev(coChu("#nhom-ten-moi"))) >= 16, "ô tên nhóm ≥ 16px");
    await d.ev("document.querySelector('.sheet-foot [data-act=\"huy-moi\"]').click(); true");
    await d.waitFor(KHONG_BANG, "bảng trượt Thêm nhóm đóng");
    assert.deepEqual(loiVung, [], "vùng bấm ≥ 44px");
    await d.ev("document.getElementById('bo-chon').click(); true");
    assert.ok(await d.ev(khongTranNgang), "1280: không tràn ngang");
    await d.ev("window.scrollTo(0, 0); true");
    await shot(d, "danh-muc-nhom-1280.png", "#nhom-dv");
    assert.deepEqual(d.consoleErrors.filter((e) => !/favicon/.test(e)), [], "không lỗi console");
  });
  dong(d);

  // ================= Điện thoại 390 =================
  const m = await env.as(ACCOUNTS.admin, "/catalog", MOB);
  await step("10", "390: khối Nhóm dịch vụ + thẻ có dòng 'Nhóm: …' + ô chọn trên thẻ; chọn 2 thẻ → 'Chuyển 2 dịch vụ'; vùng bấm ≥ 44px, chữ ô ≥ 16px, không tràn ngang", async () => {
    await m.waitFor(`${DONG}.length === 15 && ${theThe}.length === 56`, "khối + 56 thẻ", 10000);
    // D2: dòng danh sách `.dong`; nhóm ở dòng `.o-phu` đầu dòng («mã · đơn vị · Nhóm: …»)
    assert.ok((await m.ev("document.querySelector('#list-cards > .dong[data-code=\"TD101\"] .o-phu').textContent")).endsWith("Nhóm: Hòn Tằm"));
    assert.ok((await m.ev("document.querySelector('#list-cards > .dong[data-code=\"NDV04\"] .o-phu').textContent")).endsWith("Nhóm: Chưa phân loại"));
    assert.equal(await m.ev(chuaPhanLoai), "52 dịch vụ (kể cả dịch vụ đã ngừng bán)"); // [lô 2]
    for (const c of ["NDV04", "NDV05"]) await m.ev(`document.querySelector('#list-cards input.chon-dv[data-code="${c}"]').click(); true`);
    await m.waitFor("document.getElementById('chon-dem').textContent === 'Đã chọn 2 dịch vụ'", "đếm 2");
    assert.equal(await m.ev("document.getElementById('chuyen-nut').textContent"), "Chuyển 2 dịch vụ");
    for (const sel of ["#nhom-dv button", "#list-cards label.chon-o", "#chon-bar label.chon-o", "#chon-bar button"]) {
      const v = await m.ev(vungBam(sel));
      assert.ok(v.n > 0 && v.h >= 44 && v.w >= 44, `${sel}: ${JSON.stringify(v)}`);
    }
    assert.ok((await m.ev(coChu("#chuyen-nhom, #filter, #q"))) >= 16, "ô chọn / ô tìm ≥ 16px");
    assert.ok(await m.ev(khongTranNgang), "390: không tràn ngang");
    await m.ev("window.scrollTo(0, 0); true");
    await shot(m, "danh-muc-nhom-390.png", "#nhom-dv");
    await shot(m, "danh-muc-nhom-390-chon.png", "#chon-bar");
    await bamNhomMenu(m, "Tour đảo", "doi-ten"); // [lô 2] «Đổi tên» trong «⋯»
    await m.waitFor("!!document.querySelector('.sheet #nhom-ten-moi')", "ô đổi tên 390 (bảng trượt)");
    assert.ok((await m.ev(coChu(".sheet #nhom-ten-moi"))) >= 16, "ô đổi tên ≥ 16px");
    assert.ok(await m.ev(khongTranNgang), "390: đang đổi tên không tràn ngang");
    await m.ev("document.querySelector('.sheet-foot [data-act=\"huy-ten\"]').click(); true");
  });

  dong(m);
  assert.deepEqual(loiConsole, [], "không lỗi console ở mọi trang");
  console.log(`${passed} bước ✓, 0 bước ✗`);
  console.log("DANH MỤC NHÓM SMOKE OK");
} finally {
  await env.stop();
}
