> Báo cáo nguyên văn của trợ lý `nguoi-danh-gia-giao-dien` (chỉ đọc), lượt kiểm lại ngày 06/12/2026: Trang chủ, Đơn hàng, Chi tiết đơn (nhân viên) và Chi tiết đơn nháp (Đối tác), chủ đề Tĩnh. Đường dẫn thư mục nhà và thư mục tạm đã rút gọn. Đề bài và cách chụp: `README.md` cùng thư mục.

Báo cáo chấm bốn màn trên thư mục Tĩnh (mã f01e30de6), có đối chiếu thư mục chưa chọn chủ đề.

Sẵn sàng đưa chủ xem? Ba màn nhân viên bán hàng (SALES:/, SALES:/orders, SALES:/order): Có. Không có phát hiện Nặng, chỉ có các điểm Nhỏ. Màn PARTNER:/order: Có sau khi sửa các mục Nặng. Việc chính của Đối tác ở đơn nháp là gửi đơn, nhưng «Gửi đơn» và «Tạo biên nhận cho khách» đều nền đậm cùng màu xanh đậm cùng cỡ. Nút biên nhận còn dính đáy suốt màn ở điện thoại, dễ bấm nhầm. Máy đo không có dòng «chưa đo». Tôi không chạy máy đo (chấm trên bằng chứng chụp sẵn) nên không có mã thoát và không có tiến trình thử để kiểm bằng ps.

## PHẦN 1: SALES:/ (Trang chủ nhân viên bán hàng)

Máy đo (chỉ dòng không đạt):
| Mã | Kết quả | Số chỗ | Ví dụ |
| T6 @1280 | không đạt | 4 | 4 hình nút khác nhau (tối đa 3); so với chưa chọn chủ đề: giống |
Khổ 390 đạt hết (T6 không áp dụng ở 390).

Bảng S1-S10:
| S1 | đạt | «700.000 ₫» hiện hai lần ở hai chỉ số khác nghĩa; có thể do dữ liệu thử |
| S2 | không áp dụng | màn xem, nhiều việc ngang hàng |
| S3 | đạt | ô chỉ số cùng cỡ nhưng là chỉ số, không phải số phải trả |
| S4 | không áp dụng | không có thanh bước |
| S5 | không đạt | tên khối khác nhau giữa hai khổ |
| S6 | đạt | |
| S7 | đạt | |
| S8 | đạt | trống phía dưới ở 1280 do dữ liệu thử ít |
| S9 | không đạt | lối tắt chiếm đầu màn ở 390 |
| S10 | không kiểm được | chỉ thấy «Không có đơn nào đi hôm nay.» ở khối Đơn đi, vẫn còn nút «Tất cả» làm lối đi tiếp |

PHÁT HIỆN | T6 | Nhỏ | SALES:/ @1280 | SALES-trang-chu-1280-man-1-y0.jpg | các nút trên cả trang, kể cả khung chung | Máy đo đếm 4 hình nút khác nhau (ngưỡng 3) (có cả khi chưa chọn chủ đề) | Vượt ngưỡng ít kiểu dáng của T6 | Gom bớt hình nút theo máy đo, ưu tiên ở khối nội dung
PHÁT HIỆN | S5 | Nhỏ | SALES:/ @390 so với @1280 | SALES-trang-chu-390-man-1-y0.jpg | ô chỉ số «Còn thiếu», «Chưa phụ trách» ở 390 | Ở 1280 cùng việc có tên «Đơn còn thiếu tiền» và «Đơn chưa có HDV nhận», còn ở 390 là «Còn thiếu» và «Chưa phụ trách» (hai số cùng bằng 2 nhưng khác nghĩa); 390 không có khối «Đang chờ bạn», 1280 không có hàng nhãn Hôm nay/Ngày mai/Ngày kia (có cả khi chưa chọn chủ đề) | Cùng một khối tên khác nhau giữa hai khổ, người dùng có thể tưởng là hai thứ | Dùng một tên theo bảng tham chiếu cho cả hai khổ
PHÁT HIỆN | S9 | Nhỏ | SALES:/ @390 | SALES-trang-chu-390-man-1-y0.jpg | khối bốn lối tắt (Danh bạ, Điều phối xe, Hỗ trợ, Nhật ký thay đổi) | Bốn lối tắt và bốn ô chỉ số chiếm gần hết màn đầu, khối «Đơn đi» (việc gấp hôm nay) chỉ lộ tiêu đề ở mép dưới, nội dung phải cuộn mới thấy (có cả khi chưa chọn chủ đề) | Việc gấp nằm thấp hơn thứ ít dùng hằng ngày | Đưa khối Đơn đi lên trên các lối tắt hoặc gập lối tắt lại

## PHẦN 2: SALES:/orders (Đơn hàng)

Mỗi dòng đơn chỉ có một nút («▾») nên đạt «xong khi» (không quá hai nút trên điện thoại).

Máy đo:
| M3 @390 | không đạt | 1 | Tìm mã đơn, tên, SĐT… (so với chưa chọn chủ đề: giống) |
| M3 @1280 | không đạt | 1 | Tìm mã đơn, tên, SĐT… (giống) |
| T6 @1280 | không đạt | 5 | 5 hình nút khác nhau (giống) |
Ghi chú: M3 có vẻ báo đúng một phần, vì ô tìm chỉ có chữ gợi ý, không có nhãn thường trực. Nhưng chữ gợi ý đã nói rõ việc nên chỉ ở mức Nhỏ.

Bảng S1-S10:
| S1 | đạt | |
| S2 | không áp dụng | danh sách; nút nền đặc duy nhất là «Tạo đơn» của khung chung |
| S3 | đạt | cột «Còn thu» in đậm đều nhau, mỗi dòng một số |
| S4 | không áp dụng | |
| S5 | đạt | cùng cột, cùng thứ tự; 390 ghi «Còn thu», 1280 có đủ cột |
| S6 | đạt | huy hiệu «Đã xác nhận» xanh, «Chưa xác nhận» vàng, nhất quán với chi tiết đơn |
| S7 | đạt | |
| S8 | đạt | trống phía dưới do chỉ có 3 đơn thử |
| S9 | đạt | |
| S10 | không kiểm được | chưa chụp trạng thái rỗng hay kết quả tìm không ra |

PHÁT HIỆN | M3 | Nhỏ | SALES:/orders @390 | SALES-orders-390-man-1-y0.jpg | ô «Tìm mã đơn, tên, SĐT…» | Ô tìm chỉ có chữ gợi ý, không có nhãn cho bộ đọc màn hình (có cả khi chưa chọn chủ đề) | Máy đo M3: ô gõ không nhãn | Thêm nhãn ẩn cho ô tìm
PHÁT HIỆN | T6 | Nhỏ | SALES:/orders @1280 | SALES-orders-1280-man-1-y0.jpg | nút «Tạo đơn», «Lọc», nút «▾» từng dòng, chuông, nút góp ý | Máy đo đếm 5 hình nút khác nhau (ngưỡng 3) (có cả khi chưa chọn chủ đề) | Vượt ngưỡng ít kiểu dáng | Gom bớt hình nút theo máy đo

## PHẦN 3: SALES:/order (Chi tiết đơn đã xác nhận, có tiền)

Số phải thu nhìn rõ, không thấy dấu hiệu hiểu sai số tiền; việc sửa hay tạo ảnh gửi khách làm được.

Máy đo:
| T6 @1280 | không đạt | 7 | 7 hình nút khác nhau (giống ở chưa chọn chủ đề) |

Bảng S1-S10:
| S1 | không đạt | «250.000 ₫» lặp nhiều lần; dòng «0 ₫» và «—» nhiều |
| S2 | đạt | «Xem ảnh gửi khách» nền đậm, «Sửa thông tin chuyến» viền |
| S3 | đạt | «Còn lại» to và đậm nhất khối Thanh toán; khối «Phần đối tác» có nhiều số đậm (xem phát hiện Nhỏ) |
| S4 | không áp dụng | |
| S5 | đạt | cột chính và cột phải giữ thứ tự ở cả hai khổ; ở 390 cột phải đứng trước cột chính nhưng không phạm cách so |
| S6 | đạt | |
| S7 | đạt | |
| S8 | không đạt | nút «…» lơ lửng ở 390 |
| S9 | không đạt | tên khách nằm sâu, việc huỷ bị giấu sau «…» |
| S10 | không đạt | câu «Đang giữ đơn: …» khó hiểu, chữ rất nhỏ |

PHÁT HIỆN | T6 | Nhỏ | SALES:/order @1280 | SALES-order-1280-man-1-y0.jpg | các nút trên màn: Xem ảnh gửi khách, Sửa thông tin chuyến, Nhập khoản thu, QR thanh toán, Nhận phụ trách… | Máy đo đếm 7 hình nút khác nhau (ngưỡng 3) (có cả khi chưa chọn chủ đề) | Vượt ngưỡng ít kiểu dáng | Gom bớt hình nút theo máy đo
PHÁT HIỆN | S1 | Nhỏ | SALES:/order @390 | SALES-order-390-man-5-y2024.jpg | khối «Phần đối tác» cùng khối Thanh toán và Dịch vụ | Cùng số 250.000 ₫ hiện khoảng chín lần (Tạm tính, Tổng cộng, Còn lại, Tổng dịch vụ, Thành tiền, Giá đại lý, Tổng thành tiền, Tổng giá đại lý, dòng dịch vụ), thêm các dòng «0 ₫» và «—» (có cả khi chưa chọn chủ đề) | Số lặp từ ba lần liền khi chỉ có một dòng tính, dòng «0 ₫» và «—» không mang thông tin | Chỉ hiện dòng giảm giá, đã trả, hoa hồng khi có giá trị khác 0
PHÁT HIỆN | S3 | Nhỏ | SALES:/order @390 | SALES-order-390-man-5-y2024.jpg | khối «Phần đối tác» (Thành tiền, Giá đại lý, Tổng thành tiền, Nhà cung cấp) | Sáu giá trị in đậm gần bằng độ đậm của «Còn lại» ở khối Thanh toán, nên con số cần để thu tiền bớt nổi (có cả khi chưa chọn chủ đề) | Số phụ nổi gần ngang số chính | Giảm độ đậm số trong khối đối tác
PHÁT HIỆN | S9 | Nhỏ | SALES:/order @390 | SALES-order-390-man-1-y0.jpg | vùng dưới nút «Sửa thông tin chuyến»: nút «…» đứng riêng | Muốn huỷ đơn thì chỉ có nút «…» không nhãn, đứng một mình giữa khoảng trống; dòng giải thích phía trên còn phải bảo người dùng «bấm … rồi chọn …» (có cả khi chưa chọn chủ đề) | Việc huỷ khó tìm và nút lạc khỏi nhóm nút | Đặt nút «…» cùng hàng với nút sửa và cho nó một tên chữ
PHÁT HIỆN | S9 | Nhỏ | SALES:/order @390 | SALES-order-390-man-4-y1518.jpg | khối «Khách hàng» | Tên và số điện thoại khách chỉ thấy sau khi cuộn khoảng hai màn, phần đầu chỉ có mã đơn, ngày, số người (có cả khi chưa chọn chủ đề) | Điều người dùng cần nhận ra đơn nằm thấp hơn thanh toán, người phụ trách, hướng dẫn viên, dịch vụ | Hiện tên khách ngay cạnh mã đơn ở đầu trang
PHÁT HIỆN | S10 | Nhỏ | SALES:/order @390 | SALES-order-390-man-2-y506.jpg | dòng chữ nhỏ dưới «Ghi chú thanh toán» | «Đang giữ đơn: Chưa tới ngày đi (13/12/2026). … Ai xử lý: Hướng dẫn viên.» chữ rất nhỏ, in đậm, nói bằng lời nội bộ (có cả khi chưa chọn chủ đề) | Chữ nội bộ, khó đọc | Viết lại bằng lời thường và tăng cỡ chữ
PHÁT HIỆN | S8 | Nhỏ | SALES:/order @390 | SALES-order-390-man-1-y0.jpg | khoảng giữa «Sửa thông tin chuyến» và khối Thanh toán | Nút «…» lơ lửng một mình trong khoảng trống chừng 60 px, không thẳng mép với khối nào (có cả khi chưa chọn chủ đề) | Khối cùng cấp không thẳng mép, có khoảng trống không chứa gì | Đưa nút vào hàng nút phía trên

## PHẦN 4: PARTNER:/order (Chi tiết đơn nháp của Đối tác)

Máy đo:
| T5 @390 | không đạt | 1 | 2 nút chính ở màn đầu: Gửi đơn \| Tạo biên nhận cho khách (giống) |
| T5 @1280 | không đạt | 1 | 2 nút chính ở màn đầu: Tạo biên nhận cho khách \| Gửi đơn (giống) |
| T6 @1280 | không đạt | 4 | 4 hình nút khác nhau; KHÁC: chưa chọn chủ đề là 5 |

Bảng S1-S10:
| S1 | không đạt | «Chờ Công ty cài mức» lặp 4-5 lần |
| S2 | không đạt | hai nút nền đậm cùng dáng tranh nhau |
| S3 | đạt | «Còn lại» là số nổi nhất |
| S4 | không áp dụng | |
| S5 | đạt | cột và thứ tự khối khớp hai khổ; nút «Tạo biên nhận» ở 390 dính đáy, ở 1280 ở hàng nút đầu trang, vẫn cùng tên |
| S6 | đạt | |
| S7 | đạt | |
| S8 | đạt | cột phải ngắn ở 1280 do dữ liệu thử |
| S9 | đạt | |
| S10 | đạt | trạng thái chờ có câu giải thích dễ hiểu |

PHÁT HIỆN | S2 | Nặng | PARTNER:/order @390 | PARTNER-order-390-man-1-y0.jpg | nút «Gửi đơn» ở thân trang và thanh dính đáy «Tạo biên nhận cho khách» | Hai nút nền đậm cùng màu xanh đậm, cùng cỡ, một ở thân và một dính đáy ở mọi ảnh sau, không nút nào nổi hơn; nút biên nhận cho một đơn nháp chưa gửi lại luôn hiện (chỉ thấy ở Tĩnh: khi chưa chọn chủ đề «Gửi đơn» màu đỏ, nên có phân biệt hơn) | Hai nút nền đặc cùng dáng tranh nhau, không rõ bấm gì để xong việc, dễ gửi nhầm hoặc làm biên nhận nhầm | Chỉ để «Gửi đơn» là nút nổi nhất, hạ nút biên nhận xuống dáng nút viền
PHÁT HIỆN | S2 | Nặng | PARTNER:/order @1280 | PARTNER-order-1280-man-1-y0.jpg | hàng nút đầu trang: «Tạo biên nhận cho khách», «Sửa», «Gửi đơn» | Hai nút nền đậm cùng màu cùng cỡ, và nút biên nhận đứng trước nút «Gửi đơn» (chỉ thấy ở Tĩnh: bản chưa chọn chủ đề «Gửi đơn» nền đỏ) | Việc chính của đơn nháp bị nút phụ đứng trước và cùng độ nổi | Hạ nút biên nhận xuống dáng nút viền và để «Gửi đơn» nổi nhất
PHÁT HIỆN | T5 | Nhỏ | PARTNER:/order @390 | PARTNER-order-390-man-1-y0.jpg | nút «Gửi đơn» và «Tạo biên nhận cho khách» | Máy đo đếm 2 nút chính ở màn đầu (có cả khi chưa chọn chủ đề) | Vượt ngưỡng T5; mức Nặng đã nêu ở hai dòng S2 trên | Xem hai dòng S2
PHÁT HIỆN | T6 | Nhỏ | PARTNER:/order @1280 | PARTNER-order-1280-man-1-y0.jpg | các nút trên trang | Máy đo đếm 4 hình nút khác nhau (ngưỡng 3) (có cả khi chưa chọn chủ đề) | Vượt ngưỡng ít kiểu dáng | Gom bớt hình nút theo máy đo
PHÁT HIỆN | S1 | Nhỏ | PARTNER:/order @390 | PARTNER-order-390-man-4-y1412.jpg | khối «Hoa hồng của bạn» | Cùng một điều «chưa có mức» hiện năm lần: dải vàng «Đang chờ Công ty cài mức…», «Chờ Công ty cài mức», «—», «Chưa đủ mức» hai lần; «Tổng thành tiền» lặp lại «Thành tiền» khi chỉ có một dịch vụ (có cả khi chưa chọn chủ đề) | Cùng thông tin hiện lặp | Giữ dải vàng và ẩn các ô «Chưa đủ mức» khi đang chờ

## Điểm nhỏ khác
Không có.

## Điều làm tốt
- Số phải thu «Còn lại» luôn là số nổi nhất khối Thanh toán, ở cả ba màn chi tiết đơn, cả hai khổ.
- Danh sách Đơn hàng gọn: mỗi dòng một nút, trạng thái có màu nhất quán với chi tiết đơn.
- Khi chưa đủ mức hoa hồng, màn Đối tác nói rõ bằng lời thường chứ không để trống.

## Chỉ thấy ở Tĩnh
Hai phát hiện: hai dòng S2 của PARTNER:/order (@390 và @1280). Tĩnh làm «Gửi đơn» cùng màu xanh đậm với «Tạo biên nhận cho khách», nên hai nút nền đặc tranh nhau. Bản chưa chọn chủ đề «Gửi đơn» màu đỏ, dễ phân biệt hơn nhưng vẫn là hai nút nền đặc. Máy đo khác nhau giữa hai bản ở đúng một dòng: T6 của PARTNER:/order @1280 (4 ở Tĩnh, 5 ở bản cũ). Các phát hiện còn lại có cả khi chưa chọn chủ đề.

## Không kiểm được
- Trạng thái sau khi bấm: «…», «▾» mở ra gì, hộp huỷ đơn, hộp gửi đơn.
- Trạng thái rỗng và kết quả tìm không ra ở Đơn hàng.
- Danh sách đầy dữ liệu, số tiền lớn, tên dài (dữ liệu thử mỏng, chỉ 3 đơn).
- Khối «Đơn đi» của Trang chủ khi có đơn; ba nhãn Hôm nay/Ngày mai/Ngày kia khi bấm.
- iPhone thật, tốc độ, nhảy bố cục, kiểm đúng tên theo bảng tham chiếu (T17).
- S4: không có thanh bước ở bốn màn này.
- SALES:/order khi đơn nháp hoặc đã huỷ chưa được chụp.

## Bằng chứng
- Thư mục chấm: ~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/A-tinh (tom-tat.md và anh/).
- Thư mục so sánh (mở sau khi chấm xong): ~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/A-chua-chon.
- Mã lần lưu: f01e30de6.
- Không chạy lệnh đo nên không có mã thoát và không có tiến trình thử để kiểm bằng ps. Tôi chỉ đọc tệp và ảnh. Không đọc tiem-tinh.js; ảnh Tĩnh đã đủ để chấm màu và phông chữ thực tế.
