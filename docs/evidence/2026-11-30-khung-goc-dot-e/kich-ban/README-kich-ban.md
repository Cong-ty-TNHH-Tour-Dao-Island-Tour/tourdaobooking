# Kịch bản bấm thử đợt E khung gốc (30/11/2026)

Bản chép giữ TÊN tệp cũ vì bảng «sửa tệp nào → chạy kịch bản nào» (`docs/KICH-BAN-CHROME.md`) trỏ tới tên đó. Bản gốc là hồ sơ có ngày, không sửa. Ba tệp `bang-man.json`, `chup.mjs`, `don-kieu-cu.py` cùng thư mục là công cụ chụp / dọn của đợt E, không thuộc bộ kịch bản này (`chup.mjs` chụp máy thử cổng 8891 — đừng chạy khi người chấm đang dùng). `dat-out.mjs` đặt OUT mặc định ra ngoài kho cho các bản chép nhập thư viện cũ bằng `import` tĩnh (dp-lib mặc định ghi vào `docs/evidence/2026-09-29-adr-0049`, qr-chung vào `…/2026-10-08-qr-thanh-toan`, vc-lib vào `…/2026-09-28-van-chuyen-1a`).

| Bản chép | Bản gốc | Màn |
|---|---|---|
| `dot-c-smoke.mjs` | `docs/evidence/2026-10-30-danh-gia-khung-giao-dien/kich-ban/` (bản đó chép từ `…/2026-09-22-thiet-ke-lai-giao-dien-dot-c/` mà bảng còn trỏ) | Đăng nhập + Tôi (bố cục, Đổi PIN, Sửa nội dung bảo trì) |
| `v1-bao-tri.mjs` | `docs/evidence/2026-10-29-dot-0-khung-chung/kich-ban/` | Tôi — Chế độ bảo trì, nội dung màn bảo trì |
| `hai-lop-email.mjs` | `docs/evidence/2026-10-01-dang-nhap-c/kich-ban/` | Tôi — Bảo mật đăng nhập (mã qua email) |
| `giay-to-cua-toi-smoke.mjs` | `docs/evidence/2026-09-28-van-chuyen-1a/kich-ban/` | Tôi — Giấy tờ của tôi |
| `thanh-duoi-smoke.mjs` | `docs/evidence/2026-11-09-ghim-nut-thanh-duoi/kich-ban/` | Tôi — Nút thanh dưới |
| `gio-don-smoke.mjs` | `docs/evidence/2026-11-10-dot-5b-gio-don/kich-ban/` | Tôi — Cài đặt lập đơn (Bắt buộc giờ đón) |
| `tu-khai-smoke.mjs` | `docs/evidence/2026-10-17-tu-khai/kich-ban/` | Tôi — Hồ sơ của tôi (tự khai) |
| `xoa-an-danh-smoke.mjs` | `docs/evidence/2026-10-17-xoa-an-danh/kich-ban/` | Tôi — Hồ sơ của tôi (xoá ẩn danh) |
| `hdv-viec-cua-toi-smoke.mjs` | `docs/evidence/2026-09-27-tu-choi-huy-hdv/kich-ban/` | Tôi — Việc của tôi (hướng dẫn viên) |
| `ho-tro-smoke.mjs` | `docs/evidence/2026-10-27-ho-tro-thiet-ke-lai/kich-ban/` | Hỗ trợ — Yêu cầu của tôi, Việc của nhóm |
| `huong-dan-smoke.mjs` | `docs/evidence/2026-11-03-huong-dan/kich-ban/` | Hướng dẫn, Nhật ký thay đổi |
| `dang-ky-smoke.mjs` | `docs/evidence/2026-11-15-dang-ky/kich-ban/` | Đăng ký đối tác |
| `dang-ky-to-chuc-smoke.mjs` | `docs/evidence/2026-11-16-dang-ky-to-chuc/kich-ban/` | Đăng ký đối tác — phần tổ chức |
| `to-chuc-b1-smoke.mjs` | `docs/evidence/2026-11-16-dang-ky-to-chuc/kich-ban/` | Hồ sơ tổ chức (người quản lý) |
| `to-chuc-b2-smoke.mjs` | `docs/evidence/2026-11-16-dang-ky-to-chuc/kich-ban/` | Hồ sơ tổ chức (thành viên, mã vào tổ chức) |

Chạy từ gốc kho sau `npm run build:web` (mỗi kịch bản tự dựng máy thử riêng trên D1 tạm, không dùng cổng 8891). LUÔN đặt `OUT` ra ngoài kho:

```
AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục tạm> node docs/evidence/2026-11-30-khung-goc-dot-e/kich-ban/<tên>.mjs
```

## Bảng đổi bộ chọn (cũ → mới)

| Trang | Cũ | Mới |
|---|---|---|
| Tôi | `.account-layout` (cột báo), thẻ `.card`, `.list-card`, nhãn `#vc-eyebrow` riêng | vùng vẽ `main > .vung-ve` MỘT cột, mỗi phần một `.khoi`; «VẬN CHUYỂN» là `h2#vc-eyebrow` trong đầu khối `#vc-links` |
| Tôi — Đổi PIN | biểu mẫu `#pin-form` hiện sẵn trên trang, lỗi ở `#error` | khối `#pin-khoi` + nút `#pin-mo` mở bảng trượt «Đổi mã PIN» chứa `#pin-form` (giữ id ô); lỗi ở `#pin-loi` trong bảng; đóng bảng thì biểu mẫu về `#pin-cho` (ẩn). `requestSubmit()` trên biểu mẫu ẩn vẫn chạy |
| Tôi — Chế độ bảo trì | biểu mẫu nội dung `.maint-nd` + xem trước `.maint-nd-xem` trên trang, cột bên `.maint-trai` | phần chỉ đọc `#maint-nd-tom-tat` (ba `.cap`) + «Sửa» `#maint-nd-sua` mở bảng trượt «Nội dung màn bảo trì» chứa nguyên `.maint-nd` và xem trước; huy hiệu trạng thái `.huy-hieu[data-tong]` (không còn `.badge-*`) |
| Tôi — Nút thanh dưới | ô chọn `#thanh-duoi label`, «Lưu», «Về mặc định» trên trang | câu chỉ đọc `#thanh-duoi-dang-ghim` + «Sửa» `#thanh-duoi-sua`; ô chọn `#thanh-duoi-chon label`, `#thanh-duoi-luu`, `#thanh-duoi-mac-dinh` ở bảng trượt |
| Tôi — Cài đặt lập đơn | công tắc `data-cap="chinh"` khi đang tắt | luôn `data-cap="phu"`, bọc `.thanh-nut`; nhóm `#cai-dat-lap-don` là `.khoi`, ẩn / hiện bằng thuộc tính `hidden` |
| Hỗ trợ | nút lọc theo người nhận `.ht-loc-nut [data-loc]` (`.btn-primary` khi chọn) | nút viền `.vien[data-loc][aria-pressed]` trong thanh lọc của `#ht-danh-sach`; dòng `.dong.ht-dong[data-ticket]` trong `.ds-dong`, lối mở `a.ht-dong-noi` giữ nguyên |
| Hướng dẫn | `.hd-hai-cot`, `.hd-nhanh-the h2`, `.hd-phan`, `.hd-bai`, `.hd-kq`, `.hd-kq-dau` | mỗi phần là `#hd-than .khoi` (tên «Bắt đầu nhanh» `#hd-nhanh-ten`); một bài là khối `.hd-bai-khoi`, phần bài trong `.bai`; kết quả tìm `[data-ket-qua=co]`, mỗi bài một khối `.hd-kq-bai` mà dòng đầu là lối mở bài, các đoạn khớp là các `a.dong` sau đó |
| Hướng dẫn — chờ dựng | «có danh sách» | trang vẽ trước khung bằng quyền nhớ rồi vẽ lại khi biết tài khoản — chờ tới khi có khối «Việc của …» |
| Nhật ký thay đổi | `.nk-ban` | `#changelog > .khoi` |
| Đăng ký đối tác | ô bọc trong `label.dk-o` | `truong()`: `<label for>` trong `.truong` — ô số giấy phép ẩn / hiện đọc ở `#dk-tc-so-gp.closest('.truong')`; nút chính của bước ở `#thanh-nut` / `#thanh-day` (bản gốc bấm theo id nút nên không phải đổi) |
| Hồ sơ tổ chức | không phải người quản lý ⇒ câu ở `#error` | trạng thái toàn trang: `body[data-trang-thai="403"]`, câu và lối «Tôi» trong `main` |
| Mọi trang | khổ máy tính 1040 | 1280 |

Dòng `[trước E]` trong bản chép: chỗ đổi để bước chạy tới phần E, lý do không do E (các lần lưu đều nằm trước gốc đợt E 4ef41cf86):
- axe bỏ qua thanh trên `#topbar`: nút ảnh đại diện `.bar-avatar` có `aria-label` khác chữ hiện (`label-content-name-mismatch`, serious) ở MỌI trang có thanh trên, kể cả trang không thuộc E (đã ghi ở đợt D1). Ở bản gốc, lỗi này làm các bước 390 có thanh trên đỏ rồi đổ dây chuyền (dang-ky, dang-ky-to-chuc, to-chuc-b2, hai-lop-email, gio-don, tu-khai, giay-to).
- ADR-0185: tài khoản Đối tác thử phải kèm `vai` (tu-khai, xoa-an-danh, giay-to-cua-toi dừng ngay lúc dựng máy thử). LC-1: tài khoản lai Tài xế + Đối tác không còn gieo được — giay-to-cua-toi bỏ bước 4b.
- ho-tro-smoke: nút «Chuyển» đổi tên «Chuyển nhóm» ở 1c1e71603 (5/11).
- hdv-viec-cua-toi-smoke: xác nhận đơn trước rồi mới ghi lần thu (ADR-0135 Đ7, 6dde77775 ngày 26/10 — nháp không ghi thu được; bản gốc dừng lúc dựng dữ liệu với 409 `order_draft_no_payment`).

## Kết quả chạy 30/11/2026 (máy thử riêng của kịch bản, AXE_JS đặt, mã ở 4e0749801 sau `npm run build:web`)

Bản chép:
- `dot-c-smoke`: **4/4 phần đạt** (Đăng nhập 1280 + 390; Tôi 1280 + 390: vùng vẽ một cột, thứ tự khối, Đổi PIN qua bảng trượt kèm lỗi «không khớp» trong bảng, Sửa nội dung bảo trì qua bảng trượt, axe trang và bảng). Bản gốc dừng ngay ở `.account-layout` (do E).
- `v1-bao-tri`: **22/22 bước đạt**. Bản gốc 13/22: 9 đỏ — bước đồng hồ xem trước và các bước sửa nội dung màn bảo trì (cùng hai bước đọc nội dung đã lưu đứng sau) do E; ba bước Tự tắt / Chủ tắt / Nhật ký đỏ ở lượt đầu, bản chép chạy lại thì đạt — chưa rõ đổ dây chuyền hay chập chờn (chạy hai kịch bản cùng lúc).
- `hai-lop-email`: **14/14 bước đạt**.
- `giay-to-cua-toi-smoke`: **4/4 bước đạt** (đã bỏ 4b, xem trên).
- `thanh-duoi-smoke`: **5/5 bước đạt**.
- `gio-don-smoke`: **5/5 bước đạt**.
- `tu-khai-smoke`: **6/6 bước đạt**; `xoa-an-danh-smoke`: **18/18 bước đạt**.
- `hdv-viec-cua-toi-smoke`: chạy hết, 3/10 đạt (5 bảng Sửa số khách máy tính, 7 Sửa số khách điện thoại, 9 Huỷ lý do «Khác»); 7 bước đỏ không do E — đỏ ở dữ liệu máy chủ (ô «Chờ nhận» = 0 thay vì 3, «HDV khác nhận» trả 404 `not_found`, số đơn «Đơn của tôi» lệch), mà đợt E chỉ đổi `web/`, `public/`. Chưa rõ nguyên nhân phía máy chủ. Vì vậy khối «Việc của tôi» ở bố cục mới CHƯA được kiểm bằng kịch bản (bước 1 «khối trải hết bề ngang» không chạy tới) — xem ghi nhận dưới.
- `ho-tro-smoke`: **mọi bước đạt ở 390 và 1280** (T1, T2, 1–9, 6b; 12 bước mỗi khổ). Bản gốc đỏ bước 3 ở bộ chọn nút lọc (do E) và bước 6 ở nút «Chuyển nhóm» (không do E).
- `huong-dan-smoke`: **8/8 bước đạt**.
- `dang-ky-smoke`: **18/18 bước đạt**; `dang-ky-to-chuc-smoke`: **10/10 bước đạt**.
- `to-chuc-b1-smoke`: **9/9 bước đạt**.
- `to-chuc-b2-smoke`: 19 đạt, 3 đỏ không do E — 1280-7c: máy chủ từ chối lập nháp thường cho thành viên đang được Trả sau (`tra_sau_bat_buoc_doi_tac`, ADR-0224, từ 85cd7c8a5 ngày 21/11); 7c2, 7d đổ theo. Mọi bước chạm Hồ sơ tổ chức / phiếu có mã vào tổ chức đã qua.

Chạy nguyên bản gốc, không cần chép (OUT đặt ra thư mục tạm):
- `passkey-smoke` (bản D1): **9/9 đạt** — Đổi PIN gọi `requestSubmit()` trên biểu mẫu ẩn vẫn chạy.
- `hai-lop` (bản D1): 7/9 — đúng hai bước đỏ không do E đã ghi ở D1 (`#mfa-strip`; axe `.bar-avatar`); bước bật ứng dụng xác thực ở trang Tôi chạy tới hết phần thao tác.
- `quyen-thieu-quan-tri-smoke` (bản D1): 18 đạt, 2 đỏ — đúng hai bước đã ghi ở D1.
- `quet-ve-treo-smoke`: **9/9 đạt**; `so-seri-smoke` (bản D2, có phần Quét vé): **8/8 đạt**.
- `dot-0-smoke` (Thiết lập): 17 đạt, 3 đỏ không do E — bước 3 (`/xe`, thanh dính `.vc-bottom-bar`), bước 9 ở 390 và bước 19 (axe `.bar-avatar` của thanh trên). Bước 12 (Thiết lập ≥ 10 dòng, Bán hàng 403) và axe 1040 của `/thiet-lap` đạt.
- `bang-dieu-khien-tro-ly-smoke` (bản D3): **12/12 đạt**.
- `noi-don-doi-tac-smoke` **14/14**, `viec-8-smoke` **8/8**, `o-tep-theo-vai-smoke` **6/6**.
- `dat-coc-smoke`: 17 đạt, 1 đỏ — 390-2d chỉ đỏ ở axe `.bar-avatar` sau khi mọi kiểm thẻ «Ô khách đặt cọc» / «Ô bằng lái» của trang Tôi đã qua; 1280-2d đạt.
- `tra-sau-smoke` (bản C): phần trang Tôi «Trả sau của tôi» (P1 ở 390 + 1280) đạt; ba bước đỏ ở Cấp độ đại lý, Hạn mức trả sau và trang đơn — ngoài E.
- `danh-muc-giay-to-smoke` (bản D3): 6 đạt, 5 đỏ — đúng năm bước menu đã ghi ở D3.
- `tai-xe-doi-tac-smoke` (bản B): 3/4 — bước 1 đỏ ở chữ thanh tab «Báo bận» (không do E); bước 2 (khối Giấy tờ của tôi ở trang Tôi) đạt.
- `nhap-tay-smoke`: 4/7 — b, f (khối «Dịch vụ nhập tay» ở trang Tôi) đạt; a, c, d đỏ ở trang Tạo đơn (không tìm thấy dòng `ZNT1` trong `.catalog-pick`) — ngoài E.
- `luot-2-smoke`: bước 1 đạt, bước 2 đỏ ở `/cho-xac-nhan` (`.cx-the`) — ngoài E.

Không chạy được, không do E:
- `trang-chu-smoke` (bản đợt 0): dừng trước khi mở Chrome — không đọc được token `--w-form` từ `public/app.css` (đổi ở b2102203d, khung gốc đợt A).
- `hdv-viec-cua-toi-smoke`: dừng lúc dựng dữ liệu — `POST /api/orders/:id/payments` trả 409.

Ghi nhận (chỉ báo, không sửa mã):
- Có thể là lỗi của đợt E (chỉ báo): trang Tôi của Toàn quyền còn hai nút nền đặc cùng hiện — «Đăng phiên bản mới» (khối Hồ sơ của tôi, `web/ho-so-cua-toi.ts`) và «Bật ứng dụng xác thực» (khối Bảo mật đăng nhập, `web/account.ts`, nền đặc khi chưa bật yếu tố nào). Đợt E ghi «trần một nút nền đặc mỗi màn» và đã đổi các nút Face ID, thông báo, bảo trì, máy đang đăng nhập, Cài đặt lập đơn sang nút phụ, nhưng chưa áp trần đó cho hai nút này. `dot-c-smoke` chỉ đòi các khối E dựng lại không có nút nền đặc và in danh sách ra để soát.
- Có thể là lỗi của đợt E (chỉ báo, chưa kiểm bằng trình duyệt): `public/account.html` của E cho mọi phần của vùng vẽ lớp `.khoi`, trừ `<section id="myjobs" hidden>` («Việc của tôi» của hướng dẫn viên); `web/viec-cua-toi.ts` cũng không thêm lớp này. Luật cũ `#myjobs { grid-column: 1 / -1 }` thuộc bố cục hai cột đã bỏ.
- color-contrast ở bảng trượt / luồng Hỗ trợ đỏ giả một lần khi đo lúc bảng đang mở dần (`ho-tro-smoke` bước 3 lần đầu đỏ ở `.btn-primary`, lần sau đạt); `dot-c-smoke` chờ hết hiệu ứng và chỉ quét `.sheet`.
