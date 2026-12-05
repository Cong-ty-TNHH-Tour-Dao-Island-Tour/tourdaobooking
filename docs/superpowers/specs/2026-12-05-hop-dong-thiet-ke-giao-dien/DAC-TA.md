# Đặc tả ngắn — làm mới giao diện và hợp đồng thiết kế (05/12/2026)

> Theo mẫu `MAU-DAC-TA-NGAN.md`. Đề bài: `DE-BAI.md` cùng thư mục. Trạng thái: **chủ đã duyệt 05/12/2026** (nguyên văn: «chốt kế hoạch, nếu được thì làm các phiên song song với các tác tử Agent độc lập»).

## 1. Việc gì, cho ai, vì sao
Chủ thấy Nền tảng chưa giống một sản phẩm SaaS chuyên nghiệp, dù năm lượt sửa trước (2/10 tới 2/12) đã làm khung ngoài ngay ngắn. Lý do: các lượt đó giữ nguyên màu, phông, dáng thành phần; còn phần ruột mỗi màn bày một kiểu (mở hồ sơ có 5 cách, tạo/sửa 4 cách, tường nút lọc, mỗi dòng nhiều nút). Việc này làm mới diện mạo trên vài màn thật trước, rồi rút ra khuôn mẫu và «bản khai» để gần 100 màn tự khớp nhau mà không cần soát từng màn bằng mắt.

## 2. Quyết định của chủ (05/12, lời chủ: «1 - theo khuyến nghị, 3 - theo đề nghị»)
- **Phạm vi đổi:** được vẽ lại màu (vai từng màu), phông, độ thưa dày, dáng nút, ô, thẻ; **giữ cách sắp menu**. Trang chủ, Đăng nhập, dải nhắc vàng, nút «Tạo đơn» trên thanh trên **được vẽ lại**. Các quyết định cũ bị thay (ADR-0234 phần số đo, phần hình đã duyệt của ADR-0222, quyết định 2/10 về bốn màu) sẽ ghi bằng một ADR mới nêu rõ «thay câu nào».
- **Cách duyệt:** duyệt bằng ảnh một màn mẫu cho mỗi nhóm màn cùng khuôn; màn còn lại trong nhóm xem bảng liệt kê chỗ khác đi. Màn có tiền (Chi tiết đơn, Hoa hồng, Công nợ) vẫn duyệt ảnh từng màn. Mọi bước xem trên bản thử trước bản chạy thật.
- **Mẫu tham chiếu chủ gửi (5 ảnh, lưu ngoài kho):** Cài đặt của macOS (thanh bên gọn, nhóm dòng bo tròn có mũi tên, nền xám rất nhạt, nhiều khoảng trắng); trang quản trị Cloudflare (gần như đơn sắc, một màu nhấn chỉ cho nút chính, danh sách dòng mảnh có mũi tên, ô tìm lớn, chữ tiêu đề lớn mà nhẹ); MoMo trên điện thoại (Trang chủ là lưới biểu tượng việc, thanh tab dưới có nút giữa tròn nổi).

## 2b. Quyết định thêm (05/12, sau khi xem trang so sánh hai hướng)
Chủ, nguyên văn: «cả 2, tạo thành kho Theme trong bảng điều khiển của Super Admin». Hiểu là: giữ cả Hướng 1 · Tĩnh và Hướng 2 · Biển làm hai chủ đề dựng sẵn; Toàn quyền chọn chủ đề ở màn Giao diện công ty (ADR-0087). Cách bày nội dung (nút «⋯», dòng có mũi tên, bỏ tường nút lọc) dùng chung cho mọi chủ đề; chủ đề chỉ đổi giá trị token. Cần ADR mới nối ADR-0087 (đề xuất đang soạn).

## 3. Các bước (mỗi bước có điểm dừng)
1. **Tuần đầu — diện mạo trên bốn màn thật:** Trang chủ (Bán hàng), Đơn hàng, Chi tiết đơn, Dịch vụ & giá (đại diện bốn khuôn Tổng quan, Danh sách, Chi tiết, Thiết lập). Claude Design vẽ **hai hướng** theo mẫu của chủ, ở 390 và 1280, dữ liệu giống thật; chủ chọn một. Áp vào token và thành phần chung (đổi diện mạo cả Nền tảng), bốn màn sắp lại nội dung, lên bản thử rồi bản chạy thật. Chủ dùng thử 1–2 ngày trên điện thoại. *Dừng nếu* chủ chưa thấy «chuyên nghiệp» sau hai vòng sửa: không nhân rộng, quay lại hỏi.
2. **Rút khuôn mẫu từ bốn màn đã đạt** (ADR mới nối ADR-0222): mỗi khuôn có vùng nào; một màn một nút chính; mỗi dòng tối đa hai nút, còn lại vào nút «⋯»; lọc quá vài lựa chọn thì thành ô chọn; mở và sửa bản ghi chỉ còn hai cách (trang riêng hoặc bảng trượt theo số trường); đủ trạng thái trống, đang tải, lỗi. Thành máy đếm chỉ được giảm.
3. **Nhân rộng ~15 màn dùng hằng ngày** (Đối tác, Tài xế, Hướng dẫn viên, Bán hàng, Kế toán) theo nhóm khuôn, báo «xong x / n». *Dừng* hỏi lại chủ trước khi đụng các màn Thiết lập ít người mở.
4. **Bản khai màn để kiểm** (sau cùng, ADR riêng vì chạm quyền): mỗi màn khai khuôn, trường theo mức quan trọng, lệnh kèm mã quyền, trạng thái; ban đầu chỉ bài kiểm đọc để đối chiếu với trang thật, lớn lên từ `src/shared/ui-truong.ts` (ADR-0194). Hàm dựng chung chỉ áp cho màn thêm–sửa đơn giản.
5. Cập nhật lại bộ «Design System v2» trên Claude từ mã mới (gương của mã, không phải nguồn).

## 4. Xong khi
- Bước 1: chủ đặt ảnh bốn màn mới cạnh ảnh mẫu (macOS, Cloudflare, MoMo) và nói «đạt»; trên điện thoại Đơn hàng không còn quá hai nút mỗi dòng, Quản lý tài khoản không còn tường nút lọc.
- Bước 2–3: máy đếm báo 0 màn có quá một nút chính; 0 dòng quá hai nút; 15 màn hằng ngày dùng khuôn mới, mỗi nhóm có ảnh chủ duyệt.
- Bước 4: mọi trang có một bản khai; bài kiểm đỏ khi trang hiện nút mà bản khai không có, hoặc ngược lại.

## 5. Không làm lần này
Không đổi cách sắp menu; không viết lại bằng React hay thư viện ngoài; không làm giao diện tối; không để máy chủ sinh giao diện; không vẽ từng màn trong gần 100 màn; không chép CSS của bản vẽ vào mã (chỉ lấy quyết định: giá trị token, dáng thành phần, bố cục khuôn).

## 6. Loại việc
Việc lớn: chạm luật giao diện đã duyệt (ADR mới) và, ở bước 4, chạm quyền. Có người kiểm độc lập ở cuối mỗi bước; trợ lý chấm giao diện chấm trước khi đưa ảnh.

## 7. Điều AI tự quyết (chủ bác được)
- Bốn màn thí điểm như mục 3.1 (mỗi khuôn chính một màn, có màn ai cũng thấy đầu tiên).
- Bộ núm «Giao diện công ty» giữ nguyên; bản vẽ làm theo bộ núm đang chạy; xem lại khi có bản vẽ.
- «Giao diện App» là bản điện thoại của cùng Nền tảng bọc lên kho (ADR-0200 Đ1); chỉ giao diện sáng.
- Ảnh mẫu của chủ và phụ lục thô để ngoài kho vì kho công khai (ảnh có thông tin cá nhân).
