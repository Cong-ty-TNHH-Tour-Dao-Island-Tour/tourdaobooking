// «Chọn nhiều đơn» ở trang Đơn hàng (đặc tả 2026-12-05-xoa-nhieu-don). Bảng chọn trên các đơn ĐANG HIỆN trong danh sách, hỏi xác nhận, rồi gọi lần lượt lệnh xoá lẻ
// với cờ `nhieuDon` (máy chủ đòi ô `data.trash.bulk` và bỏ qua đơn đã có tiền). Giao diện chỉ ẩn / hiện nút; máy chủ quyết từng đơn.
import { TOI_DA_XOA_NHIEU, cauTongKet, chayXoaNhieu, type DonXoa, type KetQuaXoaNhieu } from "../src/shared/xoa-nhieu";
import { api } from "./api";
import { hoiXacNhan, moBangTruot } from "./bang-truot";
import { h, replaceChildren } from "./dom";

export interface DonChon extends DonXoa { moTa: string }

export function moChonNhieuDon(dons: readonly DonChon[], opener: HTMLElement, sauKhiXoa: () => void): void {
  const chon = new Set<string>();
  const dem = h("p", { class: "muted", role: "status" });
  const xoa = h("button", { type: "button", class: "nut", "data-tong": "nguy-hiem", "data-action": "xoa-da-chon", disabled: true }, "Xoá đơn đã chọn");
  const lyDo = h("input", { type: "text", class: "o", maxLength: 300, autocomplete: "off", id: "xn-ly-do" });
  const o = dons.map((d) => {
    const tich = h("input", { type: "checkbox", value: d.id });
    tich.addEventListener("change", () => {
      if (tich.checked) chon.add(d.id);
      else chon.delete(d.id);
      ve();
    });
    return { tich, dong: h("label", { class: "chon-dong" }, tich, h("span", null, `${d.maDon} · ${d.moTa}`)) };
  });
  function ve(): void {
    dem.textContent = `Đã chọn ${chon.size} / ${TOI_DA_XOA_NHIEU} đơn.`;
    xoa.disabled = chon.size === 0;
    for (const x of o) x.tich.disabled = !x.tich.checked && chon.size >= TOI_DA_XOA_NHIEU;
  }
  ve();
  const bang = moBangTruot({
    title: "Chọn nhiều đơn",
    body: [
      h("p", { class: "muted" }, dons.length === 0 ? "Danh sách đang hiện không có đơn nào." : "Chỉ gồm các đơn đang hiện trong danh sách. Muốn thêm thì đóng, bấm «Tải thêm» hoặc lọc."),
      ...o.map((x) => x.dong),
      h("label", { for: "xn-ly-do" }, "Lý do xoá (không bắt buộc, không ghi số điện thoại)"),
      lyDo,
    ],
    foot: [dem, xoa],
    opener,
  });
  if (!bang) return;
  xoa.addEventListener("click", () => {
    const ds = dons.filter((d) => chon.has(d.id));
    const chu = lyDo.value.trim();
    bang.close(false);
    void (async () => {
      const dongY = await hoiXacNhan({ tieuDe: `Xoá ${ds.length} đơn?`, hauQua: "Đơn đã có tiền, còn vé hoặc còn khách trên chuyến sẽ được bỏ qua. Đơn đã xoá khôi phục được ở «Dữ liệu đã xoá».", nhanNguyHiem: "Xoá", opener });
      if (dongY) await chay(ds, chu, opener, sauKhiXoa);
    })();
  });
}

async function chay(ds: readonly DonChon[], lyDo: string, opener: HTMLElement, sauKhiXoa: () => void): Promise<void> {
  const tienDo = h("p", { role: "status" });
  const dong = h("button", { type: "button", class: "nut", "data-cap": "phu", disabled: true }, "Đóng");
  const bang = moBangTruot({ title: "Xoá nhiều đơn", body: [tienDo], foot: [dong], opener, onClosed: sauKhiXoa });
  if (!bang) return;
  bang.setBusy(true);
  const kq = await chayXoaNhieu(
    ds,
    (id) => api(`/api/orders/${encodeURIComponent(id)}/xoa`, { method: "POST", body: { lyDo, nhieuDon: true } }),
    (thu, tong) => { tienDo.textContent = `Đang xoá đơn ${thu} / ${tong}…`; },
  );
  replaceChildren(bang.body, ...veKetQua(kq));
  bang.setBusy(false);
  dong.disabled = false;
  dong.addEventListener("click", () => bang.close());
}

function veKetQua(kq: KetQuaXoaNhieu): HTMLElement[] {
  const ds = (tieuDe: string, dong: string[]) => (dong.length === 0 ? [] : [h("h3", null, tieuDe), ...dong.map((c) => h("p", null, c))]);
  return [
    h("p", { role: "status" }, h("strong", null, cauTongKet(kq))),
    ...(kq.viSaoDung ? [h("p", { class: "alert", role: "alert" }, kq.viSaoDung)] : []),
    ...ds("Bỏ qua", kq.boQua.map((b) => `${b.maDon}: ${b.lyDo}`)),
    ...ds("Chưa rõ đã xoá chưa (tải lại để xem)", kq.chuaRo ? [kq.chuaRo] : []),
    ...ds("Chưa thử", kq.chuaThu),
    ...ds("Đã xoá", kq.daXoa),
  ];
}
