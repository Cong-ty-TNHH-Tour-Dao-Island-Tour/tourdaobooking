# Đề bài — hợp đồng thiết kế giao diện (05/12/2026)

> Hồ sơ có ngày. Chép nguyên văn lời chủ dự án giao cho phiên nghiên cứu ngày 05/12/2026 (bản chính lúc giao: `409db121a`, bản chạy thật 3.66). Chữ giữ nguyên, kể cả lỗi gõ.

## Lời chủ dự án

«nghiên cứu cách thức thiết kế giao diện, thông qua các hợp đồng thiết kế để đồng bộ giữa backend và frontend để phù hợp với dự án. Có các khuôn mẫu để tự suy ra giao diện cần phải có bố cục gì, hiển thị những gì , ngay cả khi người lập trình không thể hoặc chưa thể kiểm 100% giao diện. Mình đang thấy giao diện xấu quá, không giống với 1 app SaaS chuyên nghiệp. Mình tính sau khi thống nhất kế hoạch, sẽ đưa qua Claude Design để thiết lại kể cả giao diện web và giao diện App. Số lượng màn rất lớn, gần 100 màn với nhiều vai và hệ khác nhau. Làm cách nào để hệ thống tự khớp với nhau nhỉ ? Có thể đặt câu hỏi cho mình để rõ thêm ý, trước khi chốt kế hoạch nhé. Dựa vào thực hành tốt nhất về Kỹ nghệ thiết kế ứng dụng,»

## Phiên đã làm gì

Phiên giữ một vai: nghiên cứu và lập hướng. Không sửa mã sản phẩm, không chạm bản chạy thật (chỉ đọc tệp `/giao-dien.css` công khai để biết bộ núm đang áp).

1. Đọc lại quyết định giao diện đã có trong kho và trong bộ nhớ dự án.
2. Bốn trợ lý chỉ đọc lập bản đồ mã: khung gốc và hệ thiết kế; kiểm kê 67 trang theo khuôn, nhóm nghiệp vụ, vai, đối tượng; hợp đồng giữa máy chủ và giao diện; lời chủ và quyết định đã duyệt (phụ lục A1–A4).
3. Bốn trợ lý tra cứu bên ngoài, truy vấn chỉ dùng từ khoá chung: khuôn trang ở các nền tảng doanh nghiệp; giao diện theo hợp đồng; vận hành hệ thiết kế và kiểm tự động; Claude Design hiện nay (phụ lục B1–B4).
4. Phiên điều phối tự xem 15 ảnh chụp giao diện gần nhất còn trên máy (cuối tháng 11, đầu tháng 12), đọc bộ «Design System v2» của chủ trong Claude và tài liệu của hai loại sản phẩm «Design», «Design System».
5. Bốn người phản biện độc lập soi hướng đề xuất từ bốn góc: quy mô và thứ tự; luật dự án và quyết định cũ; khả thi trong mã; con mắt chủ dự án.

Phụ lục thô (bản đồ mã, kiểm kê, tra cứu, ảnh) nằm NGOÀI kho vì kho đang công khai: `~/tourdao-hop-dong-thiet-ke-2026-12-05/` trên máy chủ dự án.

## Giới hạn

- Chưa mở Nền tảng trên trình duyệt trong phiên này; ảnh là ảnh các đợt trước chụp trên máy thử.
- Chưa thử trên iPhone, iPad hay máy Android thật.
- Chưa chạy lệnh đồng bộ bộ thiết kế từ mã sang Claude (lệnh do chủ khởi động).
- Nguồn bên ngoài phần lớn đọc qua công cụ tóm tắt trang; câu chữ chính xác cần mở lại trước khi trích vào quyết định.
