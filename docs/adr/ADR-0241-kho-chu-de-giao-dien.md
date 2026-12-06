# ADR-0241 — Kho chủ đề giao diện do Toàn quyền chọn, nối tiếp ADR-0087

- **Trạng thái:** **accepted** 2026-12-05 (chủ dự án duyệt trong phiên chat, nguyên văn: «Duyệt, làm cho tới khi xong»). Chép nguyên văn từ `docs/superpowers/specs/2026-12-05-hop-dong-thiet-ke-giao-dien/DE-XUAT-ADR-kho-chu-de.md` (lần lưu `028eac14d`), chỉ đổi tiêu đề và dòng trạng thái.
- **Ngày:** 2026-12-05.
- **Số 0241.** Kiểm lại lúc chép 05/12: số lớn nhất mọi nhánh vẫn là 0240. Kiểm lúc 13:34 ngày 05/12/2026. Lệnh `git log --all --name-only --format= -- docs/adr | grep -o 'ADR-0[0-9]*' | sort -u | tail` cho số lớn nhất là 0240 (0239 đã giữ chỗ). `git log --all -S"ADR-0241" -- docs` không ra kết quả. `grep -rl "ADR-0241\|ADR-0242"` trên `docs/` của mọi worktree cũng không ra kết quả. Bảng «Số đã giữ chỗ» ở `docs/adr/README.md` không có số nào trên 0240. Rủi ro còn lại: phiên song song soạn ADR thay ADR-0222/0234 (đặc tả mục 3.2) có thể lấy cùng số, nên lúc chép phải kiểm lại.
- **Nguồn:** lời chủ ngày 05/12 ở `DAC-TA.md` mục 2b. Giá trị hai hướng lấy từ hằng `H` của tệp sinh bản vẽ (`~/tourdao-hop-dong-thiet-ke-2026-12-05/ban-ve-hai-huong/gen.mjs`, ngoài kho).
- **Loại:** việc lớn (luật giao diện, dữ liệu đã lưu của `gd_setting`). **Cửa:** hai chiều (xem mục 5). **Xây trên lỗ đang hở:** không.
- **Sửa:** ADR-0087 Đ1 (chữ «tập ghi đè token» thêm một khoá chủ đề), Đ3 (ETag), Đ6 (nhật ký có dòng chủ đề). **Thay một phần:** ADR-0234 Đ2 và «Ghi lúc chép» mục 1, ADR-0194 đợt 4, lời chủ 2/10 «thanh bên cùng màu nền trang». Chi tiết ở mục 2 (i).

## 1. Bối cảnh

Ngày 05/12, sau khi xem trang so sánh hai hướng diện mạo, chủ nói nguyên văn: «cả 2, tạo thành kho Theme trong bảng điều khiển của Super Admin». Nghĩa là giữ cả Hướng 1 · Tĩnh và Hướng 2 · Biển thành hai chủ đề dựng sẵn, Toàn quyền chọn ở màn Giao diện công ty.

Hiện ADR-0087 chỉ có **một bộ núm đóng gồm 25 núm**: 16 màu, 2 phông, 4 cỡ chữ, 3 độ đậm (đếm trong `NUM` của `src/shared/giao-dien.ts`). Bộ núm này không có bo góc, không có màu ô biểu tượng Trang chủ, không có màu rê chuột. Nút «Tạo đơn» cũng không có màu riêng mà dùng chung núm «Nền nút hành động chốt» (`--c-accent`) với Xác nhận đơn, nút tròn «+» ở thanh dưới và ô «Tạo đơn» ở Trang chủ. Muốn đổi sang một hướng, Toàn quyền phải chỉnh tay khoảng 14 núm màu và vẫn không đổi được bo góc. Lời giao việc nói chủ đã đổi núm ba lần trong tháng 11; điều này **chưa kiểm** với nhật ký bản chạy thật. Bộ núm đang chạy (đọc `GET /giao-dien.css` công khai ngày 05/12) chỉ có phông Noto Sans, độ đậm nội dung 500 và chữ nhấn 600, không ghi đè màu nào.

## 2. Quyết định

**(a) Chủ đề là một bộ giá trị token có tên, khai trong mã.** Bộ này nằm ở tệp thuần mới `src/shared/chu-de.ts` (danh sách đóng; dùng chung cho máy chủ và màn chỉnh). Mỗi chủ đề có mã, tên, một câu mô tả và hai phần:
- *Phần núm:* giá trị theo khoá núm của ADR-0087 (`nen-trang`, `mau-chinh`…). Phần này kiểm bằng chính `kiemGiaoDien`.
- *Phần token thêm:* các token không phải núm (bo góc, ô biểu tượng, màu rê chuột). Phần này có bài kiểm dạng giá trị và tương phản riêng.

Hai chủ đề đầu tiên là `tinh` (Tĩnh) và `bien` (Biển). Thêm chủ đề nghĩa là thêm một mục vào danh sách, qua bài kiểm, và cần ADR hoặc chủ duyệt bằng ảnh. Không có chủ đề do người dùng tự tạo.

Kết quả chạy thử `kiemGiaoDien` trên phần núm của hai chủ đề (05/12, kèm bộ núm đang chạy): **không lỗi**. Cặp thấp nhất của Tĩnh là chữ phụ trên nền trang, 6,05:1. Cặp thấp nhất của Biển là chữ trắng trên nút chốt san hô, 5,44:1, rồi chữ phụ trên nền trang, 5,70:1. Phần token thêm: chữ ô biểu tượng của Tĩnh (#3f3f46 trên #f4f4f5) đạt 9,50:1, của Biển (#0c4a6e trên #e3eef6) đạt 8,03:1.

**(b) Token mà chủ đề chạm** (tên thật ở `:root` của `public/app.css`):

| Vai | Token (núm) | Tĩnh | Biển |
|---|---|---|---|
| Nền trang | `--c-surface-alt` (nen-trang) | #fafafa | #eef3f7 |
| Mặt thẻ | `--c-surface` (nen-the); `--c-card` (đang viết thẳng #ffffff) | #ffffff | #ffffff |
| Chữ / chữ phụ | `--c-text` / `--c-text-muted` | #18181b / #5f5f68 | #0f172a / #526077 |
| Viền | `--c-border` | #ececef | #e2e8f0 |
| Nhấn / nhấn nhạt | `--c-primary` / `--c-primary-soft` | #0c4a6e / #eaf2f8 | #0c4a6e / #e3eef6 |
| Nút chốt | `--c-accent` (nen-nut-chot), kèm `--c-accent-strong`, `--c-accent-soft` | #0c4a6e / #083a57 / #eaf2f8 (đậm, nhạt: giá trị đề nghị, chốt bằng ảnh duyệt, qua bài kiểm 5) | #c0392b / #96271a / #fef2f0 (như nay) |
| Thanh bên | `--c-sidebar-bg`, `--c-sidebar-item`, `--c-sidebar-hover` | #ffffff, chữ phụ, rê chuột xám nhạt | #f7fafc, chữ phụ, như nay |
| Mục đang chọn | `--c-sidebar-active` / `--c-sidebar-text-on` | #f1f1f3 / #18181b | #e3eef6 / #0c4a6e |
| Bo khối / bo nút | `--radius-md`, `--radius-lg`, `--radius-tile` / `--radius-sm`, `--radius-xs` (`--kg-bo`, `--kg-bo-nho` đã là `var()` của hai token gốc nên tự theo) | 10 / 8 | 16 / 12 |
| Ô biểu tượng Trang chủ | **token mới** `--c-tile-bg`, `--c-tile` (mặc định `var(--c-primary-soft)`, `var(--c-primary)`; `.dash-o-hop` trỏ vào) | #f4f4f5 / #3f3f46 | #e3eef6 / #0c4a6e |

Các token đang viết thẳng mã màu thì chủ đề phải khai giá trị, nếu không chúng giữ sắc xanh xám của bộ hiện tại trên nền Tĩnh trung tính. Đó là `--c-primary-soft-hover`, `--c-soft-hover`, `--c-input-border`, `--c-btn-primary-hover-bg`, `--c-tile-all-bg`, `--c-ntf-unread`, `--c-card`. Lúc thi công có thể đổi một phần trong số này thành `var()` của token gốc nếu ảnh cho thấy không khác. `--c-status-bar` **giữ #ffffff** ở mọi chủ đề vì phải khớp thẻ meta `theme-color` và manifest (bài `tests/e2e/pwa.mjs`). Màu nghĩa trạng thái (đỏ, lá, cát, ngọc tiêu điểm) không thuộc chủ đề. Phông và độ đậm không thuộc chủ đề, vẫn là núm.

Có hai giá trị của bản vẽ **không lấy**. Thứ nhất là cỡ tiêu đề trang 26 và 28, vì nằm ngoài thang sáu cỡ ADR-0234 đã duyệt (12 · 14 · 16 · 18 · 24 · 32); tiêu đề vẫn theo núm «Cỡ tiêu đề trang». Thứ hai là màu ô biểu tượng nhóm Vận chuyển và Của tôi, vì bản vẽ không nói tới nên giữ màu nghĩa như nay.

**(c) Toàn quyền chọn chủ đề ở màn Giao diện công ty** (ô `settings.ops` sẵn có, không thêm mã quyền). Màn có thêm một khối «Chủ đề» ở đầu: các thẻ xem trước, bấm vào thì xem trước trên chính trang như núm, rồi «Áp dụng cho mọi người». Lựa chọn lưu **trong JSON `tokens` của `gd_setting`** bằng khoá dành riêng `chu-de` đặt phẳng cạnh các khoá núm, ví dụ `{"chu-de":"bien","phong-noi-dung":"noto-sans",…}`. **Không cần migration:** schema thật (`migrations/0069_gd_setting.sql`) cho thấy `tokens` là `TEXT NOT NULL DEFAULT '{}'`, chỉ có CHECK trên `id` và `version`. Lý do không lồng khoá (kiểu `{chuDe, tokens}`): nếu phải lui bản, mã cũ đọc bằng `docTokensDaLuu` sẽ bỏ khoá lạ. Đặt phẳng thì mã cũ chỉ mất chủ đề và vẫn giữ núm; lồng thì mã cũ mất hết núm. `kiemGiaoDien`, `docTokensDaLuu` và `bienCss` nhận thêm khoá này (giá trị phải có trong danh sách đóng). Lúc thi công phải cập nhật `docs/data-dictionary.json` (mô tả cột `tokens`) rồi chạy `npm run dict`.

**(d) Núm đè lên chủ đề.** Thứ tự là: núm đã đặt, rồi chủ đề, rồi `app.css`. Chọn cách này vì ba lý do. Bộ núm đang chạy chỉ có phông và độ đậm, cả hai chủ đề đều không chạm tới, nên đè lên không mất gì. Nếu chọn chủ đề mà xoá núm thì sẽ xoá luôn Noto Sans và 500/600 chủ đã đặt. Và ADR-0087 vốn định nghĩa núm là «ghi đè», cách này giữ nguyên nghĩa đó. Hệ quả cụ thể:
- «Về mặc định» của một núm nay nghĩa là **về giá trị của chủ đề đang chọn** (chưa chọn thì về `app.css`).
- Giá trị hiệu lực khi kiểm (`giaTriHieuLuc`) đi theo đúng thứ tự CSS: núm tự đặt, rồi giá trị chủ đề nếu chủ đề khai, rồi núm cha (`CHA`), rồi `MAC_DINH`. Chủ đề khai thẳng giá trị cho núm con (ví dụ thanh bên) thì núm con thôi đi theo cha, giống như khi `/giao-dien.css` ghi thẳng token đó.
- Đổi chủ đề thì máy chủ kiểm lại toàn bộ núm đang lưu trên nền chủ đề mới. Có cặp dưới 4,5:1 thì trả 400 và nêu tên núm vướng. Màn chỉnh liệt kê các núm màu đang che chủ đề, kèm lối «Bỏ ghi đè» cho từng núm.

**(e) `/giao-dien.css` dựng thế nào.** CSS dựng ở máy chủ là cơ chế sẵn có của ADR-0087, không phải «máy chủ sinh giao diện» mà đặc tả mục 5 loại trừ. Máy chủ dựng **một** khối `:root{…}`: token của chủ đề trước, token của núm sau (khai sau thì thắng), chỉ từ giá trị đã kiểm, không chép chuỗi thô. **ETag đổi từ `"v<version>"` sang băm ngắn nội dung CSS vừa dựng** (SHA-256 cắt 16 ký tự). Cách này gỡ tận gốc bẫy ở `docs/CHANGE-GUIDE.md` công thức z9: hôm nay, nếu cùng bộ đã lưu mà mã dựng ra CSS khác (ví dụ phát hành đổi một mã màu của Biển), máy đã đệm vẫn nhận 304 và giữ bản cũ. Đổi ETag theo nội dung thì máy đã đệm tự lấy bản mới. Service worker giữ cách «dùng ngay bản có sẵn, làm mới ở nền» của ADR-0102: người khác thấy chủ đề mới sau một đến hai lần chuyển trang, còn máy Toàn quyền làm mới bản đệm ngay khi bấm «Áp dụng». Đường cũ `/api/giao-dien.css` giữ cùng thân. Lưu ý thi công: với ETag theo băm, đường trả 304 phải dựng CSS trước rồi mới so ETag (hàm `phucVuCss` hiện so trước khi dựng).

**(f) Mặc định khi chưa chọn:** không có khoá `chu-de` thì giữ đúng `app.css` hiện tại cộng núm. Tức là ngày phát hành **không ai thấy đổi gì** cho tới khi Toàn quyền bấm chọn. Màn chỉnh ghi trạng thái này là «Chưa chọn chủ đề (giao diện hiện tại)». Trang Đăng nhập, màn bảo trì và lúc mất mạng (không có `/giao-dien.css`) vẫn hiện bằng `app.css`.

**(g) Nhật ký.** Vẫn dùng hành động `giao_dien_changed` trong cùng lô ghi. `chiTietDoi` thêm dòng «Chủ đề: Chưa chọn → Biển» (dùng tên chủ đề, không dùng mã), ngoài ra không có dữ liệu cá nhân.

**(h) Ngoài phạm vi:**
- Chủ đề theo từng người, tức ý chủ ngày 1/10 «mỗi người tự chọn tông ở trang Tôi» (`2026-10-01-giao-dien-mau-thu-hai-kieu-klook.md`, đang hoãn). Nếu làm thì làm ở lớp sau, đè lên lớp công ty này.
- Giao diện tối.
- Chủ đề do người dùng tự tạo.
- Đổi cỡ chữ hay bố cục theo chủ đề.
- Ảnh biên nhận gửi khách và biểu tượng Nền tảng.

**(i) Quyết định cũ bị thay** (ghi đúng câu):
- *ADR-0234 Đ2 và «Ghi lúc chép» mục 1:* câu «một bộ giá trị» thành «một bộ giá trị **cho mỗi chủ đề** trong danh sách đóng». Các con số bo 8 / 12, nền `#f4f6f8`, viền `#e3e7ec` thành giá trị của trạng thái «chưa chọn». Tĩnh dùng bo 10 / 8, Biển dùng bo 16 / 12, vẫn đúng **hai bậc** bo cộng một bậc tròn (ô biểu tượng `--radius-tile` lấy bậc khối của chủ đề). Các phần còn giữ: thang chữ, vai màu, nguyên tắc 1–7.
- *ADR-0234 Đ5(a) (trần đếm của `src/ngon-ngu-thi-giac.test.ts`, chỉ đọc `app.css`):* nay chỉ áp cho `app.css`. Giá trị chủ đề nằm ở `src/shared/chu-de.ts` nên có **trần riêng, chỉ được hạ**: số màu khác nhau trong mỗi chủ đề và số bậc bo (bài kiểm 4 và 10). Không có câu này thì thêm chủ đề sẽ lọt qua mọi trần.
- *ADR-0234 nguyên tắc 2 và Đ4, riêng chủ đề Tĩnh:* nút chốt cùng màu nút chính, tức không có san hô. Nút chốt khi đó phân biệt bằng vị trí và chữ, không bằng màu. Xem giả định 2 ở mục 3.
- *ADR-0194 đợt 4* («chọn chủ đề, đổi `data-theme`»): đổi cơ chế thành chủ đề dựng ở máy chủ trong `/giao-dien.css`. Lý do: không nháy màu khi mở trang, trang Đăng nhập theo được (chưa có phiên), giá trị chủ đề kiểm được bằng cùng `kiemGiaoDien`, và không thêm khối CSS làm vượt trần đếm.
- *Lời chủ 2/10 (Đợt 4 G5) «thanh bên cùng màu nền trang»:* cả hai chủ đề đều tách thanh bên khỏi nền (Tĩnh trắng trên #fafafa, Biển #f7fafc trên #eef3f7). Lời này vẫn đúng cho trạng thái «chưa chọn». Bài `giao-dien-mac-dinh.test.ts` giữ phép kiểm cho `MAC_DINH` và không áp cho chủ đề.

## 3. Giả định đã áp (chủ bác được)

Không có câu hỏi chặn; hai điều dưới đây áp theo lời chủ và theo bản vẽ, ghi lại để chủ bác nếu muốn.

1. **Chủ đề chọn cho cả công ty**, Toàn quyền chọn một chủ đề ở màn Giao diện công ty. Căn cứ: lời chủ 05/12 «trong bảng điều khiển của Super Admin». Không migration, không quyền mới, trang Đăng nhập cùng màu. *Nhắc một lần (P18):* ngày 1/10 chủ từng muốn mỗi người tự chọn tông (cho người lớn tuổi dễ nhìn). Ý đó vẫn làm được sau, như một lớp đè lên lớp công ty, nhưng sẽ cần thêm bảng, migration và một ô quyền «tự đổi cho mình».
2. **Ở chủ đề Tĩnh, cả nhóm nút chốt đổi sang màu nhấn #0c4a6e** (Tạo đơn trên thanh trên, Xác nhận đơn, nút tròn «+» ở thanh dưới, ô «Tạo đơn» Trang chủ), vì `--c-accent` tô chung cả nhóm. Đúng bản vẽ Tĩnh và nguyên tắc «mỗi màu một việc». Cái giá: ở Tĩnh nút chốt trông giống nút chính, phân biệt bằng vị trí và chữ. Phương án bị bỏ: thêm token riêng cho một nút «Tạo đơn».

## 4. Đối chiếu

- **Theo Oracle:** điều hay đổi là dữ liệu có kiểu, không sửa lõi (Oracle 5). Lựa chọn chủ đề là một giá trị trong danh sách đóng, ghi qua một lệnh có kiểm quyền và có nhật ký cùng lô (Oracle 2). Oracle cho người dùng tạo theme tự do, nhưng Hiến chương 5.2 cấm trường tự do và Hiến chương thắng, nên danh sách giữ đóng.
- **Theo MWG:** một nguồn sự thật (T2), vì giá trị chủ đề chỉ ở một tệp thuần dùng chung cho máy chủ và màn chỉnh. Đi từng bước nhỏ (T4): làm lớp công ty trước, lớp theo người để sau.
- **Theo Anthropic:** không chạm (không phải việc cách làm với AI).
- **Kernel 18:** chạm dòng 12 (nhật ký thao tác, thêm một dòng chi tiết) và dòng 4 (dùng lại ô `settings.ops`, không đổi bản đồ quyền). Tờ khai **không phải sửa**.
- **Chọn:** chủ đề cho cả công ty, lưu trong bảng sẵn có, núm đè lên chủ đề. Đây là cách nhỏ nhất vừa đúng lời chủ vừa không thêm bảng, quyền hay thủ tục. Lỗi thật nó chặn: chỉnh tay khoảng 14 núm mà vẫn không đổi được bo góc, và bẫy ETag z9.

**Trang ghép (CLAUDE.md §9):** (1) `gd_setting` vẫn chỉ chứa giao diện công ty; thêm khoá chủ đề trong cùng JSON, không chứa dữ liệu khách. (2) Bản đồ quyền không đổi: ghi là ô `settings.ops`, đọc `/giao-dien.css` công khai như ADR-0087. (3) Giao diện ẩn/hiện không đổi nghĩa: khối «Chủ đề» chỉ hiện với Toàn quyền, máy chủ vẫn kiểm lại.

## 5. Hệ quả, một chiều / hai chiều, phương án đã cân nhắc

- (+) Toàn quyền đổi cả diện mạo bằng một lần bấm, có xem trước. Thêm chủ đề sau này chỉ là thêm dữ liệu trong mã. ETag theo nội dung bịt bẫy «hai máy hai hình».
- (−) Có ba trạng thái phải giữ đúng: chưa chọn, Tĩnh, Biển. Kịch bản Chrome và ảnh duyệt phải chụp cả ba ở 390 và 1.280.
- (−) Giá trị chủ đề nằm ngoài `app.css` nên các bài đếm hiện có không thấy, phải thêm bài kiểm riêng (mục 6).
- (−) Bộ núm lâu dài có thể che chủ đề mà người chọn không nhận ra. Giảm bằng danh sách «núm đang che chủ đề» trên màn.
- **Hai chiều:** không migration. Bỏ khoá `chu-de` khỏi JSON thì về trạng thái chưa chọn; lui bản thì mã cũ bỏ qua khoá đó và giữ núm. **Một chiều:** không có.
- **Phương án đã cân nhắc:**
  - Chỉ chép giá trị chủ đề vào núm (bấm chọn là ghi 14 núm). Bỏ vì không đổi được bo góc, mất tên chủ đề và lẫn với ghi đè thật.
  - Khối `:root[data-theme]` trong `app.css`. Bỏ vì lý do ở 2 (i).
  - Cột mới `theme` trong `gd_setting`. Bỏ vì cần migration mà không được thêm gì.
  - Chọn chủ đề thì xoá núm. Bỏ vì làm mất phông và độ đậm chủ đã đặt.

## 6. Thi công dự kiến

**Tệp đổi:**
- `src/shared/chu-de.ts` (mới).
- `src/shared/giao-dien.ts`: khoá `chu-de`, `giaTriHieuLuc` theo chủ đề, `bienCss` dựng thêm token chủ đề.
- `src/modules/giao-dien/index.ts` (ETag theo băm, kiểm lại núm khi đổi chủ đề) và `rules.ts` (`chiTietDoi`).
- `web/giao-dien.ts`: khối Chủ đề, xem trước, «núm đang che chủ đề», nhãn «Về theo chủ đề».
- `public/app.css`: token mới `--c-tile-bg`, `--c-tile`; `.dash-o-hop` trỏ vào.
- `docs/data-dictionary.json` và `docs/CHANGE-GUIDE.md` (công thức z9 thêm cách thêm chủ đề; ghi rằng lệnh «Tắt khẩn» `UPDATE gd_setting SET tokens='{}'` nay xoá cả chủ đề, tức về trạng thái chưa chọn).
- Mục nhật ký phiên bản.

**Bài kiểm thêm (đỏ trước, xanh sau):**
1. Phần núm của mọi chủ đề qua `kiemGiaoDien` không lỗi, cả khi kèm bộ núm đang chạy.
2. Mọi token trong chủ đề có khai ở `:root` của `app.css`.
3. Mọi chủ đề khai đủ cùng một danh sách token (không chủ đề nào thiếu).
4. Giá trị chủ đề thuộc tập đóng: màu `#rrggbb`, bo góc chỉ hai bậc trong mỗi chủ đề (tính cả `--radius-tile`), không có `color-mix()`.
5. Cặp chữ trên ô biểu tượng và chữ trắng trên `--c-accent` / `--c-accent-strong` của mọi chủ đề ≥ 4,5:1.
6. `--c-status-bar` không nằm trong chủ đề nào.
7. ETag đổi khi CSS dựng ra đổi mà `version` giữ nguyên.
8. Đổi chủ đề làm một núm đang lưu thành khó đọc thì trả 400.
9. Lui bản: mã cũ đọc JSON có `chu-de` vẫn giữ núm.
10. Trần riêng của chủ đề (chỉ được hạ): số màu khác nhau mỗi chủ đề và số chủ đề trong kho; thay cho Đ5(a) của ADR-0234 vốn chỉ đọc `app.css`.

Việc lớn nên phải có người kiểm độc lập, trợ lý chấm giao diện chấm trước, và chủ duyệt ảnh ba trạng thái trên bản thử.
