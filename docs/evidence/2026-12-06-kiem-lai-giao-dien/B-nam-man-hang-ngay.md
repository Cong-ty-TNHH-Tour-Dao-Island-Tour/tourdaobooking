> Báo cáo nguyên văn của trợ lý `nguoi-danh-gia-giao-dien` (chỉ đọc), lượt kiểm lại ngày 06/12/2026: Đăng nhập, Tạo đơn, Trang chủ và Đơn hàng của Đối tác, Trang chủ Kế toán, chủ đề Tĩnh. Đường dẫn thư mục nhà và thư mục tạm đã rút gọn. Đề bài và cách chụp: `README.md` cùng thư mục.

**Sẵn sàng đưa chủ xem? Có.** Không có phát hiện mức Nặng hay Chặn việc ở cả năm màn, và máy đo không có dòng «chưa đo». Chủ đề Tĩnh không gây thêm lỗi nào. Mọi phát hiện đều là Nhỏ và đều có cả khi chưa chọn chủ đề. Việc chính của từng vai (đăng nhập, lập đơn, tìm đơn, xem việc kế toán) làm được trên ảnh.

Tôi không chạy máy đo, nên không có `ps` để kiểm. Chấm trên hai thư mục bằng chứng đã chụp sẵn. Dữ liệu thử mỏng nên các danh sách ngắn có thể do dữ liệu thử.

## Máy đo (chép từ `tom-tat.md` thư mục Tĩnh; cột «so» là so với thư mục chưa chọn chủ đề)

| Mã | Kết quả | Số chỗ | Ví dụ |
|---|---|---|---|
| T6 SALES:/order-form @1280 | không đạt | 13 | 13 hình nút khác nhau (tối đa 3); so: giống |
| T6 ACCOUNTING:/ @1280 | không đạt | 4 | 4 hình nút khác nhau (tối đa 3); so: giống |
| M3 PARTNER:/ @390 và @1280 | không đạt | 1 mỗi khổ | «Tìm mã đơn, tên, SĐT…»; so: giống |
| M3 PARTNER:/orders @390 và @1280 | không đạt | 1 mỗi khổ | «Tìm mã đơn, tên, SĐT…»; so: giống |

- T6 ở SALES có vẻ báo to vì đếm cả nút của khung chung và nút trong form. Dòng vẫn giữ trong bảng.
- Không có dòng «chưa đo». Mọi mã còn lại đạt hoặc không áp dụng.
- `PARTNER:/` tự chuyển sang `/orders`, nên hai màn này thực chất là một.
- Tôi không chạy lệnh đo nên không có mã thoát để ghi.

## Màn 1 — KHACH:/login

| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | đạt | Mỗi ô một lần. |
| S2 | đạt | Một nút «Đăng nhập», đang mờ vì chưa đủ PIN. |
| S3 | không áp dụng | Không có tiền. |
| S4 | không áp dụng | Không có thanh bước. |
| S5 | đạt | Hai khổ cùng thứ tự: logo, số điện thoại, PIN, đăng nhập, đăng ký, hỗ trợ. |
| S6 | đạt | Hai ô cùng khuôn: nhãn trên, ô dưới. |
| S7 | đạt | Bộ đếm «0/6» cho biết vì sao nút mờ. |
| S8 | đạt | Cân giữa; khoảng trống ở 390 là do trang ngắn. |
| S9 | đạt | Tiêu đề, hai ô, nút nổi theo đúng thứ tự. |
| S10 | không kiểm được | Chưa chụp trạng thái sai PIN. |

Phát hiện: không có. Cả hai khổ chỉ có ô số điện thoại, ô PIN và nút «Đăng nhập». Nút Face ID không hiện ở cả hai khổ. Tôi không biết đó là chủ ý hay tùy thiết bị.

## Màn 2 — SALES:/order-form

| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | không đạt | «0/0 khách đã có tên» rồi ngay dưới «Chưa có hành khách nào.». Dòng «Dịch vụ: 0 dịch vụ» ở khối Tóm tắt cũng lặp chữ. |
| S2 | đạt | Chỉ «Lưu đơn (chưa xác nhận)» nổi. «Quay lại» chỉ có viền. Trang này không có nút «Tạo đơn» của khung. |
| S3 | đạt | Chỉ «Tổng cộng 0 ₫» đậm. |
| S4 | đạt | Năm bước khớp các khối: Khách, Dịch vụ, Hành khách, Thanh toán, Phụ trách. Bước «Phụ trách» gồm hai khối. Dấu «đủ» sai chỉ thấy khi bấm lưu, nên không kiểm được. |
| S5 | đạt | Hai khổ cùng thứ tự trong từng cột; cột phải theo «đừng báo». |
| S6 | đạt | Nhãn nổi là một khuôn. |
| S7 | không kiểm được | Nhãn khớp nội dung. Chưa chụp nút mờ. |
| S8 | không đạt | Danh sách dịch vụ có khung trống sau 5 dòng. |
| S9 | đạt | Khối «Khách hàng» ở đầu, nút lưu dính đáy. |
| S10 | không đạt | Ghi ở phần phát hiện (lặp «0/0»). Các trạng thái rỗng khác có câu rõ. |

Ảnh 390: trên cùng ngoài khối «Khách hàng», dòng «Hồ sơ khách: chưa liên kết (không bắt buộc)» chỉ là chữ trơn, không có nút nào đi kèm. Chưa rõ người dùng làm gì với dòng đó.

PHÁT HIỆN | T6 | Nhỏ | SALES:/order-form @1280 | SALES-order-form-1280-man-2-y480.jpg | toàn trang: nút trong form, danh sách dịch vụ, khung chung | Máy đo đếm 13 hình nút khác nhau. Trên ảnh thấy nút nền đặc, nút viền, nút viền kèm mũi tên, nút chữ «+ …», ngôi sao, v.v. (có cả khi chưa chọn chủ đề) | Vượt ngưỡng 3 hình nút của T6 | Gộp bớt hình nút cùng cấp thành ít kiểu hơn.
PHÁT HIỆN | S8 | Nhỏ | SALES:/order-form @1280 | SALES-order-form-1280-man-3-y960.jpg | khối Dịch vụ, dưới dòng «Dịch vụ thử hai» | Khung danh sách còn khoảng 130 px trống sau dòng cuối, rồi mới tới «Chưa có dịch vụ. Chọn dịch vụ từ danh mục.» Ở 390 cũng có khoảng trống (ảnh man-3-y1012), nhỏ hơn (có cả khi chưa chọn chủ đề) | Khoảng trống không chứa gì giữa các khối; phải cuộn mới thấy | Khung danh sách thu theo số dòng thật.
PHÁT HIỆN | S1 | Nhỏ | SALES:/order-form @390 | SALES-order-form-390-man-3-y1012.jpg | khối Hành khách | Dòng «0/0 khách đã có tên» và dòng «Chưa có hành khách nào.» nói cùng một điều; khối Tóm tắt ở 1280 có «Dịch vụ 0 dịch vụ» (có cả khi chưa chọn chủ đề) | Dòng không mang thông tin riêng | Giữ một trong hai dòng.

## Màn 3 — PARTNER:/ (tự chuyển sang /orders, cùng ảnh với màn 4)

| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | đạt | Không lặp. |
| S2 | đạt | Chỉ một nút «Tạo đơn» của khung. «Lọc» là nút phụ. |
| S3 | đạt | Chỉ «Còn thu 100.000 ₫» đậm. |
| S4 | không áp dụng | Không có thanh bước. |
| S5 | đạt | Điện thoại dùng thẻ, máy tính dùng bảng, cùng nội dung và cách viết «100.000 ₫». |
| S6 | đạt | Huy hiệu «Chưa xác nhận» cùng nghĩa cùng màu ở hai khổ. |
| S7 | không kiểm được | Chưa chụp nút «▾». |
| S8 | đạt | Một thẻ, nửa dưới trống do dữ liệu thử ít. |
| S9 | đạt | Tiêu đề, ô tìm, danh sách theo thứ tự. |
| S10 | không đạt | «1NL» là viết tắt, xem phát hiện ở màn 4. |

Phát hiện máy đo (M3):

PHÁT HIỆN | M3 | Nhỏ | PARTNER:/ @390 | PARTNER-trang-chu-390-man-1-y0.jpg | ô tìm dưới tiêu đề «Đơn hàng» | Ô «Tìm mã đơn, tên, SĐT…» chỉ có chữ gợi ý, không có nhãn. Ảnh 1280 (PARTNER-trang-chu-1280-man-1-y0.jpg) cũng vậy (có cả khi chưa chọn chủ đề) | Ô gõ phải có nhãn (M3) | Thêm nhãn cho ô tìm.

## Màn 4 — PARTNER:/orders

Bảng S1–S10 giống màn 3 (cùng màn).

PHÁT HIỆN | M3 | Nhỏ | PARTNER:/orders @1280 | PARTNER-orders-1280-man-1-y0.jpg | ô tìm trên bảng đơn | Ô «Tìm mã đơn, tên, SĐT…» chỉ có chữ gợi ý, không nhãn. Ảnh 390 cũng vậy (có cả khi chưa chọn chủ đề) | Ô gõ phải có nhãn (M3) | Thêm nhãn cho ô tìm.
PHÁT HIỆN | S10 | Nhỏ | PARTNER:/orders @390 | PARTNER-orders-390-man-1-y0.jpg | dòng «13/12 · Dịch vụ thử», «📞 0904 567 890», «👤 1NL» của thẻ đơn | «1NL» là chữ viết tắt không giải thích. Ảnh 1280 cũng có «1NL» ở cột «Số khách» (có cả khi chưa chọn chủ đề) | Chữ viết tắt lạ với đối tác (S10) | Viết đủ chữ theo `docs/BANG-THAM-CHIEU.md`.

Ở màn này, nút «▾» ở góc thẻ chỉ có một mũi tên nhỏ, không chữ. Nó trông khoảng 34 px ở 390 trong khi T4 báo đạt. Tôi không kiểm được vùng chạm thật.

## Màn 5 — ACCOUNTING:/

| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | không đạt | Số «0» của «Đơn đi» lặp ở huy hiệu, ba tab «(0)» và dòng «Không có đơn nào đi hôm nay». |
| S2 | không áp dụng | Trang tổng quan, không có nút nền đặc nào tranh nhau. |
| S3 | đạt | Ở 390 «700.000 ₫» đậm nhất. Ở 1280 chữ nổi nhất là số «2». |
| S4 | không áp dụng | Không có thanh bước. |
| S5 | không đạt | Hai khổ có nội dung khác nhau, xem phát hiện bên dưới. |
| S6 | không đạt | Tám ô lối tắt ở 1280 có ba màu nền (xám, xanh, vàng) mà không rõ nghĩa. |
| S7 | đạt | Nhãn rõ. |
| S8 | không đạt | Dòng ngày tháng ở đầu 390 bị bẻ «Kế / toán». |
| S9 | đạt | Ở 390 lối tắt và số đứng đầu; ở 1280 lời chào, lối tắt, «Đang chờ bạn». |
| S10 | đạt | Trạng thái rỗng có câu rõ. |

PHÁT HIỆN | S5 | Nhỏ | ACCOUNTING:/ @1280 | ACCOUNTING-trang-chu-1280-man-1-y0.jpg | khối «Đang chờ bạn», so với hai ô «Còn thiếu» và «Chưa phụ trách» ở 390 | Ở 390 có hai ô: «Còn thiếu 700.000 ₫ · 2 đơn» và «Chưa phụ trách 2 · Chờ người nhận». Ở 1280 chỉ có một dòng «Đơn còn thiếu tiền 2 · còn phải thu 700.000 ₫», ô «Chưa phụ trách» mất, số nổi bật là «2» chứ không phải tiền. Lối tắt cũng khác: 4 ô ở 390, 8 ô ở 1280 (ảnh 390: ACCOUNTING-trang-chu-390-man-1-y0.jpg) (có cả khi chưa chọn chủ đề) | Khối có ở khổ này mất ở khổ kia; cùng một số có hai tên và hai kiểu nhấn | Cho hai khổ cùng bộ khối và cùng tên. Tôi chưa biết ô «Chưa phụ trách» có chủ ý bỏ ở máy tính hay không, nên hạ xuống Nhỏ.
PHÁT HIỆN | T6 | Nhỏ | ACCOUNTING:/ @1280 | ACCOUNTING-trang-chu-1280-man-1-y0.jpg | tám ô lối tắt, nút «Bật ngay», nút ✕, nút «Xem tất cả» | Máy đo đếm 4 hình nút khác nhau. Ô lối tắt có ba màu nền (xám, xanh, vàng) (có cả khi chưa chọn chủ đề) | Vượt ngưỡng 3 hình nút | Dùng ít kiểu nút và một màu nền cho ô lối tắt.
PHÁT HIỆN | S8 | Nhỏ | ACCOUNTING:/ @390 | ACCOUNTING-trang-chu-390-man-1-y0.jpg | đầu trang, dưới «Kế Toán Thử» | Dòng «Chủ Nhật, 06/12 · Kế toán» bị bẻ thành «Kế / toán» vì ba nút tròn chiếm chỗ (có cả khi chưa chọn chủ đề) | Cột chữ hẹp làm ngắt dòng giữa một cụm từ | Nới cột chữ hoặc bỏ phần «· Kế toán».

## Điểm nhỏ khác
- Thanh bên ở 1280: mục «Trang chủ» bị cắt nửa trên ở đầu thanh bên của Kế toán (ACCOUNTING-trang-chu-1280-man-1-y0.jpg), có cả khi chưa chọn chủ đề. Thanh bên thuộc khung chung nên chỉ ghi nhận. Chữ bị cắt là lỗi cuộn, không phải bố cục đã duyệt (S8).
- Số «0» của «Đơn đi» lặp ở huy hiệu, ba tab «Hôm nay (0) / Ngày mai (0) / Ngày kia (0)» và dòng «Không có đơn nào đi hôm nay» ở ACCOUNTING:/ @390 (S1).
- Nút «Đăng nhập» lúc mờ có chữ xám nhạt trên nền xám nhạt, khó đọc dù hợp lý vì chưa đủ PIN (S7). T8 vẫn đạt.

## Khác ảnh đã duyệt
Không có ảnh đã duyệt để so.

## Điều làm tốt
- Màn Tạo đơn: một nút chính rõ ở cả hai khổ, một số tiền đậm, thanh bước khớp các khối.
- Màn Đăng nhập: gọn, bộ đếm «0/6» cho biết vì sao nút mờ.
- Máy đo không báo lỗi tương phản, vùng chạm, tràn ngang hay chữ chồng chữ ở cả năm màn dưới Tĩnh.

## Không kiểm được
- Trạng thái sau khi bấm: sai PIN, lưu đơn thiếu dữ liệu, dấu «đủ» trên thanh bước, nút «Gửi đơn», nút «▾» của thẻ đơn, nút Face ID.
- Danh sách dài hay nhiều đơn; trang chỉ có một đơn thử.
- Phần trang ngoài các ảnh đã chụp.
- iPhone thật, tốc độ.
- Chữ «Island Booking System» ở thanh bên: tên riêng đã đặt, không chấm.

## Chỉ thấy ở Tĩnh
Không có. So từng ảnh cùng tên (đủ 16 ảnh): ảnh Tĩnh và ảnh chưa chọn chủ đề giống nhau về bố cục và chữ. Chỉ khác màu: nền xám nhạt ở thư mục chưa chọn, nền trắng ở Tĩnh; nút «Tạo đơn» đỏ ở chưa chọn, xanh đậm ở Tĩnh. Hai thư mục có cùng hai dòng không đạt trong `tom-tat.md`, cùng số chỗ. Khi so, thư mục chưa chọn chủ đề mất 123 giây, thư mục Tĩnh mất 69 giây, chỉ là thời gian chạy.

## Bằng chứng
- Thư mục Tĩnh: `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/B-tinh` (đủ 16 ảnh). Mã lần lưu `f01e30de6`, cây sạch.
- Thư mục so sánh: `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/B-chua-chon` (đủ 16 ảnh, `tom-tat.md` có lúc 14:00). Chỉ dùng để gán nhãn và so dòng máy đo, không chấm riêng.
- Lệnh đã chạy: chỉ đọc tệp, `ls` và `grep`. Không chạy `do-man.mjs`, không có mã thoát. Tôi không mở tệp `tiem-tinh.js`.
