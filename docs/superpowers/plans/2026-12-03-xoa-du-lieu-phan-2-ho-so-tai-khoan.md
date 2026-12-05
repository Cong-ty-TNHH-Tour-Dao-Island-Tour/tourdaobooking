# Kế hoạch thi công: nút «Xoá» và «Thùng rác», Phần 2 — hồ sơ và tài khoản (ADR-0238)

> **Cho người thi công:** dùng `superpowers:subagent-driven-development`, làm từng task, đánh dấu `- [ ]`. Sổ điều phối riêng: `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-thi-cong-nhat-ky.md`.

**Mục tiêu:** người có «Quyền xoá» xoá được hồ sơ khách / đại lý / đối tác và tài khoản trong phạm vi mình quản lý; bản ghi rời mọi danh sách, ô chọn, số đếm, màn chi tiết; chỉ Toàn quyền thấy ở «Thùng rác» và «Khôi phục».

**Đặc tả:** ADR-0238 (accepted 2026-12-01, kèm «Bổ sung sau duyệt») và phần giữ nguyên của ADR-0164 Đ2–Đ5, ADR-0165 Đ1–Đ4. **Kiểm kê mã** (2026-12-03, lần lưu `17674a45e`): `dot-1-phan-2-kiem-ke.md` ở thư mục ghi chú chung của nhóm phiên — đọc trước khi làm, không chép vào kho (kho công khai). **Khuôn:** mã Phần 1 đã chạy thật ở 3.62 (`migrations/0196_*`, `src/modules/orders/thung-rac-*.ts`, `tests/audit/thung-rac-*.mjs`, `web/thung-rac.ts`).

**Xây trên lỗ đang hở: HC-5.19** — chủ cho phép xây cả bốn nhóm bản ghi (`docs/quyen-hoan.json`, khoá `xay_tren_cho_phep_adr_0238`); điều kiện phát hành sau diễn tập đã thoả 2026-12-03 (khoá `dien_tap_2026_12_03`).

**Kernel 18:** chạm dòng 2 (tra trùng không thấy hồ sơ đã xoá), 4 (quyền), 5 (vòng đời), 12 (nhật ký). Không dòng nào đổi trạng thái; sửa cột chi tiết ở Task 7.

**Đối chiếu:** Oracle — nhân sự nghỉ việc được đặt ngày hết hiệu lực, chứng từ cũ vẫn mang tên người làm (theo hiểu biết chung, chưa tra tài liệu cụ thể); MWG T3 — chặn tại nguồn bằng trigger. Chọn: dấu đã xoá ở bảng riêng của module chủ, tên trên chứng từ cũ giữ nguyên (chủ chọn 2026-12-03, P2-1).

## Chủ trả lời ba câu (2026-12-03)

Chủ gõ ở phiên chính («Thiết kế quản lý dữ liệu toàn hệ thống») ngày 2026-12-03 lúc 18:17, nguyên văn: «báo phiên Đợt 1: theo khuyến nghị cả ba câu»; chuyển sang phiên này **qua phiên chính**, người lập kế hoạch đã đối chiếu với bản ghi của phiên chính. Ba câu là P2-1, P2-2, P3-1, chọn đúng khuyến nghị:

- **P2-1:** xoá được nhân viên từng lập đơn khi không còn việc dở; tên vẫn hiện trên đơn cũ, sổ tiền, phiếu hỗ trợ, chuyến đã chạy (ngoại lệ có tên của ADR-0238 Đ1, tiêu chí 4).
- **P2-2:** đại lý, đối tác còn thoả thuận thương mại đang hiệu lực hoặc sắp áp thì phải đóng trước rồi mới xoá được; vai, liên hệ, giấy tờ, nhóm hỗ trợ để nguyên.
- **P3-1:** khôi phục dịch vụ lấy giá đang có trên Google Sheet, vẫn ngừng bán.

**Lời bắt đầu thi công:** chủ gõ trực tiếp ở phiên lập kế hoạch này ngày 2026-12-04 lúc 06:28, nguyên văn: «bắt đầu Phần 2». Lúc đó ADR-0240 đã duyệt nhưng chưa vào `main`, nên thi công theo cổng ở mục dưới. Dòng «Bổ sung sau duyệt» của ADR-0238 cho ba điểm này: task ghi nhận ở mục «Việc hoãn có người nhận».

## Thứ tự với ADR-0240 (đã duyệt 2026-12-04)

ADR-0240 («Quyền xoá» cấp theo vai trò; trang «Thùng rác» đổi tên «Dữ liệu đã xoá») **accepted 2026-12-04**: `docs/adr/ADR-0240-quyen-xoa-theo-vai-tro-va-ten-du-lieu-da-xoa.md`, đặc tả thi công `docs/superpowers/specs/2026-12-03-quyen-xoa-theo-vai-tro.md` (nhánh `claude/quyen-xoa-theo-vai-tro`, lần lưu `18f785076` lúc ghi dòng này). Đặc tả mục 8: ADR-0240 làm **trước**, không làm song song trong vùng mã chung. Ngày 2026-12-04 sáng, phiên «Audit giao diện Tour đảo Booking» đang thi công ADR-0240 và giữ số migration **0197**. Vì vậy **ADR-0240 vào `main` trước, Phần 2 vào sau, và Phần 2 nhận mọi việc của «bên vào sau»**.

**Cổng ADR-0240** (máy kiểm được): `git grep -l stf_role_grant_policy main -- migrations/` trả ra một tệp. Chỉ có tệp ADR trên `main` thì **chưa** qua cổng, vì tài liệu có khi vào trước mã. Chỉ gộp `main`; **không** gộp nhánh `claude/quyen-xoa-theo-vai-tro` hay nhánh của phiên Audit (mã chưa kiểm xong).

- **Được làm trước cổng:** Task 1 (migration, trigger, view, tệp bài mới; dòng thêm vào `docs/data-dictionary.json` thì gỡ xung đột lúc gộp); Task 2 **chỉ** hàm thuần ở `src/shared/quyen-xoa.ts` và bài của nó; Task 4 **chỉ** các tệp quét mới.
- **Phải chờ cổng:** mọi sửa vào tệp ở điểm 4 dưới đây (trừ dòng thêm vào `data-dictionary.json`); phần còn lại của Task 2; **toàn bộ Task 3** (khôi phục tài khoản cần hàm L1 của ADR-0240); Task 5, Task 6, Task 7.
- Tới cổng mà ADR-0240 chưa vào `main`: lưu phần đã làm, ghi sổ điều phối, **kết thúc lượt** bằng một dòng báo «đã tới cổng ADR-0240, chờ». Không làm tiếp phần chờ cổng.
- Qua cổng: `git merge main` vào nhánh thi công, chạy lại bài của Task 1, 2, 4 đã có, rồi mới làm tiếp.

1. **Va chạm nặng — công tắc theo vai (Phần 2 nhận, Task 3 Bước 0).** Đặc tả ADR-0240 L2 tính lại quyền của **mọi tài khoản có vai, kể cả đang ngưng** và ghi dòng `stf_permission` mới trong một lô. Phần 2 đặt trigger chặn chèn `stf_permission` cho tài khoản ở Thùng rác ⇒ chỉ cần **một** tài khoản đã xoá còn mang vai mà công tắc sắp **cho thêm** quyền là cả lô đổ, Toàn quyền không bật được công tắc (tắt thì chỉ đóng dòng nên không vướng). Cách gỡ: L2, L3 và bất biến `R-STF-XOA-2` của ADR-0240 **bỏ qua tài khoản ở Thùng rác** (đặc tả ADR-0240 mục 8: L2, L3 và câu chốt dùng chung **một câu chọn tài khoản**, sửa đúng câu đó); lệnh «Khôi phục» tài khoản **tính lại `DATA_TRASH` theo hàm L1 trong cùng lô**, không giữ quyền của lúc xoá; câu chốt L6 tính cả trạng thái Thùng rác.
2. **Tên.** Chữ người dùng thấy là **«Dữ liệu đã xoá»** (ADR-0240 Đ7), lấy từ bảng tham chiếu, không viết cứng; đặc tả ADR-0240 mục 5 có bài quét chữ. Trang nằm ở nhóm «Tài khoản & an toàn» (Đ6). Mã máy (`/thung-rac`, `data.trash`, `*_trash`, tên tệp) giữ nguyên. Chữ «Thùng rác» còn lại trong kế hoạch này là tên khái niệm khi soạn, không phải chữ giao diện.
3. **Khối «Người giữ Quyền xoá»** ở Quản lý tài khoản (`web/staff.ts`), không còn ở `web/thung-rac.ts` (Đ6). Việc «bỏ người đã xoá khỏi danh sách này» (Task 5 Bước 2) áp ở chỗ mới.
4. **Vùng mã chung:** `src/shared/roles.ts`, `src/modules/staff/index.ts` và `repository.ts`, `src/modules/accounts/index.ts`, `web/staff.ts`, `web/role-picker.ts`, `web/thung-rac.ts`, `scripts/audit-checks.mjs`, `src/route-write-guard.test.ts`, `src/shared/bang-tham-chieu*.ts`, `docs/data-dictionary.json`, `docs/SO-HANG-RAO.md`.
5. **Số và mã.** ADR-0240 giữ migration 0197 và mã bất biến `R-STF-XOA-2`. Phần 2 dùng **0198** (kiểm lại trên mọi nhánh và mọi bản làm việc lúc viết tệp), bất biến tài khoản mang tên riêng `R-STF-DAXOA-1..3` (Task 7).
6. **Trần gói và lượt kiểm sau cổng.** ADR-0240 đổi chữ menu nên có thể đổi trần gói trang Đơn hàng: sau cổng dùng `TRAN_ORDERS` đang có trên `main`, không dùng số 120.479 ở dưới. Nền 30 giây của lượt kiểm GitHub đo lại trên `main` **sau** khi ADR-0240 vào, để Phần 2 không gánh bài của ADR-0240 và cũng không giấu bài của mình.

## Việc hoãn có người nhận

- Dòng bổ sung ADR-0238 cho P2-1 và P2-2 — **Task 7 Bước 3** (Phần 2); cho P3-1 — **Task 5 Bước 4** (Phần 3). Chép nguyên văn lời chủ ở mục «Chủ trả lời ba câu»; sửa bằng công cụ sửa tệp để chủ được hỏi.
- Va chạm với công tắc theo vai (mục ADR-0240, điểm 1) — **Task 3 Bước 0** (Phần 2), sau cổng.
- Kiểm chuỗi gộp nhiều tầng (A vào B, B vào C) của view hồ sơ đã gộp — **Task 1 Bước 3**, làm **trước** khi viết trigger; ghi kết quả vào sổ điều phối.

## Lời chủ 2026-12-03 về hộp «Xoá» (thắng mọi chỗ ghi khác trong kế hoạch và trong lời giao phiên)

Chủ gõ trực tiếp ở phiên thi công serene-wilbur, nguyên văn: «theo khuyến nghị cả ba câu, đồng thời trong thao tác Xóa bản ghi, không cần ghi những dòng kiểu "Đơn sẽ biến khỏi mọi màn hình, kể cả với bạn. Toàn quyền vẫn khôi phục được đơn này ở trang Thùng rác. " Chỉ cần hỏi đơn giản là : Bạn có chắc chắn muốn xóa hay không, đây là thao tác không thể đảo ngược? đồng thời không bắt buộc ghi lý do xóa». «Cả ba câu» ở đó là ba điều của Phần 1 (gỡ vai cuối, số đơn khi ngừng bán theo ngày, chữ khi gộp hồ sơ), **không phải** P2-1, P2-2, P3-1.

- Hộp «Xoá» của **mọi loại bản ghi** chỉ có câu `CAU_HOI_XOA` (`src/shared/thung-rac.ts`), ô lý do không bắt buộc (`batBuocLyDo: false`), không thêm câu riêng cho từng loại. Hộp đã chốt chữ, không trình chọn nữa.
- Lý do **xoá** kiểm bằng `kiemLyDoTuyChon` (vẫn chặn SĐT, email, mã vé); lý do **khôi phục** vẫn bắt buộc, `kiemLyDoXoa`.
- Cột `reason` của các bảng Thùng rác mới nhận NULL: `CHECK (reason IS NULL OR length(trim(reason)) > 0)`; màn Thùng rác hiện `CHU_KHONG_NEU_LY_DO` khi NULL; nhật ký ghi `lyDoXoaDeLuu`.
- Các hằng và hàm trên **đã có trên `main`** (3.64), dòng bổ sung ADR-0238 về hộp và lý do cũng vậy; dùng lại, không viết bản thứ hai.

## Ràng buộc chung

- Mọi ràng buộc của kế hoạch Phần 1 (mục «Ràng buộc chung») giữ nguyên: chữ tiếng Việt có dấu, không lộ mã thô, không xoá cứng, nhật ký không mang tên / SĐT / email / MST, bài đỏ trước, xanh khi lưu, bộ kiểm dài chạy **một lần** ở Task 7, không push, không nhập vào `main`, không deploy.
- Số migration: **0198** (ADR-0240 giữ 0197); kiểm lại số lớn nhất trên mọi nhánh và mọi bản làm việc lúc viết tệp, trùng thì lấy số kế tiếp và sửa mọi chỗ ghi «0198» dưới đây.
- **Trần gói trang Đơn hàng dư 0 byte** (120.479 / 120.479 trên `e6b4bfd7e`; sau cổng ADR-0240 dùng số trên `main`, mục ADR-0240 điểm 6). Không sửa `src/shared/permissions.ts`, `src/shared/muc-giao-dien.ts` (nằm trong gói này). `src/goi-trang-nhe.test.ts` đỏ ⇒ dừng, báo số byte, chờ chủ.
- **Lượt kiểm GitHub.** Nền 2026-12-03: lượt thật trên `e6b4bfd7e` mất **7:56**, dài nhất là đo khung, phần `npm test` dài nhất khoảng 278 giây; mốc «6 phút» cũ đã vượt **trước** Phần 2 và chủ chưa chọn hướng rút thêm. Điều kiện dừng và trình chủ: một phần `npm test` ước > 6 phút, hoặc Phần 2 làm cả lượt dài thêm hơn **30 giây** so với nền (nền đo lại sau cổng ADR-0240, mục ADR-0240 điểm 6). Không thêm màn đo khung nếu tránh được. Đo ở Task 4 và Task 7 theo cách Phần 1 đã ghi.
- **Không nới hàng rào:** `ALLOWED_EDGES`, `VIEW_CHO_TRIGGER_VC`, `LEGACY_TABLES`, danh sách miễn của Phần 1 (`TRAN_MIEN` = 34). Cần nới ⇒ dừng, trình chủ.
- Tên trigger **không** bắt đầu bằng `staff_` hay `stf_` (`src/migrations-n1.test.ts`): dùng tiền tố `xoa_tk_` cho tài khoản, `xoa_hs_` cho hồ sơ — kể cả trigger của chính bảng `stf_staff_trash`.
- `getActiveStaff` và câu nền mỗi yêu cầu giữ đúng ba câu (`src/modules/auth/nen-moi-yeu-cau.test.ts`): **không** thêm câu đọc; cửa đăng nhập đóng nhờ `staff.active = 0`.
- **Việc hoãn:** task nào dời một việc sang task khác thì ghi ở sổ điều phối «việc — task nhận», và task nhận chỉ đóng khi có lần lưu đóng việc đó. Bài học Phần 1: lỗ «sửa dòng con của đơn đã xoá» lọt vì một việc hoãn không ai nhận.

## Trọng tâm soát (ca đặc tả ngầm đòi mà dễ sót)

1. **Tài khoản duyệt từ phiếu đăng ký, chưa kích hoạt** (`active = 0`) bị xoá rồi bấm đường dẫn kích hoạt → bị từ chối, không bật lại (`SET_PIN_ACTIVATE`). Bài ở Task 2 và Task 3.
2. **Toàn quyền cuối cùng**: hai Toàn quyền xoá lẫn nhau cùng lúc → đúng một lệnh thắng, luôn còn ít nhất một Toàn quyền đang hoạt động. Bài ở Task 3.
3. **Người đang mở màn hình lúc bị xoá**: lần gọi kế tiếp bị đăng xuất, không 500; không gửi tin đẩy nào cho máy của người đó sau khi xoá. Bài ở Task 3.
4. **Phiếu xoá dữ liệu cá nhân (HC 5.24) của hồ sơ đang ở Thùng rác** vẫn xem, quyết và thực hiện được trọn lô. Bài ở Task 2 và Task 5.
5. **Xoá rồi khôi phục một tài khoản có hồ sơ**: hồ sơ trở lại y nguyên, tài khoản vẫn **ngưng**, mở lại bằng nút có sẵn thì đăng nhập được. Bài ở Task 3.

## Quyết định

**Chủ đã trả lời 2026-12-03 (chọn khuyến nghị; nguyên văn ở mục trên):**

- **P2-1 — Nhân viên từng lập đơn có xoá được không, và tên trên chứng từ cũ ra sao.** Khuyến nghị: xoá được khi không còn việc dở; **tên vẫn hiện trên dòng lịch sử** (đơn cũ, sổ tiền, phiếu hỗ trợ, chuyến đã chạy) vì đó là dấu vết ai đã làm. Đây là **ngoại lệ có tên** của ADR-0238 Đ1 và tiêu chí 4, cần dòng bổ sung ở ADR. Danh sách «việc dở» và `NGOAI_LE_CO_CHU_Y_HO_SO` để thành hàm, danh sách riêng.
- **P2-2 — Cái gì chặn xoá hồ sơ, cái gì để nguyên.** ADR-0164 Đ2 chỉ nêu đơn và số dư; Đ4 đòi «không dòng còn hiệu lực trỏ tới bản ghi đã ẩn». Khuyến nghị: thoả thuận thương mại còn hiệu lực thì **chặn** (siết thêm Đ2); vai, liên hệ, giấy tờ, nhóm hỗ trợ thì **để nguyên** để khôi phục y nguyên (hiểu hẹp Đ4 như chủ chọn ở C3 cho đơn).

**Người lập kế hoạch quyết** (đảo ngược được, đã ghi để soát):

- **Tập hồ sơ.** «Hồ sơ» trong mọi điều kiện, cổng đọc, cổng ghi và trigger dưới đây = hồ sơ đó **và mọi hồ sơ phụ đã gộp vào nó** (`merged_into_id`, khuôn `TAP_HO_SO_TU` của `parties`). Lý do: gộp hồ sơ không dời đơn đã giao, đơn đã huỷ và số dư của hồ sơ phụ.
- **Hồ sơ không bị sửa dòng nào.** `pty_party.active` giữ nguyên (tiêu chí 7). View `v_pty_party_label` tạo lại, **đúng năm cột cũ đúng thứ tự** (cột bị ghim), chỉ đổi cách tính `active`: bằng 0 khi hồ sơ có dòng mở ở Thùng rác. **Không lọc dòng** của view nhãn nào: nhiều câu nối trong (INNER JOIN), lọc là mất cả đơn. Đây là đổi nghĩa một cột của hợp đồng giữa các module, nên Task 1 lập **danh sách mọi người đọc cột `active`** của view (trigger và câu SQL) kèm hệ quả; đã biết: (1) `bil_attribution_ruling_check` đòi bên chịu `active = 1` ⇒ không phân định **mới** lên hồ sơ đã xoá (đúng ý: không dòng mới trỏ bản ghi đã xoá; hồ sơ còn số dư thì không xoá được); (2) `DOI_NGUOI_DAT` đọc view còn `LINH_GAC` đọc `pty_party.active` thô ⇒ `LINH_GAC` phải xét thêm Thùng rác của **cả hai** hồ sơ, không thì gộp vào hồ sơ đã xoá lật hồ sơ phụ mà không dời đơn; (3) `BOOKER_VALUE` ra NULL ⇒ lưu đơn với hồ sơ vừa bị xoá phải báo lỗi, không được lặng lẽ mất bên đặt. Mỗi mục một bài canh.
- **Tài khoản thì máy tự ngưng** (`staff.active = 0`, đóng phiên, gỡ Face ID, thu hồi máy tin, tắt tin đẩy — ADR-0164 Đ2). Khôi phục không bật lại.
- **Một lệnh cho tài khoản và hồ sơ của nó.** Hồ sơ gắn tài khoản chỉ xoá qua lệnh xoá tài khoản: một lô, hai dòng Thùng rác (`stf_staff_trash`, `pty_party_trash` với `nguon = 'TAI_KHOAN'`); khôi phục cũng một lô. `POST /api/parties/:id/xoa` với hồ sơ gắn tài khoản ⇒ 409, câu dẫn sang màn tài khoản.
- **Nhật ký** dùng `staff_trashed` / `staff_restored` / `party_trashed` / `party_restored`. **Không** ghi `staff_suspended`: hành động đó sinh tin «ngưng tài khoản giữ tiền» nêu tên, trái ADR-0238 Đ6. Task 3 kiểm mọi nơi đọc `staff_suspended` không cần dòng này.
- **«Đơn gắn với hồ sơ»** (ADR-0164 Đ2) = đơn **chưa xoá** mà hồ sơ đứng ở `orders.booker_party_id`, `acting_party_id`, `sales_invitee_party_id` hoặc một trong ba cột hồ sơ của `ord_service_terms`. Áp cho cả hồ sơ gắn tài khoản. Câu chặn nói số đơn: «Còn N đơn chưa xoá».
- **«Không còn số dư»** xét **mọi cặp nợ** có hồ sơ, không chỉ cặp với công ty chủ, cộng `conNoTraSau`. Một hàm ở `billing`.
- **Việc dở của tài khoản** (chặn xoá, 409 nói rõ vướng gì): đơn nháp / chờ xác nhận / đã xác nhận chưa giao xong do người đó **lập** hoặc **đang phụ trách** (kể cả Bán hàng phụ trách); chuyến PLANNED / RUNNING có người đó lái, đi kèm hoặc là chủ xe; phiếu hỗ trợ đang giữ chưa đóng; là **người quản lý duy nhất** của một tổ chức đang mở; phiếu đăng ký chờ duyệt trỏ tới hồ sơ. Hồ sơ không tài khoản: cùng danh sách, bỏ phần người lập và phiếu hỗ trợ; thêm «còn đứng tên xe đang dùng».
- **Thoả thuận thương mại còn hiệu lực hoặc sắp áp thì chặn xoá** (siết thêm so với ADR-0164 Đ2, theo tinh thần Đ4 «không dòng còn hiệu lực trỏ tới bản ghi đã xoá»): điều khoản cung ứng (`prc_supply_term`, cả hai cột hồ sơ), mức hoa hồng riêng (`prc_commission_rule.target_party_id`), cấp riêng (`prc_party_tier`), hạn mức Trả sau mở. Câu 409 nêu từng thứ và màn để đóng; Task 2 kiểm mỗi thứ **có đường đóng thật** trên giao diện — thứ nào không có thì không chặn bằng nó, để nguyên và lọc đọc, ghi vào sổ. Lý do: `DK_NGAY` lấy mọi điều khoản còn hiệu lực, lúc xác nhận đơn chép tên hồ sơ vào `ord_service_terms`; để nguyên thì trigger chặn chèn làm **hỏng việc xác nhận đơn của người khác**.
- **Để nguyên** (khôi phục y nguyên, theo cách hiểu hẹp chủ chọn ở C3): vai hồ sơ đang mở, liên hệ, giấy tờ, tư cách thành viên nhóm hỗ trợ. Chúng biến khỏi màn hình nhờ lọc đọc.
- **Không xoá được:** chính mình; Toàn quyền cuối cùng đang hoạt động; hồ sơ công ty chủ; hồ sơ **đã gộp** vào hồ sơ khác (409 `da_gop`, câu có sẵn). Hồ sơ chính đang có hồ sơ phụ gộp vào thì xoá được nếu **cả tập** đủ điều kiện; mở đường dẫn hồ sơ phụ của hồ sơ đã xoá cũng ra 410 theo luật dưới.
- **410 hay 404:** cùng luật Câu 3 của Phần 1: 410 «Dữ liệu này đã bị xoá» chỉ cho ghế từng xem được bản ghi, xét sau mọi cổng xem; ghế khác giữ 403 / 404 cũ.
- **Số đăng nhập của tài khoản đã xoá vẫn giữ chỗ** (`staff.phone` duy nhất; ADR-0164 «Hệ quả»): tạo trùng vẫn nhận câu có sẵn; không đổi chữ. Số giấy tờ của hồ sơ không giữ chỗ: tra trùng không thấy hồ sơ đã xoá.
- **Trả lời khi đăng nhập và khi kích hoạt** của tài khoản đã xoá giống hệt tài khoản ngưng / phiếu không kích hoạt được (`KHONG_CHO_KICH_HOAT`; `loiLoKichHoat` dịch `da_xoa:` sang câu đó) — không 410, không ai dò được.
- **N5 của Phần 1** (ẩn ảnh bàn giao của đơn đã xoá mới chặn ở máy chủ) nhận vào Task 1: trigger chỉ theo cột `hidden_at`.

---

### Task 1: Thùng rác của hồ sơ và tài khoản ở cơ sở dữ liệu

**Tệp:** tạo `migrations/0198_thung_rac_ho_so_tai_khoan.sql`, `src/migrations-thung-rac-ho-so.test.ts`; sửa `docs/data-dictionary.json` rồi `npm run dict`.

**Tạo ra:**
- `pty_party_trash`, `stf_staff_trash`: đủ cột như `ord_order_trash` (thay `order_id` bằng `party_id REFERENCES pty_party(id)` / `staff_id REFERENCES staff(id)`; `reason` nhận NULL); `pty_party_trash` thêm `nguon TEXT NOT NULL CHECK (nguon IN ('HO_SO','TAI_KHOAN'))`. Chỉ mục duy nhất một phần trên dòng mở. Hai trigger mỗi bảng (không xoá dòng; khôi phục đúng một lần), lời báo `thung_rac:`.
- View `v_stf_staff_trash(staff_id, deleted_at)` = dòng mở. View `v_pty_party_trash(party_id, deleted_at)` = dòng mở **cộng mọi hồ sơ phụ** có `merged_into_id` trỏ tới hồ sơ của dòng mở (tập hồ sơ nằm ngay trong view). Mọi trigger (chặn chèn, chặn sửa bảng `pty_*`) và cột `active` của `v_pty_party_label` chỉ hỏi view này, nên hồ sơ phụ bị chặn và tính `active = 0` như hồ sơ chính. Bài đỏ: chèn dòng trỏ hồ sơ phụ, sửa liên hệ của hồ sơ phụ ⇒ `da_xoa:`. Kiểm có chuỗi gộp nhiều tầng không (A vào B, B vào C); có thì view đi hết chuỗi.
- `v_pty_party_label` tạo lại như mục Quyết định.
- **Trigger chặn chèn** `xoa_hs_<bảng>` (`BEFORE INSERT`, `da_xoa:`) ở mọi bảng có cột trỏ `pty_party` theo danh sách «nên chặn» của bản kiểm kê mục 2, module nào có cạnh tới `parties` thì đọc `v_pty_party_trash`. Miễn có tên: bảng sổ tiền (ADR-0165 Đ3), nhật ký, cột dấu vết ai làm, chính hai bảng Thùng rác. Bảng `vc_*` **không** đọc view mới; chỉ dùng view đã có trong `VIEW_CHO_TRIGGER_VC`, không diễn đạt được thì chỉ cổng máy chủ (Task 4), ghi lý do ở đầu migration.
- **Trigger chặn sửa** `xoa_hs_sua_<bảng>` (`BEFORE UPDATE`) trên `pty_party` và mọi bảng `pty_*` con mang nội dung hồ sơ. Miễn **đúng ba hình**: (a) lô thực hiện phiếu xoá dữ liệu cá nhân — có dòng `pty_erasure_request` của tập hồ sơ với `status = 'DA_THUC_HIEN'`, `decided_at = NEW.updated_at`, `decided_by = NEW.updated_by` (khuôn `DA_THANG_XOA`); (b) **câu chèn** `pty_verification` của cùng lô (`AN_DANH_XAC_MINH_LAI`), so `created_at` / `created_by` như trên; (c) dọn kho tệp **sau lô và bằng Cron**: `PURGE_TEP` và `MARK_TEP_R2_DELETED` — chỉ `pty_attachment`, chỉ đổi `purged_at` (từ NULL), `r2_deleted_at`, `updated_at`, `updated_by` và các cột mà hai câu đó thật sự đặt. Trigger chặn cả lệnh **chuyển dòng sống sang** hồ sơ đã xoá: `pty_party.merged_into_id`, `staff.party_id`. Bảng không có dấu thời gian ⇒ tìm dấu tương đương và ghi lý do; không tìm được thì dừng, hỏi phiên lập kế hoạch.
- **Tài khoản:** `xoa_tk_khong_mo_lai` (`BEFORE UPDATE OF active ON staff WHEN NEW.active = 1`), `xoa_tk_sua` (`WHEN NEW.phone IS NOT OLD.phone OR NEW.party_id IS NOT OLD.party_id` — **so giá trị**, vì `UPDATE_STAFF` luôn nêu `phone` trong vế SET và `UPDATE OF` sẽ bắn cả khi không đổi, làm đổ chính lô xoá); `BEFORE INSERT` ở `stf_permission`, `stf_permission_adjustment`, `stf_thanh_duoi`, `aut_session`, `aut_passkey`, `aut_trusted_device`, các bảng `aut_mfa_*`. Câu đóng phiên, gỡ Face ID, thu hồi máy tin là UPDATE nên đi qua.
- **N5:** `BEFORE UPDATE OF hidden_at ON abg_photo WHEN NEW.hidden_at IS NOT OLD.hidden_at` và đơn đang ở Thùng rác ⇒ `da_xoa:`. Gỡ hẳn ảnh không đổi `hidden_at` nên đi qua.

- [ ] **Bước 1: Bài đỏ**, mỗi ý một `test(...)`:
  - Quét lược đồ: mọi bảng có khoá ngoại tới `pty_party` / `staff` **hoặc** nằm trong danh sách cột không khoá ngoại của bản kiểm kê, đều có trigger chặn chèn hoặc có dòng miễn kèm lý do; dòng miễn không còn bảng thật ⇒ đỏ.
  - Hồ sơ ở Thùng rác: `v_pty_party_label` vẫn trả dòng, `active = 0`, `display_name` nguyên; bảng `pty_party` không đổi byte nào (chụp `SELECT *` trước và sau).
  - Sửa `pty_party`, thêm liên hệ, thêm vai, đặt làm người đặt đơn ⇒ `da_xoa:`; chèn dòng `bil_debt_line` ⇒ được.
  - Lô thực hiện phiếu xoá dữ liệu cá nhân trên hồ sơ ở Thùng rác **và bước dọn kho tệp sau lô, kể cả lượt Cron** ⇒ chạy trọn; cùng các câu đó không có phiếu ⇒ `da_xoa:`.
  - Lô ngưng tài khoản đúng câu `UPDATE_STAFF` hiện có, chạy **sau** dòng Thùng rác ⇒ đi qua.
  - Tài khoản ở Thùng rác: `UPDATE staff SET active = 1` ⇒ `da_xoa:`; chèn `aut_session` ⇒ `da_xoa:`; câu đóng phiên ⇒ được. `SET_PIN_ACTIVATE` (gọi đúng câu của `src/modules/staff/repository.ts`) ⇒ không bật lại.
  - Hai dòng mở cho cùng hồ sơ / tài khoản ⇒ lỗi duy nhất. Khôi phục rồi mọi lệnh trên lại được.
  - `abg_photo`: ẩn ảnh của đơn đã xoá ⇒ `da_xoa:`; gỡ hẳn ⇒ được; ẩn ảnh của đơn còn sống ⇒ được.
- [ ] **Bước 2:** `node --test src/migrations-thung-rac-ho-so.test.ts` ⇒ FAIL.
- [ ] **Bước 3: Khảo sát.** Trước hết kiểm chuỗi gộp nhiều tầng (A vào B, B vào C) trên dữ liệu thử và trong mã gộp; có thì view hồ sơ đã gộp đi hết chuỗi; ghi kết quả vào sổ điều phối **trước** khi viết trigger. Sau đó khảo sát mọi câu `UPDATE pty_*`, `UPDATE staff`, và câu chèn nhiều hồ sơ một lúc; ghi «câu → chặn / miễn / không với tới» vào đầu migration, theo khuôn 0196.
- [ ] **Bước 4:** viết 0198, chạy lại bài Bước 2 cùng `src/architecture.test.ts src/hang-du-lieu.test.ts src/migrations-n1.test.ts src/migrations-tai-xe-doi-tac.test.ts src/migrations-thung-rac-don.test.ts src/migrations-dispatch.test.ts src/migrations-so-dai-ly.test.ts 'src/modules/parties/*.test.ts' 'src/modules/staff/*.test.ts' src/modules/auth/nen-moi-yeu-cau.test.ts` ⇒ PASS.
- [ ] **Bước 5: Đo** (viết dấu Thùng rác trong view bằng tập **không tương quan** `NOT IN (SELECT party_id FROM v_pty_party_trash)`, không `EXISTS` theo từng dòng: `find_by_id` chạy ở **mọi** lời gọi có đăng nhập đang dựng lại cả view này, `EXPLAIN` phải cho thấy tập chỉ dựng một lần) danh sách đơn 500 dòng **và câu nền mỗi yêu cầu (`getActiveStaff`)** trước / sau khi đổi `v_pty_party_label` (`EXPLAIN QUERY PLAN` phải dùng chỉ mục một phần, không quét bảng Thùng rác). Ghi số vào sổ.
- [ ] **Bước 6: Lưu** — «Thùng rác của hồ sơ và tài khoản ở cơ sở dữ liệu (ADR-0238 Phần 2)».

### Task 2: Hàm quyền và câu hỏi điều kiện

**Tệp:** sửa `src/shared/quyen-xoa.ts` (+ test), `src/shared/thung-rac.ts`; hàm điều kiện ở module chủ dữ liệu: `orders`, `billing`, `dispatch`, `van-chuyen`, `feedback`, `parties`, `staff`, `dang-ky`; `src/index.ts` tiêm `ctx`.

**Tạo ra:**
- `quyenXoaHoSo(who: PermissionHolder, hs: { ganTaiKhoan: boolean; congTyChu: boolean; daGop: boolean }): KetQuaQuyenXoa` — thứ tự: `data.trash` → `party.write` → công ty chủ → gắn tài khoản → đã gộp.
- `quyenXoaTaiKhoan(who: PermissionHolder & { id: string }, tk: { id: string; permissions: readonly PermissionCode[] }): KetQuaQuyenXoa` — thứ tự: `data.trash` → `account.edit` → chính mình → `canManageAccount` → `chamTaiKhoanTienDuoc`. «Toàn quyền cuối cùng» xét ở lô ghi, không ở hàm thuần.
- `MaTuChoiXoa` thêm `la_cong_ty_chu`, `ho_so_gan_tai_khoan`, `ho_so_da_gop`, `chinh_minh`, `tai_khoan_cap_tren`, `tai_khoan_giu_tien`; `CAU_TU_CHOI_XOA` mỗi mã một câu (chữ «chờ chọn»; `tai_khoan_giu_tien` dùng lại `TIEN_CHI_TOAN_QUYEN_MESSAGE`). Câu `ngoai_pham_vi` hiện viết riêng cho «Đơn»: tách theo loại.
- `vuongXoaHoSo(partyId): Promise<{ ma: string; cau: string }[]>` và `vuongXoaTaiKhoan(staffId)` ở `src/index.ts`, ghép hàm của từng module; mỗi module xuất thêm **câu gác chưa chạy** cùng điều kiện (khuôn `DAU_CHAN_XOA`) để đặt trước câu chèn trong lô.
- `staff`: `demToanQuyenConLai(db, tru: string)` và câu gác «còn ít nhất một Toàn quyền đang hoạt động, không ở Thùng rác, khác người bị xoá». **Giữ thêm** câu gác `OTHER_ADMIN` có sẵn (bất biến `R-N1-5` đếm quyền `ADMIN`), **chỉ khi tài khoản bị xoá đang giữ `ADMIN`** như mã hôm nay (`?4 = 1`): xoá quản trị viên cuối cùng bị từ chối, xoá Kế toán không bị chặn nhầm.

- [ ] **Bước 1: Bài đỏ** `quyen-xoa.test.ts`: ghim từng ô bảng Đ3 của ADR cho hồ sơ và tài khoản × Quản trị / Kế toán / Quản lý bán hàng / Nhân sự / Toàn quyền, có và không có `DATA_TRASH`; Quản trị xoá tài khoản Kế toán ⇒ `tai_khoan_giu_tien`; xoá chính mình ⇒ `chinh_minh`; tài khoản lai có Đối tác ⇒ theo đúng `can()` của ô.
- [ ] **Bước 2: Bài đỏ** cho từng hàm điều kiện trên harness: đơn đã xoá **không** tính; đơn huỷ **có** tính ở «đơn chưa xoá», **không** tính ở «việc dở»; số dư giữa hai bên đều không phải công ty chủ ⇒ chặn; câu gác và câu đọc cho cùng kết quả (bài so đôi); hồ sơ phụ đã gộp còn một đơn đã giao ⇒ hồ sơ chính không xoá được; **hồ sơ có điều khoản cung ứng còn hiệu lực ⇒ không xoá được, và sau khi đóng điều khoản rồi xoá thì xác nhận đơn của dịch vụ đó vẫn chạy**.
- [ ] **Bước 3–4:** chạy thấy đỏ, làm, chạy lại cùng `src/architecture.test.ts src/permission-enforcement.test.ts` và `npm run typecheck` ⇒ PASS.
- [ ] **Bước 5: Lưu.**

### Task 3: Lệnh «Xoá» và «Khôi phục»

**Tệp:** tạo `src/modules/parties/thung-rac-route.ts` + repo, `src/modules/staff/thung-rac-repo.ts`, `src/modules/accounts/thung-rac-route.ts` (accounts không có SQL riêng và không có cạnh tới `parties`: câu của `parties` vào lô qua `ctx`, không import); `src/thung-rac-ho-so.test.ts` (harness). Khai: `STRICT`, `GUARDS` (hai hàm mới), `TEP_ROUTE_PHU`, `ROUTE_XOA`, `SNAPSHOT` của `src/route-access.test.ts`, `KHONG_CHAM_DON`, `audit-actions.ts` và hai tệp xếp loại lịch sử.

**Route** (cổng `office`, thân `{ lyDo }`; xoá kiểm bằng `kiemLyDoTuyChon`, khôi phục bằng `kiemLyDoXoa`): `POST /api/parties/:id/xoa`, `/khoi-phuc`; `POST /api/staff/:id/xoa`, `/khoi-phuc`; `GET /api/parties/thung-rac`, `GET /api/staff/thung-rac` (chỉ `data.restore`, đứng **trước** route `:id`). Thứ tự mã theo `POST /api/orders/:id/xoa`: 403 thiếu mã → 404 → 403 phạm vi → 400 lý do → 409 đã xoá → 503 không kiểm được → 409 còn vướng → lô ghi.

**Bước 0 (sau cổng ADR-0240): gỡ va chạm với công tắc theo vai** (mục ADR-0240, điểm 1). Bài đỏ trước: có tài khoản ở Thùng rác mang vai đang bật ⇒ đổi công tắc chạy trọn, tài khoản đó không đổi quyền; gán vai cho người khác vẫn chạy; `R-STF-XOA-2` không báo tài khoản ở Thùng rác; khôi phục tài khoản xong thì `DATA_TRASH` khớp công tắc **hiện hành**, không phải lúc xoá. Sửa câu chọn tài khoản chung của L2, L3, câu chốt L6 và bất biến; lô «Khôi phục» gọi hàm L1. Lưu riêng trước Bước 1.

**Lô xoá tài khoản:** các câu gác → câu gác Toàn quyền cuối → chèn hai dòng Thùng rác → ngưng (`active = 0`) → gỡ Face ID → đóng phiên → thu hồi máy tin → **tắt tin đẩy cùng lô** (module `thongbao` xuất câu chưa chạy; cạnh không cho thì chạy sau lô như hôm nay và ghi lý do) → `staff_trashed`.

- [ ] **Bước 1: Bài đỏ** `src/thung-rac-ho-so.test.ts`: tiêu chí 1, 5, 7, 8, 12 của ADR cho hồ sơ và tài khoản; năm ca Trọng tâm soát; xoá không lý do ⇒ 200, `reason` NULL; lý do có số điện thoại ⇒ 400 và không dòng nào được ghi; khôi phục không lý do ⇒ 400; mọi luật `scripts/audit-checks.mjs` mức `fail` bằng 0 trước / sau xoá / sau khôi phục; bảy route công khai của `auth` với tài khoản đã xoá trả **giống hệt** tài khoản ngưng; không tin nào sinh ra từ lệnh Xoá.
- [ ] **Bước 2–4:** chạy thấy đỏ, làm, chạy lại cùng `src/route-write-guard.test.ts src/permission-enforcement.test.ts src/route-access.test.ts src/thung-rac-route-ghi.test.ts 'src/modules/accounts/*.test.ts' 'src/modules/auth/*.test.ts' src/shared/audit-actions.test.ts` và `npm run typecheck` ⇒ PASS.
- [ ] **Bước 5: Lưu.**

### Task 4: Hai bài quét — đường đọc và đường ghi (làm **trước** khi lọc)

**Tệp:** tạo `tests/audit/thung-rac-ho-so-khung.mjs`, `src/thung-rac-quet-ho-so-{1,2}.test.ts`, `tests/audit/thung-rac-ho-so-ghi-ds.mjs`, `src/thung-rac-ho-so-ghi.test.ts`.

- [ ] **Bước 1: Quét đọc.** Gieo hồ sơ đã xoá và tài khoản đã xoá mang dấu riêng ở tên, SĐT, email, số giấy tờ, số tài khoản nhận tiền; gieo tư cách tổ chức, chuyến đã chạy, đơn cũ, phiếu hỗ trợ đã đóng, dòng sổ. Gọi **mọi** route GET với mọi ghế (khung Phần 1). Luật: SĐT, email, giấy tờ, số tài khoản **không route nào** trả cho ai trừ Toàn quyền ở ba route Thùng rác, chi tiết bản ghi mở thẳng, nhật ký và phiếu xoá dữ liệu cá nhân; **tên** chỉ ở `NGOAI_LE_CO_CHU_Y_HO_SO` (dòng lịch sử — P2-1, mỗi mục một lý do). Danh sách `CHUA_LOC_HO_SO` chỉ co lại; `CHUA_NHAY_HO_SO` cho route chưa gieo tới. Bài tự kiểm: thêm cố ý một route không lọc ⇒ đỏ.
- [ ] **Bước 2: Quét ghi.** Mọi route ghi có tham số hoặc thân trỏ hồ sơ / tài khoản phải ở đúng một nhóm: **qua cổng** (`ctx.chanGhiHoSoDaXoa(partyId)`, `ctx.chanGhiTaiKhoanDaXoa(staffId)`), **không chạm**, hoặc **miễn có lý do** (trần số mục miễn). Dùng lại bộ bắt «kết quả cổng phải được dùng» mà phiên «Siết bài quét Thùng rác» đã làm — **đã có trên `main`** (3.64); dùng lại, không chép tay.
- [ ] **Bước 3: Đo giờ** hai tệp quét trên máy rảnh, ghi `scripts/thoi-gian-test.json`, chạy lại `bangChia` ⇒ theo điều kiện dừng ở «Ràng buộc chung».
- [ ] **Bước 4: Lưu** với danh sách «chưa lọc» đầy đủ (bài xanh vì danh sách có tên).

### Task 5: Lọc đọc và gắn cổng ghi ở `parties`, `staff`, `accounts`, `dang-ky`, `auth`

- [ ] **Bước 1:** điểm nghẽn N1, N2, N3 của bản kiểm kê: `LIST_SELECT` / `LOOKUP` / `LIST_BY_IDS` (kể cả `includeInactive`), `FIND` (410 theo luật Quyết định), các hàm khớp của phiếu đăng ký, «Hồ sơ đã gộp vào đây».
- [ ] **Bước 2:** N4 (`listAll` và các hàm cùng nguồn): danh sách nhân viên, phiên, vai, người giao việc, nhóm hỗ trợ, thông báo theo vai, danh sách người giữ «Quyền xoá» ở trang Thùng rác. `findByPhone`, `findById` cho đăng nhập **không lọc** (cửa đã đóng bằng `active`).
- [ ] **Bước 3:** tổ chức (`TC_*`, `LM_*`), giấy tờ, tệp, tài khoản nhận tiền: 410 / vắng mặt. Phiếu xoá dữ liệu cá nhân **không lọc**.
- [ ] **Bước 4:** gắn cổng ghi cho mọi route nhóm «qua cổng» của các module này; `PATCH /api/staff/:id` trả 410 thay vì 500; đường kích hoạt theo mục Quyết định (câu chung, không 410).
- [ ] **Bước 5:** rút các route này khỏi `CHUA_LOC_HO_SO`; chạy bài quét và bài của module ⇒ PASS. **Lưu.**

### Task 6: Lọc đọc và gắn cổng ghi ở module khác

- [ ] **Bước 1:** `orders` (ô chọn người đặt, người phụ trách), `dispatch`, `van-chuyen` (N8: `CARRIERS`, giấy tờ sắp hết hạn), `pricing` (`nguoi-huong`, danh sách theo hồ sơ), `billing` (bỏ hàng hồ sơ đã xoá có số dư 0; **không** lọc dòng sổ), `feedback`, `thongbao`, `tro-ly` (xưng hô), Cron.
- [ ] **Bước 2:** đếm «người đang…», hạn mức, bảng điều khiển: không tính người đã xoá; số tính từ sổ giữ.
- [ ] **Bước 3:** `CHUA_LOC_HO_SO` và `CHUA_NHAY_HO_SO` **rỗng**. **Lưu.**

### Task 7: Giao diện, hàng rào, tài liệu, kiểm toàn bộ

- [ ] **Bước 1: Giao diện.** Nút «Xoá» ở `web/staff.ts` (cả hàng bảng và thẻ — gom một hàm dựng nút cho hai chỗ) và `web/parties.ts` (cạnh «Gộp vào hồ sơ khác…»; hồ sơ gắn tài khoản hiện lối sang màn tài khoản). Nút hiện bằng chính hàm `quyenXoa…`. Dùng `web/hop-ly-do.ts`. `web/thung-rac.ts`: thêm khối «Hồ sơ», «Tài khoản» và **lọc theo loại** (Đ6, còn thiếu từ Phần 1). Hộp theo mục «Lời chủ 2026-12-03».
- [ ] **Bước 2: Bất biến** `R-PTY-XOA-1` (một dòng mở), `R-PTY-XOA-2` (không đơn chưa xoá đứng tên hồ sơ đã xoá), `R-STF-DAXOA-1` (tài khoản ở Thùng rác ⇒ `active = 0`, không phiên mở, không Face ID), `R-STF-DAXOA-2` (luôn còn Toàn quyền đang hoạt động), `R-STF-DAXOA-3` (tài khoản ở Thùng rác ⇔ hồ sơ của nó có dòng mở `nguon = 'TAI_KHOAN'`), `R-PTY-XOA-3` (không điều khoản, mức riêng, cấp riêng, hạn mức còn hiệu lực trỏ hồ sơ đã xoá). Mỗi luật phá thử ⇒ đỏ ⇒ hoàn nguyên.
- [ ] **Bước 3: Tài liệu** `docs/SO-HANG-RAO.md` (mỗi trigger / bài quét / cổng có ngày quan sát chặn thật), `docs/kernel-18.md`, `docs/SYSTEM-DESIGN.md`, `docs/CHANGE-GUIDE.md`, bảng tham chiếu + `npm run tham-chieu`, bài hướng dẫn, mục nhật ký phiên bản mới. Dòng bổ sung ADR-0238 cho P2-1, P2-2 theo mục «Việc hoãn có người nhận»; sửa bằng công cụ sửa tệp.
- [ ] **Bước 4: Kiểm một lần:** `npm run typecheck`, `npm test`, `npm run test:e2e` (kịch bản mới `thung-rac-ho-so`), kịch bản Chrome của `/staff`, `/parties`, `/thung-rac`, `do-khung-ci` nếu thêm màn. Đỏ có từ trước thì chứng minh bằng `main`.
- [ ] **Bước 5: Người kiểm độc lập** soát toàn nhánh, **thử chạy thật** mọi nhóm lệnh ghi trên bản ghi đã xoá, không chỉ đọc mã; **người đánh giá giao diện** chấm ba màn ở khổ 390 và 1280. Sửa, soát lại.
- [ ] **Bước 6: Báo cáo** bốn mục cho chủ, ảnh thật, một lệnh `day-len`; nói rõ **cần triển khai** (migration 0198).

## Còn chờ chủ

- Không còn câu chờ chủ trước khi thi công: chủ nói «bắt đầu Phần 2» ngày 2026-12-04; thứ tự với ADR-0240 theo đặc tả ADR-0240 đã duyệt (mục «Thứ tự với ADR-0240»). Câu mới nảy ra lúc thi công: gom, hỏi một lần theo `CLAUDE.md` §3.
