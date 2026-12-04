// ADR-0238 Phần 2 (Task 7 Bước 1; Đ6 «lọc theo loại», còn thiếu từ Phần 1): phần thuần của giao diện «Xoá» hồ sơ / tài khoản và trang «Dữ liệu đã xoá».
import { test } from "node:test";
import assert from "node:assert/strict";
import type { PermissionCode } from "./permissions.ts";
import { CHU_KHONG_NEU_LY_DO } from "./thung-rac.ts";
import { LOAI_DA_XOA, NHAN_LOAI_DA_XOA, cachXoaHoSo, chuLyDoDaXoa, hienKhoiDaXoa, locDaXoaHopLe, nhanKieuHoSo, nutLocDaXoa } from "./du-lieu-da-xoa-hien-thi.ts";

const ai = (id: string, ...permissions: PermissionCode[]) => ({ id, permissions });
const hs = (v: { ganTaiKhoan?: boolean; congTyChu?: boolean; daGop?: boolean } = {}) => ({ ganTaiKhoan: v.ganTaiKhoan ?? false, congTyChu: v.congTyChu ?? false, daGop: v.daGop ?? false });

test("ba loại theo thứ tự trang (Đơn hàng, Hồ sơ, Tài khoản); nhãn tiếng Việt, không mã thô", () => {
  assert.deepEqual([...LOAI_DA_XOA], ["don", "ho_so", "tai_khoan"]);
  assert.deepEqual(LOAI_DA_XOA.map((l) => NHAN_LOAI_DA_XOA[l]), ["Đơn hàng", "Hồ sơ", "Tài khoản"]);
});

test("nút lọc: «Tất cả» đứng đầu, rồi từng loại; số đếm chỉ hiện khi đã biết (null / thiếu = chưa tải xong)", () => {
  assert.deepEqual(nutLocDaXoa({}), [
    { khoa: "tat-ca", nhan: "Tất cả" },
    { khoa: "don", nhan: "Đơn hàng" },
    { khoa: "ho_so", nhan: "Hồ sơ" },
    { khoa: "tai_khoan", nhan: "Tài khoản" },
  ]);
  assert.deepEqual(nutLocDaXoa({ don: 3, ho_so: 0, tai_khoan: null }).map((n) => n.nhan), ["Tất cả", "Đơn hàng (3)", "Hồ sơ (0)", "Tài khoản"]);
});

test("khối hiện theo lọc: «Tất cả» hiện mọi khối; chọn một loại chỉ hiện đúng khối đó", () => {
  for (const l of LOAI_DA_XOA) assert.equal(hienKhoiDaXoa("tat-ca", l), true, l);
  assert.equal(hienKhoiDaXoa("ho_so", "ho_so"), true);
  assert.equal(hienKhoiDaXoa("ho_so", "don"), false);
  assert.equal(hienKhoiDaXoa("ho_so", "tai_khoan"), false);
  assert.equal(hienKhoiDaXoa("tai_khoan", "tai_khoan"), true);
  assert.equal(hienKhoiDaXoa("don", "ho_so"), false);
});

test("lọc đọc từ địa chỉ (?loai=): chỉ nhận đúng một khoá đã biết; lạ / thiếu ⇒ «Tất cả»", () => {
  assert.equal(locDaXoaHopLe("ho_so"), "ho_so");
  assert.equal(locDaXoaHopLe("tai_khoan"), "tai_khoan");
  assert.equal(locDaXoaHopLe("don"), "don");
  assert.equal(locDaXoaHopLe("tat-ca"), "tat-ca");
  for (const la of [null, undefined, "", "HO_SO", "xoa", "constructor", "__proto__"]) assert.equal(locDaXoaHopLe(la), "tat-ca", String(la));
});

test("lý do: null (người xoá để trống — 0198 nhận NULL) ⇒ «Không nêu lý do»; có chữ thì giữ nguyên", () => {
  assert.equal(chuLyDoDaXoa(null), CHU_KHONG_NEU_LY_DO);
  assert.equal(chuLyDoDaXoa("Nhập trùng"), "Nhập trùng");
});

test("kiểu hồ sơ: Cá nhân / Tổ chức; mã lạ không bao giờ lộ ra (chuỗi rỗng)", () => {
  assert.equal(nhanKieuHoSo("PERSON"), "Cá nhân");
  assert.equal(nhanKieuHoSo("ORGANIZATION"), "Tổ chức");
  assert.equal(nhanKieuHoSo("KHAC"), "");
});

test("nút «Xoá» ở màn hồ sơ: hiện ĐÚNG khi CHÍNH hàm quyenXoaHoSo của máy chủ cho phép", () => {
  assert.equal(cachXoaHoSo(ai("qt", "ADMIN", "DATA_TRASH"), hs()), "xoa");
  assert.equal(cachXoaHoSo(ai("kt", "ACCOUNTING", "DATA_TRASH"), hs()), "xoa", "Kế toán có party.write");
  assert.equal(cachXoaHoSo(ai("tq", "SUPER_ADMIN"), hs()), "xoa", "Toàn quyền");
  assert.equal(cachXoaHoSo(ai("qt", "ADMIN"), hs()), null, "thiếu «Quyền xoá»");
  assert.equal(cachXoaHoSo(ai("hr", "HR", "DATA_TRASH"), hs()), null, "không có party.write ⇒ ngoài phạm vi");
  assert.equal(cachXoaHoSo(ai("qt", "ADMIN", "DATA_TRASH"), hs({ congTyChu: true })), null, "hồ sơ công ty chủ");
  assert.equal(cachXoaHoSo(ai("qt", "ADMIN", "DATA_TRASH"), hs({ daGop: true })), null, "hồ sơ đã gộp vào hồ sơ khác");
});

test("hồ sơ gắn tài khoản: thay nút «Xoá» bằng lối sang Quản lý tài khoản — chỉ khi người xem mở được trang đó (ô account.view); không thì không hiện gì", () => {
  assert.equal(cachXoaHoSo(ai("qt", "ADMIN", "DATA_TRASH"), hs({ ganTaiKhoan: true })), "sang-tai-khoan");
  assert.equal(cachXoaHoSo(ai("tq", "SUPER_ADMIN"), hs({ ganTaiKhoan: true })), "sang-tai-khoan");
  assert.equal(cachXoaHoSo(ai("kt", "ACCOUNTING", "DATA_TRASH"), hs({ ganTaiKhoan: true })), null, "Kế toán không vào được Quản lý tài khoản");
  assert.equal(cachXoaHoSo(ai("qt", "ADMIN"), hs({ ganTaiKhoan: true })), null, "thiếu «Quyền xoá»: không mời sang");
  assert.equal(cachXoaHoSo(ai("tq", "SUPER_ADMIN"), hs({ ganTaiKhoan: true, congTyChu: true })), null, "công ty chủ xét TRƯỚC gắn tài khoản (thứ tự của quyenXoaHoSo)");
});
