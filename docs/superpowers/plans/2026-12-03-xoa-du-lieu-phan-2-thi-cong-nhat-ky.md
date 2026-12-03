# Xoá hồ sơ và tài khoản (ADR-0238 Phần 2) — sổ điều phối thi công

Sổ sống của lượt thi công (kế hoạch `2026-12-03-xoa-du-lieu-phan-2-ho-so-tai-khoan.md`). Nhánh `claude/xoa-phan-2-ho-so-tai-khoan-d9733c`, cắt từ `74fa214d6` (nhánh kế hoạch `claude/youthful-hertz-bc23c1`). Lời bắt đầu của chủ: «bắt đầu Phần 2», 2026-12-04 06:28 (nguyên văn ở kế hoạch).

## Cổng ADR-0240

- 2026-12-04 ~06:45: `git grep -l stf_role_grant_policy main -- migrations/` không trả tệp nào (`main` = `e6b4bfd7e`) ⇒ **chưa qua cổng**. Migration 0197 của ADR-0240 mới nằm ở bản làm việc chưa lưu của phiên thi công ADR-0240; không nhánh nào có 0197 trở lên đã lưu. Phần 2 dùng **0198**.
- Trước cổng chỉ làm: Task 1; Task 2 phần hàm thuần `src/shared/quyen-xoa.ts`; Task 4 phần tệp quét mới.

## Ruling của người điều phối

1. **Cổng máy chủ của bảng `vc_*`.** Task 1 ghi «không diễn đạt được thì chỉ cổng máy chủ (Task 4)». Task 4 chỉ tạo bài quét; cổng của `van-chuyen` gắn ở Task 6. Đọc là: bài quét ghi Task 4 ghi nhận, Task 6 gắn cổng. Sai thì một bảng `vc_*` thiếu lớp máy chủ tới Task 6; bài quét ghi canh trong lúc đó.
2. **Khoá ngoại tới `staff` ngoài danh sách trigger của Task 1** (ví dụ `orders.staff_id`): bài quét lược đồ của Task 1 phủ mọi khoá ngoại tới `staff`, nên mỗi cột phải có trigger hoặc dòng miễn có lý do; người thi công quyết theo cạnh module có sẵn, không nới hàng rào.
3. **Ai tạo hai cổng ghi `chanGhiHoSoDaXoa`, `chanGhiTaiKhoanDaXoa`.** Kế hoạch không nêu. Tạo ở Task 5 Bước 4 (task đầu tiên gắn cổng; nằm ở `src/index.ts`, vùng chờ cổng ADR-0240). Bài quét ghi của Task 4 thêm nhóm tạm `CHUA_GAN_CONG_HO_SO`, chỉ co lại, rỗng ở cuối Task 6 (khuôn `CHUA_LOC_HO_SO`), để Task 4 xanh khi lưu.
4. **Ba nơi đọc cột `active` mới của `v_pty_party_label`** (kế hoạch mục «Quyết định»): `bil_attribution_ruling_check` và `LINH_GAC` (gộp vào hồ sơ đã xoá) là luật ở cơ sở dữ liệu ⇒ bài canh ở Task 1. `BOOKER_VALUE` ra NULL khi lưu đơn với hồ sơ vừa bị xoá phải thành lỗi, không lặng lẽ mất bên đặt ⇒ mã máy chủ của `orders`, nhận ở **Task 6 Bước 1**.

## Việc hoãn — task nhận

| Việc | Task nhận | Đóng ở lần lưu |
|---|---|---|
| Lưu đơn với hồ sơ người đặt vừa bị xoá báo lỗi (`BOOKER_VALUE` ra NULL), có bài | Task 6 Bước 1 | |
| Tạo `ctx.chanGhiHoSoDaXoa`, `ctx.chanGhiTaiKhoanDaXoa` | Task 5 Bước 4 | |
| Nhóm tạm `CHUA_GAN_CONG_HO_SO` rỗng | Task 6 Bước 3 | |
| Cổng máy chủ cho bảng `vc_*` không đặt được trigger | Task 6 Bước 1 | |
| Dòng bổ sung ADR-0238 cho P2-1, P2-2 | Task 7 Bước 3 | |
| Gỡ va chạm công tắc theo vai | Task 3 Bước 0 | |

## Task

