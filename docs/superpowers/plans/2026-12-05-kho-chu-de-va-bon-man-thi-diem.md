# Kho chủ đề và bốn màn thí điểm — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Toàn quyền chọn được chủ đề Tĩnh hoặc Biển ở màn Giao diện (lô 1, ADR-0241), rồi bốn màn thí điểm bày nội dung theo bản vẽ (lô 2).

**Architecture:** Chủ đề là dữ liệu thuần ở `src/shared/chu-de.ts`; `src/shared/giao-dien.ts` biết chủ đề khi kiểm, tính giá trị hiệu lực và dựng CSS; máy chủ lưu khoá `chu-de` trong JSON `gd_setting.tokens` (không migration) và phục vụ `/giao-dien.css` với ETag theo băm nội dung. Lô 2 chỉ đổi cách bày (DOM, lớp chung), không đổi dữ liệu hay API.

**Tech Stack:** TypeScript thuần, DOM qua `h()`, Cloudflare Worker + D1, `node --test`, esbuild. Không thư viện chạy.

**Spec:** `docs/adr/ADR-0241-kho-chu-de-giao-dien.md` (lô 1); `docs/superpowers/specs/2026-12-05-hop-dong-thiet-ke-giao-dien/DAC-TA.md` mục 2, 2b, 3 bước 1 (lô 2). Bản vẽ: `~/tourdao-hop-dong-thiet-ke-2026-12-05/ban-ve-hai-huong/` (ngoài kho).

## Global Constraints

- Không thêm thư viện chạy; không migration ở lô 1 (ADR-0241 Đ(c)).
- Chữ giao diện tiếng Việt có dấu; chữ nút và nhãn mới tra / thêm vào `src/shared/bang-tham-chieu*.ts` (ADR-0167); `npm test` đỏ nếu lệch.
- Không `innerHTML`; dựng bằng `h()` (`web/dom.ts`). CSS mới chỉ dùng token, sau dấu mốc PWA của `public/app.css`.
- Trần ở `src/khung-goc.test.ts`, `src/ngon-ngu-thi-giac.test.ts`, `src/cap-nut.test.ts` chỉ được hạ, không nới.
- `src/shared/chu-de.ts` KHÔNG được vào gói của trang nào ngoài `web/giao-dien.ts` (trần `src/goi-trang-nhe.test.ts`; gói Đơn hàng không còn byte dư).
- Giá trị hai chủ đề lấy đúng bảng ADR-0241 Đ(b) và mục «Giá trị» dưới đây; không lấy cỡ tiêu đề 26/28 của bản vẽ.
- `--c-status-bar` giữ `#ffffff` ở mọi chủ đề.
- Lần lưu nhỏ, thông điệp tiếng Việt (tiêu đề nói việc, thân nói vì sao), dòng cuối `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Không push, không gộp main, không deploy, không đụng D1 remote.
- Hàng rào mới (bài kiểm mới) phải được quan sát chặn thật một lần (sửa cố ý → đỏ → hoàn nguyên) và ghi dòng ở `docs/SO-HANG-RAO.md` (Hiến pháp P16).

## Giá trị hai chủ đề (chốt cho thi công)

| Khoá | `tinh` (Tĩnh) | `bien` (Biển) |
|---|---|---|
| núm `nen-trang` | #fafafa | #eef3f7 |
| núm `nen-the` | #ffffff | #ffffff |
| núm `chu-chinh` | #18181b | #0f172a |
| núm `chu-phu` | #5f5f68 | #526077 |
| núm `vien` | #ececef | #e2e8f0 |
| núm `mau-chinh` | #0c4a6e | #0c4a6e |
| núm `mau-chinh-nhat` | #eaf2f8 | #e3eef6 |
| núm `nen-thanh-ben` | #ffffff | #f7fafc |
| núm `nen-muc-chon` | #f1f1f3 | #e3eef6 |
| núm `chu-muc-chon` | #18181b | #0c4a6e |
| núm `nen-nut-chot` | #0c4a6e | #c0392b |
| `--c-card` | #ffffff | #ffffff |
| `--c-accent-strong` | #083a57 | #96271a |
| `--c-accent-soft` | #eaf2f8 | #fef2f0 |
| `--radius-md`, `--radius-lg`, `--radius-tile` | 10px | 16px |
| `--radius-sm`, `--radius-xs` | 8px | 12px |
| `--c-tile-bg` / `--c-tile` | #f4f4f5 / #3f3f46 | #e3eef6 / #0c4a6e |
| `--c-sidebar-hover` | #f4f4f5 | #ffffff |
| `--c-primary-soft-hover` | #d6e6f2 | #cfe0ee |
| `--c-soft-hover` | #f4f4f5 | #e9f0f6 |
| `--c-input-border` | #d4d4d8 | #c9d4e0 |
| `--c-btn-primary-hover-bg` | #0b5c84 | #0b5c84 |
| `--c-tile-all-bg` | #f4f4f5 | #eef2f6 |
| `--c-ntf-unread` | #f3f7fa | #f4f9fd |

Tên hiện: «Tĩnh» — «Gần như một màu, nền trắng xám, một màu nhấn biển đậm.»; «Biển» — «Nền xanh nhạt, bo tròn hơn, nút chốt màu san hô.»

## Review Focus

1. JSON đã lưu thiếu khoá `chu-de` hoặc mang mã chủ đề lạ (dữ liệu cũ, lui bản) → hiện như «chưa chọn», giữ nguyên các núm. Bài: Task 2 bước 1 (`docTokensDaLuu`).
2. Đã chọn chủ đề mà một núm đang lưu thành khó đọc trên nền chủ đề → PUT trả 400 nêu tên núm, màn hiện lỗi ở dòng núm đó. Bài: Task 2 (kiemGiaoDien) + Task 5 (kịch bản Chrome bước «đổi chủ đề có núm che»).
3. Trang Đăng nhập, màn bảo trì (chưa có phiên) vẫn nhận màu chủ đề qua `/giao-dien.css` công khai. Bài: Task 3 bước e2e (GET không phiên trả token chủ đề).
4. Máy đã đệm `/giao-dien.css` cũ sau khi đổi chủ đề hoặc sau một bản phát hành đổi giá trị chủ đề → ETag khác, máy lấy bản mới. Bài: Task 3 (`etagCss` đổi khi CSS đổi mà `version` giữ nguyên).
5. Màn Giao diện tắt tệp đã lưu để xem trước → xem trước phải gồm cả token chủ đề đang chọn, không chỉ núm. Bài: Task 2 (`bienCss` có token chủ đề) + Task 5 (kịch bản Chrome đọc `--c-surface-alt` của `<html>` sau khi chọn Tĩnh = #fafafa).

---

## Lô 1 — Kho chủ đề (ADR-0241)

### Task 1: Dữ liệu chủ đề `src/shared/chu-de.ts`

**Files:**
- Create: `src/shared/chu-de.ts`, `src/shared/chu-de.test.ts`, `src/chu-de-khop-app-css.test.ts`

**Interfaces:**
- Produces:
  - `export const KHOA_CHU_DE = "chu-de"`
  - `export interface ChuDe { readonly ma: string; readonly ten: string; readonly moTa: string; readonly num: Readonly<Record<string, string>>; readonly them: Readonly<Record<string, string>> }`
  - `export const CHU_DE: readonly ChuDe[]` — đúng hai mục, thứ tự `tinh`, `bien`, giá trị theo bảng «Giá trị».
  - `export function timChuDe(ma: unknown): ChuDe | null`
  - `export const TOKEN_THEM: readonly string[]` — tập khoá của `them` (giống nhau ở mọi chủ đề).
- Không import `giao-dien.ts` (tránh vòng import; `giao-dien.ts` sẽ import tệp này).

- [ ] **Step 1: Viết bài đỏ** `src/shared/chu-de.test.ts`:
  - `timChuDe("tinh")?.ten === "Tĩnh"`, `timChuDe("bien")?.ten === "Biển"`, `timChuDe("x") === null`, `timChuDe(undefined) === null`, `timChuDe("tinh;}") === null`.
  - mọi chủ đề có cùng tập khoá `num` và cùng tập khoá `them`; `them` không có `--c-status-bar`.
  - giá trị `them`: khoá `--radius-*` khớp `/^\d+px$/`, khoá khác khớp `/^#[0-9a-f]{6}$/`; không chuỗi nào chứa `color-mix`.
  - mỗi chủ đề có đúng hai giá trị bo khác nhau trong `--radius-sm, --radius-xs, --radius-md, --radius-lg, --radius-tile`.
  - trần (chỉ được hạ): `CHU_DE.length <= 2`; số màu hex khác nhau trong mỗi chủ đề (gộp `num` và `them`) `<=` con số đếm được lúc viết (ghi số vào hằng `TRAN_MAU_CHU_DE` trong tệp test, kèm chú thích «ADR-0241 Đ(i), chỉ được hạ»).
- [ ] **Step 2: Viết bài đỏ** `src/chu-de-khop-app-css.test.ts`: mọi khoá trong `TOKEN_THEM` có khai ở `:root` của `public/app.css` (dò như `src/giao-dien-mac-dinh.test.ts`). Bài này đỏ tới Task 4 vì `--c-tile`, `--c-tile-bg` chưa có.
- [ ] **Step 3: Chạy** `node --test src/shared/chu-de.test.ts` → FAIL (tệp chưa có).
- [ ] **Step 4: Viết `src/shared/chu-de.ts`** theo Interfaces và bảng «Giá trị»; `timChuDe` dùng `Object.hasOwn`-kiểu tra theo mã, nhận `unknown`.
- [ ] **Step 5: Chạy** `node --test src/shared/chu-de.test.ts` → PASS.
- [ ] **Step 6: Lưu** `git add src/shared/chu-de.ts src/shared/chu-de.test.ts src/chu-de-khop-app-css.test.ts && git commit` (thông điệp: «Kho chủ đề: dữ liệu Tĩnh và Biển (ADR-0241)»).

### Task 2: `src/shared/giao-dien.ts` biết chủ đề

**Files:**
- Modify: `src/shared/giao-dien.ts` (`kiemGiaoDien`, `giaTriHieuLuc`, `giaTriKhiBoGhiDe`, `bienCss`, `docTokensDaLuu`; thêm `numCheChuDe`, `etagCss`)
- Test: `src/shared/giao-dien.test.ts` (thêm bài), `src/token-giao-dien.test.ts` (nếu cần thêm cặp chủ đề)

**Interfaces:**
- Consumes: `KHOA_CHU_DE`, `CHU_DE`, `timChuDe` (Task 1).
- Produces (chữ ký giữ nguyên cho hàm cũ):
  - `kiemGiaoDien(tokens: unknown): LoiGiaoDien[]` — nhận thêm khoá `chu-de` (giá trị phải là mã có trong `CHU_DE`, lỗi: `{ khoa: "chu-de", message: "Chủ đề không có trong kho — tải lại trang." }`); xét tương phản bằng giá trị hiệu lực CÓ chủ đề.
  - `giaTriHieuLuc(tokens, khoa): string` — thứ tự: `tokens[khoa]` → `timChuDe(tokens["chu-de"])?.num[khoa]` → núm cha (`CHA`, đệ quy qua chính hàm này) → `MAC_DINH`.
  - `giaTriKhiBoGhiDe(tokens, khoa): string` — giá trị chủ đề của núm nếu có, nếu không thì như cũ.
  - `bienCss(tokens): [string, string][]` — trước hết các cặp của chủ đề đang chọn (phần `num` qua token của núm và `KEO_THEO`, rồi phần `them` nguyên khoá), sau đó các cặp của núm đã đặt (khai sau thắng). Khoá `chu-de` không tự sinh cặp nào.
  - `docTokensDaLuu(json: string): Record<string, string>` — giữ `chu-de` khi mã có trong kho, bỏ khi lạ; giữ núm như cũ.
  - `export function numCheChuDe(tokens: Readonly<Record<string, string>>): string[]` — khi đã chọn chủ đề: các khoá núm loại `mau` đang ghi đè (theo thứ tự `NUM`); chưa chọn → `[]`.
  - `export async function etagCss(css: string): Promise<string>` — `"` + 16 ký tự hex đầu của SHA-256 (`crypto.subtle`) của `css` + `"`.

- [ ] **Step 1: Viết bài đỏ** (thêm vào `src/shared/giao-dien.test.ts`):
  - `giaTriHieuLuc({ "chu-de": "tinh" }, "nen-trang") === "#fafafa"`; `giaTriHieuLuc({ "chu-de": "tinh" }, "chu-thanh-ben") === "#5f5f68"` (qua cha); `giaTriHieuLuc({ "chu-de": "tinh", "nen-trang": "#ffffff" }, "nen-trang") === "#ffffff"`; `giaTriHieuLuc({ "chu-de": "tinh", "nen-trang": "#ffffff" }, "nen-thanh-ben") === "#ffffff"` (chủ đề khai thẳng thanh bên).
  - `giaTriKhiBoGhiDe({ "chu-de": "tinh", "nen-trang": "#ffffff" }, "nen-trang") === "#fafafa"`.
  - `kiemGiaoDien({ "chu-de": "tinh" })` và `{ "chu-de": "bien" }` trả `[]`; cũng `[]` khi kèm bộ núm đang chạy `{ "phong-noi-dung": "noto-sans", "dam-noi-dung": "500", "dam-nhan": "600" }`.
  - `kiemGiaoDien({ "chu-de": "xyz" })[0].khoa === "chu-de"`; chèn CSS `{ "chu-de": "tinh;}body{display:none}" }` bị chặn và `dungCss` của nó là `":root{}"`.
  - Một bộ núm hợp lệ khi chưa chọn chủ đề nhưng khó đọc trên nền một chủ đề: `kiemGiaoDien(bo)` là `[]`, còn `kiemGiaoDien({ ...bo, "chu-de": <mã> })` có lỗi gắn đúng khoá núm đó (người viết bài tự chọn giá trị bằng `tuongPhan`, ghi chú phép tính).
  - `bienCss({ "chu-de": "tinh", "nen-trang": "#ffffff" })`: có cặp `["--radius-md", "10px"]`; cặp `--c-surface-alt` CUỐI CÙNG là `#ffffff`.
  - `docTokensDaLuu('{"chu-de":"bien","nen-trang":"#ffffff"}')` giữ cả hai; `docTokensDaLuu('{"chu-de":"xyz","nen-trang":"#ffffff"}')` deep-equal `{ "nen-trang": "#ffffff" }`.
  - `numCheChuDe({ "nen-trang": "#ffffff" })` deep-equal `[]`; `numCheChuDe({ "chu-de": "tinh", "nen-trang": "#ffffff", "phong-noi-dung": "nunito" })` deep-equal `["nen-trang"]`.
  - `await etagCss(":root{}")` khớp `/^"[0-9a-f]{16}"$/`; hai chuỗi CSS khác nhau cho hai ETag khác nhau; cùng chuỗi cho cùng ETag.
  - Cặp tương phản phần `them` của mọi chủ đề ≥ 4,5:1: `--c-tile` trên `--c-tile-bg`; `#ffffff` trên `nen-nut-chot` và trên `--c-accent-strong`; `mau-chinh` trên `--c-primary-soft-hover`.
- [ ] **Step 2: Chạy** `node --test src/shared/giao-dien.test.ts` → FAIL ở các bài mới.
- [ ] **Step 3: Sửa `src/shared/giao-dien.ts`** theo Interfaces; giữ nguyên các bài cũ xanh (đặc biệt «từ chối khoá lạ», «chặn chèn CSS»).
- [ ] **Step 4: Chạy** `node --test src/shared/giao-dien.test.ts src/giao-dien-mac-dinh.test.ts src/token-giao-dien.test.ts src/shared/chu-de.test.ts` → PASS.
- [ ] **Step 5: Lưu** (thông điệp: «Giao diện công ty hiểu chủ đề: kiểm, giá trị hiệu lực, dựng CSS (ADR-0241)»).

### Task 3: Máy chủ — ETag theo băm, nhật ký có chủ đề, e2e

**Files:**
- Modify: `src/modules/giao-dien/index.ts` (`phucVuCss`), `src/modules/giao-dien/rules.ts` (`chiTietDoi`)
- Test: `src/modules/giao-dien/rules.test.ts`, `tests/e2e/giao-dien.mjs`

**Interfaces:**
- Consumes: `etagCss`, `dungCss`, `docTokensDaLuu` (Task 2); `timChuDe`, `KHOA_CHU_DE` (Task 1).
- Produces: `chiTietDoi(cu, moi): string` — khoá `chu-de` hiện nhãn «Chủ đề», giá trị là TÊN chủ đề, vắng là «Chưa chọn».

- [ ] **Step 1: Viết bài đỏ** `src/modules/giao-dien/rules.test.ts`: `chiTietDoi({}, { "chu-de": "bien" }) === "Chủ đề: Chưa chọn → Biển"`; `chiTietDoi({ "chu-de": "tinh" }, { "chu-de": "bien" }) === "Chủ đề: Tĩnh → Biển"`; bài cũ giữ nguyên.
- [ ] **Step 2: Chạy** `node --test src/modules/giao-dien/rules.test.ts` → FAIL.
- [ ] **Step 3: Sửa `chiTietDoi`**; sửa `phucVuCss`: dựng CSS trước, `etag = await etagCss(css)`, so `If-None-Match` sau.
- [ ] **Step 4: Chạy** `node --test src/modules/giao-dien/rules.test.ts src/modules/giao-dien/chinh-sach-route.test.ts` → PASS.
- [ ] **Step 5: Thêm vào `tests/e2e/giao-dien.mjs`**: Toàn quyền PUT `{ tokens: { "chu-de": "tinh" }, version }` → 200; GET `/giao-dien.css` KHÔNG phiên chứa `--c-surface-alt:#fafafa` và `--radius-md:10px`, ETag dạng `"<16 hex>"`; GET lại với `If-None-Match` đó → 304; PUT `"chu-de": "xyz"` → 400; PUT về `{}` → CSS lại là `:root{}`. Chạy: `npm run test:e2e -- giao-dien` → PASS (cần mạng).
- [ ] **Step 6: Lưu** (thông điệp: «Giao diện công ty: ETag theo nội dung CSS, nhật ký ghi chủ đề (ADR-0241)»).

### Task 4: Token ô biểu tượng ở `public/app.css`

**Files:**
- Modify: `public/app.css` (`:root`: thêm `--c-tile-bg: var(--c-primary-soft);` và `--c-tile: var(--c-primary);` cạnh nhóm token ô biểu tượng; `.dash-o-hop` đổi `color` và `background-color` sang hai token mới)
- Test: `src/chu-de-khop-app-css.test.ts` (từ đỏ thành xanh), `src/ngon-ngu-thi-giac.test.ts`, `src/khung-goc.test.ts`, `src/giao-dien-mac-dinh.test.ts`

- [ ] **Step 1: Chạy** `node --test src/chu-de-khop-app-css.test.ts` → FAIL (thiếu `--c-tile`, `--c-tile-bg`).
- [ ] **Step 2: Sửa `public/app.css`** như trên; giá trị mặc định là `var()` nên giao diện «chưa chọn» không đổi một điểm ảnh.
- [ ] **Step 3: Chạy** `node --test src/chu-de-khop-app-css.test.ts src/ngon-ngu-thi-giac.test.ts src/khung-goc.test.ts src/giao-dien-mac-dinh.test.ts src/token-giao-dien.test.ts` → PASS, mọi trần không đổi.
- [ ] **Step 4: Lưu** (thông điệp: «app.css: token ô biểu tượng để chủ đề đổi được (ADR-0241)»).

### Task 5: Màn Giao diện — khối «Chủ đề»

**Files:**
- Modify: `web/giao-dien.ts`, `public/giao-dien.html`, `src/shared/bang-tham-chieu-viec.ts` hoặc tệp bảng tương ứng (chữ mới), kịch bản `giao-dien-smoke.mjs` (bản mới nhất ở `docs/evidence/2026-12-01-go-lop-cu-g1/kich-ban/`; chép sang `docs/evidence/2026-12-05-kho-chu-de/kich-ban/` rồi sửa)
- Test: `src/giao-dien-hoi-bang-quyen.test.ts`, `src/bang-tham-chieu.test.ts`, `src/khung-goc.test.ts` (chạy lại, không nới)

**Interfaces:**
- Consumes: `CHU_DE`, `KHOA_CHU_DE`, `timChuDe` (Task 1); `numCheChuDe`, `giaTriHieuLuc`, `giaTriKhiBoGhiDe`, `bienCss`, `kiemGiaoDien` (Task 2).

- [ ] **Step 1: Dựng khối «Chủ đề»** ở ĐẦU cột chính (trước các khối núm), bằng `khoi({ tieuDe: "Chủ đề" }, …)` và thành phần chung sẵn có (không thêm luật bố cục CSS mới — trần `src/khung-goc.test.ts`): một nhóm ô chọn một (radio có `<label>`) gồm «Chưa chọn (giao diện hiện tại)», «Tĩnh», «Biển», mỗi lựa chọn kèm `moTa`. Chọn → đặt hoặc xoá `dangSua["chu-de"]` → `dungForm(); capNhat();` (xem trước đổi ngay trên trang).
- [ ] **Step 2: Danh sách «núm đang che chủ đề»**: trong khối Chủ đề, khi `numCheChuDe(dangSua)` khác rỗng, hiện một câu kèm tên các núm và mỗi tên một nút lối «Bỏ ghi đè» (xoá ghi đè của núm đó rồi `dungForm(); capNhat();`).
- [ ] **Step 3: Nhãn nút trong dòng núm**: khi đã chọn chủ đề, nút «Về mặc định» của dòng núm hiện chữ «Về theo chủ đề» (hành vi giữ: xoá ghi đè của núm). Nút «Về mặc định toàn bộ» giữ nguyên (xoá cả chủ đề lẫn núm).
- [ ] **Step 4: Chữ mới vào bảng tham chiếu**: «Bỏ ghi đè», «Về theo chủ đề» (nút cục bộ, không ghi máy chủ — khai đúng loại theo `docs/CHANGE-GUIDE.md` công thức z34; tên đã chốt bởi ADR-0241, không phải `cho-chon`). Chạy `node --test src/bang-tham-chieu.test.ts src/cap-nut.test.ts src/giao-dien-hoi-bang-quyen.test.ts src/khung-goc.test.ts` → PASS; `npm run typecheck` → 0 lỗi.
- [ ] **Step 5: Kịch bản Chrome** `docs/evidence/2026-12-05-kho-chu-de/kich-ban/giao-dien-smoke.mjs` (chép từ bản G1, thêm bước): chọn Tĩnh → `getComputedStyle(document.documentElement).getPropertyValue("--c-surface-alt").trim() === "#fafafa"`; đặt núm «Nền trang» rồi thấy dòng «Bỏ ghi đè»; áp dụng → mở trang khác thấy `--radius-md` = `10px`; chọn «Chưa chọn» rồi áp dụng → về `#f4f6f8`. Chạy ở 1040 và 390 sau `npm run build:web` (cần `AXE_JS=$PWD/node_modules/axe-core/axe.min.js`). Ghi kết quả vào `README-kich-ban.md` cùng thư mục. Ảnh không vào kho.
- [ ] **Step 6: Lưu** (thông điệp: «Màn Giao diện: khối Chủ đề, núm đang che chủ đề (ADR-0241)»).

### Task 6: Tài liệu, sổ hàng rào, nhật ký thay đổi lô 1

**Files:**
- Modify: `docs/data-dictionary.json` (mô tả cột `tokens` của `gd_setting`: thêm khoá `chu-de`), chạy `npm run dict`; `docs/CHANGE-GUIDE.md` công thức z9 (thêm «Thêm một chủ đề»; câu «Tắt khẩn `UPDATE gd_setting SET tokens='{}'` nay xoá cả chủ đề»); `docs/SO-HANG-RAO.md` (dòng cho bài trần và tương phản chủ đề, có ngày quan sát chặn thật); `src/shared/changelog.ts` (mục `3.67`, ngày `2026-12-05`, mục «moi»: «Toàn quyền chọn được chủ đề giao diện Tĩnh hoặc Biển ở màn Giao diện; chưa chọn thì mọi thứ giữ như cũ.»; lô 2 thêm mục vào cùng phiên bản); `docs/SYSTEM-DESIGN.md` mục nói về giao diện công ty (một câu, mô tả).

- [ ] **Step 1: Quan sát chặn thật**: sửa cố ý một giá trị `--c-tile` của Tĩnh thành `#f0f0f0` → `node --test src/shared/giao-dien.test.ts` đỏ; thêm chủ đề thứ ba giả → `node --test src/shared/chu-de.test.ts` đỏ; hoàn nguyên → xanh. Ghi ngày vào `docs/SO-HANG-RAO.md`.
- [ ] **Step 2: Sửa tài liệu** như trên; `npm run dict`.
- [ ] **Step 3: Chạy** `node --test src/shared/changelog.test.ts` → PASS; `npm run dict` rồi `git diff --stat docs/DATA-DICTIONARY.md` chỉ đổi đúng dòng cột `tokens`.
- [ ] **Step 4: Lưu** (thông điệp: «Tài liệu và sổ hàng rào cho kho chủ đề; nhật ký thay đổi 3.67»).

### Kiểm lô 1

- `npm run typecheck` 0 lỗi; `npm test` xanh (chạy MỘT lần ở cuối cả hai lô nếu lô 2 nối tiếp ngay; nếu lô 2 dừng thì chạy cho riêng lô 1).
- `nguoi-kiem-doc-lap` đọc mã thật của lô 1 (việc lớn: luật, dữ liệu đã lưu). Không chặn lô 2 khởi công.

---

## Lô 2 — Bốn màn thí điểm

(Bổ sung sau khi bốn trợ lý khảo sát báo về; không khởi công lô 2 trước khi phần này được viết.)
