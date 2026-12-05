// Chữ hàng chờ phiếu đăng ký (ADR-0238 Phần 3, ruling 24 của sổ điều phối docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-3-thi-cong-nhat-ky.md): nhãn cột vai của một dòng.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHU_HANG_CHO_DK, nhanVaiHangCho } from "./dang-ky-giao-dien.ts";

test("ruling 24: dòng hàng chờ có tên vai ⇒ tên vai, kể cả phiếu có phần tổ chức", () => {
  assert.equal(nhanVaiHangCho({ tenLoai: "Công ty lữ hành", chiToChuc: false }), "Công ty lữ hành");
  assert.equal(nhanVaiHangCho({ tenLoai: "Hướng dẫn viên tự do", chiToChuc: true }), "Hướng dẫn viên tự do", "có tên thì không bao giờ thay bằng nhãn");
});

test("ruling 24: vai rỗng — nhãn «Chỉ làm cho tổ chức» CHỈ khi máy chủ nói phiếu đúng là chỉ làm cho tổ chức; phiếu cá nhân (vai trò đã xoá — ruling 21) hiện «—», không chữ mới", () => {
  assert.equal(nhanVaiHangCho({ tenLoai: "", chiToChuc: true }), CHU_HANG_CHO_DK.chiToChuc);
  assert.equal(CHU_HANG_CHO_DK.chiToChuc, "Chỉ làm cho tổ chức");
  assert.equal(nhanVaiHangCho({ tenLoai: "", chiToChuc: false }), "—");
});
