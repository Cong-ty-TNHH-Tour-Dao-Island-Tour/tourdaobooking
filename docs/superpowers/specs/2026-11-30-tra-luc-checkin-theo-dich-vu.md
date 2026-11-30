# Đặc tả ngắn: «Trả lúc check-in» theo dịch vụ

- Ngày: 2026-11-30. Trạng thái: **đã duyệt** — chủ trả lời câu 1 «a», rồi duyệt cùng ADR-0237 ngày 30/11 («duyệt, nhưng đơn có dòng nhập tay vẫn được trả lúc checkin»).
- Lệnh của chủ (30/11, nguyên văn): «làm theo khuôn (theo cách của Trả sau theo dịch vụ), cấp cho Quản trị, quản lý bán hàng, Toàn quyền bật/tắt dịch vụ mà có thể cho đơn được trả lúc check-in».
- Hiện trạng (bản 3.53, kiểm 30/11): «Trả lúc check-in» (ADR-0230 Đ2) chọn theo từng đơn ở khối «Thanh toán» của form Tạo đơn; văn phòng luôn chọn được, đơn Đối tác lập thì theo công tắc «Khách của đối tác trả cho Công ty». Không có cách giới hạn theo dịch vụ.
- Khuôn chép theo: «Trả sau theo dịch vụ» (ADR-0178 Đ2, ADR-0230 Đ1; bảng `bil_service_credit_rule`, migration 0186; giao diện `web/catalog-tra-sau-dich-vu.ts`).

## 1. Việc gì, cho ai, vì sao
Ở màn **Dịch vụ & giá**, Quản trị, Quản lý bán hàng và Toàn quyền bật hoặc tắt dấu «Trả lúc check-in» cho cả một nhóm dịch vụ hoặc riêng một dịch vụ. Form Tạo đơn chỉ cho chọn «Trả lúc check-in» khi mọi dịch vụ trong đơn đều được phép. Mục đích: chỉ nhận tiền mặt tại nơi đón cho những dịch vụ Công ty chấp nhận rủi ro đó.

## 2. Xong khi (ví dụ nhìn thấy được)
- **Bật cho nhóm:** Quản lý bán hàng mở Dịch vụ & giá, ở dòng nhóm «Tour đảo» bấm «Trả lúc check-in», xác nhận ở hộp hỏi lại ⇒ nhóm và mọi dịch vụ trong nhóm (kể cả dịch vụ thêm sau) hiện huy hiệu «Trả lúc check-in».
- **Tắt riêng một dịch vụ:** trong nhóm đã bật, Quản trị tắt riêng dịch vụ «Lặn biển» ⇒ dấu riêng thắng dấu nhóm; dịch vụ đó hiện «Không trả lúc check-in».
- **Đơn một dịch vụ:** nhân viên tạo đơn «Tour 4 đảo» (đã bật), 2 người lớn × 450.000 đ ⇒ thấy và chọn được «Trả lúc check-in»; lưu, xác nhận thành công; số còn lại phải thu lúc check-in là 900.000 đ, như hôm nay.
- **Đơn nhiều dịch vụ:** đơn gồm «Tour 4 đảo» (bật) và «Lặn biển» (tắt) ⇒ ô «Trả lúc check-in» ẩn; nếu đơn nháp đang chọn nó thì form chuyển về «Thanh toán ngay» và báo bằng câu đã có «Đơn này không còn chọn được «Trả lúc check-in»…». Gửi thẳng lên máy chủ (bỏ qua form) ⇒ máy chủ từ chối, đơn không đổi.
- **Đơn đã xác nhận:** tắt dấu sau khi đơn đã xác nhận ⇒ đơn đó giữ «Trả lúc check-in», không đổi.
- **Quyền:** Quản trị, Quản lý bán hàng, Toàn quyền bật/tắt được. Kế toán chỉ xem huy hiệu. Bán hàng, Thực tập, Đối tác và các vai khác không thấy nút; gọi thẳng API ⇒ 403.
- **Dấu vết:** mỗi lần bật, tắt, gỡ ghi nhật ký: ai, lúc nào, nhóm hay dịch vụ nào, trước và sau.
- Đơn Đối tác lập: vẫn cần công tắc «Khách của đối tác trả cho Công ty» Bật, **và** mọi dịch vụ được phép.

## 3. Không làm lần này
- Không đổi luật thu: «Trả lúc check-in» vẫn chỉ nhận tiền mặt, chỉ đi với Thanh toán ngay.
- Không theo từng đại lý hay từng cấp độ đại lý; không có hạn mức số tiền.
- Không đổi đơn đã xác nhận; không chạy kịch bản sửa dữ liệu cũ trên production.
- Không đổi quyền của «Trả sau theo dịch vụ» (vẫn chỉ Toàn quyền).

## 4. Loại việc
- [x] Việc lớn: quyền (ô quyền mới cho Quản trị, Quản lý bán hàng), tiền (ai được trả sau khi nhận dịch vụ), dữ liệu (migration mới) ⇒ người kiểm độc lập.
- Cần ADR: **có**. Giao quyền đổi luật thu tiền cho vai khác Toàn quyền lệch cách làm của ADR-0090 và ADR-0178 (chỉ Toàn quyền). Chủ đã nghe điều này ngày 30/11 và vẫn chọn ba vai; ADR mới ghi lại quyết định, viết cùng kế hoạch.

## 5. Câu hỏi cho chủ
1. **Dịch vụ chưa đặt dấu thì sao?**
   - (A) **Chưa đặt dấu là không cho** (đúng khuôn «Trả sau theo dịch vụ»: phải bật mới có). Ngay sau khi lên bản mới, chưa đơn nào chọn được «Trả lúc check-in» cho tới khi một trong ba vai bật nhóm. Đơn nháp đang chọn nó sẽ về «Thanh toán ngay» khi lưu lại, có báo.
   - (B) **Chưa đặt dấu là cho**, các vai chỉ tắt chỗ không muốn. Lên bản mới không đổi gì cho đơn đang làm.
   - Khuyến nghị: **(A)**. Lời của bạn là «bật dịch vụ mà có thể cho đơn được trả lúc check-in», và cách này chặt hơn về tiền. Để không gián đoạn, bạn hoặc Quản trị bật các nhóm cần dùng ngay sau khi lên bản (danh sách nhóm sẽ đưa kèm lệnh triển khai).

## 6. Điều AI tự quyết (chủ bác được)
- Chủ trả lời câu 1: **(A)**, chưa đặt dấu là không cho.
- Bảng mới riêng `ord_checkin_service_rule` của `orders` (cùng module với lựa chọn «Trả lúc check-in»; khuôn `bil_service_credit_rule`: chỉ thêm, đóng dòng, mỗi đích một dòng mở, cấm xoá), không nhét vào bảng Trả sau, vì hai luật khác người được sửa.
- ~~Đơn có dòng dịch vụ nhập tay không chọn được «Trả lúc check-in».~~ Chủ bác 30/11: «đơn có dòng nhập tay vẫn được trả lúc checkin» ⇒ dòng nhập tay không chặn; chỉ dịch vụ danh mục phải được bật (ADR-0237 Đ1 mục 3).
- Một đích có ba trạng thái: bật, tắt riêng, hoặc theo nhóm; dấu riêng của dịch vụ thắng dấu nhóm (như khuôn).
- Kế toán được xem (như khuôn: Kế toán xem «Trả sau theo dịch vụ»).
- Xét **mọi** dịch vụ trong đơn (không chỉ dịch vụ «Có vé» như Trả sau), vì tiền mặt thu cho cả đơn.
- Máy chủ kiểm lại lúc lưu nháp và lúc xác nhận; trigger cơ sở dữ liệu chặn ở câu xác nhận như các luật check-in hiện có (Oracle 3).
- Chữ nút, huy hiệu mới đưa vào `docs/BANG-THAM-CHIEU.md` ở trạng thái «chờ chọn» kèm 2–3 phương án.

## Đối chiếu
- **Căn cứ luật:** Hiến pháp P7, N3 (đổi quyền là quyết định của chủ, cần ADR); Hiến chương HC 5.1 (luật sát dữ liệu), HC 5.8 (quyền máy chủ quyết), HC 5.12 (lệnh có dấu vết). Lệch ADR-0090/ADR-0178 về vai được sửa luật tiền: chủ đã quyết, ghi bằng ADR mới.
- **Theo Oracle:** nguyên lý 5 (thứ doanh nghiệp hay đổi là dòng dữ liệu có ngày hiệu lực, không viết cứng); nguyên lý 3 (chặn cả ở máy chủ lẫn cơ sở dữ liệu); nguyên lý 4 (quyền xét ai, thao tác gì).
- **Theo MWG:** T3 (luật trong hệ thống, không dựa vào nhân viên nhớ); T5 (vai rõ ai được bật, tắt).
- **Kernel 18:** dòng 4 (quyền: thêm ô quyền mới), dòng 10 (chính sách có hiệu lực: bảng chỉ thêm mới). Tờ khai sửa cùng lần lưu khi thi công.
- **Chọn:** chép đúng khuôn đã chạy thật của «Trả sau theo dịch vụ», chỉ đổi vai được sửa; không thêm thành phần mới, hợp quy mô 30 nhân viên.
