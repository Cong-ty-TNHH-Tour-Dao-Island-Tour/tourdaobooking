# Kịch bản kho chủ đề giao diện (ADR-0241, lô 1 Task 5, 05/12/2026)

Màn Giao diện công ty thêm khối «Chủ đề» (Chưa chọn chủ đề · Tĩnh · Biển) ở đầu cột chính, danh sách «núm đang che chủ đề» kèm nút «Về theo chủ đề», và nút trong dòng núm đổi chữ «Về theo chủ đề» khi đang chọn chủ đề. Ảnh chỉ nằm trên máy (ADR-0215 Đ3), không vào kho.

| Tệp | Việc |
|---|---|
| `giao-dien-smoke.mjs` | BẢN CHÉP của `docs/evidence/2026-12-01-go-lop-cu-g1/kich-ban/giao-dien-smoke.mjs` (bản G1 là hồ sơ có ngày, không sửa), THAY bản đó cho màn Giao diện. Bước 1–8 giữ nguyên ý; bước 9–13 mới cho chủ đề, chạy ở 1040 và 390. |

Chạy từ gốc kho sau `npm run build:web`, đặt `OUT` ra ngoài kho (không đặt thì ảnh ra thư mục tạm của máy):
`AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục tạm> node docs/evidence/2026-12-05-kho-chu-de/kich-ban/giao-dien-smoke.mjs`

## Đổi so với bản G1 và vì sao

- **Bước 2:** huy hiệu của thẻ đơn mẫu đổi bộ chọn `.order-card .badge` → `.order-card .huy-hieu`. Thẻ đơn đổi lớp ở đợt G2 (`web/huy-hieu-don.ts`), nên bản G1 chạy trên mã 05/12 đỏ đúng chỗ này («2. thẻ đơn mẫu có huy hiệu trạng thái — false !== true»).
- **Dấu «đã lưu» của `luuLenMayChu`:** bản G1 chờ «Áp dụng» khoá lại, mà `apDung()` khoá nút này ngay lúc bấm, TRƯỚC khi lệnh PUT trả về. Bước kế tiếp vì thế có thể đọc `/api/giao-dien.css` khi máy chủ chưa lưu. README bản G1 ghi bước 4 từng đọc `:root{}`, nhiều khả năng do chạy đua này. Lần chạy bản G1 (đã sửa bước 2) ngày 05/12 thì xanh cả 8 bước, tức chạy đua không lặp lại lần đó. Bản này chờ thêm «Bỏ thay đổi» khoá lại. Nút đó chỉ khoá trong `finally → capNhat()` khi bản đã lưu bằng bản đang chỉnh, tức sau khi PUT thành công.
- **Bước 1 thêm:** Bán hàng không có khối «Chủ đề» và không có ô chọn chủ đề.
- **Bước 9–13 mới:** bước 9 chọn Tĩnh → `--c-surface-alt` của `<html>` = #fafafa và `--radius-md` = 10px ngay (Review Focus 5), axe 1040. Bước 10 kiểm núm che chủ đề và nút «Về theo chủ đề». Bước 11 đổi chủ đề có núm che (Review Focus 2): «Chữ phụ» #707070 rồi chọn Biển → lỗi ở dòng «Chữ phụ», PUT thẳng trả 400 nêu «Chữ phụ». Bước 12 áp dụng Tĩnh rồi mở trang khác. Bước 13 ở 390: nạp chủ đề đã lưu, axe, về «Chưa chọn» rồi áp dụng. Bước 12 và 13 cho tải lại MỘT lần nếu bản đệm của service worker còn cũ, và in rõ khi phải tải lại.

## Kết quả 05/12/2026 (nhánh `claude/saas-ui-design-system-7ccff7`)

`AXE_JS` lần này trỏ tới bản chép `axe.min.js` 4.14.0 (đúng phiên bản ở `package.json`), vì `node_modules` của cây làm việc này cũ (14/10) và chưa có `axe-core`.

1. **Bản G1 nguyên văn, trên mã trước Task 5:** dừng ở bước 2 (`.badge`, lý do ở trên).
2. **Bản chép, chỉ sửa bước 2, trên mã trước Task 5:** 8/8 bước xanh (lần này không thấy chạy đua ở bước 4).
3. **Bản chép đủ bước, trên mã trước Task 5 (đỏ trước):** bước 1–8 xanh, đỏ ở bước 9: «hết giờ chờ: 9. khối Chủ đề và bốn nhóm núm».
4. **Bản chép đủ bước, sau Task 5 (`npm run build:web` lại):** 16/16 dòng xanh (1, 2, 3, 3a, 3b, 4, 5, 5b, 6, 7, 8, 9, 10, 11, 12, 13), thoát 0. Bước 9 axe 1040 sạch; bước 13 axe 390 sạch, không tràn ngang, ba hàng chọn chủ đề cao ≥ 44. Bước 11: «Chữ phụ trên nền trang khó đọc (4,43:1, cần ít nhất 4,5:1).» ở dòng «Chữ phụ»; PUT thẳng → 400. Bước 12 và 13: trang `/orders` nhận đúng màu ngay lần mở đầu, không phải tải lại. Không còn tiến trình `wrangler`, `workerd` hay Chrome nào của lần chạy sau khi xong.

Chưa làm ở đây: trợ lý chấm giao diện (phiên điều phối gọi sau), ảnh ba trạng thái cho chủ duyệt, kịch bản đo khung `npm run do-khung`.

---

# Lô 2 — bốn màn thí điểm (kế hoạch 2026-12-05 Task 12, bước ghép, 05/12/2026)

Phần này thêm cho lô 2; phần lô 1 ở trên giữ nguyên. Bốn màn đổi cách bày theo bản vẽ 05/12 (kế hoạch `docs/superpowers/plans/2026-12-05-kho-chu-de-va-bon-man-thi-diem.md`, lô 2; mã thay đổi TC/DH/CT/DV theo bốn bản khảo sát). Ba bản chép mới THAY bản cũ cùng tên cho các dòng của `docs/KICH-BAN-CHROME.md` khi bám bố cục đã đổi; bản gốc là hồ sơ có ngày, không sửa. Trong mỗi bản: dòng `[lô 2]` = đổi theo bố cục mới (ghi mã thay đổi), dòng `[trước lô 2]` = vá chỗ đã đỏ TỪ TRƯỚC lô 2 (không do lô 2) để kịch bản chạy tới phần lô 2 chạm.

| Bản chép | Bản gốc | Màn, khổ | Đổi `[lô 2]` | Vá `[trước lô 2]` |
|---|---|---|---|---|
| `trang-chu-smoke.mjs` | đợt F `docs/evidence/2026-12-01-khung-goc-dot-f/kich-ban/` | Trang chủ, 1040 + 390 + khối 1280 mới | dòng phụ «Đang chờ bạn» «Toàn công ty · còn phải thu 12.345.000 ₫» (TC-8, TC-9); tóm tắt « · Có 4 việc chờ bạn» chung dòng ngày (TC-2); nhãn «Doanh thu của tôi · tuần này», dòng phụ «dd/mm–dd/mm · N đơn», tuần 0 đ không còn câu rỗng, không biểu đồ (TC-11); 1040 một cột Lối tắt → Đang chờ bạn → Cần xem lại → Doanh thu → Đơn đi (TC-1, TC-6); «Cần xem lại» là h2, không biểu tượng; nhãn doanh thu không biểu tượng (TC-15, TC-11) | D-1 (danh sách thanh bên của chỉ-FIELD, «Đăng xuất») bọc cờ `TC_THANH_BEN=1` như bản F; cả phần G (khung chung 12 trang khác: thanh bên, thanh trên — đỏ ngay ô đầu ở số mục thanh bên) bọc cờ `TC_KHUNG_CHUNG=1`; H-2 ô tìm `.toolbar #q` → `.thanh-loc #q`; I: tài khoản Đối tác thử kèm `vai: "TRAVEL_AGENCY"` (ADR-0185) |
| `a2-smoke-order.mjs` | G2 `docs/evidence/2026-12-01-go-lop-cu-g2/kich-ban/` | Chi tiết đơn, 390 (+ đo tràn 1040, bước 9 mới ở 1280) | «Huỷ đơn», «Sửa số khách dịch vụ» sau nút «⋯» — kiểm danh sách việc theo vai (CT-2); huỷ qua bảng trượt: tiêu đề «Huỷ đơn này? Việc huỷ không hoàn tác được.», chọn lý do, nút chốt ở chân bảng; lỗi 409 hiện trong bảng, dải đầu trang giữ «Tải lại đơn» (CT-3); số khách đọc ở dòng đầu trang, không còn dải tóm tắt (CT-1); Lịch sử `[data-khoi="lich-su"] [role="listitem"]` (CT-8) | cặp nhãn – giá trị `.kv` → `.cap` (khung gốc 21/11), khối Thanh toán `[data-khoi="thanh-toan"]` thay `.totals`; nút chính «Xem ảnh gửi khách» đã đứng đầu thanh việc từ trước (bản G2 không đếm); đoạn tự trả lời hộp hỏi 13/11 đổi bộ chọn nút theo G1 (`.btn-danger` → `[data-tong="nguy-hiem"]`); câu không quyền «Hướng dẫn viên của đơn» (8d0aa38f6, 05/11) |
| `danh-muc-nhom-smoke.mjs` | D2 `docs/evidence/2026-11-26-khung-goc-dot-d2/kich-ban/` | Dịch vụ & giá, 1280 + 390 | khối Nhóm dịch vụ đứng trước khối dịch vụ, tên trang «Dịch vụ & giá», nút đồng bộ ở đầu trang cấp phụ (DV-1, DV-2); chữ tóm tắt dòng nhóm «N dịch vụ · …», «Đổi tên» trong «⋯» (DV-3, DV-4); bấm dòng nhóm chọn tại chỗ: ô lọc, tên khối «Dịch vụ trong nhóm «Long Phú»», tiêu điểm ở tên khối, `aria-current`, dải công tắc của nhóm (DV-5); một danh sách dòng ở mọi bề rộng, không bảng; việc của dòng ở phần mở rộng rồi «⋯» (DV-6, DV-8); dòng «Chưa phân loại» có chữ phụ «N dịch vụ (kể cả dịch vụ đã ngừng bán)» | bước 8b: nút hộp hỏi `.btn` / `.btn-danger` (gỡ ở G1) → `button` / `[data-tong="nguy-hiem"]` |

Chạy từ gốc kho (mỗi kịch bản tự dựng máy thử riêng trên D1 tạm), `OUT` ra ngoài kho:
`AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục tạm> node docs/evidence/2026-12-05-kho-chu-de/kich-ban/<tên>.mjs`

## Kết quả 05/12/2026 (nhánh `claude/saas-ui-design-system-7ccff7`, mã `web/` + `public/` như lần lưu b498282db; wrangler dev tự `build:web` mỗi lần chạy)

- `danh-muc-nhom-smoke`: **11/11 bước đạt** (1280: bước 1–9, 8b; 390: bước 10), «DANH MỤC NHÓM SMOKE OK». Chạy một lần, xanh ngay.
- `a2-smoke-order`: **12/12 bước đạt**, «UI SMOKE ORDER OK» (bước 9 thêm sau lượt đầu, đo ở 1280: «Dịch vụ» cột chính 272–839 px | «Thanh toán» → «Người phụ trách» cột phụ 855–1256 px (CT-5, CT-6); dòng đầu trang trên thanh việc, nút chính «Xem ảnh gửi khách» đầu thanh, «⋯» sát mép phải (CT-4); không tràn ngang). Đỏ trước lần cuối, theo thứ tự: bước 1 ở `.svc-facts .kv` (trước lô 2), bước 1 ở nút chính «Xem ảnh gửi khách» (trước lô 2), bước 1 ở `.history li` (lô 2, CT-8 — kịch bản), bước 2 kẹt hộp hỏi (trước lô 2, G1), bước 6 ở câu không quyền (trước lô 2). Không lần đỏ nào do màn hình sai.
- `trang-chu-smoke`: **31/31 dòng đạt** (G bỏ qua theo cờ), «TRANG CHU SMOKE OK» — gồm khối 1280 thêm sau lượt đầu (≥ 1100 px mới thành hai cột): «Đang chờ bạn» → «Cần xem lại» cột rộng 272–912 px | «Doanh thu» → «Đơn đi» cột hẹp 936–1256 px (TC-6); «Đơn đi» ở cột hẹp đổi dáng gọn, nút «Gọi» hiện, khối và trang không tràn ngang (TC-7); axe không vi phạm critical/serious ở Trang chủ máy tính, hộp «Tất cả chức năng», Trang chủ điện thoại và bảng trượt «Tất cả», tuần trắng 390, phần J ở 1040 và 390. Đỏ trước lần cuối: D-1 «Đăng xuất» (trước lô 2), G ô đầu (trước lô 2), H-2 `.toolbar` (trước lô 2), I tài khoản Đối tác thiếu vai (trước lô 2). Phần G CHƯA chạy (khung chung, không thuộc lô 2).
- `giao-dien-smoke` (bản lô 1 ở trên, chạy lại sau khi ghép lô 2 vì màn Giao diện dựng thẻ đơn mẫu bằng `web/order-card.ts` mà DH-2 đổi): **16/16 dòng đạt**, thoát 0.

## Chưa chép / chưa chạy (bản khảo sát nêu là còn bám bố cục cũ; ngoài phạm vi một lượt ghép)

- Trang chủ: `trang-chu-a-smoke`, `trang-chu-the-smoke`, `ke-toan-trang-chu-smoke`, `thu-truoc-smoke`, `so-dai-ly-dot-2-smoke`, `xac-nhan-smoke` (`[data-khoa="donCho"]`), `ban-hang-phu-trach-smoke`, `thung-rac-smoke`, `dot-0-smoke` (thanh trên 390).
- Chi tiết đơn: bản gốc `a2-smoke-order` 09/20 và các kịch bản bấm «Huỷ đơn» / «Sửa số khách» / đọc dải tóm tắt: `viec-8-smoke`, `hdv-viec-cua-toi-smoke`, `nhap-ke-toan-smoke`, `coc-don-huy-smoke`, `doi-tac-ve-smoke`, `sua-so-khach-smoke`, `adr-0114-smoke`, `go-lop-cu-g2/chup.mjs`, `danh-gia-thi-giac/trang-thai.mjs` (`#huy-cuoi`), `v1-nguoi-phu-trach`, `dat-gap-smoke`, `phi-don-don-smoke`, `to-chuc-b2-smoke`.
- Dịch vụ & giá: `ngung-ban-ngay-smoke`, `dua-don-dich-vu-smoke`, `danh-muc-dua-don-smoke`, `ql-ban-hang-smoke` (màn hẹp DV-12), `dot-a-smoke`, `quyen-thieu-quan-tri-smoke`.
- Đơn hàng: không bản chép nào; `v1-nguoi-phu-trach`, `ban-hang-phu-trach-smoke` chưa chạy. Đơn hàng có e2e `orders` (máy chủ) và lượt đo khung dưới đây.

## Đo khung gốc năm màn (05/12/2026, cùng mã)

`DK_CHI_MAN=trang-chu,don-hang,chi-tiet-don,catalog,giao-dien node scripts/giao-dien/do-khung-ci.mjs --song-song 2 --ket-qua <tệp ngoài kho>` (tự dựng D1 tạm + `wrangler dev`, gieo dữ liệu như lượt kiểm GitHub; tám điều đo của `do-khung-goc.mjs`, bề rộng 360–1.920 bước 20):

- `trang-chu` (Tổng quan, SALES), `don-hang` (Danh sách, SALES), `chi-tiet-don` (Chi tiết, SALES, đơn đã xác nhận), `catalog` (Danh sách, Toàn quyền), `giao-dien` (Thiết lập, Toàn quyền): mỗi màn 79 bề rộng, **0 ô không đạt** (395/395 ô).
- Mã thoát **2 = ĐO THIẾU theo thiết kế**, vì cố ý chỉ đo năm màn (`DK_CHI_MAN`); không phải «đạt cả Nền tảng». 63 màn còn lại không đo lại ở lượt này (lô 2 không đổi chúng; luật CSS dùng chung lô 2 thêm là `body[data-khung-goc] .dau-trang > h1 { margin: 0 }` và luật `display: contents` cho đầu trang khuôn Danh sách có h1 ≥ 900 — trong `public/*.html` hiện chỉ `/orders` có h1 nằm thẳng trong `.dau-trang`).
- Không đo `do-man` (12 tiêu chí kèm axe ở 390 / 1280): việc của trợ lý chấm giao diện do phiên điều phối gọi.

## Sau người kiểm độc lập và người chấm giao diện (05/12/2026, phiên điều phối)

- `a2-smoke-order.mjs` dòng câu khoá: chờ câu mới «… số khách (bấm ⋯ rồi chọn “Sửa số khách dịch vụ”) …» — câu chỉ đường tới «⋯» (lần lưu b117abfb5). Chạy trên 6160c63fd trước khi sửa dòng này: đỏ đúng ở câu khoá (bản chép còn chờ câu cũ); các bước trước đó xanh.
- Bốn chỗ sửa sau chấm giao diện (thẻ Doanh thu Trang chủ không là vùng cuộn; Thanh toán chỉ nhấn «Còn lại»; Khách hàng và Đưa đón kín hàng; mẩu giá ở Dịch vụ & giá không tách «₫») chạy lại ba kịch bản lô 2 ở mục «Kết quả chạy lại» ngay dưới.

## Kết quả chạy lại trên mã cuối (05/12/2026, phiên điều phối; cùng lệnh ở trên, `AXE_JS` + `CHROME_BIN`, ảnh ra thư mục tạm ngoài kho)

| Lần lưu | Kịch bản | Kết quả |
|---|---|---|
| `6160c63fd` | `giao-dien-smoke.mjs` · `trang-chu-smoke.mjs` · `danh-muc-nhom-smoke.mjs` | 16/16 · 31/31 · 11/11 bước, thoát 0 |
| `6160c63fd` | `a2-smoke-order.mjs` | thoát 1 — đỏ đúng ở câu khoá (bản chép còn chờ câu cũ «(nút “Sửa số khách dịch vụ”)»); các bước trước đó xanh |
| `301d47f8d` (sau bốn chỗ sửa, câu khoá mới) | `a2-smoke-order.mjs` · `trang-chu-smoke.mjs` · `danh-muc-nhom-smoke.mjs` | 12/12 · 31/31 · 11/11 bước, thoát 0 |
| `2999328b8` (chữ «núm» → «màu» ở khối Chủ đề) | `giao-dien-smoke.mjs` | 16/16 dòng, thoát 0 |
| lần lưu ngay sau `2999328b8` (huy hiệu «Ghi đè giá» → «Đang ghi đè giá», ba câu Hướng dẫn) | `danh-muc-nhom-smoke.mjs` | 11/11 bước, thoát 0 (chạy trên cây làm việc trước khi lưu, cùng nội dung lần lưu) |
