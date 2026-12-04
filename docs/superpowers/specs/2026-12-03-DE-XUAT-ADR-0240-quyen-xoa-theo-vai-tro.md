# Đề xuất ADR-0240 — «Quyền xoá» cấp theo vai trò; trang «Thùng rác» đổi tên thành «Dữ liệu đã xoá»

> Bản đề xuất. Chủ duyệt rồi mới chép nguyên phần «Quyết định» vào `docs/adr/` và thêm dòng mục lục (Hiến pháp N3). Chi tiết thi công và tiêu chí: `2026-12-03-quyen-xoa-theo-vai-tro.md` cùng thư mục.

- **Trạng thái:** proposed 2026-12-03. AI soạn, không tự duyệt. **Chủ duyệt 2026-12-04**; bản chính thức: `docs/adr/ADR-0240-quyen-xoa-theo-vai-tro-va-ten-du-lieu-da-xoa.md`. Bản đề xuất này đóng băng.
- **Lời chủ 2026-12-03, nguyên văn:** (1) *«không, tôi muốn cấp quyền xóa tài khoản này cho vai trò cụ thể (ví dụ quản lý bán hàng, quản trị, kế toán) theo đúng cách Oracle như toàn dự án»*; (2) *«viết ADR, Spec bài bản cho việc thiếtl ập quyền xóa này, đổi cách gọi "Thùng rác"cho chuẩn mực hơn và đưa nó vào hệ thông một cách bài bản»*. Người soạn hiểu «quyền xóa tài khoản này» là «Quyền xoá» nói chung. Đây là yêu cầu viết, **chưa phải lời duyệt**.
- **Số:** 0240; lớn nhất trên các nhánh máy này lúc soạn là 0239.
- **Loại:** việc lớn (quyền, dữ liệu). **Cửa:** hai chiều. Tắt công tắc là gỡ quyền; bảng mới chỉ thêm dòng.
- **Xây trên lỗ đang hở: HC-5.19** (cơ sở dữ liệu đã diễn tập đạt 3/12; sáu kho tệp chưa sao lưu, lịch tuần chưa có lần tự chạy nào được ghi nhận). Cần lời cho phép riêng.
- **Quan hệ với ADR cũ** (không sửa chữ tệp nào):
  - **ADR-0238 Đ2, ba câu bị thay:**
    1. «Toàn quyền cấp riêng từng người bằng mã quyền «Quyền xoá»» → cấp theo vai trò, từng người là ngoại lệ.
    2. «Chỉ Toàn quyền cấp hoặc gỡ mã này» → chỉ Toàn quyền quyết **vai trò nào có** và **ai là ngoại lệ**; người gán vai trò thì trao hoặc gỡ quyền theo vai.
    3. «Không gỡ mã ngầm cùng lô, vì như thế Quản trị gỡ được mã gián tiếp, trái câu «chỉ Toàn quyền gỡ»» → quyền có nhờ vai trò mất cùng lúc với vai trò; quyền cấp riêng vẫn theo câu cũ.
    Vì vậy Quản trị **cấp và gỡ được gián tiếp** (Đ3 dưới đây). Giữ: mã quyền, phải đi cùng một trong ba quyền gốc, chỉ dùng ứng dụng xác thực. **ADR-0238 Đ3, Đ4** (xoá được gì, đơn có tiền) giữ nguyên.
  - **ADR-0238 «Tên gọi»:** thay tên trang «Thùng rác». Năm tên còn lại giữ nguyên.
  - **ADR-0018 điều 2:** ngoại lệ có tên. Bộ quyền mặc định của vai vẫn cố định trong mã; riêng «Quyền xoá» đọc từ bảng cấu hình. ADR-0018 từng bỏ phương án «Toàn quyền sửa bảng vai → quyền ngay trong app» vì một lần chỉnh đổi quyền hàng chục tài khoản không qua kiểm tra. Lý do mở hẹp: đúng một quyền, ba vai trò, xem trước số người trước khi lưu.
  - **ADR-0018 điều 3:** vẫn một hàm sinh quyền duy nhất; hàm đó đọc thêm bảng chính sách.
  - **ADR-0176, ADR-0169 Đ3** (Quản trị gán vai và quyền): quyền gán không đổi, nhưng **hệ quả rộng hơn**. ADR-0238 Đ2 đặt «Quyền xoá» làm ngoại lệ thứ hai của nhánh Quản trị theo ADR-0176; nay chỉ còn là ngoại lệ ở công tắc và dòng cộng, bớt riêng.

## Quyết định

**Đ1. Quyền gắn vào vai trò.** Toàn quyền bật hoặc tắt «Quyền xoá» cho từng vai trò trong ba vai trò: **Quản trị, Kế toán, Quản lý bán hàng**, tính theo quyền gốc tài khoản đang giữ (`ADMIN`, `ACCOUNTING`, `SALES_MANAGER`). Giám đốc và Điều hành chung giữ quyền Quản trị nên theo công tắc Quản trị. Cả ba **tắt** lúc phát hành: không tài khoản nào đổi quyền.

**Đ2. Một cách tính.** Tài khoản có «Quyền xoá» khi (a) có quyền gốc của một vai trò đang bật **và** không bị «Bớt đi»; hoặc (b) được «Cộng thêm» riêng. Nhiều vai trò thì cộng gộp. «Bớt đi» luôn thắng công tắc. Tài khoản giữ Toàn quyền không nhận mã qua công tắc, vì đã xoá được mọi loại. Quyền hiệu lực vẫn ghi ở `stf_permission`; cửa Xoá vẫn chỉ hỏi `can()`.

**Đ3. Ai quyết.** Chỉ Toàn quyền đổi công tắc và đổi dòng cộng, bớt riêng. Quản trị gán một vai trò đang bật thì người nhận **có luôn** «Quyền xoá»; bỏ vai trò thì mất. Điều này áp cho mọi vai sinh một quyền gốc đang bật (Giám đốc, Điều hành chung, Kế toán, Quản lý bán hàng), kể cả khi Quản trị «Cộng thêm» riêng một quyền gốc, và khi tạo tài khoản mới theo vai. Nhân sự không gán được các vai này nên không trao được. Đây là cách Oracle: quản trị viên quyết trách nhiệm mang quyền gì, người gán trách nhiệm chỉ gán.

**Đ4. Đổi công tắc là một lệnh có xem trước.** Trước khi lưu, màn hình nêu số người sẽ có thêm, số người sẽ mất, số người sẽ bị đăng xuất vì đang dùng mã email. Lưu là một lô: dòng cấu hình mới, quyền của người liên quan, nhật ký. Không sửa và không xoá dòng cấu hình cũ, nên luôn tra được vai trò nào có quyền vào ngày nào.

**Đ5. Tài khoản kiểu cũ** (chưa gán vai trò) không nhận quyền qua công tắc. Màn xem trước nêu số tài khoản này để Toàn quyền gán vai trò trước.

**Đ6. Đặt đúng chỗ.** Việc cấp quyền ở **Thiết lập → Tài khoản & an toàn → Quản lý tài khoản**, khối mới chỉ Toàn quyền thấy. Trang dữ liệu đã xoá chuyển từ nhóm «Hệ thống» sang «Tài khoản & an toàn», cạnh «Nhật ký», và chỉ còn việc xem, khôi phục. Khối «Người giữ Quyền xoá» chuyển sang Quản lý tài khoản.

**Đ7. Tên.** «Thùng rác» → **«Dữ liệu đã xoá»** ở mọi chữ người dùng thấy. Mã máy (`/thung-rac`, `ord_order_trash`, `data.trash`, tên tệp, migration đã áp) giữ nguyên và khai là mã nội bộ của khái niệm đó ở bảng tham chiếu. Tên phải do chủ chọn (Hiến chương 5.27):

| Phương án | Được | Mất |
|---|---|---|
| **«Dữ liệu đã xoá»** (khuyến nghị) | nói đúng thứ nằm trong trang; cùng họ với «Xoá», «Khôi phục», «Đơn đã xoá»; dùng được cho hồ sơ, tài khoản, cấu hình ở Phần 2, 3 | gần chữ «Xoá dữ liệu cá nhân»; chủ từng không chọn tên này ngày 1/12 |
| «Kho dữ liệu đã xoá» | gợi nơi cất giữ, còn lấy lại được | dài hơn; «kho» đang dùng cho vé điện tử |
| «Quản lý dữ liệu đã xoá» | giống «Quản lý tài khoản» | dài nhất trên menu điện thoại |

## Đối chiếu
- **Theo Oracle:** quyền gắn vào trách nhiệm, người nhận qua trách nhiệm, có loại trừ từng người; cấu hình là dữ liệu có ngày hiệu lực; đổi qua một lệnh có kiểm quyền và dấu vết cùng lô (C4, C6, C7, C8).
- **Theo MWG:** phân quyền theo vai, đi từng bước nhỏ, không chép quy mô tập đoàn (T4, T5; C14).
- **Kernel 18:** chạm dòng 4 (quyền) và dòng 12 (nhật ký); trạng thái hai dòng không đổi, cập nhật cột chi tiết khi thi công.
- **Chọn:** bảng cấu hình riêng cho một quyền, theo khuôn chính sách đăng nhập theo quyền đang chạy (ADR-0085: xem trước, lưu một lô). Không dựng màn «sửa mọi quyền của mọi vai»: chưa có lỗi thật nào cần tới, và trái ADR-0018.

## Trang ghép
1. **Bảng chứa gì.** Bảng mới `stf_role_grant_policy` chỉ chứa một loại: dòng chính sách «quyền gốc × Quyền xoá × bật/tắt». `stf_permission` vẫn là quyền hiệu lực từng tài khoản. `stf_permission_adjustment` vẫn là cộng, bớt riêng.
2. **Dòng bản đồ quyền.** Không thêm ô: dùng ô có sẵn `admin.manage.superadmin` (chỉ Toàn quyền). `data.trash`, `data.restore` và mọi ô khác không đổi giá trị.
3. **Cổng nào canh cửa nào.** Route đọc, xem trước, lưu công tắc: cổng `admin` và ô `admin.manage.superadmin` trong thân. Route gán vai giữ cổng cũ; luật «chỉ Toàn quyền đổi Quyền xoá» thu về dòng cộng, bớt riêng. **Chỗ giao diện đổi nghĩa:** dòng xem trước quyền ở màn Sửa tài khoản tính cả công tắc. Muốn vậy, người sửa được tài khoản phải **đọc** được ba công tắc (`GET /api/staff` trả kèm); đổi thì vẫn chỉ Toàn quyền. Nút «Xoá» hiện theo quyền hiệu lực như hôm nay.

## Điều chủ cần biết
- Bật cho Quản lý bán hàng: người đang dùng mã email bị đăng xuất khỏi mọi máy, sau đó chỉ dùng ứng dụng xác thực.
- **Quản trị trao và gỡ được «Quyền xoá» gián tiếp** bằng cách gán, bỏ vai trò đang bật (Đ3). Ngày 1/12 bạn duyệt luật chặn đúng việc này. Nếu không muốn, phương án thay là: khi công tắc bật, chỉ Toàn quyền gán được các vai đó; đổi lại, Quản trị không tự thêm được Quản lý bán hàng.
- Khi công tắc đang bật, bỏ «Cộng thêm» không làm mất quyền; muốn một người không có thì dùng «Bớt đi».
- «Xem như vai trò khác» không hiện nút «Xoá» dù công tắc bật; chỉ là hiển thị thiếu, không hở quyền.
- Ba vai trò xoá được gì không rộng thêm: trong phạm vi của mình, đơn có tiền chỉ Toàn quyền.
- Chữ trên menu dài hơn có thể làm gói trang Đơn hàng vượt trần; vượt thì trình chủ số đo, AI không tự nâng.

## Phương án đã bỏ
- **Ghi cứng vào bảng vai trong mã:** ít mã nhất, đúng nguyên chữ ADR-0018, nhưng mỗi lần đổi là một lần triển khai, và tài khoản đang có vai không tự đổi quyền.
- **Tính quyền lúc đọc, không ghi `stf_permission`:** phải sửa mọi nơi đọc bảng này (đăng nhập hai lớp, kiểm dữ liệu, danh sách tài khoản), dễ sót.
- **Giữ cấp từng người:** trái lời chủ.

## Câu duyệt
«Duyệt ADR-0240, tên «Dữ liệu đã xoá»; cho phép xây trên HC-5.19, có ghi lý do.»
