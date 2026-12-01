// SỔ GIỮ DÒNG CỦA ĐƠN ĐÃ XOÁ (ADR-0165 Đ2–Đ3, ADR-0238 Đ1 — Task 5 kế hoạch 2026-12-01): mọi hàng chờ, danh sách của sổ (khoản chờ xác nhận, khoản thu chưa rõ người thu, khoản
// nộp chờ, yêu cầu điều chỉnh, phân định, dòng tự ghi chờ soát, Sổ cọc, bảng kiểm khoá tháng, hàng chờ dọn kho ảnh biên lai) KHÔNG lọc dòng — dòng của đơn đang ở Thùng rác
// mang thêm nhãn «Đơn đã xoá» (`nhanDon`) thay tên đơn; số giữ nguyên. Hàm này giữ mã đơn (nhân viên nội bộ thấy kèm mã — ADR-0165 Đ3); route nào tài khoản giữ quyền Đối tác
// (kể cả tài khoản lai Bán hàng + Đối tác) vào được thì ROUTE phải bỏ mã đơn / id của dòng có nhãn: «Sổ của tôi» (`boMaDonDaXoa`), «Phân định của tôi». Các route văn phòng còn lại chặn
// tài khoản giữ quyền Đối tác (`holdsPartner`) hoặc chỉ mở cho ô của Kế toán / Toàn quyền.
// Trạng thái đã xoá đọc qua hàm công bố của orders (`locDonConSong` — view công bố, billing không đọc bảng ord_*): một truy vấn cho cả danh sách.
import { locDonConSong } from "../orders";
import { CHU_DON_DA_XOA } from "../../shared/thung-rac";

/** Trong các mã đơn (bỏ null), các đơn ĐANG ở Thùng rác. Dòng sổ luôn trỏ đơn có thật (khoá ngoại) nên «có thật mà không còn sống» = đã xoá. Rỗng ⇒ không truy vấn. */
export async function donDaXoaTrong(db: D1Database, orderIds: readonly (string | null | undefined)[]): Promise<Set<string>> {
  const ids = [...new Set(orderIds.filter((x): x is string => typeof x === "string"))];
  if (ids.length === 0) return new Set();
  const song = await locDonConSong(db, ids);
  return new Set(ids.filter((id) => !song.has(id)));
}

/** Phần thêm vào một dòng của sổ: `{ nhanDon: "Đơn đã xoá" }` khi đơn của dòng đang ở Thùng rác, ngược lại không thêm gì (thân của đơn còn sống không đổi). */
export const nhanDonDaXoa = (daXoa: ReadonlySet<string>, orderId: string | null | undefined): { nhanDon?: string } =>
  orderId && daXoa.has(orderId) ? { nhanDon: CHU_DON_DA_XOA } : {};
