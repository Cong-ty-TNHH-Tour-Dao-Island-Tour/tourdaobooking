// Bảng mẫu đợt G1 (gỡ lớp kiểu cũ, 01/12/2026): gom các thành phần dùng chung chỉ hiện khi có sự kiện (hộp hỏi xác nhận, cảnh báo trùng,
// cảnh báo số đối tác, dải mất mạng, banner lỗi lập đơn, ô Trả sau, hộp đóng dòng sổ đại lý, ô cấp, lịch sử gắn) để chụp «hiện tại» và «đề xuất»
// bằng ĐÚNG mã thành phần, chèn vào một trang thật đang chạy trên máy thử (cùng app.css, cùng khung gốc). Không gọi API ghi: hàm ghi là hàm rỗng.
// chup-g1.mjs đóng gói tệp này (esbuild, IIFE) rồi chạy trong trang; tệp gắn `window.__g1`.
import { hoiXacNhan, moBangTruot } from "../../../../web/bang-truot";
import { h } from "../../../../web/dom";
import { ApiError } from "../../../../web/api";
import { renderBanner } from "../../../../web/banner";
import { canhBaoDoiTac } from "../../../../web/canh-bao-doi-tac";
import { guiCoCanhBaoTrung } from "../../../../web/canh-bao-trung";
import { thanNgoaiMang } from "../../../../web/dai";
import { dongTraSauDon } from "../../../../web/an-han-tra-sau";
import { veHopDong } from "../../../../web/so-dai-ly-ui";
import { oCapHoSo } from "../../../../web/cot-cap-dai-ly";
import { huyHieuTrangThai, khoiLichSuGan } from "../../../../web/hoa-hong-lich-su";

const main = (): HTMLElement => document.querySelector("main") as HTMLElement;
const khung = (tieuDe: string, ...con: (Node | null)[]): HTMLElement => h("section", { class: "khoi", "data-bang-mau": tieuDe }, h("h2", null, tieuDe), ...con);
const dat = (...con: HTMLElement[]): void => { main().replaceChildren(...con); scrollTo(0, 0); };
const rong = async (): Promise<void> => undefined;

const CANH = {
  hoiXacNhan: () => void hoiXacNhan({ tieuDe: "Ngừng địa điểm này?", hauQua: "Đơn mới không chọn được địa điểm này nữa. Đơn đã lập giữ nguyên.", nhanNguyHiem: "Ngừng" }),
  matMang: () => dat(thanNgoaiMang(() => undefined)),
  banner: () => {
    const el = h("div", { role: "alert" });
    renderBanner(el, { tone: "danger", title: "Chưa lưu được đơn", lines: [{ text: "Giá dịch vụ vừa đổi trên bảng giá." }], action: "reload_order", focusService: null, refreshCatalog: false } as never, { reloadOrder: () => undefined, reloadPage: () => undefined });
    dat(khung("Banner lỗi khi lưu đơn", el));
  },
  canhBaoTrung: () => {
    const canhBao = { cau: "Đơn này đã có một khoản thu tiền mặt cùng số tiền trong hôm nay.", ungVien: [{ soTien: 1500000, ngay: "01/12/2026", maDon: "TD-0123", chiTiet: "Tiền mặt" }] };
    void guiCoCanhBaoTrung(() => Promise.reject(new ApiError(409, "co_the_trung", "Có thể trùng", { canhBao }))).catch(() => undefined);
  },
  canhBaoDoiTac: () => {
    const cb = canhBaoDoiTac({ onDung: () => undefined });
    cb.hien({ partyId: "p", ten: "Khách sạn Biển Xanh", loai: "ORGANIZATION" }, "0900000000");
    dat(khung("Số điện thoại khách", h("input", { class: "o", value: "0900 000 000", "aria-label": "SĐT khách" }), cb.root));
  },
  traSau: () => {
    const dong = dongTraSauDon({ id: "x", hanTra: "2026-12-05T10:00:00Z" }, { trangThai: "trong_han", no: 2500000, coQuyenAnHan: true } as never, rong);
    dat(khung("Thanh toán", ...dong));
    (main().querySelector('[data-action="an-han"]') as HTMLElement | null)?.click();
  },
  hopDong: () => {
    const khu = h("div", null);
    veHopDong(khu, { moTa: "Mức 10 % của Khách sạn Biển Xanh cho Tour 4 đảo, áp từ 01/11/2026.", canhBao: null, tuNgay: "2026-11-01", homNay: "2026-12-01", nhanXacNhan: "Kết thúc mức này", chay: rong, dong: () => undefined });
    dat(khung("Kết thúc mức hoa hồng", khu));
  },
  oCap: () => {
    const v = { partyId: "p1", nguon: "RIENG", cap: { code: "A", ten: "Đại lý cấp 2" }, coMucRieng: true, rieng: { id: "r", tuNgay: "2026-11-01", denNgay: null }, sapApTu: null, doiDuoc: true, dungTheoVaiDuoc: true };
    dat(khung("Cấp độ đại lý", oCapHoSo({ partyId: "p1", ten: "Khách sạn Biển Xanh", coTaiKhoan: true }, v as never, true, rong)));
  },
  lichSu: (khungGoc: boolean) => {
    const ds = [
      { id: "1", tuNgay: "2026-12-10", denNgay: null, conHieuLuc: true },
      { id: "2", tuNgay: "2026-11-01", denNgay: null, conHieuLuc: true },
      { id: "3", tuNgay: "2026-09-01", denNgay: "2026-10-31", conHieuLuc: false },
    ];
    dat(khung("Lịch sử gắn", h("p", null, huyHieuTrangThai("DANG_AP", khungGoc), " ", huyHieuTrangThai("SAP_AP", khungGoc), " ", huyHieuTrangThai("DA_DONG", khungGoc)),
      khoiLichSuGan(ds, "2026-12-01", (g) => `Mức ${g.id}`, "bm-ls", khungGoc)));
    (main().querySelector("[aria-expanded]") as HTMLElement | null)?.click();
  },
  bangTruot: () => void moBangTruot({ title: "Bảng trượt mẫu", body: [h("p", null, "Nội dung bảng.")], foot: [h("button", { type: "button", class: "nut", "data-cap": "chinh" }, "Lưu")] }),
};
(window as unknown as { __g1: typeof CANH }).__g1 = CANH;
