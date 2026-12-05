# Xoá nhiều đơn một lần

> Đặc tả ngắn, **chủ duyệt 2026-12-05** («Duyệt, làm đi»); đã thi công trên nhánh `claude/xoa-nhieu-don`.

## 1. Việc gì, cho ai, vì sao
Người giữ quyền cao nhất đang phải mở từng đơn để xoá. Việc này cho chọn nhiều đơn ở trang «Đơn hàng», xoá một lượt, đơn nào bị chặn thì bỏ qua và báo lại.

Chủ đã chốt 5/12 («Đồng ý cả 3»): chỉ quyền cao nhất được xoá nhiều; đơn đã có tiền thì bỏ qua; nút «Chọn nhiều đơn» và «Xoá đơn đã chọn». Chữ quyền cao nhất đổi thành «Quản trị hệ thống» là **việc riêng**, đặc tả riêng.

## 2. Xong khi
- Quyền cao nhất mở «Đơn hàng», bấm «Chọn nhiều đơn», tick 4 đơn (1 sạch, 1 còn giữ vé, 1 đã thu 100.000 đ, 1 còn khách trên chuyến chưa chạy xong), bấm «Xoá đơn đã chọn», xác nhận «Xoá 4 đơn?» ⇒ thấy «Đã xoá 1 đơn. Bỏ qua 3 đơn» kèm mã từng đơn và lý do (đơn giữ vé ghi thêm: huỷ đơn trước).
- Đơn đã thu 100.000 đ vẫn nguyên, tiền không đổi. Mở riêng đơn đó thì xoá lẻ được như hôm nay.
- Quản trị, Bán hàng, người chỉ có «Quyền xoá»: không thấy nút; gọi thẳng máy chủ kiểu xoá nhiều thì bị từ chối.
- Mỗi đơn đã xoá có một dòng nhật ký riêng và khôi phục được như xoá lẻ.
- Mất mạng giữa chừng ⇒ dừng, báo đơn nào đã xoá, đơn nào chưa rõ, đơn nào chưa thử.

## 3. Không làm lần này
Không tự huỷ đơn, không tự bỏ lượt quét, không xoá hẳn khỏi cơ sở dữ liệu, không xoá nhiều hồ sơ hay tài khoản, không đổi tên quyền.

## 4. Loại việc và hai thay đổi chủ duyệt cùng trang này
- [x] **Việc lớn** (quyền, xoá dữ liệu) ⇒ có người kiểm độc lập.
- **Ô quyền mới `data.trash.bulk`**, chỉ `SUPER_ADMIN`. Chỉ siết: không ai được thêm quyền.
- **Lệnh xoá đơn (`POST /api/orders/:id/xoa`) nhận thêm cờ «xoá trong lượt nhiều đơn»**: có cờ thì máy chủ đòi ô quyền trên và từ chối đơn đã có tiền (cùng định nghĩa «có tiền» và câu gác trong lô như hôm nay). Không cờ thì y như cũ.
- Cần ADR: không (chỉ siết, đơn xoá vẫn khôi phục được).
- Kernel 18: chạm dòng 4 (quyền) và 12 (nhật ký); soát khi thi công 2026-12-05: tờ khai vẫn đúng, không sửa (ô mới nằm trong cùng bản đồ quyền, số mã quyền không đổi; mỗi đơn vẫn một dòng `order_trashed`).

## 5. Câu hỏi cho chủ
Không còn. Duyệt cả trang là đủ để làm.

## 6. Điều AI tự quyết (chủ bác được)
- Xoá **lần lượt từng đơn** qua đúng lệnh xoá lẻ, không viết đường xoá thứ hai. Máy chủ không phân biệt được người tự gọi xoá lẻ nhiều lần; việc đó vốn đã được phép.
- Tối đa **50** đơn một lượt; một ô lý do dùng chung, không bắt buộc.
- Trang «Đơn hàng» sát trần dung lượng: vượt thì dừng, đưa số đo và xin chủ nới.

## Đối chiếu
Oracle: thao tác hàng loạt vẫn là nhiều lệnh, mỗi bản ghi kiểm luật và để dấu vết riêng, trả danh sách lỗi. MWG: chặn ở nguồn, không dựa vào người bấm cẩn thận. Chọn: dùng lại lệnh xoá lẻ; đúng quy mô Tour Đảo.
