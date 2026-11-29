# Sửa giao diện sau ba lượt rà soát 29/11/2026: danh sách việc

> Hồ sơ có ngày. Đây là **bảng việc duy nhất** cho các phát hiện của ba lượt rà soát ngày 29/11/2026. Thêm việc vào bảng phải hỏi chủ dự án; phát hiện mới không chặn thì ghi vào mục «Nợ». Báo cáo tiến độ theo «xong x / 17».
> Trạng thái: **đề xuất, chờ chủ duyệt**. Chưa việc nào được làm.

## Nguồn

| Lượt | Phạm vi | Cách kiểm | Kết quả chính |
|---|---|---|---|
| Soát mã đợt D1 | `f37a3dc3a..2cf905d6c` (main, bản 3.52 đang chạy thật), sáu trang Người và tài khoản | người kiểm độc lập đọc mã trước/sau, typecheck, 84 tệp bài kiểm lẻ | không lỗi nghiêm trọng; tám điểm nhỏ |
| Soát mã đợt D2 | `2cf905d6c..dc3e8197b` (nhánh `claude/khung-goc-dot-d2-b7cd70`, bản nháp chưa nhập main), bảy trang Danh mục và vé | như trên, thêm hai đoạn thử ở Chrome ẩn | hai lỗi mất chức năng, một bài kiểm đỏ |
| Đánh giá giao diện | main `2cf905d6c`; Tạo đơn ở 320 / 390 / 768 / 1280; quét tràn ngang 65 trang ở 320 / 390 / 1280; sáu trang D1 | máy thử riêng, Chrome ẩn, có nạp bộ núm giao diện của bản chạy thật | hai lỗi nặng, một lỗi nhỏ |

Ảnh và số đo thô của lượt đánh giá giao diện nằm ngoài kho: `~/tourdao-ra-soat-2026-11-29/` (chỉ có trên máy chủ dự án).

## Điều chưa chắc (đọc trước khi duyệt)

- Chủ báo khung chọn ngày ở Tạo đơn «bị tràn». Trên Chrome, máy đo **không thấy tràn**; nó thấy ô «Ngày đón» bị **bóp còn nửa hàng**, chữ ngày bị cắt (việc A1). Ô ngày là ô gốc của trình duyệt, và Safari trên iPhone đòi bề rộng lớn hơn Chrome, nên trên iPhone thật ô này nhiều khả năng lồi ra ngoài. Điều này **chưa kiểm**: chưa ai xem trên iPhone thật. Nếu sau A1 chủ vẫn thấy tràn ở chỗ khác thì cần một ảnh chụp màn hình của chủ.
- Ô ngày ở các màn chỉ hiện sau khi bấm (bộ lọc Đơn hàng, Kho vé, Ngừng bán theo ngày, Giá mùa vụ, Phí đưa đón) chưa được đo (việc A4).
- Cả ba lượt không chạy toàn bộ `npm test`, e2e hay kịch bản Chrome.

## Bảng việc

Thứ tự làm: phần A trước (nhân viên đang gặp trên bản chạy thật), phần B do phiên đang giữ nhánh D2 làm trước khi chủ duyệt ảnh D2, phần C chờ chủ trả lời rồi mới làm.

### Phần A: bản đang chạy thật (bản sửa riêng mới, cắt từ main)

| # | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| A1 | Tạo đơn / Sửa đơn: ô «Ngày đón» chiếm cả hàng khi ô giờ không hiện | Ở 320 và 390, ô rộng ít nhất bằng bề rộng tự nhiên của nó (171 px trên Chrome), chữ ngày hiện đủ; đo cả ở Tạo đơn của Đối tác và Sửa đưa đón ở Chi tiết đơn; chủ xem trên iPhone thật | chưa làm |
| A2 | Quản lý tài khoản: bảng «PIN mới» đọc đủ trên điện thoại | Ở 320 và 390, PIN nằm trọn trong màn, trang không cuộn ngang; thử cả ba đường: Đặt lại PIN, Tài khoản mới, tạo nhiều tài khoản một lần | chưa làm |
| A3 | Máy đang đăng nhập: bảng «Số máy được đăng nhập cùng lúc» vừa màn hẹp | Ở 320 trang không cuộn ngang (đang lệch 4 px); ở 390 chữ «Một máy», «Nhiều máy» không xuống hai dòng | chưa làm |
| A4 | Đo ô ngày ở các màn chỉ hiện sau khi bấm, và cho máy canh | Năm màn nêu ở mục «Điều chưa chắc» đã đo ở 390 và 1280; bộ đo giao diện có phép kiểm «ô ngày hẹp hơn bề rộng tự nhiên», đã thấy nó đỏ một lần với lỗi A1 trước khi sửa (P16); màn nào tràn thì thêm dòng vào bảng này sau khi hỏi chủ | chưa làm |
| A5 | Bàn phím: sau khi tắt hai lớp, tiêu điểm trở về dòng vừa sửa; bảng Danh bạ khổ rộng mở được hồ sơ bằng bàn phím | Bấm thử bằng bàn phím ở kịch bản Chrome: tiêu điểm không rơi về đầu trang; phím Enter trên dòng Danh bạ mở hồ sơ | chưa làm |
| A6 | Dọn kiểu trình bày thừa của D1 và một chỗ dựng thừa ở Máy đang đăng nhập | Các bộ chọn nêu ở phụ lục không còn trong `public/app.css`; các trần trong `src/khung-goc.test.ts` hạ theo | chưa làm |
| A7 | Chạy lại kịch bản bấm thử của Quản lý tài khoản ở lần lưu cuối | `vai-smoke`, `quyen-thieu-quan-tri-smoke`, `hai-lop`, `passkey-smoke` chạy sau A1–A6, kết quả ghi vào hồ sơ; bước đỏ có sẵn thì ghi đúng lý do cũ | chưa làm |
| A8 | Khép phần A | `npm test` và `npm run typecheck` xanh, chạy một lần ở cuối; trợ lý đánh giá giao diện chấm lại A1–A3 bằng ảnh 390 và 1280; có mục nhật ký thay đổi | chưa làm |

### Phần B: đợt D2 (trên nhánh D2, trước khi chủ duyệt ảnh)

| # | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| B1 | Cài đặt vé: bấm «Sửa» mở được bảng nhập | Bấm «Sửa» mở bảng, lưu được số vé tối đa mỗi lô; có bài kiểm cấm truyền thuộc tính chỉ đọc (`form`, `list`) vào hàm dựng phần tử, đã thấy đỏ một lần | chưa làm |
| B2 | Đặc điểm dịch vụ, thẻ «Gắn cho dịch vụ»: gõ vào ô tìm không mất con trỏ | Gõ liền năm chữ, ô vẫn giữ tiêu điểm; kịch bản Chrome có bước này | chưa làm |
| B3 | Gỡ bảy trang D2 khỏi danh sách «trang chưa chuyển», hạ trần | `node --test src/khung-goc.test.ts` xanh | chưa làm |
| B4 | Dịch vụ & giá: sau ba việc mở từ nút «⋯» (Ngừng bán theo ngày, Trả sau theo dịch vụ, Giá mùa vụ), tiêu điểm trở về nút «⋯» | Đóng bảng bằng bàn phím, tiêu điểm nằm ở nút «⋯» của đúng dòng | chưa làm |
| B5 | Trợ năng và dọn dẹp: hai đầu cột rỗng ở Dịch vụ & giá có tên cho trình đọc màn hình; cột đầu bảng Đối chiếu vé là tiêu đề hàng; gỡ kiểu thừa | Máy kiểm trợ năng (axe) không báo ở hai trang; các bộ chọn ở phụ lục không còn | chưa làm |
| B6 | Bấm thử mọi nút «Sửa» / «Lưu» vừa dời sang bảng trượt | Kịch bản Chrome đi qua: ghi đè giá, đưa đón, đổi tên nhóm, thêm nhóm, đặt ngày áp phí, cài đặt vé, tạo vé, huỷ vé; mỗi bước mở được bảng và lưu được trên máy thử | chưa làm |

### Đề xuất thêm sau lượt rà ảnh D2 (chờ chủ đồng ý mới tính vào bảng)

Lượt thứ tư cùng ngày: trợ lý đánh giá giao diện dựng bản thử từ `dc3e8197b`, chụp chín màn ở 390 và 1280 và bấm thử. B1, B2, B4 **đã được xác nhận bằng bấm thật** (Cài đặt vé: lỗi console «Cannot set property form … which has only a getter»; ô tìm mất tiêu điểm 5/5 lần gõ; ba bảng đóng xong tiêu điểm về thân trang). Ô ngày ở Ngừng bán theo ngày, Giá mùa vụ, Phí đưa đón, Luật bán, Đối chiếu vé đã đo, không bị bóp; việc A4 vì thế chỉ còn bộ lọc Đơn hàng và phép kiểm của máy. Ảnh: `~/tourdao-ra-soat-d2-2026-11-29/`.

| # | Việc | Xong khi | Trạng thái |
|---|---|---|---|
| B7 | Giá mùa vụ ở 390: câu báo lỗi nhập nằm dưới vùng nhìn thấy của bảng, bấm xong tưởng không có gì xảy ra | Nhập phần trăm sai rồi bấm lưu ở 390: câu lỗi nằm trong vùng nhìn thấy. Chưa đối chiếu main; D2 không sửa tệp của bảng này nên nhiều khả năng lỗi có sẵn, khi đó làm ở phần A | đề xuất |
| B8 | Luật bán, bảng «Thêm luật bán»: các trường dính sát nhau, gần như không có khoảng cách | Khoảng cách giữa các trường theo thang của khung, như bảng ở Cài đặt vé; ảnh 390 và 1280 | đề xuất |
| B9 | Gom lỗi hình nhỏ của D2: khối gập luật cũ ở Phí đưa đón trông như ô nhập; đoạn mô tả dính nhãn ở «Đặt ngày bắt đầu áp»; mũi tên của «Chưa phân loại» rớt dòng (Quản lý bán hàng); dải trống dưới nút cuối của bảng «⋯»; nút «Xuống» mờ không nói vì sao; ô chọn tệp ở Nhập lô vé bị cắt chữ ở 390 | Trợ lý đánh giá giao diện chấm lại sáu điểm bằng ảnh, không còn điểm nào mức Vừa trở lên | đề xuất |
| B10 | Bấm thử phần còn thiếu vì máy thử không có dữ liệu | Gieo luật bán, lô vé, mức phí rồi bấm: sửa luật bán và hai thẻ lọc còn lại; huỷ vé, huỷ lô; «Sửa» và thêm, sửa mức phí; «Lưu ngày bắt đầu áp»; «Lưu» ở Cài đặt vé sau khi B1 xong. Gộp được vào B6 | đề xuất |

Hình D2 nhìn chung gọn hơn main: Dịch vụ & giá ở 390 cao 5.665 px (main 7.824), Kho vé 1.094 px (main 2.533). Luật «nút chữ thường» chỉ làm nút phụ nhạt đi một nấc ở Tạo đơn, Quản lý tài khoản, Đơn hàng, Lý do điều phối; không nút nào khó nhận ra là nút, yếu nhất là hai nút chữ không viền «Đặt lại PIN» và «Điền thông tin của tôi».

### Phần C: chờ chủ quyết rồi mới làm

| # | Câu hỏi | Vì sao hỏi | Khuyến nghị | Trạng thái |
|---|---|---|---|---|
| C1 | Nút «Đăng xuất máy này» giữ kiểu chữ xanh như hiện nay, hay trở lại màu đỏ? | D1 đổi hình mà không thấy ghi là chủ ý | trở lại kiểu nút nguy hiểm, vì bấm là mất phiên đang dùng | chờ chủ |
| C2 | Khối «PIN mới» có cần viền đậm như trước không? | như trên | giữ như hiện nay; A2 đã làm PIN dễ đọc hơn | chờ chủ |
| C3 | Thẻ Danh bạ ở điện thoại có cần lại ô chữ cái đầu tên không? | như trên | giữ như hiện nay (gọn, khớp khuôn Danh sách) | chờ chủ |

Câu chọn A/B cho nút «⋯» ở Dịch vụ & giá đã nằm trong sổ việc khung gốc (điều chờ chủ của D2), không lặp lại ở đây. Lưu ý thêm cho chủ khi chọn: Quản lý bán hàng trên điện thoại nay cần hai lần chạm cho «Ngừng bán» / «Mở bán lại», trước là một.

## Nợ (không chặn, không làm trong kế hoạch này)

- Kịch bản `xac-minh-smoke` hỏng ngay bước dựng máy thử (tài khoản Đối tác thử thiếu vai), có từ trước D1; thẻ lọc của Hàng chờ xác minh vì thế chưa được bấm thử sau D1.
- Máy đo một màn báo sáu trang D1 có nhiều hình nút hơn trần ở 1280 (Quản lý tài khoản 10, trần 3). Chưa ai chấm đây là lỗi thật hay trần chưa hợp với trang quản trị.
- Tài khoản không có quyền xem Quản lý tài khoản nay thấy cả trang từ chối thay vì dải báo lỗi (đổi nhỏ về hành vi của D1).
- Dịch vụ & giá: nút «Lưu ghi đè» và phím Enter ở ô tên nhóm không khoá khi đang gửi, bấm hai lần gửi hai lần (có từ trước D2; máy chủ ghi cùng giá trị).
- Dịch vụ & giá: bấm «Đổi nhóm» trong bảng Ghi đè giá làm mất giá đang gõ dở.
- Nhánh D2 mang theo một lần lưu sửa sổ bàn giao (`f2535799f`), dễ vướng khi nhập nếu phiên khác cũng ghi dòng trạng thái.
- Đặc điểm dịch vụ ở 390: hàng thẻ lọc cuộn ngang, thẻ đang chọn nằm ngoài khung nhìn lúc mới tải (có sẵn ở main).
- Máy đo một màn đếm nút «⋯» là nút nền đặc và báo lớp phủ của bảng trượt là «bị đè»: hai chỗ báo nhầm của máy đo, chưa sửa.
- Quản lý bán hàng ở Dịch vụ & giá, 390: «Ngừng bán» nay ba lần chạm (main hai lần), đổi lại mỗi dịch vụ thấp hơn khoảng 50 px. Ảnh minh hoạ cho câu chọn A/B của chủ nằm ở thư mục ảnh D2 (`p2-b21`, `p2-b22`).

## Ràng buộc

- Không việc nào chạm dữ liệu, quyền hay số tiền; đây là sửa bố cục, trợ năng và bài kiểm. Kernel 18: không chạm dòng nào.
- Phần A và phần B ở hai bản sửa riêng khác nhau; phần B không làm từ phiên lập kế hoạch này vì nhánh D2 đang thuộc phiên khác.
- Người làm không tự nghiệm thu (N8): A8 và B6 do trợ lý đánh giá giao diện và kịch bản Chrome kiểm.

## Phụ lục: chỗ sửa (cho người thi công)

- A1: `public/app.css` luật `.dd-luoi2` (lưới hai cột cố định); `web/khoi-dua-don.ts` chỗ dựng `dd-luoi2` (ô giờ bị bỏ khỏi cây khi `anGio`, ô ngày còn một cột).
- A2: `web/staff.ts` hàm `showSecrets` (bảng `.bang` không có khối cuộn bọc ngoài); `public/app.css` luật `.pin` và `.bang td:last-child`.
- A3: `web/chinh-sach-dang-nhap-ui.ts` bảng hai cột lựa chọn.
- A5: `web/staff.ts` luồng tắt hai lớp (danh sách vẽ lại nên mất nút mở); `web/parties.ts` dòng bảng khổ rộng.
- A6: `#list .row-actions`, `.xm-tab`, `.secret` trong `public/app.css`; `web/sessions.ts` dựng `trangThai` hai lần mỗi dòng.
- B1: `web/ve-cai-dat.ts` hàm `moSua`, nút «Lưu» truyền `form: "vcd-form"` vào `h()`; `web/dom.ts` gán thẳng vào thuộc tính chỉ đọc.
- B2: `web/dac-diem-dich-vu.ts` hàm `veGan`, sự kiện `input` thay cả khối gồm chính ô tìm.
- B3: `src/shared/khung-goc.ts` hằng `TRANG_CHUA_CHUYEN`.
- B4: `web/catalog-kiem-ve.ts` hàm `nutViecDong`; nút của `ngung-ban-ngay.ts`, `catalog-tra-sau-dich-vu.ts`, `gia-mua-vu.ts`.
- B5: `public/catalog.html` đầu bảng; `web/ve-doi-chieu.ts` hàm `bang`; `.lb-dau`, `.lb-viec`, `.lb-dong`, `.lb-pv`, `.dd-dinh-nghia`, `.dd-gia-tri` trong `public/app.css`.
