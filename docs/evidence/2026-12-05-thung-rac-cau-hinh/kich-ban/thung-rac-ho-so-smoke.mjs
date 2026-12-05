// BẢN CHÉP (ADR-0238 Phần 3, Task 5a, 2026-12-05) của docs/evidence/2026-12-05-thung-rac-ho-so/kich-ban/thung-rac-ho-so-smoke.mjs (hồ sơ có ngày, không sửa): trang «Dữ liệu đã xoá» nay có
// bảy khối và tám nút lọc (thêm «Dịch vụ», «Vai người dùng», «Cấp độ đại lý», «Mức hoa hồng» — bản gốc đỏ ở bước 6 đúng dòng so nút lọc, kéo theo bước 7). Chỉ đổi dòng so nút lọc của bước 6;
// mọi bước khác giữ nguyên. Bốn khối cấu hình có kịch bản riêng: thung-rac-cau-hinh-smoke.mjs cùng thư mục.
// ADR-0238 Phần 2 (kế hoạch 2026-12-03, Task 7 Bước 4): nút «Xoá» hồ sơ / tài khoản và trang «Dữ liệu đã xoá» trên Chrome thật, D1 tạm, ảnh 390 + 1280 (+ 360 cho /thung-rac; ảnh chỉ nằm trên
// máy — ADR-0215 Đ3). Dữ liệu đi đường thật (route API); tên, SĐT GIẢ. Khuôn docs/evidence/2026-12-01-thung-rac/kich-ban/thung-rac-smoke.mjs (Phần 1).
//   1) /parties — Quản trị có «Quyền xoá» mở hồ sơ thử: nút «Xoá» đứng ngay sau «Gộp vào hồ sơ khác…» (1280 + 390).
//   2) /parties — hồ sơ gắn tài khoản: không «Xoá», có lối «Mở tài khoản để xoá» (/staff?hoSo=) — bấm thì Quản lý tài khoản mở thẳng màn sửa đúng tài khoản đó (390 + 1280).
//   3) /parties — bấm THẬT «Xoá»: hộp một câu hỏi, lý do không bắt buộc, tiêu điểm ở «Thôi», ô 16px → «Xoá» → báo ngắn, chi tiết đóng; máy chủ trả 410 cho người xoá.
//   4) /parties — Toàn quyền: đối chứng hồ sơ còn sống (ô sửa, «Lưu thông tin», «Xoá» có thật); hồ sơ đã xoá mở thẳng bằng ?id= có dải «Hồ sơ này đã bị xoá.» + «Khôi phục», mọi ô bị khoá,
//      không «Lưu thông tin», «Thêm liên hệ», «Xoá», «Gộp vào hồ sơ khác…» (390 + 1280).
//   5) /staff — Toàn quyền: «Xoá» ở hàng bảng (1280) và thẻ (390), không ở hàng của chính mình; khối «Người giữ Quyền xoá» có người giữ; bấm THẬT «Xoá» một người giữ ⇒ người đó rời danh
//      sách và rời khối «Người giữ Quyền xoá».
//   6) /thung-rac — Toàn quyền: ba khối «Đơn hàng», «Hồ sơ», «Tài khoản» có dòng; thanh bên «Dữ liệu đã xoá»; lọc theo loại (ẩn khối khác, giữ lọc khi tải lại); 1280 + 390 + 360 (không tràn
//      ngang; tám điều đo khung gốc của scripts/giao-dien/cham-khung-goc.mjs ở 360 trên trang CÓ dữ liệu); bấm THẬT «Khôi phục» hồ sơ ⇒ dòng biến mất.
//   7) /parties — Quản trị (người xoá) mở lại hồ sơ đã khôi phục: không dải, có lại «Xoá».
// Trình duyệt dùng chung kho cookie: mỗi bước mở trang bằng tài khoản của bước đó (env.as đặt cookie riêng trước khi mở); mọi lời gọi API bằng `call` làm TRƯỚC khi mở trang (đăng nhập lại đá
// phiên cũ); khi trang đang mở thì gọi API bằng phiên của trang (`fetchTrang`).
// Chạy từ GỐC repo, sau `npm run build:web`:
//   AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục ảnh, ngoài kho> node docs/evidence/2026-12-05-thung-rac-ho-so/kich-ban/thung-rac-ho-so-smoke.mjs
import "./dat-out.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ACCOUNTS, CHU, MOB, OUT, assert, axeNote, boDem, click, dungMoiTruong, fetchTrang, noCode, noOverflowX, sleep, vnDate } from "../../2026-09-29-adr-0049/kich-ban/dp-lib.mjs";
import { DO_TRONG_TRANG, chamO } from "../../../../scripts/giao-dien/cham-khung-goc.mjs";
import { HAU_QUA_KHOI_PHUC_HO_SO, nutLocDaXoa } from "../../../../src/shared/du-lieu-da-xoa-hien-thi.ts";
import { CAU_HOI_XOA } from "../../../../src/shared/thung-rac.ts";

// axe bỏ qua thanh trên `#topbar` (nút ảnh đại diện — đỏ ở MỌI trang có thanh trên, đã ghi ở đợt D1; khuôn Phần 1).
const _AXE = process.env.AXE_JS ? readFileSync(process.env.AXE_JS, "utf8") : null;
const axe = async (p, label) => {
  if (!_AXE) return;
  if (!(await p.ev("typeof axe !== 'undefined'"))) await p.ev(`${_AXE}\n;true`);
  const v = await p.ev(`axe.run({ exclude: [['#topbar']] }).then((r) => r.violations.map((x) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, help: x.help, target: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) })))`);
  assert.deepEqual(v.filter((x) => x.impact === "critical" || x.impact === "serious"), [], `axe (${label})`);
};

const RONG = { width: 1280, height: 860, mobile: false };
const HEP = { width: 360, height: 844, mobile: true };
const QTX = { name: "Quản Trị Xoá Hồ Sơ", phone: "0900000791", pin: "246791", permissions: ["ADMIN", "DATA_TRASH"] };
const TKX = { name: "Bán Hàng Sẽ Xoá", phone: "0900000792", pin: "246792", permissions: ["SALES", "SALES_MANAGER", "DATA_TRASH"] };
const TEN_HS = "Khách Thử Xoá Hồ Sơ";
const TEN_SONG = "Đại Lý Còn Dùng Thử";
const LY_DO_HS = "Nhập trùng hồ sơ thử";
const { env, call } = await dungMoiTruong([CHU, QTX, TKX]);
const b = boDem("THUNG RAC HO SO (Xoá hồ sơ / tài khoản, Dữ liệu đã xoá)");
mkdirSync(join(OUT, "anh"), { recursive: true });
const dung = (r, ma, viec) => assert.equal(r.status, ma, `${viec}: ${r.status} ${r.text}`);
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
const hien = (sel) => `((el) => !!el && el.getClientRects().length > 0)(document.querySelector(${JSON.stringify(sel)}))`;
/** Có nút / lối (nút hoặc a.nut) ĐANG HIỂN THỊ đúng chữ `nhan` trong `pham`. */
const coNut = (nhan, pham = "main") => `[...document.querySelectorAll('${pham} button, ${pham} a.nut')].some((x) => x.getClientRects().length > 0 && x.innerText.trim() === ${JSON.stringify(nhan)})`;
const go = (sel, giaTri) => `(() => { const el = document.querySelector(${JSON.stringify(sel)}); el.value = ${JSON.stringify(giaTri)}; el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`;
const bamTrongHop = (nhan) => `[...document.querySelectorAll('.sheet-foot button')].find((x) => x.innerText.trim() === ${JSON.stringify(nhan)}).click()`;
const loiConsole = (p, ten) => assert.deepEqual(p.consoleErrors.filter((e) => !/40[349]|410|Gone|Not Found/.test(e)), [], `${ten}: lỗi console ${JSON.stringify(p.consoleErrors)}`);
/** Ô sửa ĐANG BẬT, đang hiển thị trong vùng chi tiết hồ sơ (không tính ô tìm của danh sách). */
const oSuaDangBat = `[...document.querySelectorAll('#detail input, #detail select, #detail textarea')].filter((x) => x.getClientRects().length > 0 && !x.disabled).length`;
/** Nút «Xoá» ĐANG HIỂN THỊ của dòng tài khoản có tên `ten` trong vùng `pham` (#list = bảng, #list-cards = thẻ). */
const nutXoaCua = (pham, ten) => `(() => { const d = [...document.querySelectorAll(${JSON.stringify(pham === "#list" ? "#list tr" : "#list-cards .dong")})].find((x) => x.innerText.includes(${JSON.stringify(ten)})); const n = d?.querySelector('[data-action="xoa-tai-khoan"]'); return !!n && n.getClientRects().length > 0; })()`;

try {
  // ---- Dữ liệu (đường thật, TRƯỚC khi mở trang nào) -----------------------------------------------------------------------------------------------------------------------
  const rHs = await call(ACCOUNTS.salesA, "POST", "/api/parties", { kind: "PERSON", fullName: TEN_HS, contacts: [{ kind: "PHONE", value: "0903791001" }] });
  dung(rHs, 201, "Bán hàng tạo hồ sơ thử");
  const HS = rHs.json.party;
  const rSong = await call(ACCOUNTS.salesA, "POST", "/api/parties", { kind: "ORGANIZATION", displayName: TEN_SONG });
  dung(rSong, 201, "Bán hàng tạo hồ sơ đối chứng");
  const SONG = rSong.json.party;
  // Một đơn ở mục đã xoá cho khối «Đơn hàng» (khuôn Phần 1: Quản trị có Quyền xoá lập nháp rồi tự xoá).
  const rDon = await call(QTX, "POST", "/api/orders", {
    customerName: "Khách Thử Đơn Đã Xoá", customerPhone: "0903 791 002", customerEmail: "", customerNote: "", discount: 0, depositAmount: 0, depositMethod: null, paymentNote: "",
    services: [{ kind: "catalog", catalogCode: "TTB06", pickupChoice: "DON", pax: { adult: 2, child: 0, senior: 0, infant: 0 }, catalogPriceSeen: { adult: 800000 }, departDate: vnDate(5),
      legs: [{ direction: "OUT", pickupDate: vnDate(5), pickupTime: "08:00", pickupLocationId: null, pickupPlace: "Khách sạn Thử Xoá Hồ Sơ", dropoffLocationId: LOC, dropoffPlace: "" }] }],
    passengers: [],
  });
  dung(rDon, 201, "Quản trị lập nháp");
  const don = { id: rDon.json.order.id, ma: rDon.json.order.orderCode };
  dung(await call(QTX, "POST", `/api/orders/${don.id}/xoa`, {}), 200, "Quản trị xoá nháp của mình");
  const ds = await call(CHU, "GET", "/api/staff");
  dung(ds, 200, "Toàn quyền đọc Quản lý tài khoản");
  const tim = (phone) => ds.json.staff.find((s) => s.phone === phone);
  const [tkQ, tkX, tkS] = [tim(QTX.phone), tim(TKX.phone), tim(ACCOUNTS.salesA.phone)];
  assert.ok(tkQ && tkX && tkS && tkS.partyId && tkX.partyId, "đọc được ba tài khoản thử");
  assert.ok(tkQ.quyenXoaNguon !== null && tkX.quyenXoaNguon !== null, `hai người giữ «Quyền xoá» có nguồn (khối «Người giữ Quyền xoá» liệt kê): ${tkQ.quyenXoaNguon}, ${tkX.quyenXoaNguon}`);

  // ---- 1) /parties: «Xoá» cạnh «Gộp vào hồ sơ khác…» --------------------------------------------------------------------------------------------------------------------
  let p = await env.as(QTX, `/parties?id=${HS.id}`, RONG);
  await b.step("1", `1280 + 390 Quản trị có Quyền xoá: hồ sơ thử có «Xoá» đứng ngay sau «Gộp vào hồ sơ khác…»${axeNote()}`, async () => {
    for (const khung of [RONG, MOB]) {
      if (khung === MOB) await doiKhung(p, MOB);
      await p.waitFor(`!!document.querySelector('[data-action="xoa-ho-so"]')`, `nút Xoá hồ sơ ${khung.width}`, 12000);
      assert.equal(await p.ev(chu('[data-action="xoa-ho-so"]')), "Xoá");
      assert.equal(await p.ev(hien('[data-action="xoa-ho-so"]')), true);
      assert.equal(await p.ev(`document.querySelector('[data-action="xoa-ho-so"]').previousElementSibling?.innerText.trim()`), "Gộp vào hồ sơ khác…", "«Xoá» đứng ngay sau «Gộp vào hồ sơ khác…»");
      assert.equal(await p.ev(`document.querySelector('[data-action="xoa-ho-so"]').dataset.cap`), "nguy-hiem");
      assert.equal(await p.ev(noOverflowX), true);
      assert.equal(await p.ev(noCode), "");
      await chup(p, `1${khung === RONG ? "a" : "b"}-parties-ho-so-${khung.width}`, khung);
      await axe(p, `hồ sơ có nút Xoá ${khung.width}`);
    }
  });

  // ---- 2) /parties: hồ sơ gắn tài khoản ⇒ «Mở tài khoản để xoá» -----------------------------------------------------------------------------------------------------------
  await b.step("2", `390 + 1280 hồ sơ gắn tài khoản: không «Xoá», có «Mở tài khoản để xoá» (/staff?hoSo=) → màn sửa đúng tài khoản${axeNote()}`, async () => {
    for (const khung of [MOB, RONG]) {
      if (khung === RONG) await doiKhung(p, RONG);
      else await den(p, `/parties?id=${tkS.partyId}`, `!!document.querySelector('[data-action="xoa-qua-tai-khoan"]')`, "lối sang tài khoản");
      await p.waitFor(`!!document.querySelector('[data-action="xoa-qua-tai-khoan"]')`, `lối sang tài khoản ${khung.width}`, 12000);
      assert.equal(await p.ev(chu('[data-action="xoa-qua-tai-khoan"]')), "Mở tài khoản để xoá");
      assert.equal(await p.ev(`document.querySelector('[data-action="xoa-qua-tai-khoan"]').getAttribute('href')`), `/staff?hoSo=${encodeURIComponent(tkS.partyId)}`);
      assert.equal(await p.ev(`!!document.querySelector('[data-action="xoa-ho-so"]')`), false, "không nút Xoá trên hồ sơ gắn tài khoản");
      assert.equal(await p.ev(noOverflowX), true);
      await chup(p, `2${khung === MOB ? "a" : "b"}-parties-gan-tai-khoan-${khung.width}`, khung);
      await axe(p, `hồ sơ gắn tài khoản ${khung.width}`);
    }
    await doiKhung(p, MOB);
    await p.waitFor(`!!document.querySelector('[data-action="xoa-qua-tai-khoan"]')`, "lối sang tài khoản 390", 12000);
    await p.ev(click('[data-action="xoa-qua-tai-khoan"]'));
    await p.waitFor(`location.pathname === '/staff' && (document.querySelector('.sheet-title')?.innerText ?? '') === ${JSON.stringify(`Sửa: ${ACCOUNTS.salesA.name}`)}`, "Quản lý tài khoản mở màn sửa đúng tài khoản", 12000);
    assert.equal(await p.ev("location.search"), "", "bỏ ?hoSo= khỏi địa chỉ ngay");
    await chup(p, "2c-staff-sua-tu-ho-so-390", MOB);
  });

  // ---- 3) /parties: bấm THẬT «Xoá» -------------------------------------------------------------------------------------------------------------------------------------
  await b.step("3", `390 «Xoá» hồ sơ: hộp một câu hỏi, lý do không bắt buộc, tiêu điểm «Thôi», ô 16px → «Xoá» → báo ngắn, chi tiết đóng, máy chủ trả 410${axeNote()}`, async () => {
    await den(p, `/parties?id=${HS.id}`, `!!document.querySelector('[data-action="xoa-ho-so"]')`, "nút Xoá");
    await p.ev(click('[data-action="xoa-ho-so"]'));
    await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, "hộp Xoá có ô lý do", 8000);
    assert.equal(await p.ev(chu(".sheet-title")), `Xoá hồ sơ ${TEN_HS}?`);
    const than = await p.ev(chu(".sheet-body"));
    assert.ok(than.includes(CAU_HOI_XOA) && than.includes("Lý do xoá (không bắt buộc, không ghi số điện thoại)"), than);
    assert.equal(await p.ev("document.activeElement?.innerText.trim()"), "Thôi");
    assert.equal(await p.ev(`getComputedStyle(document.querySelector('.sheet input.o')).fontSize`), "16px", "ô gõ 16px (iPhone không phóng to)");
    await chup(p, "3a-hop-xoa-ho-so-390", MOB);
    await axe(p, "hộp Xoá hồ sơ 390");
    await p.ev(go(".sheet input.o", LY_DO_HS));
    await p.ev(bamTrongHop("Xoá"));
    await p.waitFor(`[...document.querySelectorAll('.toast')].some((t) => t.innerText.includes(${JSON.stringify(`Đã xoá hồ sơ ${TEN_HS}.`)}))`, "báo ngắn đã xoá", 12000);
    await p.waitFor(`document.querySelector('#detail').hidden`, "chi tiết hồ sơ đóng", 8000);
    const r = await fetchTrang(p, "GET", `/api/parties/${HS.id}`);
    assert.equal(r.status, 410, `người xoá mở lại: ${r.text}`);
    await chup(p, "3b-parties-sau-xoa-390", MOB);
    loiConsole(p, "Quản trị xoá hồ sơ");
  });
  p.close();

  // ---- 4) /parties — Toàn quyền: đối chứng còn sống, rồi hồ sơ đã xoá mở thẳng ------------------------------------------------------------------------------------------------
  p = await env.as(CHU, `/parties?id=${SONG.id}`, MOB);
  await b.step("4", `390 + 1280 Toàn quyền: hồ sơ còn sống có ô sửa + «Lưu thông tin» + «Xoá»; hồ sơ đã xoá có dải «Hồ sơ này đã bị xoá.» + «Khôi phục», ô khoá, không nút sửa / Xoá / Gộp${axeNote()}`, async () => {
    await p.waitFor(`!!document.querySelector('[data-action="xoa-ho-so"]')`, "đối chứng: nút Xoá trên hồ sơ còn sống", 12000);
    assert.ok((await p.ev(oSuaDangBat)) > 0, "đối chứng: hồ sơ còn sống có ô sửa đang bật");
    assert.equal(await p.ev(coNut("Lưu thông tin")), true, "đối chứng: có «Lưu thông tin»");
    assert.equal(await p.ev(`!!document.querySelector('[data-khoi="thung-rac"]')`), false, "đối chứng: không dải đã xoá");
    await chup(p, "4a-parties-con-dung-toan-quyen-390", MOB);
    await den(p, `/parties?id=${HS.id}`, `!!document.querySelector('#detail [data-khoi="thung-rac"]')`, "dải hồ sơ đã xoá");
    for (const khung of [MOB, RONG]) {
      if (khung === RONG) {
        await doiKhung(p, RONG);
        await p.waitFor(`!!document.querySelector('#detail [data-khoi="thung-rac"]')`, "dải hồ sơ đã xoá 1280", 12000);
      }
      assert.equal(await p.ev(chu('[data-khoi="thung-rac"] .dai-cau')), "Hồ sơ này đã bị xoá.");
      assert.equal(await p.ev(coNut("Khôi phục", '[data-khoi="thung-rac"]')), true, "dải có «Khôi phục»");
      assert.equal(await p.ev(oSuaDangBat), 0, "mọi ô sửa bị khoá");
      for (const nhan of ["Lưu thông tin", "Thêm liên hệ", "Xoá", "Gộp vào hồ sơ khác…"]) assert.equal(await p.ev(coNut(nhan)), false, `không mời «${nhan}»`);
      assert.equal(await p.ev(`!!document.querySelector('[data-action="xoa-ho-so"], [data-action="xoa-qua-tai-khoan"]')`), false);
      assert.equal(await p.ev(noOverflowX), true);
      assert.equal(await p.ev(noCode), "");
      await chup(p, `4${khung === MOB ? "b" : "c"}-parties-da-xoa-${khung.width}`, khung);
      await axe(p, `hồ sơ đã xoá ${khung.width}`);
    }
    loiConsole(p, "Toàn quyền mở hồ sơ đã xoá");
  });

  // ---- 5) /staff — Toàn quyền: «Xoá» ở hàng bảng và thẻ; khối «Người giữ Quyền xoá»; bấm THẬT «Xoá» một người giữ ---------------------------------------------------------------
  await b.step("5", `1280 + 390 /staff Toàn quyền: «Xoá» ở hàng bảng (1280) và thẻ (390), không ở hàng của mình; xoá thật một người giữ Quyền xoá ⇒ rời danh sách và khối «Người giữ Quyền xoá»${axeNote()}`, async () => {
    await doiKhung(p, RONG);
    await den(p, "/staff", `!!document.querySelector('#quyen-xoa [data-staff-id="${tkX.id}"]')`, "khối Người giữ Quyền xoá có người giữ");
    assert.ok(await p.ev(`!!document.querySelector('#quyen-xoa [data-staff-id="${tkQ.id}"]')`), "khối có Quản trị giữ Quyền xoá");
    assert.equal(await p.ev(nutXoaCua("#list", TKX.name)), true, "1280: hàng bảng có «Xoá»");
    assert.equal(await p.ev(nutXoaCua("#list", CHU.name)), false, "không «Xoá» ở hàng của chính mình");
    assert.equal(await p.ev(`(document.querySelector('#list [data-action="xoa-tai-khoan"]')?.dataset.cap)`), "nguy-hiem");
    await p.ev(`document.querySelector('#quyen-xoa').open = true`);
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "5a-staff-1280", RONG);
    await axe(p, "Quản lý tài khoản 1280");
    await doiKhung(p, MOB);
    await p.waitFor(nutXoaCua("#list-cards", TKX.name), "390: thẻ có «Xoá»", 12000);
    assert.equal(await p.ev(nutXoaCua("#list-cards", CHU.name)), false, "390: không «Xoá» ở thẻ của chính mình");
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "5b-staff-390", MOB);
    await axe(p, "Quản lý tài khoản 390");
    await p.ev(`[...document.querySelectorAll('#list-cards .dong')].find((x) => x.innerText.includes(${JSON.stringify(TKX.name)})).querySelector('[data-action="xoa-tai-khoan"]').click()`);
    await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, "hộp Xoá tài khoản", 8000);
    assert.equal(await p.ev(chu(".sheet-title")), `Xoá tài khoản ${TKX.name}?`);
    assert.ok((await p.ev(chu(".sheet-body"))).includes(CAU_HOI_XOA));
    assert.equal(await p.ev("document.activeElement?.innerText.trim()"), "Thôi");
    await chup(p, "5c-hop-xoa-tai-khoan-390", MOB);
    await axe(p, "hộp Xoá tài khoản 390");
    await p.ev(bamTrongHop("Xoá")); // để trống lý do
    await p.waitFor(`[...document.querySelectorAll('.toast')].some((t) => t.innerText.includes(${JSON.stringify(`Đã xoá tài khoản ${TKX.name}.`)}))`, "báo ngắn đã xoá tài khoản", 12000);
    await p.waitFor(`![...document.querySelectorAll('#list-cards .dong')].some((x) => x.innerText.includes(${JSON.stringify(TKX.name)}))`, "tài khoản rời danh sách", 12000);
    assert.equal(await p.ev(`!!document.querySelector('#quyen-xoa [data-staff-id="${tkX.id}"]')`), false, "người đã xoá rời khối «Người giữ Quyền xoá»");
    assert.ok(await p.ev(`!!document.querySelector('#quyen-xoa [data-staff-id="${tkQ.id}"]')`), "người giữ còn sống vẫn ở khối");
    await p.ev(`document.querySelector('#quyen-xoa').open = true`);
    await chup(p, "5d-staff-sau-xoa-390", MOB);
    await doiKhung(p, RONG);
    await p.waitFor(`!!document.querySelector('#quyen-xoa [data-staff-id="${tkQ.id}"]')`, "1280 sau xoá", 12000);
    assert.equal(await p.ev(`[...document.querySelectorAll('#list tr')].some((x) => x.innerText.includes(${JSON.stringify(TKX.name)}))`), false);
    assert.equal(await p.ev(`!!document.querySelector('#quyen-xoa [data-staff-id="${tkX.id}"]')`), false);
    await p.ev(`document.querySelector('#quyen-xoa').open = true`);
    await chup(p, "5e-staff-sau-xoa-1280", RONG);
    loiConsole(p, "Toàn quyền Quản lý tài khoản");
  });

  // ---- 6) /thung-rac — ba khối, lọc theo loại, 360, «Khôi phục» hồ sơ ----------------------------------------------------------------------------------------------------
  await b.step("6", `1280 + 390 + 360 /thung-rac Toàn quyền: ba khối có dòng; thanh bên «Dữ liệu đã xoá»; lọc theo loại (giữ khi tải lại); không tràn ngang, đo khung gốc đạt ở 360; «Khôi phục» hồ sơ ⇒ dòng biến mất${axeNote()}`, async () => {
    const coDu = `!!document.querySelector('[data-order-id="${don.id}"]') && !!document.querySelector('[data-party-id="${HS.id}"]') && !!document.querySelector('[data-staff-id="${tkX.id}"]')`;
    await den(p, "/thung-rac", coDu, "ba khối có dòng");
    const dHs = await p.ev(chu(`[data-party-id="${HS.id}"]`));
    assert.ok(dHs.includes(TEN_HS) && dHs.includes("Cá nhân") && dHs.includes(QTX.name) && dHs.includes(LY_DO_HS), dHs);
    assert.equal(await p.ev(`document.querySelector('[data-party-id="${HS.id}"] a').getAttribute('href')`), `/parties?id=${HS.id}`);
    const dTk = await p.ev(chu(`[data-staff-id="${tkX.id}"]`));
    assert.ok(dTk.includes(TKX.name) && dTk.includes(CHU.name) && dTk.includes("Không nêu lý do") && !dTk.includes(TKX.phone), dTk);
    assert.equal(await p.ev(`document.querySelector('[data-staff-id="${tkX.id}"] a').getAttribute('href')`), `/parties?id=${tkX.partyId}`, "tên tài khoản dẫn sang hồ sơ của nó");
    assert.deepEqual(await p.ev(`[...document.querySelectorAll('#tr-loc [data-loc]')].map((x) => x.innerText.trim())`), nutLocDaXoa({ don: 1, ho_so: 1, tai_khoan: 1, dich_vu: 0, loai_doi_tac: 0, cap: 0, muc: 0 }).map((n) => n.nhan));
    assert.ok(await p.ev(`[...document.querySelectorAll('#sidebar a')].some((a) => a.innerText.trim() === 'Dữ liệu đã xoá' && a.getAttribute('href') === '/thung-rac')`), "mục thanh bên «Dữ liệu đã xoá»");
    assert.equal(await p.ev(noCode), "");
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "6a-thung-rac-1280", RONG);
    await axe(p, "Dữ liệu đã xoá 1280");
    // Lọc «Hồ sơ»: hai khối kia ẩn, địa chỉ có ?loai=ho_so, tải lại vẫn giữ lọc.
    await p.ev(click('#tr-loc [data-loc="ho_so"]'));
    const chiHoSo = `!document.querySelector('#tr-ho-so').hidden && document.querySelector('#tr-don').hidden && document.querySelector('#tr-tai-khoan').hidden`;
    await p.waitFor(chiHoSo, "lọc Hồ sơ ẩn hai khối kia", 5000);
    assert.equal(await p.ev("location.search"), "?loai=ho_so");
    assert.equal(await p.ev(`document.querySelector('#tr-loc [data-loc="ho_so"]').getAttribute('aria-pressed')`), "true");
    await p.send("Page.reload", {});
    await p.waitFor(`${chiHoSo} && !!document.querySelector('[data-party-id="${HS.id}"]')`, "tải lại vẫn giữ lọc Hồ sơ", 12000);
    await chup(p, "6b-thung-rac-loc-ho-so-1280", RONG);
    await p.ev(click('#tr-loc [data-loc="tat-ca"]'));
    await p.waitFor(`!document.querySelector('#tr-don').hidden && !document.querySelector('#tr-tai-khoan').hidden && location.search === ''`, "lọc Tất cả", 5000);
    await doiKhung(p, MOB);
    await p.waitFor(coDu, "390 ba khối", 12000);
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "6c-thung-rac-390", MOB);
    await axe(p, "Dữ liệu đã xoá 390");
    await doiKhung(p, HEP);
    await p.waitFor(coDu, "360 ba khối", 12000);
    assert.equal(await p.ev(noOverflowX), true, "360: không tràn ngang");
    await sleep(500);
    const o = await p.ev(DO_TRONG_TRANG);
    assert.deepEqual(chamO(o, "danh-sach"), [], `đo khung gốc ở 360 (khuôn Danh sách): ${JSON.stringify(o).slice(0, 600)}`);
    await chup(p, "6d-thung-rac-360", HEP);
    // «Khôi phục» hồ sơ ở 390.
    await doiKhung(p, MOB);
    await p.waitFor(`!!document.querySelector('[data-party-id="${HS.id}"] [data-action="khoi-phuc"]')`, "nút Khôi phục hồ sơ", 12000);
    await p.ev(click(`[data-party-id="${HS.id}"] [data-action="khoi-phuc"]`));
    await p.waitFor(`!!document.querySelector('.sheet[role="alertdialog"] input.o')`, "hộp Khôi phục", 8000);
    assert.equal(await p.ev(chu(".sheet-title")), `Khôi phục hồ sơ ${TEN_HS}?`);
    assert.ok((await p.ev(chu(".sheet-body"))).includes(HAU_QUA_KHOI_PHUC_HO_SO));
    await p.ev(go(".sheet input.o", "Xoá nhầm, lấy lại hồ sơ"));
    await chup(p, "6e-hop-khoi-phuc-ho-so-390", MOB);
    await axe(p, "hộp Khôi phục hồ sơ 390");
    await p.ev(bamTrongHop("Khôi phục"));
    await p.waitFor(`!document.querySelector('[data-party-id="${HS.id}"]')`, "dòng hồ sơ rời mục đã xoá", 12000);
    await p.waitFor(`(document.querySelector('#tr-loc [data-loc="ho_so"]')?.innerText ?? '').trim() === ${JSON.stringify(nutLocDaXoa({ ho_so: 0 })[2].nhan)}`, "nút lọc Hồ sơ đếm 0", 8000);
    assert.equal((await fetchTrang(p, "GET", `/api/parties/${HS.id}`)).json?.daXoa, undefined, "hồ sơ đã khôi phục không còn daXoa");
    await chup(p, "6f-thung-rac-sau-khoi-phuc-390", MOB);
    loiConsole(p, "Toàn quyền Dữ liệu đã xoá");
  });
  p.close();

  // ---- 7) Người xoá thấy lại hồ sơ (trang của Quản trị mở SAU CÙNG cho tài khoản đó) -------------------------------------------------------------------------------------------
  p = await env.as(QTX, `/parties?id=${HS.id}`, MOB);
  await b.step("7", "390 Quản trị (người xoá) mở lại hồ sơ đã khôi phục: không dải đã xoá, có lại «Xoá»", async () => {
    await p.waitFor(`!!document.querySelector('[data-action="xoa-ho-so"]')`, "nút Xoá trên hồ sơ đã khôi phục", 12000);
    assert.equal(await p.ev(`!!document.querySelector('[data-khoi="thung-rac"]')`), false);
    assert.ok((await p.ev(oSuaDangBat)) > 0, "ô sửa bật lại");
    await chup(p, "7-parties-sau-khoi-phuc-390", MOB);
    loiConsole(p, "Quản trị sau khôi phục");
  });
  p.close();
} catch (e) {
  console.log(`✗ dựng dữ liệu hỏng: ${String(e?.stack ?? e).split("\n").slice(0, 10).join("\n")}`);
  process.exitCode = 1;
} finally {
  b.xong();
  await env.stop();
}
