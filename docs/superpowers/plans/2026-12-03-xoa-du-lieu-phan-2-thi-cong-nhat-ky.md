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

5. **Quét ghi của Task 4 (Bước 2) chờ cổng.** Bộ gom route và bộ bắt «kết quả cổng phải được dùng» của Phần 1 nằm trong `src/route-write-guard.test.ts`, một tệp của vùng mã chung với ADR-0240. Nạp thẳng một tệp bài từ tệp bài khác làm chạy lại cả bài đó (tốn giờ lượt kiểm); chép tay thì trái kế hoạch. Sau cổng: tách hai bộ đó ra một tệp dùng chung rồi viết quét ghi. Trước cổng, Task 4 chỉ làm quét đọc và đo giờ của nó. Sai thì quét ghi trễ một bước; trong lúc đó bài `CONG_DON_DA_XOA` vẫn canh route ghi chạm đơn.

## Việc hoãn — task nhận

| Việc | Task nhận | Đóng ở lần lưu |
|---|---|---|
| Lưu đơn với hồ sơ người đặt vừa bị xoá báo lỗi (`BOOKER_VALUE` ra NULL), có bài | Task 6 Bước 1 | |
| Tạo `ctx.chanGhiHoSoDaXoa`, `ctx.chanGhiTaiKhoanDaXoa` | Task 5 Bước 4 | |
| Nhóm tạm `CHUA_GAN_CONG_HO_SO` rỗng | Task 6 Bước 3 | |
| Cổng máy chủ cho bảng `vc_*` không đặt được trigger | Task 6 Bước 1 | |
| Dòng bổ sung ADR-0238 cho P2-1, P2-2 | Task 7 Bước 3 | |
| Gỡ va chạm công tắc theo vai | Task 3 Bước 0 | |
| Gộp hồ sơ còn sống có quan hệ với hồ sơ đã xoá: báo câu rõ thay vì 410 (Task 1, việc a) | Task 5 Bước 4 | |
| Cổng máy chủ cho câu sửa CSDL không chặn: đặt lại PIN, mở cửa sổ bật lại lớp hai của tài khoản đã xoá, huỷ / giữ chỗ / bỏ giữ lời mời của tổ chức đã xoá (Task 1, việc b) | Task 5 Bước 4 | |
| Chuyển phiếu hỗ trợ cho người đã xoá: cổng máy chủ (Task 1, việc b) | Task 6 Bước 1 | |
| Ghi lần thu có người thu là hồ sơ đã xoá: xem câu chữ từ chối của billing (Task 1, việc c) | Task 6 Bước 1 | |
| Lý do `LY_DO_ANH` của bài Phần 1 thêm ý «ẩn ảnh đã chặn ở trigger N5» (Task 1, việc d) | Task 7 Bước 3 | |
| Quét ghi Task 4 Bước 2 (chờ cổng; ruling 5) | sau cổng, trước Task 5 | |

## Task

### Task 1 — Thùng rác của hồ sơ và tài khoản ở cơ sở dữ liệu

**Khảo sát chuỗi gộp nhiều tầng (Bước 3; ghi 2026-12-04, trước khi viết trigger).** Không có chuỗi gộp nhiều tầng, nên view hồ sơ đã xoá chỉ cần đi một bước: hồ sơ chính và các hồ sơ gộp thẳng vào nó.

- Lý do nằm ở cơ sở dữ liệu: trigger `pty_party_merge_target` (migration 0056) đòi hồ sơ đích chưa gộp vào đâu, và hồ sơ nguồn chưa là đích của hồ sơ nào. Vì vậy khi A đã gộp vào B thì B không gộp tiếp được, và không ai gộp được vào A. `pty_party_merge_set_once` không cho đổi đích sau khi gộp. Bất biến R-PTY-MERGE-1 soát lại điều này trên dữ liệu thật.
- Mã gộp: câu lật `GOP_LAT` cùng lính gác `LINH_GAC` (`src/modules/parties/repository.ts`) chỉ lật một hồ sơ phụ sang một hồ sơ chính đang dùng, chưa gộp. `TAP_HO_SO_TU` của phiếu xoá dữ liệu cá nhân cũng chỉ đi một bước, cùng giả định.
- Dữ liệu thử: dựng cơ sở dữ liệu từ toàn bộ migration tới 0196, gộp A vào B thì được; gộp tiếp B vào C, hay D vào A, đều bị `party_merge_target` từ chối; đếm chuỗi bằng câu của R-PTY-MERGE-1 ra 0. Cơ sở dữ liệu cục bộ của thư mục chính chỉ có tới migration 0007 nên không dùng làm bằng chứng.
- Bài ghim: `src/migrations-thung-rac-ho-so.test.ts` có ca thử gộp ba tầng phải bị chặn. Ai nới trigger 0056 thì bài đỏ, và view `v_pty_party_trash` phải viết lại để đi hết chuỗi.


**Kết quả thi công (2026-12-04).** Migration `0198_thung_rac_ho_so_tai_khoan.sql` và bài `src/migrations-thung-rac-ho-so.test.ts` (21 ca). Đầu migration ghi đủ khảo sát «câu → chặn / miễn / không với tới» và lý do không đặt trigger ở bảng vận chuyển.

- Chạy đỏ trước: bài mới chạy khi chưa có migration thì 19 / 21 ca đỏ vì thiếu bảng, thiếu trigger (hai ca đúng sẵn là ca chuỗi gộp và ca ghim khảo sát câu sửa). Sau khi có migration: 21 / 21 xanh; danh sách bài của Bước 4 cộng ba bài quét lược đồ (`sao-luu`, `don-du-lieu-thu`, `khung-thu-ban-mau`) xanh 703 / 703. Đã thử làm yếu migration chín cách (trả `active` thô, bỏ vế gộp vào hồ sơ đã xoá, bỏ hồ sơ phụ khỏi view, đổi `xoa_tk_sua` sang `UPDATE OF`, bỏ một cột của miễn (c), bỏ miễn (a), bỏ trigger chặn chèn phiên, bỏ N5, miễn (a) không xét người thực hiện): lần nào cũng có ca đỏ, rồi hoàn nguyên.
- Đo (Bước 5, 1 000 hồ sơ, 30 tài khoản, 600 đơn, 20 hồ sơ cùng 3 hồ sơ phụ ở Thùng rác; máy dùng chung nên số dao động): câu nền `getActiveStaff` (`find_by_id`) khoảng 0,5 ms cả trước lẫn sau; danh sách 500 đơn khoảng 4 ms cả trước lẫn sau; danh sách hồ sơ 200 dòng 1,6–2,2 ms sau (trước 1,3–2,0 ms). Hai câu đầu không đọc cột `active` nên SQLite bỏ hẳn phần tính Thùng rác; câu danh sách hồ sơ dựng tập hồ sơ đã xoá đúng một lần (kế hoạch truy vấn ghi `LIST SUBQUERY` rồi `REUSE LIST SUBQUERY`, không phải câu con tương quan) và dùng chỉ mục một phần `pty_party_trash_open_uq`. Trước 0198 câu nền mỗi yêu cầu đã dựng toàn bộ view nhãn hồ sơ (`MATERIALIZE v_pty_party_label`, quét cả bảng hồ sơ); 0198 không làm việc đó nặng thêm.
- Chỗ dễ vướng 1 (lô phiếu xoá dữ liệu cá nhân trên hồ sơ gắn tài khoản): đã kiểm, không vướng trigger tài khoản. Lô thực hiện chỉ sửa bảng `pty_*`, chèn `pty_verification`, làm rỗng IP / trình duyệt của `aut_session` (câu sửa, không chèn) và gỡ ảnh bàn giao theo phiếu (không đổi `hidden_at`); không câu nào đổi `staff.phone`, `staff.party_id` hay chèn vào `stf_*`, `aut_*`. Bài chạy đúng lô của route trên hồ sơ gắn tài khoản, cả hồ sơ lẫn tài khoản ở Thùng rác, có hồ sơ phụ: chạy trọn.
- Chỗ dễ vướng 2 (số migration nhảy từ 0196 sang 0198): không vướng. Không bài hay kịch bản nào đòi số liên tiếp: `scripts/d1-tam.mjs` chỉ sắp tên tệp, `scripts/release-lib.mjs` so tệp mới với `origin/main`, wrangler theo dõi theo tên, các bài migration tìm tệp theo đuôi tên, bản mẫu dùng thử đếm SỐ TỆP (`soMigrationCuaMa`).
- Lô / vòng lặp ghi nhiều bản ghi (bài học A1 của Phần 1): đã kiểm, không lô nào của người còn sống vướng bản ghi đã xoá; chi tiết ở đầu migration. Riêng lô xác nhận đơn chép bên cung ứng của mọi điều khoản còn hiệu lực, nên dựa vào điều kiện Xoá của Task 2 (còn điều khoản thương mại hiệu lực thì không xoá được).
- Việc hoãn đề nghị thêm vào bảng (người điều phối chuyển lên): (a) lô gộp một hồ sơ còn sống có quan hệ với hồ sơ đã xoá đổ ở trigger, nên route gộp nên báo câu rõ thay vì 410 — Task 5 Bước 4; (b) các câu sửa không bị chặn ở cơ sở dữ liệu nên cần cổng máy chủ: đặt lại PIN, mở cửa sổ bật lại lớp hai của tài khoản đã xoá, huỷ / giữ chỗ / bỏ giữ lời mời của tổ chức đã xoá, chuyển phiếu hỗ trợ cho người đã xoá — Task 5 Bước 4 (riêng phiếu hỗ trợ: Task 6 Bước 1); (c) ghi lần thu có người thu là hồ sơ đã xoá bị máy chủ từ chối với câu «Không tìm thấy người thu tiền (hồ sơ đang hoạt động)» (billing đọc cột `active`) — Task 6 Bước 1 xem câu chữ; (d) lý do «không chặn sửa» của ảnh bàn giao trong bài Phần 1 (`LY_DO_ANH`) nay thiếu ý «ẩn ảnh đã chặn ở trigger N5» — Task 7 Bước 3.
