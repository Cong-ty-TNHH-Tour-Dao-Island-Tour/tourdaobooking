// ROUTE THÙNG RÁC CỦA BẢNG HOA HỒNG (ADR-0238 Phần 3, Task 3; ADR-0238 Đ1, Đ3, Đ6; ADR-0164 Đ2, Đ4, Đ5): «Xoá», «Khôi phục» một vai trò (loại đối tác), một cấp độ đại lý, một mức hoa
// hồng, và khối của chúng ở trang «Thùng rác». Khuôn: src/modules/catalog/thung-rac-route.ts (Task 2). Tệp riêng — có tên ở `TEP_ROUTE_PHU.pricing` của tests/audit/gom-route.mjs.
// Dấu đã xoá của VAI TRÒ ở parties (module chủ bảng pty_role_type): parties xuất câu CHƯA CHẠY, lô chạy ở đây (khuôn `doiTrangThaiLoai`). Điều kiện «không còn gì đang áp theo» của
// module khác (hồ sơ mang vai — parties; phiếu, danh sách mở đăng ký — dang-ky) tới qua `ctx.vuongXoaCauHinh` / `ctx.cauGacXoaCauHinh` do gốc lắp ráp ghép; tên người xoá qua `ctx.nhanNhanVien`.
// Quyền: `quyenXoaCauHinhHoaHong` (data.trash → partner.commission.write → không giữ quyền Đối tác). Khôi phục, trang Thùng rác: chỉ ô `data.restore` (Toàn quyền).
// Thứ tự lô Xoá CỐ ĐỊNH (ruling 12): mọi câu gác (chỉ SELECT) → câu chèn dòng Thùng rác → nhật ký. Bài canh: src/thung-rac-hoa-hong.test.ts (ghi lại câu của lô, đổi thứ tự ⇒ đỏ).
// Nhật ký `prc_partner_type_trashed` / `_restored`: mã (đích) + lý do (đã chặn SĐT, email, mã vé) — không tên khách, không số điện thoại (HC 5.12, 5.20). Không tin nào gửi cho ai (Đ6).
import { auditStatement } from "../audit";
import { danhSachThungRacLoaiDoiTac, cauChenThungRacLoaiDoiTac, cauKhoiPhucThungRacLoaiDoiTac, laVaDongMoThungRacLoaiDoiTac, loaiDoiTacTrongThungRac, loaiVaiChiTiet } from "../parties";
import type { ThungRacHoaHongResponse } from "../../shared/contracts";
import { error, json, readJson } from "../../shared/http";
import { can } from "../../shared/permissions";
import { cauTuChoiXoa, CAU_TU_CHOI_XOA, quyenXoaCauHinhHoaHong } from "../../shared/quyen-xoa";
import { route, type Route } from "../../shared/router";
import { kiemLyDoTuyChon, kiemLyDoXoa, lyDoXoaDeLuu } from "../../shared/thung-rac";
import { CAU_LOAI_CHUA_TAT, CAU_LOAI_CO_SAN, CAU_LOAI_KHONG_O_THUNG_RAC, laLoiChuaTat, laLoiLoaiConHuong, loaiDaTat, MA_CHUA_TAT, MA_LOAI_CO_SAN } from "../../shared/thung-rac-cau-hinh";
import {
  CAU_CHUA_KIEM_XOA, CHI_TOAN_QUYEN, DA_XOA, HTTP_TU_CHOI_XOA_BAN_GHI, laLoiDaXoa, loaiVuongXoa, lyDoCotThungRac, lyDoCua, thanVuongXoa, vuongSauGac,
} from "../../shared/thung-rac-ho-so";
import { beneficiaryRolesAll } from "./repository";
import { MA_RE } from "./rules";
import { cauGacLoaiConHuong } from "./thung-rac-repo";

const CHUA_KIEM_DUOC = () => error(503, "unavailable", CAU_CHUA_KIEM_XOA);
// Cùng câu với khối Hồ sơ, Dịch vụ — CHỜ CHỦ CHỌN ở Task 5 cùng các câu của trang.
const CHUA_DOC_DUOC_NGUOI_XOA = () => error(503, "unavailable", "Chưa đọc được danh sách dữ liệu đã xoá. Thử lại sau ít phút.");
const LOAI_KHONG_CO = () => error(404, "not_found", "Không tìm thấy vai trò này.");
const LOAI_CHUA_TAT = () => error(409, MA_CHUA_TAT, CAU_LOAI_CHUA_TAT);
const LOAI_KHONG_O_THUNG_RAC = () => error(409, "khong_o_thung_rac", CAU_LOAI_KHONG_O_THUNG_RAC);

/**
 * Một vai trò của DANH SÁCH ĐƯỢC HƯỞNG (năm vai có sẵn + loại do Kế toán thêm — cùng tập của màn «Vai người dùng»), kể cả vai trò đã xoá (danh sách không lọc ở đây). Hai cờ riêng:
 * `dangBat` (pty_role_type.active của parties), `huongBat` (prc_beneficiary_role.active). Mã sai dạng / không thuộc danh sách ⇒ null (404, khuôn `doiTrangThaiLoai`).
 */
async function loaiCuaDanhSachHuong(db: D1Database, code: string): Promise<{ code: string; ten: string; coSan: boolean; dangBat: boolean; huongBat: boolean } | null> {
  if (!MA_RE.test(code)) return null;
  const [huong, loai] = await Promise.all([beneficiaryRolesAll(db), loaiVaiChiTiet(db)]);
  const h = huong.find((x) => x.role_type_code === code);
  const t = loai.find((x) => x.code === code);
  return h && t ? { code, ten: t.ten, coSan: !t.partnerLabel, dangBat: t.dangBat, huongBat: h.active === 1 } : null;
}

export const thungRacHoaHongRoutes = (): Route[] => [
  // Trang «Thùng rác» — khối của bảng hoa hồng (Đ6): chỉ Toàn quyền (ô `data.restore`). Tên, ai xoá, lúc nào, lý do (NULL ⇒ giao diện hiện «Không nêu lý do»).
  route("GET", "/api/pricing/thung-rac", "office", async ({ env, staff, nhanNhanVien }) => {
    if (!can(staff, "data.restore")) return CHI_TOAN_QUYEN();
    const loai = await danhSachThungRacLoaiDoiTac(env.DB);
    const nhan = await nhanNhanVien([...new Set(loai.map((r) => r.deleted_by))]);
    if (nhan === null) return CHUA_DOC_DUOC_NGUOI_XOA();
    const dong = (r: { deleted_by: string; deleted_at: string; reason: string | null }) => ({ nguoiXoa: nhan.get(r.deleted_by) ?? "", xoaLuc: r.deleted_at, lyDo: r.reason });
    return json({ loaiDoiTac: loai.map((r) => ({ ma: r.code, ten: r.name, ...dong(r) })) } satisfies ThungRacHoaHongResponse);
  }),

  // XOÁ một vai trò. Thứ tự mã CỐ ĐỊNH (khuôn POST /api/catalog/:code/xoa): 403 thiếu mã (trước mọi câu đọc) → 404 → 403 ngoài phạm vi → 409 vai trò có sẵn → 400 lý do (để trống thì qua)
  // → 409 đã ở Thùng rác → 409 chưa tắt (cả hai cờ) → 503 không kiểm được → 409 còn vướng → lô ghi (câu gác → câu gác «vẫn tắt» → chèn dòng Thùng rác → nhật ký; ruling 12).
  route("POST", "/api/pricing/loai-doi-tac/:code/xoa", "office", async (ctx) => {
    const { env, request, params, staff } = ctx;
    if (!can(staff, "data.trash")) return error(403, "khong_co_quyen_xoa", CAU_TU_CHOI_XOA.khong_co_quyen_xoa);
    const loai = await loaiCuaDanhSachHuong(env.DB, params.code ?? "");
    if (!loai) return LOAI_KHONG_CO();
    const quyen = quyenXoaCauHinhHoaHong(staff);
    if (!quyen.duoc) return error(HTTP_TU_CHOI_XOA_BAN_GHI(quyen.ma), quyen.ma, cauTuChoiXoa(quyen.ma, "hoa_hong"));
    if (loai.coSan) return error(409, MA_LOAI_CO_SAN, CAU_LOAI_CO_SAN);
    const raw = await readJson(request);
    const loiLyDo = kiemLyDoTuyChon(lyDoCua(raw)); // chủ 3/12: Xoá không bắt buộc lý do
    if (loiLyDo) return error(400, "ly_do", loiLyDo);
    if (await loaiDoiTacTrongThungRac(env.DB, loai.code)) return DA_XOA();
    if (!loaiDaTat(loai)) return LOAI_CHUA_TAT();
    const vuong = await ctx.vuongXoaCauHinh("loai_doi_tac", loai.code);
    if (vuong === null) return CHUA_KIEM_DUOC();
    if (vuong.length > 0) return json(thanVuongXoa(vuong), 409);
    // Câu gác CHƯA CHẠY cùng định nghĩa với câu đọc trên, ĐẦU lô — TRƯỚC câu chèn dòng Thùng rác (ruling 12): lệnh khác chen giữa lúc đọc và lúc ghi ⇒ cả lô lui.
    const cauGac = await ctx.cauGacXoaCauHinh("loai_doi_tac", loai.code);
    if (cauGac === null) return CHUA_KIEM_DUOC();
    const at = new Date().toISOString();
    try {
      await env.DB.batch([
        ...cauGac,
        cauGacLoaiConHuong(env.DB, loai.code),
        cauChenThungRacLoaiDoiTac(env.DB, { code: loai.code, at, by: staff.id, lyDo: lyDoCotThungRac(lyDoCua(raw)) }),
        auditStatement(env.DB, { staffId: staff.id, action: "prc_partner_type_trashed", at, targetType: "ledger", targetId: loai.code, detail: lyDoXoaDeLuu(lyDoCua(raw)) }),
      ]);
    } catch (e) {
      if (laVaDongMoThungRacLoaiDoiTac(e) || laLoiDaXoa(e)) return DA_XOA(); // hai lệnh Xoá cùng lúc: chỉ mục «một dòng mở mỗi vai trò»
      if (laLoiChuaTat(e) || laLoiLoaiConHuong(e)) return LOAI_CHUA_TAT(); // «Bật» chen giữa lúc kiểm và lúc ghi (trigger ruling 11 / câu gác «vẫn tắt»)
      const ma = loaiVuongXoa(e);
      if (ma !== null) return json(thanVuongXoa(vuongSauGac((await ctx.vuongXoaCauHinh("loai_doi_tac", loai.code)) ?? [], ma)), 409); // đọc lại để nói đúng điều và số
      throw e;
    }
    return json({ ok: true });
  }),

  // KHÔI PHỤC (Đ6): chỉ Toàn quyền (ô `data.restore`), bắt buộc lý do. Lô chỉ đóng dòng Thùng rác: vai trò trở lại VẪN TẮT (ADR-0164 Đ5) — mã không tự trở lại danh sách mở đăng ký
  // (điều kiện Xoá đã bắt gỡ khỏi `dk_policy.open_role_codes` — Trọng tâm 4).
  route("POST", "/api/pricing/loai-doi-tac/:code/khoi-phuc", "office", async ({ env, request, params, staff }) => {
    if (!can(staff, "data.restore")) return CHI_TOAN_QUYEN();
    const code = params.code ?? "";
    if (!MA_RE.test(code)) return LOAI_KHONG_CO();
    const raw = await readJson(request);
    const loiLyDo = kiemLyDoXoa(lyDoCua(raw));
    if (loiLyDo) return error(400, "ly_do", loiLyDo);
    const lyDo = String(lyDoCua(raw)).trim();
    if (!(await loaiCuaDanhSachHuong(env.DB, code))) return LOAI_KHONG_CO();
    if (!(await loaiDoiTacTrongThungRac(env.DB, code))) return LOAI_KHONG_O_THUNG_RAC();
    const at = new Date().toISOString();
    const kq = await env.DB.batch([
      cauKhoiPhucThungRacLoaiDoiTac(env.DB, { code, at, by: staff.id, lyDo }),
      auditStatement(env.DB, { staffId: staff.id, action: "prc_partner_type_restored", at, targetType: "ledger", targetId: code, detail: lyDo }, "changes() > 0"),
    ]);
    if ((kq[0]?.meta?.changes ?? 0) === 0) return LOAI_KHONG_O_THUNG_RAC(); // người khác vừa khôi phục
    return json({ ok: true });
  }),
];
