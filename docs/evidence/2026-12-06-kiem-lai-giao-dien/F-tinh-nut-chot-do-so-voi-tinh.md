> Báo cáo nguyên văn của trợ lý `nguoi-danh-gia-giao-dien` (chỉ đọc), lượt kiểm lại ngày 06/12/2026: bảy màn ở trạng thái «Tĩnh, riêng núm nút chốt chỉnh về đỏ» so với Tĩnh thuần. Đường dẫn thư mục nhà và thư mục tạm đã rút gọn. Đề bài và cách chụp: `README.md` cùng thư mục.

**Chỉnh nút chốt về đỏ trên nền Tĩnh có gây thêm điểm nặng nào so với Tĩnh thuần không? KHÔNG.** Tôi không thấy điểm xấu đi mức Nặng nào, nhưng thấy ba điểm Nhỏ và hai chỗ tốt lên. Màn chấm: A (SALES:/, /orders, /order; PARTNER:/order; SUPER_ADMIN:/giao-dien) và B (KHACH:/login, SALES:/order-form), cả hai khổ 390 và 1280. Chữ trắng trên nền đỏ đọc rõ ở mọi nút. Máy đo T8 (trợ năng, gồm tương phản AA) đạt ở mọi màn của cả hai thư mục, tôi dò theo cách tìm dòng T8 không ghi «đạt» thì không thấy dòng nào.

**2. So dòng máy đo (`tom-tat.md`)**
- B-tinh và B-tinh-chot-do giống hệt ở mọi dòng đo. Chỉ khác đường dẫn, giờ chạy, mã lần lưu và tên tệp tiêm.
- A-tinh và A-tinh-chot-do khác đúng hai dòng, cùng là T6 (ít kiểu dáng, đã «không đạt» ở cả hai thư mục):
  - PARTNER:/order @1280: 4 hình nút lên 5.
  - SUPER_ADMIN:/giao-dien @1280: 10 hình nút lên 11.
- Các màn A còn lại giữ nguyên số T6: SALES:/ 4, /orders 5, /order 7, ADMIN:/catalog 9, SALES_MANAGER:/catalog 7.
- Lý do suy ra: nút chốt đỏ thành thêm một «hình» so với nút xanh. Chưa phân tích thêm; dòng máy đo tôi giữ nguyên.
- Mã lần lưu khác nhau (f01e30de6 và 425ca0100, cây có phần chưa lưu). Theo đề bài, phần khác chỉ là tài liệu.

**3. Điều xấu đi**

PHÁT HIỆN | T6 | Nhỏ | PARTNER:/order @1280 | PARTNER-order-1280-man-1-y0.jpg | hàng nút dưới tiêu đề đơn và nút «Tạo đơn» ở thanh trên | Máy đo đếm 5 hình nút (Tĩnh thuần là 4): thêm hình «nền đỏ» bên cạnh nền xanh đậm, nền trắng viền, nền trong. (chỉ thấy khi nút chốt đỏ) | Trần là 3 hình nút; đã vượt từ trước, đỏ làm vượt thêm 1. | Chép dòng máy đo; không cần sửa riêng vì đây là cái giá của việc có nút chốt khác màu.

PHÁT HIỆN | T6 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-5-y1920.jpg | khối xem trước, hàng «Lưu / Nút phụ / Nút viền» và nút «Xác nhận đơn» | Máy đo đếm 11 hình nút (Tĩnh thuần là 10); ở khối xem trước, nút «Xác nhận đơn» đỏ đứng ngay dưới nút «Lưu» xanh đậm. (chỉ thấy khi nút chốt đỏ) | Trần là 3 hình nút; đã vượt từ trước, đỏ làm vượt thêm 1. | Chép dòng máy đo; không cần sửa riêng.

PHÁT HIỆN | S2 | Nhỏ | PARTNER:/order @1280 | PARTNER-order-1280-man-1-y0.jpg | thanh trên góc phải «Tạo đơn» và hàng nút «Gửi đơn» | Hai nút đỏ nền đặc cùng màu cùng cỡ cùng một màn: «Tạo đơn» của khung (mở đơn mới) và «Gửi đơn» (chốt đơn đang xem), cách nhau khoảng 400px. Nút «Tạo biên nhận cho khách» xanh đậm đứng đầu hàng, cạnh «Gửi đơn». (chỉ thấy khi nút chốt đỏ) | Đúng kiểu ví dụ S2 «nút đỏ Tạo đơn ở thanh trên cạnh tranh với Gửi đơn». Hai việc khác nghĩa mang cùng một màu chốt. Nút «Tạo đơn» của khung thì đã duyệt nên không tính; chỗ cần chú ý là «Gửi đơn» không còn là chỗ đỏ duy nhất. | Chấp nhận như cái giá của màu chốt chung, hoặc chủ quyết nút khung «Tạo đơn» không đỏ ở màn chi tiết.

PHÁT HIỆN | S6 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-1-y0.jpg | thanh trên: «Tạo đơn» đỏ san hô ngay cạnh chuông có huy hiệu «2» đỏ thẫm; thanh dưới điện thoại: nút tròn «+» đỏ cạnh chấm đỏ thẫm trên tab «Tôi» (xem SALES-orders-390-man-1-y0.jpg) | Hai sắc đỏ khác nghĩa đứng gần nhau: đỏ san hô là «chốt», đỏ thẫm là «có mới». Sắc khác nhau nhưng cùng họ đỏ, tách bằng mắt thường được nhưng dễ liếc nhầm. Ở Tĩnh thuần, nút xanh đậm nên chỉ có một sắc đỏ ở đó. (chỉ thấy khi nút chốt đỏ) | S6 đòi cùng nghĩa cùng hình và màu; ở đây hai nghĩa khác nhau gần như cùng màu. | Chủ xem trên máy thật; nếu vướng thì chỉnh màu huy hiệu hoặc chọn đỏ nút chốt khác sắc hơn.

PHÁT HIỆN | S6 | Nhỏ | SUPER_ADMIN:/giao-dien @1280 | SUPER_ADMIN-giao-dien-1280-man-4-y1440.jpg | cột phải: nút viền đỏ thẫm «Về mặc định toàn bộ» ở đầu cột, khối xem trước có «Xác nhận đơn» đỏ san hô ở cuối | Hai sắc đỏ khác nghĩa (việc đảo ngược/nguy hiểm và nút chốt) cùng nằm trong cột phải của một màn. Chỗ này chỉ Toàn quyền thấy. (chỉ thấy khi nút chốt đỏ) | Màu đỏ vừa là «chốt» vừa là «đưa về mặc định», lẫn nghĩa. | Ghi nhận, mức thấp vì chỉ một màn quản trị.

**4. Riêng PARTNER:/order (đơn nháp, việc chính là gửi đơn), nút chốt đỏ**

- Khổ 390 (PARTNER-order-390-man-1-y0.jpg):
  - «Sửa»: nền trắng, viền xám, chữ xanh, kém nổi nhất. Nằm trên.
  - «Gửi đơn»: nền đỏ san hô đặc, chữ trắng, rộng hết bề ngang, ngay dưới «Sửa».
  - «Tạo biên nhận cho khách»: nền xanh đậm đặc, chữ trắng, rộng hết bề ngang, dính ở đáy màn hình ở mọi ảnh cuộn.
  - Nút nổi nhất ở màn đầu: «Gửi đơn», vì sắc đỏ duy nhất cả màn. Nhưng thanh «Tạo biên nhận» dính đáy luôn có mặt, nên khi cuộn xuống vẫn là nút duy nhất đập vào mắt.
- Khổ 1280 (PARTNER-order-1280-man-1-y0.jpg), hàng nút từ trái sang phải:
  - «Tạo biên nhận cho khách»: xanh đậm.
  - «Sửa»: trắng viền.
  - «Gửi đơn»: đỏ san hô, chữ trắng.
  - Nút nổi nhất: «Gửi đơn», nhưng «Tạo đơn» đỏ ở thanh trên cạnh tranh (xem phát hiện S2 ở trên). «Tạo biên nhận» xanh đậm đứng đầu hàng nên vẫn kéo mắt.
- Ở Tĩnh thuần, «Gửi đơn» và «Tạo biên nhận» cùng xanh đậm cùng cỡ cạnh nhau, nên không phân được nút nào là việc chính. Đỏ thay đổi điểm này, xem mục 5.

**5. Điều tốt lên rõ rệt so với Tĩnh thuần**
- PARTNER:/order cả hai khổ: «Gửi đơn» tách hẳn khỏi «Tạo biên nhận cho khách» bằng màu. Ở Tĩnh thuần hai nút xanh đậm cùng cỡ kề nhau, đúng kiểu S2 «hai nút nền đặc cùng màu cùng cỡ tranh nhau». Đây là điều đáng kể nhất của đỏ.
- Thanh dưới điện thoại: nút tròn «+» ở SALES:/ và SALES:/orders nổi ra khỏi bốn tab còn lại, trong khi ở Tĩnh thuần «+» xanh đậm gần như chìm cạnh tab «Trang chủ»/«Đơn hàng» đang chọn. Đỏ nhìn ra việc «tạo đơn mới» ngay.
- Ở màn Giao diện, ô màu «Nền nút hành động chốt» và nút «Xác nhận đơn» xem trước khớp nhau; khối xem trước cho thấy nút chốt khác hẳn «Lưu», «Nút phụ», «Nút viền» (Tĩnh thuần: «Xác nhận đơn» cùng xanh đậm với «Lưu»).

Những gì không đổi giữa hai bản (ảnh giống nhau, bỏ qua):
- SALES:/order không có nút chốt: «Xem ảnh gửi khách» vẫn xanh đậm ở cả hai.
- KHACH:/login: nút «Đăng nhập» đang mờ ở cả hai bản.
- SALES:/order-form: «Lưu đơn (chưa xác nhận)» vẫn xanh đậm ở cả hai bản. Đây là nút chính duy nhất của màn, nên đỏ không làm nó nổi hơn.
- Chỉ ô «Tạo đơn» ở Trang chủ trên khổ 1280 không có mà chỉ có nút thanh trên; ảnh Trang chủ không có ô «Tạo đơn» biểu tượng đỏ nên không có chỗ nửa đỏ nửa xanh như đề bài lo.

**6. Không kiểm được**
- Trạng thái rê chuột (ảnh tĩnh): theo đề bài, khi rê chuột ở máy tính nút đỏ chuyển sang xanh đậm của Tĩnh. Đây là chỗ đổi màu đột ngột đỏ sang xanh; không chấm.
- Trạng thái bị khoá hoặc đang gửi của nút đỏ, và trạng thái sau khi bấm «Gửi đơn», «Xác nhận đơn».
- Thanh «Tạo biên nhận cho khách» dính đáy ở các ảnh PARTNER:/order 390 man-2 và man-3 tôi không xem riêng, chỉ xem man-1 và man-4.
- Ảnh Màn Giao diện khổ điện thoại (390): chỉ xem ảnh man-1 và man-7, không thấy khối xem trước với hai nút «Lưu» và «Xác nhận đơn».
- Các ảnh khác của SALES:/order-form (390 và 1280), ngoài những ảnh đã xem, không soi từng cái.
- Cảm nhận màu trên iPhone thật, nắng ngoài trời; không chấm gu màu.
- Ô chọn chủ đề ở màn Giao diện hiện «Chưa chọn chủ đề (giao diện hiện tại)» ở cả hai bản vì ảnh dùng tệp tiêm CSS, không phải cấu hình thật; không chấm.

**Bằng chứng**
- Thư mục: `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/` (A-tinh, A-tinh-chot-do, B-tinh, B-tinh-chot-do).
- Mã lần lưu: f01e30de6 (Tĩnh thuần), 425ca0100 cây có phần chưa lưu (Tĩnh nút chốt đỏ).
- Lệnh đã chạy: chỉ `ls`, `diff`, `grep`, `awk`; không chạy máy đo, không chạy `ps`, không để lại tiến trình.
