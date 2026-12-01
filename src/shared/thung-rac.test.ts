// ADR-0238 Đ1, Đ6 (kế hoạch 2026-12-01 Task 3): hằng chung của Thùng rác và luật kiểm lý do Xoá / Khôi phục — dùng CHUNG một hàm thuần với lý do huỷ vé của Kho vé.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CAU_DA_XOA, CAU_LY_DO_CO_SO, CAU_LY_DO_DO_DAI, CHU_DON_DA_XOA, HTTP_DA_XOA, LY_DO_MAX, LY_DO_MIN, MA_DA_XOA, chuMaDon, kiemLyDoXoa, maHoacNhanDaXoa } from "./thung-rac.ts";
import { chuaMaHoacSdt } from "./text-guards.ts";

test("hằng chung: mã da_xoa, HTTP 410, câu đã chốt «Dữ liệu này đã bị xoá», lý do 3–300 ký tự", () => {
  assert.equal(MA_DA_XOA, "da_xoa");
  assert.equal(HTTP_DA_XOA, 410);
  assert.equal(CAU_DA_XOA, "Dữ liệu này đã bị xoá");
  assert.equal(LY_DO_MIN, 3);
  assert.equal(LY_DO_MAX, 300);
});

test("kiemLyDoXoa: 2 ký tự (sau khi cắt trắng) → câu lỗi độ dài; 3 và 300 ký tự → hợp lệ; 301 → lỗi; không phải chuỗi → lỗi", () => {
  assert.equal(kiemLyDoXoa("ab"), CAU_LY_DO_DO_DAI);
  assert.equal(kiemLyDoXoa("   ab   "), CAU_LY_DO_DO_DAI);
  assert.equal(kiemLyDoXoa("abc"), null);
  assert.equal(kiemLyDoXoa("x".repeat(300)), null);
  assert.equal(kiemLyDoXoa("x".repeat(301)), CAU_LY_DO_DO_DAI);
  for (const v of [undefined, null, 123, {}, ["Nhập trùng"]]) assert.equal(kiemLyDoXoa(v), CAU_LY_DO_DO_DAI, String(v));
});

test("kiemLyDoXoa: lý do chứa số điện thoại (kể cả tách bằng dấu cách, chấm, gạch) hay mã vé → câu lỗi số; lý do thường (có số ngắn) → null", () => {
  for (const v of ["Khách gọi 0905123456 huỷ", "Khách gọi 0905 123 456 huỷ", "SĐT 0905.123.456", "gọi 0905-123-456", `vé TD1${"A".repeat(26)}`]) {
    assert.equal(kiemLyDoXoa(v), CAU_LY_DO_CO_SO, v);
  }
  assert.equal(kiemLyDoXoa("Nhập trùng đơn của phòng 12"), null);
  assert.equal(kiemLyDoXoa("Lập nhầm ngày 05/12"), null);
});

test("MỘT hàm thuần với Kho vé: kiemLyDoXoa chặn ĐÚNG khi chuaMaHoacSdt đúng (cùng chuỗi đã cắt trắng, đủ dài)", () => {
  for (const v of ["Khách gọi 0905123456 huỷ", "Nhập trùng đơn", "mã 12345678", "mã 123456789", `TD1${"B".repeat(26)}`, "td1-" + "c".repeat(26)]) {
    assert.equal(kiemLyDoXoa(v) === CAU_LY_DO_CO_SO, chuaMaHoacSdt(v.trim()), v);
  }
});

test("kiemLyDoXoa (vòng sửa 1, m3): lý do chứa địa chỉ email → câu lỗi; chữ có «@» mà không phải email → hợp lệ; câu lỗi nói «chỉ ghi bằng lời» (m4)", () => {
  for (const v of ["Khách gửi an.nguyen@gmail.com xin huỷ", "email: khach+1@tourdao.vn", "x@y.co"]) assert.equal(kiemLyDoXoa(v), CAU_LY_DO_CO_SO, v);
  assert.equal(kiemLyDoXoa("Khách @ quầy xin huỷ"), null);
  assert.match(CAU_LY_DO_CO_SO, /email/);
  assert.match(CAU_LY_DO_CO_SO, /chỉ ghi bằng lời\.$/);
  assert.doesNotMatch(CAU_LY_DO_CO_SO, /chữ thường/);
  // Kho vé KHÔNG đổi: hàm dùng chung vẫn không coi email là mã / số điện thoại.
  assert.equal(chuaMaHoacSdt("Khách gửi an.nguyen@gmail.com xin huỷ"), false);
});

test("chuMaDon (Task 7): đơn ở Thùng rác ⇒ «mã · Đơn đã xoá» khi có mã, chỉ «Đơn đã xoá» khi mã rỗng / null; đơn còn sống ⇒ mã, thiếu mã ⇒ «—» — không bao giờ chuỗi rỗng", () => {
  assert.equal(chuMaDon({ maDon: "TD-2612-0001", nhanDon: CHU_DON_DA_XOA }), "TD-2612-0001 · Đơn đã xoá");
  for (const maDon of ["", null, undefined]) assert.equal(chuMaDon({ maDon, nhanDon: CHU_DON_DA_XOA }), "Đơn đã xoá", String(maDon));
  assert.equal(chuMaDon({ maDon: "TD-2612-0001" }), "TD-2612-0001");
  for (const maDon of ["", null, undefined]) assert.equal(chuMaDon({ maDon }), "—", String(maDon));
});

test("maHoacNhanDaXoa (A4 đợt sửa cuối): đơn ở Thùng rác thay mã bằng «Đơn đã xoá» (một lần), giữ thứ tự; đơn còn sống giữ mã; rỗng ⇒ rỗng", () => {
  assert.deepEqual(maHoacNhanDaXoa([]), []);
  assert.deepEqual(maHoacNhanDaXoa([{ ma: "TD-1", daXoa: false }, { ma: "TD-2", daXoa: true }, { ma: "TD-3", daXoa: false }, { ma: "TD-4", daXoa: true }]), ["TD-1", CHU_DON_DA_XOA, "TD-3"]);
  assert.deepEqual(maHoacNhanDaXoa([{ ma: "TD-2", daXoa: true }]), [CHU_DON_DA_XOA], "chỉ đơn đã xoá: danh sách vẫn không rỗng (việc chặn giữ nguyên)");
});
