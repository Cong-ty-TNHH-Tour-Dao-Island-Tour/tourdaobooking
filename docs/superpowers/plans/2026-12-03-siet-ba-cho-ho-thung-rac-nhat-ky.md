# Siết ba chỗ hở nhỏ của hàng rào Thùng rác (ADR-0238 Phần 1) — sổ thi công 2026-12-03

Hồ sơ có ngày: viết xong là đóng băng. Nguồn việc: ba điểm nhỏ của người kiểm độc lập ADR-0238 Phần 1 (02/12). Nhánh `claude/trusting-mcnulty-82503e`, nền `17674a45e`.

| Mục | Lần lưu | Kết quả |
|---|---|---|
| 1. Bài tĩnh `CONG_DON_DA_XOA`: `await chanGhiDonDaXoa(id);` đứng trơ | `a28b1fdfa` | Không còn tính là qua cổng. Quan sát chặn thật: phá `PUT /api/orders/:id/booker`, bộ cũ xanh, bộ mới đỏ «CHƯA XẾP NHÓM» |
| 3. `merge/preview` đếm đơn đã xoá | `110fdaaa0` | `donDoi`, `donGiu` bỏ đơn đã xoá; `dongNoGiu` giữ (xem ruling 1) |
| 2. Route POST đọc vào bài quét | `5d6f61271` | Bài quét lấy thẳng nhóm `CHI_DOC`; thêm hàng rào H8 và hai danh sách `TRA_MA_DON`, `TRA_DON_CON_LO` |

## Ruling

1. **`dongNoGiu` không lọc**, khác chữ của bản giao việc («donDoi / donGiu / dongNoGiu»). Đó là số dòng của sổ: ADR-0165 Đ2 «số tính từ đơn thì lọc, số tính từ sổ thì giữ», ADR-0164 Đ3 «Sổ công nợ không bị lọc dòng», ADR-0068 dùng số này để báo trước dòng nợ nằm lại. Người kiểm độc lập xác nhận viện dẫn đúng.
2. **Không sửa nghĩa `doi`, `giuDaGiao`, `giuDaHuy`**: luật phiếu xoá dữ liệu cá nhân (`giuTen`, `xetXuLyPhieuXoa`) và nhật ký gộp dùng chúng. Thêm hai số chỉ để hiện: `doiConSong`, `giuConSong`.
3. **`POST /api/tro-ly/hoi` rời nhóm «chỉ đọc»**: route này có ghi lượt hỏi. Không đọc đơn.
4. **H8 làm thêm ngoài chữ của bản giao**: danh sách khai tay không có máy canh thì lại dựa vào kỷ luật. Giới hạn ghi ở `docs/SO-HANG-RAO.md`.

## Còn mở (chưa sửa, ngoài ba mục; nhờ chủ dự án quyết)

- `POST /api/parties/:id/roles/:rid/end`: câu chặn gỡ vai cuối nêu **mã đơn nháp đã xoá**, và nháp đã xoá vẫn **chặn** gỡ vai. Bỏ ra là đổi luật chặn.
- `POST /api/catalog/ngung-ban-ngay`: `soDonDaXacNhan` vẫn đếm đơn đã xoá (chỉ một con số).
- Điểm nhỏ người kiểm nêu: bảng xem trước gộp nói «2 đơn đổi người đặt» còn nhật ký gộp ghi 4 (có cả đơn đã xoá). Có chủ ý.
- Cùng kiểu hở `await` đứng trơ ở `isGuardedBody`: không sửa, ngoài đề bài.

## Kiểm

- `npm run typecheck`: 0 lỗi. `npm run test:e2e -- gop-ho-so`: 4/4.
- `npm test` trên đúng mã của `5d6f61271`: 10.970 bài, 10.966 đạt, 0 đỏ, 4 «todo» chờ chủ có từ trước (thoát 0). Chạy lại khi máy rảnh: 10.970 bài, 0 đỏ, cùng 4 «todo», bài đo giờ hook đạt (thoát 0).
- Người kiểm độc lập (trợ lý `nguoi-kiem-doc-lap`, 03/12): **ĐẠT cả ba mục**, không có phát hiện nặng. Lần `npm test` của người kiểm thoát khác 0 vì 9 tệp quá 600 giây lúc máy tải cao; chạy riêng thì `thung-rac-quet-duong-doc-1`, `-2`, `muc-hien-mo-duoc-1` đến `-4` đạt; tệp `-6` đỏ một bài đúng lúc bản sao của người kiểm bị dọn (tệp `-7`, `-8` thoát ngay sau đó; không có câu lỗi để đọc). Người thi công chạy riêng `-6`: 12/12; cả tám tệp đạt trong hai lượt đủ bộ ở trên.
- Chưa kiểm: bấm thử trên bản chạy thật; e2e đủ bộ.

## Phát hành

Mã máy chủ đổi (`src/modules/orders`, `src/modules/parties`, `src/shared`): **cần triển khai** và cần một mục nhật ký phiên bản (bước A.0). Không migration, không đổi quyền, không đổi luồng đăng nhập, không đổi giao diện (`web/`). Nhánh này chưa thêm mục nhật ký, để phiên ghép đặt số.
