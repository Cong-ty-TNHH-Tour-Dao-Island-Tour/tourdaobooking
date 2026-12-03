# Kế hoạch thi công: nút «Xoá» và «Thùng rác», Phần 2 — hồ sơ và tài khoản (ADR-0238)

> **Cho người thi công:** dùng `superpowers:subagent-driven-development`, làm từng task, đánh dấu `- [ ]`. Sổ điều phối riêng: `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-thi-cong-nhat-ky.md`.

**Mục tiêu:** người có «Quyền xoá» xoá được hồ sơ khách / đại lý / đối tác và tài khoản trong phạm vi mình quản lý; bản ghi rời mọi danh sách, ô chọn, số đếm, màn chi tiết; chỉ Toàn quyền thấy ở «Thùng rác» và «Khôi phục».

**Đặc tả:** ADR-0238 (accepted 2026-12-01, kèm «Bổ sung sau duyệt») và phần giữ nguyên của ADR-0164 Đ2–Đ5, ADR-0165 Đ1–Đ4. **Kiểm kê mã** (2026-12-03, lần lưu `17674a45e`): `dot-1-phan-2-kiem-ke.md` ở thư mục ghi chú chung của nhóm phiên — đọc trước khi làm, không chép vào kho (kho công khai). **Khuôn:** mã Phần 1 đã chạy thật ở 3.62 (`migrations/0196_*`, `src/modules/orders/thung-rac-*.ts`, `tests/audit/thung-rac-*.mjs`, `web/thung-rac.ts`).

**Xây trên lỗ đang hở: HC-5.19** — chủ cho phép xây cả bốn nhóm bản ghi (`docs/quyen-hoan.json`, khoá `xay_tren_cho_phep_adr_0238`); điều kiện phát hành sau diễn tập đã thoả 2026-12-03 (khoá `dien_tap_2026_12_03`).

**Kernel 18:** chạm dòng 2 (tra trùng không thấy hồ sơ đã xoá), 4 (quyền), 5 (vòng đời), 12 (nhật ký). Không dòng nào đổi trạng thái; sửa cột chi tiết ở Task 7.

**Đối chiếu:** Oracle — nhân sự nghỉ việc được đặt ngày hết hiệu lực, chứng từ cũ vẫn mang tên người làm (theo hiểu biết chung, chưa tra tài liệu cụ thể); MWG T3 — chặn tại nguồn bằng trigger. Chọn: dấu đã xoá ở bảng riêng của module chủ, tên trên chứng từ cũ giữ nguyên (chờ chủ, P2-1).

## Ràng buộc chung

- Mọi ràng buộc của kế hoạch Phần 1 (mục «Ràng buộc chung») giữ nguyên: chữ tiếng Việt có dấu, không lộ mã thô, không xoá cứng, nhật ký không mang tên / SĐT / email / MST, bài đỏ trước, xanh khi lưu, bộ kiểm dài chạy **một lần** ở Task 7, không push, không nhập vào `main`, không deploy.
- Số migration kế tiếp hôm 2026-12-03 là **0197**; kiểm lại trên mọi nhánh trước khi đặt.
- **Trần gói trang Đơn hàng dư 0 byte** (120.479 / 120.479). Không sửa `src/shared/permissions.ts`, `src/shared/muc-giao-dien.ts` (nằm trong gói này). `src/goi-trang-nhe.test.ts` đỏ ⇒ dừng, báo số byte, chờ chủ.
- **Lượt kiểm GitHub** ước > 6 phút ⇒ dừng, trình chủ. Đo ở Task 4 và Task 7, theo cách Phần 1 đã ghi ở sổ thi công.
- **Không nới hàng rào:** `ALLOWED_EDGES`, `VIEW_CHO_TRIGGER_VC`, `LEGACY_TABLES`, danh sách miễn của Phần 1 (`TRAN_MIEN` = 34). Cần nới ⇒ dừng, trình chủ.
- Tên trigger **không** bắt đầu bằng `staff_` hay `stf_` (`src/migrations-n1.test.ts`): dùng tiền tố `xoa_tk_` cho tài khoản, `xoa_hs_` cho hồ sơ.
- `getActiveStaff` và câu nền mỗi yêu cầu giữ đúng ba câu (`src/modules/auth/nen-moi-yeu-cau.test.ts`): **không** thêm câu đọc; cửa đăng nhập đóng nhờ `staff.active = 0`.
- **Việc hoãn:** task nào dời một việc sang task khác thì ghi ở sổ điều phối «việc — task nhận», và task nhận chỉ đóng khi có lần lưu đóng việc đó. Bài học Phần 1: lỗ «sửa dòng con của đơn đã xoá» lọt vì một việc hoãn không ai nhận.

## Trọng tâm soát (ca đặc tả ngầm đòi mà dễ sót)

1. **Tài khoản duyệt từ phiếu đăng ký, chưa kích hoạt** (`active = 0`) bị xoá rồi bấm đường dẫn kích hoạt → bị từ chối, không bật lại (`SET_PIN_ACTIVATE`). Bài ở Task 2 và Task 3.
2. **Toàn quyền cuối cùng**: hai Toàn quyền xoá lẫn nhau cùng lúc → đúng một lệnh thắng, luôn còn ít nhất một Toàn quyền đang hoạt động. Bài ở Task 3.
3. **Người đang mở màn hình lúc bị xoá**: lần gọi kế tiếp bị đăng xuất, không 500; không gửi tin đẩy nào cho máy của người đó sau khi xoá. Bài ở Task 3.
4. **Phiếu xoá dữ liệu cá nhân (HC 5.24) của hồ sơ đang ở Thùng rác** vẫn xem, quyết và thực hiện được trọn lô. Bài ở Task 2 và Task 5.
5. **Xoá rồi khôi phục một tài khoản có hồ sơ**: hồ sơ trở lại y nguyên, tài khoản vẫn **ngưng**, mở lại bằng nút có sẵn thì đăng nhập được. Bài ở Task 3.

## Quyết định

**Chờ chủ** (đang trình; kế hoạch viết theo khuyến nghị, đổi thì sửa đúng chỗ ghi mã):

- **P2-1 — Nhân viên từng lập đơn có xoá được không, và tên trên chứng từ cũ ra sao.** Khuyến nghị: xoá được khi không còn việc dở; **tên vẫn hiện trên dòng lịch sử** (đơn cũ, sổ tiền, phiếu hỗ trợ, chuyến đã chạy) vì đó là dấu vết ai đã làm. Đây là **ngoại lệ có tên** của ADR-0238 Đ1 và tiêu chí 4, cần dòng bổ sung ở ADR. Trước khi có lời chủ: làm Task 1–3, **chưa** chốt `NGOAI_LE_CO_CHU_Y` ở Task 4.

**Người lập kế hoạch quyết** (đảo ngược được, đã ghi để soát):

- **Hồ sơ không bị sửa dòng nào.** `pty_party.active` giữ nguyên (tiêu chí 7). View `v_pty_party_label` tạo lại, **đúng năm cột cũ đúng thứ tự** (cột bị ghim), chỉ đổi cách tính `active`: bằng 0 khi hồ sơ có dòng mở ở Thùng rác. **Không lọc dòng** của view nhãn nào: nhiều câu nối trong (INNER JOIN), lọc là mất cả đơn.
- **Tài khoản thì máy tự ngưng** (`staff.active = 0`, đóng phiên, gỡ Face ID, thu hồi máy tin, tắt tin đẩy — ADR-0164 Đ2). Khôi phục không bật lại.
- **Một lệnh cho tài khoản và hồ sơ của nó.** Hồ sơ gắn tài khoản chỉ xoá qua lệnh xoá tài khoản: một lô, hai dòng Thùng rác (`stf_staff_trash`, `pty_party_trash` với `nguon = 'TAI_KHOAN'`); khôi phục cũng một lô. `POST /api/parties/:id/xoa` với hồ sơ gắn tài khoản ⇒ 409, câu dẫn sang màn tài khoản.
- **Nhật ký** dùng `staff_trashed` / `staff_restored` / `party_trashed` / `party_restored`. **Không** ghi `staff_suspended`: hành động đó sinh tin «ngưng tài khoản giữ tiền» nêu tên, trái ADR-0238 Đ6. Task 3 kiểm mọi nơi đọc `staff_suspended` không cần dòng này.
- **«Đơn gắn với hồ sơ»** (ADR-0164 Đ2) = đơn **chưa xoá** mà hồ sơ đứng ở `orders.booker_party_id`, `acting_party_id`, `sales_invitee_party_id` hoặc một trong ba cột hồ sơ của `ord_service_terms`. Áp cho cả hồ sơ gắn tài khoản. Câu chặn nói số đơn: «Còn N đơn chưa xoá».
- **«Không còn số dư»** xét **mọi cặp nợ** có hồ sơ, không chỉ cặp với công ty chủ, cộng `conNoTraSau`. Một hàm ở `billing`.
- **Việc dở của tài khoản** (chặn xoá, 409 nói rõ vướng gì): đơn nháp / chờ xác nhận / đã xác nhận chưa giao xong do người đó **lập** hoặc **đang phụ trách** (kể cả Bán hàng phụ trách); chuyến PLANNED / RUNNING có người đó lái, đi kèm hoặc là chủ xe; phiếu hỗ trợ đang giữ chưa đóng; là **người quản lý duy nhất** của một tổ chức đang mở; phiếu đăng ký chờ duyệt trỏ tới hồ sơ. Hồ sơ không tài khoản: cùng danh sách, bỏ phần người lập và phiếu hỗ trợ; thêm «còn đứng tên xe đang dùng».
- **Không chặn, để nguyên** (khôi phục y nguyên): mức hoa hồng / cấp riêng, điều khoản cung ứng, hạn mức Trả sau, tư cách thành viên nhóm hỗ trợ. Chúng biến khỏi màn hình nhờ lọc đọc.
- **Không xoá được:** chính mình; Toàn quyền cuối cùng đang hoạt động; hồ sơ công ty chủ; hồ sơ **đã gộp** vào hồ sơ khác (409 `da_gop`, câu có sẵn). Hồ sơ chính đang có hồ sơ phụ gộp vào thì xoá được nếu đủ điều kiện; hồ sơ phụ đi theo vì chỉ hiện ở màn hồ sơ chính.
- **410 hay 404:** cùng luật Câu 3 của Phần 1: 410 «Dữ liệu này đã bị xoá» chỉ cho ghế từng xem được bản ghi, xét sau mọi cổng xem; ghế khác giữ 403 / 404 cũ.
- **Số điện thoại, giấy tờ của bản ghi đã xoá vẫn giữ chỗ** (ADR-0164 «Hệ quả»): tạo trùng số đăng nhập vẫn nhận câu có sẵn; không đổi chữ.
- **Trả lời khi đăng nhập** của tài khoản đã xoá giống hệt tài khoản ngưng (không ai dò được).
- **N5 của Phần 1** (ẩn ảnh bàn giao của đơn đã xoá mới chặn ở máy chủ) nhận vào Task 1: trigger chỉ theo cột `hidden_at`.

---

### Task 1: Thùng rác của hồ sơ và tài khoản ở cơ sở dữ liệu

**Tệp:** tạo `migrations/0197_thung_rac_ho_so_tai_khoan.sql`, `src/migrations-thung-rac-ho-so.test.ts`; sửa `docs/data-dictionary.json` rồi `npm run dict`.

**Tạo ra:**
- `pty_party_trash`, `stf_staff_trash`: đủ cột như `ord_order_trash` (thay `order_id` bằng `party_id REFERENCES pty_party(id)` / `staff_id REFERENCES staff(id)`); `pty_party_trash` thêm `nguon TEXT NOT NULL CHECK (nguon IN ('HO_SO','TAI_KHOAN'))`. Chỉ mục duy nhất một phần trên dòng mở. Hai trigger mỗi bảng (không xoá dòng; khôi phục đúng một lần), lời báo `thung_rac:`.
- View `v_pty_party_trash(party_id, deleted_at)`, `v_stf_staff_trash(staff_id, deleted_at)` = dòng mở.
- `v_pty_party_label` tạo lại như mục Quyết định.
- **Trigger chặn chèn** `xoa_hs_<bảng>` (`BEFORE INSERT`, `da_xoa:`) ở mọi bảng có cột trỏ `pty_party` theo danh sách «nên chặn» của bản kiểm kê mục 2, module nào có cạnh tới `parties` thì đọc `v_pty_party_trash`. Miễn có tên: bảng sổ tiền (ADR-0165 Đ3), nhật ký, cột dấu vết ai làm, chính hai bảng Thùng rác. Bảng `vc_*` **không** đọc view mới; chỉ dùng view đã có trong `VIEW_CHO_TRIGGER_VC`, không diễn đạt được thì chỉ cổng máy chủ (Task 4), ghi lý do ở đầu migration.
- **Trigger chặn sửa** `xoa_hs_sua_<bảng>` (`BEFORE UPDATE`) trên `pty_party` và mọi bảng `pty_*` con mang nội dung hồ sơ. Miễn **đúng một hình**: lô thực hiện phiếu xoá dữ liệu cá nhân — có dòng `pty_erasure_request` của hồ sơ (hoặc của hồ sơ chính nó đã gộp vào) với `status = 'DA_THUC_HIEN'` và `decided_at = NEW.updated_at` (khuôn `DA_THANG_XOA` của `src/modules/parties/repository.ts`). Bảng không có `updated_at` ⇒ người thi công tìm dấu tương đương và ghi lý do; không tìm được thì dừng, hỏi phiên lập kế hoạch.
- **Tài khoản:** `xoa_tk_khong_mo_lai` (`BEFORE UPDATE OF active ON staff WHEN NEW.active = 1`), `xoa_tk_sua` (`UPDATE OF` số đăng nhập, `party_id`); `BEFORE INSERT` ở `stf_permission`, `stf_permission_adjustment`, `stf_thanh_duoi`, `aut_session`, `aut_passkey`, `aut_trusted_device`, các bảng `aut_mfa_*`. Câu đóng phiên, gỡ Face ID, thu hồi máy tin là UPDATE nên đi qua.
- **N5:** `BEFORE UPDATE OF hidden_at ON abg_photo WHEN NEW.hidden_at IS NOT OLD.hidden_at` và đơn đang ở Thùng rác ⇒ `da_xoa:`. Gỡ hẳn ảnh không đổi `hidden_at` nên đi qua.

- [ ] **Bước 1: Bài đỏ**, mỗi ý một `test(...)`:
  - Quét lược đồ: mọi bảng có khoá ngoại tới `pty_party` / `staff` **hoặc** nằm trong danh sách cột không khoá ngoại của bản kiểm kê, đều có trigger chặn chèn hoặc có dòng miễn kèm lý do; dòng miễn không còn bảng thật ⇒ đỏ.
  - Hồ sơ ở Thùng rác: `v_pty_party_label` vẫn trả dòng, `active = 0`, `display_name` nguyên; bảng `pty_party` không đổi byte nào (chụp `SELECT *` trước và sau).
  - Sửa `pty_party`, thêm liên hệ, thêm vai, đặt làm người đặt đơn ⇒ `da_xoa:`; chèn dòng `bil_debt_line` ⇒ được.
  - Lô thực hiện phiếu xoá dữ liệu cá nhân trên hồ sơ ở Thùng rác ⇒ chạy trọn; cùng câu sửa không có phiếu ⇒ `da_xoa:`.
  - Tài khoản ở Thùng rác: `UPDATE staff SET active = 1` ⇒ `da_xoa:`; chèn `aut_session` ⇒ `da_xoa:`; câu đóng phiên ⇒ được. `SET_PIN_ACTIVATE` (gọi đúng câu của `src/modules/staff/repository.ts`) ⇒ không bật lại.
  - Hai dòng mở cho cùng hồ sơ / tài khoản ⇒ lỗi duy nhất. Khôi phục rồi mọi lệnh trên lại được.
  - `abg_photo`: ẩn ảnh của đơn đã xoá ⇒ `da_xoa:`; gỡ hẳn ⇒ được; ẩn ảnh của đơn còn sống ⇒ được.
- [ ] **Bước 2:** `node --test src/migrations-thung-rac-ho-so.test.ts` ⇒ FAIL.
- [ ] **Bước 3: Khảo sát** mọi câu `UPDATE pty_*`, `UPDATE staff`, và câu chèn nhiều hồ sơ một lúc; ghi «câu → chặn / miễn / không với tới» vào đầu migration, theo khuôn 0196.
- [ ] **Bước 4:** viết 0197, chạy lại bài Bước 2 cùng `src/architecture.test.ts src/hang-du-lieu.test.ts src/migrations-n1.test.ts src/migrations-tai-xe-doi-tac.test.ts src/migrations-thung-rac-don.test.ts src/migrations-dispatch.test.ts src/migrations-so-dai-ly.test.ts 'src/modules/parties/*.test.ts' 'src/modules/staff/*.test.ts' src/modules/auth/nen-moi-yeu-cau.test.ts` ⇒ PASS.
- [ ] **Bước 5: Đo** danh sách đơn 500 dòng trước / sau khi đổi `v_pty_party_label` (`EXPLAIN QUERY PLAN` phải dùng chỉ mục một phần, không quét bảng Thùng rác). Ghi số vào sổ.
- [ ] **Bước 6: Lưu** — «Thùng rác của hồ sơ và tài khoản ở cơ sở dữ liệu (ADR-0238 Phần 2)».

### Task 2: Hàm quyền và câu hỏi điều kiện

**Tệp:** sửa `src/shared/quyen-xoa.ts` (+ test), `src/shared/thung-rac.ts`; hàm điều kiện ở module chủ dữ liệu: `orders`, `billing`, `dispatch`, `van-chuyen`, `feedback`, `parties`, `staff`, `dang-ky`; `src/index.ts` tiêm `ctx`.

**Tạo ra:**
- `quyenXoaHoSo(who: PermissionHolder, hs: { ganTaiKhoan: boolean; congTyChu: boolean; daGop: boolean }): KetQuaQuyenXoa` — thứ tự: `data.trash` → `party.write` → công ty chủ → gắn tài khoản → đã gộp.
- `quyenXoaTaiKhoan(who: PermissionHolder & { id: string }, tk: { id: string; permissions: readonly PermissionCode[] }): KetQuaQuyenXoa` — thứ tự: `data.trash` → `account.edit` → chính mình → `canManageAccount` → `chamTaiKhoanTienDuoc`. «Toàn quyền cuối cùng» xét ở lô ghi, không ở hàm thuần.
- `MaTuChoiXoa` thêm `la_cong_ty_chu`, `ho_so_gan_tai_khoan`, `ho_so_da_gop`, `chinh_minh`, `tai_khoan_cap_tren`, `tai_khoan_giu_tien`; `CAU_TU_CHOI_XOA` mỗi mã một câu (chữ «chờ chọn»; `tai_khoan_giu_tien` dùng lại `TIEN_CHI_TOAN_QUYEN_MESSAGE`). Câu `ngoai_pham_vi` hiện viết riêng cho «Đơn»: tách theo loại.
- `vuongXoaHoSo(partyId): Promise<{ ma: string; cau: string }[]>` và `vuongXoaTaiKhoan(staffId)` ở `src/index.ts`, ghép hàm của từng module; mỗi module xuất thêm **câu gác chưa chạy** cùng điều kiện (khuôn `DAU_CHAN_XOA`) để đặt trước câu chèn trong lô.
- `staff`: `demToanQuyenConLai(db, tru: string)` và câu gác «còn ít nhất một Toàn quyền đang hoạt động, không ở Thùng rác, khác người bị xoá».

- [ ] **Bước 1: Bài đỏ** `quyen-xoa.test.ts`: ghim từng ô bảng Đ3 của ADR cho hồ sơ và tài khoản × Quản trị / Kế toán / Quản lý bán hàng / Nhân sự / Toàn quyền, có và không có `DATA_TRASH`; Quản trị xoá tài khoản Kế toán ⇒ `tai_khoan_giu_tien`; xoá chính mình ⇒ `chinh_minh`; tài khoản lai có Đối tác ⇒ theo đúng `can()` của ô.
- [ ] **Bước 2: Bài đỏ** cho từng hàm điều kiện trên harness: đơn đã xoá **không** tính; đơn huỷ **có** tính ở «đơn chưa xoá», **không** tính ở «việc dở»; số dư giữa hai bên đều không phải công ty chủ ⇒ chặn; câu gác và câu đọc cho cùng kết quả (bài so đôi).
- [ ] **Bước 3–4:** chạy thấy đỏ, làm, chạy lại cùng `src/architecture.test.ts src/permission-enforcement.test.ts` và `npm run typecheck` ⇒ PASS.
- [ ] **Bước 5: Lưu.**

### Task 3: Lệnh «Xoá» và «Khôi phục»

**Tệp:** tạo `src/modules/parties/thung-rac-route.ts` + repo, `src/modules/staff/thung-rac-repo.ts`, `src/modules/accounts/thung-rac-route.ts` (accounts không có SQL riêng: lô ghép câu do `staff`, `parties`, `auth` xuất); `src/thung-rac-ho-so.test.ts` (harness). Khai: `STRICT`, `GUARDS` (hai hàm mới), `TEP_ROUTE_PHU`, `ROUTE_XOA`, `SNAPSHOT` của `src/route-access.test.ts`, `KHONG_CHAM_DON`, `audit-actions.ts` và hai tệp xếp loại lịch sử.

**Route** (cổng `office`, thân `{ lyDo }`, kiểm bằng `kiemLyDoXoa`): `POST /api/parties/:id/xoa`, `/khoi-phuc`; `POST /api/staff/:id/xoa`, `/khoi-phuc`; `GET /api/parties/thung-rac`, `GET /api/staff/thung-rac` (chỉ `data.restore`, đứng **trước** route `:id`). Thứ tự mã theo `POST /api/orders/:id/xoa`: 403 thiếu mã → 404 → 403 phạm vi → 400 lý do → 409 đã xoá → 503 không kiểm được → 409 còn vướng → lô ghi.

**Lô xoá tài khoản:** các câu gác → câu gác Toàn quyền cuối → chèn hai dòng Thùng rác → ngưng (`active = 0`) → gỡ Face ID → đóng phiên → thu hồi máy tin → **tắt tin đẩy cùng lô** (module `thongbao` xuất câu chưa chạy; cạnh không cho thì chạy sau lô như hôm nay và ghi lý do) → `staff_trashed`.

- [ ] **Bước 1: Bài đỏ** `src/thung-rac-ho-so.test.ts`: tiêu chí 1, 5, 7, 8, 12 của ADR cho hồ sơ và tài khoản; năm ca Trọng tâm soát; lý do có số điện thoại ⇒ 400 và không dòng nào được ghi; mọi luật `scripts/audit-checks.mjs` mức `fail` bằng 0 trước / sau xoá / sau khôi phục; bảy route công khai của `auth` với tài khoản đã xoá trả **giống hệt** tài khoản ngưng; không tin nào sinh ra từ lệnh Xoá.
- [ ] **Bước 2–4:** chạy thấy đỏ, làm, chạy lại cùng `src/route-write-guard.test.ts src/permission-enforcement.test.ts src/route-access.test.ts src/thung-rac-route-ghi.test.ts 'src/modules/accounts/*.test.ts' 'src/modules/auth/*.test.ts' src/shared/audit-actions.test.ts` và `npm run typecheck` ⇒ PASS.
- [ ] **Bước 5: Lưu.**

### Task 4: Hai bài quét — đường đọc và đường ghi (làm **trước** khi lọc)

**Tệp:** tạo `tests/audit/thung-rac-ho-so-khung.mjs`, `src/thung-rac-quet-ho-so-{1,2}.test.ts`, `tests/audit/thung-rac-ho-so-ghi-ds.mjs`, `src/thung-rac-ho-so-ghi.test.ts`.

- [ ] **Bước 1: Quét đọc.** Gieo hồ sơ đã xoá và tài khoản đã xoá mang dấu riêng ở tên, SĐT, email, số giấy tờ, số tài khoản nhận tiền; gieo tư cách tổ chức, chuyến đã chạy, đơn cũ, phiếu hỗ trợ đã đóng, dòng sổ. Gọi **mọi** route GET với mọi ghế (khung Phần 1). Luật: SĐT, email, giấy tờ, số tài khoản **không route nào** trả cho ai trừ Toàn quyền ở ba route Thùng rác, chi tiết bản ghi mở thẳng, nhật ký và phiếu xoá dữ liệu cá nhân; **tên** chỉ ở `NGOAI_LE_CO_CHU_Y_HO_SO` (dòng lịch sử — P2-1, mỗi mục một lý do). Danh sách `CHUA_LOC_HO_SO` chỉ co lại; `CHUA_NHAY_HO_SO` cho route chưa gieo tới. Bài tự kiểm: thêm cố ý một route không lọc ⇒ đỏ.
- [ ] **Bước 2: Quét ghi.** Mọi route ghi có tham số hoặc thân trỏ hồ sơ / tài khoản phải ở đúng một nhóm: **qua cổng** (`ctx.chanGhiHoSoDaXoa(partyId)`, `ctx.chanGhiTaiKhoanDaXoa(staffId)`), **không chạm**, hoặc **miễn có lý do** (trần số mục miễn). Dùng lại bộ bắt «kết quả cổng phải được dùng» mà phiên «Siết bài quét Thùng rác» đã làm (nhánh `claude/trusting-mcnulty-82503e`); nhánh đó chưa vào `main` thì **chờ hoặc báo**, không chép tay.
- [ ] **Bước 3: Đo giờ** hai tệp quét trên máy rảnh, ghi `scripts/thoi-gian-test.json`, chạy lại `bangChia` ⇒ dưới 6 phút, không thì dừng.
- [ ] **Bước 4: Lưu** với danh sách «chưa lọc» đầy đủ (bài xanh vì danh sách có tên).

### Task 5: Lọc đọc và gắn cổng ghi ở `parties`, `staff`, `accounts`, `dang-ky`, `auth`

- [ ] **Bước 1:** điểm nghẽn N1, N2, N3 của bản kiểm kê: `LIST_SELECT` / `LOOKUP` / `LIST_BY_IDS` (kể cả `includeInactive`), `FIND` (410 theo luật Quyết định), các hàm khớp của phiếu đăng ký, «Hồ sơ đã gộp vào đây».
- [ ] **Bước 2:** N4 (`listAll` và các hàm cùng nguồn): danh sách nhân viên, phiên, vai, người giao việc, nhóm hỗ trợ, thông báo theo vai, danh sách người giữ «Quyền xoá» ở trang Thùng rác. `findByPhone`, `findById` cho đăng nhập **không lọc** (cửa đã đóng bằng `active`).
- [ ] **Bước 3:** tổ chức (`TC_*`, `LM_*`), giấy tờ, tệp, tài khoản nhận tiền: 410 / vắng mặt. Phiếu xoá dữ liệu cá nhân **không lọc**.
- [ ] **Bước 4:** gắn cổng ghi cho mọi route nhóm «qua cổng» của các module này; `PATCH /api/staff/:id` và đường kích hoạt trả 410 thay vì 500.
- [ ] **Bước 5:** rút các route này khỏi `CHUA_LOC_HO_SO`; chạy bài quét và bài của module ⇒ PASS. **Lưu.**

### Task 6: Lọc đọc và gắn cổng ghi ở module khác

- [ ] **Bước 1:** `orders` (ô chọn người đặt, người phụ trách), `dispatch`, `van-chuyen` (N8: `CARRIERS`, giấy tờ sắp hết hạn), `pricing` (`nguoi-huong`, danh sách theo hồ sơ), `billing` (bỏ hàng hồ sơ đã xoá có số dư 0; **không** lọc dòng sổ), `feedback`, `thongbao`, `tro-ly` (xưng hô), Cron.
- [ ] **Bước 2:** đếm «người đang…», hạn mức, bảng điều khiển: không tính người đã xoá; số tính từ sổ giữ.
- [ ] **Bước 3:** `CHUA_LOC_HO_SO` và `CHUA_NHAY_HO_SO` **rỗng**. **Lưu.**

### Task 7: Giao diện, hàng rào, tài liệu, kiểm toàn bộ

- [ ] **Bước 1: Giao diện.** Nút «Xoá» ở `web/staff.ts` (cả hàng bảng và thẻ — gom một hàm dựng nút cho hai chỗ) và `web/parties.ts` (cạnh «Gộp vào hồ sơ khác…»; hồ sơ gắn tài khoản hiện lối sang màn tài khoản). Nút hiện bằng chính hàm `quyenXoa…`. Dùng `web/hop-ly-do.ts`. `web/thung-rac.ts`: thêm khối «Hồ sơ», «Tài khoản» và **lọc theo loại** (Đ6, còn thiếu từ Phần 1). Chữ hộp xác nhận theo mẫu của đơn, khai «chờ chọn»; hộp tài khoản nói rõ người đó bị đăng xuất ngay và khôi phục xong vẫn phải mở lại.
- [ ] **Bước 2: Bất biến** `R-PTY-XOA-1` (một dòng mở), `R-PTY-XOA-2` (không đơn chưa xoá đứng tên hồ sơ đã xoá), `R-STF-XOA-2` (tài khoản ở Thùng rác ⇒ `active = 0`, không phiên mở, không Face ID), `R-STF-XOA-3` (luôn còn Toàn quyền đang hoạt động). Mỗi luật phá thử ⇒ đỏ ⇒ hoàn nguyên.
- [ ] **Bước 3: Tài liệu** `docs/SO-HANG-RAO.md` (mỗi trigger / bài quét / cổng có ngày quan sát chặn thật), `docs/kernel-18.md`, `docs/SYSTEM-DESIGN.md`, `docs/CHANGE-GUIDE.md`, bảng tham chiếu + `npm run tham-chieu`, bài hướng dẫn, mục nhật ký phiên bản mới. Dòng bổ sung ADR-0238 **chỉ khi** có lời chủ cho P2-1; sửa bằng công cụ sửa tệp.
- [ ] **Bước 4: Kiểm một lần:** `npm run typecheck`, `npm test`, `npm run test:e2e` (kịch bản mới `thung-rac-ho-so`), kịch bản Chrome của `/staff`, `/parties`, `/thung-rac`, `do-khung-ci` nếu thêm màn. Đỏ có từ trước thì chứng minh bằng `main`.
- [ ] **Bước 5: Người kiểm độc lập** soát toàn nhánh, **thử chạy thật** mọi nhóm lệnh ghi trên bản ghi đã xoá, không chỉ đọc mã; **người đánh giá giao diện** chấm ba màn ở khổ 390 và 1280. Sửa, soát lại.
- [ ] **Bước 6: Báo cáo** bốn mục cho chủ, ảnh thật, một lệnh `day-len`; nói rõ **cần triển khai** (migration 0197).

## Còn chờ chủ

- **P2-1** (mục Quyết định).
- Chữ hộp xác nhận xoá hồ sơ / tài khoản: trình cùng ảnh thật ở Task 7.
- m3 của Phần 1 (hai câu chặn gộp hồ sơ khi đơn đã ở Thùng rác): có lời chủ thì làm ở Task 5 Bước 4.
