// Trang mục lục «Thiết lập» (điện thoại, đợt 0 Task 5): mỗi dòng = một mục nhóm THIẾT LẬP mà bảng mục trả cho người này. Chỉ điều hướng, không gọi API riêng.
// Khuôn Thiết lập của khung gốc (ADR-0222, đợt E): mỗi nhóm con một khối (`khoi` kiểu bảng, tên nhóm ở đầu khối), dòng bằng `dsDong`; các mục đứng phẳng liền nhau gom vào một khối không tên.
import { khoiThietLap, moTrang, thanhBen } from "../src/shared/muc-giao-dien";
import { homeRedirect } from "../src/shared/start-page";
import { byId, h } from "./dom";
import { icon, type IconName } from "./icons";
import { dsDong, khoi } from "./khung";
import { initShell, trinhBay } from "./shell";
import { trangThaiToanTrang } from "./trang-thai-he-thong";

const staff = await initShell();
if (!moTrang("thietLap", staff)) {
  trangThaiToanTrang("403", { trangDau: homeRedirect(staff) ?? "/" });
} else {
  const nav = byId("tl-muc");
  const muc = thanhBen({ staff }, "/thiet-lap").find((g) => g.nhom === "THIẾT LẬP")?.muc ?? [];
  const dongMuc = (m: (typeof muc)[number]): HTMLElement => {
    // Việc 16: hình của mục (khai cùng chỗ với thanh bên máy tính) đứng bên trái chữ, cùng hình ở mọi khổ.
    const a = h("a", { class: "dong", href: m.href }, m.bieuTuong && h("span", { class: "tl-muc-hinh" }, icon(m.bieuTuong as IconName, 20)), h("span", { class: "tl-muc-chu" }, m.nhan));
    const { badge, badgeClass } = trinhBay(m.trang, false);
    if (m.trang === "dichVu" && badge)
      void badge().then((n) => {
        if (n > 0) a.append(h("span", { class: `sidebar-item-badge ${badgeClass ?? ""}` }, String(n)));
      });
    return a;
  };
  // Nhóm con hiện sẵn, có tiêu đề (đặc tả 2026-11-26-menu-thiet-lap-nhieu-tang, câu 2: chủ chọn «hiện sẵn»). Nhóm một mục và danh sách ≤ 5 mục hiện phẳng.
  let phang: HTMLElement | null = null; // khối không tên đang gom các mục đứng phẳng liền nhau
  let soNhom = 0;
  for (const k of khoiThietLap(muc)) {
    if (!("muc" in k)) {
      if (!phang) { phang = dsDong(null); nav.append(khoi({}, phang)); } // khối không đầu: vỏ thường (có đệm trên), khối kiểu bảng chỉ đệm dưới đầu khối
      phang.append(dongMuc(k));
    } else {
      phang = null;
      const idTieuDe = `tl-nhom-${++soNhom}`;
      nav.append(khoi({ kieu: "bang", tieuDe: k.nhomGap.nhan, idTieuDe }, dsDong(null, ...k.muc.map(dongMuc))));
    }
  }
}
