// TỆP SQL "NỬA NGHIÊM" của «Giá mùa vụ» (ADR-0229 Đ1, Đ3, Đ8; hằng `NUA_NGHIEM` ở src/architecture.test.ts). Mọi câu trên `ctl_seasonal_price`, `ctl_seasonal_price_cap`
// nằm ở đây, qua `defineSql`. Import kèm đuôi .ts và KHÔNG import module khác lúc chạy (bài kiểm kiến trúc nạp tệp này thẳng bằng Node). Câu nhật ký do nơi gọi ghép vào lô.
// Bảng chỉ thêm: không `DELETE`; `UPDATE` chỉ đặt mốc duyệt một lần hoặc mốc kết thúc một lần (trigger `ctl_seasonal_price_one_way` canh lớp CSDL).
import { defineSql } from "../../shared/sql-registry.ts";
import { cauDemVuongMau, gacTuDem } from "../../shared/thung-rac-ho-so.ts";
import type { PhamViMuaVu, QuyTacMuaVu } from "../../shared/gia-mua-vu.ts";

export interface QuyTacRow {
  id: string;
  scope: PhamViMuaVu;
  catalog_code: string | null;
  group_code: string | null;
  from_date: string;
  to_date: string;
  pct: number;
  amount: number;
  note: string | null;
  created_at: string;
  created_by: string | null;
  approved_at: string | null;
  approved_by: string | null;
  ended_at: string | null;
}
const COT = `id, scope, catalog_code, group_code, from_date, to_date, pct, amount, note, created_at, created_by, approved_at, approved_by, ended_at`;

export const thanhQuyTac = (r: QuyTacRow): QuyTacMuaVu => ({
  id: r.id, phamVi: r.scope, ma: (r.scope === "SERVICE" ? r.catalog_code : r.group_code) ?? "", tu: r.from_date, den: r.to_date,
  phanTram: r.pct, soTien: r.amount, daDuyet: r.approved_at !== null, daKetThuc: r.ended_at !== null,
});

// Quy tắc CHƯA KẾT THÚC có ngày cuối từ ?1 trở đi (gồm cả chờ duyệt — màn danh sách và kiểm chồng ngày cần; hàm tính tự bỏ quy tắc chưa duyệt).
const SEASONAL_OPEN_FROM = defineSql("catalog", "seasonal_open_from", `SELECT ${COT} FROM ctl_seasonal_price WHERE ended_at IS NULL AND to_date >= ?1 ORDER BY from_date, created_at, id`);
export async function quyTacChuaKetThuc(db: D1Database, tuNgay: string): Promise<QuyTacRow[]> {
  return (await db.prepare(SEASONAL_OPEN_FROM).bind(tuNgay).all<QuyTacRow>()).results;
}

// Quy tắc chưa kết thúc cùng phạm vi, cùng mã (mọi ngày) — kiểm chồng ngày lúc đặt (Đ3).
const SEASONAL_OPEN_SAME = defineSql(
  "catalog",
  "seasonal_open_same_scope",
  `SELECT ${COT} FROM ctl_seasonal_price WHERE ended_at IS NULL AND scope = ?1 AND (catalog_code = ?2 OR group_code = ?2)`,
);
export async function quyTacCungMa(db: D1Database, scope: PhamViMuaVu, ma: string): Promise<QuyTacRow[]> {
  return (await db.prepare(SEASONAL_OPEN_SAME).bind(scope, ma).all<QuyTacRow>()).results;
}

const SEASONAL_GET = defineSql("catalog", "seasonal_get", `SELECT ${COT} FROM ctl_seasonal_price WHERE id = ?1`);
export async function quyTacTheoId(db: D1Database, id: string): Promise<QuyTacRow | null> {
  return await db.prepare(SEASONAL_GET).bind(id).first<QuyTacRow>();
}

// Đ6: quy tắc theo danh sách mã (kể cả đã kết thúc) — bản chụp của đơn trỏ tới. Tối đa vài chục mã mỗi đơn; truyền dạng JSON để câu tĩnh.
const SEASONAL_BY_IDS = defineSql("catalog", "seasonal_by_ids", `SELECT ${COT} FROM ctl_seasonal_price WHERE id IN (SELECT value FROM json_each(?1))`);
export async function quyTacTheoIds(db: D1Database, ids: readonly string[]): Promise<QuyTacRow[]> {
  if (ids.length === 0) return [];
  return (await db.prepare(SEASONAL_BY_IDS).bind(JSON.stringify([...new Set(ids)])).all<QuyTacRow>()).results;
}

const SEASONAL_INSERT = defineSql(
  "catalog",
  "seasonal_insert",
  `INSERT INTO ctl_seasonal_price (id, scope, catalog_code, group_code, from_date, to_date, pct, amount, note, created_at, created_by, updated_at, updated_by)
   VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?10, ?11)`,
);
export const cauThemQuyTac = (
  db: D1Database,
  v: { id: string; scope: PhamViMuaVu; ma: string; tuNgay: string; denNgay: string; phanTram: number; soTien: number; ghiChu: string | null; at: string; by: string },
): D1PreparedStatement =>
  db.prepare(SEASONAL_INSERT).bind(v.id, v.scope, v.scope === "SERVICE" ? v.ma : null, v.scope === "GROUP" ? v.ma : null, v.tuNgay, v.denNgay, v.phanTram, v.soTien, v.ghiChu, v.at, v.by);

// CỐ Ý không kèm điều kiện trạng thái: duyệt lần hai / duyệt quy tắc đã kết thúc thì trigger ném ABORT, cả lô (kèm câu nhật ký) lùi lại; người tự duyệt bị CHECK chặn.
const SEASONAL_APPROVE = defineSql("catalog", "seasonal_approve", `UPDATE ctl_seasonal_price SET approved_at = ?2, approved_by = ?3, updated_at = ?2, updated_by = ?3 WHERE id = ?1`);
export const cauDuyetQuyTac = (db: D1Database, v: { id: string; at: string; by: string }): D1PreparedStatement => db.prepare(SEASONAL_APPROVE).bind(v.id, v.at, v.by);

const SEASONAL_END = defineSql("catalog", "seasonal_end", `UPDATE ctl_seasonal_price SET ended_at = ?2, ended_by = ?3, updated_at = ?2, updated_by = ?3 WHERE id = ?1`);
export const cauKetThucQuyTac = (db: D1Database, v: { id: string; at: string; by: string }): D1PreparedStatement => db.prepare(SEASONAL_END).bind(v.id, v.at, v.by);

const CAP_CURRENT = defineSql("catalog", "seasonal_cap_current", `SELECT max_pct FROM ctl_seasonal_price_cap ORDER BY created_at DESC, id DESC LIMIT 1`);
/** Trần % hiện hành (Đ8). Bảng gieo sẵn một dòng; thiếu dòng (không nên xảy ra) ⇒ 0, tức không quy tắc % nào qua được — chặt, không đoán. */
export async function tranHienHanh(db: D1Database): Promise<number> {
  return (await db.prepare(CAP_CURRENT).first<{ max_pct: number }>())?.max_pct ?? 0;
}
const CAP_INSERT = defineSql(
  "catalog",
  "seasonal_cap_insert",
  `INSERT INTO ctl_seasonal_price_cap (id, max_pct, created_at, created_by, updated_at, updated_by) VALUES (?1, ?2, ?3, ?4, ?3, ?4)`,
);
export const cauDatTran = (db: D1Database, v: { id: string; maxPct: number; at: string; by: string }): D1PreparedStatement =>
  db.prepare(CAP_INSERT).bind(v.id, v.maxPct, v.at, v.by);

// ---- Điều kiện chặn XOÁ DỊCH VỤ (ADR-0238 Phần 3, Task 2; ruling 14) — ?1 = mã dịch vụ, ?2 = hôm nay (ngày Việt Nam). Câu đếm và câu gác từ CÙNG hằng. CHỈ gốc lắp ráp gọi (qua index.ts).
/** Giá mùa vụ ĐANG ÁP HOẶC SẮP ÁP của dịch vụ: đã duyệt, chưa kết thúc, ngày cuối chưa qua (cùng vế «chưa qua» với `SEASONAL_OPEN_FROM` — màn danh sách). */
export const DEM_GIA_MUA_VU_DANG_AP_THEO_DICH_VU = `(SELECT count(*) FROM ctl_seasonal_price p WHERE p.scope = 'SERVICE' AND p.catalog_code = ?1 AND p.ended_at IS NULL
     AND p.approved_at IS NOT NULL AND p.to_date >= ?2)`;
/**
 * Giá mùa vụ CHỜ DUYỆT của dịch vụ (ruling 14 — lệnh duyệt `SEASONAL_APPROVE` chỉ đặt `approved_at` nên đi qua trigger 0199): ĐÚNG tập lệnh duyệt nhận — chưa duyệt, chưa kết thúc, ngày cuối
 * chưa qua (route duyệt trả 409 `seasonal_expired` khi đã qua).
 */
export const DEM_GIA_MUA_VU_CHO_DUYET_THEO_DICH_VU = `(SELECT count(*) FROM ctl_seasonal_price p WHERE p.scope = 'SERVICE' AND p.catalog_code = ?1 AND p.ended_at IS NULL
     AND p.approved_at IS NULL AND p.to_date >= ?2)`;
const VUONG_XOA_DICH_VU = defineSql("catalog", "seasonal_xoa_dich_vu_vuong",
  cauDemVuongMau([["dv_gia_mua_vu", DEM_GIA_MUA_VU_DANG_AP_THEO_DICH_VU], ["dv_gia_mua_vu_cho_duyet", DEM_GIA_MUA_VU_CHO_DUYET_THEO_DICH_VU]]));
const GAC_DANG_AP = defineSql("catalog", "seasonal_xoa_dich_vu_gac_dang_ap", gacTuDem("dv_gia_mua_vu", DEM_GIA_MUA_VU_DANG_AP_THEO_DICH_VU));
const GAC_CHO_DUYET = defineSql("catalog", "seasonal_xoa_dich_vu_gac_cho_duyet", gacTuDem("dv_gia_mua_vu_cho_duyet", DEM_GIA_MUA_VU_CHO_DUYET_THEO_DICH_VU));
export async function demGiaMuaVuTheoDichVu(db: D1Database, ma: string, homNay: string): Promise<{ dv_gia_mua_vu: number; dv_gia_mua_vu_cho_duyet: number }> {
  const r = await db.prepare(VUONG_XOA_DICH_VU).bind(ma, homNay).first<{ dv_gia_mua_vu: number; dv_gia_mua_vu_cho_duyet: number }>();
  return { dv_gia_mua_vu: r?.dv_gia_mua_vu ?? 0, dv_gia_mua_vu_cho_duyet: r?.dv_gia_mua_vu_cho_duyet ?? 0 };
}
export const cauGacGiaMuaVuTheoDichVu = (db: D1Database, ma: string, homNay: string): D1PreparedStatement[] =>
  [db.prepare(GAC_DANG_AP).bind(ma, homNay), db.prepare(GAC_CHO_DUYET).bind(ma, homNay)];
