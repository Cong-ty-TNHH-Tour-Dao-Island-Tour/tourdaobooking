// ADR-0238 Đ3, Đ4 (kế hoạch 2026-12-01 Task 3): quyền xoá đơn là MỘT hàm thuần hỏi bảng quyền hai lần (ô `data.trash`, rồi ô `order.modify` đúng phạm vi), rồi luật «đơn đã có tiền
// chỉ Toàn quyền» (ô `data.restore` — không viết cứng mã quyền). Thứ tự xét cố định: khong_co_quyen_xoa → ngoai_pham_vi → don_co_tien.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CAU_TU_CHOI_XOA, quyenXoaDon } from "./quyen-xoa.ts";
import type { PermissionCode } from "./permissions.ts";

const ai = (id: string, ...permissions: PermissionCode[]) => ({ id, permissions });
const don = (ownerId: string, v: { assigned?: boolean; coTien?: boolean } = {}) => ({ ownerId, assigned: v.assigned ?? false, coTien: v.coTien ?? false });

test("Quản trị có «Quyền xoá» + đơn chưa có tiền (của người khác) → được", () => {
  assert.deepEqual(quyenXoaDon(ai("qt", "ADMIN", "DATA_TRASH"), don("khac")), { duoc: true });
});

test("Quản trị KHÔNG có «Quyền xoá» → khong_co_quyen_xoa (kể cả đơn của mình)", () => {
  assert.deepEqual(quyenXoaDon(ai("qt", "ADMIN"), don("qt")), { duoc: false, ma: "khong_co_quyen_xoa" });
});

test("Kế toán có «Quyền xoá» → ngoai_pham_vi (ô order.modify của Kế toán là none)", () => {
  assert.deepEqual(quyenXoaDon(ai("kt", "ACCOUNTING", "DATA_TRASH"), don("kt")), { duoc: false, ma: "ngoai_pham_vi" });
});

test("Quản lý bán hàng có «Quyền xoá»: đơn người khác không được giao → ngoai_pham_vi; đơn của mình → được; đơn mình đang phụ trách → được", () => {
  const ql = ai("ql", "SALES", "SALES_MANAGER", "DATA_TRASH");
  assert.deepEqual(quyenXoaDon(ql, don("khac")), { duoc: false, ma: "ngoai_pham_vi" });
  assert.deepEqual(quyenXoaDon(ql, don("ql")), { duoc: true });
  assert.deepEqual(quyenXoaDon(ql, don("khac", { assigned: true })), { duoc: true });
});

test("đơn đã có tiền với người có «Quyền xoá» (không phải Toàn quyền) → don_co_tien; Toàn quyền + đơn có tiền → được", () => {
  assert.deepEqual(quyenXoaDon(ai("qt", "ADMIN", "DATA_TRASH"), don("khac", { coTien: true })), { duoc: false, ma: "don_co_tien" });
  assert.deepEqual(quyenXoaDon(ai("ql", "SALES", "SALES_MANAGER", "DATA_TRASH"), don("ql", { coTien: true })), { duoc: false, ma: "don_co_tien" });
  assert.deepEqual(quyenXoaDon(ai("tq", "SUPER_ADMIN"), don("khac", { coTien: true })), { duoc: true });
});

test("thứ tự xét: thiếu mã thắng ngoài phạm vi thắng có tiền", () => {
  assert.deepEqual(quyenXoaDon(ai("kt", "ACCOUNTING"), don("khac", { coTien: true })), { duoc: false, ma: "khong_co_quyen_xoa" });
  assert.deepEqual(quyenXoaDon(ai("kt", "ACCOUNTING", "DATA_TRASH"), don("khac", { coTien: true })), { duoc: false, ma: "ngoai_pham_vi" });
});

test("«Quyền xoá» một mình (dữ liệu sai luật kéo theo) không xoá được gì; mọi vai không mã (Bán hàng, HDV, Đối tác, Nhân sự…) → khong_co_quyen_xoa", () => {
  assert.deepEqual(quyenXoaDon(ai("x", "DATA_TRASH"), don("x")), { duoc: false, ma: "ngoai_pham_vi" });
  for (const p of ["SALES", "FIELD", "PARTNER", "INTERN", "HR", "DRIVER", "DRIVER_PARTNER", "SALES_MANAGER"] as PermissionCode[]) {
    assert.deepEqual(quyenXoaDon(ai("x", p), don("x", { assigned: true })), { duoc: false, ma: "khong_co_quyen_xoa" }, p);
  }
});

test("mỗi mã từ chối có câu tiếng Việt nói rõ lý do (không lộ mã thô)", () => {
  for (const [ma, cau] of Object.entries(CAU_TU_CHOI_XOA)) {
    assert.ok(cau.length >= 20, ma);
    assert.doesNotMatch(cau, /[a-z]+_[a-z]+|DATA_TRASH/, ma);
  }
  assert.match(CAU_TU_CHOI_XOA.khong_co_quyen_xoa, /Quyền xoá/);
  assert.match(CAU_TU_CHOI_XOA.don_co_tien, /Toàn quyền/);
});
