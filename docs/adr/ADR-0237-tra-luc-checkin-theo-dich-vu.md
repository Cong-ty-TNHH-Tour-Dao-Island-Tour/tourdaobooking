# ADR-0237 — «Trả lúc check-in» theo nhóm dịch vụ và dịch vụ; Quản trị, Quản lý bán hàng, Toàn quyền bật/tắt

- **Trạng thái:** **accepted** — chủ dự án duyệt 30/11/2026 trong phiên thi công, nguyên văn «duyệt, nhưng đơn có dòng nhập tay vẫn được trả lúc checkin», trả lời ba điều trình duyệt (nới trần gói trang Đơn hàng 109 byte; xây trên HC-5.19; dòng nhập tay). Điều ba bị chủ đổi: Đ1 mục 3 đã viết lại theo lời chủ (dòng nhập tay không chặn). AI ghi lại dòng này.
- **Ngày:** 2026-11-30. **Số:** 0237 (quét mọi nhánh 30/11: lớn nhất 0236).
- **Lệnh của chủ (30/11, nguyên văn):** «làm theo khuôn (theo cách của Trả sau theo dịch vụ), cấp cho Quản trị, quản lý bán hàng, Toàn quyền bật/tắt dịch vụ mà có thể cho đơn được trả lúc check-in»; câu hỏi mặc định của đặc tả: «a» (chưa đặt dấu là không cho).
- **Đặc tả:** `docs/superpowers/specs/2026-11-30-tra-luc-checkin-theo-dich-vu.md`.
- **Loại:** việc lớn — dữ liệu (migration 0194), quyền (hai ô quyền mới), tiền (ai được nhận dịch vụ trước rồi trả tiền mặt). Người kiểm độc lập chỉ đọc sau thi công.
- **Cửa:** hai chiều. Bảng chỉ thêm; bỏ tính năng = không đọc bảng nữa, đơn đã xác nhận không bị đụng.
- **Xây trên lỗ đang hở:** HC-5.19 (chưa diễn tập khôi phục; có migration mới). Chủ cho phép 30/11 («duyệt», điều 2) — khoá `xay_tren_cho_phep_adr_0237` ở `docs/quyen-hoan.json`. Lý do: một bảng cài đặt chỉ thêm, không đổi dòng dữ liệu cũ, không chạm sổ tiền.
- **Quan hệ với ADR cũ:**
  - **Siết ADR-0230 Đ2** (đã duyệt): «Trả lúc check-in» nay còn cần mọi dịch vụ danh mục của đơn được bật (dòng nhập tay không xét). Mọi luật khác của Đ2 giữ nguyên (chỉ Thanh toán ngay, chỉ tiền mặt, công tắc «Khách của đối tác trả cho Công ty» cho đơn Đối tác lập).
  - **Lệch có chủ ý với ADR-0090, ADR-0178 Đ2 và lời chủ 26/11 ở ADR-0236 Đ2** («cái gì chỉ thuộc về Toàn quyền thì để toàn quyền»): luật thu tiền theo dịch vụ ở đây do Quản trị và Quản lý bán hàng đổi được. AI đã nói điều này với chủ 30/11 trước lệnh trên; chủ vẫn chọn ba vai. Không đổi quyền của «Trả sau theo dịch vụ».

## Đ1 — Dấu theo nhóm và theo dịch vụ, mặc định không cho
1. Bảng `ord_checkin_service_rule` của `orders` (cùng module với lựa chọn `ord_checkin_payment`): một dòng = một đích (`GROUP` hoặc `SERVICE` + mã) với `allowed` 1 (cho) hoặc 0 (không cho); hiệu lực `valid_from` / `valid_to`, mỗi đích tối đa một dòng mở; cấm xoá; chỉ được đóng dòng một lần. Khuôn `bil_service_credit_rule` (migration 0186).
2. Một dịch vụ được «Trả lúc check-in» khi: dấu riêng của dịch vụ là cho; không có dấu riêng thì dấu của nhóm hiện tại (`v_ctl_service_group`) là cho; không có dấu nào ⇒ **không cho** (chủ chọn «a»).
3. Đơn được chọn «Trả lúc check-in» khi **mọi** dòng dịch vụ danh mục được cho. Dòng nhập tay (không mã danh mục, không có chỗ đặt dấu) **không chặn** — chủ 30/11: «đơn có dòng nhập tay vẫn được trả lúc checkin». Đơn chỉ gồm dòng nhập tay vẫn chọn được, như trước ADR này. (Bản trình duyệt đề xuất ngược lại; chủ đổi.)

## Đ2 — Ai đổi được
- Ô `checkin.service_rule.write`: Quản trị, Quản lý bán hàng, Toàn quyền. Ô `checkin.service_rule.view`: thêm Kế toán. Tài khoản giữ quyền Đối tác không vào (khuôn Trả sau).
- Mỗi lần đặt, đổi, gỡ ghi nhật ký (`checkin_service_rule_set`, `checkin_service_rule_removed`): ai, lúc nào, đích nào, trước và sau (vd «cho → không cho», «chưa có dấu → cho», «cho → gỡ dấu»).
- Thêm hai ô quyền làm gói trang Đơn hàng vượt trần 109 byte (`src/goi-trang-nhe.test.ts`) — chủ duyệt nới 30/11 («duyệt», điều 1), như các lần ADR-0229, ADR-0232.
- Bản gọn `…/cho-form` cho mọi người lập đơn (cả Đối tác, Thực tập) thấy loại đích, mã, cho / không — chính sách nội bộ, không tên, không người đặt, không mốc giờ.

## Đ3 — Kiểm ở đâu
- Máy chủ: lập đơn, lưu nháp, mọi cửa xác nhận qua `kiemCongXacNhan` (`/status`, Gửi đơn, Còn vé) và Gửi xác nhận. Không đủ ⇒ 409 `tra_luc_checkin_dich_vu_khong_cho`, đơn không đổi.
- Cơ sở dữ liệu: trigger ở câu đổi trạng thái sang `confirmed` chặn đơn đang mang «Trả lúc check-in» mà có dòng danh mục không được cho (lưới cuối, Oracle 3; dòng `catalog_code` NULL bỏ qua).
- Form Tạo đơn: lựa chọn chỉ hiện khi mọi dịch vụ danh mục đang soạn được cho — cùng hàm thuần máy chủ dùng, đọc dấu qua `GET /api/tra-luc-checkin/dich-vu/cho-form` (không cần đã chọn bên đặt).
- Đơn đã xác nhận: không đụng. Đơn nháp / chờ xác nhận đang mang lựa chọn mà dịch vụ chưa được bật: không xác nhận được tới khi bật dấu, hoặc (nháp) người lập đổi về Thanh toán ngay.

## Đối chiếu
- **Căn cứ luật:** Hiến pháp P7, N3 (đổi quyền do chủ quyết, ghi ADR); Hiến chương HC 5.1 (luật sát dữ liệu: máy chủ + trigger), HC 5.8 (máy chủ quyết quyền), HC 5.12 (lệnh có dấu vết), HC 5.3 (bảng có một module chủ: `orders`).
- **Theo Oracle:** nguyên lý 5 — chính sách doanh nghiệp hay đổi là dòng dữ liệu có ngày hiệu lực; nguyên lý 3 — chặn ở cả máy chủ lẫn cơ sở dữ liệu; nguyên lý 4 — ai, thao tác gì.
- **Theo MWG:** T3 — luật nằm trong hệ thống, nhân viên không phải nhớ dịch vụ nào thu được tiền mặt; T5 — vai rõ ràng.
- **Kernel 18:** dòng 4 (thêm hai ô quyền), dòng 10 (thêm bảng chính sách chỉ thêm). Tờ khai sửa cùng lần lưu.
- **Chọn:** chép khuôn đã chạy thật, đổi vai được sửa theo lệnh chủ; lệch ADR-0090 ghi rõ ở trên. Không thêm thành phần mới, hợp quy mô 30 nhân viên.

## Hệ quả
- **Ngay sau khi lên bản:** chưa dịch vụ nào có dấu ⇒ không đơn mới nào chọn được «Trả lúc check-in»; đơn chưa xác nhận đang mang lựa chọn này sẽ bị chặn ở bước xác nhận. **Cần bật các nhóm dùng tiền mặt ngay sau triển khai, trước khi xác nhận đơn.**
- Dòng nhập tay không bị luật này chặn; đơn có dịch vụ danh mục chưa bật thì không chọn được.

## Điều chủ đã duyệt (30/11, «duyệt, nhưng đơn có dòng nhập tay vẫn được trả lúc checkin»)
1. Nới trần gói trang Đơn hàng 109 byte (hai ô quyền mới).
2. Xây trên lỗ HC-5.19 (migration 0194).
3. Dòng nhập tay: chủ ĐỔI đề xuất — dòng nhập tay không chặn (Đ1 mục 3).
Ba vai Quản trị, Quản lý bán hàng, Toàn quyền đổi được dấu (lệch ADR-0090, lời 26/11) là lệnh của chủ ngay từ đầu (dòng «Lệnh của chủ»).
