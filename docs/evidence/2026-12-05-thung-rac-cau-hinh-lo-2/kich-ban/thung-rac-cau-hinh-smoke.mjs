// BẢN CHÉP (Task 5c, 05/12/2026) của docs/evidence/2026-12-05-thung-rac-cau-hinh/kich-ban/thung-rac-cau-hinh-smoke.mjs — bản đó là hồ sơ có ngày, không sửa — sau khi nhập
// main fa5b66781 (Dịch vụ & giá bày lại ở lô 2: MỘT kiểu dòng `#list-cards > .dong[data-code]` ở mọi bề rộng, việc của dòng ở phần mở rộng — DV-6, DV-8). Chỉ bước 1 đổi,
// đánh dấu `[lô 2]`: bấm dòng (`.dv-mo`) mở phần mở rộng rồi mới bấm «⋯» trong đó, như người dùng; bản gốc tìm bảng `#list tr` (1280) và thẻ (390) đã bỏ nên đỏ bước 1.
// ADR-0238 Phần 3 (Task 5a): nút «Xoá» của dịch vụ, vai trò, cấp độ đại lý, mức hoa hồng và bốn khối cấu hình của trang «Dữ liệu đã xoá» trên Chrome thật, D1 tạm, ảnh 1280 + 390 (+ 360 cho
// /thung-rac; ảnh chỉ nằm trên máy — ADR-0215 Đ3). Dữ liệu đi đường thật (route API); tên GIẢ. Khuôn docs/evidence/2026-12-05-thung-rac-ho-so/kich-ban/thung-rac-ho-so-smoke.mjs (Phần 2).
//   1) /catalog — Quản trị có «Quyền xoá»: «⋯» (trong phần mở rộng của dòng) của dịch vụ ĐÃ NGỪNG BÁN có «Xoá» (nút đỏ), dịch vụ đang bán thì không (1280 + 390); bấm THẬT «Xoá»: hộp một câu hỏi, lý do không bắt buộc,
//      tiêu điểm «Thôi», ô 16px → «Xoá» → báo ngắn, dịch vụ rời danh sách.
//   2) /catalog — màn hẹp của Quản lý bán hàng có «Quyền xoá»: «⋯» của dịch vụ đã ngừng bán có «Xoá»; dịch vụ còn đơn nháp ⇒ hộp giữ nguyên, hiện câu «còn vướng» của máy chủ (390).
//   3) /hoa-hong — Kế toán có «Quyền xoá»: thẻ «Vai người dùng» — vai trò đã tắt có «Xoá», vai có sẵn / đang bật thì không; bấm THẬT «Xoá» ⇒ vai trò rời thẻ (1280 + 390).
//   4) /hoa-hong — thẻ «Cấp độ đại lý»: cấp đã khoá có «Xoá»; cấp đang mở có bộ lọc «Trạng thái» mới: mặc định không hiện mức đã ngừng («Không có mục nào khớp bộ lọc.»), «Tất cả» hiện
//      mức đó, «⋯» của dòng có «Xoá»; bấm THẬT «Xoá» mức rồi «Xoá» cấp đã khoá (1280 + 390).
//   5) /hoa-hong — «Kiểm tra hoa hồng» ở ngày cũ mà mức thắng đã xoá (ruling 23): ghế văn phòng thấy câu có sẵn «Dữ liệu này đã bị xoá», khung không vỡ (1280).
//   6) /thung-rac — Toàn quyền: bảy khối, bốn khối cấu hình có dòng (tên · mã, mức: mô tả + thời hạn + trạng thái); lọc «Dịch vụ» ẩn khối khác; 1280 + 390 + 360 (không tràn ngang; đo khung
//      gốc ở 360); bấm THẬT «Khôi phục» dịch vụ (hộp nói «vẫn ngừng bán … giá đang có trên Google Sheet») và mức ⇒ dòng biến mất; dịch vụ trở lại màn Dịch vụ & giá VẪN NGỪNG BÁN.
// Trình duyệt dùng chung kho cookie: mỗi bước mở trang bằng tài khoản của bước đó; mọi lời gọi API bằng `call` làm TRƯỚC khi mở trang (đăng nhập lại đá phiên cũ); khi trang đang mở thì
// gọi API bằng phiên của trang (`fetchTrang`).
// Chạy từ GỐC repo, sau `npm run build:web`:
//   AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục ảnh, ngoài kho> node docs/evidence/2026-12-05-thung-rac-cau-hinh-lo-2/kich-ban/thung-rac-cau-hinh-smoke.mjs
import "./dat-out.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ACCOUNTS, MOB, OUT, assert, axeNote, boDem, click, dungMoiTruong, fetchTrang, noCode, noOverflowX, sleep, vnDate } from "../../2026-09-29-adr-0049/kich-ban/dp-lib.mjs";
import { DO_TRONG_TRANG, chamO } from "../../../../scripts/giao-dien/cham-khung-goc.mjs";
import { HAU_QUA_KHOI_PHUC_DICH_VU, HAU_QUA_KHOI_PHUC_MUC, nutLocDaXoa } from "../../../../src/shared/du-lieu-da-xoa-hien-thi.ts";
import { CAU_DA_XOA, CAU_HOI_XOA } from "../../../../src/shared/thung-rac.ts";

// axe bỏ qua thanh trên `#topbar` (nút ảnh đại diện — đỏ ở MỌI trang có thanh trên, đã ghi ở đợt D1; khuôn Phần 1, 2).
const _AXE = process.env.AXE_JS ? readFileSync(process.env.AXE_JS, "utf8") : null;
const axe = async (p, label) => {
  if (!_AXE) return;
  if (!(await p.ev("typeof axe !== 'undefined'"))) await p.ev(`${_AXE}\n;true`);
  const v = await p.ev(`axe.run({ exclude: [['#topbar']] }).then((r) => r.violations.map((x) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, help: x.help, target: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) })))`);
  assert.deepEqual(v.filter((x) => x.impact === "critical" || x.impact === "serious"), [], `axe (${label})`);
};

const RONG = { width: 1280, height: 860, mobile: false };
const HEP = { width: 360, height: 844, mobile: true };
const TQ = { name: "Toàn Quyền Xoá Cấu Hình", phone: "0900000831", pin: "246831", permissions: ["SUPER_ADMIN"] };
const QTX = { name: "Quản Trị Xoá Cấu Hình", phone: "0900000832", pin: "246832", permissions: ["ADMIN", "DATA_TRASH"] };
const KTX = { name: "Kế Toán Xoá Cấu Hình", phone: "0900000833", pin: "246833", permissions: ["ACCOUNTING", "DATA_TRASH"] };
const QLX = { name: "Quản Lý Bán Xoá Cấu Hình", phone: "0900000834", pin: "246834", permissions: ["SALES_MANAGER", "SALES", "DATA_TRASH"] };
const KT = ACCOUNTS.accounting;
const AD = ACCOUNTS.admin;
const { env, call } = await dungMoiTruong([TQ, QTX, KTX, QLX]);
const b = boDem("THUNG RAC CAU HINH (Xoá dịch vụ / vai trò / cấp / mức, Dữ liệu đã xoá)");
mkdirSync(join(OUT, "anh"), { recursive: true });
const dung = (r, ma, viec) => {
  assert.equal(r.status, ma, `${viec}: ${r.status} ${r.text}`);
  return r.json;
};
const LOC = "a941dd7d-faab-4098-9ab9-1df7fa6dd551";
const chup = async (p, ten, khung) => {
  await sleep(400);
  const cao = await p.ev("Math.ceil(document.documentElement.scrollHeight)");
  const dat = (h) => p.send("Emulation.setDeviceMetricsOverride", { width: khung.width, height: h, deviceScaleFactor: khung.mobile ? 2 : 1, mobile: khung.mobile });
  await dat(Math.max(khung.height, cao));
  await sleep(350);
  const r = await p.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, "anh", `${ten}.png`), Buffer.from(r.result.data, "base64"));
  await dat(khung.height);
  await sleep(200);
};
const chupKhung = async (p, ten) => {
  await sleep(450);
  const r = await p.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, "anh", `${ten}.png`), Buffer.from(r.result.data, "base64"));
};
const doiKhung = async (p, khung) => {
  await p.send("Emulation.setDeviceMetricsOverride", { width: khung.width, height: khung.height, deviceScaleFactor: khung.mobile ? 2 : 1, mobile: khung.mobile });
  await p.send("Emulation.setTouchEmulationEnabled", { enabled: khung.mobile });
  await p.send("Page.reload", {});
  await sleep(300);
  await p.waitFor("document.readyState === 'complete'", "tải lại theo khổ mới");
};
const den = async (p, duong, cho, viec) => {
  await p.send("Page.navigate", { url: `${env.base}${duong}` });
  await sleep(200);
  await p.waitFor(cho, viec, 12000);
};
const chu = (sel) => `((el) => el ? el.innerText.replace(/\\s+/g, ' ').trim() : null)(document.querySelector(${JSON.stringify(sel)}))`;
const go = (sel, giaTri) => `(() => { const el = document.querySelector(${JSON.stringify(sel)}); el.value = ${JSON.stringify(giaTri)}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`;
const bamTrongHop = (nhan) => `[...document.querySelectorAll('.sheet-foot button')].find((x) => x.innerText.trim() === ${JSON.stringify(nhan)}).click()`;
/** Nút trong bảng «⋯» đang mở (bảng trượt) có đúng chữ `nhan`. */
const coViecTrongBang = (nhan) => `[...document.querySelectorAll('.sheet .hh-viec-ds button')].some((x) => x.innerText.trim() === ${JSON.stringify(nhan)})`;
const bamViecTrongBang = (nhan) => `[...document.querySelectorAll('.sheet .hh-viec-ds button')].find((x) => x.innerText.trim() === ${JSON.stringify(nhan)}).click()`;
const dongBang = `(() => { const b = [...document.querySelectorAll('.sheet button')].find((x) => /Đóng/.test(x.getAttribute('aria-label') ?? '') || x.innerText.trim() === 'Đóng'); if (b) { b.click(); return true; } document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return true; })()`;
const coBangMo = `!!document.querySelector('.sheet-root')`;
const loiConsole = (p, ten) => assert.deepEqual(p.consoleErrors.filter((e) => !/40[349]|410|Gone|Not Found|Conflict/.test(e)), [], `${ten}: lỗi console ${JSON.stringify(p.consoleErrors)}`);
/** Như `noCode` của dp-lib nhưng cho phép mã định danh của vai trò / cấp do Kế toán thêm (LD_…, MT_… — trang hiện «mã» theo ADR-0238 Đ6, cùng mã thẻ Hoa hồng hiện kèm «Chép mã»). */
const noCodeTruMaDinhDanh = `(() => { const t = document.querySelector('main').innerText.replace(/\\b(LD|MT)_[A-Z0-9]+\\b/g, ''); const m = t.match(/\\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\\b|\\b(undefined|null|NaN)\\b/); return m ? m[0] : ''; })()`;
const toast = (cau) => `[...document.querySelectorAll('.toast')].some((t) => t.innerText.includes(${JSON.stringify(cau)}))`;
/** Kiểm hộp «Xoá» gọn (lời chủ 3/12): đúng tiêu đề, một câu hỏi chung, ô lý do không bắt buộc, tiêu điểm ở «Thôi», ô 16px. */
async function kiemHopXoa(p, tieuDe) {
  await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, `hộp «${tieuDe}»`, 8000);
  assert.equal(await p.ev(chu(".sheet-title")), tieuDe);
  const than = await p.ev(chu(".sheet-body"));
  assert.ok(than.includes(CAU_HOI_XOA) && than.includes("Lý do xoá (không bắt buộc, không ghi số điện thoại)"), than);
  assert.equal(await p.ev("document.activeElement?.innerText.trim()"), "Thôi", "tiêu điểm ở nút an toàn");
  assert.equal(await p.ev(`getComputedStyle(document.querySelector('.sheet input.o')).fontSize`), "16px", "ô gõ 16px (iPhone không phóng to)");
}

const T = new Date().toISOString();
try {
  // ---- Dữ liệu (đường thật, TRƯỚC khi mở trang nào) -----------------------------------------------------------------------------------------------------------------------
  env.sql(`INSERT INTO catalog_item (code,name,unit,price_adult,price_child,price_senior,price_infant,note_child,note_senior,note_infant,sheet_row,in_sheet,first_seen_at,updated_at) VALUES ('ZXC1','Tour đảo đã xoá thử','perPax',500000,NULL,NULL,NULL,NULL,NULL,NULL,9,1,'${T}','${T}')`);
  // TTB06 (Motor nước): một đơn NHÁP khi còn bán ⇒ sau khi ngừng bán vẫn «còn vướng» (đơn chưa xong).
  const rDon = await call(ACCOUNTS.salesA, "POST", "/api/orders", {
    customerName: "Khách Thử Vướng Dịch Vụ", customerPhone: "0903 831 002", customerEmail: "", customerNote: "", discount: 0, depositAmount: 0, depositMethod: null, paymentNote: "",
    services: [{ kind: "catalog", catalogCode: "TTB06", pickupChoice: "DON", pax: { adult: 2, child: 0, senior: 0, infant: 0 }, catalogPriceSeen: { adult: 800000 }, departDate: vnDate(5),
      legs: [{ direction: "OUT", pickupDate: vnDate(5), pickupTime: "08:00", pickupLocationId: null, pickupPlace: "Khách sạn Thử Vướng", dropoffLocationId: LOC, dropoffPlace: "" }] }],
    passengers: [],
  });
  dung(rDon, 201, "Bán hàng lập nháp có TTB06");
  for (const ma of ["TTB03", "TTB06", "ZXC1"]) dung(await call(AD, "PATCH", `/api/catalog/${ma}`, { hidden: true }), 200, `ngừng bán ${ma}`);
  dung(await call(QTX, "POST", "/api/catalog/ZXC1/xoa", { lyDo: "Dịch vụ thử không dùng" }), 200, "Quản trị có Quyền xoá xoá ZXC1");
  // Bảng hoa hồng (Kế toán tạo, Kế toán có Quyền xoá xoá).
  const loai = async (ten) => dung(await call(KT, "POST", "/api/pricing/loai-doi-tac", { ten }), 201, `thêm vai trò ${ten}`).loai.code;
  const cap = async (ten) => dung(await call(KT, "POST", "/api/pricing/muc-ta", { ten }), 201, `thêm cấp ${ten}`).muc.code;
  const LV1 = await loai("Vai Thử Xoá Giao Diện");
  const LV2 = await loai("Vai Đã Xoá Thử");
  for (const c of [LV1, LV2]) dung(await call(KT, "POST", `/api/pricing/loai-doi-tac/${c}/tat`, {}), 200, `tắt ${c}`);
  dung(await call(KTX, "POST", `/api/pricing/loai-doi-tac/${LV2}/xoa`, {}), 200, "xoá vai trò LV2 (không lý do)");
  const C1 = await cap("Cấp Thử Xoá Giao Diện");
  const C2 = await cap("Cấp Đã Xoá Thử");
  const C3 = await cap("Cấp Có Mức Đã Ngừng");
  for (const c of [C1, C2]) dung(await call(KT, "POST", `/api/pricing/muc-ta/${c}/tat`, {}), 200, `khoá ${c}`);
  dung(await call(KTX, "POST", `/api/pricing/muc-ta/${C2}/xoa`, { lyDo: "Cấp thử nghiệm cũ" }), 200, "xoá cấp C2");
  const R1 = dung(await call(KT, "POST", `/api/pricing/muc-ta/${C3}/dong`, { phamVi: "ALL", kieu: "RATE", tyLeBp: 100, tuNgay: vnDate(-20), denNgay: vnDate(-2) }), 201, "mức đã ngừng của C3").dong;
  dung(await call(KT, "POST", `/api/pricing/muc-ta/${C3}/dong`, { phamVi: "ALL", kieu: "RATE", tyLeBp: 300, tuNgay: vnDate(-1) }), 201, "mức đang áp của C3");
  // Ruling 23: mức của vai Công ty lữ hành chạy 10 ngày trước, đã ngừng, đã xoá ⇒ «Kiểm tra hoa hồng» ngày cũ chạm mức đã xoá.
  const R2 = dung(await call(KT, "POST", "/api/pricing/hoa-hong", { doiTuong: { loai: "VAI", code: "TRAVEL_AGENCY" }, phamVi: "ALL", kieu: "RATE", tyLeBp: 500, tuNgay: vnDate(-10), denNgay: vnDate(-3) }), 201, "mức cũ của Công ty lữ hành").dong;
  dung(await call(KTX, "POST", `/api/pricing/hoa-hong/${R2.id}/xoa`, { lyDo: "Nhập nhầm mức cũ" }), 200, "xoá mức R2");
  const tenTQ = TQ.name;

  // ---- 1) /catalog — Quản trị có «Quyền xoá»: «⋯» của dịch vụ đã ngừng bán có «Xoá» -------------------------------------------------------------------------------------------
  let p = await env.as(QTX, "/catalog", RONG);
  // [lô 2] Dòng dịch vụ (cùng kiểu ở 1280 và 390); «⋯» nằm trong phần mở rộng `.dv-mo-rong`, mở bằng nút `.dv-mo` của dòng (khuôn bản chép lô 2 danh-muc-nhom-smoke.mjs).
  const dongDv = (ma) => `document.querySelector('#list-cards > .dong[data-code="${ma}"]')`;
  const moViecDong = async (ma) => {
    await p.waitFor(`!!${dongDv(ma)}`, `dòng ${ma}`, 12000);
    await p.ev(`(() => { const b = ${dongDv(ma)}.querySelector('.dv-mo'); if (b.getAttribute('aria-expanded') !== 'true') b.click(); return true; })()`);
    await p.waitFor(`!${dongDv(ma)}.querySelector('.dv-mo-rong').hidden`, `phần mở rộng của ${ma} mở`, 5000);
    return p.ev(`(() => { const n = ${dongDv(ma)}.querySelector('.dv-mo-rong .hh-viec-khac'); if (!n) return false; n.click(); return true; })()`);
  };
  await b.step("1", `1280 + 390 /catalog Quản trị có Quyền xoá: «⋯» (phần mở rộng của dòng) của dịch vụ đã ngừng bán có «Xoá» (đỏ), dịch vụ đang bán thì không; bấm THẬT «Xoá» ⇒ hộp gọn, báo ngắn, rời danh sách${axeNote()}`, async () => {
    for (const khung of [RONG, MOB]) {
      if (khung === MOB) await doiKhung(p, MOB);
      assert.ok(await moViecDong("TD101"), "mở «⋯» dịch vụ đang bán");
      await p.waitFor(coBangMo, "bảng «⋯» TD101", 5000);
      assert.equal(await p.ev(coViecTrongBang("Xoá")), false, "dịch vụ đang bán: không «Xoá»");
      assert.equal(await p.ev(coViecTrongBang("Ngừng bán")), true, "đối chứng: bảng «⋯» có «Ngừng bán»");
      await p.ev(dongBang);
      await p.waitFor(`!${coBangMo}`, "đóng bảng «⋯»", 5000);
      assert.ok(await moViecDong("TTB03"), "mở «⋯» dịch vụ đã ngừng bán");
      await p.waitFor(coBangMo, "bảng «⋯» TTB03", 5000);
      assert.equal(await p.ev(coViecTrongBang("Xoá")), true, "dịch vụ đã ngừng bán: có «Xoá»");
      assert.equal(await p.ev(`[...document.querySelectorAll('.sheet .hh-viec-ds button')].find((x) => x.innerText.trim() === 'Xoá').dataset.cap`), "nguy-hiem");
      assert.equal(await p.ev(noOverflowX), true);
      await chupKhung(p, `1${khung === RONG ? "a" : "b"}-catalog-viec-dong-${khung.width}`);
      await axe(p, `bảng «⋯» dịch vụ ${khung.width}`);
      if (khung === RONG) {
        await p.ev(dongBang);
        await p.waitFor(`!${coBangMo}`, "đóng bảng «⋯»", 5000);
      }
    }
    await p.ev(bamViecTrongBang("Xoá"));
    await kiemHopXoa(p, "Xoá dịch vụ Phao chuối?");
    await chupKhung(p, "1c-hop-xoa-dich-vu-390");
    await axe(p, "hộp Xoá dịch vụ 390");
    await p.ev(bamTrongHop("Xoá")); // để trống lý do
    await p.waitFor(toast("Đã xoá dịch vụ Phao chuối."), "báo ngắn đã xoá", 12000);
    await p.waitFor(`!document.querySelector('#list-cards .dong[data-code="TTB03"]')`, "dịch vụ rời danh sách", 12000);
    await chup(p, "1d-catalog-sau-xoa-390", MOB);
    loiConsole(p, "Quản trị xoá dịch vụ");
  });
  p.close();

  // ---- 2) /catalog — màn hẹp của Quản lý bán hàng: «Xoá» dịch vụ đã ngừng bán; còn đơn nháp ⇒ câu «còn vướng» trong hộp -------------------------------------------------------
  p = await env.as(QLX, "/catalog", MOB);
  await b.step("2", `390 /catalog màn hẹp Quản lý bán hàng có Quyền xoá: «⋯» của dịch vụ đã ngừng bán có «Xoá»; còn đơn nháp ⇒ hộp giữ nguyên, hiện câu «còn vướng» của máy chủ${axeNote()}`, async () => {
    await p.waitFor(`!!document.querySelector('.kv-dong-ve[data-ma="TTB06"] .hh-viec-khac')`, "dòng TTB06 màn hẹp", 12000);
    await p.ev(`document.querySelectorAll('details.kv-nhom').forEach((d) => { d.open = true; })`);
    assert.ok(await p.ev(click('.kv-dong-ve[data-ma="TD101"] .hh-viec-khac')), "mở «⋯» dịch vụ đang bán");
    await p.waitFor(coBangMo, "bảng «⋯» TD101", 5000);
    assert.equal(await p.ev(coViecTrongBang("Xoá")), false, "dịch vụ đang bán: không «Xoá»");
    await p.ev(dongBang);
    await p.waitFor(`!${coBangMo}`, "đóng bảng «⋯»", 5000);
    assert.ok(await p.ev(click('.kv-dong-ve[data-ma="TTB06"] .hh-viec-khac')), "mở «⋯» dịch vụ đã ngừng bán");
    await p.waitFor(coBangMo, "bảng «⋯» TTB06", 5000);
    assert.equal(await p.ev(coViecTrongBang("Xoá")), true, "dịch vụ đã ngừng bán: có «Xoá»");
    await p.ev(bamViecTrongBang("Xoá"));
    await kiemHopXoa(p, "Xoá dịch vụ Motor nước?");
    await p.ev(bamTrongHop("Xoá"));
    await p.waitFor(`!document.querySelector('.hop-ly-do-loi').hidden`, "hộp hiện câu còn vướng", 12000);
    const loi = await p.ev(chu(".hop-ly-do-loi"));
    assert.match(loi, /đơn/i, `câu còn vướng nói về đơn chưa xong: ${loi}`);
    assert.equal(await p.ev(`!!document.querySelector('.sheet[role="alertdialog"]')`), true, "hộp giữ nguyên để người dùng đọc");
    assert.equal(await p.ev(noCode), "");
    await chupKhung(p, "2-man-hep-con-vuong-390");
    await axe(p, "hộp Xoá màn hẹp còn vướng 390");
    await p.ev(bamTrongHop("Thôi"));
    loiConsole(p, "màn hẹp Quản lý bán hàng");
  });
  p.close();

  // ---- 3) /hoa-hong — «Vai người dùng»: vai trò đã tắt có «Xoá» --------------------------------------------------------------------------------------------------------------
  p = await env.as(KTX, "/hoa-hong", RONG);
  const moTheLoai = async () => {
    await p.waitFor(`!!document.querySelector('#hh-tab-loai')`, "thẻ Vai người dùng", 12000);
    await p.ev(click("#hh-tab-loai"));
    await p.waitFor(`!document.querySelector('#hh-the-loai').hidden && !!document.querySelector('article[data-loai="${LV1}"]')`, "cụm vai trò LV1", 12000);
  };
  await b.step("3", `1280 + 390 /hoa-hong Kế toán có Quyền xoá: vai trò đã tắt có «Xoá» (đỏ), vai có sẵn không có; LV2 đã xoá không hiện; bấm THẬT «Xoá» ⇒ vai trò rời thẻ${axeNote()}`, async () => {
    for (const khung of [RONG, MOB]) {
      if (khung === MOB) await doiKhung(p, MOB);
      await moTheLoai();
      assert.equal(await p.ev(`!!document.querySelector('article[data-loai="${LV1}"] [data-action="xoa-vai-tro"]')`), true, "vai trò đã tắt có «Xoá»");
      assert.equal(await p.ev(`document.querySelector('article[data-loai="${LV1}"] [data-action="xoa-vai-tro"]').dataset.cap`), "nguy-hiem");
      assert.equal(await p.ev(`!!document.querySelector('article[data-loai="TRAVEL_AGENCY"] [data-action="xoa-vai-tro"]')`), false, "vai có sẵn: không «Xoá»");
      assert.equal(await p.ev(`!!document.querySelector('article[data-loai="${LV2}"]')`), false, "vai trò đã xoá không hiện");
      assert.equal(await p.ev(noOverflowX), true);
      await p.ev(`document.querySelector('article[data-loai="${LV1}"]').scrollIntoView({ block: 'center' })`);
      await chupKhung(p, `3${khung === RONG ? "a" : "b"}-vai-tro-xoa-${khung.width}`);
      await axe(p, `thẻ Vai người dùng ${khung.width}`);
    }
    await p.ev(click(`article[data-loai="${LV1}"] [data-action="xoa-vai-tro"]`));
    await kiemHopXoa(p, "Xoá vai trò Vai Thử Xoá Giao Diện?");
    await p.ev(go(".sheet input.o", "Vai thử không dùng"));
    await p.ev(bamTrongHop("Xoá"));
    await p.waitFor(toast("Đã xoá vai trò Vai Thử Xoá Giao Diện."), "báo ngắn đã xoá vai trò", 12000);
    await p.waitFor(`!document.querySelector('article[data-loai="${LV1}"]')`, "vai trò rời thẻ", 12000);
    loiConsole(p, "Kế toán xoá vai trò");
  });

  // ---- 4) /hoa-hong — «Cấp độ đại lý»: cấp đã khoá có «Xoá»; bộ lọc «Trạng thái» và «Xoá» dòng mức đã ngừng ------------------------------------------------------------------
  const chonCap = async (code) => {
    await p.ev(click("#hh-tab-cap"));
    await p.waitFor(`!document.querySelector('#hh-the-cap').hidden && !!document.querySelector('[data-chon-cap="${code}"]')`, `nút chọn cấp ${code}`, 12000);
    await p.ev(click(`[data-chon-cap="${code}"]`));
    await p.waitFor(`document.querySelector('#hh-cap-ct')?.dataset.cap === ${JSON.stringify(code)}`, `chi tiết cấp ${code}`, 12000);
  };
  const dongMucHien = (id) => `[...document.querySelectorAll('#hh-cap-ct [data-dong-id="${id}"]')].some((x) => x.getClientRects().length > 0)`;
  await b.step("4", `1280 + 390 /hoa-hong cấp: cấp đã khoá có «Xoá», cấp mở không; bộ lọc «Trạng thái» — mặc định ẩn mức đã ngừng, «Tất cả» hiện, «⋯» của dòng có «Xoá»; bấm THẬT «Xoá» mức rồi «Xoá» cấp${axeNote()}`, async () => {
    for (const khung of [MOB, RONG]) {
      if (khung === RONG) await doiKhung(p, RONG);
      await chonCap(C3);
      assert.equal(await p.ev(`!!document.querySelector('#hh-cap-ct [data-action="xoa-cap"]')`), false, "cấp đang mở: không «Xoá»");
      assert.equal(await p.ev(`document.querySelector('#hh-loc-tt-cap')?.value`), "ap", "bộ lọc mặc định «Đang và sắp áp dụng»");
      assert.equal(await p.ev(dongMucHien(R1.id)), false, "mặc định: mức đã ngừng không hiện");
      await p.ev(go("#hh-loc-tt-cap", "tat-ca"));
      await p.waitFor(dongMucHien(R1.id), "«Tất cả» hiện mức đã ngừng", 8000);
      assert.equal(await p.ev("document.activeElement?.id"), "hh-loc-tt-cap", "tiêu điểm trở về ô lọc sau khi vẽ lại");
      assert.equal(await p.ev(noOverflowX), true);
      await p.ev(`document.querySelector('#hh-cap-ct-muc').scrollIntoView({ block: 'start' })`);
      await chupKhung(p, `4${khung === MOB ? "a" : "b"}-cap-loc-tat-ca-${khung.width}`);
      await axe(p, `chi tiết cấp, bộ lọc Tất cả ${khung.width}`);
      await p.ev(go("#hh-loc-tt-cap", "ap")); // trả về mặc định cho khổ sau
      await p.waitFor(`!(${dongMucHien(R1.id)})`, "về mặc định", 8000);
    }
    await p.ev(go("#hh-loc-tt-cap", "tat-ca"));
    await p.waitFor(dongMucHien(R1.id), "«Tất cả» hiện mức đã ngừng", 8000);
    assert.ok(await p.ev(`(() => { const d = [...document.querySelectorAll('#hh-cap-ct [data-dong-id="${R1.id}"]')].find((x) => x.getClientRects().length > 0); const n = d?.querySelector('.hh-viec-khac'); if (!n) return false; n.click(); return true; })()`), "mở «⋯» của dòng mức đã ngừng");
    await p.waitFor(coBangMo, "bảng «⋯» dòng mức", 5000);
    assert.equal(await p.ev(coViecTrongBang("Xoá")), true, "dòng mức đã ngừng: «⋯» có «Xoá»");
    await chupKhung(p, "4c-muc-viec-xoa-1280");
    await p.ev(bamViecTrongBang("Xoá"));
    await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, "hộp Xoá mức", 8000);
    assert.match(await p.ev(chu(".sheet-title")), /^Xoá mức hoa hồng «Mọi dịch vụ · .+»\?$/);
    await p.ev(bamTrongHop("Xoá"));
    await p.waitFor(toast("Đã xoá mức hoa hồng."), "báo ngắn đã xoá mức", 12000);
    await p.waitFor(`document.querySelector('#hh-cap-ct')?.dataset.cap === ${JSON.stringify(C3)} && !(${dongMucHien(R1.id)})`, "dòng mức rời bảng (vẫn ở «Tất cả»)", 12000);
    await chonCap(C1);
    assert.equal(await p.ev(`!!document.querySelector('#hh-cap-ct [data-action="xoa-cap"]')`), true, "cấp đã khoá: có «Xoá»");
    await chup(p, "4d-cap-da-khoa-xoa-1280", RONG);
    await axe(p, "chi tiết cấp đã khoá 1280");
    await p.ev(click('#hh-cap-ct [data-action="xoa-cap"]'));
    await kiemHopXoa(p, "Xoá cấp độ đại lý Cấp Thử Xoá Giao Diện?");
    await p.ev(bamTrongHop("Xoá"));
    await p.waitFor(toast("Đã xoá cấp độ đại lý Cấp Thử Xoá Giao Diện."), "báo ngắn đã xoá cấp", 12000);
    await p.waitFor(`!document.querySelector('[data-chon-cap="${C1}"]')`, "cấp rời thẻ", 12000);
    loiConsole(p, "Kế toán xoá cấp, mức");
  });

  // ---- 5) /hoa-hong — «Kiểm tra hoa hồng» ở ngày cũ chạm mức đã xoá (ruling 23) ---------------------------------------------------------------------------------------------
  await b.step("5", `1280 /hoa-hong «Kiểm tra hoa hồng» ngày cũ mà mức thắng đã xoá: ghế văn phòng thấy câu có sẵn «${CAU_DA_XOA}», khung không vỡ${axeNote()}`, async () => {
    await p.waitFor(`!!document.querySelector('.hh-tra-nhanh input[type="search"]')`, "khối Kiểm tra hoa hồng", 12000);
    await p.ev(`document.querySelector('.hh-tra-nhanh input[type="search"]').focus()`);
    await p.waitFor(`[...document.querySelectorAll('.hh-tra-nhanh [data-goi-y="loai"]')].some((x) => x.innerText.includes('Công ty lữ hành'))`, "gợi ý vai trò", 8000);
    await p.ev(`[...document.querySelectorAll('.hh-tra-nhanh [data-goi-y="loai"]')].find((x) => x.innerText.includes('Công ty lữ hành')).click()`);
    await p.ev(`(() => { const s = document.querySelector('.hh-tra-nhanh select[aria-label="Dịch vụ"]'); s.value = 'TD101'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await p.ev(`(() => { const d = document.querySelector('.hh-tra-nhanh input[type="date"]'); d.value = ${JSON.stringify(vnDate(-5))}; d.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await p.ev(`[...document.querySelectorAll('.hh-tra-nhanh button[type="submit"]')].find((x) => x.innerText.trim() === 'Tra').click()`);
    await p.waitFor(`(document.querySelector('.hh-tn-ket-qua')?.innerText ?? '').includes(${JSON.stringify(CAU_DA_XOA)})`, "câu «Dữ liệu này đã bị xoá» trong kết quả", 12000);
    assert.equal(await p.ev(`!!document.querySelector('.hh-tn-ket-qua .field-error')`), true, "câu lỗi có sẵn của khối");
    assert.equal(await p.ev(noOverflowX), true, "khung không vỡ");
    assert.equal(await p.ev(noCode), "");
    await p.ev(`document.querySelector('.hh-tra-nhanh').scrollIntoView({ block: 'start' })`);
    await chupKhung(p, "5-thu-tra-cham-muc-da-xoa-1280");
    await axe(p, "Kiểm tra hoa hồng chạm mức đã xoá 1280");
  });
  p.close();

  // ---- 6) /thung-rac — bảy khối, lọc, 360, «Khôi phục» dịch vụ và mức -------------------------------------------------------------------------------------------------------
  p = await env.as(TQ, "/thung-rac", RONG);
  await b.step("6", `1280 + 390 + 360 /thung-rac Toàn quyền: bốn khối cấu hình có dòng; lọc «Dịch vụ»; không tràn ngang, đo khung gốc đạt ở 360; «Khôi phục» dịch vụ (vẫn ngừng bán, giá Sheet) và mức ⇒ dòng biến mất${axeNote()}`, async () => {
    const coDu = `!!document.querySelector('[data-dich-vu="ZXC1"]') && !!document.querySelector('[data-dich-vu="TTB03"]') && !!document.querySelector('[data-loai-doi-tac="${LV2}"]') && !!document.querySelector('[data-loai-doi-tac="${LV1}"]') && !!document.querySelector('[data-cap-da-xoa="${C2}"]') && !!document.querySelector('[data-cap-da-xoa="${C1}"]') && !!document.querySelector('[data-muc-id="${R2.id}"]') && !!document.querySelector('[data-muc-id="${R1.id}"]')`;
    await den(p, "/thung-rac", coDu, "bốn khối cấu hình có dòng");
    const dv = await p.ev(chu('[data-dich-vu="ZXC1"]'));
    assert.ok(dv.includes("Tour đảo đã xoá thử · ZXC1") && dv.includes(QTX.name) && dv.includes("Dịch vụ thử không dùng"), dv);
    const dvKhong = await p.ev(chu('[data-dich-vu="TTB03"]'));
    assert.ok(dvKhong.includes("Phao chuối · TTB03") && dvKhong.includes("Không nêu lý do"), dvKhong);
    const lv = await p.ev(chu(`[data-loai-doi-tac="${LV2}"]`));
    assert.ok(lv.includes(`Vai Đã Xoá Thử · ${LV2}`) && lv.includes("Không nêu lý do"), lv);
    const ct = await p.ev(chu(`[data-cap-da-xoa="${C2}"]`));
    assert.ok(ct.includes(`Cấp Đã Xoá Thử · ${C2}`) && ct.includes("Cấp thử nghiệm cũ"), ct);
    const mc = await p.ev(chu(`[data-muc-id="${R2.id}"]`));
    assert.ok(mc.includes("Công ty lữ hành · mọi dịch vụ · 5%") && mc.includes("Đã ngừng") && mc.includes("Nhập nhầm mức cũ"), mc);
    assert.deepEqual(await p.ev(`[...document.querySelectorAll('#tr-loc [data-loc]')].map((x) => x.innerText.trim())`), nutLocDaXoa({ don: 0, ho_so: 0, tai_khoan: 0, dich_vu: 2, loai_doi_tac: 2, cap: 2, muc: 2 }).map((n) => n.nhan));
    assert.equal(await p.ev(noCodeTruMaDinhDanh), "");
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "6a-thung-rac-1280", RONG);
    await axe(p, "Dữ liệu đã xoá 1280");
    // Lọc «Dịch vụ»: khối khác ẩn, địa chỉ có ?loai=dich_vu, tải lại vẫn giữ.
    await p.ev(click('#tr-loc [data-loc="dich_vu"]'));
    const chiDv = `!document.querySelector('#tr-dich-vu').hidden && document.querySelector('#tr-don').hidden && document.querySelector('#tr-muc').hidden && document.querySelector('#tr-loai-doi-tac').hidden`;
    await p.waitFor(chiDv, "lọc Dịch vụ ẩn khối khác", 5000);
    assert.equal(await p.ev("location.search"), "?loai=dich_vu");
    await p.send("Page.reload", {});
    await p.waitFor(`${chiDv} && !!document.querySelector('[data-dich-vu="ZXC1"]')`, "tải lại vẫn giữ lọc Dịch vụ", 12000);
    await chup(p, "6b-thung-rac-loc-dich-vu-1280", RONG);
    await p.ev(click('#tr-loc [data-loc="tat-ca"]'));
    await p.waitFor(`!document.querySelector('#tr-muc').hidden && location.search === ''`, "lọc Tất cả", 5000);
    await doiKhung(p, MOB);
    await p.waitFor(coDu, "390 bốn khối", 12000);
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "6c-thung-rac-390", MOB);
    await axe(p, "Dữ liệu đã xoá 390");
    await doiKhung(p, HEP);
    await p.waitFor(coDu, "360 bốn khối", 12000);
    assert.equal(await p.ev(noOverflowX), true, "360: không tràn ngang");
    await sleep(500);
    const o = await p.ev(DO_TRONG_TRANG);
    assert.deepEqual(chamO(o, "danh-sach"), [], `đo khung gốc ở 360 (khuôn Danh sách): ${JSON.stringify(o).slice(0, 600)}`);
    await chup(p, "6d-thung-rac-360", HEP);
    // «Khôi phục» dịch vụ ở 390.
    await doiKhung(p, MOB);
    await p.waitFor(`!!document.querySelector('[data-dich-vu="TTB03"] [data-action="khoi-phuc"]')`, "nút Khôi phục dịch vụ", 12000);
    await p.ev(click('[data-dich-vu="TTB03"] [data-action="khoi-phuc"]'));
    await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, "hộp Khôi phục dịch vụ", 8000);
    assert.equal(await p.ev(chu(".sheet-title")), "Khôi phục dịch vụ Phao chuối?");
    assert.ok((await p.ev(chu(".sheet-body"))).includes(HAU_QUA_KHOI_PHUC_DICH_VU));
    await p.ev(go(".sheet input.o", "Xoá nhầm, lấy lại dịch vụ"));
    await chupKhung(p, "6e-hop-khoi-phuc-dich-vu-390");
    await axe(p, "hộp Khôi phục dịch vụ 390");
    await p.ev(bamTrongHop("Khôi phục"));
    await p.waitFor(`!document.querySelector('[data-dich-vu="TTB03"]')`, "dòng dịch vụ rời mục đã xoá", 12000);
    const admin = await fetchTrang(p, "GET", "/api/catalog/admin");
    assert.equal(admin.json.items.find((x) => x.code === "TTB03")?.hidden, true, "dịch vụ khôi phục trở lại màn Dịch vụ & giá VẪN NGỪNG BÁN");
    // «Khôi phục» mức.
    await p.ev(click(`[data-muc-id="${R2.id}"] [data-action="khoi-phuc"]`));
    await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, "hộp Khôi phục mức", 8000);
    assert.equal(await p.ev(chu(".sheet-title")), "Khôi phục mức hoa hồng «Công ty lữ hành · mọi dịch vụ · 5%»?");
    assert.ok((await p.ev(chu(".sheet-body"))).includes(HAU_QUA_KHOI_PHUC_MUC));
    await p.ev(go(".sheet input.o", "Xoá nhầm, lấy lại mức"));
    await p.ev(bamTrongHop("Khôi phục"));
    await p.waitFor(`!document.querySelector('[data-muc-id="${R2.id}"]')`, "dòng mức rời mục đã xoá", 12000);
    await p.waitFor(`(document.querySelector('#tr-loc [data-loc="muc"]')?.innerText ?? '').trim() === ${JSON.stringify(nutLocDaXoa({ muc: 1 })[7].nhan)}`, "nút lọc Mức hoa hồng đếm 1", 8000);
    await chup(p, "6f-thung-rac-sau-khoi-phuc-390", MOB);
    loiConsole(p, "Toàn quyền Dữ liệu đã xoá");
  });
  p.close();
} catch (e) {
  console.log(`✗ dựng dữ liệu hỏng: ${String(e?.stack ?? e).split("\n").slice(0, 10).join("\n")}`);
  process.exitCode = 1;
} finally {
  b.xong();
  await env.stop();
}
