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
