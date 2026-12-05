// BẢN CHÉP kho chủ đề (ADR-0241, lô 1 Task 5, 05/12/2026) từ docs/evidence/2026-12-01-go-lop-cu-g1/kich-ban/ (hồ sơ có ngày, không sửa). Luôn đặt OUT ra ngoài kho. Đổi so với bản G1:
//   - bước 2: huy hiệu của thẻ đơn mẫu `.badge` → `.huy-hieu` (thẻ đơn đổi lớp ở đợt G2; bản G1 chạy trên mã 05/12 đỏ đúng chỗ này);
//   - `luuLenMayChu` chờ «Bỏ thay đổi» khoá lại — nút này chỉ khoá trong `finally → capNhat()` SAU KHI lệnh PUT trả về — thay vì chờ «Áp dụng» khoá (khoá ngay lúc bấm,
//     TRƯỚC khi PUT xong): bỏ chạy đua giữa lần lưu và lần đọc `/api/giao-dien.css` kế tiếp (bản G1 từng đọc được `:root{}` ở bước 4);
//   - bước 1 thêm: Bán hàng không có ô chọn chủ đề; bước 9–13 mới cho khối «Chủ đề» (xem danh sách bước dưới).
// Bản G1: «Về mặc định» .btn-link → .nut[data-cap="loi"]. [trước G1] nhóm núm không còn là <fieldset> từ đợt D3 khung gốc (cb258c5a8, mỗi nhóm một khối `khoi()`): chờ `#gd-form > .khoi`.
// Khối «Chủ đề» đứng NGOÀI #gd-form (ngay trước nó trong cột chính) nên `#gd-form > .khoi` vẫn là bốn nhóm núm.
// Kịch bản Chrome — màn "Giao diện" (ADR-0087, Task 5): chỉ Toàn quyền (ô settings.ops) chỉnh được; xem trước NGAY trên trang; "Áp dụng cho mọi người" lưu cho cả công ty.
//   1. Bán hàng: thanh bên KHÔNG có "Giao diện"; mở thẳng /giao-dien → câu "Chỉ người phụ trách hệ thống…", không có ô chỉnh.
//   2. Toàn quyền (1040): thanh bên có "Giao diện"; 4 nhóm; "Áp dụng" khoá khi chưa đổi.
//   3. Đổi "Nền thanh trên" sang #0c4a6e → thanh trên rgb(12, 74, 110) NGAY (xem trước); hiện lỗi "khó đọc"; "Áp dụng" khoá.
//   3b. Chỉnh ô màu liên tiếp: ô chọn màu KHÔNG bị dựng lại (cùng một phần tử trước/sau).
//   4. Đổi "Chữ thanh trên" sang #ffffff → hết lỗi, "Áp dụng" mở; bấm → hộp xác nhận trong trang → "Áp dụng" → lưu, không lỗi.
//   5. Tải lại /orders → thanh trên rgb(12, 74, 110) ngay sau khi trang tải xong (kèm /giao-dien.css — ADR-0102).
//   6. Chặn /giao-dien.css và đường cũ /api/giao-dien.css (CDP Network.setBlockedURLs) → tải lại → thanh trên về mặc định, trang không vỡ.
//   7. "Về mặc định toàn bộ" → Áp dụng → /orders thanh trên về mặc định.
//   8. 390: không tràn ngang, ô gõ ≥ 16px, axe không có vi phạm serious/critical.
//   --- Kho chủ đề (ADR-0241) ---
//   9. Toàn quyền (1040): khối «Chủ đề» là khối ĐẦU cột chính, ba lựa chọn, «Chưa chọn chủ đề» đang chọn. Chọn «Tĩnh» → --c-surface-alt của <html> = #fafafa và
//      --radius-md = 10px NGAY (xem trước gồm token chủ đề, không chỉ núm — Review Focus 5); ô «Nền trang» hiện #fafafa; nút trong dòng núm đổi chữ «Về theo chủ đề»; «Áp dụng» mở; axe sạch.
//   10. Đặt «Nền trang» #ffffff → danh sách «núm đang che chủ đề» hiện «Nền trang» kèm nút «Về theo chủ đề»; bấm nút đó → danh sách ẩn, --c-surface-alt về #fafafa.
//   11. Đổi chủ đề có núm che (Review Focus 2): «Chưa chọn» + «Chữ phụ» #707070 → không lỗi; chọn «Biển» → lỗi «khó đọc» ở dòng «Chữ phụ», «Áp dụng» khoá;
//       PUT thẳng từ trang → 400 nêu «Chữ phụ»; «Về theo chủ đề» ở danh sách → hết lỗi.
//   12. Chọn «Tĩnh» → Áp dụng → /api/giao-dien.css có --c-surface-alt:#fafafa và --radius-md:10px; mở /orders → --radius-md = 10px, --c-surface-alt = #fafafa
//       (bản đệm cũ thì cho tải lại MỘT lần — ADR-0102 «một đến hai lần chuyển trang» — và ghi lại là đã phải tải lại).
//   13. 390: /giao-dien nạp chủ đề đã lưu (ô «Tĩnh» đang chọn, xem trước #fafafa), không tràn ngang, axe sạch; chọn «Chưa chọn chủ đề» → Áp dụng → /orders về #f4f6f8, --radius-md 12px.
// Mỗi bước dùng phiên riêng qua env.as và đóng trang trước khi mở trang kế (các trang dùng CHUNG kho cookie, CLAUDE.md §10).
// Chạy từ GỐC repo, sau `npm run build:web` (không cần mạng ngoài; D1 tạm):
//   AXE_JS=<…/axe.min.js> CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục ảnh NGOÀI kho> node docs/evidence/2026-12-05-kho-chu-de/kich-ban/giao-dien-smoke.mjs
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ACCOUNTS, clickText, ok, setInput, startEnv } from "../../2026-09-20-a2/kich-ban/a2-cdp.mjs";

const DESK = { width: 1040, height: 800, mobile: false };
const MOB = { width: 390, height: 844, mobile: true };
const OUT = process.env.OUT ?? join(tmpdir(), "giao-dien-smoke-kho-chu-de"); // ảnh không vào kho (ADR-0215 Đ3): mặc định ra thư mục tạm của máy
mkdirSync(OUT, { recursive: true });
const AXE = readFileSync(process.env.AXE_JS, "utf8");
const NEN_BAR = "document.querySelector('#topbar') && getComputedStyle(document.querySelector('#topbar')).backgroundColor";

const env = await startEnv();
let loi = 0;
try {
  const khungThat = (p, vp) => p.waitFor(vp.mobile ? "document.querySelectorAll('#tabbar .tab').length > 0 && !document.querySelector('#tabbar[data-khung-tam]')" : "document.querySelectorAll('#sidebar .sidebar-item').length > 0 && !document.querySelector('#sidebar[data-khung-tam]')", "khung thật");
  const muc = (p) => p.ev("[...document.querySelectorAll('#sidebar .sidebar-item-label')].map((e) => e.textContent.trim())");
  const loiHien = (p) => p.ev("[...document.querySelectorAll('.gd-loi')].filter((e) => !e.hidden && e.textContent.trim()).map((e) => e.textContent.trim())");
  const bar = (p) => p.ev(NEN_BAR);
  const doiMau = (p, khoa, mau) => p.ev(setInput(`document.getElementById('gd-${khoa}')`, mau));
  const apDungDuoc = (p) => p.ev("!document.getElementById('gd-ap-dung').disabled");
  const luuLenMayChu = async (p) => {
    await p.ev("document.getElementById('gd-ap-dung').click()");
    await p.waitFor("!document.getElementById('gd-xac-nhan').hidden", "hộp xác nhận hiện trong trang");
    await p.ev("[...document.querySelectorAll('#gd-xac-nhan button')].find((b) => b.textContent.trim() === 'Áp dụng').click()");
    // «Bỏ thay đổi» chỉ khoá lại khi bản đã lưu = bản đang chỉnh, tức SAU khi PUT trả về (apDung → finally → capNhat). «Áp dụng» khoá ngay lúc bấm nên không dùng làm dấu đã lưu.
    await p.waitFor("document.getElementById('gd-xac-nhan').hidden && document.getElementById('gd-bo').disabled && document.getElementById('gd-ap-dung').disabled", "đã lưu (PUT trả về: «Bỏ thay đổi» và «Áp dụng» khoá lại)");
    assert.equal(await p.ev("document.getElementById('error').hidden"), true, "lưu xong không có dòng báo lỗi");
  };
  /** Giá trị đang hiệu lực của một biến CSS trên <html> (xem trước đặt bằng style.setProperty; trang khác nhận qua /giao-dien.css). */
  const bien = (p, ten) => p.ev(`getComputedStyle(document.documentElement).getPropertyValue(${JSON.stringify(ten)}).trim()`);
  const chonChuDe = (p, ma) => p.ev(`(() => { const o = document.getElementById(${JSON.stringify(`gd-chu-de-${ma || "chua-chon"}`)}); if (!o) return false; o.click(); return true; })()`);
  const loiDong = (p, khoa) => p.ev(`(() => { const e = document.getElementById('gd-${khoa}').closest('.gd-dong').querySelector('.gd-loi'); return e.hidden ? '' : e.textContent.trim(); })()`);
  const nutDong = (p, khoa) => p.ev(`(() => { const b = document.getElementById('gd-${khoa}').closest('.gd-dong').querySelector('.nut[data-cap=loi]'); return { hien: !b.hidden, chu: b.textContent.trim() }; })()`);
  const danhSachChe = (p) => p.ev("(() => { const k = document.getElementById('gd-che-chu-de'); return !k || k.hidden ? [] : [...k.querySelectorAll('.dong')].map((d) => ({ ten: d.querySelector('span').textContent.trim(), nut: d.querySelector('button').textContent.trim() })); })()");
  const axe = async (p, label) => {
    if (!(await p.ev("typeof axe !== 'undefined'"))) await p.ev(`${AXE}\n;true`);
    const v = await p.ev("axe.run(document).then((r) => r.violations.map((x) => ({ id: x.id, impact: x.impact, nodes: x.nodes.length, help: x.help })))");
    const bad = v.filter((x) => x.impact === "serious" || x.impact === "critical");
    assert.deepEqual(bad, [], `axe (${label}): ${JSON.stringify(bad)}`);
  };

  // ---- 1. Bán hàng
  let p = await env.as(ACCOUNTS.salesA, "/orders", DESK);
  await khungThat(p, DESK);
  assert.ok(!(await muc(p)).includes("Giao diện"), "1. Bán hàng không được thấy mục Giao diện");
  const macDinhBar = await bar(p);
  await p.send("Page.navigate", { url: env.base + "/giao-dien" });
  await p.waitFor("document.readyState === 'complete' && !document.getElementById('error').hidden", "1. câu từ chối hiện");
  const tc = await p.ev("({ chu: document.getElementById('error').textContent, nhom: document.querySelectorAll('#gd-form fieldset').length, hienForm: document.getElementById('gd-form').offsetParent !== null })");
  assert.ok(tc.chu.includes("Chỉ người phụ trách hệ thống"), `1. câu: ${tc.chu}`);
  assert.equal(tc.nhom, 0, "1. không có ô chỉnh");
  assert.equal(tc.hienForm, false, "1. form ẩn");
  assert.equal(await p.ev("document.querySelectorAll('input[name=\"gd-chu-de\"]').length + document.querySelectorAll('#gd-chu-de').length"), 0, "1. [kho chủ đề] Bán hàng không có khối Chủ đề, không có ô chọn chủ đề");
  assert.deepEqual(p.consoleErrors, [], "1. không lỗi JS");
  p.close();
  ok(`1. Bán hàng: thanh bên không có "Giao diện"; mở thẳng → "${tc.chu}", không có ô chỉnh (nền thanh trên mặc định ${macDinhBar})`);

  // ---- 2. Toàn quyền
  p = await env.as(ACCOUNTS.chu, "/giao-dien", DESK);
  await khungThat(p, DESK);
  await p.waitFor("document.querySelectorAll('#gd-form > .khoi').length === 4", "2. bốn nhóm");
  assert.ok((await muc(p)).includes("Giao diện"), "2. thanh bên có Giao diện");
  assert.equal(await apDungDuoc(p), false, "2. 'Áp dụng' khoá khi chưa đổi");
  assert.equal(await p.ev("document.getElementById('gd-bo').disabled"), true, "2. 'Bỏ thay đổi' khoá khi chưa đổi");
  const soDong = await p.ev("document.querySelectorAll('.gd-dong').length");
  assert.ok(soDong >= 20, `2. đủ dòng chỉnh: ${soDong}`);
  // Trang này tắt tệp giao diện công ty và chưa chỉnh gì → KHÔNG có biến --* nào đặt trên <html> (hiện đúng app.css mặc định).
  assert.equal(await p.ev("document.documentElement.style.length"), 0, "2. chưa chỉnh: không có biến --* inline trên <html>");
  assert.ok(await p.ev("document.querySelectorAll('link[href^=\"/giao-dien.css\"]').length >= 1"), "2. trang có thẻ link /giao-dien.css (ADR-0102) — không thì phép kiểm 'bị tắt' dưới đây đạt rỗng");
  assert.equal(await p.ev("[...document.querySelectorAll('link[href^=\"/giao-dien.css\"]')].every((l) => l.disabled)"), true, "2. tệp giao diện công ty bị tắt ở màn này");
  // M3: xem trước có một thẻ đơn dựng bằng thành phần thẻ đơn thật.
  assert.equal(await p.ev("!!document.querySelector('#gd-xem-truoc .order-card .order-row-name') && document.querySelector('#gd-xem-truoc .order-row-name').textContent"), "Chị Nguyễn Thu Hà", "2. xem trước có thẻ đơn mẫu");
  assert.equal(await p.ev("!!document.querySelector('#gd-xem-truoc .order-card .huy-hieu')"), true, "2. thẻ đơn mẫu có huy hiệu trạng thái"); // [kho chủ đề] .badge → .huy-hieu (thẻ đơn đổi lớp ở đợt G2 gỡ lớp cũ)
  await p.shot(join(OUT, "01-giao-dien-1040-mac-dinh.png"));
  ok(`2. Toàn quyền: thanh bên có Giao diện; 4 nhóm, ${soDong} dòng; 'Áp dụng' và 'Bỏ thay đổi' khoá khi chưa đổi`);

  p.close();

  // ---- 3. xem trước ngay + lỗi tương phản. Thanh trên thật dùng --c-bar-bg ở MỌI khổ (kể cả máy tính có thanh bên); đo ở 1040, khổ 390 ở bước 5b.
  p = await env.as(ACCOUNTS.chu, "/giao-dien", DESK);
  await khungThat(p, DESK);
  await p.waitFor("document.querySelectorAll('#gd-form > .khoi').length === 4", "3. bốn nhóm");
  await p.ev("(() => { window.__o = document.getElementById('gd-nen-thanh-tren'); return true; })()");
  await doiMau(p, "nen-thanh-tren", "#0c4a6e");
  assert.equal(await bar(p), "rgb(12, 74, 110)", "3. thanh trên đổi NGAY (xem trước)");
  assert.equal(await p.ev("getComputedStyle(document.querySelector('.gd-xem-thanh')).backgroundColor"), "rgb(12, 74, 110)", "3. khung xem trước đổi theo");
  const l3 = await loiHien(p);
  assert.ok(l3.some((t) => t.includes("khó đọc")), `3. phải có lỗi "khó đọc": ${JSON.stringify(l3)}`);
  assert.ok(!l3.some((t) => /#[0-9a-f]{3,6}|settings\./i.test(t)), `3. lỗi không lộ mã thô: ${JSON.stringify(l3)}`);
  assert.equal(await apDungDuoc(p), false, "3. 'Áp dụng' khoá khi có lỗi");
  assert.equal(await p.ev("document.getElementById('gd-nen-thanh-tren').closest('.gd-dong').classList.contains('is-doi')"), true, "3. dòng đã đổi có lớp is-doi");
  assert.equal(await p.ev("!!document.getElementById('gd-nen-thanh-tren').closest('.gd-dong').querySelector('.nut[data-cap=loi]:not([hidden])')"), true, "3. dòng đã đổi có nút 'Về mặc định'");
  await p.shot(join(OUT, "02-giao-dien-1040-loi-tuong-phan.png"));
  ok(`3. đổi Nền thanh trên → thanh trên rgb(12, 74, 110) ngay; lỗi "${l3[0]}"; 'Áp dụng' khoá`);

  // ---- 3a. quan hệ cha→con còn nguyên trong xem trước: đổi "Màu chính" → chữ thanh trên (mặc định theo màu chính) đổi theo
  const chuTruoc = await p.ev("getComputedStyle(document.querySelector('.gd-xem-thanh')).color");
  await doiMau(p, "mau-chinh", "#7c2d12");
  const chuSau = await p.ev("getComputedStyle(document.querySelector('.gd-xem-thanh')).color");
  assert.notEqual(chuSau, chuTruoc, "3a. đổi Màu chính thì chữ thanh trên (xem trước) đổi theo");
  assert.equal(chuSau, "rgb(124, 45, 18)", "3a. chữ thanh trên theo đúng màu chính mới");
  assert.equal(await p.ev("document.getElementById('gd-chu-thanh-tren').value"), "#7c2d12", "3a. M2: ô 'Chữ thanh trên' hiện giá trị hiệu lực (theo Màu chính mới), không phải mặc định");
  await p.ev("document.getElementById('gd-bo').click()");
  await p.ev(setInput("document.getElementById('gd-nen-thanh-tren')", "#0c4a6e"));
  await p.ev("(() => { window.__o = document.getElementById('gd-nen-thanh-tren'); return true; })()"); // 'Bỏ thay đổi' dựng lại form → lấy lại phần tử mốc cho 3b
  ok("3a. đổi Màu chính → chữ thanh trên trong xem trước đổi theo (quan hệ cha→con không bị gãy)");

  // ---- 3b. không dựng lại ô màu
  await doiMau(p, "nen-thanh-tren", "#0c4a6f");
  await doiMau(p, "nen-thanh-tren", "#0c4a6e");
  assert.equal(await p.ev("window.__o === document.getElementById('gd-nen-thanh-tren')"), true, "3b. ô chọn màu vẫn là CÙNG một phần tử sau nhiều lần chỉnh");
  ok("3b. ô chọn màu không bị dựng lại khi chỉnh liên tiếp");

  // ---- 4. sửa lỗi, áp dụng
  await doiMau(p, "chu-thanh-tren", "#ffffff");
  assert.deepEqual(await loiHien(p), [], "4. hết lỗi");
  assert.equal(await apDungDuoc(p), true, "4. 'Áp dụng' mở");
  await luuLenMayChu(p);
  // Cố ý hỏi ĐƯỜNG CŨ `/api/giao-dien.css` (cùng thân với `/giao-dien.css`, ADR-0102) để lấy sự thật phía MÁY CHỦ: `/giao-dien.css` do service worker phục vụ bản đệm trước
  // (có thể là bản cũ vài giây), còn đường cũ nằm trong /api nên không bao giờ qua bản đệm.
  const css = await p.ev("fetch('/api/giao-dien.css').then((r) => r.text())");
  assert.ok(css.includes("#0c4a6e"), `4. /api/giao-dien.css có giá trị mới: ${css.slice(0, 200)}`);
  assert.deepEqual(p.consoleErrors, [], "4. không lỗi JS");
  p.close();
  ok("4. đổi Chữ thanh trên → hết lỗi, 'Áp dụng' mở; hộp xác nhận trong trang → lưu; /api/giao-dien.css có giá trị mới");

  // ---- 5. trang khác thấy ngay
  p = await env.as(ACCOUNTS.chu, "/orders", DESK);
  assert.equal(await bar(p), "rgb(12, 74, 110)", "5. /orders: thanh trên đã mang màu công ty ngay khi tải xong");
  await p.shot(join(OUT, "03-orders-1040-mau-cong-ty.png"));
  p.close();
  ok("5. tải /orders → thanh trên rgb(12, 74, 110) ngay sau khi tải xong");
  p = await env.as(ACCOUNTS.chu, "/orders", MOB);
  assert.equal(await bar(p), "rgb(12, 74, 110)", "5b. /orders (390): thanh trên cũng mang màu công ty");
  p.close();
  ok("5b. 390: thanh trên cũng rgb(12, 74, 110)");

  // ---- 6. mất /giao-dien.css (ADR-0102: tệp màu ở /giao-dien.css; đường cũ /api/giao-dien.css vẫn phục vụ — chặn cả hai)
  p = await env.openPage(DESK);
  const ck = await env.login(ACCOUNTS.chu);
  await p.send("Network.setCookie", { name: ck.name, value: ck.value, url: env.base, httpOnly: true });
  await p.send("Network.setBlockedURLs", { urls: ["*/giao-dien.css*", "*/api/giao-dien.css*"] });
  await p.send("Page.navigate", { url: env.base + "/orders" });
  await p.waitFor("document.readyState === 'complete'", "6. /orders tải xong");
  await khungThat(p, DESK);
  assert.equal(await bar(p), macDinhBar, "6. không có tệp giao diện → thanh trên mặc định");
  assert.ok(p.failed.length > 0, "6. yêu cầu bị chặn thật");
  assert.equal(await p.ev("document.querySelectorAll('#sidebar .sidebar-item').length > 3"), true, "6. trang không vỡ (thanh bên vẫn dựng)");
  p.close();
  ok(`6. chặn /giao-dien.css → thanh trên ${macDinhBar} (mặc định), trang vẫn dựng`);

  // ---- 7. về mặc định toàn bộ
  p = await env.as(ACCOUNTS.chu, "/giao-dien", DESK);
  await p.waitFor("document.querySelectorAll('#gd-form > .khoi').length === 4 && document.getElementById('gd-nen-thanh-tren').value === '#0c4a6e'", "7. nạp bản đã lưu");
  await p.ev("document.getElementById('gd-mac-dinh').click()");
  assert.equal(await bar(p), macDinhBar, "7. xem trước về mặc định ngay");
  assert.equal(await apDungDuoc(p), true, "7. 'Áp dụng' mở (khác bản đã lưu)");
  await luuLenMayChu(p);
  p.close();
  p = await env.as(ACCOUNTS.chu, "/orders", DESK);
  assert.equal(await bar(p), macDinhBar, "7. /orders: thanh trên về mặc định");
  p.close();
  ok("7. 'Về mặc định toàn bộ' → Áp dụng → /orders thanh trên về mặc định");

  // ---- 8. 390
  p = await env.as(ACCOUNTS.chu, "/giao-dien", MOB);
  await p.waitFor("document.querySelectorAll('#gd-form > .khoi').length === 4", "8. bốn nhóm");
  const m = await p.ev("({ rong: document.documentElement.scrollWidth, nho: [...document.querySelectorAll('#gd-form input:not([type=color]), #gd-form select')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id) })");
  assert.ok(m.rong <= 390, `8. tràn ngang: scrollWidth ${m.rong}`);
  assert.deepEqual(m.nho, [], `8. ô gõ dưới 16px: ${JSON.stringify(m.nho)}`);
  await axe(p, "/giao-dien 390");
  await p.shot(join(OUT, "04-giao-dien-390.png"));
  assert.deepEqual(p.consoleErrors, [], "8. không lỗi JS");
  p.close();
  ok("8. 390: không tràn ngang, ô gõ ≥ 16px, axe không vi phạm serious/critical");

  // ======== Kho chủ đề (ADR-0241). Bản đã lưu lúc này là `{}` (bước 7 về mặc định toàn bộ rồi Áp dụng). ========
  // Giá trị «chưa chọn» đọc từ trang THẬT (không có chủ đề, không có núm) để so ở bước 13 — không chép số tay.
  p = await env.as(ACCOUNTS.chu, "/orders", DESK);
  await khungThat(p, DESK);
  const goc = { nen: await bien(p, "--c-surface-alt"), bo: await bien(p, "--radius-md") };
  assert.deepEqual(goc, { nen: "#f4f6f8", bo: "12px" }, `9. trước khi chọn chủ đề /orders dùng giá trị app.css: ${JSON.stringify(goc)}`);
  p.close();

  // ---- 9. khối Chủ đề, chọn Tĩnh → xem trước ngay (gồm token chủ đề)
  p = await env.as(ACCOUNTS.chu, "/giao-dien", DESK);
  await khungThat(p, DESK);
  await p.waitFor("document.querySelectorAll('#gd-form > .khoi').length === 4 && !!document.getElementById('gd-chu-de')", "9. khối Chủ đề và bốn nhóm núm");
  const k9 = await p.ev("(() => { const k = document.getElementById('gd-chu-de'); const o = [...document.querySelectorAll('input[name=\"gd-chu-de\"]')]; return { dau: document.querySelector('.cot-chinh .khoi') === k, tieuDe: k.querySelector('h2')?.textContent.trim() ?? null, ma: o.map((x) => x.value), chon: o.filter((x) => x.checked).map((x) => x.value), nhan: o.map((x) => x.closest('label')?.textContent.trim() ?? null), trongKhoi: o.every((x) => k.contains(x)) }; })()");
  assert.deepEqual(k9, { dau: true, tieuDe: "Chủ đề", ma: ["", "tinh", "bien"], chon: [""], nhan: ["Chưa chọn chủ đề (giao diện hiện tại)", "Tĩnh", "Biển"], trongKhoi: true }, `9. khối Chủ đề: ${JSON.stringify(k9)}`);
  assert.equal(await p.ev("document.documentElement.style.length"), 0, "9. chưa chọn gì: không có biến --* inline trên <html>");
  assert.ok(await chonChuDe(p, "tinh"), "9. có ô chọn «Tĩnh»");
  assert.equal(await bien(p, "--c-surface-alt"), "#fafafa", "9. chọn Tĩnh → nền trang xem trước #fafafa NGAY (Review Focus 5: xem trước gồm token chủ đề)");
  assert.equal(await bien(p, "--radius-md"), "10px", "9. chọn Tĩnh → bo khối 10px (token thêm của chủ đề, không phải núm)");
  assert.equal(await bien(p, "--c-tile"), "#3f3f46", "9. chọn Tĩnh → chữ ô biểu tượng #3f3f46");
  assert.equal(await p.ev("document.getElementById('gd-nen-trang').value"), "#fafafa", "9. ô «Nền trang» hiện giá trị hiệu lực của chủ đề");
  assert.deepEqual(await nutDong(p, "nen-trang"), { hien: false, chu: "Về theo chủ đề" }, "9. nút trong dòng núm (ẩn khi núm chưa chỉnh) đổi chữ «Về theo chủ đề»");
  assert.equal(await apDungDuoc(p), true, "9. 'Áp dụng' mở (khác bản đã lưu)");
  assert.deepEqual(await loiHien(p), [], "9. Tĩnh không lỗi tương phản");
  assert.deepEqual(await danhSachChe(p), [], "9. chưa có núm nào che chủ đề");
  await axe(p, "/giao-dien 1040 chọn Tĩnh");
  await p.shot(join(OUT, "05-giao-dien-1040-chu-de-tinh.png"));
  ok("9. khối «Chủ đề» đầu cột chính, ba lựa chọn, «Chưa chọn» đang chọn; chọn Tĩnh → --c-surface-alt #fafafa, --radius-md 10px ngay; nút dòng núm «Về theo chủ đề»; axe sạch");

  // ---- 10. núm che chủ đề → danh sách + «Về theo chủ đề»
  await doiMau(p, "nen-trang", "#ffffff");
  assert.equal(await bien(p, "--c-surface-alt"), "#ffffff", "10. núm đã chỉnh đè lên chủ đề");
  assert.deepEqual(await danhSachChe(p), [{ ten: "Nền trang", nut: "Về theo chủ đề" }], "10. danh sách núm đang che chủ đề");
  assert.deepEqual(await nutDong(p, "nen-trang"), { hien: true, chu: "Về theo chủ đề" }, "10. dòng «Nền trang» hiện nút «Về theo chủ đề»");
  await p.shot(join(OUT, "06-giao-dien-1040-num-che-chu-de.png"));
  assert.ok(await p.ev(clickText("#gd-che-chu-de", "Về theo chủ đề")), "10. bấm «Về theo chủ đề» ở danh sách");
  await p.waitFor("document.getElementById('gd-che-chu-de').hidden", "10. danh sách ẩn sau khi bỏ phần chỉnh riêng");
  assert.equal(await bien(p, "--c-surface-alt"), "#fafafa", "10. nền trang về giá trị chủ đề");
  assert.equal(await p.ev("document.getElementById('gd-nen-trang').value"), "#fafafa", "10. ô «Nền trang» về giá trị chủ đề");
  assert.deepEqual(await nutDong(p, "nen-trang"), { hien: false, chu: "Về theo chủ đề" }, "10. dòng «Nền trang» hết đánh dấu đã chỉnh");
  ok("10. «Nền trang» #ffffff → danh sách «núm đang che chủ đề» có «Nền trang» + nút «Về theo chủ đề»; bấm → danh sách ẩn, nền về #fafafa");

  // ---- 11. đổi chủ đề có núm che (Review Focus 2)
  assert.ok(await chonChuDe(p, ""), "11. có ô «Chưa chọn chủ đề»");
  assert.equal(await bien(p, "--c-surface-alt"), goc.nen, "11. bỏ chủ đề → xem trước về giá trị app.css");
  assert.deepEqual(await nutDong(p, "nen-trang"), { hien: false, chu: "Về mặc định" }, "11. chưa chọn chủ đề: nút dòng núm lại là «Về mặc định»");
  await doiMau(p, "chu-phu", "#707070"); // 4,57:1 trên nền mặc định #f4f6f8; 4,42:1 trên nền Biển #eef3f7 (phép tính ở src/shared/giao-dien.test.ts, Task 2)
  assert.deepEqual(await loiHien(p), [], "11. «Chữ phụ» #707070 đọc được trên nền mặc định");
  assert.ok(await chonChuDe(p, "bien"), "11. có ô chọn «Biển»");
  const l11 = await loiDong(p, "chu-phu");
  assert.ok(l11.includes("khó đọc"), `11. chọn Biển → lỗi ở dòng «Chữ phụ»: «${l11}»`);
  assert.equal(await apDungDuoc(p), false, "11. 'Áp dụng' khoá khi núm che thành khó đọc");
  assert.deepEqual((await danhSachChe(p)).map((d) => d.ten), ["Chữ phụ"], "11. «Chữ phụ» nằm trong danh sách núm đang che chủ đề");
  const r11 = await p.ev("(async () => { const g = await (await fetch('/api/giao-dien')).json(); const r = await fetch('/api/giao-dien', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tokens: { 'chu-de': 'bien', 'chu-phu': '#707070' }, version: g.version }) }); return { status: r.status, body: await r.json() }; })()");
  assert.equal(r11.status, 400, `11. máy chủ chặn bộ này: ${JSON.stringify(r11)}`);
  assert.ok(r11.body.error.loi.some((l) => l.khoa === "chu-phu") && r11.body.error.message.includes("Chữ phụ"), `11. 400 nêu tên núm «Chữ phụ»: ${JSON.stringify(r11.body)}`);
  await p.shot(join(OUT, "07-giao-dien-1040-bien-num-che-kho-doc.png"));
  assert.ok(await p.ev(clickText("#gd-che-chu-de", "Về theo chủ đề")), "11. bấm «Về theo chủ đề» cho «Chữ phụ»");
  assert.deepEqual(await loiHien(p), [], "11. bỏ phần chỉnh riêng → hết lỗi");
  assert.equal(await apDungDuoc(p), true, "11. 'Áp dụng' mở lại");
  assert.deepEqual(await danhSachChe(p), [], "11. danh sách trống");
  ok(`11. «Chữ phụ» #707070 + Biển → lỗi «${l11}» ở dòng «Chữ phụ», 'Áp dụng' khoá; PUT thẳng → 400 nêu «Chữ phụ»; «Về theo chủ đề» → hết lỗi`);

  // ---- 12. áp dụng Tĩnh → trang khác thấy
  assert.ok(await chonChuDe(p, "tinh"), "12. chọn Tĩnh");
  assert.deepEqual(await loiHien(p), [], "12. không lỗi");
  await luuLenMayChu(p);
  const css12 = await p.ev("fetch('/api/giao-dien.css').then((r) => r.text())");
  assert.ok(css12.includes("--c-surface-alt:#fafafa;") && css12.includes("--radius-md:10px;"), `12. /api/giao-dien.css có token chủ đề: ${css12.slice(0, 240)}`);
  assert.deepEqual(p.consoleErrors, [], "12. không lỗi JS ở màn Giao diện");
  p.close();
  const docTrangKhac = async (vp, mongDoi, nhan) => {
    let q = await env.as(ACCOUNTS.chu, "/orders", vp);
    await khungThat(q, vp);
    let thay = { nen: await bien(q, "--c-surface-alt"), bo: await bien(q, "--radius-md") };
    let taiLai = false;
    if (JSON.stringify(thay) !== JSON.stringify(mongDoi)) { // bản đệm cũ của service worker (ADR-0102): cho MỘT lần tải lại
      taiLai = true;
      await q.send("Page.reload", {});
      await q.waitFor("document.readyState === 'complete'", `${nhan} tải lại xong`);
      await khungThat(q, vp);
      thay = { nen: await bien(q, "--c-surface-alt"), bo: await bien(q, "--radius-md") };
    }
    assert.deepEqual(thay, mongDoi, `${nhan}: /orders ${JSON.stringify(thay)}`);
    return { q, taiLai };
  };
  const t12 = await docTrangKhac(DESK, { nen: "#fafafa", bo: "10px" }, "12");
  await t12.q.shot(join(OUT, "08-orders-1040-chu-de-tinh.png"));
  t12.q.close();
  ok(`12. Tĩnh → Áp dụng → /api/giao-dien.css có token chủ đề; /orders --c-surface-alt #fafafa, --radius-md 10px${t12.taiLai ? " (sau MỘT lần tải lại)" : " (ngay lần mở đầu)"}`);

  // ---- 13. 390: nạp chủ đề đã lưu, rồi về «Chưa chọn»
  p = await env.as(ACCOUNTS.chu, "/giao-dien", MOB);
  await p.waitFor("document.querySelectorAll('#gd-form > .khoi').length === 4 && document.getElementById('gd-chu-de-tinh')?.checked === true", "13. nạp chủ đề đã lưu (ô «Tĩnh» đang chọn)");
  assert.equal(await bien(p, "--c-surface-alt"), "#fafafa", "13. xem trước theo chủ đề đã lưu");
  assert.equal(await apDungDuoc(p), false, "13. chưa đổi gì: 'Áp dụng' khoá");
  const m13 = await p.ev("({ rong: document.documentElement.scrollWidth, cao: [...document.querySelectorAll('#gd-chu-de label')].map((l) => Math.round(l.getBoundingClientRect().height)) })");
  assert.ok(m13.rong <= 390, `13. tràn ngang: scrollWidth ${m13.rong}`);
  assert.ok(m13.cao.every((c) => c >= 44), `13. hàng chọn chủ đề cao ≥ 44 (vùng chạm): ${JSON.stringify(m13.cao)}`);
  await axe(p, "/giao-dien 390 có chủ đề");
  await p.shot(join(OUT, "09-giao-dien-390-chu-de-tinh.png"));
  assert.ok(await chonChuDe(p, ""), "13. chọn «Chưa chọn chủ đề»");
  assert.equal(await bien(p, "--c-surface-alt"), goc.nen, "13. xem trước về giá trị app.css");
  await luuLenMayChu(p);
  assert.deepEqual(p.consoleErrors, [], "13. không lỗi JS");
  p.close();
  const t13 = await docTrangKhac(MOB, goc, "13");
  t13.q.close();
  ok(`13. 390: nạp Tĩnh đã lưu, không tràn ngang, hàng chọn ≥ 44, axe sạch; «Chưa chọn chủ đề» → Áp dụng → /orders ${goc.nen}, --radius-md ${goc.bo}${t13.taiLai ? " (sau MỘT lần tải lại)" : " (ngay lần mở đầu)"}`);
} catch (e) {
  loi = 1;
  console.error(`✗ ${e.message}`);
} finally {
  await env.stop();
}
process.exit(loi);
