# Kịch bản bấm thử đợt F khung gốc (01/12/2026)

Đợt F khai khuôn cho Đăng nhập, Trang chủ (main là vùng tự do) và khuôn Trạng thái (404, Ngoài mạng, trạng thái toàn trang). Bản chép giữ TÊN tệp cũ vì bảng «sửa tệp nào → chạy kịch bản nào» (`docs/KICH-BAN-CHROME.md`) trỏ tới tên đó. Bản gốc là hồ sơ có ngày, không sửa.

Không kịch bản nào gãy vì bộ chọn đợt F đổi (`.btn-primary`, `.card`, `.badge*`, `login-invite` của Đăng nhập / Trang chủ không có kịch bản nào bám). Hai bản chép dưới đây chỉ vá chỗ đỏ có từ TRƯỚC F (dòng `[trước F]`) để bước chạy tới được phần F chạm.

| Bản chép | Bản gốc | Màn |
|---|---|---|
| `trang-chu-smoke.mjs` | `docs/evidence/2026-10-29-dot-0-khung-chung/kich-ban/` (bản đợt 0, «thay bằng» bản `…/2026-09-23-trang-chu-moi/` mà bảng còn trỏ) | Trang chủ |
| `mat-mang-smoke.mjs` | `docs/evidence/2026-10-29-dot-0-khung-chung/kich-ban/` | Ngoài mạng, dải mất mạng, chữ 503 |

Chạy từ gốc kho sau `npm run build:web` (mỗi kịch bản tự dựng máy thử riêng trên D1 tạm, không dùng cổng 8891). LUÔN đặt `OUT` ra ngoài kho:

```
AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục tạm> node docs/evidence/2026-12-01-khung-goc-dot-f/kich-ban/<tên>.mjs
```

`passkey-smoke` (bản D1) không tự tạo `OUT/anh`: tạo trước (`mkdir -p <OUT>/anh`), thiếu thì bốn bước chụp ảnh đỏ `ENOENT`.

## Bảng đổi bộ chọn (cũ → mới)

Không có dòng nào: đợt F không làm gãy bộ chọn của kịch bản nào. Các lớp đợt F đổi để tra sau này:

| Trang | Cũ | Mới |
|---|---|---|
| Đăng nhập | `#submit.btn.btn-primary.login-submit`, `.btn.login-passkey-btn`, `.btn.login-retry`, `.card.login-invite`, `<main class="login">` | `.dn-nut.login-submit`, `.dn-nut.login-passkey-btn`, `.dn-nut.login-retry`, `.dn-the.login-invite`, `<main class="login vung-tu-do">`; `body[data-khung-goc="trang-thai"]` |
| Trang chủ | `.card.dash-*`, `.badge.badge-confirmed`, `<main>` | `.tc-the.dash-*` (giữ lớp `dash-*`), `.tc-dem.tc-dem-xanh`, `<main class="vung-tu-do">`; `body[data-khung-goc="tong-quan"][data-rong="rong"]` |
| 404, Ngoài mạng | `body` không khai khuôn | `body[data-khung-goc="trang-thai"]`; `main > .trang-thai` một cột giữa trang |

Dòng `[trước F]` trong bản chép (không do F):
- `trang-chu-smoke`: token `--w-form` không còn trong `public/app.css` (bỏ ở b2102203d, khung gốc đợt A) — bản gốc dừng ngay trước khi mở Chrome. Bản chép đọc thành `null` và bỏ khẳng định trần bề rộng riêng của trang Lập đơn.
- `trang-chu-smoke`: khẳng định danh sách / số mục / tiêu đề nhóm thanh bên Quản trị (bước D) bọc trong `if (process.env.TC_THANH_BEN === "1")` — danh sách mục đã đổi từ tháng 10 (thêm Quét vé, Phí đưa đón, Nhà cung cấp…; `web/shell.ts` không thuộc F). BỎ QUA, không ghi lại số kỳ vọng mới (ghi số đọc từ trang thì bài chỉ tự xác nhận chính nó). Ba kiểm không tràn ngang của bước D vẫn chạy.
- `trang-chu-smoke`: axe bỏ qua `.bar-avatar` (label-content-name-mismatch ở mọi trang có thanh trên, đã ghi từ đợt D1); lỗi axe in thêm `targets`.
- `mat-mang-smoke`: trang «Ngoài mạng» nạp thêm `/js/giu-cho-dai.js` (31afead0e) — bản gốc đỏ phần A ở danh sách script rồi không chạy tới kiểm vỏ, nút Thử lại, axe.

## Kết quả chạy 01/12/2026 (máy thử riêng của kịch bản, AXE_JS đặt, mã ở 634b903cf sau `npm run build:web`; giữa chừng nhánh có thêm bb7bc1521 chỉ sửa sổ việc, `public/` và `web/` không đổi)

Bản đối chứng là bản chính efbf330f9 (= nhánh gộp của 7c8c736f1, tức main đã có 3.57 Cài đặt lập đơn; khác HEAD chỉ ở tệp đợt F). Không dùng 3de3931e0 vì bản đó chưa có 3.57 nên đỏ do 3.57 sẽ trông như đỏ do F.

Bản chép:
- `mat-mang-smoke`: **3/3 phần đạt** (A trang Ngoài mạng có vỏ, một nút Thử lại, dải không nút, axe 390; B; C). Bản gốc 2/3, A đỏ ở danh sách script — đỏ y hệt trên bản chính (không do F).
- `trang-chu-smoke`: **22 bước đạt** rồi dừng (kịch bản dừng ở khẳng định hỏng đầu tiên). Đạt: kiểm tĩnh `public/index.html`, dựng dữ liệu, API bảng điều khiển, Trang chủ Quản trị 1040 (Phương án A: Lối tắt → Đơn đi → Cần xem lại → Đang chờ bạn → Doanh thu; hộp «Tất cả» 18 chức năng; lời chào, thẻ số liệu bốn ô + biểu đồ, Lối tắt theo quyền; không tràn ngang), Trang chủ Quản trị 390 (thẻ số liệu 2×2, dải chào không logo, lưới bốn chỗ, axe sạch ngoài `.bar-avatar`), tuần trắng của Bán hàng mới (390), tài khoản chỉ FIELD mở «/» ⇒ /orders. Dừng ở D-1 «thanh bên của tài khoản chỉ FIELD đúng 4 mục» (nay có thêm «Quét vé» — `web/shell.ts`, không thuộc F). Bản chép chạy trên bản chính dừng đúng chỗ đó với 22 bước đạt (các lần trước: chỉ vá `--w-form` ⇒ 13 đạt rồi dừng ở danh sách thanh bên Quản trị; vá thêm thanh bên ⇒ 18 đạt rồi dừng ở axe `.bar-avatar` Trang chủ 390). Phần sau D-1 CHƯA được kiểm: Trang chủ của các vai khác ở 1040, axe Trang chủ 1040, trang chuyển hướng `public/home.html`, Đối tác mở «/».

Chạy nguyên bản, không cần chép:
- `v1-dang-nhap` (bản đợt 0 `docs/evidence/2026-10-29-dot-0-khung-chung/kich-ban/`): 14/16 đạt, kể cả h (axe 0 vi phạm ở 390/375/320/1040) và i (vùng chạm, ô gõ, không tràn). Hai bước đỏ không do F, đỏ y hệt trên bản chính: g (WebSocket `/api/bang-tin` từ `home.js` — đã ghi là đỏ sẵn ở đầu bản chép đợt 0) và f (kịch bản chờ `/api/auth/config` đúng sáu trường; máy chủ nay trả thêm `supportPhone` — `src/modules/auth/index.ts` — chỗ lệch trong nhật ký bị cắt nên chưa đọc hết). Dùng bản chép đợt 0 thay bản 21/9 vì bản chép chỉ tắt luật axe `meta-viewport` (đỏ ở mọi trang từ 30/9) và ghi OUT ra ngoài kho.
- `dot-c-smoke` (bản E `docs/evidence/2026-11-30-khung-goc-dot-e/kich-ban/`): phần Đăng nhập 1280 + 390 **đạt** (một cột giữa, form dùng được, axe). Dừng ở «trang Tôi dựng xong» vì chờ `#cai-dat-lap-don` không còn trên trang Tôi (3.57 dời sang trang Cài đặt lập đơn riêng) — đỏ y hệt trên bản chính; không do F, trang Tôi không thuộc F.
- `dot-0-smoke`: 17 đạt, 3 đỏ — đúng ba bước đã ghi ở đợt E (3 `.vc-bottom-bar` ở `/xe`; 9 ở 390 và 19 ở 768: axe `.bar-avatar` label-content-name-mismatch), đỏ y hệt trên bản chính (`ONLY=3,9,19`). Bước 5 (403 có vỏ, `body[data-trang-thai=403]`), 7 (404 có vỏ) và 8 (dải bảo trì ở Trang chủ 390) đạt.
- `passkey-smoke` (bản D1 `docs/evidence/2026-11-26-khung-goc-dot-d1/kich-ban/`): **9/9 đạt** (nút Face ID ở Đăng nhập, lời mời bật Face ID, đăng nhập không gõ PIN, quản lý nhân viên, trang Tôi).

Trong các bước đã chạy tới, không có đỏ nào thuộc loại «hình hay hành vi đổi do F». Chưa loại trừ được ở chỗ chưa chạy tới: 404 ở khổ máy tính (dot-0 bước 7 chỉ đo 390), `public/home.html`, `public/danh-muc-giay-to.html`, Trang chủ các vai khác ở 1040.

Nợ ngoài F (cho người giữ 3.57): `dot-c-smoke` bản E dừng ở trang Tôi trên chính bản chính kể từ 3.57. Bảng `docs/KICH-BAN-CHROME.md` chưa có dòng đợt F (chưa sửa).
