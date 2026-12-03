# Đặc tả — «Quyền xoá» theo vai trò và trang «Dữ liệu đã xoá»

Đi cùng đề xuất ADR-0240 (`2026-12-03-DE-XUAT-ADR-0240-quyen-xoa-theo-vai-tro.md`), thay bản đặc tả một trang sáng 3/12 (lần lưu `78b742691`). Nền đọc: main `d3d807c9a`, đã đưa `e6b4bfd7e` vào nhánh (đều là bản 3.64). **Chủ duyệt 2026-12-04** (ADR-0240 chính thức: `docs/adr/ADR-0240-quyen-xoa-theo-vai-tro-va-ten-du-lieu-da-xoa.md`); tên «Dữ liệu đã xoá» là tên chủ chọn; Đ3 giữ như viết (Quản trị trao quyền qua vai trò). Đặc tả này là căn cứ thi công.

## 1. Việc gì, cho ai, vì sao
Toàn quyền bật «Quyền xoá» một lần cho cả vai trò, thay cho mở từng tài khoản. Trang chứa bản ghi đã xoá mang tên chuẩn hơn và nằm đúng nhóm «Tài khoản & an toàn».

## 2. Màn hình

**2.1. Quản lý tài khoản, khối «Quyền xoá theo vai trò»** (chỉ Toàn quyền thấy, trên danh sách tài khoản):
- Ba dòng: Quản trị, Kế toán, Quản lý bán hàng. Mỗi dòng: công tắc, số người đang có quyền nhờ vai trò, người đổi và lúc đổi gần nhất.
- Gạt công tắc mở hộp xác nhận, nêu: số người sẽ có thêm, số người sẽ mất, số người bị đăng xuất vì đang dùng mã email, số tài khoản kiểu cũ không áp được. Chỉ lưu khi bấm xác nhận.
- Dưới ba dòng: «Người giữ Quyền xoá» (chuyển từ trang Thùng rác), mỗi người ghi nguồn: «theo vai trò» hoặc «cấp riêng»; nút «Sửa» như hôm nay.
- Màn Sửa tài khoản giữ chỗ «Chỉnh riêng cho người này»; người có quyền nhờ vai trò thì có câu chỉ sang «Bớt đi» nếu muốn bỏ (chỉ Toàn quyền thấy; người khác thấy câu nhờ Toàn quyền); dòng xem trước quyền tính cả công tắc.

**2.2. Trang «Dữ liệu đã xoá»** (đường dẫn `/thung-rac` giữ nguyên): chỉ còn danh sách bản ghi và «Khôi phục», kèm một lối sang khối ở 2.1.

**2.3. Chữ đổi** (nguồn: `src/shared/bang-tham-chieu*.ts`; chữ mới khai «chờ chọn» trừ tên trang):

| Chữ hôm nay | Chữ mới |
|---|---|
| Thùng rác (menu, tiêu đề, nhóm bảng tham chiếu) | Dữ liệu đã xoá |
| Thùng rác chưa có đơn nào. | Chưa có đơn nào đã xoá. |
| Chỉ Toàn quyền xem được Thùng rác. | Chỉ Toàn quyền xem được dữ liệu đã xoá. |
| Chỉ Toàn quyền xem và khôi phục được dữ liệu trong Thùng rác. | Chỉ Toàn quyền xem và khôi phục được dữ liệu đã xoá. |
| Đơn này đang ở Thùng rác. | Đơn này đã bị xoá. |
| Đơn này đang ở Thùng rác nên không sửa được. Mở trang đơn, bấm «Khôi phục» trước. | Đơn này đã bị xoá nên không sửa được. Mở trang đơn, bấm «Khôi phục» trước. |
| Đơn này không nằm trong Thùng rác (có thể vừa được khôi phục). Tải lại để xem. | Đơn này không còn trong dữ liệu đã xoá (có thể vừa được khôi phục). Tải lại để xem. |
| Chỉ Toàn quyền cấp hoặc gỡ Quyền xoá, ở màn sửa tài khoản. | Chỉ Toàn quyền cấp hoặc gỡ Quyền xoá, theo vai trò hoặc cho từng người. |
| Quyền xoá chỉ cấp cho người có quyền Quản trị, Kế toán hoặc Quản lý bán hàng. Nhờ Toàn quyền gỡ Quyền xoá trước khi bỏ các quyền đó. | giữ nguyên; chỉ còn gặp khi «Quyền xoá» được cấp riêng |

Đổi cùng lượt: hướng dẫn Quản trị, kho trợ lý và sơ đồ trang (máy sinh), tên việc ở `tro-ly-cau-truc-ten.ts`. **Không đổi** mục nhật ký phiên bản cũ, ADR đã duyệt, migration đã áp, dòng nhật ký thao tác đã ghi, và các đặc tả, kế hoạch có ngày. Biểu tượng thùng rác của nút giữ nguyên.

## 3. Dữ liệu
Bảng mới `stf_role_grant_policy` (module `staff`), chỉ thêm. Cột: `id`, `root_permission_code`, `granted_permission_code`, `enabled` (0/1), `valid_from_at`, bốn cột WHO. Trigger cấm sửa, cấm xoá. Dòng hiệu lực của một cặp là dòng có `valid_from_at` lớn nhất; không có dòng nào là **tắt**. Khoá duy nhất theo cặp và mốc, để hai lần lưu cùng mốc thì một lần bị từ chối. Danh sách mã hợp lệ kiểm ở máy chủ (`GOC_CUA_QUYEN_XOA`, `TOAN_QUYEN_GRANTED`), không `CHECK` liệt kê.

Migration chỉ tạo bảng và trigger, không gieo dòng «bật», không đổi quyền của ai. Số migration: kế tiếp số lớn nhất trên mọi nhánh lúc thi công (lúc soạn lớn nhất là 0196).

## 4. Luật ở máy chủ
- **L1. Một hàm tính quyền.** `effectivePermissions` nhận thêm chính sách hiện hành: tính vai, cộng, bớt như cũ; rồi thêm `DATA_TRASH` khi tập kết quả có quyền gốc đang bật, không có `SUPER_ADMIN`, và `DATA_TRASH` không nằm trong phần bớt. Tham số chính sách là bắt buộc, quên thì lỗi kiểu. Nơi gọi: `src/modules/staff/index.ts` (đổi vai; tạo tài khoản theo vai; duyệt đăng ký, chỉ vai bên ngoài nên kết quả không đổi), `tuDoiQuyenCuaMinh` và `roleAssignmentProblem` ở `roles.ts`, hai chỗ ở `web/role-picker.ts`. Trình duyệt lấy chính sách từ `GET /api/staff` (thêm ba công tắc và nguồn «theo vai trò» hay «cấp riêng» của từng người). Lệnh khẩn `scripts/staff-lib.mjs` ghi đúng danh sách quyền được đưa, không dùng vai, nên theo luật tài khoản kiểu cũ.
- **L2. Đổi công tắc** (`PUT /api/staff/quyen-xoa-theo-vai`, cổng `admin`, ô `admin.manage.superadmin`): đọc **mọi tài khoản có vai, kể cả đang ngưng** (xem trước đếm riêng số ngưng), tính lại bằng L1, ghi **một lô**: dòng chính sách, `stf_permission`, câu của `haiLopSauDoiQuyen` cho người mất mã email, nhật ký `role_grant_policy_changed` (vai, bật hay tắt, số người; không tên, không số điện thoại). Sau lô, đóng Bảng tin của người bị đăng xuất. Người tự đổi công tắc không bị đổi quyền của chính mình (L1 loại `SUPER_ADMIN`). Không chạm chính sách nhiều máy, vì `DATA_TRASH` không thuộc danh sách quyền đặt được của chính sách đó.
- **L3. Xem trước** (`GET …/xem-truoc`) dùng cùng hàm với L2, không ghi gì. Route lưu nhận lại các con số đã xem; lệch thì 409, bắt xem lại.
- **L4. Chỉ Toàn quyền đổi dòng cộng, bớt riêng** `DATA_TRASH` (giữ phép so đầu `roleAssignmentProblem`). Phép so quyền hiệu lực trong `highPermissionProblem` bỏ qua phần chênh `DATA_TRASH` **do vai trò sinh ra**, chỉ khi người làm giữ Quản trị, trên hai đường: đổi vai (`PUT …/roles`) và tạo tài khoản theo vai (`POST /api/staff`). Đường quyền cũ `PUT …/permissions` và tạo tài khoản không vai giữ chặt như hôm nay.
- **L5. Luật kéo theo** (`quyenXoaThieuGocProblem`) giữ nguyên: mất hết quyền gốc mà còn dòng «cấp riêng» thì 400.
- **L6. Đua nhau, hai chiều.** Điều kiện `WHERE` ở câu ghi quyền là **không đủ**: câu bị bỏ qua thì lô vẫn thành công và vai đã ghi. Phải có **câu chốt làm cả lô thất bại** đứng đầu lô, theo khuôn câu gác của lô Xoá đơn:
  - lô đổi vai và lô tạo tài khoản: chốt «chính sách vẫn là bản vừa đọc»;
  - lô đổi công tắc: chốt «chính sách, vai đang mở, quyền đang mở và dòng cộng bớt vẫn như lúc đọc».
  Chốt hỏng ⇒ 409 `chinh_sach_da_doi`, tải lại, không dòng nào đổi. Cách viết: khuôn `DAU_CHAN_XOA` ở `src/shared/thung-rac.ts`, mỗi lý do một dấu riêng. So chính sách bằng `IS NOT` vì «không có dòng» cho ra NULL; chốt của lô đổi công tắc so một dấu vân gộp, đọc vai qua view `v_pty_*`.
  **Nhánh gỡ Quản trị** hôm nay chạy hai lô: đưa về **một lô**, đầu lô là câu chốt «còn quản trị viên khác» (dấu riêng, dịch thành `LAST_ADMIN`) rồi câu chốt chính sách. Bài đua hai Toàn quyền đổi cách đo từ `changes` sang bắt dấu. Nếu thi công thấy không đưa về một lô được thì dừng, báo lại; **không** đặt chốt chính sách ở lô hai, vì lô hai hỏng sẽ để lại quyền đã đổi mà vai chưa đổi.
  Bất biến mới `R-STF-XOA-2` (mức fail, chỉ đọc) là lưới sau cùng: quyền `DATA_TRASH` đang mở của tài khoản có vai, kể cả ngưng, phải đúng bằng kết quả L1. Danh sách vai chép vào SQL có bài đối chiếu `ROLE_CODES`, như `R-STF-XOA-1`.
- **L7. Áp ngay.** Mỗi yêu cầu đọc lại quyền từ CSDL, nên người mất quyền bị từ chối ở lần bấm kế tiếp, không cần đăng nhập lại.

## 5. Xong khi
1. Sau phát hành, trước khi bật: tập quyền mọi tài khoản y như trước (so bằng lệnh chỉ đọc).
2. Toàn quyền bật «Quản lý bán hàng»: người giữ vai thấy «Xoá» ở đơn trong phạm vi của mình và xoá được đơn chưa có tiền; đơn có tiền hoặc ngoài phạm vi vẫn 403. Kế toán không đổi gì.
3. Quản trị gán vai Quản lý bán hàng khi công tắc bật: thành công, người nhận có «Quyền xoá». Gỡ vai: mất, không bị chặn.
4. Quản trị, Nhân sự đổi công tắc, hoặc đổi dòng cộng, bớt `DATA_TRASH`: 403, không dòng nào đổi.
5. «Bớt đi» cho một người: không có quyền dù vai đang bật; tắt rồi bật lại vẫn không có.
6. Người «Cộng thêm» riêng: tắt công tắc vẫn giữ.
7. Người giữ hai vai, một bật một tắt: có. Tài khoản Toàn quyền: không thêm dòng `DATA_TRASH`.
8. Quản lý bán hàng có mã email lúc bật: yếu tố email kết thúc, mọi phiên đóng trong cùng lô; `R-AUT-MFA-4` sạch.
9. Con số ở xem trước bằng số người đổi thật; dữ liệu đổi giữa hai bước: 409.
10. Tài khoản kiểu cũ: không đổi quyền, được đếm ở xem trước.
11. Gán vai chen vào giữa lúc đổi công tắc, và ngược lại: một bên nhận 409, vai và quyền không lệch nhau. Tài khoản ngưng: tính lại đúng, `R-STF-XOA-2` sạch. Quản trị mở Sửa một người có quyền nhờ vai trò rồi lưu không đổi gì: không báo «Sẽ mất», không báo đổi quyền của mình.
12. Phá thử, mỗi cái đỏ rồi hoàn nguyên xanh: bỏ câu chốt L6 (từng chiều); bỏ loại trừ «Bớt đi» ở L1; cho Quản trị gọi L2.
13. Không còn chữ «Thùng rác» ở chữ người dùng thấy (trừ nhật ký phiên bản cũ): bài quét, có danh sách miễn nêu lý do (chữ «thùng rác» tả biểu tượng nút ở hướng dẫn Bán hàng).
14. Menu: «Dữ liệu đã xoá» ở nhóm «Tài khoản & an toàn» cạnh «Nhật ký»; đường dẫn cũ vẫn mở.

## 6. Không làm
Không mở cho vai trò khác hay quyền khác. Không đổi điều kiện xoá (ADR-0238 Đ3, Đ4). Không làm xoá hồ sơ, tài khoản, cấu hình (Phần 2, 3) hay xoá vĩnh viễn (ADR-0239). Không đổi mã máy.

## 7. Tài liệu và hàng rào phải cập nhật cùng lượt
`docs/data-dictionary.json` + `npm run dict`; bảng tham chiếu (sửa mục «Quyền xoá», «Thùng rác», hai mục chữ; thêm khối mới) rồi sinh lại; `docs/SO-HANG-RAO.md` (L4, L6, bài quét chữ); `docs/SYSTEM-DESIGN.md`; `docs/CHANGE-GUIDE.md`; `docs/kernel-18.md` dòng 4, 12; bài hướng dẫn Quản trị; bốn nơi đăng ký hành động nhật ký mới (`audit-actions.ts`, `lich-su-noi-bo.ts`, `lich-su-doi-tac.ts`, `audit/cham-tai-khoan.ts`); nhật ký phiên bản (bước A.0); mục lục ADR; tờ `quyen-hoan.json` (lời cho phép HC-5.19).

## 8. Thứ tự thi công (một phiên, một nhánh, hai phần nhập chung)
1. **Phần A, quyền:** migration và luật thuần L1 (đỏ trước, xanh sau) → route L2, L3 → L4, L6 và bất biến → khối màn hình.
2. **Phần B, tên và chỗ đặt:** chữ, menu, bảng tham chiếu, hướng dẫn, bài quét chữ.
3. Đủ bộ kiểm và e2e một lần cuối; người kiểm độc lập; người đánh giá giao diện; ảnh 390 và 1280 cho chủ duyệt; một lệnh nhập, một lệnh triển khai (có một migration).

**Thứ tự với Phần 2 của ADR-0238** (kế hoạch ở `claude/youthful-hertz-bc23c1`, lần lưu `2262e3209`, mục «Thứ tự với đề xuất ADR-0240»): làm việc này **trước**, không làm song song vì chung vùng mã.
- Phần 2 sẽ chặn chèn `stf_permission` cho tài khoản đã xoá. Lúc này chưa có tài khoản nào xoá được nên L2 chưa vướng. Bên vào bản chính **sau** (dự kiến Phần 2; nếu Phần 2 vào trước thì chính việc này) sửa L2, L3, L6 và `R-STF-XOA-2` để bỏ qua tài khoản đã xoá, và cho «Khôi phục» tài khoản tính lại `DATA_TRASH` theo L1 trong cùng lô. Để sửa một chỗ, L2, L3 và câu chốt dùng **chung một câu chọn tài khoản**.
- Mã bất biến: việc này giữ `R-STF-XOA-2`; Phần 2 dùng `R-STF-DAXOA-1..3`. Số migration đặt lúc thi công.
- Đề xuất ADR-0239 gọi là «chỗ chờ» nên không vướng tên.

## 9. Điều AI tự quyết (chủ bác được)
- Khối công tắc đặt ở Quản lý tài khoản, không ở trang dữ liệu đã xoá: một nơi cấp quyền, một nơi khôi phục.
- Giữ đường dẫn `/thung-rac` và mã máy: đổi thì phải sửa migration đã áp và gần trăm tệp mà người dùng không thấy khác.
- Gạt công tắc không bắt ghi lý do; nhật ký có ai, lúc nào, vai nào, bao nhiêu người.

## 10. Chưa kiểm
- Số Quản lý bán hàng đang dùng mã email, số tài khoản kiểu cũ trên bản chạy thật (xem trước sẽ cho biết).
- Cỡ gói trang Đơn hàng sau khi đổi tên menu. Trần hiện hành 120.479 byte; vượt thì trình chủ.
- Cỡ lô ghi khi số người đông: quy mô khoảng 30 nhân viên; người thi công đo số câu trong lô.
