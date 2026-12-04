// ADR-0238 Đ1, Đ6, «Tên gọi» (kế hoạch 2026-12-01 Phần 1, Task 7): giao diện nút «Xoá», trang «Dữ liệu đã xoá» (tên cũ «Thùng rác», ADR-0240 Đ4), nút «Khôi phục».
// Phần 1 chạy hàm thuần của bảng mục trên ĐỦ 4096 tập quyền; phần 2 quét mã nguồn giao diện (đã che chú thích, giữ chuỗi) và đỏ khi một dây bị đứt.
// Giới hạn: phần quét canh QUÊN, không canh CỐ Ý, không kiểm hành vi chạy — hành vi thật ở kịch bản Chrome docs/evidence/2026-12-01-thung-rac/kich-ban/thung-rac-smoke.mjs (ngoài `npm test`).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { maskSource } from "../scripts/source-mask-lib.mjs";
import { PERMISSION_CODES, can, type PermissionHolder } from "./shared/permissions.ts";
import { TRANG, coHien, moTrang, thanhBen } from "./shared/muc-giao-dien.ts";
import { GOI_CHINH } from "./shared/muc-giao-dien-goi.ts";
import { PAGES, PRECACHE } from "./shared/sw-policy.ts";

const tho = (tep: string): string => readFileSync(fileURLToPath(new URL(`../${tep}`, import.meta.url)), "utf8");
const doc = (tep: string): string => maskSource(tho(tep), { strings: false, comments: true });
const nguoi = (m: number): PermissionHolder => ({ id: `tap-${m}`, permissions: PERMISSION_CODES.filter((_, i) => m & (1 << i)) });

test("mục «Dữ liệu đã xoá»: hiện ở thanh bên (Thiết lập › Tài khoản & an toàn, cạnh «Nhật ký») ĐÚNG khi có ô data.restore, và trang tự mở cho đúng người đó — 4096 tập", () => {
  assert.equal(TRANG.thungRac.duong, "/thung-rac");
  let hien = 0;
  for (let m = 0; m < 1 << PERMISSION_CODES.length; m++) {
    const s = nguoi(m);
    const duoc = can(s, "data.restore");
    const muc = thanhBen({ staff: s }, "/").flatMap((g) => g.muc).find((x) => x.trang === "thungRac");
    assert.equal(muc !== undefined, duoc, s.permissions.join("+"));
    assert.equal(moTrang("thungRac", s), duoc, `moTrang ${s.permissions.join("+")}`);
    if (muc) {
      hien++;
      assert.equal(muc.nhan, "Dữ liệu đã xoá");
      assert.equal(muc.nhomGap?.nhan, "Tài khoản & an toàn");
      assert.equal(muc.href, "/thung-rac");
    }
  }
  assert.ok(hien > 0 && hien < 1 << PERMISSION_CODES.length, "chống bài rỗng: có tập thấy và tập không thấy");
  assert.ok(!coHien({ trang: "thungRac", nhan: "Dữ liệu đã xoá" }, { khungNho: { admin: true, seesAll: true, office: true, canCreate: true } }), "khung tạm không vẽ (không suy được từ bốn cờ)");
});

test("trang /thung-rac: có trong PAGES, PRECACHE (trang + gói js), build:web, đo khung (kèm số giây), đường gọi chính là route «Dữ liệu đã xoá» của máy chủ", () => {
  assert.ok(PAGES.includes("/thung-rac"));
  assert.ok(PRECACHE.includes("/thung-rac") && PRECACHE.includes("/js/thung-rac.js"));
  const kichBan = (JSON.parse(tho("package.json")) as { scripts: Record<string, string> }).scripts["build:web"]!;
  assert.match(kichBan.split("&&").find((c) => c.includes("esbuild web/login.ts"))!, /\sweb\/thung-rac\.ts\s/);
  assert.equal(GOI_CHINH.thungRac, "GET /api/orders/thung-rac");
  assert.match(tho("scripts/giao-dien/do-khung-ci.mjs"), /\{ khoa: "thung-rac", trang: "\/thung-rac", bo: "SUPER_ADMIN" \}/);
  const giay = (JSON.parse(tho("scripts/giao-dien/thoi-gian-khung.json")) as Record<string, number>)["thung-rac"];
  assert.ok(typeof giay === "number" && giay > 0, "thiếu số giây của màn mới ⇒ một mảnh đo trên GitHub dồn màn rồi treo");
  assert.ok(existsSync(fileURLToPath(new URL("../public/thung-rac.html", import.meta.url))));
  const html = tho("public/thung-rac.html");
  assert.match(html, /<meta name="apple-mobile-web-app-capable" content="yes">/);
  assert.match(html, /<title>Dữ liệu đã xoá — Island Booking System<\/title>/);
  assert.match(html, /data-khung-goc="danh-sach"/);
});

test("web/thung-rac.ts: chốt chặn trình duyệt là CHÍNH hàm của bảng mục; đọc đúng route; «Khôi phục» qua hàm dùng chung; khối «Người giữ Quyền xoá» đã chuyển sang Quản lý tài khoản (ADR-0240 Đ4)", () => {
  const src = doc("web/thung-rac.ts");
  assert.match(src, /if \(!moTrang\("thungRac", staff\)\)/);
  assert.match(src, /api<Api\.ThungRacDonResponse>\("\/api\/orders\/thung-rac"\)/);
  assert.match(src, /\/api\/orders\/\$\{encodeURIComponent\([a-z.]+\)\}\/khoi-phuc/);
  assert.match(src, /hopCoLyDo\(/);
  assert.doesNotMatch(src, /"\/api\/staff"|DATA_TRASH/, "khối «Người giữ Quyền xoá» không còn ở trang này");
  const qx = doc("web/quyen-xoa-vai-tro.ts");
  assert.match(qx, /s\.quyenXoaNguon !== null/, "khối «Người giữ Quyền xoá» lọc theo nguồn máy chủ trả (không tự suy từ mã quyền)");
  assert.match(qx, /"\/api\/staff\/quyen-xoa-theo-vai"/);
  assert.match(doc("web/staff.ts"), /dungKhoiQuyenXoa\(/);
  assert.doesNotMatch(src, /innerHTML/);
});

test("web/hop-ly-do.ts: dựng trên moBangTruot, kiểm lý do bằng CHÍNH kiemLyDoXoa của máy chủ, ô gõ có nhãn, không confirm()/alert()", () => {
  const src = doc("web/hop-ly-do.ts");
  assert.match(src, /export function hopCoLyDo\(/);
  assert.match(src, /moBangTruot\(/);
  assert.match(src, /kiemLyDoXoa\(/);
  assert.match(src, /class: "o"/, "ô gõ dùng lớp .o (16px — chống phóng to trên iPhone)");
  assert.doesNotMatch(src, /innerHTML|\bconfirm\(|\balert\(/);
  assert.doesNotMatch(doc("web/ve-kho-huy.ts"), /hop-ly-do/, "không đổi hộp huỷ của Kho vé");
});

test("hộp «Xoá» gọn (chủ 3/12): đúng MỘT câu hỏi chung CAU_HOI_XOA, không câu giải thích Thùng rác / đường dẫn; ô lý do không bắt buộc, tiêu điểm ở nút «Thôi»; «Khôi phục» vẫn bắt buộc", () => {
  const src = doc("web/order.ts");
  const hop = src.slice(src.indexOf("tieuDe: `Xoá đơn ${order.orderCode}?`"), src.indexOf("function daiThungRac"));
  assert.match(hop, /hauQua: \[CAU_HOI_XOA\],/);
  assert.match(hop, /batBuocLyDo: false,/);
  assert.match(hop, /nhanLyDo: "Lý do xoá \(không bắt buộc, không ghi số điện thoại\)"/);
  for (const cu of ["biến khỏi mọi màn hình", "sẽ hết hiệu lực cho tới khi đơn được khôi phục"]) assert.ok(!src.includes(cu), `còn câu cũ: ${cu}`);
  const khoiPhuc = src.slice(src.indexOf("function daiThungRac"));
  assert.match(khoiPhuc, /nhanLyDo: "Lý do khôi phục \(bắt buộc, không ghi số điện thoại\)"/);
  const lyDo = doc("web/hop-ly-do.ts");
  assert.match(lyDo, /batBuoc \? kiemLyDoXoa\(oLyDo\.value\) : kiemLyDoTuyChon\(oLyDo\.value\)/);
  assert.match(lyDo, /\(batBuoc \? oLyDo : giu\)\.focus\(\)/);
});

test("web/order.ts: nút «Xoá» hỏi CHÍNH quyenXoaDon; 410 → trạng thái toàn trang «da-xoa»; đơn ở Thùng rác: dải + «Khôi phục» (ô data.restore), không mời sửa đơn", () => {
  const src = doc("web/order.ts");
  assert.match(src, /quyenXoaDon\(staff!/);
  assert.match(src, /trangThaiToanTrang\("da-xoa"/);
  assert.match(src, /\.status === 410/);
  assert.match(src, /\/api\/orders\/\$\{encodeURIComponent\(order\.id\)\}\/xoa/);
  assert.match(src, /\/api\/orders\/\$\{encodeURIComponent\(order\.id\)\}\/khoi-phuc/);
  assert.match(src, /can\(staff!, "data\.restore"\)/);
  assert.match(src, /render\(order, history, canModify && !daXoaDon, handler\)/, "đơn ở Thùng rác: máy chủ vẫn trả canModify cho Toàn quyền — trang không mời sửa");
  const tt = doc("web/trang-thai-he-thong.ts");
  assert.match(tt, /"da-xoa"/);
  assert.match(tt, /CAU_DA_XOA/);
  // Vòng sửa 1 (điều phối 1/12, C8-1): «Phần đối tác» (phần tiền) vẫn hiện trên đơn ở Thùng rác, CHỈ ĐỌC — không «Ghi mức tay», «Chụp bù».
  assert.match(src, /coXemPhanDoiTac\(staff!, order\) \? h\("section", \{ class: "khoi pdt", id: "phan-doi-tac"/);
  assert.match(src, /coGhiTay: duocGhiTay\(staff!, order\) && !daXoaDon/);
});

test("vòng sửa 1: biểu mẫu sửa đơn — 410 ⇒ cả trang «Dữ liệu này đã bị xoá» (không biểu mẫu); đơn ở Thùng rác (Toàn quyền, `daXoa`) ⇒ khuôn «không sửa được» qua hàm thuần; mở màn sửa tài khoản từ ?id= một lần", () => {
  const form = doc("web/order-form.ts");
  assert.match(form, /if \(err instanceof ApiError && err\.status === 410\) return khoaToanTrang\(\{ trangCha: \{ nhan: "Đơn hàng", href: TRANG\.donHang\.duong \} \}, "da-xoa"\);/);
  assert.match(form, /const khongSua = lyDoKhongSuaBieuMau\(\{ canModify, status: order\.status, daXoa \}\);\s*if \(khongSua\) return khongSuaDuoc\(order\.id, khongSua\);/);
  assert.match(doc("web/staff.ts"), /url\.searchParams\.delete\("id"\);\s*history\.replaceState\(/, "tải lại trang Quản lý tài khoản không tự mở lại màn sửa");
});
