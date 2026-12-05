# Xoá cấu hình (ADR-0238 Phần 3) — sổ điều phối thi công

Sổ sống của lượt thi công (kế hoạch `2026-12-03-xoa-du-lieu-phan-3-cau-hinh.md`). Nhánh `claude/happy-franklin-dcfeaa` (worktree `platform-ui-reassessment-d0c333`), cắt từ `main` trên máy `6788430fa`.

## Lời cho phép bắt đầu

2026-12-05 12:34 (giờ Việt Nam; phiên mở lúc 12:32): chủ bấm bắt đầu thẻ việc Phần 3 do phiên lập kế hoạch đề xuất sau khi Phần 2 lên 3.66. Phiên thi công không thấy lời chủ gõ: nguồn là lời giao của phiên lập kế hoạch (`local_481ef3c7…`), chuyển nguyên ý «chủ bấm bắt đầu thẻ việc này». Đây là lời mục «Còn chờ chủ» của kế hoạch đòi.

## Bước 0 (2026-12-05 12:35)

- **Gộp nhánh Phần 2:** không cần. `refs/heads/claude/xoa-phan-2-ho-so-tai-khoan-d9733c` đã là tổ tiên của HEAD; HEAD = `main` trên máy = `6788430fa`. Năm lần lưu của vòng ruling 41 (`db73efee7` … `6788430fa`) có trên `main` máy nhưng chưa có trên `origin/main` (`409db121a`): chúng lên GitHub cùng lượt nhập nhánh này.
- **Chạy lại bài vòng ruling 41:** `src/thung-rac-ho-so-so-tien-410.test.ts` cùng `goi-bao.test.ts` (TC-GB-9): 28 / 28 xanh, sau `npm ci` (thư mục `node_modules` cũ không khớp tệp khoá).
- **Số migration:** liệt kê `migrations/` của mọi nhánh trên máy và mọi worktree: không có tệp 0199 trở lên ⇒ Phần 3 dùng **0199**. ADR-0239 (Đợt 2, xoá vĩnh viễn) còn chờ và có thể mang migration ⇒ liệt kê lại ngay trước khi đưa lệnh nhập.
- Phiên Phần 2 (`xoa-phan-2`) chưa lưu trữ nhưng đang nghỉ; kiểm lại đầu nhánh của nó ngay trước khi đưa lệnh nhập.

## Cách điều phối

- Mỗi Task của kế hoạch một người thi công; người soát từng phần chỉ đọc và **không** chặn Task sau (lời chủ 2026-10-08, 2026-11-02: người kiểm chỉ đọc chạy song song). Lỗi quan trọng của người soát sửa ở vòng kế tiếp; lỗi nhỏ dồn sang đợt sửa cuối. Một người kiểm độc lập (`nguoi-kiem-doc-lap`) cho cả nhánh ở cuối, cộng người đánh giá giao diện.
- Kiểm kê mã cũ viết ở `17674a45e` (trước Phần 2); tờ «cái gì đã dời» ở thư mục làm việc riêng của phiên, mọi lời giao trỏ tới đó.
- Mỗi Task chạy kèm `src/goi-trang-nhe.test.ts` (trần gói trang Đơn hàng không còn byte dư).

## Ruling của người điều phối

1. **Ai tạo cổng ghi `ctx.chanGhiCauHinhDaXoa`.** Kế hoạch chỉ nêu tên ở Task 4. Task 2 tạo cổng (phần dịch vụ) và gắn ở mọi route ghi nhận mã dịch vụ, ở mọi module; Task 3 mở rộng cho loại đối tác, cấp, mức và gắn ở route của chúng. Task 4 dựng bài quét ghi để kiểm phủ; route sót thì gắn ở Task 4. Khuôn ruling 3 của Phần 2. Sai thì một route ghi trả lỗi cơ sở dữ liệu (500) thay vì 410 tới Task 4; trigger Task 1 vẫn chặn.
2. **Ai nhận 410 khi mở thẳng bản ghi cấu hình đã xoá.** Bổ sung 2026-12-02 của ADR-0238 để kế hoạch từng phần quyết; kế hoạch Phần 3 không nói ⇒ áp khuôn Phần 1, 2: ghế vốn xem được màn cấu hình đó ⇒ 410 «Dữ liệu này đã bị xoá»; Toàn quyền mở thẳng được (Đ1); route công khai của đăng ký và route Đối tác thấy (ví dụ `GET /api/pricing/cap-cua-to-chuc/:id`) trả **giống hệt từng byte** như mã không tồn tại (khuôn ruling 17 Phần 2: không cho dò). Sai thì một ghế nội bộ nhận 410 thay vì 404 — đảo bằng sửa mã.
3. **Đơn đang ở Thùng rác mang mã dịch vụ vẫn chặn xoá dịch vụ.** Khuôn quyết định của người lập kế hoạch «hồ sơ ở Thùng rác vẫn tính là đang mang loại / cấp» (hướng an toàn: khôi phục đơn thì dịch vụ phải còn — đơn đã xác nhận cần lô vé, cần dịch vụ chọn được). Câu 409 nói «trong đó N đơn ở Thùng rác — nhờ Toàn quyền». Sai thì một dịch vụ chưa xoá được tới khi Toàn quyền xử lý đơn cũ — đảo bằng sửa câu đếm.
4. **T2-A của Phần 2 áp cho cấu hình thế nào.** Với cấu hình, «dòng mới trỏ bản ghi đã xoá» là dòng cấu hình con (mức riêng, luật bán, lô vé, gắn cấp, vai của hồ sơ…): chặn bằng trigger chặn chèn của Task 1 cộng cổng ghi (ruling 1). Các đường tính tiền cho đơn **đã có** (`rulesOn`, `giaGocPhiDon`, `giaMuaVuChoDon`, `coVeTheoMa`, `nguonVeTheoMa`, chụp bù) là **miễn có tên**, lý do: số tiền của đơn cũ không được đổi (kế hoạch «Đường tính tiền không lọc»; ADR-0165 Đ3). Bài quét ghi Task 4 áp tiêu chí ruling 35 Phần 2: một lệnh chỉ «không chạm» khi nó không thể ghi dòng mới trỏ cấu hình đã xoá **kể cả khi lấy gián tiếp** (dịch vụ từ đơn hay form, cấp từ hồ sơ, mức chọn theo ngày). Sai thì một lệnh ghi dòng con trỏ cấu hình đã xoá mà không bài nào canh.
5. **Lớp chặn khoản chờ (khuôn ruling 38 Phần 2) cho cấp và loại.** Điều kiện xoá cấp / loại phải đếm cả gắn cấp **sắp có hiệu lực** và mục «cấp sẽ áp» chờ duyệt (`capSeApChoDuyet`, route `se-ap`), không chỉ gắn đang hiệu lực; câu đếm và câu gác dựng từ cùng một hằng. Task 3 kiểm trên mã; nếu `soLoai` / `soDoiTac` đã tính đủ thì ghi lại và không làm gì. Siết, đảo được, không chạm tiền (không đổi số nào, chỉ chặn xoá). Sai thì một cấp chưa xoá được tới khi mục chờ được duyệt / huỷ.
6. **Mức «còn đơn chưa chụp»** dùng lại định nghĩa `DK_CHO_CHUP_BU` của Phần 2 (ruling 14), câu đếm và câu gác cùng một hằng. Sai thì hai định nghĩa «đơn chờ chụp bù» lệch nhau.
7. **Bất biến lưới cho cấu hình (khuôn `R-PTY-XOA-4`).** Ngoài ba luật trạng thái của kế hoạch Task 5 Bước 3, thêm một luật: không dòng cấu hình con (bảng trỏ tới bốn loại có cột thời điểm tạo) nào tạo **sau** lúc bản ghi gốc vào Thùng rác. Task 5 Bước 3, phá thử. Sai thì một luật kiểm định kỳ thừa — gỡ bằng một lần lưu.
8. **Giữ thứ tự kế hoạch (Task 4 sau Task 2, 3).** Bài quét viết sau mã lọc nên phải phá thử từng bài (kế hoạch Task 4 Bước 3: một route bỏ lọc ⇒ đỏ ⇒ hoàn nguyên). Task 2, 3 vẫn viết bài đỏ trước cho từng điểm lọc họ sửa. Sai thì một route sót lọc chỉ lộ ở Task 4, vẫn trước lệnh nhập.
9. **Chữ mới** (câu 409, câu hộp, nhãn): khai bảng tham chiếu trạng thái «chờ chọn» ngay lần lưu viết chữ đó; gom vào báo cáo cuối cho chủ chọn.

## Việc hoãn — task nhận

| Việc | Task nhận | Đóng ở lần lưu |
|---|---|---|

## Task
