// Trang «Dữ liệu đã xoá» (/thung-rac — ADR-0238 Đ6; ADR-0240 Đ4 đổi tên, đường dẫn giữ nguyên). Chỉ Toàn quyền: chốt chặn trình duyệt là CHÍNH hàm của bảng mục
// (`moTrang("thungRac")` = ô data.restore); máy chủ kiểm lại ở mọi route. Ba khối, đúng thứ tự `LOAI_DA_XOA`, và hàng nút lọc theo loại (Đ6 — ADR-0238 Phần 2, Task 7):
//   - «Đơn hàng»: `GET /api/orders/thung-rac` — mỗi đơn đã xoá một dòng (mã đơn mở trang đơn — Toàn quyền mở thẳng được, kể cả nháp người lập đã tự xoá (C6); tên khách; ai xoá;
//     lúc nào; lý do), «Khôi phục» → `POST /api/orders/:id/khoi-phuc`.
//   - «Hồ sơ»: `GET /api/parties/thung-rac` — hồ sơ khách / đại lý / đối tác KHÔNG gắn tài khoản (tên mở Danh bạ — Toàn quyền mở thẳng được; kiểu Cá nhân / Tổ chức), «Khôi phục» →
//     `POST /api/parties/:id/khoi-phuc` (hồ sơ trở lại y nguyên).
//   - «Tài khoản»: `GET /api/staff/thung-rac` — tài khoản cùng hồ sơ của nó (một dòng; Quản lý tài khoản không liệt kê tài khoản đã xoá nên không có trang mở thẳng tài khoản — tên chỉ dẫn sang HỒ SƠ của nó ở Danh bạ qua `hoSoId`), «Khôi phục» →
//     `POST /api/staff/:id/khoi-phuc` (tài khoản VẪN NGƯNG — ADR-0164 Đ5; «Quyền xoá» tính lại theo công tắc vai trò hiện hành — ADR-0240 L1).
//   Lý do NULL (người xoá để trống — 0198) ⇒ «Không nêu lý do». Hộp «Khôi phục» dùng chung (`hopCoLyDo`, lý do BẮT BUỘC — kiemLyDoXoa).
// Khối «Người giữ Quyền xoá» đã chuyển sang Quản lý tài khoản (ADR-0240 Đ4): ở đây chỉ còn lối sang.
// Khuôn Danh sách của khung gốc (ADR-0222): rỗng / đang tải / lỗi là khuôn trạng thái chung trong khối; mỗi khối tải riêng (một khối lỗi không chặn hai khối kia). Không innerHTML.
import { ApiError, api, type Api } from "./api";
import { HAU_QUA_KHOI_PHUC_HO_SO, LOAI_DA_XOA, chuLyDoDaXoa, hienKhoiDaXoa, locDaXoaHopLe, nhanKieuHoSo, nutLocDaXoa, type LoaiDaXoa, type LocDaXoa } from "../src/shared/du-lieu-da-xoa-hien-thi";
import { moTrang } from "../src/shared/muc-giao-dien";
import { can } from "../src/shared/permissions";
import { homeRedirect } from "../src/shared/start-page";
import { byId, h, replaceChildren } from "./dom";
import { dateTime } from "./format";
import { hopCoLyDo } from "./hop-ly-do";
import { initShell } from "./shell";
import { hienBaoNgan } from "./toast";
import { trangThaiHeThong, trangThaiToanTrang } from "./trang-thai-he-thong";

const khoi: Readonly<Record<LoaiDaXoa, { goc: HTMLElement; ds: HTMLElement; tt: HTMLElement }>> = {
  don: { goc: byId("tr-don"), ds: byId("tr-don-danh-sach"), tt: byId("tr-don-trang-thai") },
  ho_so: { goc: byId("tr-ho-so"), ds: byId("tr-ho-so-danh-sach"), tt: byId("tr-ho-so-trang-thai") },
  tai_khoan: { goc: byId("tr-tai-khoan"), ds: byId("tr-tai-khoan-danh-sach"), tt: byId("tr-tai-khoan-trang-thai") },
};
const locEl = byId("tr-loc");
const lienKetQuyenXoa = byId("lien-ket-quyen-xoa");

const staff = await initShell();

const loiCua = (err: unknown): string => (err instanceof ApiError ? err.message : "Không kết nối được máy chủ.");

/** Số dòng mỗi khối (null = khối đó tải lỗi; thiếu = chưa tải xong) và lọc đang chọn (`?loai=` trên địa chỉ — tải lại trang giữ lọc). */
const dem: Partial<Record<LoaiDaXoa, number | null>> = {};
let loc: LocDaXoa = locDaXoaHopLe(new URLSearchParams(location.search).get("loai"));

/** Vẽ hàng nút lọc từ `dem` / `loc` và ẩn / hiện ba khối. Bấm nút vẽ lại cả hàng: giữ tiêu điểm bàn phím ở đúng nút đó (khuôn lọc vai trò của Quản lý tài khoản). */
function veLoc(): void {
  const coTieuDiem = locEl.contains(document.activeElement);
  const nut = nutLocDaXoa(dem).map((n) => {
    const b = h("button", { type: "button", class: "vien", "aria-pressed": n.khoa === loc ? "true" : "false", "data-loc": n.khoa }, n.nhan);
    b.addEventListener("click", () => {
      loc = n.khoa;
      const url = new URL(location.href);
      if (loc === "tat-ca") url.searchParams.delete("loai");
      else url.searchParams.set("loai", loc);
      history.replaceState(history.state, "", url.pathname + url.search + url.hash);
      veLoc();
    });
    return b;
  });
  replaceChildren(locEl, ...nut);
  locEl.hidden = false;
  if (coTieuDiem) nut.find((b) => b.dataset.loc === loc)?.focus();
  for (const l of LOAI_DA_XOA) khoi[l].goc.hidden = !hienKhoiDaXoa(loc, l);
  // Khối rỗng vẽ GỌN (một dòng) khi trang còn khối khác có dữ liệu; cả trang rỗng thì giữ khuôn rỗng đầy đủ.
  const conDuLieu = LOAI_DA_XOA.some((l) => (dem[l] ?? 0) > 0);
  for (const l of LOAI_DA_XOA) khoi[l].goc.toggleAttribute("data-gon", conDuLieu && dem[l] === 0);
}

/** Nút «Khôi phục» của mọi khối: hộp có ô lý do BẮT BUỘC (Đ6); xong thì báo ngắn và tải lại đúng khối đó. Lỗi máy chủ (409 / 503…) hiện ngay trong hộp. */
function nutKhoiPhuc(o: { tieuDe: string; hauQua: string; duong: string; baoXong: string; taiLai: () => Promise<void> }): HTMLButtonElement {
  const nut = h("button", { type: "button", class: "nut", "data-cap": "phu", "data-action": "khoi-phuc" }, "Khôi phục");
  nut.addEventListener("click", () =>
    hopCoLyDo({
      tieuDe: o.tieuDe,
      hauQua: [o.hauQua],
      nhanLyDo: "Lý do khôi phục (bắt buộc, không ghi số điện thoại)",
      nhanNguyHiem: "Khôi phục",
      nguyHiem: false,
      opener: nut,
      gui: async (lyDo) => {
        try {
          await api(o.duong, { method: "POST", body: { lyDo } });
        } catch (err) {
          return loiCua(err);
        }
        hienBaoNgan(o.baoXong, { tong: "la" });
        void o.taiLai();
        return null;
      },
    }),
  );
  return nut;
}

/** Hai dòng phụ chung của một bản ghi đã xoá: ai xoá, lúc nào; lý do. */
const dongPhu = (x: { xoaLuc: string; nguoiXoa: string }, lyDo: string): HTMLElement[] => [
  h("span", { class: "o-phu" }, `Xoá lúc ${dateTime(x.xoaLuc)}${x.nguoiXoa ? ` bởi ${x.nguoiXoa}` : ""}`),
  h("span", { class: "o-phu" }, `Lý do: ${lyDo}`),
];

function dongDon(d: Api.DonTrongThungRacDto): HTMLElement {
  const nut = nutKhoiPhuc({
    tieuDe: `Khôi phục đơn ${d.maDon}?`,
    hauQua: "Đơn trở lại y nguyên như trước khi xoá và hiện lại ở mọi màn hình của người được xem đơn. Đường dẫn biên nhận và mã QR đã gửi khách dùng lại được; vé không tự cấp lại — khách vẫn đi thì mở đơn, bấm «Cấp vé».",
    duong: `/api/orders/${encodeURIComponent(d.id)}/khoi-phuc`,
    baoXong: `Đã khôi phục đơn ${d.maDon}.`,
    taiLai: taiDon,
  });
  return h(
    "div",
    { class: "dong", "data-nut-xuong": "", "data-order-id": d.id },
    h("span", { class: "dong-chu" }, h("span", null, h("a", { href: `/order?id=${encodeURIComponent(d.id)}` }, d.maDon), d.tenHienThi ? ` · ${d.tenHienThi}` : null), ...dongPhu(d, d.lyDo)),
    nut,
  );
}

function dongHoSo(x: Api.HoSoTrongThungRacDto): HTMLElement {
  const kieu = nhanKieuHoSo(x.loai);
  const nut = nutKhoiPhuc({
    tieuDe: `Khôi phục hồ sơ ${x.tenHienThi}?`,
    hauQua: HAU_QUA_KHOI_PHUC_HO_SO, // một bản với dải trên màn hồ sơ (web/parties.ts)
    duong: `/api/parties/${encodeURIComponent(x.id)}/khoi-phuc`,
    baoXong: `Đã khôi phục hồ sơ ${x.tenHienThi}.`,
    taiLai: taiHoSo,
  });
  return h(
    "div",
    { class: "dong", "data-nut-xuong": "", "data-party-id": x.id },
    h("span", { class: "dong-chu" }, h("span", null, h("a", { href: `/parties?id=${encodeURIComponent(x.id)}` }, x.tenHienThi), kieu ? ` · ${kieu}` : null), ...dongPhu(x, chuLyDoDaXoa(x.lyDo))),
    nut,
  );
}

function dongTaiKhoan(x: Api.TaiKhoanTrongThungRacDto): HTMLElement {
  const nut = nutKhoiPhuc({
    tieuDe: `Khôi phục tài khoản ${x.tenHienThi}?`,
    hauQua: "Tài khoản trở lại cùng hồ sơ của người này nhưng vẫn ngưng: không đăng nhập được cho tới khi bấm «Kích hoạt lại» ở Quản lý tài khoản. «Quyền xoá» của người này tính lại theo công tắc vai trò hiện hành.",
    duong: `/api/staff/${encodeURIComponent(x.id)}/khoi-phuc`,
    baoXong: `Đã khôi phục tài khoản ${x.tenHienThi}.`,
    taiLai: taiTaiKhoan,
  });
  // Lối mở bản ghi đầy đủ (ADR-0238 Đ6; đợt sửa cuối Task 7b mục 17): hồ sơ của tài khoản ở Danh bạ — dải «đã xoá», khôi phục qua dòng này. Tài khoản chưa có hồ sơ ⇒ chỉ tên.
  const ten = x.hoSoId ? h("a", { href: `/parties?id=${encodeURIComponent(x.hoSoId)}` }, x.tenHienThi) : x.tenHienThi;
  return h("div", { class: "dong", "data-nut-xuong": "", "data-staff-id": x.id }, h("span", { class: "dong-chu" }, h("span", null, ten), ...dongPhu(x, chuLyDoDaXoa(x.lyDo))), nut);
}

/** Tải một khối: đếm cho hàng lọc, dòng hoặc câu rỗng; lỗi ⇒ khuôn lỗi máy chủ có «Thử lại» (chỉ khối đó). */
async function taiKhoi<T>(loai: LoaiDaXoa, doc: () => Promise<T[]>, dong: (x: T) => HTMLElement, rong: string): Promise<void> {
  const k = khoi[loai];
  try {
    const ds = await doc();
    dem[loai] = ds.length;
    k.ds.hidden = ds.length === 0;
    replaceChildren(k.ds, ...ds.map(dong));
    replaceChildren(k.tt, ds.length === 0 ? trangThaiHeThong("rong", { cau: rong }) : null);
  } catch (err) {
    dem[loai] = null;
    k.ds.hidden = true;
    replaceChildren(k.tt, trangThaiHeThong("loi-may-chu", { loi: err instanceof ApiError ? err : null, thuLai: () => void taiKhoi(loai, doc, dong, rong) }));
  }
  veLoc();
}
function taiDon(): Promise<void> {
  return taiKhoi("don", async () => (await api<Api.ThungRacDonResponse>("/api/orders/thung-rac")).don, dongDon, "Chưa có đơn nào đã xoá.");
}
function taiHoSo(): Promise<void> {
  return taiKhoi("ho_so", async () => (await api<Api.ThungRacHoSoResponse>("/api/parties/thung-rac")).hoSo, dongHoSo, "Chưa có hồ sơ nào đã xoá.");
}
function taiTaiKhoan(): Promise<void> {
  return taiKhoi("tai_khoan", async () => (await api<Api.ThungRacTaiKhoanResponse>("/api/staff/thung-rac")).taiKhoan, dongTaiKhoan, "Chưa có tài khoản nào đã xoá.");
}
const taiHet = (): Promise<unknown> => Promise.all([taiDon(), taiHoSo(), taiTaiKhoan()]);

if (!moTrang("thungRac", staff)) {
  trangThaiToanTrang("403", { cau: "Chỉ Toàn quyền xem được dữ liệu đã xoá.", trangDau: homeRedirect(staff) ?? "/" });
} else {
  for (const l of LOAI_DA_XOA) replaceChildren(khoi[l].tt, trangThaiHeThong("dang-tai", { khuon: "danh-sach" }));
  veLoc();
  lienKetQuyenXoa.hidden = !can(staff, "account.view"); // lối sang khối «Quyền xoá theo vai trò» ở Quản lý tài khoản (cùng ô với trang đó)
  await taiHet();
  window.addEventListener("can-tai-lai", () => void taiHet());
}
