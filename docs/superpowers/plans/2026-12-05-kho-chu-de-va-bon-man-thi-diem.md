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

**Nguồn chi tiết:** bốn bản khảo sát chỉ đọc ngày 05/12 ở `~/tourdao-hop-dong-thiet-ke-2026-12-05/khao-sat/` (`trangChu.md`, `donHang.md`, `chiTietDon.md`, `dichVuGia.md`): mỗi thay đổi có mã (TC-n, DH-n, DV-n), tệp và hàm, dữ liệu, chữ, bài vướng; mỗi bản có bảng kiểm kê «mọi khối, nút đang có và nơi nó đi». **Người thi công phải đọc bản khảo sát của màn mình trước, làm đúng các mã liệt kê dưới đây, giữ đủ mọi mục trong bảng kiểm kê.** Riêng màn Chi tiết đơn, bản khảo sát dùng mã «DH-n» (trùng tiền tố với Đơn hàng): trong kế hoạch này gọi là «CT-n».

**Không làm lô này** (đi ngược quyết định cũ đã duyệt, cần dữ liệu mới, hoặc cần chủ đặt tên; liệt kê cho chủ ở báo cáo cuối): TC-10, TC-12, TC-13, TC-17, TC-18 (Trang chủ điện thoại giữ thẻ số 2×2 và luật lưới ô bản 1.73); DH-4, DH-6, DH-10…DH-16 (chip lọc, «Đủ tiền», «⋯» có việc trên dòng); CT-10…CT-15 (gom khối điện thoại, rút gọn khối Dịch vụ và Phần đối tác); DV-13, DV-15, DV-16 (trang nhóm riêng).

**Luật riêng lô 2 (thêm vào Global Constraints):**
- Không đổi phép tính tiền, không thêm trường API; chỉ đổi cách bày.
- Không thêm chữ mới cho người dùng ngoài các chỗ ghi «cho-chon» dưới đây; chỗ đó dùng tên khuyến nghị của bản khảo sát và khai dòng `cho-chon` trong bảng tham chiếu (nút) hoặc ghi vào danh sách «chữ chờ chủ chọn» ở báo cáo (nhãn, tiêu đề).
- Không sửa tệp nằm trong gói Đơn hàng trừ khi task ghi rõ: `web/icons.ts`, `web/shell.ts`, `web/format.ts`, `web/dom.ts`, `web/bang-truot.ts`, `web/khung.ts`, `src/shared/muc-giao-dien.ts`, `src/shared/permissions.ts`, `src/shared/hoa-hong-hien-thi.ts`, `src/shared/order-lines.ts`, `src/shared/vn-date.ts`.
- Bốn task màn (8–11) chạy song song trong CÙNG worktree: mỗi task chỉ sửa tệp của màn mình và khối CSS của màn mình trong `public/app.css`; lưu bằng `git commit -m … -- <đường các tệp của mình>`; gặp `index.lock` thì chờ vài giây rồi thử lại. KHÔNG sửa trần ở `src/khung-goc.test.ts` / `src/ngon-ngu-thi-giac.test.ts` (Task 12 hạ trần), KHÔNG chạy `npm run build:web`, kịch bản Chrome hay e2e (Task 12 chạy một lần), chỉ chạy bài `node --test` của màn mình và `npm run typecheck`.
- Bố cục mới dựng bằng thành phần khung có sẵn (`khoi`, `dsDong`, `luoi`, `haiCot`, `cap`, `thanhViec`, `dauTrang` ở `web/khung.ts`; lớp `.ds-dong`, `.dong`, `.dong-chu`, `.o-phu`, `button.dong[aria-current]`) để GỠ được luật CSS riêng của màn; luật bố cục riêng (đếm ở `src/khung-goc.test.ts`) chỉ được giảm.

### Task 7: Nút «⋯» dùng chung `web/viec-dong.ts`

**Files:**
- Create: `web/viec-dong.ts`
- Modify: `web/catalog-kiem-ve.ts` (bỏ hai hàm, nhập từ tệp mới), `web/catalog.ts` (nhập `nutViecDong` từ tệp mới)
- Test: `src/bang-tham-chieu.test.ts`, `src/goi-trang-nhe.test.ts`, `npm run typecheck`

**Interfaces:**
- Produces: `export function nutViecDong(tenDong: string, viec: readonly (HTMLButtonElement | null | false | undefined)[]): HTMLButtonElement | null` — chép nguyên thân từ `web/catalog-kiem-ve.ts` (kèm `traTieuDiemVe` nội bộ), hành vi không đổi: bỏ nút ẩn hoặc null, không còn nút thì trả `null`, mở bảng trượt bằng `nutViecKhac`/`moBangTruot`, trả tiêu điểm về «⋯» khi đóng.

- [ ] **Step 1:** Tạo `web/viec-dong.ts` theo Interfaces; `web/catalog-kiem-ve.ts` xuất lại (`export { nutViecDong } from "./viec-dong"`) hoặc sửa nơi nhập — chọn cách để mọi nơi nhập cũ vẫn chạy.
- [ ] **Step 2:** Chạy `npm run typecheck` (0 lỗi) và `node --test src/bang-tham-chieu.test.ts src/goi-trang-nhe.test.ts` → PASS (gói Đơn hàng không đổi byte vì `web/orders.ts` không nhập tệp này).
- [ ] **Step 3:** Lưu (thông điệp: «Tách nút ⋯ dùng chung ra web/viec-dong.ts cho Chi tiết đơn và Dịch vụ & giá»).

### Task 8: Trang chủ (`/`)

**Files:** `web/home.ts`, `public/index.html`, khối «Trang chủ» của `public/app.css`; tệp thuần chỉ Trang chủ nhập (`src/shared/viec-cua-ban.ts`, `src/shared/viec-gap.ts`, `src/shared/trang-chu-may-tinh.ts`…) khi mã đòi. Bài: các `src/*home*.test.ts`, `src/viec-cua-ban*.test.ts`, `src/trang-chu*.test.ts` đang có (tra `grep -l "home\|trang-chu\|viec-cua-ban" src/*.test.ts`).
- Làm: TC-1, TC-2, TC-3, TC-4, TC-5, TC-6, TC-7, TC-8, TC-9, TC-11, TC-14, TC-15, TC-16 theo bản khảo sát.
- TC-3: nút «Xem đơn chờ xác nhận» đổi từ tông san hô sang cấp chính; giữ dòng phụ «đi hôm nay hoặc ngày mai».
- TC-14: giữ dòng ngày · vai, nút Hướng dẫn, nút Trợ lý ở đầu trang điện thoại.
- Biến thể vai phải còn đủ (Kế toán, Quản trị, Toàn quyền, Bán hàng + Quản lý bán hàng) theo bảng kiểm kê; trạng thái tải, lỗi, trống giữ như mục «Trạng thái phải giữ» của bản khảo sát.
- [ ] **Step 1:** Sửa bài kiểm đang khoá DOM/chữ của Trang chủ cho khớp bố cục mới TRƯỚC (đỏ), rồi sửa mã (xanh).
- [ ] **Step 2:** `node --test <các bài Trang chủ>` và `npm run typecheck` → PASS.
- [ ] **Step 3:** Lưu theo nhóm thay đổi (máy tính; điện thoại; khung xương).

### Task 9: Đơn hàng (`/orders`)

**Files:** `web/orders.ts`, `web/order-card.ts`, `src/shared/bang-don.ts`, `public/orders.html`, khối Đơn hàng của `public/app.css`. Bài: `src/khung-web.test.ts` (khuôn cột), `src/goi-trang-nhe.test.ts` (trần gói, KHÔNG nới), các bài nhắc `order-card`/`orders` (`grep -l "order-card\|orders.html\|bang-don" src/*.test.ts`).
- Làm: DH-1 (cột «Dịch vụ», SĐT dưới tên), DH-2, DH-3, DH-5 (tiền đủ ở điện thoại; bỏ `vndShort` khỏi `order-card.ts` để bù byte), DH-7, DH-8 (giữ nút ▾, đổi dáng), DH-9 (bỏ hai dòng trùng trong phần xổ, để bù byte).
- Chữ «Dịch vụ» ở đầu cột: dùng đúng chữ khối Dịch vụ của Chi tiết đơn (không phải chữ mới).
- [ ] **Step 1:** Bài đỏ: `src/khung-web.test.ts` (hoặc bài khuôn cột tương ứng) đòi vùng `dv` trong `BANG_DON.rong` và `BANG_DON.vua`, và `VUNG_O_DON.dichVu === "dv"`.
- [ ] **Step 2:** Sửa mã → `node --test src/khung-web.test.ts src/goi-trang-nhe.test.ts <bài orders>` và `npm run typecheck` → PASS; gói Đơn hàng ≤ 120.499 byte.
- [ ] **Step 3:** Lưu.

### Task 10: Chi tiết đơn (`/order?id=`) — MÀN CÓ TIỀN

**Files:** `web/order.ts`, `web/order-services.ts` khi cần, `public/order.html`, khối Chi tiết đơn của `public/app.css`. Bài: `src/shared/order-view.test.ts`, các bài nhắc `web/order.ts` (`grep -l "web/order.ts\|order.html" src/*.test.ts`).
- Làm: CT-1 (bỏ dải tóm tắt nền xanh đậm; dòng đầu trang nền sáng gồm huy hiệu trạng thái, ngày đi và giờ đón, số khách viết đủ chữ, dòng «Lập … bởi … · Xác nhận …» — KHÔNG thêm nhãn chữ mới, chỉ ghép giá trị bằng « · »), CT-2 («⋯» gom «Sửa số khách dịch vụ», «Huỷ đơn», «Xoá» qua `nutViecDong` của Task 7; nút vẫn dựng bằng `h("button")` trong `web/order.ts` để máy quét chữ nút thấy), CT-3 («Huỷ đơn» mở bảng trượt chọn lý do, cùng lệnh, cùng thân gửi máy chủ, cùng hộp hỏi lại), CT-4, CT-5, CT-6, CT-7, CT-8, CT-9.
- «Xem ảnh gửi khách» / «Tạo biên nhận cho khách» là MỘT nút đổi chữ theo vai: KHÔNG gom vào «⋯».
- Giữ mọi khối bản vẽ thiếu (Vé điện tử, Ảnh bàn giao, Ghi chú thanh toán, Phí đưa đón, Hình thức thanh toán, danh sách khoản thu, khối Kế toán, Tiền của đơn huỷ, phân định, các nút của đơn nháp, dải Thùng rác, dải Chờ xác nhận, Xe đón, đặt gấp) — đối chiếu bảng kiểm kê của bản khảo sát.
- Đơn mọi trạng thái (nháp, chờ xác nhận, đã xác nhận, đã huỷ) và mọi vai (văn phòng, Kế toán, Đối tác, Thực tập, HDV) vẫn ra đúng nút như trước, chỉ đổi chỗ.
- [ ] **Step 1:** Bài đỏ cho hàm thuần nào thay đổi (ví dụ chọn nút cho «⋯» theo trạng thái nếu tách ra `src/shared/order-view.ts`); sửa bài đang khoá DOM của dải tóm tắt.
- [ ] **Step 2:** Sửa mã → `node --test src/shared/order-view.test.ts <bài order>` và `npm run typecheck` → PASS.
- [ ] **Step 3:** Lưu theo nhóm (đầu trang và «⋯»; huỷ đơn bằng bảng trượt; sắp lại khối).

### Task 11: Dịch vụ & giá (`/catalog`)

**Files:** `web/catalog.ts`, `web/catalog-kiem-ve.ts` và các tệp `web/catalog-*.ts` khi cần, `public/catalog.html`, khối Dịch vụ & giá của `public/app.css`. Bài: các bài nhắc `catalog` (`grep -l "catalog" src/*.test.ts`), `src/bang-tham-chieu.test.ts`.
- Làm: DV-1, DV-2, DV-3, DV-4 (dùng `nutViecDong` của Task 7; «⋯» của nhóm gồm cả «Trả lúc check-in»), DV-5 (chọn nhóm tại chỗ, không thêm trang), DV-6, DV-7, DV-8, DV-9, DV-10, DV-11, DV-12, DV-14 (gỡ CSS hết dùng; KHÔNG tự hạ trần — ghi số luật đã gỡ vào báo cáo cho Task 12).
- DV-2 đảo thứ tự «nhóm trước, dịch vụ sau» (khác đợt D2): chỉ làm khi dòng nhóm đã gọn theo DV-3; ghi vào báo cáo để chủ biết.
- Chữ cho-chon: tiêu đề khối «Dịch vụ trong nhóm ‹tên›» (DV-5), huy hiệu «Đang bán» (DV-7) — ghi vào danh sách chữ chờ chủ chọn.
- Giữ màn hẹp (Quản lý bán hàng, Kế toán) và khác biệt của Quản trị theo ghi chú bản khảo sát.
- [ ] **Step 1:** Sửa bài đang khoá DOM của khối nhóm và bảng dịch vụ cho bố cục mới (đỏ), rồi sửa mã (xanh).
- [ ] **Step 2:** `node --test <bài catalog> src/bang-tham-chieu.test.ts` và `npm run typecheck` → PASS.
- [ ] **Step 3:** Lưu theo nhóm (nhóm dịch vụ; danh sách dịch vụ; màn hẹp; gỡ CSS).

### Task 12: Ghép và kiểm cả hai lô

**Files:** `src/khung-goc.test.ts`, `src/ngon-ngu-thi-giac.test.ts` (chỉ HẠ trần theo số đo mới), `src/shared/changelog.ts` (thêm mục lô 2 vào bản 3.67), kịch bản Chrome theo `docs/KICH-BAN-CHROME.md` cho bốn màn và màn Giao diện.
- [ ] **Step 1:** `npm run typecheck` 0 lỗi; `npm run build:web`.
- [ ] **Step 2:** Hạ trần: chạy `node --test src/khung-goc.test.ts src/ngon-ngu-thi-giac.test.ts src/cap-nut.test.ts`, đặt trần bằng số đo mới khi số giảm (không bao giờ tăng).
- [ ] **Step 3:** `npm test` MỘT lần → xanh (ghi dòng tổng kết). Đỏ thì sửa đúng chỗ, chạy lại bài đỏ, rồi chạy lại `npm test` một lần.
- [ ] **Step 4:** `npm run test:e2e -- giao-dien orders` (cần mạng) → PASS.
- [ ] **Step 5:** Kịch bản Chrome của bốn màn và màn Giao diện (bảng `docs/KICH-BAN-CHROME.md`), ở 390 và 1280; sửa kịch bản nào bám DOM cũ (chép sang `docs/evidence/2026-12-05-kho-chu-de/kich-ban/`, ghi `README-kich-ban.md`). Ảnh không vào kho.
- [ ] **Step 6:** `node scripts/giao-dien/do-khung-goc.mjs` (hoặc lệnh đo khung theo `scripts/giao-dien/README.md`) cho bốn màn → đạt.
- [ ] **Step 7:** Lưu (thông điệp: «Ghép lô 1 và lô 2, hạ trần, nhật ký thay đổi 3.67»).

### Kiểm sau Task 12 (phiên điều phối gọi)

- `nguoi-kiem-doc-lap`: lô 1 (luật, dữ liệu đã lưu) và Chi tiết đơn (màn có tiền, luồng huỷ đơn).
- `nguoi-danh-gia-giao-dien`: bốn màn ở 390 và 1280. Phát hiện mức Nặng trở lên: sửa hoặc nêu rõ cho chủ.
- Ảnh trước–sau bốn màn ở 390 và 1280 cho ba trạng thái chủ đề (chưa chọn, Tĩnh, Biển); Chi tiết đơn duyệt riêng từng ảnh.
