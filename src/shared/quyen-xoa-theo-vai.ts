// «QUYỀN XOÁ» THEO VAI TRÒ (ADR-0240, đặc tả docs/superpowers/specs/2026-12-03-quyen-xoa-theo-vai-tro.md L2, L3, L6): dấu của các CÂU CHỐT làm cả lô thất bại và hàm dịch lỗi. Thuần, không I/O.
// Khuôn câu gác của lô Xoá đơn (`DAU_CHAN_XOA` ở thung-rac.ts): `SELECT json_extract('{}', '<dấu>') WHERE <điều kiện hỏng>` — điều kiện đúng thì `json_extract` với đường dẫn hỏng NÉM LỖI,
// cả `db.batch()` lui, không dòng nào đổi. MỖI LÝ DO MỘT DẤU RIÊNG để route dịch ra đúng mã lỗi. Dấu là MỘT nguồn cho bên dựng câu (staff/repository.ts) và bên dịch lỗi (accounts/index.ts).
// Import kèm đuôi .ts (chạy trực tiếp bằng `node --test`). Test cạnh tệp: quyen-xoa-theo-vai.test.ts; câu chốt khớp câu đọc: src/modules/staff/quyen-xoa-theo-vai-cau-chot.test.ts.
import { isPermissionCode, type PermissionCode } from "./permissions.ts";
import { ROLE_CODES, effectivePermissions, type ChinhSachQuyenXoa, type RoleCode } from "./roles.ts";

export const DAU_CHAN_QUYEN_XOA = {
  /** Chính sách (hoặc, ở lô đổi công tắc, chính sách + vai + quyền + dòng cộng/bớt) đã khác bản vừa đọc ⇒ 409 `chinh_sach_da_doi`. */
  chinhSach: "chan_chinh_sach_da_doi",
  /** Nhánh gỡ Quản trị: không còn quản trị viên đang hoạt động nào khác ⇒ LAST_ADMIN (409 `account_rule`). */
  quanTriKhac: "chan_con_quan_tri_khac",
  /** Nhánh làm mất SUPER_ADMIN của tài khoản đang hoạt động: không còn Toàn quyền hoạt động nào khác ⇒ 409 `account_rule` «còn ít nhất một Toàn quyền». */
  toanQuyenKhac: "chan_con_toan_quyen_khac",
} as const;
export type LoaiChanQuyenXoa = keyof typeof DAU_CHAN_QUYEN_XOA;

/** Lỗi của lô do câu chốt nào ném (đọc dấu trong lời báo của CSDL); lỗi khác ⇒ `null` (nơi gọi ném tiếp, không nuốt lỗi thật). */
export function loaiChanQuyenXoa(e: unknown): LoaiChanQuyenXoa | null {
  const msg = e instanceof Error ? e.message : String(e);
  for (const k of Object.keys(DAU_CHAN_QUYEN_XOA) as LoaiChanQuyenXoa[]) if (msg.includes(DAU_CHAN_QUYEN_XOA[k])) return k;
  return null;
}
/** Câu chốt có dạng khuôn: dùng ở bài kiểm «câu chốt = khuôn + đúng biểu thức của câu đọc». */
export const cauChotMau = (loai: LoaiChanQuyenXoa, dieuKienHong: string): string => `SELECT json_extract('{}', '${DAU_CHAN_QUYEN_XOA[loai]}') WHERE ${dieuKienHong}`;

// ---- Phần thuần của lệnh đổi công tắc (L2) và xem trước (L3): CÙNG MỘT hàm cho hai route ----------------------------------------------------------------
export interface TaiKhoanCongTac { id: string; active: boolean; roles: RoleCode[]; permissions: PermissionCode[]; adds: PermissionCode[]; removes: PermissionCode[] }
interface HangDoc { id: string; active: number; vai: string; quyen: string; cong: string; bot: string }
const tach = (v: string): string[] => (v === "" ? [] : v.split(","));
/** Một hàng của câu chọn tài khoản → đầu vào L1 (mã lạ bị bỏ, như `parsePermissions` / `accountRoleCodes`). */
export const taiKhoanTuHang = (h: HangDoc): TaiKhoanCongTac => ({
  id: h.id, active: h.active === 1,
  roles: ROLE_CODES.filter((c) => tach(h.vai).includes(c)), permissions: tach(h.quyen).filter(isPermissionCode), adds: tach(h.cong).filter(isPermissionCode), removes: tach(h.bot).filter(isPermissionCode),
});
const coXoaTheoLuat = (t: TaiKhoanCongTac, cs: ChinhSachQuyenXoa): boolean => effectivePermissions(t.roles, t, cs).permissions.includes("DATA_TRASH");
/**
 * Ai CÓ THÊM, ai MẤT «Quyền xoá» khi chính sách đổi từ `cu` sang `moi`: so kết quả L1 của hai chính sách trên cùng đầu vào (không so với quyền đang mở — dữ liệu lệch tay không bị «sửa lén»).
 * Mã lạ bị loại ở `isRoleCode`. Tài khoản đang ngưng cũng tính (đặc tả L2).
 */
export function tinhDoiCongTac(taiKhoan: readonly TaiKhoanCongTac[], cu: ChinhSachQuyenXoa, moi: ChinhSachQuyenXoa): { coThem: TaiKhoanCongTac[]; matDi: TaiKhoanCongTac[] } {
  const coThem: TaiKhoanCongTac[] = [];
  const matDi: TaiKhoanCongTac[] = [];
  for (const t of taiKhoan) {
    const truoc = coXoaTheoLuat(t, cu);
    const sau = coXoaTheoLuat(t, moi);
    if (!truoc && sau) coThem.push(t);
    else if (truoc && !sau) matDi.push(t);
  }
  return { coThem, matDi };
}
