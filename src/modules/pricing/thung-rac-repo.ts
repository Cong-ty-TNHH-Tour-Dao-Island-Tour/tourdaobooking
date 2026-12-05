// TỆP SQL NGHIÊM của pricing cho XOÁ CẤU HÌNH BẢNG HOA HỒNG (ADR-0238 Phần 3, Task 3; migration 0199 — bảng prc_rate_tier_trash, prc_commission_rule_trash và view của chúng; dấu của
// VAI TRÒ ở parties — pty_role_type_trash, đọc qua view công bố v_pty_role_type_trash). Mọi câu qua `defineSql` (câu TĨNH, tham số ?N, bài EXPLAIN — STRICT của src/architecture.test.ts).
// Hai phần: (1) điều kiện chặn Xoá «không còn gì đang áp theo» — mỗi điều kiện MỘT hằng biểu thức, câu đếm và câu gác dựng từ CÙNG hằng (bài so đôi src/thung-rac-ho-so-cau-gac.test.ts);
// (2) câu ghi / đọc Thùng rác của cấp và mức. Câu ghi trả CHƯA CHẠY — route ghép nhật ký vào cùng lô. Import kèm đuôi .ts (bài kiểm kiến trúc nạp tệp này thẳng bằng Node).
import { defineSql } from "../../shared/sql-registry.ts";
import { cauDemVuongMau, gacTuDem } from "../../shared/thung-rac-ho-so.ts";
import { DAU_LOAI_CON_HUONG } from "../../shared/thung-rac-cau-hinh.ts";
import { HIEU_LUC } from "./repository.ts";

// ---- Điều kiện chặn XOÁ VAI TRÒ — phần của pricing (kế hoạch «không còn gì đang áp theo»: mức, gắn cấp mặc định, chính sách đăng ký). ?1 = mã vai trò, ?2 = hôm nay (ngày Việt Nam),
// ?3 = bây giờ (ISO). «Còn hiệu lực hoặc sắp áp» = CÙNG vế của điều kiện Xoá hồ sơ / dịch vụ (chưa huỷ, ngày cuối chưa qua — `DEM_MUC_THEO_DICH_VU`). CHỈ gốc lắp ráp gọi.
export const DEM_MUC_THEO_LOAI = `(SELECT count(*) FROM prc_commission_rule r WHERE r.target_role_code = ?1 AND r.voided_at IS NULL
     AND (r.valid_to_date IS NULL OR r.valid_to_date >= ?2))`;
/** Gắn vai trò ↔ cấp (cấp mặc định của vai trò) chưa huỷ, ngày cuối chưa qua — kể cả gắn SẮP có hiệu lực (ruling 5; cùng vế `dangSap` của số «soLoai»). */
export const DEM_GAN_CAP_THEO_LOAI = `(SELECT count(*) FROM prc_role_tier g WHERE g.role_type_code = ?1 AND g.voided_at IS NULL
     AND (g.valid_to_date IS NULL OR g.valid_to_date >= ?2))`;
/**
 * «Cấp cho đối tác tự đăng ký» (ADR-0209) của vai trò: dòng chính sách ĐANG hiệu lực (đoạn `HIEU_LUC` — một định nghĩa với lô duyệt) hoặc dòng đặt cho tương lai, có cấp (khác «Theo cấp của
 * vai trò»). Bảng chỉ-thêm: đếm lịch sử thì vai trò không bao giờ xoá được.
 */
export const DEM_CAP_TU_DANG_KY_THEO_LOAI = `(SELECT count(*) FROM prc_signup_tier_policy p WHERE p.role_type_code = ?1 AND p.tier_code IS NOT NULL
     AND (p.valid_from_at > ?3 OR p.id = ${HIEU_LUC("?1", "?3")}))`;
const VUONG_LOAI = defineSql("pricing", "xoa_loai_vuong",
  cauDemVuongMau([["ld_muc_hoa_hong", DEM_MUC_THEO_LOAI], ["ld_gan_cap", DEM_GAN_CAP_THEO_LOAI], ["ld_cap_tu_dang_ky", DEM_CAP_TU_DANG_KY_THEO_LOAI]]));
const GAC_LOAI_MUC = defineSql("pricing", "xoa_loai_gac_muc", gacTuDem("ld_muc_hoa_hong", DEM_MUC_THEO_LOAI));
const GAC_LOAI_GAN_CAP = defineSql("pricing", "xoa_loai_gac_gan_cap", gacTuDem("ld_gan_cap", DEM_GAN_CAP_THEO_LOAI));
const GAC_LOAI_CAP_DANG_KY = defineSql("pricing", "xoa_loai_gac_cap_tu_dang_ky", gacTuDem("ld_cap_tu_dang_ky", DEM_CAP_TU_DANG_KY_THEO_LOAI));
export async function demVuongLoaiDoiTacGia(db: D1Database, ma: string, homNay: string, bayGio: string): Promise<{ ld_muc_hoa_hong: number; ld_gan_cap: number; ld_cap_tu_dang_ky: number }> {
  const r = await db.prepare(VUONG_LOAI).bind(ma, homNay, bayGio).first<{ ld_muc_hoa_hong: number; ld_gan_cap: number; ld_cap_tu_dang_ky: number }>();
  return { ld_muc_hoa_hong: r?.ld_muc_hoa_hong ?? 0, ld_gan_cap: r?.ld_gan_cap ?? 0, ld_cap_tu_dang_ky: r?.ld_cap_tu_dang_ky ?? 0 };
}
export const cauGacLoaiDoiTacGia = (db: D1Database, ma: string, homNay: string, bayGio: string): D1PreparedStatement[] => [
  db.prepare(GAC_LOAI_MUC).bind(ma, homNay), db.prepare(GAC_LOAI_GAN_CAP).bind(ma, homNay), db.prepare(GAC_LOAI_CAP_DANG_KY).bind(ma, homNay, bayGio),
];
/**
 * Câu gác «dòng được hưởng vẫn tắt» của lô Xoá vai trò (ruling 11: nửa `prc_beneficiary_role.active = 0` CHỈ ở máy chủ — parties không có cạnh tới pricing, trigger không đọc được bảng này).
 * Ai đó bật lại giữa lúc route đọc và lúc ghi ⇒ ném lỗi mang `DAU_LOAI_CON_HUONG` ⇒ cả lô lui, route trả 409 «chưa tắt». Đứng TRƯỚC câu chèn dòng Thùng rác (ruling 12).
 */
const GAC_LOAI_CON_HUONG = defineSql("pricing", "xoa_loai_gac_con_huong",
  `SELECT json_extract('{}', '${DAU_LOAI_CON_HUONG}') WHERE EXISTS (SELECT 1 FROM prc_beneficiary_role b WHERE b.role_type_code = ?1 AND b.active <> 0)`);
export const cauGacLoaiConHuong = (db: D1Database, ma: string): D1PreparedStatement => db.prepare(GAC_LOAI_CON_HUONG).bind(ma);
