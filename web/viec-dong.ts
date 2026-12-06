// Nút «⋯» (việc khác) dùng chung cho một dòng / một trang: màn Dịch vụ & giá (dòng dịch vụ, dòng nhóm, màn hẹp — web/catalog.ts, web/catalog-kiem-ve.ts) và trang
// Chi tiết đơn (kế hoạch 2026-12-05 lô 2). Tách khỏi web/catalog-kiem-ve.ts để trang đơn dùng được mà không kéo theo các tệp của màn Dịch vụ & giá (ngừng bán theo ngày,
// giá mùa vụ, trả lúc check-in…). Tệp này phải giữ nhỏ: chỉ nhập bảng trượt, nút «⋯» của web/hoa-hong-menu.ts và h(). web/orders.ts (gói trang Đơn hàng, có trần dung
// lượng ở src/goi-trang-nhe.test.ts, không còn byte dư) KHÔNG được nhập tệp này: nó kéo theo web/hoa-hong-menu.ts.
import { moBangTruot } from "./bang-truot";
import { nutViecKhac } from "./hoa-hong-menu";
import { h } from "./dom";

/**
 * Nút «⋯» (việc khác) của một dòng (khung gốc, đợt D2): các việc ít dùng của dòng dồn vào một bảng trượt để dòng chỉ còn một nút chữ
 * (trần chữ đậm của khuôn Danh sách). `viec` là các nút đã gắn sẵn việc (nút ẩn hay `null` bị bỏ); không còn việc nào thì không có nút «⋯».
 * Bấm một việc: bảng đóng và trả tiêu điểm về nút «⋯» TRƯỚC (pha bắt sự kiện), rồi việc của nút mới chạy — vì `moBangTruot` / `hoiXacNhan` không mở khi còn một
 * bảng đang mở. Nút của tệp khác (Ngừng bán theo ngày, Giá mùa vụ, Trả sau theo dịch vụ) lấy chính nó làm nút mở, mà nút đó đã rời trang cùng bảng «⋯»: `traTieuDiemVe` trả tiêu điểm về nút «⋯» khi bảng của việc đó đóng (làm ở đây, không ở bang-truot.ts — tệp đó nằm trong gói trang Đơn hàng có trần dung lượng).
 */
export function nutViecDong(tenDong: string, viec: readonly (HTMLButtonElement | null | false | undefined)[]): HTMLButtonElement | null {
  const ds = viec.filter((b): b is HTMLButtonElement => !!b && !b.hidden);
  if (ds.length === 0) return null;
  for (const b of ds) {
    b.classList.add("nut", "hh-viec-nut");
    b.dataset.cap ??= "phu";
  }
  const mo = nutViecKhac(tenDong, () => {
    const than = h("div", { class: "hh-viec-ds" }, ...ds);
    const bang = moBangTruot({ title: tenDong, body: [than], foot: [], opener: mo });
    if (bang) than.addEventListener("click", (e) => (e.target as Element).closest("button") && bang.close(), true);
  });
  for (const b of ds) b.addEventListener("click", () => traTieuDiemVe(mo));
  return mo;
}

/** Sau khi một việc trong bảng «⋯» mở bảng trượt của nó (nút mở đã rời trang nên bảng đó không trả được tiêu điểm): chờ bảng ấy đóng hẳn rồi đưa tiêu điểm
 *  về nút «⋯» của dòng, nếu tiêu điểm đang lạc (thân trang). Việc không mở bảng nào trong 10 giây thì thôi theo dõi. */
function traTieuDiemVe(mo: HTMLElement): void {
  let daMo = !!document.querySelector(".sheet-root");
  const theo = new MutationObserver(() => {
    const conBang = !!document.querySelector(".sheet-root");
    if (conBang) { daMo = true; return; }
    if (!daMo) return;
    theo.disconnect();
    if (mo.isConnected && (document.activeElement === document.body || document.activeElement === null)) mo.focus();
  });
  theo.observe(document.body, { childList: true });
  setTimeout(() => { if (!daMo) theo.disconnect(); }, 10_000);
}
