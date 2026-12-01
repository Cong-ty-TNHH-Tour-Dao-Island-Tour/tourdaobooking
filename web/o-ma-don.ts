// Ô «mã đơn» của một dòng sổ / hàng chờ (ADR-0238 «Tên gọi», ADR-0165 Đ3 — Task 7): đơn còn sống ⇒ liên kết mở đơn; đơn ở Thùng rác (máy chủ gắn `nhanDon` «Đơn đã xoá»)
// ⇒ chữ «<mã> · Đơn đã xoá» (mã chỉ khi máy chủ gửi), KHÔNG liên kết — người không phải Toàn quyền mở sẽ chỉ gặp «Dữ liệu này đã bị xoá»; Toàn quyền mở đơn từ trang «Thùng rác».
// Không mã (dòng không gắn đơn) ⇒ «—». Chữ ở hàm thuần `chuMaDon` (src/shared/thung-rac.ts, có bài). Không innerHTML.
import { chuMaDon } from "../src/shared/thung-rac";
import { h } from "./dom";

export function oMaDon(d: { orderId?: string | null; maDon?: string | null; nhanDon?: string }, thuoc: Record<string, string> = {}): HTMLElement {
  if (!d.nhanDon && d.orderId && d.maDon) return h("a", { ...thuoc, href: `/order?id=${encodeURIComponent(d.orderId)}` }, d.maDon);
  return h("span", { ...thuoc, ...(d.nhanDon ? { "data-don-da-xoa": "" } : {}) }, chuMaDon(d));
}
