// Huy hiệu trạng thái đơn (gỡ lớp `.badge` cũ, đợt G2 1/12/2026): một nơi cho Chi tiết đơn và thẻ đơn. Bộ thành phần chung `.huy-hieu[data-tong]`, luôn có hình.
import { h } from "./dom";
import { icon, type IconName } from "./icons";
import type { KhoaTrangThai } from "../src/shared/order-status-label";

const KIEU: Record<KhoaTrangThai, [string, IconName]> = { draft: ["cat", "clock"], confirmed: ["la", "check"], cancelled: ["xam", "ban"], delivered: ["bien", "money"], completed: ["bien", "checkCircle"] };

export function huyHieuTrangThai(tt: { khoa: KhoaTrangThai; nhan: string }, thuoc?: Record<string, string>): HTMLElement {
  const [tong, hinh] = KIEU[tt.khoa];
  return h("span", { class: "huy-hieu", "data-tong": tong, "data-trang-thai": tt.khoa, ...thuoc }, icon(hinh, 14), tt.nhan);
}
