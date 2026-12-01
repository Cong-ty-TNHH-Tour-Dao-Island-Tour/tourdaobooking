// Trang «Thùng rác» (/thung-rac — ADR-0238 Đ6; tên chủ chọn 2026-12-01; kế hoạch Phần 1 Task 7). Chỉ Toàn quyền: chốt chặn trình duyệt là CHÍNH hàm của bảng mục
// (`moTrang("thungRac")` = ô data.restore); máy chủ kiểm lại ở mọi route. Hai khối:
//   - «Đơn hàng»: `GET /api/orders/thung-rac` — mỗi đơn đã xoá một dòng (mã đơn mở trang đơn — Toàn quyền mở thẳng được, kể cả nháp người lập đã tự xoá (C6); tên khách; ai xoá;
//     lúc nào; lý do), nút «Khôi phục» mở hộp có ô lý do (`hopCoLyDo`, `POST /api/orders/:id/khoi-phuc`). Đợt 1 Phần 1 chỉ có đơn hàng nên chưa có bộ lọc theo loại (Đ6).
//   - «Người giữ Quyền xoá»: `GET /api/staff`, lọc tài khoản giữ mã `DATA_TRASH` (câu hỏi DANH TÍNH — ai đang giữ mã, không phải «được làm gì»); mỗi dòng có lối sang màn sửa
//     tài khoản có sẵn (`/staff?id=…`) — cấp / gỡ đi qua đúng lệnh đổi quyền có sẵn, không lệnh ghi mới (Đ6 «phần cấp quyền»); chưa ai giữ thì khối trống có nút «Quản lý tài khoản».
// Khuôn Danh sách của khung gốc (ADR-0222): rỗng / đang tải / lỗi là khuôn trạng thái chung trong khối. Không innerHTML.
import { ApiError, api, type Api } from "./api";
import { TRANG, moTrang } from "../src/shared/muc-giao-dien";
import { PERMISSION_LABEL, can } from "../src/shared/permissions";
import { homeRedirect } from "../src/shared/start-page";
import { byId, h, replaceChildren } from "./dom";
import { dateTime } from "./format";
import { hopCoLyDo } from "./hop-ly-do";
import { initShell } from "./shell";
import { hienBaoNgan } from "./toast";
import { trangThaiHeThong, trangThaiToanTrang } from "./trang-thai-he-thong";

const donDs = byId("tr-don-danh-sach");
const donTt = byId("tr-don-trang-thai");
const quyenDs = byId("tr-quyen-danh-sach");
const quyenTt = byId("tr-quyen-trang-thai");

const staff = await initShell();

const loiCua = (err: unknown): string => (err instanceof ApiError ? err.message : "Không kết nối được máy chủ.");

function dongDon(d: Api.DonTrongThungRacDto): HTMLElement {
  const nut = h("button", { type: "button", class: "nut", "data-cap": "phu", "data-action": "khoi-phuc" }, "Khôi phục");
  nut.addEventListener("click", () =>
    hopCoLyDo({
      tieuDe: `Khôi phục đơn ${d.maDon}?`,
      hauQua: ["Đơn trở lại y nguyên như trước khi xoá và hiện lại ở mọi màn hình của người được xem đơn. Đường dẫn biên nhận và mã QR đã gửi khách dùng lại được; vé không tự cấp lại — khách vẫn đi thì mở đơn, bấm «Cấp vé»."],
      nhanLyDo: "Lý do khôi phục (bắt buộc, không ghi số điện thoại)",
      nhanNguyHiem: "Khôi phục",
      nguyHiem: false,
      opener: nut,
      gui: async (lyDo) => {
        try {
          await api(`/api/orders/${encodeURIComponent(d.id)}/khoi-phuc`, { method: "POST", body: { lyDo } });
        } catch (err) {
          return loiCua(err);
        }
        hienBaoNgan(`Đã khôi phục đơn ${d.maDon}.`, { tong: "la" });
        void taiDon();
        return null;
      },
    }),
  );
  return h(
    "div",
    { class: "dong", "data-order-id": d.id },
    h(
      "span",
      { class: "dong-chu" },
      h("span", null, h("a", { href: `/order?id=${encodeURIComponent(d.id)}` }, d.maDon), d.tenHienThi ? ` · ${d.tenHienThi}` : null),
      h("span", { class: "o-phu" }, `Xoá lúc ${dateTime(d.xoaLuc)}${d.nguoiXoa ? ` bởi ${d.nguoiXoa}` : ""}`),
      h("span", { class: "o-phu" }, `Lý do: ${d.lyDo}`),
    ),
    nut,
  );
}

async function taiDon(): Promise<void> {
  try {
    const r = await api<Api.ThungRacDonResponse>("/api/orders/thung-rac");
    donDs.hidden = r.don.length === 0;
    replaceChildren(donDs, ...r.don.map(dongDon));
    replaceChildren(donTt, r.don.length === 0 ? trangThaiHeThong("rong", { cau: "Thùng rác chưa có đơn nào." }) : null);
  } catch (err) {
    donDs.hidden = true;
    replaceChildren(donTt, trangThaiHeThong("loi-may-chu", { loi: err instanceof ApiError ? err : null, thuLai: () => void taiDon() }));
  }
}

/** Tên quyền đi kèm (bỏ chính «Quyền xoá» — mọi dòng đều có). */
const quyenKem = (s: Api.StaffListRowDto): string => s.permissions.filter((p) => p !== "DATA_TRASH").map((p) => PERMISSION_LABEL[p]).join(", ");

async function taiNguoiGiu(): Promise<void> {
  try {
    const r = await api<Api.StaffListResponse>("/api/staff");
    const giu = r.staff.filter((s) => s.permissions.includes("DATA_TRASH"));
    quyenDs.hidden = giu.length === 0;
    replaceChildren(
      quyenDs,
      ...giu.map((s) =>
        h(
          "div",
          { class: "dong", "data-staff-id": s.id },
          h("span", { class: "dong-chu" }, h("span", null, s.fullName), h("span", { class: "o-phu" }, `${quyenKem(s)}${s.active ? "" : " · đã ngưng"}`)),
          h("a", { class: "nut", "data-cap": "phu", href: `/staff?id=${encodeURIComponent(s.id)}`, "data-action": "sua-tai-khoan" }, "Sửa"),
        ),
      ),
    );
    // Chưa ai giữ: vẫn có lối sang màn sửa tài khoản (docs/BANG-THAM-CHIEU.md mục «Thùng rác»; đợt sửa cuối 02/12, g4) — nút mang đúng tên màn «Quản lý tài khoản» đã có ở bảng;
    // ẩn / hiện hỏi bảng quyền (ô `account.view` — cùng ô `TRANG.taiKhoan.hien`), không gọi `moTrang` cho khoá của trang khác (bài «một nguồn» của muc-hien-mo-duoc).
    const sangTaiKhoan = can(staff, "account.view") ? { nhan: "Quản lý tài khoản", khiBam: () => location.assign(TRANG.taiKhoan.duong) } : undefined;
    replaceChildren(quyenTt, giu.length === 0 ? trangThaiHeThong("rong", { cau: "Chưa ai được cấp Quyền xoá.", nut: sangTaiKhoan }) : null);
  } catch (err) {
    quyenDs.hidden = true;
    replaceChildren(quyenTt, trangThaiHeThong("loi-may-chu", { loi: err instanceof ApiError ? err : null, thuLai: () => void taiNguoiGiu() }));
  }
}

if (!moTrang("thungRac", staff)) {
  trangThaiToanTrang("403", { cau: "Chỉ Toàn quyền xem được Thùng rác.", trangDau: homeRedirect(staff) ?? "/" });
} else {
  replaceChildren(donTt, trangThaiHeThong("dang-tai", { khuon: "danh-sach" }));
  replaceChildren(quyenTt, trangThaiHeThong("dang-tai", { khuon: "danh-sach" }));
  await Promise.all([taiDon(), taiNguoiGiu()]);
  window.addEventListener("can-tai-lai", () => void Promise.all([taiDon(), taiNguoiGiu()]));
}
