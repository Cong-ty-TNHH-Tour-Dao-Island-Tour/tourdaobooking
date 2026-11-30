# Kế hoạch: «Trả lúc check-in» theo nhóm / dịch vụ (ADR-0237)

- Ngày: 2026-11-30. Đặc tả: `docs/superpowers/specs/2026-11-30-tra-luc-checkin-theo-dich-vu.md`. Nhánh `claude/tra-checkin-theo-dv`.
- Loại: việc lớn (dữ liệu, quyền, tiền) ⇒ người kiểm độc lập trước khi giao lệnh nhập.

## Các bước (mỗi bước đỏ rồi xanh)
| # | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| 1 | Migration 0194: bảng `ord_checkin_service_rule`, trigger cấm xoá, chỉ đóng một lần, trigger lưới ở câu xác nhận | `src/migrations-tra-luc-checkin-dich-vu.test.ts` xanh; bài migration 0187 cũ xanh với dịch vụ có dấu | xong |
| 2 | Hàm thuần `dichVuDuocCheckin`, `checkinTheoDichVuDuoc` ở `src/shared/tra-luc-checkin.ts` | `src/shared/tra-luc-checkin-dich-vu.test.ts` xanh | xong |
| 3 | Hai ô quyền `checkin.service_rule.write` / `.view` | `src/shared/permissions.test.ts` ghim từng ô | xong |
| 4 | Route `/api/tra-luc-checkin/dich-vu*` (orders), cổng lập đơn, lưu nháp, `kiemCongXacNhan`, Gửi xác nhận | `src/tra-luc-checkin-dich-vu-don.test.ts` xanh; bài 0230 cũ (`src/tra-luc-checkin-don.test.ts`) đỏ trước khi bật dấu ZB1, xanh sau | xong |
| 5 | Giao diện: nút ở Dịch vụ & giá (màn đầy đủ, màn hẹp), form Tạo đơn | typecheck 0 lỗi; bảng tham chiếu xanh | xong; kịch bản Chrome chưa chạy |
| 6 | Từ điển dữ liệu, nhãn nhật ký, Kernel 18 dòng 4 và 10, nhật ký thay đổi 3.55 (đợt D2 nhập trước giữ 3.54), mục lục ADR | bài liên quan xanh | xong |
| 7 | Bộ kiểm đầy đủ, e2e, người kiểm độc lập | `npm test`, `npm run test:e2e -- tra-luc-checkin` xanh; báo cáo kiểm độc lập | e2e 4/4 xanh; kiểm độc lập «Có sau khi sửa» — đã sửa; chủ duyệt 30/11 (nới trần 109 byte, HC-5.19, dòng nhập tay không chặn — đã sửa luật) |

## Còn chờ chủ
- Nới trần gói trang Đơn hàng 109 byte (hai ô quyền mới trong bảng quyền dùng chung; `src/goi-trang-nhe.test.ts` đang đỏ, chưa nới).
- Cho phép xây trên lỗ HC-5.19 (migration 0194).
- Duyệt ADR-0237 (ba điều ở mục «Điều chủ cần duyệt»).

## Nợ ghi lại
- Form Tạo đơn lấy nhóm từ danh mục của form; nhóm đang tắt thì form coi như không nhóm (chặt hơn máy chủ, không lỏng hơn).
- Dấu đổi giữa lúc kiểm và lô xác nhận: không có câu gác trong lô (khác Trả sau); trigger lưới vẫn chặn ở câu xác nhận.
