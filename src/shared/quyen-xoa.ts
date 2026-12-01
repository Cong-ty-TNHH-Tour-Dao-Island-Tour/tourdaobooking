// QUYỀN XOÁ (ADR-0238 Đ3, Đ4): MỘT hàm thuần cho mọi route xoá của một loại bản ghi — có tên trong `GUARDS` của src/route-write-guard.test.ts (luật ROUTE_XOA: mọi route
// đường kết thúc `/xoa` phải hỏi hàm `quyenXoa…` và dùng kết quả). Giao diện ẩn / hiện nút bằng CHÍNH hàm này; máy chủ luôn hỏi lại.
// Đợt 1 Phần 1: chỉ đơn hàng. Hồ sơ, tài khoản, cấu hình (Phần 2) thêm hàm `quyenXoa<Loại>` cạnh hàm này.
// Bốn điều kiện của Đ3: (i) ô `data.trash`; (ii) ô quản lý loại bản ghi, ĐÚNG phạm vi — hai lần hỏi cùng một bảng quyền; (iii), (iv) điều kiện dữ liệu của ADR-0164 Đ2 (khách trên
// chuyến, vé đã cấp) do route xét SAU hàm này vì cần đọc CSDL; luật «đơn đã có tiền chỉ Toàn quyền» (Đ4) xét ở đây, «là Toàn quyền» = có ô `data.restore` (không viết cứng mã).
// Thuần, không I/O. Import kèm đuôi .ts. Test cạnh tệp: quyen-xoa.test.ts.
import { can, type PermissionHolder } from "./permissions.ts";

export type MaTuChoiXoa = "khong_co_quyen_xoa" | "ngoai_pham_vi" | "don_co_tien";
export type KetQuaQuyenXoa = { duoc: true } | { duoc: false; ma: MaTuChoiXoa };

/** Câu từ chối nói rõ lý do (tiêu chí 6) — một nguồn cho máy chủ (403) và giao diện (hộp báo). Tên «Quyền xoá», «Toàn quyền» theo bảng tham chiếu (ADR-0238 «Tên gọi», C4). */
export const CAU_TU_CHOI_XOA: Readonly<Record<MaTuChoiXoa, string>> = {
  khong_co_quyen_xoa: "Bạn chưa có «Quyền xoá». Chỉ Toàn quyền cấp được quyền này.",
  ngoai_pham_vi: "Đơn này ngoài phạm vi bạn được xoá: bạn chỉ xoá được đơn mình được sửa.",
  don_co_tien: "Đơn đã có tiền nên chỉ Toàn quyền xoá được. Hãy nhờ Toàn quyền.",
};

/**
 * Đ4: luật «đơn đã có tiền chỉ Toàn quyền xoá» ÁP cho người này (không có ô `data.restore`). MỘT định nghĩa cho `quyenXoaDon` và cho route Xoá (thêm câu gác tiền vào lô đúng khi luật áp —
 * vòng sửa 1, I-1, đóng rủi ro M19).
 */
export const luatDonCoTienApCho = (who: PermissionHolder): boolean => !can(who, "data.restore");

/**
 * Người gọi có được đưa đơn vào Thùng rác không. `ownerId` = người lập (`orders.staff_id`); `assigned` = đang là người phụ trách đơn (`ctx.isAssigned` — Bán hàng phụ trách KHÔNG tính:
 * ô `order.modify` không thuộc danh sách trắng ADR-0142); `coTien` = đơn đã từng có dòng tiền (billing) hoặc lời khai đặt cọc > 0 — đọc lỗi thì route truyền `true` (từ chối kín).
 * Thứ tự xét CỐ ĐỊNH: `data.trash` → `order.modify` đúng phạm vi → `coTien && !data.restore`.
 */
export function quyenXoaDon(who: PermissionHolder, don: { ownerId: string; assigned: boolean; coTien: boolean }): KetQuaQuyenXoa {
  if (!can(who, "data.trash")) return { duoc: false, ma: "khong_co_quyen_xoa" };
  if (!can(who, "order.modify", { ownerId: don.ownerId, assigned: don.assigned })) return { duoc: false, ma: "ngoai_pham_vi" };
  if (don.coTien && luatDonCoTienApCho(who)) return { duoc: false, ma: "don_co_tien" };
  return { duoc: true };
}
