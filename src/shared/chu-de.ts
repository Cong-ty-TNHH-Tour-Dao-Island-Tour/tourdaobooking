// Kho chủ đề giao diện (ADR-0241): bộ giá trị token CÓ TÊN, khai trong mã, danh sách ĐÓNG; Toàn quyền chọn một chủ đề cho cả công ty ở màn Giao diện.
// Luật THUẦN, không I/O, dùng chung máy chủ (module giao-dien) ↔ màn chỉnh (web/giao-dien.ts) qua src/shared/giao-dien.ts. KHÔNG import giao-dien.ts (tệp đó import tệp này).
// Hai phần của mỗi chủ đề: `num` = giá trị theo khoá núm ADR-0087 (chỉ núm màu; kiểm bằng chính kiemGiaoDien), `them` = token không phải núm (bo góc, ô biểu tượng,
// màu rê chuột…), tên thật ở :root của public/app.css. Thứ tự hiệu lực: núm đã đặt > chủ đề > app.css (ADR-0241 Đ(d)). --c-status-bar giữ #ffffff ở mọi chủ đề.
// Thêm chủ đề = thêm một mục dưới đây, qua bài kiểm (src/shared/chu-de.test.ts có trần chỉ được hạ), kèm ADR hoặc chủ duyệt bằng ảnh. Không có chủ đề do người dùng tự tạo.

/** Khoá dành riêng trong JSON `gd_setting.tokens`, đặt PHẲNG cạnh khoá núm (ADR-0241 Đ(c)): `{"chu-de":"bien","phong-noi-dung":"noto-sans",…}`. */
export const KHOA_CHU_DE = "chu-de";

export interface ChuDe {
  readonly ma: string;
  readonly ten: string;
  readonly moTa: string;
  /** Giá trị theo khoá núm. Núm chủ đề không khai thì đi theo núm cha (CHA) rồi app.css, như khi chưa chọn chủ đề. */
  readonly num: Readonly<Record<string, string>>;
  /** Token CSS không phải núm, ghi thẳng vào :root của /giao-dien.css. Mọi chủ đề khai cùng một tập khoá (TOKEN_THEM). */
  readonly them: Readonly<Record<string, string>>;
}

/** Giá trị theo bảng ADR-0241 Đ(b) và mục «Giá trị hai chủ đề» của kế hoạch thi công 2026-12-05 (nguồn: bản vẽ hai hướng, ngoài kho). */
export const CHU_DE: readonly ChuDe[] = [
  {
    ma: "tinh", ten: "Tĩnh", moTa: "Gần như một màu, nền trắng xám, một màu nhấn biển đậm.",
    num: {
      "nen-trang": "#fafafa", "nen-the": "#ffffff", "chu-chinh": "#18181b", "chu-phu": "#5f5f68", vien: "#ececef",
      "mau-chinh": "#0c4a6e", "mau-chinh-nhat": "#eaf2f8",
      "nen-thanh-ben": "#ffffff", "nen-muc-chon": "#f1f1f3", "chu-muc-chon": "#18181b",
      // ADR-0241 giả định 2: ở Tĩnh cả nhóm nút chốt (Tạo đơn, Xác nhận đơn, nút tròn «+», ô «Tạo đơn» Trang chủ) theo màu nhấn biển đậm, không san hô.
      "nen-nut-chot": "#0c4a6e",
    },
    them: {
      "--c-card": "#ffffff", "--c-accent-strong": "#083a57", "--c-accent-soft": "#eaf2f8",
      "--radius-md": "10px", "--radius-lg": "10px", "--radius-tile": "10px", "--radius-sm": "8px", "--radius-xs": "8px",
      "--c-tile-bg": "#f4f4f5", "--c-tile": "#3f3f46",
      "--c-sidebar-hover": "#f4f4f5", "--c-primary-soft-hover": "#d6e6f2", "--c-soft-hover": "#f4f4f5", "--c-input-border": "#d4d4d8",
      "--c-btn-primary-hover-bg": "#0b5c84", "--c-tile-all-bg": "#f4f4f5", "--c-ntf-unread": "#f3f7fa",
    },
  },
  {
    ma: "bien", ten: "Biển", moTa: "Nền xanh nhạt, bo tròn hơn, nút chốt màu san hô.",
    num: {
      "nen-trang": "#eef3f7", "nen-the": "#ffffff", "chu-chinh": "#0f172a", "chu-phu": "#526077", vien: "#e2e8f0",
      "mau-chinh": "#0c4a6e", "mau-chinh-nhat": "#e3eef6",
      "nen-thanh-ben": "#f7fafc", "nen-muc-chon": "#e3eef6", "chu-muc-chon": "#0c4a6e",
      "nen-nut-chot": "#c0392b",
    },
    them: {
      "--c-card": "#ffffff", "--c-accent-strong": "#96271a", "--c-accent-soft": "#fef2f0",
      "--radius-md": "16px", "--radius-lg": "16px", "--radius-tile": "16px", "--radius-sm": "12px", "--radius-xs": "12px",
      "--c-tile-bg": "#e3eef6", "--c-tile": "#0c4a6e",
      // Rê chuột thanh bên KHÔNG theo bảng kế hoạch (#ffffff, tức ADR-0241 Đ(b) «như nay»): trên nền thanh bên #f7fafc trắng chỉ 1,05:1, dưới ngưỡng 1,08:1 của bài
      // mặc định (src/token-giao-dien.test.ts, L1 vòng vá 1 Đợt 4). Dùng màu sẵn có của chủ đề #e9f0f6 (1,10:1, không thêm màu). Bài canh: src/shared/giao-dien.test.ts.
      "--c-sidebar-hover": "#e9f0f6", "--c-primary-soft-hover": "#cfe0ee", "--c-soft-hover": "#e9f0f6", "--c-input-border": "#c9d4e0",
      "--c-btn-primary-hover-bg": "#0b5c84", "--c-tile-all-bg": "#eef2f6", "--c-ntf-unread": "#f4f9fd",
    },
  },
];

const THEO_MA: ReadonlyMap<string, ChuDe> = new Map(CHU_DE.map((c) => [c.ma, c] as const));

/** Chủ đề theo mã; mã lạ hay không phải chuỗi → null. Nhận `unknown` vì mã đến từ thân yêu cầu hoặc JSON đã lưu (tra bằng Map: không dính thuộc tính của Object). */
export function timChuDe(ma: unknown): ChuDe | null {
  return typeof ma === "string" ? (THEO_MA.get(ma) ?? null) : null;
}

/** Tập khoá token thêm, giống nhau ở mọi chủ đề (bài src/shared/chu-de.test.ts canh). */
export const TOKEN_THEM: readonly string[] = Object.keys(CHU_DE[0]!.them);
