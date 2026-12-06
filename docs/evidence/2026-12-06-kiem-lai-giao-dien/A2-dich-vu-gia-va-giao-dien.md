> Báo cáo nguyên văn của trợ lý `nguoi-danh-gia-giao-dien` (chỉ đọc), lượt kiểm lại ngày 06/12/2026: Dịch vụ & giá (Quản trị, Quản lý bán hàng) và Giao diện (Toàn quyền), chủ đề Tĩnh. Đường dẫn thư mục nhà và thư mục tạm đã rút gọn. Đề bài và cách chụp: `README.md` cùng thư mục.

**Kết luận chung:** cả ba màn dùng được, nhưng có ba chỗ nặng. Không chỗ nặng nào do chủ đề Tĩnh gây ra: tôi mở ảnh cùng tên ở thư mục «chưa chọn chủ đề» thì thấy cả hai nơi đều có. Chủ đề Tĩnh chỉ gây một điểm nhỏ ở màn Giao diện (nút Lưu và Xác nhận đơn cùng màu xanh).

Tôi không tự chạy máy đo nên không có mã thoát và không cần kiểm tiến trình thử. Tôi đã xem đủ 27 ảnh của ba màn ở thư mục Tĩnh, rồi mới mở thư mục so sánh.

---
## 1. ADMIN:/catalog (Dịch vụ & giá)
**Sẵn sàng đưa chủ xem?** Có sau khi sửa các mục Nặng. Việc chính (danh sách dịch vụ và giá) nằm dưới 14 dòng nhóm gần như giống hệt nhau.

**Máy đo:** (không chạy lệnh nên không có mã thoát)
| Mã | Kết quả | Số chỗ | Ví dụ |
|---|---|---|---|
| T6 @1280 | không đạt | 9 | 9 hình nút khác nhau (tối đa 3); giống ở thư mục chưa chọn chủ đề (9) |

Các mã còn lại đạt, không có dòng «chưa đo». T6 ở màn này có vẻ ít nghiêm trọng, vì máy đếm cả nút của khung chung.

**Bảng S1–S10**
| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | không đạt | Dòng «0 dịch vụ · Có đưa đón · Vé hãng ngoài» lặp 14 lần, và «Nhóm: Chưa phân loại» lặp ở cả 5 dịch vụ. |
| S2 | không áp dụng | Màn danh sách, nhiều việc ngang hàng. |
| S3 | không kiểm được | Màn chỉ liệt kê giá, không có số tiền nào được nhấn mạnh. |
| S4 | không áp dụng | Không có thanh bước. |
| S5 | đạt | Cùng thứ tự và cùng tên ở hai khổ. Số tiền viết cùng kiểu «1.350.000 ₫». |
| S6 | không đạt | «Hệ thống tự đồng bộ» ở màn này, «Nền tảng tự đồng bộ» ở màn Quản lý bán hàng. |
| S7 | không đạt | Ô lọc chỉ đọc «Tất cả», không nói lọc theo gì. |
| S8 | không đạt | Dấu mũi tên của dòng «Chưa phân loại» lệch mép so với các dòng khác. Giá của dịch vụ bị chìm trong một dòng chữ xám dài. |
| S9 | không đạt | Danh sách dịch vụ và giá bị đẩy xuống dưới danh sách nhóm. |
| S10 | đạt | Có trạng thái «Đang bán» và câu mô tả dễ hiểu. |

**Phát hiện**
PHÁT HIỆN | S9 | Nặng | ADMIN:/catalog @390 | ADMIN-catalog-390-man-4-y1518.jpg | ô «Tìm theo mã hoặc tên dịch vụ» và danh sách dịch vụ, nằm dưới 14 dòng nhóm | Muốn thấy dịch vụ và giá, người dùng phải cuộn qua hơn hai màn toàn dòng nhóm «0 dịch vụ». Dịch vụ chỉ hiện ở màn cuộn thứ tư (có thể do dữ liệu thử: cả 5 dịch vụ đều ở «Chưa phân loại») (có cả khi chưa chọn chủ đề) | Việc chính của Quản trị là xem hay sửa giá và bật tắt bán, mà việc đó bị đẩy khỏi màn đầu | Gập danh sách nhóm lại, hoặc đưa danh sách dịch vụ lên trước
PHÁT HIỆN | S8 | Nhỏ | ADMIN:/catalog @390 | ADMIN-catalog-390-man-4-y1518.jpg | dòng «Tour 4 đảo Nha Trang» | Bốn mức giá nằm lẫn mã, nhóm và dấu «·» trong một dòng chữ xám dài. Ở điện thoại dòng này gãy thành 5 dòng, ngắt giữa «Người lớn 1.350.000 ₫ ·» và «Trẻ em 950.000 ₫». Giá không thẳng cột (có cả khi chưa chọn chủ đề) | Màn tên «Dịch vụ & giá» mà giá khó quét mắt, không có cột số tiền thẳng hàng | Tách giá thành các cột hoặc các dòng riêng thẳng hàng
PHÁT HIỆN | T6 | Nhỏ | ADMIN:/catalog @1280 | ADMIN-catalog-1280-man-1-y0.jpg | toàn trang | Máy đo: 9 hình nút khác nhau, ngưỡng tối đa 3; ở thư mục chưa chọn chủ đề cũng 9, giống (có cả khi chưa chọn chủ đề) | Quá nhiều kiểu nút, kể cả nút của khung chung | Rút bớt kiểu nút ở phần nội dung của màn
PHÁT HIỆN | S1 | Nhỏ | ADMIN:/catalog @390 | ADMIN-catalog-390-man-2-y506.jpg | các dòng nhóm Hòn Tắm, Harbour, Vinwonders, Du thuyền… | Cả 14 nhóm cùng một dòng phụ «0 dịch vụ · Có đưa đón · Vé hãng ngoài», không dòng nào khác dòng nào (có thể do dữ liệu thử) (có cả khi chưa chọn chủ đề) | Một thông tin lặp 14 lần không giúp phân biệt các nhóm | Chỉ hiện dòng phụ khi nó khác mặc định
PHÁT HIỆN | S8 | Nhỏ | ADMIN:/catalog @1280 | ADMIN-catalog-1280-man-3-y960.jpg | dòng «Chưa phân loại» so với các dòng nhóm phía trên | Dấu «>» của dòng này nằm ở x khoảng 1222, các nhóm khác ở khoảng 1166, vì dòng này không có nút «…» (có cả khi chưa chọn chủ đề) | Các dòng cùng cấp không thẳng mép | Chừa chỗ nút «…» trống ở dòng này để dấu «>» thẳng hàng
PHÁT HIỆN | S7 | Nhỏ | ADMIN:/catalog @1280 | ADMIN-catalog-1280-man-3-y960.jpg | ô chọn bên phải ô tìm dịch vụ, chỉ ghi «Tất cả» | Không có nhãn nào nói ô này lọc theo gì: nhóm, trạng thái hay loại (có cả khi chưa chọn chủ đề) | Nhãn hay gợi ý phải nói đúng việc ô làm | Thêm nhãn nhìn thấy cho ô lọc, tên tra bảng tham chiếu
PHÁT HIỆN | S6 | Nhỏ | ADMIN:/catalog @1280 | ADMIN-catalog-1280-man-1-y0.jpg | dòng đầu trang «Hệ thống tự đồng bộ mỗi 15 phút» | Cùng một việc mà màn Quản lý bán hàng viết «Nền tảng tự đồng bộ mỗi 15 phút»; luật dự án gọi hệ thống là «Nền tảng» (có cả khi chưa chọn chủ đề) | Cùng nghĩa phải cùng tên | Dùng một tên cho cả hai màn

**Điểm nhỏ khác:** đoạn giải thích «Nhóm giúp người lập đơn lọc nhanh dịch vụ…» dài ba dòng ở 390, đứng trước danh sách (S9). Ô «Chọn tất cả đang hiện (5)» chưa thấy nút hàng loạt đi kèm (S7, chưa kiểm được sau khi chọn).

**Điều làm tốt:** hai khổ cùng thứ tự và cùng cách viết giá. Huy hiệu «Đang bán» rõ.

---
## 2. SALES_MANAGER:/catalog
**Sẵn sàng đưa chủ xem?** Có sau khi sửa các mục Nặng. Quản lý bán hàng vào màn «Dịch vụ & giá» nhưng không thấy giá nào.

**Máy đo:**
| Mã | Kết quả | Số chỗ | Ví dụ |
|---|---|---|---|
| T5 @390 | không đạt | 1 | 4 nút chính ở màn đầu: BUTTON, BUTTON, BUTTON, BUTTON; giống ở thư mục chưa chọn (@390 và @1280) |
| T5 @1280 | không đạt | 1 | như trên; giống |
| T6 @1280 | không đạt | 7 | 7 hình nút khác nhau (tối đa 3); giống (7) |

T5 có vẻ báo nhầm. Ảnh không thấy nút nền đặc nào trong phần nội dung, chỉ có 5 công tắc «Cần kiểm vé» màu xám xanh, và chữ «BUTTON» là tên thẻ thô.

**Bảng S1–S10**
| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | không đạt | «Cần kiểm vé / Mặc định: không cần kiểm» lặp 5 lần. |
| S2 | không áp dụng | Không có việc phải hoàn thành. |
| S3 | không đạt | Màn không có tiền để chấm. Xem phát hiện S7 về chuyện thiếu giá. |
| S4 | không áp dụng | Không có thanh bước. |
| S5 | đạt | Cùng thứ tự và cùng chữ ở hai khổ. |
| S6 | đạt | Cùng dáng, không lệch. |
| S7 | không đạt | Tên «Dịch vụ & giá» nhưng nội dung chỉ có «Tìm vé» và công tắc kiểm vé. |
| S8 | không đạt | Mũi tên ▴ nhỏ lạc chỗ. Ở 1280, dòng «Không có vé cần kiểm (5 vé)» nằm giữa hàng. |
| S9 | không đạt | Màn đầu không có nội dung nào về giá. |
| S10 | không đạt | «Không có vé cần kiểm (5 vé)» tự mâu thuẫn. |

**Phát hiện**
PHÁT HIỆN | S7 | Nặng | SALES_MANAGER:/catalog @390 | SALES_MANAGER-catalog-390-man-1-y0.jpg | tiêu đề «Dịch vụ & giá» và nội dung bên dưới | Tiêu đề nói «giá», nhưng nội dung là ô «Tìm vé» và các công tắc «Cần kiểm vé». Cả hai màn cuộn đều không có số tiền nào. Quản lý bán hàng vào để xem giá thì không thấy giá (có thể là chủ ý về quyền, tôi không kiểm được; nếu họ phải xem giá ở đây thì thành Chặn việc) (có cả khi chưa chọn chủ đề) | Tên màn hứa một việc mà nội dung không làm được, người dùng không biết đi đâu để xem giá | Hiện giá cho vai này, hoặc đổi tiêu đề và thêm lối đi tới nơi xem giá
PHÁT HIỆN | T5 | Nhỏ | SALES_MANAGER:/catalog @390 | SALES_MANAGER-catalog-390-man-1-y0.jpg | các công tắc «Cần kiểm vé» | Máy đo: 4 nút chính (chữ BUTTON). Ảnh không thấy nút nền đặc nào ngoài khung, nên có vẻ báo nhầm vì đếm công tắc. Thư mục chưa chọn cũng ra 4, giống (có cả khi chưa chọn chủ đề) | Mã máy đo T5 không đạt | Cho máy đo bỏ qua công tắc, hoặc đặt tên cho công tắc
PHÁT HIỆN | T6 | Nhỏ | SALES_MANAGER:/catalog @1280 | SALES_MANAGER-catalog-1280-man-1-y0.jpg | toàn trang | Máy đo: 7 hình nút khác nhau, ngưỡng tối đa 3; thư mục chưa chọn cũng 7, giống (có cả khi chưa chọn chủ đề) | Mã máy đo T6 không đạt | Rút bớt kiểu nút
PHÁT HIỆN | S1 | Nhỏ | SALES_MANAGER:/catalog @390 | SALES_MANAGER-catalog-390-man-2-y268.jpg | năm khối dịch vụ | Mỗi dịch vụ đều lặp hai dòng giống nhau «Cần kiểm vé» và «Mặc định: không cần kiểm», trong khi công tắc đã nói rõ trạng thái (có cả khi chưa chọn chủ đề) | Cùng một thông tin lặp 5 lần | Ghi dòng giải thích một lần ở đầu khối
PHÁT HIỆN | S7 | Nhỏ | SALES_MANAGER:/catalog @1280 | SALES_MANAGER-catalog-1280-man-1-y0.jpg | dòng «Chưa phân loại» với chữ «Không có vé cần kiểm (5 vé)» và mũi tên ▴ nhỏ ở mép phải | Câu «không có vé cần kiểm» đi kèm «(5 vé)» khó hiểu: 5 là số dịch vụ hay số vé? Chữ lửng giữa hàng, còn mũi tên ▴ nhỏ xíu không rõ dùng để làm gì, ở 390 còn rớt xuống dòng dưới tiêu đề (có cả khi chưa chọn chủ đề) | Nhãn và con số phải nói đúng điều đang đếm | Viết lại câu đếm cho rõ nghĩa, tên tra bảng tham chiếu

**Điều làm tốt:** hai khổ xếp cùng thứ tự, chữ rõ, vùng chạm đạt.

---
## 3. SUPER_ADMIN:/giao-dien (Giao diện)
**Sẵn sàng đưa chủ xem?** Có sau khi sửa các mục Nặng. Màn này chỉ Toàn quyền thấy, nên mức rủi ro với nhân viên bình thường thấp.

**Máy đo:**
| Mã | Kết quả | Số chỗ | Ví dụ |
|---|---|---|---|
| T6 @1280 | không đạt | 10 | 10 hình nút khác nhau (tối đa 3); thư mục chưa chọn là 11, khác |

T6 có vẻ báo nhầm một phần, vì máy đếm cả các nút «Lưu», «Nút phụ», «Nút viền» trong khối xem trước.

**Bảng S1–S10**
| Mã | Kết quả | Ghi chú |
|---|---|---|
| S1 | đạt | Các ô màu không lặp. |
| S2 | không đạt | Ở Tĩnh, «Lưu» và «Xác nhận đơn» trong khối xem trước cùng một màu xanh. |
| S3 | không áp dụng | Không có tiền. |
| S4 | không áp dụng | Không có thanh bước. |
| S5 | đạt | Ở 1280, cột phải giữ thứ tự: các nút áp dụng rồi xem trước. Ở 390 cũng thế. |
| S6 | không đạt | «Về mặc định toàn bộ» và «Khôi phục mặc định» khác dáng và khác màu. |
| S7 | không đạt | Khối xem trước không có tiêu đề. Nút «Áp dụng cho mọi người» mờ mà không nói vì sao. |
| S8 | không đạt | Ô chọn phông bị cắt chữ. Ở 1280, nhãn và ô chọn cách nhau khoảng 700 px. |
| S9 | không đạt | Đoạn giải thích dài đứng trước việc chính ở khối «Hiển thị trường theo màn hình». |
| S10 | không đạt | Dùng chữ nội bộ «nút chốt», «màu nhãn biển đậm». |

**Phát hiện**
PHÁT HIỆN | S7 | Nặng | SUPER_ADMIN:/giao-dien @390 | SUPER_ADMIN-giao-dien-390-man-6-y2530.jpg | khối nằm dưới nút «Áp dụng cho mọi người», gồm «Thanh trên / Thông báo», «Tiêu đề mục», thẻ «Chị Nguyễn Thu Hà», các nút «Lưu», «Nút phụ», «Nút viền», «Xác nhận đơn» | Khối này không có tiêu đề nào nói là xem trước. Nó trông như một phần thật của trang với nút thật, có cả tên khách và số điện thoại mẫu (có cả khi chưa chọn chủ đề) | Người dùng có thể tưởng là bấm được hay đang sửa dữ liệu thật; nhãn phải nói đúng điều đang hiện | Thêm tiêu đề «Xem trước» cho khối này, tên tra bảng tham chiếu
PHÁT HIỆN | S7 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-1-y0.jpg | nút «Áp dụng cho mọi người» (mờ) cạnh «Về mặc định toàn bộ» (viền đỏ, đang bật) | Việc chính mờ không giải thích, trong khi nút viền đỏ lại nổi hơn và đang bấm được. Dòng giới thiệu ở trên có nói «bấm Áp dụng…» nhưng không nói phải đổi gì trước thì nút mới bật. Tôi hạ một bậc vì chữ giới thiệu nói một phần (có cả khi chưa chọn chủ đề) | Nút mờ cần một câu ngắn nói vì sao | Ghi một dòng gợi ý dưới nút nói nút bật khi nào
PHÁT HIỆN | S2 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-2-y480.jpg | hai nút «Lưu» và «Xác nhận đơn» trong khối xem trước | Hai nút nền đặc cùng màu xanh đậm, cùng cỡ, đứng cạnh nhau, hết khác biệt «nút chốt» màu đỏ; ở bản chưa chọn chủ đề, «Xác nhận đơn» màu đỏ (chỉ thấy ở Tĩnh) | Hai nút nền đặc cùng màu cạnh nhau, không nút nào nổi hơn; tôi hạ một bậc vì đây là khối xem trước, tôi chưa thấy trang đơn thật | Trong chủ đề Tĩnh cho nút chốt dáng khác nút lưu, hoặc kiểm lại trên trang đơn thật
PHÁT HIỆN | S6 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-5-y1920.jpg | nút «Khôi phục mặc định» (viền xanh) ở đáy khối hiển thị trường, và «Về mặc định toàn bộ» (viền đỏ) ở cột phải | Hai nút cùng loại việc đặt lại, hai nhãn khác nhau và hai màu viền khác nhau. Bảng tham chiếu ghi hai việc này có phạm vi khác nhau, nhưng ảnh không cho thấy phạm vi nào là của nút nào (có cả khi chưa chọn chủ đề) | Cùng nghĩa cùng hình; hai việc đặt lại dễ bị nhầm với nhau | Thêm dòng nói rõ nút đặt lại cái gì, tên giữ theo bảng tham chiếu
PHÁT HIỆN | S8 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-4-y1440.jpg | hai ô chọn «Phông tiêu đề» và «Phông nội dung» | Tên phông bị cắt thành «Be Vietnam Pr» (ở 390 cũng vậy), người dùng không đọc hết tên phông đang chọn (có cả khi chưa chọn chủ đề) | Chữ trong ô bị cắt mất | Nới rộng ô chọn phông
PHÁT HIỆN | S9 | Nhỏ | SUPER_ADMIN:/giao-dien @390 | SUPER_ADMIN-giao-dien-390-man-7-y3036.jpg | đoạn giải thích đầu khối «Hiển thị trường theo màn hình» | Đoạn chữ dày 12 dòng ở điện thoại (7 dòng ở 1280) nằm trước hai ô chọn và bảng Hiện/Ẩn, đẩy việc chính xuống thấp (có cả khi chưa chọn chủ đề) | Khối giải thích dài đứng trước việc chính | Rút gọn đoạn hoặc gập lại, để ô chọn lên trước
PHÁT HIỆN | S10 | Nhỏ | SUPER_ADMIN:/giao-dien @390 | SUPER_ADMIN-giao-dien-390-man-1-y0.jpg | dòng mô tả hai chủ đề: «một màu nhãn biển đậm», «nút chốt màu san hô» | «Nhãn», «nút chốt» là chữ nội bộ, người dùng khó đoán nghĩa (có cả khi chưa chọn chủ đề) | Không dùng chữ nội bộ lạ | Viết lại bằng lời thường, tên nút tra bảng tham chiếu
PHÁT HIỆN | T6 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-2-y480.jpg | toàn trang | Máy đo: 10 hình nút khác nhau (tối đa 3); thư mục chưa chọn là 11, khác (chỉ thấy ở Tĩnh, nhưng chỉ ít hơn, nên Tĩnh không làm tệ đi) | Mã máy đo T6 không đạt | Rút bớt kiểu nút

**Điểm nhỏ khác:** ở 390, thanh nút «Lưu cho màn này / Bỏ thay đổi / Khôi phục mặc định» dính đáy khối hiển thị trường, chiếm khoảng một phần tư màn và che hết hàng chữ khi cuộn, nên mỗi lần chỉ thấy một hai hàng trường (S9, ảnh SUPER_ADMIN-giao-dien-390-man-6-y2530.jpg và man-7-y3036.jpg). Ở 390, các nút áp dụng nằm giữa trang, sau toàn bộ ô màu, nên đổi một màu rồi phải cuộn rất xa để áp dụng (S9).

**Điều làm tốt:** thứ tự cột phải ở 1280 khớp thứ tự ở 390, nên đổi khổ không đổi trình tự. Các ô màu có tên rõ.

---
## Khác ảnh đã duyệt
Không có ảnh đã duyệt để so.

## Chỉ thấy ở Tĩnh
1. SUPER_ADMIN:/giao-dien: «Lưu» và «Xác nhận đơn» trong khối xem trước cùng màu xanh (S2, Nhỏ). Ở bản chưa chọn chủ đề, «Xác nhận đơn» màu đỏ. Điều này có thể lan ra mọi màn có nút lưu cạnh nút xác nhận, nhưng ba màn tôi chấm không có ảnh trang đơn thật nên tôi chưa kiểm được.
2. T6 của màn Giao diện ra 10 ở Tĩnh và 11 ở bản chưa chọn. Đây là khác biệt máy đo, không phải lỗi mới.

Các phát hiện còn lại đều «có cả khi chưa chọn chủ đề».

## Không kiểm được
- Trạng thái sau khi bấm: sửa giá, bật tắt bán, các nút «Áp dụng cho mọi người», «Lưu cho màn này», hộp xác nhận.
- Màn Giao diện khi chủ đề Tĩnh được chọn thật. Trong ảnh, nút «Chưa chọn chủ đề» đang được chọn dù trang hiện màu Tĩnh (do tệp tiêm), và ô màu «nền nút hành động chốt» vẫn đỏ trong khi nút xem trước màu xanh. Nên chưa chắc đây là điều người dùng thấy.
- Phông chữ thật: tôi không xác nhận được phông hiển thị có đúng «Be Vietnam Pro» hay không.
- Dữ liệu thử: cả 5 dịch vụ ở «Chưa phân loại», 14 nhóm đều «0 dịch vụ», nên chưa biết dòng nhóm khi có dịch vụ trông ra sao. Chưa thấy trang chi tiết dịch vụ nơi sửa giá.
- Quản lý bán hàng không thấy giá: chưa xác nhận được đó có phải chủ ý về quyền hay không.
- iPhone thật, tốc độ.

## Bằng chứng
- Thư mục Tĩnh: `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/A-tinh` (mã `f01e30de6`, chụp 13:54 ngày 06/12).
- Thư mục so sánh: `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/A-chua-chon`.
- Tôi đã xem 27 ảnh của ba màn ở thư mục Tĩnh và 14 ảnh cùng tên ở thư mục so sánh.
- Không chạy lệnh đo nên không có mã thoát. Tôi chỉ chạy `ls`, `awk`, `grep` đọc tệp.
