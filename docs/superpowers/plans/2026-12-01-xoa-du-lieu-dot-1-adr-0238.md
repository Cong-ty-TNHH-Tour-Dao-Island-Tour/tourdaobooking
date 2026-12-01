# Kế hoạch thi công: nút «Xoá» và «Thùng rác», Phần 1 — nền chung và đơn hàng (ADR-0238)

> **Cho người (AI) thi công:** BẮT BUỘC dùng `superpowers:subagent-driven-development` (khuyến nghị) hoặc `superpowers:executing-plans` để làm từng task. Mỗi bước có ô `- [ ]` để đánh dấu.

**Mục tiêu:** Toàn quyền cấp «Quyền xoá» cho từng người; người được cấp xoá được đơn chưa có tiền trong phạm vi mình quản lý; đơn đã xoá biến khỏi mọi đường đọc của mọi vai, chỉ Toàn quyền thấy ở «Thùng rác» và «Khôi phục».

**Kiến trúc:** Trạng thái đã xoá của đơn nằm ở một bảng riêng của module `orders` (`ord_order_trash`, không thêm cột vào `orders`), công bố qua view `v_ord_order_trash` và thêm cột `is_trashed` vào view có sẵn `v_ord_order_flag`. Trigger chặn ghi vào đơn đã xoá ở cơ sở dữ liệu. Quyền xoá là một hàm thuần trong `src/shared/` hỏi bảng quyền hai lần. Một bài quét gọi mọi route đọc theo từng vai và đỏ khi lộ đơn đã xoá (dấu vết chữ **và** con số); danh sách «chưa lọc» chỉ được co lại.

**Công nghệ:** TypeScript, Cloudflare Worker, D1 (SQLite), `node --test`, khung thử `tests/audit/harness.mjs`, giao diện thuần `web/*.ts`.

**Đặc tả:** `docs/adr/ADR-0238-nguoi-duoc-cap-quyen-xoa-du-lieu-vao-cho-chi-toan-quyen-thay.md` (accepted 2026-12-01), cùng phần giữ nguyên của `docs/adr/ADR-0164-*.md` (Đ2–Đ5) và `docs/adr/ADR-0165-*.md` (Đ1–Đ4). Người thi công đọc cả ba.

**Xây trên lỗ đang hở: HC-5.19** (chưa diễn tập khôi phục) — chủ cho phép xây 2026-12-01, khoá `xay_tren_cho_phep_adr_0238` ở `docs/quyen-hoan.json`; phát hành trước hay sau diễn tập chủ chưa nói (hỏi lúc phát hành). HC-4.2 còn mở ở sổ: phần người được cấp không chạm đơn có tiền (ADR-0238 Đ4), nên không rộng hơn ADR-0165.

**Soát:** người kiểm độc lập chỉ đọc soát bản đầu ngày 2026-12-01 (5 Nghiêm trọng, 13 Quan trọng, 19 Nhỏ); bản này đã sửa theo báo cáo đó. Ruling của người điều phối ghi ở mục «Quyết định» và ngay tại bước liên quan.

**Phạm vi:** Phần 1 = nền chung (mã quyền, hàm quyền, khung Thùng rác, bài quét) + nhóm **đơn hàng**. Đếm ngày 1/12: 612 route tất cả, 236 route GET. Mỗi nhóm còn lại (hồ sơ, tài khoản, cấu hình) có **kế hoạch riêng** (mục «Phần 2, Phần 3» cuối tệp). Phần 1 tự chạy được: sau Phần 1, xoá và khôi phục đơn dùng thật được.

## Ràng buộc chung

- Chữ: giao diện, câu lỗi, nhật ký, commit **tiếng Việt có dấu**; không lộ mã thô (`da_xoa`, `DATA_TRASH`) cho người dùng.
- Tên đã chốt (chủ 2026-12-01): nút «Xoá», trang «Thùng rác», nút «Khôi phục», mã quyền «Quyền xoá», chữ thay tên «Đơn đã xoá», câu «Dữ liệu này đã bị xoá». Chữ hộp xác nhận: khai «chờ chọn».
- Mã máy: quyền `DATA_TRASH`; ô `data.trash`, `data.restore`; mã lỗi `da_xoa` (HTTP 410), `don_co_tien`, `ngoai_pham_vi`, `khong_co_quyen_xoa` (403), `don_con_khach_tren_chuyen`, `don_con_ve_mo` (409); hành động nhật ký `order_trashed` «Xoá đơn», `order_restored` «Khôi phục đơn».
- Không xoá cứng, không sửa dòng có sẵn (HC 5.5). Migration chỉ thêm tệp mới; số kế tiếp hôm 1/12 là **0195** (đã kiểm mọi nhánh và thư mục làm việc ngày 1/12; kiểm lại trước khi đặt — `CLAUDE.md` §10).
- Nhật ký không mang SĐT, email, MST, tên khách (HC 5.12, 5.20); chỉ mã đơn, lý do. Lý do do người gõ cũng bị chặn nếu chứa số điện thoại (Task 3).
- Module `orders` là LEGACY: SQL mới chỉ ở tệp nửa nghiêm (`defineSql` + EXPLAIN). Không viết tên bảng `ord_*` thô vào `orders/repository.ts`; câu cũ ở đó cần lọc thì ghép đoạn điều kiện lấy từ tệp nửa nghiêm (Task 4).
- Mỗi task: bài đỏ trước, xanh sau; **xanh khi lưu** (không để bài đỏ qua lần lưu); `npm run typecheck` 0 lỗi; chỉ chạy bài của task. Toàn bộ `npm test`, `npm run test:e2e`, kịch bản Chrome chạy **một lần ở Task 8**. Lệnh chạy nhiều tệp dùng mẫu `'src/modules/orders/*.test.ts'` (Node 22 không nhận tên thư mục).
- Bài «canh» (đã xanh ngay khi viết vì mã sẵn có đúng) thì ghi rõ là bài canh và quan sát đỏ bằng cách phá tạm rồi hoàn nguyên.
- Không `git push`, không gộp `main`, không deploy (`CLAUDE.md` §8). Việc lớn: người kiểm độc lập chỉ đọc sau Task 8.
- Trần gói trang Đơn hàng (`src/goi-trang-nhe.test.ts`, `TRAN_ORDERS`) **không tự nới**: đỏ thì dừng, ghi số byte vượt, chờ chủ duyệt.
- Năm câu C1–C5 chủ đã trả lời ngày 2026-12-01, nguyên văn «theo khuyến nghị cả năm» (qua phiên gốc); chỗ ghi «chủ đã chọn (Cn)» là câu trả lời đó. Riêng C5 (trần gói) chủ chỉ duyệt **cách làm**, chưa duyệt con số.

## Trọng tâm soát (năm ca đặc tả ngầm đòi mà dễ sót)

1. **Đơn bị xoá khi người khác đang mở form sửa / bảng sửa chuyến** → lần lưu kế tiếp nhận 410 «Dữ liệu này đã bị xoá», không phải 500, không lưu một phần. Bài ở Task 4.
2. **Hai lệnh cùng lúc** (hai người cùng xoá; xoá chen giữa khôi phục) → luôn đúng một dòng thùng rác đang mở; người thua nhận 409 `da_xoa`. Bài ở Task 2 và Task 3.
3. **Đường dẫn vé, biên nhận đã gửi khách** của đơn đã xoá → trang 410 dễ hiểu, không lộ tên khách, không 500. Bài ở Task 6.
4. **Đối tác là người quản lý tổ chức**: đơn đã xoá biến khỏi màn tổ chức và danh sách «Trả sau của tôi». Bài quét Task 4 phải gieo tư cách tổ chức cho ghế Đối tác. (Số nợ / hạn mức Trả sau vẫn tính đơn đã xoá — chủ đã chọn (C2).)
5. **Khôi phục khi ngày đi đã qua hoặc dịch vụ đã ngừng bán** → vẫn khôi phục được, đơn y nguyên (bản chụp giá, trạng thái). Bài ở Task 3.

## Quyết định (người lập kế hoạch và người điều phối; đảo ngược được, ghi để soát)

- **Bảng riêng, không thêm cột vào `orders`:** trigger `orders_delivered_lock` liệt kê mọi cột của `orders` (bản mới nhất ở `migrations/0187_*`), thêm cột buộc tạo lại trigger; bảng riêng còn giữ được lịch sử xoá / khôi phục.
- **«Đơn đã có tiền»** = có ít nhất một dòng ở **mọi bảng `bil_*` có cột `order_id`** gắn đơn (kể cả dòng đã huỷ, đã đảo; danh sách bảng lấy bằng quét lược đồ trong bài, để bảng `bil_*` mới không lọt — gồm cả `bil_agent_remittance`, `bil_adjustment_request`, `bil_attribution`), **hoặc** `orders.declared_deposit > 0`. `declared_deposit` là **lời khai** đặt cọc, không vào sổ (`migrations/0136`): giữ nó là cách đọc **thận trọng** chữ «khoản cọc» của ADR-0238 Đ4 (siết, không nới); ghi rõ khi báo chủ. **Không** tính `ord_checkin_payment` (chỉ là dấu chọn «Trả lúc check-in», không chứa tiền — `migrations/0187`), **không** tính `order_money_adjustment` (đổi giá). Lỗi tra cứu → coi như có tiền (từ chối kín).
- **Đua giữa lúc đọc «chưa có tiền» và lúc ghi dòng thùng rác** (M19): `orders` không được nhắc bảng `bil_*` (`src/architecture.test.ts`), nên điều kiện không gác được trong câu chèn. Rủi ro chấp nhận ở quy mô ~30 nhân viên (cửa sổ vài mili giây); ghi ở sổ nhật ký thi công.
- **Trả sau — chủ đã chọn (C2): số nợ và hạn mức Trả sau VẪN tính đơn đã xoá; chỉ ẩn đơn khỏi danh sách.** Nợ Trả sau tính từ khoản thu + dòng sổ (`src/modules/billing/tra-sau.ts`); `tong` gác cổng ngừng hồ sơ / đổi bên đặt, `tongHanMuc` gác hạn mức; câu `credit_order_by_id` (`tra-sau-repo.ts`) phục vụ cổng huỷ. Đúng ADR-0165 Đ2 («số dư từng bên, sổ của Đối tác — không đổi»): **không lọc** `v_ord_don_tra_sau` và các số Trả sau; chỉ bỏ đơn đã xoá khỏi **màn danh sách** «Trả sau của tôi». Tin nhắc hạn Trả sau bỏ qua đơn đã xoá (ADR-0164 Đ3: tác vụ lịch không nói về đơn đã xoá) — bắt buộc, vì trigger Task 2 chặn ghi tin nhắc cho đơn đã xoá và vòng Cron sẽ ném lỗi giữa chừng nếu không bỏ qua.
- **Trigger chặn ghi** áp cho câu `INSERT` vào mọi bảng có cột trỏ đơn (`order_id`, `target_order_id`) và câu `UPDATE` trên `orders`; không chặn `UPDATE` ở bảng con (dọn dẹp của chuyến đã chạy vẫn cần). **Ba bảng vận chuyển trỏ đơn gián tiếp** — `vc_trip_allocation(leg_id, passenger_key)`, `vc_trip_manifest(passenger_row_id)`, `vc_leg_appt_ack(leg_id)` — được chặn **trong hàng rào có sẵn**: `v_ord_order_flag` (đã nằm trong `VIEW_CHO_TRIGGER_VC`, `src/architecture.test.ts`) thêm cột `is_trashed`; trigger chèn của ba bảng đó xét `is_trashed = 0` (Task 2). Không nới `VIEW_CHO_TRIGGER_VC`.
- **Luật kéo theo** (giữ `DATA_TRASH` ⇒ giữ một trong `ADMIN`/`ACCOUNTING`/`SALES_MANAGER`) **không** làm bằng trigger: bài `muc-hien-mo-duoc` dựng mọi tập con quyền thành tài khoản thật (đã phải bỏ một trigger LC-1b để dựng). Chặn ở máy chủ (`roles.ts`) + luật kiểm dữ liệu `R-STF-XOA-1`; ghi «dựa vào kỷ luật + luật kiểm dữ liệu» ở `docs/SO-HANG-RAO.md` (Task 8).
- **Gỡ «Quyền xoá» có hiệu lực ngay lần gọi sau:** `currentStaff` đọc quyền mới mỗi request (`src/modules/auth/index.ts`), không cần đóng phiên. Bài ở Task 3. (ADR-0238 Đ2 dòng cuối đòi kế hoạch kiểm và nói rõ.)
- **Cột `DATA_TRASH` ở mọi hàng cũ là `none`** (ADR-0238 Đ2, nguyên văn «Mọi hàng cũ nhận cột mới với giá trị `none`»), kể cả hàng tự phục vụ `tuPhucVu()` và `me.favorites.write`. Bài nói «tập có ít nhất một mã thì được» sửa thành «có ít nhất một mã khác `DATA_TRASH`».
- **`DATA_TRASH` không phải một vai:** thêm hằng `MA_VAI` (= `PERMISSION_CODES` trừ `DATA_TRASH`) ở `src/shared/permissions.ts`; mọi nơi duyệt `PERMISSION_CODES` như danh sách vai dùng hằng đó (Task 1 Bước 3b). `DATA_TRASH` không vào cổng `*_GATE` nào (route xoá dùng cổng `office`).
- **Dòng `tl_vai`** của mã mới gieo **BẬT**, như `migrations/0140` (ADR-0238 «như 0140»; bài `src/migrations-tro-ly-bang-dieu-khien.test.ts` đòi mọi dòng bật).
- **Toàn quyền mở thẳng đường dẫn** đơn đã xoá thì thấy đủ nội dung, DTO có thêm `daXoa: true`; danh sách thường của Toàn quyền vẫn **không** có đơn đã xoá (ADR-0238 Đ1). «Là Toàn quyền» xét bằng `can(who, "data.restore")`, không viết cứng mã quyền.
- **«Dòng còn hiệu lực» trỏ tới đơn đã xoá (ADR-0164 Đ4, luật kiểm dữ liệu) — chủ đã chọn (C3): hiểu HẸP.** Chỉ cấm khách trên chuyến chưa chạy và vé chưa đóng (`R-ORD-XOA-1..2`, cộng `R-ORD-XOA-3` một dòng mở); dòng phụ trách (`dsp_assignment`, `dsp_sales_owner`) và yêu cầu xác nhận đang chờ (`ord_confirm_request`) giữ nguyên để khôi phục y nguyên (tiêu chí 6–7).
- **Hai câu lỗi về cấp Quyền xoá** dùng chữ «Toàn quyền» (ADR-0238 Đ2; ADR-0042 điều 3 dặn «người phụ trách hệ thống») — **chủ đã chọn (C4): giữ «Toàn quyền», đã chốt**; khai dòng bảng tham chiếu «đã chốt», nguồn lời chủ 2026-12-01.

---

### Task 1: Mã quyền «Quyền xoá» và luật cấp / gỡ

**Tệp:**
- Sửa: `src/shared/permissions.ts` (`PERMISSION_CODES` thêm `"DATA_TRASH"` ở CUỐI; `PERMISSION_LABEL`; `row()` thêm tham số thứ 12 mặc định `"none"`; hằng `MA_VAI`). **Không** thêm hai hàng `data.trash`, `data.restore` ở task này — chúng sang Task 3 cạnh route hỏi chúng (bài `src/permission-enforcement.test.ts` đỏ với ô không được máy chủ hỏi).
- Sửa: `src/shared/roles.ts` (`highPermissionProblem`, `roleAssignmentProblem` cả hai nhánh, luật kéo theo)
- Sửa: `src/modules/auth/mfa-rules.ts` (`allowedFactors`), `scripts/audit-checks.mjs` (danh sách của `R-AUT-MFA-4`; luật mới `R-STF-XOA-1`)
- Sửa: `src/shared/xem-nhu-vai.ts` (`VAI_CHON_DUOC` bỏ `DATA_TRASH`), `web/role-picker.ts` (ô `DATA_TRASH` chỉ hiện cho Toàn quyền, như ô Toàn quyền)
- Sửa (Bước 3b, quyết từng nơi theo `docs/CHANGE-GUIDE.md` công thức e): `web/gui-thong-bao.ts`, `web/huong-dan.ts`, `web/bang-dieu-khien-truong.ts`, `web/tro-ly-cai-dat.ts`, `web/staff.ts`, `scripts/tro-ly-cau-truc-lib.mjs` (đã có ngoại lệ riêng cho `SALES_MANAGER` — làm theo khuôn đó), `src/shared/chinh-sach-dang-nhap.ts`, và mọi chỗ khác `grep -rn "PERMISSION_CODES" web src/shared scripts` cho ra
- Tạo: `migrations/0195_quyen_xoa.sql` (một dòng `stf_permission_type` `sort_order` 12 nhãn «Quyền xoá»; một dòng `tl_vai` **bật** như `0140`; **không** chạm `pty_role_type`; **không** sửa `CHECK` của `aut_session.acting_role`)
- Sửa: `src/shared/bang-tham-chieu-khai-niem.ts` (khái niệm «Quyền xoá», `maNoiBo: ["DATA_TRASH"]`, `trangThai: "da-chot"`, `chuChon: "2026-12-01 (ADR-0238)"`)
- Sửa các bài đếm cứng số mã (danh sách ở mục «Ghi chú Task 1»), `docs/CHANGE-GUIDE.md` công thức e (2^12 = 4096). Con số «Mười một quyền» ở `CLAUDE.md` gốc §1 sửa ở **Task 8** (tệp luật, một lần ghi). `src/modules/parties/CLAUDE.md` không có con số — không sửa.
- Bài: `src/shared/roles.test.ts`, `src/shared/permissions.test.ts`, `src/modules/auth/mfa-rules.test.ts`, `src/audit-invariants.test.ts`, `src/quyen-xoa-cap-go.test.ts` (mới, chạy route thật qua harness)

**Giao diện:**
- Tạo ra: `TOAN_QUYEN_GRANTED: readonly PermissionCode[] = ["DATA_TRASH"]`; `GOC_CUA_QUYEN_XOA: readonly PermissionCode[] = ["ADMIN", "ACCOUNTING", "SALES_MANAGER"]`; `quyenXoaThieuGocProblem(perms: readonly PermissionCode[]): RoleProblem | null` (ở `roles.ts`); `MA_VAI: readonly PermissionCode[]` (ở `permissions.ts`); hằng câu `CAU_QUYEN_XOA_CHI_TOAN_QUYEN = "Chỉ Toàn quyền mới cấp hoặc gỡ Quyền xoá."`, `CAU_QUYEN_XOA_THIEU_GOC = "Quyền xoá chỉ cấp cho người có quyền Quản trị, Kế toán hoặc Quản lý bán hàng. Nhờ Toàn quyền gỡ Quyền xoá trước khi bỏ các quyền đó."` (hai câu đã chốt — chủ đã chọn (C4)).

- [ ] **Bước 1: Viết bài đỏ** ở `roles.test.ts`, mỗi ca một `test(...)`:
  - `roleAssignmentProblem` với `actorLaQuanTri: true`, `next.adds` có `DATA_TRASH` → `{ forbidden: true, message: CAU_QUYEN_XOA_CHI_TOAN_QUYEN }`; cùng ca với dòng chỉnh tay «ngủ» (vai đã sinh `ADMIN`, `adds: ["DATA_TRASH"]` bị luật kéo theo cho qua) → vẫn 403; Quản trị **gỡ** `DATA_TRASH` (`removes`) → 403 cùng câu.
  - Nhân sự (`actorLaQuanTri: false`, không Toàn quyền) thêm hoặc bớt `DATA_TRASH` → 403 cùng câu.
  - `highPermissionProblem(false, ["SALES"], ["SALES","DATA_TRASH"], true)` → 403 cùng câu.
  - Toàn quyền cấp cho tài khoản chỉ có `SALES` → `{ forbidden: false, message: CAU_QUYEN_XOA_THIEU_GOC }`; cấp cho `ACCOUNTING` → `null`.
  - Quản trị đổi vai làm tài khoản `["SALES","SALES_MANAGER","DATA_TRASH"]` mất `SALES_MANAGER` → `{ forbidden: false, message: CAU_QUYEN_XOA_THIEU_GOC }` (từ chối, KHÔNG gỡ ngầm).
  - **Bài canh** (xanh ngay vì `canManageAccount` đọc `SUPER_ADMIN_GRANTED`): `canManageAccount(["ADMIN"], ["SALES","SALES_MANAGER","DATA_TRASH"])` → `true`.
  - `mfa-rules.test.ts`: `allowedFactors(["SALES","SALES_MANAGER","DATA_TRASH"])` → `["TOTP"]`.
  - `permissions.test.ts`: `MA_VAI` không chứa `DATA_TRASH`, độ dài = `PERMISSION_CODES.length − 1`; mọi hàng có sẵn có cột `DATA_TRASH` = `none`.
  - `audit-invariants.test.ts`: `R-STF-XOA-1` xanh với dữ liệu khoẻ, đỏ khi có tài khoản giữ `DATA_TRASH` (dòng `stf_permission` mở) mà không có `ADMIN`/`ACCOUNTING`/`SALES_MANAGER` mở; `R-AUT-MFA-4` đỏ khi tài khoản giữ `DATA_TRASH` còn yếu tố EMAIL sống.
  - `src/quyen-xoa-cap-go.test.ts` (harness), tiêu chí 2 và 13 của ADR-0238:
    - Quản trị gọi `PUT /api/staff/:id/roles` thêm `DATA_TRASH` → 403; Quản trị gỡ `DATA_TRASH` của người đang giữ → 403.
    - Toàn quyền gọi `PUT /api/staff/:id/permissions` thêm `DATA_TRASH` cho tài khoản chỉ có quyền `SALES` → 400 với đúng câu `CAU_QUYEN_XOA_THIEU_GOC` (route này chỉ nhận tài khoản **chưa có vai**, nên gieo tài khoản không vai, không thì 400 đến từ luật khác).
    - `POST /api/staff` (cả hai đường của route, `src/modules/accounts/index.ts`): Nhân sự tạo tài khoản mang `DATA_TRASH` → 403; Toàn quyền tạo tài khoản chỉ `SALES` kèm `DATA_TRASH` → 400 `CAU_QUYEN_XOA_THIEU_GOC`.
    - Toàn quyền cấp cho một Quản lý bán hàng đang có yếu tố EMAIL và một máy được tin → 200; sau đó EMAIL đã kết thúc, máy được tin đã thu hồi, mọi `aut_session` của người đó đã đóng (hành vi có sẵn của `haiLopSauDoiQuyen`); người đó bật lại yếu tố EMAIL → bị từ chối.
- [ ] **Bước 2: Chạy, thấy đỏ.** `node --test src/shared/roles.test.ts src/shared/permissions.test.ts src/modules/auth/mfa-rules.test.ts src/quyen-xoa-cap-go.test.ts` → FAIL (mã chưa có).
- [ ] **Bước 3: Làm.** Thêm mã, `MA_VAI`, hai danh sách và hàm ở trên. Gắn `quyenXoaThieuGocProblem` vào `roleAssignmentProblem` (sau khi tính quyền hiệu lực, trước `highPermissionProblem`) và vào route `PUT /api/staff/:id/permissions`, `POST /api/staff`. Nhánh Quản trị: so dòng chỉnh tay `TOAN_QUYEN_GRANTED` như biến `tayToanQuyen`; nhánh còn lại: theo phép so của `QUAN_TRI_GRANTED`. Migration 0195; `R-AUT-MFA-4` thêm `'DATA_TRASH'`; `R-STF-XOA-1` mới (`level: "fail"`).
- [ ] **Bước 3b: Quyết từng nơi duyệt `PERMISSION_CODES`** (danh sách ở mục Tệp): nơi nào coi mỗi mã là một vai (gửi thông báo theo vai, hướng dẫn theo vai, bảng điều khiển trưởng, trợ lý theo vai, bộ lọc danh sách nhân viên, chính sách đăng nhập) thì dùng `MA_VAI`; nơi nào đúng là cần mọi mã (ô tick quyền ở màn tài khoản — đã xử lý ở `role-picker`) thì giữ. Ghi từng nơi + lý do vào báo cáo task. Không tự đổi hành vi nào khác.
- [ ] **Bước 4: Sửa các bài đếm cứng** (Ghi chú Task 1). Bản chụp `src/muc-giao-dien-hien-trang.json`: **không** chạy `--ghi` chụp nguyên ô (sẽ ghi đè ô giữ có chủ ý `ngoaiTuyen.thanhTab` và hai ô `thanh-tab`, `trang-toi` đang lệch sẵn — `src/muc-giao-dien-hien-trang.test.ts`). Chỉ mở rộng mặt nạ từ 2048 lên 4096 tập (mỗi chuỗi nhân đôi cho bit `DATA_TRASH`, vì mã mới không mở mục nào), so `--rev HEAD` để chắc 2048 tập không có `DATA_TRASH` không đổi; ghi một dòng «chụp lại» ở đầu tệp như các lần trước. Chạy `npm run tham-chieu`.
- [ ] **Bước 5: Chạy lại** các bài ở Bước 2 cùng `src/bang-tham-chieu.test.ts src/roles-schema.test.ts src/migrations-tro-ly-bang-dieu-khien.test.ts src/goi-trang-nhe.test.ts src/audit-invariants.test.ts src/muc-giao-dien-hien-trang.test.ts src/shared/cong-quyen.test.ts` và các bài ở Ghi chú Task 1 → PASS. `goi-trang-nhe` đỏ vì trần gói → **dừng, báo số byte, chờ chủ**. **Không** chạy bốn tệp `src/muc-hien-mo-duoc-*.test.ts` trên máy đang tải nặng (mỗi tệp vài phút); chúng chạy ở Task 8.
- [ ] **Bước 6: Thời gian lượt kiểm GitHub — chủ đã chọn (C1) = (a).** Ước tính trước khi thi công: giữ `SO_PHAN = 4` thì tệp `muc-hien-mo-duoc-1` khoảng 6,5 phút trên GitHub. Làm ở một lần lưu riêng ngay sau Task 2 («Task 1b»): `SO_PHAN` của `tests/audit/muc-hien-mo-duoc-khung.mjs` 4 → 8, thêm bốn tệp mỏng `src/muc-hien-mo-duoc-5..8.test.ts`, chia đôi số giây của bốn tệp cũ ở `scripts/thoi-gian-test.json` cho tám tệp; vẫn 6 việc npm test, tổng 20 việc GitHub. Không bỏ `DATA_TRASH` khỏi bài tập con.
- [ ] **Bước 7: Lưu** `git commit` — «Quyền xoá (ADR-0238 Đ2): mã quyền chỉ Toàn quyền cấp, luật kéo theo, chỉ ứng dụng xác thực».

**Ghi chú Task 1 — bài đếm cứng / bài đỏ vì nghĩa phải sửa** (kiểm kê 1/12; tìm lại bằng `grep -rn "PERMISSION_CODES.length\|2048\|mười một quyền\|11 mã quyền" src tests scripts`): `src/bang-tham-chieu.test.ts` (bài «mười một quyền» → mười hai), `src/shared/tin-chuyen.test.ts` (`2048` → `4096`), `src/shared/han-muc-tu-choi.test.ts`, `src/migrations-tro-ly-bang-dieu-khien.test.ts`, `src/roles-schema.test.ts`, `src/migrations-xem-nhu-vai.test.ts` (`ALLOWED` tính từ `PERMISSION_CODES` trừ `SUPER_ADMIN`, đòi độ dài 10 và chèn từng mã vào `acting_role` — phải trừ cả `DATA_TRASH`, vì mã mới không vào «Xem như»), `src/xem-nhu-vai-khong-lo-toan-quyen.test.ts`, `src/shared/permissions.test.ts` (dòng viết cứng `2048 - 512`; các bài «tập có ít nhất một mã thì được» trên hàng `tuPhucVu()` và `me.favorites.write` → «có ít nhất một mã khác `DATA_TRASH`»), các bài «tập con quyền» khác ở `src/` và `src/shared/` (danh sách trong commit thêm `SALES_MANAGER` — `git show 5f504c335 --stat`, cộng các tệp sinh sau commit đó), `tests/audit/muc-hien-mo-duoc-khung.mjs`. Mã mới **không** vào «Xem như vai trò khác»: đưa vào thì phải dựng lại bảng `aut_session`.

---

### Task 2: Thùng rác của đơn ở cơ sở dữ liệu

**Tệp:**
- Tạo: `migrations/0196_thung_rac_don.sql`
- Sửa: `docs/data-dictionary.json` (bảng, view, cột mới của view `v_ord_order_flag`, `hangDuLieu` từng cột) rồi `npm run dict`
- Bài: `src/migrations-thung-rac-don.test.ts` (mới)

**Giao diện:**
- Tạo ra: bảng `ord_order_trash(id TEXT PK, order_id TEXT NOT NULL REFERENCES orders(id), deleted_at TEXT NOT NULL, deleted_by TEXT NOT NULL, reason TEXT NOT NULL, restored_at TEXT, restored_by TEXT, restore_reason TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, created_by TEXT, updated_by TEXT)` (bốn cột dấu vết theo luật ADR-0003, `src/architecture.test.ts`); chỉ mục duy nhất một phần `ON ord_order_trash(order_id) WHERE restored_at IS NULL`; view `v_ord_order_trash(order_id, deleted_at)` = các dòng `restored_at IS NULL`.
- `v_ord_order_flag` tạo lại (DROP + CREATE trong 0196) giữ nguyên `id, is_confirmed, is_cancelled` và thêm `is_trashed` (`EXISTS` dòng mở trong `ord_order_trash`). Kiểm trước mọi chỗ đọc view này (`src/modules/van-chuyen/chuyen-repo.ts`, `src/modules/orders/index.ts`, trigger ở `migrations/0042`) không dùng `SELECT *`.
- Trigger, mã lỗi đều mở đầu bằng `da_xoa:`:
  - `ord_order_trash_no_delete`; `ord_order_trash_restore_once` (chỉ cho `UPDATE` đặt `restored_at`, `restored_by`, `restore_reason` từ NULL một lần, kèm `updated_at`, `updated_by`; cột khác không đổi);
  - `orders_trash_frozen_update` (`BEFORE UPDATE ON orders` khi đơn có dòng mở trong `v_ord_order_trash`);
  - `<bảng>_khong_ghi_don_da_xoa` (`BEFORE INSERT`) cho **mọi** bảng có cột `order_id` hoặc `target_order_id`, trừ danh sách miễn ở bài kiểm. Trigger của module khác đọc `v_ord_order_trash` (module đó phải có cạnh tới `orders` — `src/architecture.test.ts` `ALLOWED_EDGES`).
  - **Vận chuyển (trỏ đơn gián tiếp):** tạo lại `vc_trip_allocation_leg_open` (`migrations/0042`) với thêm điều kiện `f.is_trashed = 0`; thêm điều kiện tương đương (chỉ đọc `v_ord_leg_key`, `v_ord_passenger_row`, `v_ord_order_flag` — các view đã có trong `VIEW_CHO_TRIGGER_VC`) cho câu chèn `vc_trip_manifest` (`vc_trip_manifest_scope`) và `vc_leg_appt_ack` (`vc_leg_appt_ack_active` hoặc trigger mới tên `vc_…`). Mã lỗi giữ khuôn của trigger cũ, có chữ `da_xoa`.
- Miễn có tên, ghi lý do ngay trong bài: `audit_log` (nhật ký), `ord_order_trash` (chính lệnh), các bảng sổ tiền mà ADR-0165 Đ3 cho chạy tiếp (nộp, quyết toán, hoàn khách, đảo, điều chỉnh, xác nhận công ty đã nhận, phân định, cọc). Riêng `bil_payment_receipt`: chặn **chỉ** khoản thu mới của khách — điều kiện `NEW.kind_code = 'CUSTOMER_PAYMENT' AND NEW.reverses_id IS NULL` (khuôn có sẵn ở `migrations/0088_bil_ma_giao_dich.sql`, `0079_billing_coc_don_huy.sql`); dòng **đảo** chép nguyên `kind_code` của dòng gốc và đặt `reverses_id` (câu `RECEIPT_REVERSAL`, `src/modules/billing/repository.ts`) nên phải đi qua.

- [ ] **Bước 1: Viết bài đỏ** `src/migrations-thung-rac-don.test.ts` trên lược đồ dựng từ mọi migration:
  - `test("mọi bảng có cột trỏ đơn đều có trigger chặn ghi hoặc nằm trong danh sách miễn có lý do")`: quét `sqlite_master` / `pragma_table_info`, so với `MIEN_CHAN_DON_DA_XOA: Record<string, string>`; mục miễn không còn bảng thật → đỏ («miễn thừa»).
  - Đơn có dòng thùng rác mở: chèn `order_service` → lỗi chứa `da_xoa:`; `UPDATE orders SET payment_note = 'x'` → `da_xoa:`; chèn khoản thu khách vào `bil_payment_receipt` → `da_xoa:`; chèn dòng trả lại khách → được; chèn **dòng đảo** của một khoản thu khách có sẵn → được.
  - Đơn đã xác nhận có chặng mở, đưa vào thùng rác: chèn `vc_trip_allocation` (kind `PASSENGER`) cho chặng đó → lỗi; tương tự `vc_trip_manifest`, `vc_leg_appt_ack`.
  - Chèn dòng thùng rác mở thứ hai cho cùng đơn → lỗi ràng buộc duy nhất; `DELETE FROM ord_order_trash` → `da_xoa:`; đặt `restored_at` lần hai → `da_xoa:`.
  - Sau khi đặt `restored_at`: `UPDATE orders`, chèn `order_service`, chèn `vc_trip_allocation` lại được.
- [ ] **Bước 2: Chạy** `node --test src/migrations-thung-rac-don.test.ts` → FAIL.
- [ ] **Bước 3: Dò mọi lệnh ghi chạm nhiều đơn hoặc chạm đơn từ việc khác.** Tìm mọi câu `UPDATE orders` và mọi câu `INSERT` hàng loạt vào bảng có cột trỏ đơn (`grep -rn "UPDATE orders" src/modules`, cùng các câu ghi theo bên đặt, theo tổ chức, theo chuyến). Với từng câu, quyết một trong hai và ghi vào chú thích migration: **miễn theo cột** (`UPDATE OF …` của trigger không gồm cột đó, hoặc khuôn `WHEN` so từng cột) hoặc **câu tự bỏ đơn đã xoá**. Đã biết hai chỗ: các lệnh sổ tiền ADR-0165 Đ3, và **gộp hồ sơ** (ADR-0068) — `orders/nguoi-dat-gop-repo.ts` đổi `booker_party_id` **và `updated_at`** của mọi đơn của hồ sơ phụ trong một câu. Gộp hồ sơ phải **miễn theo cột** cho cả hai cột đó (đơn đã xoá cũng phải trỏ sang hồ sơ còn lại, không thì khôi phục xong đơn trỏ vào hồ sơ đã gộp). Thêm bài đỏ: gộp hai hồ sơ khi hồ sơ phụ có một đơn trong thùng rác → gộp thành công, đơn đó trỏ sang hồ sơ còn lại.
- [ ] **Bước 4: Viết migration 0196** đúng khuôn trigger có sẵn (`BEFORE … WHEN … BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;`, không viết `CASE … END)` trong thân trigger), theo kết quả Bước 3.
- [ ] **Bước 5: Chạy lại** bài Bước 2 cùng `src/architecture.test.ts src/hang-du-lieu.test.ts src/migrations-orders-da-giao.test.ts src/migrations-chuyen-xe.test.ts src/migrations-hanh-khach.test.ts src/modules/orders/nguoi-dat-gop.test.ts` → PASS.
- [ ] **Bước 6: Lưu** — «Thùng rác của đơn ở cơ sở dữ liệu (ADR-0238, ADR-0164 Đ4): bảng riêng, trigger chặn ghi».

---

### Task 3: Lệnh «Xoá» và «Khôi phục» đơn ở máy chủ

**Tệp:**
- Tạo: `src/shared/quyen-xoa.ts` + `src/shared/quyen-xoa.test.ts`; `src/shared/thung-rac.ts` (hằng chung, kiểm lý do)
- Tạo: `src/modules/orders/thung-rac-repo.ts` (nửa nghiêm — thêm vào `NUA_NGHIEM` của `src/architecture.test.ts`), `src/modules/orders/thung-rac-route.ts` (thêm vào `TEP_ROUTE_PHU.orders` của `src/route-write-guard.test.ts`; mảng route của nó trải **trước** `GET /api/orders/:id` trong `orders/index.ts`)
- Sửa: `src/shared/permissions.ts` (hai hàng `"data.trash"`: cột `DATA_TRASH` và `SUPER_ADMIN` `any`, mọi cột khác `none`; `"data.restore"`: `chiToanQuyen()`), `src/shared/permissions.test.ts` (ghim từng ô hai hàng)
- Sửa: `src/route-write-guard.test.ts` (`GUARDS` thêm `quyenXoaDon`, `hoiBang: true`; **luật mới** `ROUTE_XOA`: mọi route xoá — đường kết thúc `/xoa` — phải có lời gọi `quyenXoa…(` được dùng kết quả, kèm bài tự kiểm bộ bắt; luật này là siết, Hiến pháp Điều 9.4), `src/route-access.test.ts` (`SNAPSHOT`), `src/shared/audit-actions.ts` (+ xếp loại ở `src/shared/lich-su-doi-tac.ts` là ẨN và `src/shared/lich-su-noi-bo.ts`), `src/shared/contracts.ts` (trường `daXoa`, kiểu trả về của `GET /api/orders/thung-rac`)
- Sửa: `src/modules/billing/index.ts` (xuất `donDaCoDongTien`), `src/shared/router.ts` (kiểu `ctx` + bảng dịch lỗi: `da_xoa:` → 410), `src/index.ts` (tiêm `ctx.donDaCoTien`, `ctx.donConKhachTrenChuyenMo`, `ctx.donConVeMo`)
- Bài: `src/thung-rac-don.test.ts` (harness)

**Giao diện:**
- `src/shared/thung-rac.ts`: `MA_DA_XOA = "da_xoa"`, `HTTP_DA_XOA = 410`, `CAU_DA_XOA = "Dữ liệu này đã bị xoá"`, `LY_DO_MIN = 3`, `LY_DO_MAX = 300`; `kiemLyDoXoa(lyDo: unknown): string | null` (câu lỗi hoặc `null`): độ dài 3–300 sau khi cắt trắng **và** không chứa số điện thoại / mã có dạng số dài. Dùng **chung một hàm thuần** với khuôn chặn số trong lý do huỷ vé (`chuaMaHoacSdt`, `kiemLyDoHuy` ở `src/modules/ve-dien-tu/index.ts`): nếu hàm đó chỉ nằm trong `ve-dien-tu`, chuyển phần thuần sang `src/shared/` và cho `ve-dien-tu` gọi lại, **không đổi hành vi** của Kho vé (bài sẵn có của `ve-dien-tu` phải xanh nguyên).
- `src/shared/quyen-xoa.ts`: `type KetQuaQuyenXoa = { duoc: true } | { duoc: false; ma: "khong_co_quyen_xoa" | "ngoai_pham_vi" | "don_co_tien" }`; `quyenXoaDon(who: PermissionHolder, don: { ownerId: string; assigned: boolean; coTien: boolean }): KetQuaQuyenXoa`. Thứ tự xét: `can(who, "data.trash")` → `can(who, "order.modify", { ownerId, assigned })` → `coTien && !can(who, "data.restore")`.
- `billing`: `donDaCoDongTien(db: D1Database, orderId: string): Promise<boolean>` — đọc **mọi** bảng `bil_*` có cột `order_id` của chính billing (bài trong `billing` so danh sách bảng của hàm với lược đồ, để bảng mới không lọt); gốc lắp ráp tiêm thành `ctx.donDaCoTien`. Route xoá của `orders` hỏi `ctx.donDaCoTien` rồi **tự** xét `orders.declared_deposit > 0` trong `thung-rac-repo.ts`; một trong hai đúng, hoặc `ctx.donDaCoTien` lỗi / vắng → `coTien = true`.
- `orders` xuất qua `index.ts`: `donTrongThungRac(db, orderId): Promise<boolean>`; `locDonConSong(db, orderIds: readonly string[]): Promise<Set<string>>` (trả các mã **không** trong thùng rác). `DIEU_KIEN_DON_CON_SONG(bietDanh: string): string` (đoạn `NOT EXISTS (SELECT 1 FROM ord_order_trash …)` để ghép vào câu cũ) **chỉ dùng trong `orders`**, không xuất qua `index.ts` (nó đọc thẳng bảng `ord_order_trash`).
- Route (cổng `office`, mặc định từ chối trong thân):
  - `POST /api/orders/:id/xoa` thân `{ lyDo }` → 200 `{ ok: true }`; lỗi 400 `ly_do`, 403 theo `KetQuaQuyenXoa.ma`, 409 `don_con_khach_tren_chuyen` («Còn N khách trên chuyến chưa chạy xong»), 409 `don_con_ve_mo` («Còn N vé đã cấp chưa đóng»), 409 `da_xoa` (đã ở thùng rác). Thân route gọi thẳng `can(staff, "data.trash")` (để `src/permission-enforcement.test.ts` thấy ô được máy chủ hỏi) **và** `quyenXoaDon`.
  - `POST /api/orders/:id/khoi-phuc` thân `{ lyDo }` → 200; 403 nếu không có `can(staff, "data.restore")`; 409 nếu không ở thùng rác.
  - `GET /api/orders/thung-rac` (chỉ `data.restore`) → `{ don: [{ id, maDon, tenHienThi, nguoiXoa, xoaLuc, lyDo }] }`.
- Lô ghi xoá: chèn `ord_order_trash` với điều kiện không có dòng mở → `auditStatement(…, "changes() > 0")` hành động `order_trashed`, `detail` = lý do. Lô khôi phục tương tự với `order_restored`.

- [ ] **Bước 1: Viết bài đỏ** `quyen-xoa.test.ts`: Quản trị có mã + đơn không tiền → `duoc`; Quản trị không mã → `khong_co_quyen_xoa`; Kế toán có mã → `ngoai_pham_vi`; Quản lý bán hàng có mã, đơn người khác không được giao → `ngoai_pham_vi`, đơn của mình → `duoc`; đơn có tiền với người có mã → `don_co_tien`; Toàn quyền + đơn có tiền → `duoc`. `thung-rac.ts`: lý do 2 ký tự → lỗi; lý do có số điện thoại → lỗi; lý do thường → `null`. `permissions.test.ts`: ghim từng ô hai hàng mới.
- [ ] **Bước 2: Viết bài đỏ** `thung-rac-don.test.ts` (harness, theo khuôn `src/dang-nhap-tai-khoan-chua-kich-hoat.test.ts`):
  - tiêu chí 1, 6, 12 của ADR-0238 (403 đúng mã cho từng ca; người xoá gọi khôi phục → 403);
  - gỡ `DATA_TRASH` của một người đang đăng nhập (Toàn quyền, đường đổi quyền có sẵn) → phiên cũ của người đó gọi lệnh xoá → 403 `khong_co_quyen_xoa` (gỡ có hiệu lực ngay);
  - đơn có khách trên chuyến chưa kết thúc → 409 `don_con_khach_tren_chuyen`; đơn có vé đã cấp chưa đóng → 409 `don_con_ve_mo`;
  - lý do có số điện thoại → 400, không có dòng thùng rác, không có nhật ký;
  - xoá hai lần liên tiếp → lần hai 409 `da_xoa`, chỉ một dòng mở;
  - Toàn quyền gọi `GET /api/orders/thung-rac` → 200 và có đơn vừa xoá (chắc router không bắt nhầm «thung-rac» làm `:id` của `GET /api/orders/:id`);
  - nhật ký có `order_trashed` với mã đơn và lý do, không có tên hay SĐT khách;
  - Trọng tâm soát 5: đơn có ngày đi đã qua và dịch vụ đã ngừng bán → khôi phục 200; mọi dòng `orders`, `order_service`, `order_item` giống hệt trước khi xoá.
  - Tiêu chí 7: chạy mọi luật của `scripts/audit-checks.mjs` trên cơ sở dữ liệu của harness (khuôn `violations(db, check)` ở `src/audit-invariants.test.ts`) trước khi xoá, sau khi xoá, sau khi khôi phục → số vi phạm mức `fail` bằng 0 cả ba lần, và số vi phạm mức cảnh báo không đổi qua ba lần, kể cả với đơn có tiền do Toàn quyền xoá.
- [ ] **Bước 3: Chạy** `node --test src/shared/quyen-xoa.test.ts src/shared/thung-rac.test.ts src/thung-rac-don.test.ts` → FAIL.
- [ ] **Bước 4: Làm** hằng, hàm, hai hàng quyền, ba hàm tiêm, repo nửa nghiêm, ba route, hai hành động nhật ký, dòng dịch `da_xoa:` → 410 trong khối bắt lỗi của router (cạnh nhánh `order_delivered`), luật `ROUTE_XOA` ở `route-write-guard.test.ts`.
- [ ] **Bước 5: Chạy lại** cùng `src/route-write-guard.test.ts src/permission-enforcement.test.ts src/route-access.test.ts src/architecture.test.ts src/shared/audit-actions.test.ts` cùng bài sẵn có của `ve-dien-tu` (`'src/modules/ve-dien-tu/*.test.ts'` và các bài `src/*ve*.test.ts` liên quan lý do huỷ) và `npm run typecheck` → PASS.
- [ ] **Bước 6: Lưu** — «Lệnh Xoá và Khôi phục đơn (ADR-0238 Đ3, Đ4, Đ6)».

---

### Task 4: Bài quét đường đọc và lọc trong module đơn

**Tệp:**
- Tạo: `src/thung-rac-quet-duong-doc.test.ts` (harness; dựng sao cho chia được thành nhiều tệp bằng một hằng `SO_PHAN` như `tests/audit/muc-hien-mo-duoc-khung.mjs` — phần chung ở `tests/audit/thung-rac-quet-khung.mjs`)
- Sửa: `src/modules/orders/repository.ts`, các tệp nửa nghiêm của `orders`, `src/modules/orders/index.ts`, `src/modules/orders/xac-nhan-route.ts` (12 route GET của module `orders`: `/api/orders`, `/api/orders/:id`, `/dashboard`, `/dem-nhap`, `/pool`, `/cho-chup-bu`, `/nguoi-lap` (giá trị `ganNhat` của ô chọn lấy từ đơn), `/:id/passengers`, `/:id/thuong-mai`, `/api/to-chuc/:id/nhap-thanh-vien`, `/cho-xac-nhan`, `/chua-co-ban-hang`)

**Giao diện:**
- Bài quét lấy danh sách route thật như `src/route-access.test.ts` làm; với mỗi route GET (khoảng 238 route; `POST /api/ledger/balances` chỉ đọc nên được quét; `POST /api/ve/quet` **không** quét ở đây vì có nhánh ghi lượt quét — bài riêng ở Task 6), mỗi ghế vai trong `GHE = ["SALES chủ đơn", "SALES phụ trách (isSalesOwner)", "SALES_MANAGER", "ACCOUNTING", "ADMIN", "FIELD được giao", "PARTNER bên đặt + người quản lý tổ chức", "DRIVER của chuyến", "DRIVER_PARTNER", "HR", "INTERN"]`, thay tham số `:id`, `:orderId` bằng mã đơn đã xoá, tham số khác bằng mã gieo sẵn; route danh sách gọi thêm `?q=<mã đơn>`.
- **Hai phép đỏ:**
  1. **Dấu vết chữ:** thân trả về chứa mã đơn, `id`, tên khách «Khách Thử Xoá Zq7», tên dịch vụ riêng của đơn đó.
  2. **So trước / sau (số đếm và số tiền — tiêu chí 4 của ADR-0238, ADR-0164 Đ3, ADR-0165 Đ2):** cùng một CSDL thử, gọi mỗi (route, ghế) **trước khi** gieo đơn sẽ xoá và **sau khi** gieo + xoá đơn đó; thân trả về phải bằng nhau sau khi bỏ các trường thời gian. Khác nhau → lộ (ví dụ `/api/orders/dashboard`, `/dem-nhap`, `/api/ledger/unpaid-summary` ô «Còn thiếu tiền»). Route có lý do khác nhau hợp lệ (đồng hồ, số ngẫu nhiên) khai ở `KHAC_HOP_LE: Record<string, string>` kèm lý do.
- `NGOAI_LE_CO_CHU_Y: Record<string, { lyDo: string; dauVetDuocPhep: ("maDon" | "id")[]; soDuocDoi: boolean }>` — liệt kê **từng route** (không dùng mẫu `/api/ledger*`): các route sổ công nợ và Sổ cọc mà ADR-0165 Đ2–Đ3 giữ nguyên (đếm ngày 1/12: 16 route GET dưới `/api/ledger`; phân từng route theo bảng ADR-0165 Đ2 — route tính từ đơn như `/api/ledger/unpaid-summary` và `POST /api/ledger/balances` (số tiền theo đơn) **phải lọc**, không vào ngoại lệ), chi tiết chuyến đã kết thúc (ADR-0164 Đ3), `/api/audit` (chỉ Toàn quyền), và các route trả số nợ / hạn mức Trả sau (chủ đã chọn (C2): số giữ nguyên). Route ngoại lệ **vẫn bị quét**, chỉ với tập dấu vết hẹp hơn: tên khách, tên dịch vụ riêng **không bao giờ** được hiện; mã đơn và `id` chỉ được hiện cho ghế nội bộ, **không** cho ghế Đối tác và Tài xế đối tác; thân trả về phải chứa chữ «Đơn đã xoá» ở chỗ tên.
- `CHUA_LOC_DON: readonly string[]` — route còn lộ, **chỉ được co lại**: route có tên trong danh sách mà không còn lộ → đỏ («chưa lọc thừa»). Hết Task 6, danh sách phải rỗng.
- Ghế `SUPER_ADMIN`: danh sách và số đếm không chứa đơn đã xoá; `GET /api/orders/:id` trả 200 kèm `daXoa: true`.

- [ ] **Bước 1: Viết bài quét**, gieo hai đơn (một sẽ xoá, một đối chứng còn sống), chạy, chép mọi route lộ vào `CHUA_LOC_DON`, thấy xanh; thêm `test("đối chứng: đơn còn sống hiện ở /api/orders")` và `test("đối chứng: so trước / sau bắt được khi gieo thêm một đơn còn sống")` để chắc bài quét đọc đúng. Trọng tâm soát 4: đơn đã xoá có bên đặt là tổ chức mà ghế Đối tác đang là người quản lý, kèm điều khoản Trả sau, để các route tổ chức và Trả sau được quét thật.
- [ ] **Bước 2: Bài canh** cho Trọng tâm soát 1 (sau Task 2–3 đã xanh, vì route ném tiếp lỗi lạ và router dịch `da_xoa:`): đơn bị xoá giữa lúc đọc và lúc lưu → `PUT /api/orders/:id` (nháp), `PUT /api/orders/:id/trip` → 410 `da_xoa`, dòng đơn không đổi. Quan sát đỏ bằng cách tạm gỡ dòng dịch `da_xoa:` ở router → đỏ → hoàn nguyên.
- [ ] **Bước 3: Lọc 12 route của module `orders`**: câu danh sách / đếm ghép `DIEU_KIEN_DON_CON_SONG("o")`; route chi tiết theo mã: `donTrongThungRac` đúng và không có `data.restore` → 410 `{ error: { code: "da_xoa", message: CAU_DA_XOA } }`. Bỏ 12 route khỏi `CHUA_LOC_DON`.
- [ ] **Bước 4: Chạy** `node --test src/thung-rac-quet-duong-doc.test.ts src/thung-rac-don.test.ts 'src/modules/orders/*.test.ts'` và các bài `src/*order*.test.ts` liên quan → PASS.
- [ ] **Bước 5: Đo giờ bài quét** (khoảng 238 route × 11 ghế × 2 lượt so). Ghi số giây vào sổ nhật ký thi công, quy về giây GitHub theo tỉ lệ một tệp đã có số ở `scripts/thoi-gian-test.json` đo cùng lúc trên máy này. Bài quét làm lượt kiểm GitHub ước tính vượt 6 phút → dừng, báo con số, chờ chủ; cách giảm không làm hẹp hàng rào là tăng `SO_PHAN` của bài quét (vẫn trong 6 việc npm test có sẵn) — vẫn trình chủ trước khi làm.
- [ ] **Bước 6: Lưu** — «Bài quét đường đọc của đơn đã xoá; lọc 12 route của module đơn».

---

### Task 5: Lọc ở tiền, biên nhận, phụ trách, hỗ trợ, thông báo

**Tệp:** `src/modules/billing/*` (các route GET của billing mà bài quét báo lộ: khoản thu, biên lai, nhập kế toán, số nợ nhiều đơn, tổng chưa thu, danh sách Trả sau; cùng `tra-sau-repo.ts` cho Cron nhắc hạn), `src/modules/receipt/index.ts` (biên nhận, QR, phiếu công nợ đại lý), `src/modules/dispatch/*` (các route GET của phụ trách), `src/modules/feedback/*` (`/api/feedback/my-orders` và mã đơn gắn phiếu), `src/modules/thongbao/*`, `src/modules/bangtin/*`, `src/index.ts` (`baoThayDoi`)

**Giao diện (theo hạng của từng module ở `src/architecture.test.ts`):**
- `billing`, `dispatch`, `thongbao` (có cạnh tới `orders`): dùng `v_ord_order_trash` trong SQL, hoặc `locDonConSong` / `donTrongThungRac` từ `orders/index.ts`. Không thêm view mới.
- `feedback`: chỉ được đọc ba view của đơn và **không** được import `../orders` (hàng rào ADR-0127) → lọc qua một hàm do gốc lắp ráp tiêm vào `ctx` (khuôn `ctx.isAssigned`). Không nới hàng rào.
- `bangtin` (hạng `KHONG_DB`, `ALLOWED_EDGES` rỗng): lọc ở `src/index.ts` (`baoThayDoi`) trước khi phát sự kiện.
- `receipt` (hạng `KHONG_BANG`, không có SQL): chỉ dùng `donTrongThungRac` từ `orders/index.ts`.
- Sổ công nợ và các hàng chờ của sổ: giữ dòng, thay tên bằng «Đơn đã xoá»; ghế Đối tác không nhận mã đơn lẫn `id` đơn (ADR-0165 Đ3).
- Biên nhận, QR, phiếu công nợ đại lý của đơn đã xoá → 410.
- Trả sau — chủ đã chọn (C2): **không lọc** `v_ord_don_tra_sau` và các số nợ / hạn mức; chỉ bỏ đơn đã xoá khỏi danh sách «Trả sau của tôi». Cron nhắc hạn Trả sau (`tra-sau-repo.ts`) **phải** bỏ qua đơn đã xoá trước khi ghi tin (trigger Task 2 chặn `bil_credit_reminder` của đơn đã xoá; không bỏ qua thì một đơn làm hỏng cả lượt Cron và gửi thư báo lỗi).
- Việc mang từ Task 2 sang Task 6: lọc `donXacNhanTheoMa` và `lichChungChang` của `orders` (đường vận chuyển đọc đơn).

- [ ] **Bước 1:** chạy bài quét, chọn các route của nhóm này còn trong `CHUA_LOC_DON` — đó là bài đỏ. Thêm bài riêng: Cron nhắc hạn Trả sau không ghi tin cho đơn đã xoá; «Bảng tin» không phát sự kiện của đơn đã xoá.
- [ ] **Bước 2:** lọc từng route; bỏ khỏi `CHUA_LOC_DON`.
- [ ] **Bước 3:** chạy `node --test src/thung-rac-quet-duong-doc.test.ts` và bài sẵn có của `billing`, `receipt`, `dispatch`, `feedback`, `thongbao` (mẫu `'src/modules/<tên>/*.test.ts'` và các `src/*.test.ts` liên quan) → PASS. Thêm bài cho tiêu chí 1–7 của ADR-0165 với đơn có tiền do Toàn quyền xoá: số dòng mọi bảng `bil_*` và số dư `v_bil_party_balance` giống hệt trước và sau khi xoá; Kế toán nộp, quyết toán, đảo được dòng của đơn đó; «Doanh thu của tôi» giảm đúng giá trị đơn; ghế Đối tác thấy «Đơn đã xoá» mà không nhận mã đơn; đơn huỷ còn giữ cọc vẫn hiện ở Sổ cọc.
- [ ] **Bước 4: Lưu** — «Lọc đơn đã xoá ở tiền, biên nhận, phụ trách, hỗ trợ, thông báo».

---

### Task 6: Lọc ở vận chuyển, vé, ảnh bàn giao

**Tệp:** `src/modules/van-chuyen/*` (các route GET mà bài quét báo lộ: lịch, chi tiết chuyến, cứu hộ, xe nhận, màn Tài xế, nhắc gọi khách, đề nghị), `src/modules/ve-dien-tu/*` (các route GET, trang công khai `GET /ve/:token` và ảnh vé khách, `POST /api/ve/quet`), `src/modules/anh-ban-giao/*` (các route GET)

**Giao diện:**
- Chuyến **đã kết thúc**: giữ số khách và chi phí; tên, SĐT hành khách của đơn đã xoá thay bằng «Đơn đã xoá» (ADR-0164 Đ3). Chuyến chưa kết thúc không thể có khách của đơn đã xoá (điều kiện xoá ở Task 3, trigger ở Task 2).
- `GET /ve/:token`, `GET /api/ve-khach/:token/anh/:slot` của đơn đã xoá → trang 410 có `CAU_DA_XOA`, không tên khách, không tên dịch vụ.
- `POST /api/ve/quet` vé của đơn đã xoá → 410, không trả mã đơn, **không ghi lượt quét**.

- [ ] **Bước 1:** bài đỏ = các route nhóm này còn trong `CHUA_LOC_DON`, cộng bài Trọng tâm soát 3 (trang vé công khai 410, thân không chứa tên khách, mã 410 chứ không 500) và bài `POST /api/ve/quet` ở trên.
- [ ] **Bước 2:** lọc; bỏ khỏi `CHUA_LOC_DON`; thêm `test("CHUA_LOC_DON rỗng")`.
- [ ] **Bước 3:** chạy bài quét và bài sẵn có của `van-chuyen`, `ve-dien-tu`, `anh-ban-giao` (mẫu `'src/modules/<tên>/*.test.ts'` và các `src/*.test.ts` liên quan) → PASS.
- [ ] **Bước 4: Lưu** — «Lọc đơn đã xoá ở vận chuyển, vé, ảnh bàn giao; danh sách chưa lọc của đơn rỗng».

---

### Task 7: Giao diện — nút «Xoá», trang «Thùng rác», «Khôi phục»

**Tệp:**
- Tạo: `web/hop-ly-do.ts` (`hopCoLyDo({ tieuDe, hauQua: string[], nhanNguyHiem, nhanLyDo, gui: (lyDo) => Promise<string | null> }): void`) dựng trên `moBangTruot` ở `web/bang-truot.ts`; id ô sinh theo `nhanLyDo`; kiểm lý do bằng `kiemLyDoXoa` (Task 3). **Không** sửa `web/ve-kho-huy.ts` (`hopHuyCoLyDo` có chữ ký, ô gõ xác nhận và ngưỡng lý do khác; đổi nó là đổi hành vi Kho vé).
- Tạo: `web/thung-rac.ts`, `public/thung-rac.html`; sửa `package.json` (`build:web`), `scripts/giao-dien/do-khung-ci.mjs` (thêm `{ khoa: "thung-rac", trang: "/thung-rac", bo: "SUPER_ADMIN" }`) **và** `scripts/giao-dien/thoi-gian-khung.json` (số giây ước của màn mới, đo như «cai-dat-lap-don»; thiếu số giây thì một mảnh đo trên GitHub dồn màn và treo), `src/shared/sw-policy.ts` (`PAGES`, `PRECACHE`), `src/shared/muc-giao-dien.ts` (`thungRac: { duong: "/thung-rac", hien: ve("data.restore"), moTrang: ve("data.restore") }`, thanh bên nhóm `TL_HT`), `src/shared/muc-giao-dien-goi.ts`, `src/shared/so-do-trang.ts`
- Sửa: `web/order.ts` (nút «Xoá» hiện khi `quyenXoaDon` cho phép — đơn có tiền thì nút vẫn hiện cho người có mã nhưng hộp báo «chỉ Toàn quyền xoá»; dải «Đơn này đang ở Thùng rác» + nút «Khôi phục» cho Toàn quyền; nhận 410 → `trangThaiToanTrang` loại mới `"da-xoa"` ở `web/trang-thai-he-thong.ts`)
- Sửa: `src/shared/bang-tham-chieu-khai-niem.ts`, `src/shared/bang-tham-chieu-viec.ts` (sáu tên «đã chốt»; dòng nút «Xoá», «Khôi phục» với `noiDat`; chữ hộp xác nhận «chờ chọn»; hai câu lỗi cấp Quyền xoá «đã chốt» — chủ đã chọn (C4)), rồi `npm run tham-chieu`
- Bài: `src/thung-rac-giao-dien.test.ts` (mục menu chỉ hiện cho ô `data.restore`; trang có trong `PAGES` và `build:web`), các bài menu theo «Ghi chú Task 1»

**Nháp đã xoá (chủ đã chọn C6 = (a)):** trang «Thùng rác» hiện cả nháp do chính người lập xoá; Toàn quyền mở được nháp đó từ trang (cổng nháp ADR-0135 ở `GET /api/orders/:id` phải nhường cho ngoại lệ này — chỉ khi nháp đang ở Thùng rác) và khôi phục được. Thêm bài ghim: Toàn quyền mở nháp người khác **chưa xoá** → vẫn 404; nháp người lập đã xoá → 200 `daXoa: true`; người khác không phải Toàn quyền → 404/410 như cũ.

**Nội dung trang «Thùng rác»:** bảng đơn đã xoá (mã, tên hiển thị, ai xoá, lúc nào, lý do, nút «Khôi phục» mở `hopCoLyDo`); khối «Người giữ Quyền xoá» đọc `GET /api/staff`, lọc theo `DATA_TRASH`, mỗi dòng có liên kết mở màn sửa tài khoản có sẵn (không lệnh ghi mới). Hộp xác nhận nút «Xoá» nói hai điều: Toàn quyền khôi phục được; đường dẫn biên nhận, vé, mã QR đã gửi khách sẽ hết hiệu lực.

- [ ] **Bước 1: Viết bài đỏ** `src/thung-rac-giao-dien.test.ts` + chạy → FAIL.
- [ ] **Bước 2: Làm** theo `web/CLAUDE.md` (dựng bằng `h()`, không `innerHTML`, giá trị CSS qua token, ô gõ 16px; ẩn/hiện hỏi bảng quyền `can(...)`).
- [ ] **Bước 3: Chạy** `npm run build:web` rồi `node --test src/thung-rac-giao-dien.test.ts src/bang-tham-chieu.test.ts src/goi-trang-nhe.test.ts src/shared/sw-policy.test.ts src/menu-thiet-lap-nhieu-tang.test.ts src/muc-giao-dien-menu-moi.test.ts src/giao-dien-hoi-bang-quyen.test.ts src/muc-giao-dien-hien-trang.test.ts` → PASS (trần gói đỏ → dừng, chờ chủ).
- [ ] **Bước 4: Viết kịch bản Chrome** `docs/evidence/2026-12-01-thung-rac/kich-ban/thung-rac-smoke.mjs` (theo khuôn `docs/KICH-BAN-CHROME.md`): Quản trị được cấp mã xoá một đơn nháp → đơn biến khỏi «Đơn hàng»; Toàn quyền mở «Thùng rác» → thấy đơn, khôi phục → đơn hiện lại. Trang của tài khoản nào thì mở SAU CÙNG (chung kho cookie).
- [ ] **Bước 5: Lưu** — «Giao diện Xoá, Thùng rác, Khôi phục cho đơn (ADR-0238 Đ6, Tên gọi)».

---

### Task 8: Hàng rào, bất biến, tài liệu, kiểm toàn bộ

**Tệp:** `scripts/audit-checks.mjs` + `src/audit-invariants.test.ts` (`R-ORD-XOA-1`: đơn trong thùng rác còn hành khách trên chuyến chưa kết thúc; `R-ORD-XOA-2`: còn vé đã cấp chưa đóng; `R-ORD-XOA-3`: một đơn có hơn một dòng thùng rác mở; luật ADR-0164 Đ4 hiểu hẹp — chủ đã chọn (C3), không làm luật hiểu rộng); `docs/SO-HANG-RAO.md`; `docs/kernel-18.md` (cột chi tiết dòng 4, 5, 12); `docs/SYSTEM-DESIGN.md` (§6 luồng, §7 route, §8 quyền); `docs/CHANGE-GUIDE.md` (công thức mới: «đưa một loại bản ghi vào Thùng rác» — bảng trash riêng, trigger, cột `is_trashed` cho trigger vận chuyển, bài quét hai phép, `CHUA_LOC_*`); tệp luật (sửa bằng công cụ sửa tệp, **gom mỗi tệp một lần ghi**): `docs/adr/README.md` (dòng 0164, 0165, 0166 trỏ sang 0238), `CLAUDE.md` §1 («Mười một quyền» → «Mười hai», thêm `DATA_TRASH` «Quyền xoá — ADR-0238; chỉ Toàn quyền cấp, đi kèm Quản trị / Kế toán / Quản lý bán hàng» — chỉ khớp mã, không đổi nghĩa luật, `CLAUDE.md` §3); `docs/superpowers/plans/2026-12-01-xoa-du-lieu-thi-cong-nhat-ky.md` (sổ ruling, nợ)

- [ ] **Bước 1: Viết ba luật bất biến**, mỗi luật một ca xanh và một ca đỏ trong `audit-invariants.test.ts`.
- [ ] **Bước 2: Quan sát chặn thật** (P16) cho bốn hàng rào và ghi ngày vào `docs/SO-HANG-RAO.md`: (a) gỡ một trigger `_khong_ghi_don_da_xoa` → `migrations-thung-rac-don.test.ts` đỏ → hoàn nguyên; (b) bỏ lọc một route → bài quét đỏ → hoàn nguyên; (c) gỡ lời gọi `quyenXoaDon` khỏi route xoá → luật `ROUTE_XOA` của `route-write-guard.test.ts` đỏ → hoàn nguyên; (d) cho Quản trị cấp `DATA_TRASH` → `roles.test.ts` đỏ → hoàn nguyên. Thêm dòng «dựa vào kỷ luật + luật kiểm dữ liệu `R-STF-XOA-1`» cho luật kéo theo (không có trigger).
- [ ] **Bước 3: Chạy một lần** `npm run typecheck`, `npm test`, `npm run test:e2e` (tắt mọi `wrangler dev` mồ côi của phiên này trước), kịch bản Chrome ở Task 7 và các dòng của `docs/KICH-BAN-CHROME.md` cho `web/role-picker.ts`, `web/staff.ts`, `web/order.ts` và các tệp `web/` sửa ở Task 1 Bước 3b. Tệp nào quá giờ vì máy tải nặng thì chạy lại riêng tệp đó trước khi coi là đỏ. Ghi số liệu vào sổ nhật ký thi công.
- [ ] **Bước 4: Gọi người kiểm độc lập chỉ đọc** (`nguoi-kiem-doc-lap`) và người đánh giá giao diện (`nguoi-danh-gia-giao-dien`, ảnh khổ 390 và 1280) — người thi công không tự nghiệm thu (N8). Sửa phát hiện, lưu.
- [ ] **Bước 5: Lưu** — «Đợt 1 Phần 1: hàng rào, bất biến, tài liệu (ADR-0238)». Trình chủ ảnh thật và báo cáo bốn mục; hỏi chủ **phát hành trước hay sau diễn tập khôi phục** (khoá `xay_tren_cho_phep_adr_0238` ghi «chưa nói»).

---

## Phần 2, Phần 3 — kế hoạch riêng, lập sau khi Phần 1 nhập bản chính

Mỗi phần dùng lại khung của Phần 1 (`quyen-xoa.ts`, `thung-rac.ts`, `hopCoLyDo`, trang «Thùng rác», bài quét hai phép với danh sách `CHUA_LOC_*` riêng). Kiểm kê lại đường đọc lúc lập kế hoạch, vì mã đổi từng ngày. Bẫy đã thấy ngày 1/12:

**Phần 2 — hồ sơ và tài khoản** (~41 + ~21 route đọc; 17 view `v_pty_*`, 5 view `v_stf_*`)
- `v_stf_staff_label` và các view `v_dsp_*` đọc thẳng `pty_party`: tên hồ sơ đã xoá vẫn lộ qua nhãn tài khoản nếu không xử lý.
- Bảng `staff` không có trigger, và `src/migrations-n1.test.ts` cấm trigger tên `staff_%` / `stf_%`: đặt tên trigger khác.
- **Chưa có** hàm «Toàn quyền cuối cùng» (chỉ có «quản trị viên cuối cùng», tính theo `ADMIN`); phải dựng.
- Xoá tài khoản = ngưng (đường `staff_suspended` có sẵn: đóng phiên, thu hồi máy tin) + dòng thùng rác; đăng nhập (7 route công khai và `currentStaff`) phải từ chối.
- Hồ sơ công ty chủ: chặn có sẵn qua `v_pty_owner_company`; phiếu xoá dữ liệu cá nhân (HC 5.24) vẫn phải tới được hồ sơ đã xoá.
- Tra trùng (`/api/parties/lookup`, `/duplicates`, gợi ý của phiếu đăng ký) không thấy hồ sơ đã xoá → có thể tạo trùng (ADR-0164 «Hệ quả»).

**Phần 3 — cấu hình** (~24 route dịch vụ, ~22 route loại / cấp / mức)
- Dịch vụ là `catalog_item` (không phải `ctl_*`); `catalog_override` **bị xoá cứng** mỗi lần lưu (`saveOverride`) — không đặt dấu xoá ở đó; bảng thùng rác mới đặt trong tệp nửa nghiêm của `catalog`. Đồng bộ Sheet luôn đặt `in_sheet = 1` cho dòng còn trên Sheet → dấu xoá phải tách khỏi `in_sheet` (ADR-0238 Đ7). `getEffectiveServices` là điểm nghẽn của 12 route chỉ mang tên dịch vụ.
- Loại đối tác là `pty_role_type` (module `parties` sở hữu, `pricing` chỉ gọi hàm); cấp là `prc_rate_tier` (không có view công bố); mức hoa hồng `prc_commission_rule` đã có «huỷ» (`voided_at`) — kế hoạch Phần 3 phải nói «Xoá» mức khác «huỷ» thế nào.
- `GET /api/dang-ky/cau-hinh` (công khai) trả tên loại đối tác cho người ngoài: loại đã xoá phải biến khỏi đó.

## Chủ đã trả lời (2026-12-01, qua phiên gốc, nguyên văn «theo khuyến nghị cả năm»)

- **C1 — Thời gian lượt kiểm GitHub:** (a) chia bài «mọi tổ hợp quyền» từ 4 thành 8 tệp, vẫn 20 việc trên GitHub (Task 1 Bước 6, lần lưu «Task 1b»). Bài quét Task 4 cộng thêm: đo ở Task 4 Bước 5, vượt 6 phút thì vẫn trình chủ.
- **C2 — Trả sau:** số nợ và hạn mức Trả sau vẫn tính đơn đã xoá; chỉ ẩn đơn khỏi danh sách.
- **C3 — Luật kiểm dữ liệu «không còn dòng hiệu lực trỏ tới đơn đã xoá»** (ADR-0164 Đ4): hiểu HẸP — chỉ cấm khách trên chuyến chưa chạy và vé chưa đóng; dòng phụ trách giữ nguyên.
- **C4 — Hai câu lỗi về cấp Quyền xoá:** giữ «Toàn quyền» — câu «Chỉ Toàn quyền mới cấp hoặc gỡ Quyền xoá.» đã chốt, nguồn lời chủ 2026-12-01.
- **C5 — Trần gói trang Đơn hàng:** đo con số cuối sau Task 7, rồi trình chủ **MỘT lần** nâng trần đúng bằng số đó. Lời này chỉ duyệt **cách làm**, chưa duyệt con số: không tự nâng trần; chủ duyệt con số lúc trình. Số đo sau Task 1: `web/orders.ts` 119.968 byte / trần 119.868 (+100).

- **C6 — Nháp trong «Thùng rác»** (2026-12-01, qua phiên gốc, nguyên văn «theo khuyến nghị»): (a) — nháp do chính người lập xoá vẫn hiện ở «Thùng rác» kèm tên khách, Toàn quyền khôi phục được; **ngoại lệ có tên của ADR-0135**, chỉ cho nháp người lập tự xoá. Lệnh Xoá với nháp của người khác vẫn 404, kể cả Toàn quyền.
- **Vé điện tử** (báo thêm, chủ không phản đối): đơn còn vé chưa thu hồi (kể cả vé đã dùng) không xoá được, kể cả Toàn quyền — đọc chặt ADR-0164 Đ2, giữ cho Phần 1.
- **C7, C8** (2026-12-01, qua phiên gốc, nguyên văn «theo khuyến nghị cả bốn»):
  - C7(a): đơn đã xoá **vẫn** được đếm vào hạn mức «Từ chối» (lượt từ chối đã xảy ra thật). Cùng lý đó, màn theo dõi lượt quét vé giữ lượt quét của đơn đã xoá.
  - C7(b): mức giá và mức hoa hồng đã chụp vào đơn đã xoá **vẫn** bị khoá sửa (đơn khôi phục được, bản chụp phải giữ đúng).
  - C8-1 = (a), kéo theo C7(c) = (a): với đơn đã xoá, các lệnh sổ tiền trên trang đơn do **Toàn quyền** làm, hoặc Toàn quyền khôi phục đơn rồi Kế toán làm như thường; ảnh chứng từ của đơn đã xoá chỉ Toàn quyền mở; lệnh trên màn Sổ công nợ Kế toán vẫn làm được. Trang đơn đã xoá của Toàn quyền ẩn lệnh sửa đơn, giữ phần tiền và các nút lệnh sổ.
  - C8-2: **cho phép** «Thay lần thu» trên đơn đã xoá — sửa sổ (đảo + ghi lại), không phải khoản thu mới; trigger `bil_payment_receipt` của 0196 miễn khoản thu thay thế.

## Còn chờ chủ

- **Con số nâng trần gói trang Đơn hàng** (C5): trình sau Task 7. Sau Task 3: +158 byte.
- **Phát hành trước hay sau diễn tập khôi phục** (HC-5.19): hỏi lúc phát hành.
