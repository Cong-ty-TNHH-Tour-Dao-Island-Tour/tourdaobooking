> Báo cáo nguyên văn của trợ lý `nguoi-danh-gia-giao-dien` (chỉ đọc), lượt kiểm lại ngày 06/12/2026: sáu màn chính, chủ đề Biển so với chưa chọn chủ đề. Đường dẫn thư mục nhà và thư mục tạm đã rút gọn. Đề bài và cách chụp: `README.md` cùng thư mục.

**Biển có gây thêm điểm nặng nào so với bản chưa chọn chủ đề không? Không.** Qua mắt, Biển gần như y hệt bản chưa chọn: nút «Gửi đơn» vẫn đỏ, khác hẳn nút «Tạo biên nhận cho khách» màu xanh đậm. Điểm nặng của Tĩnh (hai nút cùng màu) không lặp lại ở Biển.

**Phạm vi:** `A-bien` đã so đủ bốn màn. `B-bien/tom-tat.md` chưa có lúc tôi xem, nên dòng máy đo của B chưa so được. Ảnh `B-bien/anh` đã đủ 10 tệp (login 2 khổ, order-form 2 khổ) và đã so mắt.

**2. So dòng máy đo**
- A: `tom-tat.md` của `A-bien` giống hệt `A-chua-chon` (diff chỉ khác giờ chạy, tên tệp tiêm và đường dẫn ảnh). Cả hai đều có 3 mã không đạt là T6, M3, T5, cùng số chỗ. T8 không đạt ở dòng nào, nên Biển không làm tương phản tụt xuống dưới mức AA ở các màn A.
- B: chưa so được vì `B-bien/tom-tat.md` chưa tồn tại. `B-chua-chon` có 2 mã không đạt: T6 ở `SALES:/order-form @1280` (13 hình nút) và M3 ở `PARTNER:/orders`. T8 của KHACH:/login và SALES:/order-form đều đạt. Cần so lại dòng này khi tệp có.

**3. Phát hiện chỉ có ở Biển:** không có dòng `PHÁT HIỆN` nào.
- Tôi so từng cặp ảnh cùng tên: `SALES:/` @390 và @1280; `SALES:/orders` @390 và @1280; `SALES:/order` @390 và @1280; `PARTNER:/order` @390 và @1280; `KHACH:/login` @390; `SALES:/order-form` @390 (mốc 1 và 4) và @1280.
- Khác biệt chỉ là nền trang xanh nhạt hơn một chút, nền thanh bên và dải «Đơn đã xác nhận» nhạt hơn, và viên thuốc mục đang chọn ở thanh bên nhạt hơn.
- Các chữ, viền ô, viền thẻ, huy hiệu «Đã xác nhận» và «Chưa xác nhận» (xanh lục, vàng), số «Còn lại» và «Tổng cộng» vẫn đọc rõ và phân biệt như bản chưa chọn. Không thấy chữ hay nút bị cắt, chật hay lệch hàng do góc bo.
- Các ảnh ở bước 4 và 5 (login, Tạo đơn 390 mốc 1 và 4, Tạo đơn 1280 mốc 1) tôi so bằng mắt. Số liệu khác biệt điểm ảnh tôi tính chỉ cho cặp A.

**4. `PARTNER:/order` dưới Biển** (bản chưa chọn giống hệt)
- «Sửa»: nền trắng, viền xám mảnh, chữ xanh đậm; nút phụ nhạt nhất.
- «Gửi đơn»: nền đỏ gạch đặc (khoảng `#c0392b`), chữ trắng đậm; ở 390 nằm ngay dưới «Sửa», rộng hết hàng.
- «Tạo biên nhận cho khách»: nền xanh đậm đặc (`#0c4a6e`), chữ trắng; ở 390 nằm ở thanh dính đáy, ở 1280 đứng đầu hàng nút, bên trái «Sửa».
- Nút nổi nhất ở 390 là «Gửi đơn», vì đỏ chói và đứng trên đầu màn. Nút xanh đậm ở đáy là nút thứ hai nhìn thấy.
- Ở 1280 «Gửi đơn» (đỏ) và «Tạo biên nhận» (xanh đậm) vẫn là hai màu khác nhau, nhưng cả hai đều là nút đặc nổi ngang tầm trong một hàng. Điểm này có cả ở bản chưa chọn nên không tính riêng cho Biển.
- Để so: dưới Tĩnh (`A-tinh`), «Gửi đơn» chuyển xanh đậm, cùng màu «Tạo biên nhận». Biển không làm vậy.

**5. Điều Biển làm tốt lên:** không có điểm tốt lên rõ rệt so với bản chưa chọn.

**6. Không kiểm được**
- `B-bien/tom-tat.md` chưa có nên chưa so được dòng máy đo của B.
- Trạng thái sau khi bấm và lỗi nhập liệu.
- Độ nhạy của người nhìn kém màu: không đo riêng.
- Ảnh Biển chụp bằng tệp tiêm (`tiem-bien.js`), không bằng chủ đề thật trên bản chạy. Giả định rằng tệp tiêm khớp mã.
- Đã thấy mỗi cặp ở mốc cuộn đầu và vài mốc cuối. Các mốc giữa của `SALES:/order` và `SALES:/order-form` chỉ được so bằng số liệu điểm ảnh (cặp A), không so mắt từng ảnh.

**Bằng chứng:** `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/` (A-bien, A-chua-chon, A-tinh, B-bien, B-chua-chon). Lần lưu `f01e30de6`. Tôi không chạy máy đo. Tôi đã chạy một lệnh `ps`, thấy Chrome ẩn từ ngày 1/12 và một `node --test` chạy từ 14:04, đều của phiên khác, tôi không đụng vào.
