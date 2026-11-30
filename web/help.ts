// Trang Nhật ký thay đổi (bản vẽ Hỗ trợ › Hướng dẫn, mục E). Hướng dẫn đã sang /huong-dan. Mở trang là tính đã xem: chấm đỏ ở menu tắt, bản chưa xem vẫn ghi «chưa xem» trong trang.
// Bố cục: khuôn Trang đọc của khung gốc (ADR-0222, đợt E — bản nháp chờ chủ duyệt ảnh): mỗi phiên bản một khối (web/khung.ts), các mục là danh sách dòng.
import { APP_NAME, APP_VERSION, formatLongDate, formatReleaseLine } from "../src/shared/app-info";
import { CHANGELOG, CHANGE_KIND_LABEL, isNewForViewer, type ChangeKind } from "../src/shared/changelog";
import { byId, h, replaceChildren } from "./dom";
import { markHelpSeen, readHelpSeen } from "./help-seen";
import { icon, type IconName } from "./icons";
import { initShell } from "./shell";
import { dsDong, khoi } from "./khung";

const TONG: Record<ChangeKind, { tong: string; hinh: IconName }> = { moi: { tong: "cat", hinh: "plus" }, sua: { tong: "la", hinh: "check" }, doi: { tong: "bien", hinh: "swap" } };

const seenBefore = readHelpSeen();
markHelpSeen(APP_VERSION);
replaceChildren(byId("release"), `${APP_NAME} · bạn đang dùng ${formatReleaseLine().replace("Phiên bản", "bản").replace(" · ngày", ", ngày")}`);
/** Một phiên bản = một khối: tên phiên bản ở đầu khối (kèm «chưa xem» nếu người xem chưa mở bản này), các mục là danh sách dòng. */
function khoiBan(note: (typeof CHANGELOG)[number]): HTMLElement {
  const k = khoi(
    { tieuDe: `Phiên bản ${note.version} — ngày ${formatLongDate(note.date)}`, idTieuDe: `nk-${note.version}` },
    dsDong({ "data-cot-nhan": "" }, // data-cot-nhan: chờ luật CSS cột nhãn (báo cáo đợt E); chưa có luật thì dòng xếp như danh sách dòng thường
      ...note.items.map((it) =>
        h("div", { class: "dong" },
          h("span", { class: "huy-hieu", "data-tong": TONG[it.kind].tong }, icon(TONG[it.kind].hinh, 14), CHANGE_KIND_LABEL[it.kind]),
          h("div", { class: "dong-chu" }, h("span", null, it.text),
            // Lối sang bài: liên kết chữ cao bằng vùng chạm ([data-loi-mo]); không dùng .nut vì tên bài dài phải xuống dòng ở điện thoại (nút không xuống dòng).
            it.bai && h("p", { "data-loi-mo": "" }, h("a", { href: `/huong-dan?bai=${encodeURIComponent(it.bai.id)}` }, `Hướng dẫn: ${it.bai.ten}`)))))),
  );
  if (isNewForViewer(note.version, seenBefore, APP_VERSION)) {
    k.querySelector(".khoi-dau")?.append(h("span", { class: "nk-chua-xem" }, h("span", { class: "new-dot", role: "img", "aria-label": "Bản bạn chưa xem" }), "chưa xem"));
  }
  return k;
}

replaceChildren(byId("changelog"), ...CHANGELOG.map(khoiBan));

await initShell();
