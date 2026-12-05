// THÙNG RÁC CỦA CẤU HÌNH (ADR-0238 Phần 3; kế hoạch docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-3-cau-hinh.md): phần chung THUẦN của lệnh Xoá / Khôi phục cấu hình và của cổng ghi
// `ctx.chanGhiCauHinhDaXoa` (ruling 1). Task 2 dựng phần DỊCH VỤ; Task 3 thêm loại đối tác, cấp, mức vào `LoaiCauHinhXoa` (mỗi loại thêm một khoá ở mọi bảng `Record` dưới — typecheck
// ép đủ; gốc lắp ráp `src/index.ts` rẽ nhánh theo loại, loại chưa dựng ⇒ ném ⇒ 503, từ chối kín).
// Mã chặn «còn vướng» (`DAU_VUONG_XOA`, `CAU_VUONG_XOA`) ở src/shared/thung-rac-ho-so.ts (tiền tố dv_ cho dịch vụ) — dùng lại `loaiVuongXoa`, `vuongTuDem`, `thanVuongXoa`, `vuongSauGac`.
// KHÔNG thêm gì vào src/shared/thung-rac.ts: tệp đó nằm trong gói trang Đơn hàng (trần dư 0 byte). Import kèm đuôi .ts. Test cạnh tệp: thung-rac-cau-hinh.test.ts.

/** Loại cấu hình xoá được. Task 3 mở rộng (loại đối tác, cấp, mức). */
export type LoaiCauHinhXoa = "dich_vu";

/**
 * Câu 503 của cổng ghi `ctx.chanGhiCauHinhDaXoa` khi không đọc được Thùng rác (hàm tiêm thiếu / đọc lỗi / loại chưa dựng) — từ chối kín, không đoán «còn sống» (khuôn `CAU_CHUA_KIEM_HO_SO`).
 * CHỜ CHỦ CHỌN — khai bảng tham chiếu «Câu báo của lệnh Xoá và Khôi phục dịch vụ».
 */
export const CAU_CHUA_KIEM_CAU_HINH: Readonly<Record<LoaiCauHinhXoa, string>> = {
  dich_vu: "Chưa kiểm được dịch vụ này. Thử lại sau ít phút.",
};

/**
 * Lời báo của trigger «đã tắt mới vào được Thùng rác» (ruling 11; migration 0199 mục (3), `xoa_dv_trash_chua_tat`): KHÁC «da_xoa: » — lệnh Xoá dịch sang 409 «chưa ngừng bán», không giả
 * «đã xoá». Chỉ vấp khi đua (route kiểm trước bằng cùng định nghĩa `daNgungBan`).
 */
export const laLoiChuaTat = (e: unknown): boolean => /\bchua_tat:/.test(e instanceof Error ? e.message : String(e));

/**
 * «Đã ngừng bán» của dịch vụ — điều kiện bắt buộc để xoá (kế hoạch «Đã tắt là điều kiện bắt buộc»): CÓ dòng ghi đè với `hidden = 1`. Không dùng «không hiện» (`visible`): dịch vụ chỉ rời Sheet
 * mà chưa ngừng bán vẫn 409 — khôi phục xong dòng quay lại Sheet là bán ngay. CÙNG định nghĩa với trigger `xoa_dv_trash_chua_tat` (bài src/thung-rac-dich-vu.test.ts canh hai chiều).
 */
export const daNgungBan = (dv: { override: { hidden: boolean } | null }): boolean => dv.override?.hidden === true;

/** Mã máy và câu 409 khi dịch vụ chưa ngừng bán. CHỜ CHỦ CHỌN — khai bảng tham chiếu. */
export const MA_CHUA_NGUNG_BAN = "chua_ngung_ban";
export const CAU_DICH_VU_CHUA_NGUNG_BAN = "Dịch vụ này đang bán. Hãy «Ngừng bán» trước rồi mới xoá.";
/** Lệnh Khôi phục dịch vụ không có dòng mở (đã khôi phục / chưa từng xoá). CHỜ CHỦ CHỌN. */
export const CAU_DICH_VU_KHONG_O_THUNG_RAC = "Dịch vụ này không còn trong dữ liệu đã xoá (có thể vừa được khôi phục). Tải lại để xem.";
