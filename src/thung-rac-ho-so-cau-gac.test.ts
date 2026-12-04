// ADR-0238 Phần 2, Task 2 — BÀI SO ĐÔI phần chữ (khuôn src/thung-rac-cau-gac.test.ts và src/modules/staff/quyen-xoa-theo-vai-cau-chot.test.ts): mỗi điều kiện chặn Xoá hồ sơ / tài khoản có
// MỘT hằng biểu thức ở module chủ dữ liệu; câu ĐỌC đã đăng ký (`defineSql`) phải đúng bằng `cauDemVuongMau` dựng từ các hằng đó, và câu GÁC đúng bằng `gacTuDem(mã, hằng)` — sửa một bên mà
// quên bên kia ⇒ đỏ. Phần CHẠY (hai câu trên cùng dữ liệu, từng câu gác một) ở src/thung-rac-ho-so-dieu-kien.test.ts (hàm `kiem`).
import { test } from "node:test";
import assert from "node:assert/strict";
import { registeredSql } from "./shared/sql-registry.ts";
import { DAU_VUONG_XOA, cauDemVuongMau, cauGacVuongMau, gacTuDem, type MaVuongXoa } from "./shared/thung-rac-ho-so.ts";
import { DEM_DON_DANG_LAM, DEM_DON_GAN_HO_SO } from "./modules/orders/thung-rac-repo.ts";
import { DEM_BAN_HANG_PHU_TRACH_CUA_TAP, DEM_DON_DANG_PHU_TRACH_CUA_TAP } from "./modules/dispatch/repository.ts";
import { DEM_CHUYEN_CHUA_XONG_CUA_TAP, DEM_XE_DANG_DUNG_CUA_TAP } from "./modules/van-chuyen/chuyen-repo.ts";
import { DEM_QUAN_HE_MO_CUA_TAP, DEM_QUAN_LY_TO_CHUC_CUA_TAP, DK_TAP_HO_SO_DOI } from "./modules/parties/repository.ts";
import { DEM_PHIEU_DANG_KY_CUA_TAP } from "./modules/dang-ky/repository.ts";
import { DEM_PHIEU_HO_TRO_DANG_GIU } from "./modules/feedback/repository.ts";
import { DEM_QUAN_TRI_CUOI, DEM_TOAN_QUYEN_CON_LAI, DEM_TOAN_QUYEN_CUOI, DK_HO_SO_TAI_KHOAN_DOI } from "./modules/staff/repository.ts";
import { DEM_HAN_MUC_MO_CUA_TAP, DEM_SO_DU_CUA_TAP } from "./modules/billing/repository.ts";
import { DK_TRA_SAU_DOI } from "./modules/billing/tra-sau-repo.ts";
import { DEM_CAP_RIENG_CUA_TAP, DEM_DIEU_KHOAN_CUA_TAP, DEM_MUC_RIENG_CUA_TAP } from "./modules/pricing/repository.ts";

const sqlCua = (khoa: string): string => {
  const e = registeredSql().find((x) => `${x.module}.${x.name}` === khoa);
  assert.ok(e, `chưa đăng ký câu ${khoa}`);
  return e.sql;
};
/** Một câu đọc (nhiều cột) và các câu gác của nó: [mã, hằng biểu thức, tên câu gác]. */
interface Cap { doc: string; cot: readonly (readonly [MaVuongXoa, string, string])[] }
const CAP: readonly Cap[] = [
  { doc: "orders.thung_rac_ho_so_don_gan", cot: [["don_chua_xoa", DEM_DON_GAN_HO_SO, "orders.thung_rac_ho_so_gac_don_gan"]] },
  { doc: "orders.thung_rac_tai_khoan_don_dang_lam", cot: [["don_dang_lam", DEM_DON_DANG_LAM, "orders.thung_rac_tai_khoan_gac_don_dang_lam"]] },
  {
    doc: "dispatch.xoa_ho_so_vuong",
    cot: [["don_dang_phu_trach", DEM_DON_DANG_PHU_TRACH_CUA_TAP, "dispatch.xoa_ho_so_gac_phu_trach"], ["ban_hang_phu_trach", DEM_BAN_HANG_PHU_TRACH_CUA_TAP, "dispatch.xoa_ho_so_gac_ban_hang"]],
  },
  {
    doc: "van-chuyen.xoa_ho_so_vuong",
    cot: [["chuyen_chua_xong", DEM_CHUYEN_CHUA_XONG_CUA_TAP, "van-chuyen.xoa_ho_so_gac_chuyen"], ["xe_dang_dung", DEM_XE_DANG_DUNG_CUA_TAP, "van-chuyen.xoa_ho_so_gac_xe"]],
  },
  { doc: "billing.xoa_ho_so_vuong", cot: [["so_du", DEM_SO_DU_CUA_TAP, "billing.xoa_ho_so_gac_so_du"], ["han_muc_tra_sau", DEM_HAN_MUC_MO_CUA_TAP, "billing.xoa_ho_so_gac_han_muc"]] },
  {
    doc: "pricing.xoa_ho_so_vuong",
    cot: [
      ["dieu_khoan_cung_ung", DEM_DIEU_KHOAN_CUA_TAP, "pricing.xoa_ho_so_gac_dieu_khoan"], ["muc_hoa_hong_rieng", DEM_MUC_RIENG_CUA_TAP, "pricing.xoa_ho_so_gac_muc_rieng"],
      ["cap_rieng", DEM_CAP_RIENG_CUA_TAP, "pricing.xoa_ho_so_gac_cap_rieng"],
    ],
  },
  {
    doc: "parties.xoa_ho_so_vuong_quan_he",
    cot: [["quan_ly_to_chuc", DEM_QUAN_LY_TO_CHUC_CUA_TAP, "parties.xoa_ho_so_gac_quan_ly_to_chuc"], ["quan_he_mo", DEM_QUAN_HE_MO_CUA_TAP, "parties.xoa_ho_so_gac_quan_he_mo"]],
  },
  { doc: "dang-ky.xoa_ho_so_vuong", cot: [["phieu_dang_ky", DEM_PHIEU_DANG_KY_CUA_TAP, "dang-ky.xoa_ho_so_gac_phieu"]] },
  { doc: "feedback.xoa_tai_khoan_vuong", cot: [["phieu_ho_tro", DEM_PHIEU_HO_TRO_DANG_GIU, "feedback.xoa_tai_khoan_gac_phieu"]] },
  {
    doc: "staff.xoa_tai_khoan_vuong",
    cot: [["toan_quyen_cuoi", DEM_TOAN_QUYEN_CUOI, "staff.xoa_tai_khoan_gac_toan_quyen"], ["quan_tri_cuoi", DEM_QUAN_TRI_CUOI, "staff.xoa_tai_khoan_gac_quan_tri"]],
  },
];

test("câu đọc = cauDemVuongMau(đúng các hằng); câu gác = gacTuDem(mã, đúng hằng) — từng chữ", () => {
  for (const c of CAP) {
    assert.equal(sqlCua(c.doc), cauDemVuongMau(c.cot.map(([ma, x]) => [ma, x] as const)), c.doc);
    for (const [ma, x, gac] of c.cot) assert.equal(sqlCua(gac), gacTuDem(ma, x), gac);
  }
});

test("mỗi mã điều kiện đếm có đúng một cặp đọc / gác; câu gác «tập hồ sơ đổi» theo khuôn", () => {
  const ma = CAP.flatMap((c) => c.cot.map(([m]) => m));
  assert.equal(new Set(ma).size, ma.length, "một mã hai nơi đếm");
  for (const m of ma) assert.ok(m in DAU_VUONG_XOA, m);
  assert.equal(sqlCua("parties.xoa_gac_tap_ho_so"), cauGacVuongMau("tap_ho_so_doi", DK_TAP_HO_SO_DOI));
});

test("nợ Trả sau (đếm bằng hàm TypeScript, không có biểu thức SQL): câu gác số đơn = khuôn với tham số; câu gác phiên bản = khuôn + DK_TRA_SAU_DOI", () => {
  assert.equal(sqlCua("billing.xoa_ho_so_gac_tra_sau_con_no"), cauGacVuongMau("tra_sau_con_no", "?1 > 0"));
  assert.equal(sqlCua("billing.xoa_ho_so_gac_tra_sau_doi"), cauGacVuongMau("tra_sau_doi", DK_TRA_SAU_DOI));
});

test("staff: «Toàn quyền cuối» dùng ĐÚNG biểu thức của demToanQuyenConLai; «quản trị viên cuối» dùng câu bảo vệ OTHER_ADMIN có sẵn (cùng chữ với câu UPDATE_STAFF); câu gác hồ sơ gắn kèm theo khuôn", () => {
  assert.equal(sqlCua("staff.xoa_dem_toan_quyen_con_lai"), `SELECT ${DEM_TOAN_QUYEN_CON_LAI} AS n`);
  assert.ok(DEM_TOAN_QUYEN_CUOI.includes(`${DEM_TOAN_QUYEN_CON_LAI} = 0`));
  const otherAdmin = /AND \(\?4 = 0 OR (.*)\)$/s.exec(sqlCua("staff.update"))?.[1];
  assert.ok(otherAdmin, "câu UPDATE_STAFF còn vế OTHER_ADMIN");
  assert.ok(DEM_QUAN_TRI_CUOI.includes(`NOT ${otherAdmin}`), "cùng câu OTHER_ADMIN với lô ngưng tài khoản");
  assert.equal(sqlCua("staff.xoa_tai_khoan_gac_ho_so"), cauGacVuongMau("ho_so_tai_khoan_doi", DK_HO_SO_TAI_KHOAN_DOI));
});
