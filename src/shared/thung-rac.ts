// THÙNG RÁC (ADR-0238 Đ1, Đ6; tên chủ chọn 2026-12-01 — mục «Tên gọi»): hằng dùng chung máy chủ ↔ giao diện và luật kiểm lý do Xoá / Khôi phục. Thuần, không I/O.
// «Xoá» = đặt bản ghi vào Thùng rác (không dòng nghiệp vụ nào bị xoá hay sửa — HC 5.5); chỉ Toàn quyền thấy ở trang «Thùng rác» và «Khôi phục».
// Trigger của CSDL báo «da_xoa: …» khi có lệnh ghi vào bản ghi đã xoá (migration 0196); router (src/shared/router.ts) dịch thành HTTP_DA_XOA + CAU_DA_XOA.
// Import kèm đuôi .ts (chạy trực tiếp bằng `node --test`). Test cạnh tệp: thung-rac.test.ts.
import { chuaMaHoacSdt } from "./text-guards.ts";

/** Mã lỗi máy (không bao giờ hiện cho người dùng): bản ghi đã ở Thùng rác. */
export const MA_DA_XOA = "da_xoa";
/** Mở đường dẫn / ghi vào bản ghi đã xoá: 410 (Gone). Xoá lần hai cùng một đơn: 409 cùng mã (lệnh xung đột, không phải mở đường dẫn). */
export const HTTP_DA_XOA = 410;
/** Câu chủ đã chốt (ADR-0238 «Tên gọi»): người không phải Toàn quyền mở đường dẫn của bản ghi đã xoá chỉ thấy câu này, không nội dung. */
export const CAU_DA_XOA = "Dữ liệu này đã bị xoá";

/** Độ dài lý do Xoá / Khôi phục, tính sau khi cắt khoảng trắng hai đầu. */
export const LY_DO_MIN = 3;
export const LY_DO_MAX = 300;
export const CAU_LY_DO_DO_DAI = `Hãy ghi lý do (từ ${LY_DO_MIN} đến ${LY_DO_MAX} ký tự).`;
/** Lý do vào nhật ký chỉ-thêm (HC 5.12, 5.20): không được mang số điện thoại, mã vé, dãy số dài — chặn hẳn, không che rồi ghi. */
export const CAU_LY_DO_CO_SO = "Lý do không được chứa số điện thoại, mã vé hay dãy số dài — chỉ ghi chữ thường.";

/**
 * Kiểm lý do Xoá / Khôi phục: câu lỗi tiếng Việt, hoặc `null` khi hợp lệ. Dùng CHUNG một hàm thuần với lý do huỷ vé của Kho vé (`chuaMaHoacSdt`, src/shared/text-guards.ts —
 * kế hoạch 2026-12-01 Task 3, quyết định Q13). Máy chủ lưu bản đã cắt trắng.
 */
export function kiemLyDoXoa(lyDo: unknown): string | null {
  const chu = typeof lyDo === "string" ? lyDo.trim() : "";
  if (chu.length < LY_DO_MIN || chu.length > LY_DO_MAX) return CAU_LY_DO_DO_DAI;
  if (chuaMaHoacSdt(chu)) return CAU_LY_DO_CO_SO;
  return null;
}
