// Màn "Giao diện" (ADR-0087, chỉ Toàn quyền — ô settings.ops): chỉnh núm → xem trước NGAY trên chính trang (style.setProperty trên <html>,
// chỉ máy này) → "Áp dụng cho mọi người" (PUT /api/giao-dien, khoá lạc quan version). Kiểm bằng CÙNG tệp thuần với máy chủ.
// Form dựng MỘT lần (dungForm); mỗi lần chỉnh chỉ cập nhật xem trước, lớp is-doi, câu lỗi và nút — để ô chọn màu đang mở không bị đóng khi kéo.
// Kho chủ đề (ADR-0241): khối «Chủ đề» là khối ĐẦU cột chính, đứng NGOÀI #gd-form và dựng MỘT lần (dungKhoiChuDe) — dungForm chỉ dựng lại khối núm, nên ô chọn chủ đề
// đang có tiêu điểm không mất khi đổi. Lựa chọn là khoá `chu-de` trong cùng tập ghi đè `dangSua`; núm đã chỉnh đè lên chủ đề (danh sách «núm đang che chủ đề»).
import { CHU_DE, KHOA_CHU_DE, timChuDe } from "../src/shared/chu-de";
import { NUM, PHONG, bienCss, giaTriHieuLuc, giaTriKhiBoGhiDe, kiemGiaoDien, numCheChuDe, type Num } from "../src/shared/giao-dien";
import { can } from "../src/shared/permissions";
import { ApiError, api, type Api } from "./api";
import { byId, h, replaceChildren, type Child } from "./dom";
import { dsDong, khoi, thanhNut } from "./khung";
import { orderCard } from "./order-card";
import { dungBangDieuKhienTruong } from "./bang-dieu-khien-truong";
import { initShell, showError } from "./shell";

const NHOM: readonly [Num["nhom"], string][] = [["nen-chu", "Màu nền và chữ"], ["thanh", "Thanh tác vụ"], ["nut", "Nút"], ["chu", "Phông và cỡ chữ"]];
const errorEl = byId("error");
const formEl = byId("gd-form") as HTMLFormElement;
const xemEl = byId("gd-xem-truoc");
const apDungBtn = byId("gd-ap-dung") as HTMLButtonElement;
const boBtn = byId("gd-bo") as HTMLButtonElement;
const macDinhBtn = byId("gd-mac-dinh") as HTMLButtonElement;
const xacNhanEl = byId("gd-xac-nhan");

let daLuu: Record<string, string> = {}; // bản trên máy chủ
let dangSua: Record<string, string> = {}; // bản đang chỉnh (ghi đè)
let version = 0;
const daApLenTrang = new Set<string>();
/** Phần tử của từng dòng — để capNhat() sửa tại chỗ thay vì dựng lại. */
const dong = new Map<string, { hang: HTMLElement; input: HTMLElement; veMacDinh: HTMLButtonElement; loi: HTMLElement }>();
/** Khối «Chủ đề»: ô chọn theo mã ("" = chưa chọn), câu lỗi của khoá `chu-de`, danh sách núm đang che chủ đề — capNhat() đồng bộ cả ba theo `dangSua`. */
const oChuDe = new Map<string, HTMLInputElement>();
const loiChuDeEl = h("p", { class: "gd-loi", role: "alert", hidden: true });
const cheEl = h("div", { id: "gd-che-chu-de", hidden: true });
let cheDangVe = ""; // danh sách núm che đang vẽ (khoá nối) — chỉ dựng lại khi đổi, không dựng lại ở mỗi lần kéo ô màu
const NHAN_NUM = new Map(NUM.map((n) => [n.khoa, n.nhan] as const));

/** Tắt thẻ link /giao-dien.css (hoặc đường cũ /api/giao-dien.css) của trang này: bản đã lưu không được che bản đang chỉnh. */
function tatBanDaLuu(): void {
  for (const l of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) if (/^\/(api\/)?giao-dien\.css/.test(l.getAttribute("href") ?? "")) l.disabled = true;
}

/** Giá trị đang HIỆU LỰC của núm (ghi đè riêng, nếu không thì theo núm cha, nếu không thì mặc định) — ô hiện đúng thứ trang đang dùng. */
const giaTri = (k: string): string => giaTriHieuLuc(dangSua, k);
const giongNhau = (a: Record<string, string>, b: Record<string, string>) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

/** Áp bản đang chỉnh lên CHÍNH trang này (xem trước thật) — gỡ token cũ trước rồi đặt lại. Trang này TẮT tệp giao diện công ty (xem tatBanDaLuu),
 *  nên nó hiện đúng "app.css mặc định + chủ đề đang chọn + các chỉnh sửa hiện tại" (bienCss đặt token chủ đề trước, núm sau — ADR-0241 Đ(e)) — chính là thứ sẽ được
 *  áp dụng; không đặt cứng giá trị mặc định (làm gãy quan hệ cha→con của token). */
function apXemTruoc(): void {
  const root = document.documentElement;
  for (const t of daApLenTrang) root.style.removeProperty(t);
  daApLenTrang.clear();
  for (const [t, v] of bienCss(dangSua)) { root.style.setProperty(t, v); daApLenTrang.add(t); }
}

function oNhap(n: Num): HTMLElement {
  const id = `gd-${n.khoa}`;
  // Chỉ bỏ ghi đè khi giá trị bằng thứ núm SẼ có nếu không ghi đè (núm con: giá trị của núm cha), nếu không thì đổi núm cha sau đó sẽ lặng lẽ kéo núm con đi theo.
  const doi = (v: string) => { if (v === giaTriKhiBoGhiDe(dangSua, n.khoa)) delete dangSua[n.khoa]; else dangSua[n.khoa] = v; capNhat(); };
  let input: HTMLElement;
  if (n.loai === "mau") input = h("input", { id, type: "color", value: giaTri(n.khoa), oninput: (e: Event) => doi((e.target as HTMLInputElement).value) });
  else if (n.loai === "phong") input = h("select", { id, onchange: (e: Event) => doi((e.target as HTMLSelectElement).value) },
    ...Object.entries(PHONG).map(([ma, p]) => h("option", { value: ma, selected: ma === giaTri(n.khoa) }, p.ten)));
  else if (n.loai === "dam") input = h("select", { id, onchange: (e: Event) => doi((e.target as HTMLSelectElement).value) },
    ...[400, 500, 600, 700].filter((d) => d >= n.min! && d <= n.max!).map((d) => h("option", { value: String(d), selected: String(d) === giaTri(n.khoa) }, String(d))));
  else input = h("input", { id, type: "number", inputmode: "numeric", min: String(n.min), max: String(n.max), step: "1", value: giaTri(n.khoa),
    oninput: (e: Event) => doi((e.target as HTMLInputElement).value) });
  const veMacDinh = h("button", { type: "button", class: "nut", "data-cap": "loi", hidden: true, onclick: () => { delete dangSua[n.khoa]; dungForm(); capNhat(); } }, "Về mặc định"); // lối chữ nhỏ trong dòng núm (giữ dáng cũ; bảng động từ xếp «Về» là nút phụ — nút viền to trong mỗi dòng làm khối nặng)
  const loi = h("p", { class: "gd-loi", role: "alert", hidden: true });
  const hang = h("div", { class: "gd-dong" },
    h("label", { for: id }, n.nhan, n.loai === "co" && h("span", { class: "muted" }, ` (${n.min}–${n.max}px)`)),
    input, veMacDinh, loi);
  dong.set(n.khoa, { hang, input, veMacDinh, loi });
  return hang;
}

/** Dựng form MỘT lần theo `dangSua` hiện tại (gọi lại chỉ khi đổi nguồn: nạp, bỏ thay đổi, về mặc định, đổi chủ đề, bỏ phần chỉnh riêng của một núm).
 *  Khuôn Thiết lập (ADR-0222): mỗi nhóm núm một khối của khung; dòng núm (nhãn trái, ô phải) giữ dáng `.gd-dong` của màn. Khối «Chủ đề» nằm ngoài #gd-form, không dựng lại ở đây. */
function dungForm(): void {
  dong.clear();
  replaceChildren(formEl, ...NHOM.map(([nhom, ten]) => khoi({ tieuDe: ten, idTieuDe: `gd-nhom-${nhom}` },
    ...NUM.filter((n) => n.nhom === nhom).map((n) => oNhap(n)))));
}

/** Khối «Chủ đề» (ADR-0241 Đ(c)): «Chưa chọn chủ đề» rồi các chủ đề của kho theo thứ tự CHU_DE, mỗi chủ đề kèm câu mô tả; chọn là xem trước NGAY như núm,
 *  «Áp dụng cho mọi người» mới lưu. Nhóm chọn một dùng `fieldset.nhom-chon` của khung (không thêm luật bố cục). Chỉ dựng cho Toàn quyền. */
function dungKhoiChuDe(): HTMLElement {
  const luaChon = (ma: string, ten: string, moTa: string | null): Child[] => {
    const id = `gd-chu-de-${ma || "chua-chon"}`;
    const o = h("input", { type: "radio", name: "gd-chu-de", id, value: ma, "aria-describedby": moTa === null ? undefined : `${id}-mo-ta`,
      onchange: () => { if (ma) dangSua[KHOA_CHU_DE] = ma; else delete dangSua[KHOA_CHU_DE]; dungForm(); capNhat(); } });
    oChuDe.set(ma, o);
    return [h("label", { for: id }, o, h("span", null, ten)), moTa === null ? null : h("p", { id: `${id}-mo-ta` }, moTa)];
  };
  return khoi({ tieuDe: "Chủ đề", idTieuDe: "gd-nhom-chu-de", moTa: "Chủ đề là bộ màu và độ bo góc làm sẵn cho cả công ty. Núm nào đã chỉnh riêng ở dưới thì vẫn giữ màu đã chỉnh.", thuoc: { id: "gd-chu-de" } },
    h("fieldset", { class: "nhom-chon", "aria-labelledby": "gd-nhom-chu-de" },
      ...luaChon("", "Chưa chọn chủ đề (giao diện hiện tại)", null), // ADR-0241 Đ(f): tên trạng thái chưa chọn
      ...CHU_DE.flatMap((c) => luaChon(c.ma, c.ten, c.moTa))),
    loiChuDeEl, cheEl);
}

/** Danh sách «núm đang che chủ đề» (ADR-0241 Đ(d)): núm màu đã chỉnh riêng khi đang chọn chủ đề, mỗi núm một nút «Về theo chủ đề» (cùng việc với nút trong dòng núm).
 *  Chỉ dựng lại khi danh sách đổi. */
function veChe(): void {
  const che = numCheChuDe(dangSua);
  const khoa = che.join(" ");
  if (khoa === cheDangVe) return;
  cheDangVe = khoa;
  cheEl.hidden = che.length === 0;
  if (che.length === 0) { replaceChildren(cheEl); return; }
  replaceChildren(cheEl,
    h("p", null, "Các núm màu sau đang chỉnh riêng nên che màu của chủ đề:"),
    dsDong(null, ...che.map((k, i) => h("div", { class: "dong" },
      h("span", { id: `gd-che-${k}` }, NHAN_NUM.get(k) ?? k),
      h("button", { type: "button", class: "nut", "data-cap": "phu", "aria-describedby": `gd-che-${k}`, onclick: () => veTheoChuDe(k, i) }, "Về theo chủ đề")))));
}

/** «Về theo chủ đề» ở danh sách: bỏ phần chỉnh riêng của núm (như nút trong dòng núm), rồi đưa tiêu điểm sang nút kế tiếp của danh sách; hết thì về ô chủ đề đang chọn. */
function veTheoChuDe(khoa: string, viTri: number): void {
  delete dangSua[khoa];
  dungForm();
  capNhat();
  const nut = cheEl.querySelectorAll<HTMLButtonElement>("button");
  (nut.length > 0 ? nut[Math.min(viTri, nut.length - 1)] : oChuDe.get(dangSua[KHOA_CHU_DE] ?? ""))?.focus();
}

function capNhat(): void {
  apXemTruoc();
  const loi = kiemGiaoDien(dangSua);
  const loiTheoO = new Map<string, string>();
  for (const l of loi) if (l.khoa) loiTheoO.set(l.khoa, l.message);
  const coChuDe = timChuDe(dangSua[KHOA_CHU_DE]) !== null;
  for (const [khoa, d] of dong) {
    const doi = dangSua[khoa] !== undefined;
    d.hang.classList.toggle("is-doi", doi);
    d.veMacDinh.hidden = !doi;
    d.veMacDinh.textContent = coChuDe ? "Về theo chủ đề" : "Về mặc định"; // ADR-0241 Đ(d): đang chọn chủ đề thì bỏ phần chỉnh riêng là về giá trị của chủ đề
    const m = loiTheoO.get(khoa);
    d.loi.textContent = m ?? "";
    d.loi.hidden = !m;
    // Núm con chưa ghi đè riêng đi theo núm cha (hay theo chủ đề): làm tươi giá trị hiện ở ô (không dựng lại ô, không đụng ô đang được gõ).
    if (!doi && d.input instanceof HTMLInputElement && d.input !== document.activeElement) {
      const hl = giaTri(khoa);
      if (d.input.value !== hl) d.input.value = hl;
    }
  }
  // Khối «Chủ đề»: ô đang chọn theo bản đang chỉnh (nạp, Bỏ thay đổi, Về mặc định toàn bộ, tải lại khi người khác vừa đổi đều qua đây), lỗi của khoá `chu-de`, danh sách núm che.
  for (const [ma, o] of oChuDe) o.checked = ma === (dangSua[KHOA_CHU_DE] ?? "");
  const loiCd = loiTheoO.get(KHOA_CHU_DE);
  loiChuDeEl.textContent = loiCd ?? "";
  loiChuDeEl.hidden = !loiCd;
  veChe();
  const coDoi = !giongNhau(dangSua, daLuu);
  apDungBtn.disabled = !coDoi || loi.length > 0;
  boBtn.disabled = !coDoi;
}

/** Một thẻ đơn mẫu dựng bằng ĐÚNG thành phần thẻ đơn của app (web/order-card.ts) — chữ tĩnh, bấm vào không đi đâu cả. */
function theDonMau(): HTMLElement {
  const { el } = orderCard({
    id: "mau", href: "#", orderCode: "TD-MAU", status: "confirmed", departDate: "2026-10-05", pickupTime: "07:30",
    customerName: "Chị Nguyễn Thu Hà", customerPhone: "0901 234 567", pax: { adult: 6, child: 0, senior: 0, infant: 0 },
    total: 7_200_000, serviceNames: ["Tour 4 đảo"], staffName: "Nhân viên mẫu", createdAt: "2026-10-01T03:00:00.000Z",
    customerNote: null, pickupPlace: "Khách sạn mẫu", index: 1,
  });
  el.addEventListener("click", (e) => { if ((e.target as Element).closest("a, .order-row-phone")) { e.preventDefault(); e.stopPropagation(); } }, true);
  return el;
}

function dungXemTruoc(): void {
  replaceChildren(xemEl,
    h("div", { class: "gd-xem-thanh" }, h("span", null, "Thanh trên"), h("span", { class: "gd-xem-chuong" }, "Thông báo")),
    h("div", { class: "gd-xem-ben" }, h("span", { class: "sidebar-item" }, "Trang chủ"), h("span", { class: "sidebar-item", "aria-current": "page" }, "Đơn hàng")),
    h("h2", null, "Tiêu đề mục"),
    h("p", null, "Chữ nội dung: Chị Nguyễn Thu Hà · Tour 4 đảo · 6 khách."),
    h("p", { class: "muted" }, "Chữ phụ: Đón tại khách sạn lúc 07:30."),
    theDonMau(),
    // Thị giác 1.70: "Lưu" = nút lưu / xác nhận chính đặc màu (núm "Nền/Chữ nút lưu, xác nhận"); "Nút phụ" = .nut[data-cap="phu"] nhạt (núm "Màu chính nhạt").
    h("div", { class: "gd-xem-nut" }, h("button", { type: "button", class: "nut", "data-cap": "chinh" }, "Lưu"), h("button", { type: "button", class: "nut", "data-cap": "phu" }, "Nút phụ"),
      h("button", { type: "button", class: "nut" }, "Nút viền"), h("button", { type: "button", class: "nut", "data-tong": "san-ho" }, "Xác nhận đơn")));
}

async function napLai(): Promise<void> {
  const r = await api<Api.GiaoDienDto>("/api/giao-dien");
  daLuu = { ...r.tokens };
  dangSua = { ...r.tokens };
  version = r.version;
  dungForm();
  capNhat();
}

function hoiXacNhan(): void {
  replaceChildren(xacNhanEl,
    h("p", null, "Áp dụng giao diện này cho mọi người? Mọi người sẽ thấy sau một đến hai lần chuyển trang."),
    thanhNut(null,
      h("button", { type: "button", class: "nut", "data-cap": "chinh", onclick: () => void apDung() }, "Áp dụng"),
      h("button", { type: "button", class: "nut", "data-cap": "loi", onclick: () => { xacNhanEl.hidden = true; } }, "Thôi")));
  xacNhanEl.hidden = false;
}

async function apDung(): Promise<void> {
  xacNhanEl.hidden = true;
  showError(errorEl, null);
  apDungBtn.disabled = true;
  try {
    const r = await api<Api.GiaoDienDto>("/api/giao-dien", { method: "PUT", body: { tokens: dangSua, version } });
    daLuu = { ...r.tokens };
    version = r.version;
    showError(errorEl, null);
    // Làm mới bản đệm của service worker NGAY (nó phục vụ bản cũ rồi cập nhật ở nền, ADR-0102): yêu cầu bỏ qua bộ nhớ HTTP để lần chuyển trang kế tiếp của CHÍNH máy này thấy màu mới.
    void fetch("/giao-dien.css", { cache: "reload" }).catch(() => undefined);
  } catch (err) {
    if (err instanceof ApiError && err.code === "stale") {
      try { await napLai(); showError(errorEl, err.message); } catch { showError(errorEl, "Không tải được cài đặt giao diện."); }
    }
    else showError(errorEl, err instanceof ApiError ? err.message : "Không kết nối được máy chủ.");
  } finally { capNhat(); }
}

void (async () => {
  const staff = await initShell();
  if (!staff) return;
  if (!can(staff, "settings.ops")) {
    showError(errorEl, "Chỉ người phụ trách hệ thống được đổi giao diện.");
    for (const el of [formEl, xemEl, apDungBtn.closest(".khoi") as HTMLElement]) el.hidden = true; // #gd-form mang lớp gop (display: contents) nhưng [hidden] vẫn thắng (luật chung !important)
    return;
  }
  tatBanDaLuu();
  dungXemTruoc();
  formEl.before(dungKhoiChuDe()); // ADR-0241: khối «Chủ đề» là khối đầu cột chính, chỉ dựng sau khi đã biết là Toàn quyền
  apDungBtn.onclick = hoiXacNhan;
  boBtn.onclick = () => { dangSua = { ...daLuu }; dungForm(); capNhat(); };
  macDinhBtn.onclick = () => { dangSua = {}; dungForm(); capNhat(); };
  try { await napLai(); } catch (err) { showError(errorEl, err instanceof ApiError ? err.message : "Không tải được cài đặt giao diện."); }
  await dungBangDieuKhienTruong(byId("bdk"), (cau) => showError(errorEl, cau)); // ADR-0194 đợt 1: khối riêng, lỗi tải của nó không chặn phần màu
})();
