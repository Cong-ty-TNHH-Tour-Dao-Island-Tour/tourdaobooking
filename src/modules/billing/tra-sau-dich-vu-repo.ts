// SQL dấu «Trả sau theo dịch vụ» (ADR-0178 Đ2 mục 1, ADR-0230 Đ1 mục 1; migration 0186): bảng `bil_service_credit_rule`, CHỈ THÊM, dòng mở = `valid_to IS NULL`,
// mỗi đích (loại + mã) tối đa MỘT dòng mở (chỉ mục duy nhất `bil_service_credit_rule_one_open`). Đổi số giờ = đóng dòng mở + chèn dòng mới; gỡ = đóng dòng mở.
// Module NGHIÊM: mọi câu qua `defineSql` (câu TĨNH, tham số ?N). Import kèm đuôi .ts (bài kiểm kiến trúc nạp tệp này thẳng bằng Node).
// Chống hai tab: câu đóng nhắm ĐÚNG `id` dòng mở đã đọc; câu chèn KHÔNG có gác NOT EXISTS — tab thua (dòng đã bị tab kia đóng) chèn va chỉ mục duy nhất, cả lô huỷ (nơi gọi trả 409).
import { defineSql } from "../../shared/sql-registry.ts";
import { cauDemVuongMau, gacTuDem } from "../../shared/thung-rac-ho-so.ts";

export interface DauMoRow {
  id: string;
  target_kind: "GROUP" | "SERVICE";
  target_code: string;
  due_hours: number;
  grace_hours: number;
  valid_from: string;
}

const DAU_MO = defineSql(
  "billing",
  "service_credit_rule_open",
  `SELECT id, target_kind, target_code, due_hours, grace_hours, valid_from FROM bil_service_credit_rule WHERE valid_to IS NULL ORDER BY target_kind, target_code`,
);
/** Mọi dòng đang mở. */
export const dauDangMo = async (db: D1Database): Promise<DauMoRow[]> => (await db.prepare(DAU_MO).all<DauMoRow>()).results;

const DAU_MO_CUA = defineSql(
  "billing",
  "service_credit_rule_open_of",
  `SELECT id, target_kind, target_code, due_hours, grace_hours, valid_from FROM bil_service_credit_rule WHERE target_kind = ?1 AND target_code = ?2 AND valid_to IS NULL`,
);
/** Dòng đang mở của MỘT đích, hoặc `null`. */
export const dauMoCua = async (db: D1Database, kind: "GROUP" | "SERVICE", code: string): Promise<DauMoRow | null> =>
  (await db.prepare(DAU_MO_CUA).bind(kind, code).first<DauMoRow>()) ?? null;

// Trigger `bil_service_credit_rule_close_only` chỉ cho đổi `valid_to` (một lần) cùng `updated_at` / `updated_by`.
const DAU_DONG = defineSql(
  "billing",
  "service_credit_rule_close",
  `UPDATE bil_service_credit_rule SET valid_to = ?2, updated_at = ?2, updated_by = ?3 WHERE id = ?1 AND valid_to IS NULL`,
);
/** Đóng dòng mở có `id` đã đọc. `meta.changes = 0` ⇒ tab khác đã đóng trước. */
export const dongDauStatement = (db: D1Database, id: string, at: string, by: string) => db.prepare(DAU_DONG).bind(id, at, by);

const DAU_THEM = defineSql(
  "billing",
  "service_credit_rule_insert",
  `INSERT INTO bil_service_credit_rule (id, target_kind, target_code, due_hours, grace_hours, valid_from, valid_to, created_at, created_by, updated_at, updated_by)
   VALUES (?1, ?2, ?3, ?4, ?5, ?6, NULL, ?6, ?7, ?6, ?7)`,
);
export const themDauStatement = (
  db: D1Database,
  v: { id: string; kind: "GROUP" | "SERVICE"; code: string; gioTra: number; gioAnHan: number; at: string; by: string },
) => db.prepare(DAU_THEM).bind(v.id, v.kind, v.code, v.gioTra, v.gioAnHan, v.at, v.by);

// «Đổi» (đã đọc được dòng mở): chỉ chèn khi câu đóng NGAY TRƯỚC trong cùng lô đổi đúng 1 dòng (`changes()` của câu liền trước). Tab khác vừa gỡ / đổi ⇒ câu đóng
// nhắm 0 dòng ⇒ không chèn (không mở lại dấu đã bị gỡ); nơi gọi đọc `meta.changes` của câu đóng và trả 409.
const DAU_THEM_SAU_DONG = defineSql(
  "billing",
  "service_credit_rule_insert_after_close",
  `INSERT INTO bil_service_credit_rule (id, target_kind, target_code, due_hours, grace_hours, valid_from, valid_to, created_at, created_by, updated_at, updated_by)
   SELECT ?1, ?2, ?3, ?4, ?5, ?6, NULL, ?6, ?7, ?6, ?7 WHERE changes() > 0`,
);
export const themDauSauDongStatement = (
  db: D1Database,
  v: { id: string; kind: "GROUP" | "SERVICE"; code: string; gioTra: number; gioAnHan: number; at: string; by: string },
) => db.prepare(DAU_THEM_SAU_DONG).bind(v.id, v.kind, v.code, v.gioTra, v.gioAnHan, v.at, v.by);

// ---- Điều kiện chặn XOÁ DỊCH VỤ (ADR-0238 Phần 3, Task 2) — ?1 = mã dịch vụ, ?2 = mốc ISO lúc gọi. billing KHÔNG có cạnh tới catalog nên không có trigger đọc Thùng rác dịch vụ (migration
// 0199, MIỄN có tên): chặn ở máy chủ — điều kiện này + cổng ghi; bất biến R-BIL-XOA-1 ở Task 5. CHỈ gốc lắp ráp gọi.
/** Dấu «Trả sau theo dịch vụ» theo DỊCH VỤ ?1 còn mở (dòng mở `valid_to IS NULL`, cộng dòng đóng ở tương lai). Dấu theo NHÓM không tính (thuộc nhóm, không thuộc dịch vụ). */
export const DEM_DAU_TRA_SAU_THEO_DICH_VU = `(SELECT count(*) FROM bil_service_credit_rule r WHERE r.target_kind = 'SERVICE' AND r.target_code = ?1
     AND (r.valid_to IS NULL OR r.valid_to > ?2))`;
const VUONG_XOA_DICH_VU = defineSql("billing", "service_credit_rule_xoa_dich_vu_vuong", cauDemVuongMau([["dv_tra_sau", DEM_DAU_TRA_SAU_THEO_DICH_VU]]));
const GAC_XOA_DICH_VU = defineSql("billing", "service_credit_rule_xoa_dich_vu_gac", gacTuDem("dv_tra_sau", DEM_DAU_TRA_SAU_THEO_DICH_VU));
export async function demDauTraSauTheoDichVu(db: D1Database, ma: string, bayGio: string): Promise<{ dv_tra_sau: number }> {
  return { dv_tra_sau: (await db.prepare(VUONG_XOA_DICH_VU).bind(ma, bayGio).first<{ dv_tra_sau: number }>())?.dv_tra_sau ?? 0 };
}
export const cauGacDauTraSauTheoDichVu = (db: D1Database, ma: string, bayGio: string): D1PreparedStatement => db.prepare(GAC_XOA_DICH_VU).bind(ma, bayGio);
