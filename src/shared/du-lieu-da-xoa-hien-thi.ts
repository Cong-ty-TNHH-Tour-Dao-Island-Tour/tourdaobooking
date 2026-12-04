// GIAO DIỆN «XOÁ» HỒ SƠ / TÀI KHOẢN VÀ TRANG «DỮ LIỆU ĐÃ XOÁ» (ADR-0238 Phần 2, Task 7 Bước 1; ADR-0238 Đ6 «lọc theo loại»; ADR-0240 Đ4 tên trang): phần thuần dùng ở web/parties.ts,
// web/thung-rac.ts. Thuần, không I/O. Import kèm đuôi .ts. Test cạnh tệp: du-lieu-da-xoa-hien-thi.test.ts.
// Tệp riêng, không gộp vào thung-rac.ts / thung-rac-ho-so.ts: giữ các tệp đó gọn cho gói trang khác; trang Đơn hàng (trần dư 0 byte) không nạp tệp này.
// Chữ người dùng thấy (nhãn lọc, kiểu hồ sơ): tên khái niệm có sẵn ở bảng tham chiếu («Đơn hàng», «Hồ sơ», «Tài khoản», «Cá nhân», «Tổ chức», «Tất cả»).
import { can, type PermissionHolder } from "./permissions.ts";
import { quyenXoaHoSo } from "./quyen-xoa.ts";
import { CHU_KHONG_NEU_LY_DO } from "./thung-rac.ts";

/** Ba loại bản ghi của trang, đúng thứ tự khối trên trang. */
export const LOAI_DA_XOA = ["don", "ho_so", "tai_khoan"] as const;
export type LoaiDaXoa = (typeof LOAI_DA_XOA)[number];
export const NHAN_LOAI_DA_XOA: Readonly<Record<LoaiDaXoa, string>> = { don: "Đơn hàng", ho_so: "Hồ sơ", tai_khoan: "Tài khoản" };
export type LocDaXoa = "tat-ca" | LoaiDaXoa;

/** Hàng nút lọc: «Tất cả» rồi từng loại; số đếm chỉ hiện khi khối đó đã tải xong (null / thiếu = chưa biết, không đoán 0). */
export function nutLocDaXoa(dem: Partial<Record<LoaiDaXoa, number | null>>): { khoa: LocDaXoa; nhan: string }[] {
  return [
    { khoa: "tat-ca", nhan: "Tất cả" },
    ...LOAI_DA_XOA.map((l) => {
      const n = dem[l];
      return { khoa: l, nhan: typeof n === "number" ? `${NHAN_LOAI_DA_XOA[l]} (${n})` : NHAN_LOAI_DA_XOA[l] };
    }),
  ];
}

/** Khối của loại `loai` hiện khi lọc «Tất cả» hoặc đúng loại đó. */
export const hienKhoiDaXoa = (loc: LocDaXoa, loai: LoaiDaXoa): boolean => loc === "tat-ca" || loc === loai;

/** Lọc đọc từ địa chỉ (`?loai=`): chỉ nhận khoá đã biết (so từng chữ, không tra thuộc tính đối tượng); lạ / thiếu ⇒ «Tất cả». */
export const locDaXoaHopLe = (x: unknown): LocDaXoa => (x === "tat-ca" || (LOAI_DA_XOA as readonly unknown[]).includes(x) ? (x as LocDaXoa) : "tat-ca");

/** Lý do của một dòng: người xoá để trống (cột `reason` NULL — 0198) ⇒ «Không nêu lý do», cùng chữ với Thùng rác đơn và nhật ký. */
export const chuLyDoDaXoa = (lyDo: string | null): string => lyDo ?? CHU_KHONG_NEU_LY_DO;

/** Kiểu hồ sơ (`party_kind`) bằng lời; mã lạ ⇒ chuỗi rỗng (không bao giờ lộ mã thô). */
export const nhanKieuHoSo = (loai: string): string => (loai === "PERSON" ? "Cá nhân" : loai === "ORGANIZATION" ? "Tổ chức" : "");

/**
 * Màn hồ sơ (web/parties.ts) đặt gì ở chỗ nút «Xoá»: `"xoa"` khi CHÍNH hàm quyền của máy chủ (`quyenXoaHoSo`) cho phép; `"sang-tai-khoan"` khi hàm từ chối VÌ hồ sơ gắn tài khoản (hồ sơ đó chỉ
 * xoá qua lệnh xoá tài khoản — máy chủ trả 409 dẫn sang) VÀ người xem mở được Quản lý tài khoản (ô `account.view` — cùng ô chốt trang đó); còn lại `null` (không hiện gì). Máy chủ luôn hỏi lại.
 */
export function cachXoaHoSo(who: PermissionHolder, hs: { ganTaiKhoan: boolean; congTyChu: boolean; daGop: boolean }): "xoa" | "sang-tai-khoan" | null {
  const q = quyenXoaHoSo(who, hs);
  if (q.duoc) return "xoa";
  return q.ma === "ho_so_gan_tai_khoan" && can(who, "account.view") ? "sang-tai-khoan" : null;
}
