# Sửa giao diện sau các lượt rà soát 29/11/2026: danh sách việc

> Hồ sơ có ngày. Đây là **bảng việc duy nhất** cho các phát hiện của bốn lượt rà soát ngày 29/11/2026. Thêm việc vào bảng phải hỏi chủ dự án. Báo cáo tiến độ theo «xong x / 11».
> Phạm vi: chủ dự án đồng ý 29/11/2026 rút bảng còn 11 việc (nguyên văn: «đồng ý, sửa tệp kế hoạch theo 11 việc và tuyệt nhiên không suy diễn»). Chủ ra lệnh thi công 30/11/2026 sau khi xem trang ảnh trước / sau (https://claude.ai/artifact/7NcR4fK3LLiCiGZzrMAYSW).
> Hai lựa chọn chủ chưa trả lời, AI tự áp khuyến nghị (chỉ bề mặt, đảo ngược được): (1) A1 sửa luôn trường hợp «Giờ khác» — ô ngày và ô giờ xếp hai hàng khi không đủ chỗ; (2) A2 giữ bảng ba cột từ 900 px — **chưa áp**: cách đã thử (cặp lớp thế hệ cũ `.table-wrap` / `.card-list`) bị bài giữ trần của `src/khung-goc.test.ts` chặn; cặp thế hệ mới của khung gốc (`.khoi[data-kieu="bang"]` với `.bang` + `.ds-dong[data-thay-bang]`) **chưa thử**. A2 hiện giữ đúng bản chủ đã xem trong ảnh (xếp dọc ở mọi khổ); muốn giữ bảng ở máy tính thì chủ quyết.
> Quy ước của tệp này: mỗi dòng chỉ ghi điều có bằng chứng, kèm nhãn nguồn. **[đã đo]** = máy đo hoặc bấm thử trên trình duyệt. **[đọc mã]** = đọc mã, chưa chạy. **[chưa kiểm]** = chưa ai kiểm. Không ghi phỏng đoán về nguyên nhân hay về điều người dùng gặp.

## Nguồn

| Lượt | Phạm vi | Cách kiểm |
|---|---|---|
| Soát mã đợt D1 | `f37a3dc3a..2cf905d6c` (main, bản 3.52), sáu trang Người và tài khoản | đọc mã trước/sau; typecheck; 84 tệp bài kiểm lẻ, đều đạt |
| Soát mã đợt D2 | `2cf905d6c..dc3e8197b` (nhánh `claude/khung-goc-dot-d2-b7cd70`, bản nháp chưa nhập main), bảy trang Danh mục và vé | đọc mã trước/sau; bài kiểm lẻ; hai đoạn thử ở Chrome ẩn |
| Đánh giá giao diện main | main `2cf905d6c`; Tạo đơn ở 320 / 390 / 768 / 1280; quét tràn ngang 65 trang ở 320 / 390 / 1280 lúc mới tải; sáu trang D1 | máy thử riêng, Chrome ẩn |
| Đánh giá giao diện D2 | `dc3e8197b`; chín màn ở 390 và 1280; bấm thử các bảng trượt | máy thử riêng, Chrome ẩn |

Ảnh và số đo thô nằm ngoài kho, trên máy chủ dự án: `~/tourdao-ra-soat-2026-11-29/` và `~/tourdao-ra-soat-d2-2026-11-29/`.

Không lượt nào chạy toàn bộ `npm test`, e2e, kịch bản Chrome của kho, hay xem trên iPhone thật.

## Bảng việc

### Phần A: bản đang chạy thật (bản sửa riêng mới, cắt từ main)

| # | Việc | Bằng chứng | Xong khi | Trạng thái |
|---|---|---|---|---|
| A1 | Tạo đơn: ô «Ngày đón» rộng cả hàng khi ô giờ không nằm trong hàng đó | **[đã đo]** Tạo đơn (vai Bán hàng), sau «Đón» → «Đón khác ngày»: ô rộng 92 px ở khổ 320 và 127 px ở khổ 390, trong khi bề rộng tự nhiên của ô là 171 px; chữ ngày bị cắt (ảnh `anh/p1b/`). Trang không cuộn ngang ở cả bốn khổ. **[đọc mã]** lưới `.dd-luoi2` chia hai cột cố định; khi `anGio` bật, ô giờ không được đặt vào lưới. **[chưa kiểm]** Sửa đơn, Tạo đơn của Đối tác, Sửa đưa đón ở Chi tiết đơn, iPhone thật. Chủ báo «khung chọn ngày bị tràn»; máy đo không ghi nhận tràn ở ô ngày nào của Tạo đơn, nên **chưa xác nhận** A1 là đúng chỗ chủ thấy | Ở 320 và 390 ô «Ngày đón» rộng ≥ 171 px; khi ô giờ có mặt, hai ô đứng cạnh nhau nếu mỗi ô có ≥ 200 px (cột tối thiểu `--w-dd-noi` dùng chung với ô Nơi đón / Nơi trả, chọn để không thêm token; ô ngày cần 171 px), không thì mỗi ô một hàng (chủ chưa trả lời, AI áp khuyến nghị 30/11); đo thêm ba chỗ chưa kiểm nêu ở cột bên; chủ xem lại màn Tạo đơn và nói đã hết hay chưa | đo đạt trên Chrome 30/11 (mục «Kết quả đo phần A»); chờ chủ xem |
| A2 | Quản lý tài khoản: bảng «PIN mới» nằm trọn trong màn điện thoại | **[đã đo]** sau «Đặt lại PIN» (Toàn quyền): bảng rộng 436 px, mép phải ở 468 px trong cửa sổ 320 và 390; ô PIN nằm từ 345 đến 468 px (ảnh `anh/p3b/staff-pin*`). Ở 1280 bảng vừa. **[đọc mã]** nút «Sao chép danh sách» có trong cùng khối. **[chưa kiểm]** đường «Tài khoản mới», tạo nhiều tài khoản một lần, và việc người dùng có kéo ngang để xem phần bị khuất được không | Ở 320 và 390, mép phải của ô PIN ≤ bề rộng cửa sổ, trang không cuộn ngang; đo ở hai đường (Đặt lại PIN, Tài khoản mới; **[đọc mã]** ba nơi gọi `showSecrets` đều truyền một người, không có đường tạo nhiều tài khoản một lần); nút «Sao chép danh sách» còn và chép đủ; ở mọi khổ xếp dọc như ảnh chủ đã xem (giữ bảng ở máy tính chưa áp, xem đầu tệp) | đo đạt trên Chrome 30/11 (mục «Kết quả đo phần A») |
| A7 | Chạy lại kịch bản bấm thử của Quản lý tài khoản | **[đọc mã]** hồ sơ D1 ghi kết quả chạy «sau lần lưu 2634d91fe»; lần lưu sau đó `90f8d312f` sửa `web/staff.ts`, `public/staff.html`, `public/audit.html`, `public/app.css`; hồ sơ không có dòng kết quả nào cho lần lưu này | `vai-smoke`, `quyen-thieu-quan-tri-smoke`, `hai-lop`, `passkey-smoke` chạy sau A1 và A2; kết quả từng kịch bản ghi vào hồ sơ | **xong 30/11** — kết quả ở `docs/evidence/2026-11-26-khung-goc-dot-d1/kich-ban/README-kich-ban.md` mục «Kết quả chạy 30/11/2026»; không có bước đỏ mới ngoài bốn bước đỏ có sẵn từ 27/11 |
| A8 | Khép phần A | — | `npm test` và `npm run typecheck` xanh, chạy một lần ở cuối; trợ lý đánh giá giao diện chụp lại A1, A2 ở 390 và 1280; có mục nhật ký thay đổi | **xong 30/11** — `npm test` 10.692 đạt / 0 đỏ, typecheck 0 lỗi ở lần lưu 865ac4c82; người đo độc lập chụp A1, A2, B7 (mục «Kết quả đo phần A»; trợ lý đánh giá giao diện từ chối vì ngoài vai, nên giao trợ lý đo khác); người soát mã độc lập: không lỗi nghiêm trọng, ba lỗi quan trọng đã sửa; mục nhật ký 3.53 |

### Phần B: đợt D2 (trên nhánh D2, do phiên đang giữ nhánh đó làm)

Trạng thái 30/11/2026: phiên D2 báo B1 sửa ở `6bb8b36bc` kèm bài canh `src/h-khong-gan-form.test.ts`; B2, B4, B5, B8 áp từ bản nháp `4e0c037ca` ở `c57ead173` (B5 đặt tên «Thao tác khác» cho khớp nút «⋯»). **[đọc mã]** `c57ead173` nằm trên nhánh `claude/khung-goc-dot-d2-b7cd70` và chứa đủ năm bản sửa (`setAttribute("form"`, gỡ phần kết quả trong `veGan`, `khaiNutThay`, hai `aria-label`, `luoi(null,` ở Thêm luật bán); chưa đo lại trên trình duyệt. B6 phiên D2 đang làm. B7 chuyển sang phần A.

| # | Việc | Bằng chứng | Xong khi | Trạng thái |
|---|---|---|---|---|
| B1 | Cài đặt vé: bấm «Sửa» mở được bảng nhập | **[đã đo]** ở 390 và 1280 (Toàn quyền), bấm «Sửa»: bảng không mở, console ghi `TypeError: Cannot set property form of #<HTMLButtonElement> which has only a getter`. **[đọc mã]** `web/ve-cai-dat.ts` hàm `moSua` truyền `form: "vcd-form"` vào `h()`; `web/dom.ts` gán thẳng vào thuộc tính của phần tử | Bấm «Sửa» mở bảng; lưu được số vé tối đa mỗi lô trên máy thử; console không có lỗi | đã áp ở nhánh D2 `c57ead173` / `6bb8b36bc` **[đọc mã]**, chưa đo lại |
| B2 | Đặc điểm dịch vụ, thẻ «Gắn cho dịch vụ»: gõ vào ô tìm không mất con trỏ | **[đã đo]** ở 390, gõ năm chữ: sau mỗi chữ `document.activeElement` là `BODY` (5/5). **[đọc mã]** `web/dac-diem-dich-vu.ts` hàm `veGan`: sự kiện `input` gọi `replaceChildren` cho cả khối, trong đó có chính ô tìm | Gõ liền năm chữ, sau mỗi chữ `document.activeElement` vẫn là ô tìm | đã áp ở nhánh D2 `c57ead173` / `6bb8b36bc` **[đọc mã]**, chưa đo lại |
| B4 | Dịch vụ & giá: đóng ba bảng mở từ «⋯» thì tiêu điểm về nút «⋯» | **[đã đo]** ở 390 và 1280, sau khi đóng Ngừng bán theo ngày, Trả sau theo dịch vụ, Giá mùa vụ: tiêu điểm là `BODY`; với «Ghi đè giá» tiêu điểm về đúng nút «⋯». Trang không cuộn lên (vị trí cuộn giữ nguyên) | Sau khi đóng mỗi bảng trong ba bảng, `document.activeElement` là nút «⋯» của đúng dòng | đã áp ở nhánh D2 `c57ead173` / `6bb8b36bc` **[đọc mã]**, chưa đo lại |
| B5 | Dịch vụ & giá: hai đầu cột rỗng có tên | **[đã đo]** ở 1280, đầu bảng có hai ô đầu cột không chữ (ảnh `p1-d2/`); **[đọc mã]** `public/catalog.html` có hai `<th>` rỗng, bản main có một. Máy kiểm trợ năng (axe) không báo | Hai ô đầu cột có tên đọc được bằng trình đọc màn hình; tên lấy từ bảng tham chiếu, chưa có thì đưa chủ chọn | đã áp ở nhánh D2 `c57ead173` / `6bb8b36bc` **[đọc mã]**, chưa đo lại |
| B6 | Bấm thử các bảng trượt và nút lưu của bảy trang | **[đã đo]** đã mở được và lưu được trên máy thử: Ghi đè giá, Đưa đón, Đổi tên nhóm, Thêm nhóm, Ngừng bán theo ngày. Đã mở được, chưa bấm lưu: «Đặt ngày bắt đầu áp», «Thêm luật bán», Nhập lô vé. **[chưa kiểm]** vì máy thử không có dữ liệu: sửa luật bán và hai thẻ lọc còn lại; tạo vé, huỷ vé, huỷ lô; «Sửa» và thêm, sửa mức phí; «Lưu ngày bắt đầu áp»; «Lưu» ở Cài đặt vé | Gieo luật bán, lô vé, mức phí; mọi mục «chưa bấm lưu» và «chưa kiểm» ở cột bên được bấm ở 390 và 1280, mỗi mục ghi mở được / lưu được / lỗi console | phiên D2 đang làm |
| B7 | Giá mùa vụ ở 390: câu báo lỗi nhập nằm trong vùng nhìn thấy | **[đã đo]** trên `dc3e8197b`, khổ 390, nhập phần trăm sai rồi bấm lưu: thân bảng cao 1.190 px, hiện 700 px, vị trí cuộn 0; câu lỗi nằm ở y 940–1014, dưới đáy vùng nhìn thấy (773). Bảng «Trả sau theo dịch vụ» không bị. **[đọc mã]** D2 không sửa `web/gia-mua-vu.ts` và `web/bang-truot.ts`. **[chưa kiểm]** cùng bước trên bản main; nguyên nhân chưa xác định | Bước đầu: bấm cùng bước trên main, ghi kết quả; lỗi có trên main thì việc này làm ở phần A. Sau khi sửa: ở 390, câu lỗi nằm trong vùng nhìn thấy ngay sau khi bấm lưu. **[đã đo 30/11]** trên main `2cf905d6c`: câu lỗi 222 px dưới đáy vùng nhìn ⇒ làm ở phần A | đo đạt ở phần A 30/11 (mục «Kết quả đo phần A») |
| B8 | Luật bán, bảng «Thêm luật bán»: các trường có khoảng cách | **[đã đo]** trên ảnh ở 390 và 1280 (`p2-b16/`): nhãn của trường dưới nằm sát ô của trường trên. Khoảng cách chưa đo bằng số; nguyên nhân chưa xác định | Khoảng cách dọc giữa các trường bằng khoảng cách ở bảng của một trang đã theo khuôn, đo bằng số ở 390 và 1280 | đã áp ở nhánh D2 `c57ead173` / `6bb8b36bc` **[đọc mã]**, chưa đo lại |

## Kết quả đo phần A (30/11/2026, người đo độc lập, Chrome, TRƯỚC `4b3bda6ac` / SAU `826128fc3`; ảnh `~/tourdao-do-lai-2026-11-30/cap/`)

- A1 **[đã đo]**: ô «Ngày đón» đứng một mình rộng 200 px ở 320 (trước 92) và 266 px ở 390 (trước 127), không cắt chữ; ở 768 và 1280 rộng cả hàng (612, 459). «Giờ khác»: ở 320 và 390 hai ô xếp hai hàng, mỗi ô 200 / 266 px, không cắt (trước cạnh nhau, ô ngày cắt chữ); ở 768 và 1280 vẫn cạnh nhau như trước. Nút «Đón khác ngày» chưa bấm: một dòng ở 320 và 390 (trước gãy hai dòng). Trang không cuộn ngang ở cả bốn khổ.
- A1 ngoài ý định **[đã đo]**: bảng «Sửa đưa đón» ở Chi tiết đơn, 390: trước ô ngày và ô giờ cạnh nhau, mỗi ô 160 px, không cắt; nay hai hàng, mỗi ô 332 px, bảng cao thêm 89 px. AI giữ như vậy, chờ chủ xem ảnh. Lý do của AI **[tính từ mã, chưa đo]**: giữ hai ô cạnh nhau ở bảng này cần cột tối thiểu ≤ 160 px; không có token sẵn ở mức đó và bài giữ trần cấm thêm token; với cột 160 px, ô ngày ở Tạo đơn (cần 171 px) sẽ bị cắt khi lưới rộng 332–354 px. Hoàn tác: trả `.dd-luoi2` về hai cột cố định.
- A1 ở 320 **[đã đo]**: ô rộng 200 px trong lưới 196 px, vượt mép lưới 4 px nhưng vẫn trong khung chặng, trang không cuộn ngang; ô Nơi đón / Nơi trả ngay dưới đã vượt đúng 4 px như vậy trên main.
- A2 **[đã đo]**: Đặt lại PIN và Tài khoản mới, mép phải mã PIN 254 px ở 320 và 390 (trước 461–476 px, trang cuộn ngang); 1280 xếp dọc, khối cao 311 → 350 px. Nút «Sao chép danh sách» còn, bấm xong đổi chữ.
- B7 **[đã đo]**: ở 390 câu lỗi từ y 995–1069 (ngoài vùng 73–773) vào 699–773; ở 1280 từ 944–994 (ngoài vùng 85–705) vào 655–705; trang phía sau không cuộn theo. Đo trên bảng Giá mùa vụ của nhóm (kịch bản không mở được menu của dòng dịch vụ); cùng hàm báo lỗi.
- Lỗi console: không có ở cả hai bản. **[chưa kiểm]** Safari iPhone; Sửa đơn (đơn nháp) có «Đón khác ngày».

## Câu hỏi còn mở cho chủ (không tính vào 11 việc)

Ba điểm dưới đây: người soát mã D1 **[đọc mã]** ghi là D1 đã đổi hình; lượt đánh giá giao diện **[đã đo]** mô tả hình hiện nay; **không có ảnh trước D1** để so. Tệp này không kèm khuyến nghị; chủ nhìn ảnh rồi quyết giữ hay đổi.

| # | Hình hiện nay | Ảnh |
|---|---|---|
| C1 | Nút «Đăng xuất máy này» là chữ xanh đậm, không viền, không nền | `p3/anh/SUPER_ADMIN-sessions-390-man-1-y0.jpg` |
| C2 | Khối «PIN mới»: câu nhắc nền hồng nhạt viền mảnh, cột PIN chữ đỏ, không có viền đậm quanh khối | `anh/p3b/staff-pin_390.jpg` |
| C3 | Thẻ Danh bạ ở 390 gồm tên, điện thoại, loại hồ sơ, mũi tên; không có ô chữ cái đầu tên | `p3/anh/SUPER_ADMIN-parties-390-man-2-y506.jpg` |

Câu chọn A/B cho nút «⋯» ở Dịch vụ & giá đã nằm trong sổ việc khung gốc. Số đo để chủ dùng khi chọn **[đã đo]**: Quản lý bán hàng ở 390, «Ngừng bán» cần 3 lần chạm trên D2 và 2 lần trên main; mỗi dịch vụ cao khoảng 126 px trên D2 và 180 px trên main (ảnh `p2-b21/`, `p2-b22/`, `p1-main/`).

## Bước thi công D2 còn lại (không phải việc sửa lỗi)

- **[đã đo]** `node --test src/khung-goc.test.ts` trên `dc3e8197b`: 19 đạt, 1 không đạt; bảy trang D2 đã khai khuôn nhưng tên còn trong `TRANG_CHUA_CHUYEN`. **[đọc mã]** sổ việc khung gốc ghi việc gỡ tên của đợt D1 ở phần «Đã thi công 27/11», sau lời duyệt ảnh của chủ ngày 26/11.

## Đã rút khỏi bảng, chuyển thành nợ (chủ đồng ý 29/11)

Mỗi dòng giữ đúng mức bằng chứng nó có; không dòng nào là việc phải làm.

- Máy đang đăng nhập, khổ 320: trang rộng 324 px trong cửa sổ 320 px **[đã đo]**. Ở 390 chữ «Một máy», «Nhiều máy» xuống hai dòng **[đã đo]**; sổ việc khung gốc đã ghi điểm này là để chủ xem.
- Ô ngày sau khi bấm: Ngừng bán theo ngày, Giá mùa vụ, Phí đưa đón, Luật bán, Đối chiếu vé không bị bóp dưới bề rộng tự nhiên **[đã đo trên D2]**. Bộ lọc ngày ở Đơn hàng **[chưa kiểm]**.
- Sau khi tắt hai lớp ở Quản lý tài khoản, tiêu điểm bàn phím về thân trang **[đọc mã]**. Bảng Danh bạ khổ rộng chỉ mở hồ sơ bằng chuột, có từ trước D1 **[đọc mã]**.
- Bộ chọn không còn nơi dùng theo phép tìm tên trong `web/` và `public/*.html` **[đọc mã]**: `#list .row-actions`, `.xm-tab`, `.secret` (D1); `.lb-dau`, `.lb-viec`, `.lb-dong`, `.lb-pv`, `.dd-dinh-nghia`, `.dd-gia-tri` (D2). `web/sessions.ts` dựng `trangThai` hai lần mỗi dòng **[đọc mã]**.
- Đối chiếu vé: cột đầu bảng dùng `td`, bản main dùng `th scope="row"` **[đọc mã]**.
- Sáu điểm hình ở D2 **[đã đo trên ảnh, dữ liệu thử ít, chưa so với main trừ khi ghi khác]**: khối gập luật cũ ở Phí đưa đón có khung viền, không có mũi tên; đoạn mô tả nằm sát nhãn ở «Đặt ngày bắt đầu áp»; mũi tên của «Chưa phân loại» xuống dòng riêng (Quản lý bán hàng); dải trống dưới nút cuối của bảng «⋯»; nút «Xuống» của nhóm cuối bị mờ, không có chữ giải thích; ô chọn tệp ở Nhập lô vé bị cắt chữ ở 390.
- Đặc điểm dịch vụ ở 390: hàng thẻ lọc cuộn ngang, thẻ đang chọn nằm ngoài khung nhìn lúc mới tải; có ở cả main và D2 **[đã đo]**.
- Bài kiểm canh cho hai loại lỗi của A1 và B1: chưa dựng; mỗi loại mới ghi nhận một lần.
- Năm kịch bản cũ còn đọc `#secret td.pin`, nên từ việc A2 bước đọc PIN sẽ hết giờ chờ, và câu kiểm «không có ô PIN» luôn qua **[đọc mã]**: `docs/evidence/2026-11-10-dot-5a/kich-ban/dot-5a-smoke.mjs`, `2026-09-24-mo-hinh-vai/kich-ban/vai-smoke.mjs`, `2026-10-01-han-che-quan-tri-hcns/kich-ban/quyen-thieu-quan-tri-smoke.mjs`, `2026-10-29-dot-0-khung-chung/kich-ban/quyen-thieu-quan-tri-smoke.mjs`, `2026-10-01-dang-nhap-a/kich-ban/phien.mjs`. Hai tệp `vai-smoke` và `quyen-thieu` cũ là bản `docs/KICH-BAN-CHROME.md` đang trỏ tới, trong khi bản chép đang dùng nằm ở `docs/evidence/2026-11-26-khung-goc-dot-d1/kich-ban/` (lệch có từ đợt D1).
- Kịch bản `xac-minh-smoke` dừng ở bước dựng máy thử; hồ sơ D1 ghi lý do là tài khoản Đối tác thử thiếu vai **[đọc mã]**.
- Máy đo một màn ở 1280 đếm số hình nút vượt ngưỡng 3 trên các trang D1 và D2 (Quản lý tài khoản 10, Dịch vụ & giá 12) **[đã đo]**; chưa ai chấm.
- Tài khoản không có quyền xem Quản lý tài khoản thấy trang từ chối thay cho dải báo lỗi **[đọc mã]**.
- Dịch vụ & giá: nút «Lưu ghi đè» và phím Enter ở ô tên nhóm không khoá trong lúc gửi; bản main cũng vậy **[đọc mã]**. Bấm «Đổi nhóm» trong bảng Ghi đè giá đóng bảng rồi mở lại, giá đang gõ không được giữ **[đọc mã]**.
- Nhánh D2 có lần lưu `f2535799f` sửa `docs/HANDOFF-N1.md` **[đọc mã]**.
- Luật «nút phụ, nút lối chữ thường» của D2: so ảnh main và D2 ở Tạo đơn, Quản lý tài khoản, Đơn hàng, Lý do điều phối, các nút phụ nhạt hơn, viền giữ nguyên **[đã đo bằng mắt trên ảnh, không đo số độ đậm]**.
- Máy đo một màn đếm nút «⋯» là nút nền đặc và báo lớp phủ của bảng trượt là «bị đè» **[đã đo]**; ảnh cho thấy một nút nền đặc.

## Ràng buộc

- Mười một việc không chạm dữ liệu, quyền hay số tiền. Kernel 18: không chạm dòng nào.
- Phần A và phần B ở hai bản sửa riêng khác nhau; nhánh D2 đang thuộc phiên khác.
- Người làm không tự nghiệm thu (N8): A8 và B6 do trợ lý đánh giá giao diện và kịch bản bấm thử kiểm.

## Phụ lục: chỗ trong mã (chỉ ghi nơi đã đọc)

- A1: `public/app.css` luật `.dd-luoi2`; `web/khoi-dua-don.ts` chỗ dựng `dd-luoi2`. Tên `dd-luoi2` còn xuất hiện ở `src/form-dat-ve-noi-day.test.ts` (chỉ soi mã TS).
- A2: `web/staff.ts` hàm `showSecrets`; `public/app.css` luật `.pin`; `web/khung.ts` hàm `cap`.
- B1: `web/ve-cai-dat.ts` hàm `moSua`; `web/dom.ts` hàm `h`.
- B2: `web/dac-diem-dich-vu.ts` hàm `veGan`; `web/dom.ts` hàm `replaceChildren`.
- B4: `web/catalog.ts` chỗ lấy `ngungNgay.nut`, `traSauDv.nut`, `giaMuaVu.nut`; `web/catalog-kiem-ve.ts` hàm `nutViecDong`; `web/bang-truot.ts` phần đóng bảng.
- B5: `public/catalog.html` đầu bảng.
- B7: `web/gia-mua-vu.ts`, `web/bang-truot.ts`.
- B8: `web/luat-ban.ts` chỗ dựng bảng «Thêm luật bán».
