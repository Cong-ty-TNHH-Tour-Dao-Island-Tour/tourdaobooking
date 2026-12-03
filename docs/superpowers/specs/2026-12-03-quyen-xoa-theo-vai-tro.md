# Đặc tả ngắn — cấp «Quyền xoá» theo vai trò (đề xuất ADR-0240, CHỜ chủ duyệt)

Nền đọc: main `d3d807c9a` (bản 3.64). Chưa sửa mã nào.

## 1. Việc gì, cho ai, vì sao
Lời chủ 3/12: «tôi muốn cấp quyền xóa tài khoản này cho vai trò cụ thể (ví dụ quản lý bán hàng, quản trị, kế toán) theo đúng cách Oracle như toàn dự án». Hôm nay Toàn quyền phải mở từng tài khoản để cộng «Quyền xoá» (ADR-0238 Đ2). Đề xuất: Toàn quyền bật «Quyền xoá» cho cả vai trò; ai giữ vai trò thì có quyền, rời vai trò thì mất. Đây là cách Oracle (quyền gắn vào trách nhiệm, người nhận quyền qua trách nhiệm) và khớp ADR-0018 điều 3 (vai sinh quyền, cộng tay và bớt tay cho ngoại lệ).

Người soạn hiểu «quyền xóa tài khoản này» là «Quyền xoá» nói chung. Xoá **tài khoản nhân viên** là Phần 2 của ADR-0238, chưa có mã; khi có thì dùng chung quyền này.

## 2. Xong khi
- Toàn quyền mở Thiết lập → Hệ thống → Thùng rác, khối «Người giữ Quyền xoá», thấy ba công tắc: Quản trị, Kế toán, Quản lý bán hàng. Cả ba **tắt** lúc phát hành: không tài khoản nào đổi quyền.
- Bật «Quản lý bán hàng»: hộp xác nhận nêu số người sẽ được quyền và số người sẽ bị đăng xuất vì đang dùng mã email. Đồng ý ⇒ mọi Quản lý bán hàng thấy nút «Xoá» ở đơn trong phạm vi của mình; đơn có tiền vẫn bị từ chối.
- Gán vai Quản lý bán hàng cho người mới ⇒ có luôn quyền. Đổi sang vai không bật ⇒ mất quyền ngay, không bị chặn.
- Tắt công tắc ⇒ người có quyền nhờ vai mất quyền; người được cộng tay riêng thì giữ.
- Một người cụ thể không nên có: ở màn Sửa tài khoản, «Bớt đi → Quyền xoá» ⇒ không có dù vai đang bật.
- Tài khoản nhiều vai trò: có quyền nếu ít nhất một vai đang bật (cộng gộp, Hiến chương 5.28).
- Quản trị, Nhân sự gọi thẳng lệnh đổi công tắc ⇒ 403. Mỗi lần đổi có nhật ký: ai, vai nào, bật hay tắt.

## 3. Không làm lần này
Không mở màn sửa mọi quyền của mọi vai. Không đổi ai xoá được gì (ADR-0238 Đ3, Đ4). Không mở cho vai khác ngoài ba vai.

## 4. Loại việc
Việc lớn (dữ liệu, quyền): ADR-0240 do chủ duyệt, migration chỉ thêm một bảng có hiệu lực theo ngày, người kiểm độc lập. Thay phần «cấp riêng từng người» của ADR-0238 Đ2; giữ phần còn lại. **Ngoại lệ có tên của ADR-0018:** ADR đó đã bỏ phương án «Toàn quyền sửa bảng vai → quyền ngay trong app» vì một lần chỉnh đổi quyền nhiều người. Đề xuất chỉ mở cho đúng một quyền, ba vai, có hộp nêu số người.

Xây trên HC-5.19 (kho ảnh chưa sao lưu, lịch sao lưu tuần chưa tự chạy lần nào): cần chủ cho phép riêng. Kernel 18: người thi công xác định dòng chạm và ghi vào ADR.

Trang ghép (quyết định này ghép với ADR-0238): bảng mới chỉ chứa «vai trò × Quyền xoá»; `stf_permission` vẫn chứa quyền hiệu lực của từng tài khoản; `can()` và cửa Xoá không đổi; chỗ giao diện đổi là khối «Người giữ Quyền xoá» và dòng xem trước quyền ở màn Sửa tài khoản.

## 5. Câu hỏi cho chủ
1. **Công tắc trong Nền tảng hay ghi cứng trong mã?** Khuyến nghị công tắc: bạn tự bật tắt, không phải chờ phát hành. Ghi cứng thì ít mã hơn và đúng nguyên chữ ADR-0018, nhưng mỗi lần đổi là một lần triển khai.
2. **Quản trị gán vai đang bật cho người khác thì người đó có luôn «Quyền xoá»?** Khuyến nghị có, như Oracle. Toàn quyền vẫn là người duy nhất quyết định vai nào có. Nếu không, Quản trị sẽ không gán được vai Quản lý bán hàng khi công tắc bật.

## 6. Điều AI tự quyết (chủ bác được)
- Ba vai trò tính theo quyền gốc Quản trị, Kế toán, Quản lý bán hàng (`GOC_CUA_QUYEN_XOA`). Giám đốc, Điều hành chung giữ quyền Quản trị nên đi theo công tắc Quản trị.
- Bật hoặc tắt thì máy ghi lại quyền của những người liên quan trong cùng một lô, để mọi chỗ đang đọc `stf_permission` (đăng nhập hai lớp, kiểm dữ liệu) không phải sửa. Quyền nhờ vai và quyền cộng tay phân biệt bằng `stf_permission_adjustment`.
- Chỉ dùng ứng dụng xác thực khi giữ quyền (ADR-0238 Đ2) giữ nguyên.
- Chữ công tắc và hộp xác nhận: đưa chủ chọn cùng ảnh, trước khi nhập.

## 7. Chưa kiểm
- Số người đang dùng mã email trên bản chạy thật.
- Tài khoản kiểu cũ (có quyền nhưng chưa gán vai): kế hoạch phải có ca thử.
- Kế hoạch Phần 2, 3 ở `claude/youthful-hertz-bc23c1` có chạm cùng tệp `src/shared/roles.ts` hay không; người thi công so trước.
