# Bằng chứng — đợt G2 gỡ lớp kiểu cũ, họ màn Đơn hàng (1/12/2026)

Hồ sơ có ngày. Việc: kế hoạch `docs/superpowers/plans/2026-11-21-chuyen-toan-bo-man-sang-khung-goc.md` mục 4 phần 2, đợt G2 (25 tệp `web/*.ts` họ Đơn hàng). Đổi `.btn*` → `.nut[data-cap]`, `.badge-*` → `.huy-hieu[data-tong]` (tệp mới `web/huy-hieu-don.ts`), không đổi logic hay số tiền. Ảnh nằm ngoài kho ở `~/tourdao-go-lop-cu-g2/` (ADR-0215 Đ3).

## Máy thử

Kho dữ liệu giả chép từ `~/tourdao-dot-d3-2026-11-26/d1` sang `~/tourdao-go-lop-cu-g2/d1`, kèm `tai-khoan.json`. Cổng 8893: `node docs/evidence/2026-10-27-danh-gia-ux-tong-the/kich-ban/may-chu.mjs --d1 ~/tourdao-go-lop-cu-g2/d1 --port 8893`.

## Tệp

| Tệp | Việc |
|---|---|
| `kich-ban/chup.mjs` | 18 màn × 390, 1.280: mở trang, bấm nút MỞ bảng trượt / khung hỏi lại (không bấm nút ghi), chụp. `--nhan truoc` chụp bản chính, `--nhan sau` bản đề xuất |
| `kich-ban/a2-smoke-form.mjs`, `a2-smoke-order.mjs`, `dat-gap-smoke.mjs`, `doi-tac-lap-don-smoke.mjs` | bản chép bốn kịch bản bấm thử dùng bộ chọn lớp cũ đợt G2 gỡ (bản gốc không sửa) |

## Duyệt

Trang ảnh `https://claude.ai/artifact/SSePdFK2yzKsieBStFpXdS`, ba điều. Chủ dự án duyệt 1/12/2026 qua phiên điều phối (nguyên văn «Duyệt cả bốn»), cả ba điều chọn A: (1) nút chốt cuối trong khung hỏi lại nền đỏ đặc (`data-tong="nguy-hiem"`; bài `src/cap-nut.test.ts` bỏ qua như nút san hô), nút chỉ mở bước đó giữ viền đỏ; (2) «Tạo lại mã», «Tạo đường dẫn cho khách», «Gửi Zalo», «Tạo hồ sơ mới» giữ nút viền (ngoại lệ của bảng động từ); (3) huy hiệu trạng thái đơn có hình, nới trần gói trang Đơn hàng đúng số đo.

## Giới hạn

Chrome giả lập, chưa phải iPhone thật. Ảnh chưa phủ: «Xoá dòng», «+ Thêm dòng» của dịch vụ nhập tay, khung đặt gấp, vé điện tử (phủ bằng kịch bản bấm thử và kiểm độc lập đọc mã).
