// ADR-0238 Phần 3 (Task 5a; ruling 20, 21, 24): phiếu đăng ký đối tác mang VAI TRÒ đã xoá — trang công khai /dang-ky của người đăng ký và hàng chờ văn phòng /phieu-dang-ky — trên Chrome
// thật, D1 tạm, ảnh 390 + 1280 (ảnh chỉ nằm trên máy — ADR-0215 Đ3). Phiếu gieo bằng SQL đúng bộ cột câu chèn thật (khuôn src/thung-rac-cau-hinh-ghi.test.ts); vai trò tạo, tắt, xoá bằng
// route thật. Phiên người đăng ký: cookie `td_dang_ky` ký bằng SESSION_SECRET của máy chủ tạm (truyền bằng --var — khuôn dang-ky-smoke.mjs của đợt E; không có đường lộ mã nào).
//   1) /dang-ky — phiếu ĐANG ĐIỀN có vai trò đã xoá: ô vai trống, KHÔNG khoá, có vai đang mở để chọn lại; khối tóm tắt không có dòng vai; chọn lại một vai ⇒ máy chủ lưu (390 + 1280).
//   2) /dang-ky — phiếu CẦN BỔ SUNG có vai trò đã xoá: ô vai trống VÀ khoá (vai khoá sau lần gửi đầu); bấm «Gửi lại» ⇒ câu «chọn vai» — ngõ cụt có từ trước (lo ngại ghi ở báo cáo) (390).
//   3) /dang-ky — phiếu đã quyết (Từ chối) có vai trò đã xoá: khối tóm tắt chỉ xem, không dòng vai, không lỗi (390).
//   4) /dang-ky — phiếu CẦN BỔ SUNG có vai TỔ CHỨC đã xoá (chính sách riêng tư mở phần tổ chức): công tắc và phần tổ chức không vẽ, vai cá nhân còn, không lỗi (390).
//   5) /phieu-dang-ky — hàng chờ của người xác minh (ruling 24): phiếu CÁ NHÂN cần bổ sung có vai đã xoá ghi «—»; phiếu chỉ làm cho tổ chức ghi «Chỉ làm cho tổ chức»; phiếu còn vai ghi tên vai
//      (1280 + 390).
// Chạy từ GỐC repo, sau `npm run build:web`:
//   AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục ảnh, ngoài kho> node docs/evidence/2026-12-05-thung-rac-cau-hinh/kich-ban/dang-ky-vai-da-xoa-smoke.mjs
import "./dat-out.mjs";
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ACCOUNTS, OUT, assert, axeNote, boDem, noOverflowX, sleep } from "../../2026-09-29-adr-0049/kich-ban/dp-lib.mjs";
import { insertStaffSqlThu, startEnv } from "../../2026-09-20-a2/kich-ban/a2-cdp.mjs";
import { DK_COOKIE, taoPhienDangKy } from "../../../../src/modules/dang-ky/phien.ts";
import { CHU_HANG_CHO_DK } from "../../../../src/shared/dang-ky-giao-dien.ts";

const _AXE = process.env.AXE_JS ? readFileSync(process.env.AXE_JS, "utf8") : null;
const axe = async (p, label) => {
  if (!_AXE) return;
  if (!(await p.ev("typeof axe !== 'undefined'"))) await p.ev(`${_AXE}\n;true`);
  const v = await p.ev(`axe.run({ exclude: [['#topbar']] }).then((r) => r.violations.map((x) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, help: x.help, target: x.nodes.slice(0, 3).map((n) => n.target.join(' ')) })))`);
  assert.deepEqual(v.filter((x) => x.impact === "critical" || x.impact === "serious"), [], `axe (${label})`);
};

const RONG = { width: 1280, height: 860, mobile: false };
const MOB = { width: 390, height: 844, mobile: true };
const SECRET = randomBytes(48).toString("base64url");
const TQ = { name: "Toàn Quyền Phiếu Vai Xoá", phone: "0900000841", pin: "246841", permissions: ["SUPER_ADMIN"] };
const XM = { name: "Người Xác Minh Phiếu", phone: "0900000842", pin: "246842", permissions: ["SALES_MANAGER", "SALES"] };
const KT = ACCOUNTS.accounting;
const env = await startEnv({ vars: { SESSION_SECRET: SECRET } });
for (const a of [TQ, XM]) for (const stmt of (await insertStaffSqlThu(a)).split("\n")) if (stmt.trim()) env.sql(stmt);
const cookies = new Map();
const call = async (account, method, path, body) => {
  if (!cookies.has(account.phone)) cookies.set(account.phone, await env.login(account));
  const c = cookies.get(account.phone);
  // Sau vài lệnh `wrangler d1 execute` kết nối giữ-sống của fetch tới máy chủ đã chết (ECONNRESET / UND_ERR_SOCKET): máy chủ không nhận yêu cầu nên gửi lại an toàn (khuôn `login` của a2-cdp.mjs).
  let r;
  for (let i = 0; ; i++) {
    try {
      r = await fetch(env.base + path, { method, headers: { "content-type": "application/json", origin: env.base, cookie: `${c.name}=${c.value}` }, body: body === undefined ? undefined : JSON.stringify(body) });
      break;
    } catch (e) {
      if (i >= 2 || (e?.cause?.code !== "ECONNRESET" && e?.cause?.code !== "UND_ERR_SOCKET")) throw e;
      await sleep(200);
    }
  }
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* không phải JSON */ }
  return { status: r.status, json, text };
};
const b = boDem("DANG KY VAI DA XOA (phiếu mang vai trò đã xoá: trang đăng ký, hàng chờ văn phòng)");
mkdirSync(join(OUT, "anh"), { recursive: true });
const dung = (r, ma, viec) => {
  assert.equal(r.status, ma, `${viec}: ${r.status} ${r.text}`);
  return r.json;
};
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
const chu = (sel) => `((el) => el ? el.innerText.replace(/\\s+/g, ' ').trim() : null)(document.querySelector(${JSON.stringify(sel)}))`;
const loiConsole = (p, ten) => assert.deepEqual(p.consoleErrors.filter((e) => !/40[134]|Unauthorized|Not Found/.test(e)), [], `${ten}: lỗi console ${JSON.stringify(p.consoleErrors)}`);

const AT = new Date(Date.now() - 3_600_000).toISOString();
/** Phiếu + danh tính + (tuỳ chọn) bản khai 1 đã gửi và trạng thái đích, đúng bộ cột câu chèn thật. `vaiTc` đặt TRƯỚC lần gửi đầu (trigger khoá sau đó). */
function gieoPhieu(id, o) {
  const ident = `ident-${id.toLowerCase()}`;
  env.sql(`INSERT INTO dk_registration (id, kind, status, role_code, created_at, updated_at) VALUES ('${id}', 'PERSON', 'DANG_DIEN', '${o.vai}', '${AT}', '${AT}')`);
  env.sql(`INSERT INTO dk_identity (id, registration_id, provider, subject, contact_email, created_at, updated_at) VALUES ('${ident}', '${id}', 'EMAIL', '${ident}@example.invalid', '${ident}@example.invalid', '${AT}', '${AT}')`);
  if (o.vaiTc) env.sql(`UPDATE dk_registration SET org_role_code = '${o.vaiTc}' WHERE id = '${id}'`);
  if (o.trangThai !== "DANG_DIEN") {
    env.sql(`INSERT INTO dk_submission (id, registration_id, version, family_name, given_name, birth_date, address_value, phone_value, phone_key, document_type_code, document_number, number_key, issued_date, issued_place, expiry_date, policy_id, consented_at, created_at, updated_at) VALUES ('sub-${id}', '${id}', 1, 'Phạm', 'Phiếu Thử ${o.so}', '1990-05-06', '12 Đường Thử, Nha Trang', '0648 352 ${o.so}', '0648352${o.so}', 'CCCD', '099 285 937 ${o.so}', '099285937${o.so}', '2021-01-02', 'Cục thử', '2040-01-02', 'cs-vai-xoa', '${AT}', '${AT}', '${AT}')`);
    // Phần tổ chức của bản khai 1 (khuôn gieoToChuc của src/modules/dang-ky/xac-minh-route.test.ts): chèn TRƯỚC khi phiếu mang số phiên bản (trigger khoá bản khai đã gửi).
    if (o.vaiTc && o.toChuc) env.sql(`INSERT INTO dk_submission_org (id, registration_id, version, display_name, legal_name, tax_code, tax_key, address, invoice_email, phone_value, phone_key, gpkd_number, gpkd_key, gpkd_issued_date, gpkd_issued_place, authority_confirmed_at, created_at, updated_at) VALUES ('org-${id}', '${id}', 1, 'Công ty Thử Vai Tổ Chức', 'Công ty TNHH Thử Vai Tổ Chức', '0123456${o.so}', '0123456${o.so}', '5 Trần Phú, Nha Trang', 'hoadon@thu.example', '0258 3812 ${o.so}', '02583812${o.so}', '41-0398-7${o.so}', '4103987${o.so}', '2019-03-04', 'Sở thử', '${AT}', '${AT}', '${AT}')`);
    env.sql(`UPDATE dk_registration SET current_version = 1, submitted_at = '${AT}' WHERE id = '${id}'`);
    env.sql(`UPDATE dk_registration SET status = 'CHO_XAC_MINH' WHERE id = '${id}'`);
    if (o.trangThai !== "CHO_XAC_MINH") env.sql(`UPDATE dk_registration SET status = '${o.trangThai}' WHERE id = '${id}'`);
  }
  return ident;
}
/** Mở /dang-ky bằng phiên người đăng ký của phiếu `id` (cookie ký bằng SESSION_SECRET của máy chủ tạm). */
async function moPhieu(id, ident, khung) {
  const page = await env.openPage(khung);
  // Cùng `Path=/api/dang-ky` với cookie máy chủ đặt (phien.ts): cookie của phiếu trước (máy chủ gia hạn sau mỗi lệnh) bị THAY, không đứng song song che cookie mới.
  await page.send("Network.setCookie", { name: DK_COOKIE, value: await taoPhienDangKy(SECRET, id, ident, Date.now()), url: `${env.base}/api/dang-ky`, path: "/api/dang-ky", httpOnly: true });
  await page.send("Page.navigate", { url: `${env.base}/dang-ky` });
  await page.waitFor("document.readyState === 'complete'", "trang đăng ký tải xong");
  await page.waitFor(`!!document.querySelector('#dk-trang-thai')`, "khối tóm tắt phiếu", 12000);
  return page;
}
const coDongVai = `(document.querySelector('#dk-trang-thai')?.innerText ?? '').includes('Vai người dùng xin đăng ký')`;

try {
  // ---- Dữ liệu -------------------------------------------------------------------------------------------------------------------------------------------------------------
  env.sql(`INSERT INTO pty_privacy_policy (id, version, purposes, body, valid_from_at, created_at, created_by, updated_at, updated_by, covers_org_data) VALUES ('cs-vai-xoa', 1, 'Xác minh đối tác (bản thử)', 'Bản thử của chính sách riêng tư.', '${AT}', '${AT}', 'x', '${AT}', 'x', 1)`);
  const cs = dung(await call(TQ, "GET", "/api/dang-ky/chinh-sach"), 200, "đọc chính sách đăng ký");
  dung(await call(TQ, "POST", "/api/dang-ky/chinh-sach", { nhanDangKy: true, loaiMo: ["GUIDE_FREELANCE", "TRAVEL_AGENCY"], dangHieuLuc: cs.id ?? null }), 200, "mở nhận đăng ký");
  const LDA = dung(await call(KT, "POST", "/api/pricing/loai-doi-tac", { ten: "Vai Phiếu Đã Xoá" }), 201, "thêm vai trò cá nhân").loai.code;
  const LDB = dung(await call(KT, "POST", "/api/pricing/loai-doi-tac", { ten: "Vai Tổ Chức Đã Xoá" }), 201, "thêm vai trò của tổ chức").loai.code;
  const P1 = "DK_QWRTZXAA", P2 = "DK_QWRTZXAB", P3 = "DK_QWRTZXAC", P4 = "DK_QWRTZXAD", P5 = "DK_QWRTZXAE";
  const id1 = gieoPhieu(P1, { vai: LDA, trangThai: "DANG_DIEN" });
  const id2 = gieoPhieu(P2, { vai: LDA, trangThai: "CAN_BO_SUNG", so: "811" });
  const id3 = gieoPhieu(P3, { vai: LDA, trangThai: "TU_CHOI", so: "812" });
  const id4 = gieoPhieu(P4, { vai: "GUIDE_FREELANCE", vaiTc: LDB, toChuc: true, trangThai: "CAN_BO_SUNG", so: "813" });
  gieoPhieu(P5, { vai: "", vaiTc: "TRAVEL_AGENCY", trangThai: "CHO_XAC_MINH", so: "814" }); // phiếu «chỉ làm cho tổ chức»
  for (const c of [LDA, LDB]) {
    dung(await call(KT, "POST", `/api/pricing/loai-doi-tac/${c}/tat`, {}), 200, `tắt ${c}`);
    dung(await call(TQ, "POST", `/api/pricing/loai-doi-tac/${c}/xoa`, {}), 200, `xoá ${c} (phiếu đang điền / cần bổ sung / đã quyết không chặn)`);
  }

  // ---- 1) Phiếu ĐANG ĐIỀN có vai đã xoá -------------------------------------------------------------------------------------------------------------------------------------
  let p = await moPhieu(P1, id1, MOB);
  await b.step("1", `390 + 1280 /dang-ky phiếu đang điền có vai trò đã xoá: ô vai trống, không khoá, chọn lại được vai đang mở; tóm tắt không dòng vai; chọn lại ⇒ máy chủ lưu${axeNote()}`, async () => {
    for (const khung of [MOB, RONG]) {
      if (khung === RONG) {
        await doiKhung(p, RONG);
        await p.waitFor(`!!document.querySelector('#dk-vai')`, "biểu mẫu 1280", 12000);
      }
      await p.waitFor(`!!document.querySelector('#dk-vai')`, "ô vai", 12000);
      assert.equal(await p.ev(`document.querySelector('#dk-vai').value`), "", "ô vai trống");
      assert.equal(await p.ev(`document.querySelector('#dk-vai').disabled`), false, "phiếu chưa gửi: ô vai không khoá");
      const tuyChon = await p.ev(`[...document.querySelectorAll('#dk-vai option')].map((o) => o.value)`);
      assert.ok(tuyChon.includes("GUIDE_FREELANCE") && !tuyChon.includes(LDA), `chọn lại được vai đang mở, không còn vai đã xoá: ${JSON.stringify(tuyChon)}`);
      assert.equal(await p.ev(coDongVai), false, "tóm tắt không có dòng vai");
      assert.equal(await p.ev(noOverflowX), true);
      await chup(p, `1${khung === MOB ? "a" : "b"}-dang-dien-vai-da-xoa-${khung.width}`, khung);
      await axe(p, `phiếu đang điền có vai đã xoá ${khung.width}`);
    }
    await p.ev(`(() => { const s = document.querySelector('#dk-vai'); s.value = 'GUIDE_FREELANCE'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await p.waitFor(`fetch('/api/dang-ky/phieu').then((r) => r.json()).then((j) => j.loai?.ma === 'GUIDE_FREELANCE')`, "máy chủ đã lưu vai chọn lại", 12000);
    assert.equal(await p.ev(`document.querySelector('#dk-loi').hidden`), true, "không câu lỗi");
    loiConsole(p, "phiếu đang điền");
  });
  p.close();

  // ---- 2) Phiếu CẦN BỔ SUNG có vai đã xoá ----------------------------------------------------------------------------------------------------------------------------------
  p = await moPhieu(P2, id2, MOB);
  await b.step("2", `390 /dang-ky phiếu cần bổ sung có vai trò đã xoá: ô vai trống và khoá; bấm «Gửi lại» ⇒ câu «chọn vai» (ngõ cụt có từ trước)${axeNote()}`, async () => {
    await p.waitFor(`!!document.querySelector('#dk-vai') && !!document.querySelector('#dk-gui-phieu')`, "biểu mẫu cần bổ sung", 12000);
    assert.equal(await p.ev(`document.querySelector('#dk-vai').value`), "", "ô vai trống");
    assert.equal(await p.ev(`document.querySelector('#dk-vai').disabled`), true, "vai khoá sau lần gửi đầu");
    assert.equal(await p.ev(coDongVai), false, "tóm tắt không có dòng vai");
    assert.equal(await p.ev(chu("#dk-gui-phieu")), "Gửi lại");
    await p.ev(`document.querySelector('#dk-gui-phieu').click()`);
    await p.waitFor(`!document.querySelector('#dk-loi').hidden`, "câu lỗi hiện", 8000);
    assert.equal(await p.ev(chu("#dk-loi")), "Hãy chọn vai người dùng xin đăng ký, hoặc nhập mã vào tổ chức.");
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "2-can-bo-sung-vai-da-xoa-390", MOB);
    await axe(p, "phiếu cần bổ sung có vai đã xoá 390");
    loiConsole(p, "phiếu cần bổ sung");
  });
  p.close();

  // ---- 3) Phiếu đã quyết (Từ chối) có vai đã xoá -------------------------------------------------------------------------------------------------------------------------
  p = await moPhieu(P3, id3, MOB);
  await b.step("3", `390 /dang-ky phiếu đã quyết (Từ chối) có vai trò đã xoá: tóm tắt chỉ xem, không dòng vai, không lỗi${axeNote()}`, async () => {
    assert.equal(await p.ev(`!!document.querySelector('#dk-vai')`), false, "không biểu mẫu (chỉ xem)");
    assert.equal(await p.ev(coDongVai), false, "tóm tắt không có dòng vai");
    assert.ok((await p.ev(chu("#dk-trang-thai"))).includes(P3), "tóm tắt có mã phiếu");
    assert.equal(await p.ev(`document.querySelector('#dk-loi').hidden`), true, "không câu lỗi");
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "3-tu-choi-vai-da-xoa-390", MOB);
    await axe(p, "phiếu đã quyết có vai đã xoá 390");
    loiConsole(p, "phiếu đã quyết");
  });
  p.close();

  // ---- 4) Phiếu CẦN BỔ SUNG có vai TỔ CHỨC đã xoá -----------------------------------------------------------------------------------------------------------------------
  p = await moPhieu(P4, id4, MOB);
  await b.step("4", `390 /dang-ky phiếu cần bổ sung có vai tổ chức đã xoá (phần tổ chức đang mở): công tắc và phần tổ chức không vẽ, vai cá nhân còn, không lỗi${axeNote()}`, async () => {
    await p.waitFor(`!!document.querySelector('#dk-vai')`, "biểu mẫu", 12000);
    assert.equal(await p.ev(`fetch('/api/dang-ky/cau-hinh').then((r) => r.json()).then((j) => j.phanToChucMo)`), true, "đối chứng: chính sách đang mở phần tổ chức");
    assert.equal(await p.ev(`document.querySelector('#dk-vai').value`), "GUIDE_FREELANCE", "vai cá nhân còn sống giữ nguyên");
    assert.equal(await p.ev(`!!document.querySelector('#dk-cong-tac-to-chuc')`), false, "công tắc phần tổ chức không vẽ (vai khoá, vai tổ chức như chưa chọn)");
    assert.equal(await p.ev(`!!document.querySelector('#dk-vai-to-chuc') && document.querySelector('#dk-vai-to-chuc').getClientRects().length > 0`), false, "ô vai tổ chức không hiện");
    assert.equal(await p.ev(`document.querySelector('#dk-loi').hidden`), true, "không câu lỗi");
    assert.equal(await p.ev(noOverflowX), true);
    await chup(p, "4-can-bo-sung-vai-to-chuc-da-xoa-390", MOB);
    await axe(p, "phiếu cần bổ sung có vai tổ chức đã xoá 390");
    loiConsole(p, "phiếu có vai tổ chức đã xoá");
  });
  p.close();

  // ---- 5) /phieu-dang-ky — nhãn cột vai của hàng chờ (ruling 24) ----------------------------------------------------------------------------------------------------------
  p = await env.as(XM, "/phieu-dang-ky", RONG);
  await b.step("5", `1280 + 390 /phieu-dang-ky hàng chờ: phiếu cá nhân cần bổ sung có vai đã xoá ghi «—»; phiếu chỉ làm cho tổ chức ghi «${CHU_HANG_CHO_DK.chiToChuc}»; phiếu còn vai ghi tên vai${axeNote()}`, async () => {
    const vaiCua = (id) => `(() => { const d = document.querySelector('[data-phieu="${id}"] .dong-chu'); return d ? d.children[1]?.innerText.trim() : null; })()`;
    for (const khung of [RONG, MOB]) {
      if (khung === MOB) await doiKhung(p, MOB);
      await p.waitFor(`!!document.querySelector('[data-phieu="${P2}"]') && !!document.querySelector('[data-phieu="${P5}"]') && !!document.querySelector('[data-phieu="${P4}"]')`, `hàng chờ ${khung.width}`, 12000);
      assert.equal(await p.ev(vaiCua(P2)), "—", "phiếu cá nhân có vai đã xoá: «—», không «Chỉ làm cho tổ chức»");
      assert.equal(await p.ev(vaiCua(P5)), CHU_HANG_CHO_DK.chiToChuc, "phiếu chỉ làm cho tổ chức");
      assert.equal(await p.ev(vaiCua(P4)), "Hướng dẫn viên độc lập", "phiếu còn vai cá nhân: tên vai");
      assert.equal(await p.ev(noOverflowX), true);
      await chup(p, `5${khung === RONG ? "a" : "b"}-hang-cho-${khung.width}`, khung);
      await axe(p, `hàng chờ phiếu đăng ký ${khung.width}`);
    }
    loiConsole(p, "hàng chờ văn phòng");
  });
  p.close();
} catch (e) {
  console.log(`✗ dựng dữ liệu hỏng: ${String(e?.stack ?? e).split("\n").slice(0, 10).join("\n")}`);
  process.exitCode = 1;
} finally {
  b.xong();
  await env.stop();
}
