# Xoá nhiều đơn một lần, và đổi tên «Toàn quyền» thành «Quản trị hệ thống»

> Đặc tả ngắn, **chờ chủ duyệt**. Chưa thi công. Ngày 2026-12-05.

## 1. Việc gì, cho ai, vì sao
Người giữ quyền cao nhất đang phải mở từng đơn để xoá. Việc A: chọn nhiều đơn ở trang «Đơn hàng», xoá một lượt, đơn nào bị chặn thì bỏ qua và báo lại. Việc B: đổi tên quyền «Toàn quyền» thành **«Quản trị hệ thống»** cho tế nhị.

Chủ đã chốt 5/12 («Đồng ý cả 3»): chỉ quyền cao nhất được xoá nhiều; đơn đã có tiền thì bỏ qua; nút «Chọn nhiều đơn» và «Xoá đơn đã chọn».

## 2. Xong khi
- Quản trị hệ thống mở «Đơn hàng», bấm «Chọn nhiều đơn», tick 4 đơn (1 sạch, 1 còn giữ vé, 1 đã thu 100.000 đ, 1 còn khách trên chuyến chưa chạy xong), bấm «Xoá đơn đã chọn», xác nhận «Xoá 4 đơn?» ⇒ thấy «Đã xoá 1 đơn. Bỏ qua 3 đơn» kèm mã từng đơn và lý do (đơn giữ vé ghi thêm: huỷ đơn trước).
- Đơn đã thu 100.000 đ vẫn nguyên, tiền không đổi. Mở riêng đơn đó thì xoá lẻ được như hôm nay.
- Quản trị, Bán hàng, người chỉ có «Quyền xoá»: không thấy nút «Chọn nhiều đơn».
- Mỗi đơn đã xoá có một dòng nhật ký riêng và khôi phục được như xoá lẻ.
- Mất mạng giữa chừng ⇒ dừng, báo đã xoá đơn nào, chưa thử đơn nào.
- (B) Mọi màn, câu báo, bảng từ ngữ hiện «Quản trị hệ thống»; không còn chữ «Toàn quyền» người dùng đọc được. Quyền của từng tài khoản không đổi.

## 3. Không làm lần này
Không tự huỷ đơn, không tự bỏ lượt quét, không xoá hẳn khỏi cơ sở dữ liệu, không xoá nhiều hồ sơ hay tài khoản. Không sửa ADR, đặc tả, nhật ký cũ có chữ «Toàn quyền»; mã nội bộ `SUPER_ADMIN` giữ nguyên.

## 4. Loại việc
- [x] **Việc lớn** (quyền, xoá dữ liệu) ⇒ có người kiểm độc lập. Cần ADR: không (không ai được thêm quyền, đơn xoá vẫn khôi phục được).
- A và B làm và phát hành **riêng**, B sau A, vì B chạm rất nhiều tệp.
- Kernel 18: không đổi dòng nào (chưa soát lại tờ khai; soát khi thi công).

## 5. Câu hỏi cho chủ
Không còn. Duyệt cả trang là đủ để làm.

## 6. Điều AI tự quyết (chủ bác được)
- Xoá **lần lượt từng đơn** qua đúng lệnh xoá lẻ hiện có (`POST /api/orders/:id/xoa`); thêm một cờ «bỏ qua đơn có tiền» để **máy chủ** từ chối đơn có tiền (cùng định nghĩa «có tiền» và câu gác trong lô như hôm nay). Cờ chỉ siết.
- Thêm ô quyền `data.trash.bulk` (chỉ `SUPER_ADMIN`); giao diện hỏi ô này, máy chủ đòi ô này khi có cờ. Giới hạn thật: máy chủ không phân biệt được người tự gọi xoá lẻ nhiều lần; việc đó vốn đã được phép.
- Tối đa **50** đơn một lượt; một ô lý do dùng chung, không bắt buộc.
- Trang «Đơn hàng» sát trần dung lượng: vượt thì dừng, đưa số đo và xin chủ nới.
- (B) «Quản trị» (quyền khác, thấp hơn) giữ nguyên tên. Hai tên gần nhau, dễ nhầm; chủ đã chọn tên này.

## Đối chiếu
Oracle: thao tác hàng loạt vẫn là nhiều lệnh, mỗi bản ghi kiểm luật và để dấu vết riêng, trả danh sách lỗi. MWG: chặn ở nguồn, không dựa vào người bấm cẩn thận. Chọn: dùng lại lệnh xoá lẻ, không viết đường xoá thứ hai; đúng quy mô Tour Đảo.
