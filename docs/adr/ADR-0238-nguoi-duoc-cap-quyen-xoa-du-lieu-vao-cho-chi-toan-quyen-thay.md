# ADR-0238 — Nút «Xoá»: người được Toàn quyền cấp quyền xoá một bản ghi; bản ghi rời mọi màn hình, chỉ Toàn quyền còn thấy ở «Thùng rác» và «Khôi phục»

- **Trạng thái:** **accepted** 2026-12-01 — chủ dự án duyệt, nguyên văn: *«Duyệt ADR-0238; cho phép xây trên HC-5.19, có ghi lý do.»* (gõ đúng câu duyệt mẫu ở cuối ADR; lời cho phép ghi ở `docs/quyen-hoan.json`, khoá `xay_tren_cho_phep_adr_0238`). Chủ cho phép **xây**; phát hành trước hay sau diễn tập khôi phục chủ chưa nói, hỏi lại lúc phát hành. Lịch sử: **proposed** 2026-12-01 — AI soạn, không tự duyệt (Hiến pháp N3). Hai vòng người kiểm độc lập chỉ đọc ngày 1/12: vòng một (bản đầu) kết luận «chưa đạt, chỉ cần sửa chữ»; vòng hai (phần sửa) kết luận **ĐẠT**, kèm một thiếu sót về đăng nhập lớp hai và ba chỗ nhỏ — bản này đã sửa cả bốn. **Chủ đã trả lời ba câu** ở mục «Câu chủ đã chọn» ngày 2026-12-01, nguyên văn: *«theo khuyến nghị cả ba câu»*. **Chưa duyệt** ADR và **chưa cho phép xây trên HC-5.19**: hai việc này cần lời riêng của chủ (câu duyệt mẫu ở cuối). Lời chủ dự án ngày 2026-12-01 dẫn tới quyết định, nguyên văn, theo thứ tự:
  1. *«tạo 1 quyết đinh về thiết kế mới, cho phép sửa bản ghi của tất cả dữ liệu nhập vào hệ thống : Đơn hàng, thành viên, hàng hóa dịch vụ,.... để có thể : Thêm mới, sửa, cập nhật, xóa, lưu trữ .... Mục đích là để người dùng có thể chủ động hơn trong việc sử dụng.»*
  2. Sau khi được báo một lần rằng xoá hẳn vướng Hiến pháp: *«ok cho xóa, trái hiến pháp nhưng đây quyết định cuối cùng. Toàn quyền sẽ cấp cho thành viên khác :"QUản trị, kế toán, quản lý bán hàng" được quyền xóa dữ liệu trong bảng điều khiển của toàn quyền, audittrail vẫn hoạt động để biết ai xóa gì, sau hành động xóa , dữ liệu ẩn đi hoàn toàn khỏi tất cả màn hiển thị của mọi vai tương ứng với quyền dữ liệu đó nhưng luôn hiển thị được ở màn của Toàn quyền (tức toàn quyền sẽ là người được permantly xóa sau đó với nút hành động cụ thể )»*
  3. Chọn trong ba cách làm: *«Chọn cách 1, làm hai đợt , chia ra 2 phiên phụ làm song song»*. Cách 1: Đợt 1 là quyết định này (xoá vào chỗ chỉ Toàn quyền thấy, làm được ngay theo luật hiện hành); Đợt 2 là nút xoá vĩnh viễn của Toàn quyền, cần sửa Hiến pháp ở kho luật gốc trước, soạn ở một quyết định riêng song song.
- **Ngày:** 2026-12-01. **Số:** 0238 (kiểm 2026-12-01 trên mọi nhánh cục bộ, `origin/*` và mọi thư mục làm việc: số lớn nhất là 0237).
- **Loại:** việc lớn (dữ liệu, quyền, luật). Người kiểm độc lập chỉ đọc sau khi soạn và sau khi thi công.
- **Cửa:** hai chiều. Mỗi lần xoá khôi phục được về đúng nguyên trạng; không dòng nghiệp vụ nào bị xoá hay sửa. Mã quyền mới gỡ được, nhưng gỡ phải báo lại cho người đang giữ.
- **Số quyết định chạm quyền/dữ liệu trong lượt duyệt này: 1.** Đợt 2 (xoá vĩnh viễn) duyệt ở lượt riêng. Trang ghép: mục «Trang ghép» trong ADR này.
- **Thay (chỉ các câu sau, không sửa chữ ADR cũ — `CLAUDE.md` §8):**
  - [ADR-0164](ADR-0164-toan-quyen-an-du-lieu-vo-hieu-hoa-va-co-lap.md):
    - **Đ1**, câu «Chỉ Toàn quyền, qua thao tác mới `data.hide` (mọi quyền khác là `none`)» → Đ2 và Đ3 dưới đây. Ô `data.hide` không dựng; thay bằng hai ô `data.trash`, `data.restore`.
    - **Tiêu chí nghiệm thu 1**, «Mọi quyền trừ Toàn quyền gọi lệnh ẩn hoặc hiện lại đều bị từ chối» → tiêu chí 1, 2, 12 dưới đây.
    - **Mọi chữ dùng làm tên nút, tên trạng thái hoặc câu báo, ở mọi mục** (dòng «Cửa», Đ2, Đ3, Đ5, «Hệ quả chủ cần biết», «Việc kèm khi thi công», tiêu chí): «Ẩn», «ẩn», «Hiện lại», «Ẩn nhầm», trang «Dữ liệu đã ẩn», câu «Dữ liệu này đã ẩn», chữ «Đơn đã ẩn» → tên chủ đã chọn ở mục «Tên gọi». Nội dung các điều đó giữ nguyên.
  - [ADR-0166](ADR-0166-doi-12-ten-nut-ra-soat-2026-11-04.md): ở **câu 12**, phần nói về nút mới của Toàn quyền, và câu ở mục ghi chú «Nút «Ẩn» mới của Toàn quyền (ADR-0164…) … khi làm sẽ giữ «Ẩn» / «Hiện lại»» → tên chủ đã chọn. Phần nút của Quản trị («Ngừng bán» / «Mở bán lại», nhãn «Đã ngừng bán») giữ nguyên.
  - [ADR-0165](ADR-0165-an-don-co-tien-bang-dao-tien.md): **mọi chữ dùng làm tên nút hay tên trạng thái** — «Ẩn», «ẩn», «Hiện lại», «Đơn đã ẩn» — đọc thành tên mới («Xoá», «Khôi phục», «Đơn đã xoá»). Mọi luật tiền của ADR-0165 giữ nguyên.
- **Giữ nguyên:** ADR-0164 Đ2 (điều kiện xoá được và danh sách không xoá được), Đ3 (cô lập, kể cả ba thứ không bị cô lập), Đ4 (máy giữ ở cơ sở dữ liệu, view, đăng nhập, bộ quét route đọc, `audit-invariants`), nội dung Đ5, nội dung «Hệ quả chủ cần biết», tiêu chí 2–7; ADR-0165 Đ1–Đ4 và tiêu chí. Cả hai ADR đã duyệt 2026-11-04 nhưng **chưa có mã** (kiểm 2026-12-01: không có `data.hide` trong `src/`), nên thay trước khi thi công không đụng hành vi nào đang chạy.
- **Xây trên lỗ đang hở: HC-5.19** (chưa diễn tập khôi phục; quyết định này cần migration cho trạng thái đã xoá, trigger và mã quyền mới). Chủ chọn phương án (a) ở Câu 1, nên phần người được cấp **không** chạm đơn có tiền và vùng sổ tiền (**HC-4.2**) không rộng hơn ADR-0165 đã được cho phép. Theo `CLAUDE.md` §3, khi duyệt chủ nói rõ «Cho phép, có ghi lý do» cho HC-5.19; người soạn **không** suy ra điều đó từ chữ «Duyệt» hay từ câu trả lời ba câu hỏi.
- **Áp luật:** Hiến chương 1.2 (lệnh → kiểm luật và quyền → một lô ghi + dấu vết), 4.1, 4.2 (sổ không bị lọc, không bị sửa), 5.1 (bất biến ở cơ sở dữ liệu lẫn máy chủ), 5.3 (module chủ giữ trạng thái, đọc xuyên qua view), 5.5 (không xoá cứng: «Xoá» ở đây là đặt trạng thái), 5.8 và 5.28 (quyền một bảng, cộng gộp; tách nhiệm vụ theo vai trên đối tượng), 5.12 và 5.20 (nhật ký không mang dữ liệu cá nhân), 5.24 (phiếu xoá dữ liệu cá nhân vẫn tới được bản ghi đã xoá), 5.27 (tên do chủ chọn); ADR-0090 đ1 (tài khoản giữ quyền tiền chỉ Toàn quyền chạm); ADR-0074 điều 1 và 7 (ân hạn và yếu tố đăng nhập lớp hai theo quyền). Hiến pháp N5: không dòng nào bị xoá hay sửa, không bất biến nào bị phá. Xoá thật thuộc Đợt 2.

## Bối cảnh

Hôm nay Nền tảng đã cho sửa khá nhiều. Đơn nháp sửa tự do; đơn đã xác nhận sửa được thông tin chuyến, đổi số khách hay giá bằng dòng điều chỉnh, huỷ có lý do. Hồ sơ và tài khoản sửa và ngưng được. Dịch vụ lấy từ Google Sheet; trong Nền tảng chỉ ngừng bán và ghi đè giá. Thứ còn thiếu là **bỏ hẳn một bản ghi khỏi tầm mắt mọi người**. ADR-0164 và ADR-0165 (duyệt 2026-11-04) đã thiết kế việc đó dưới tên «Ẩn», nhưng chỉ cho Toàn quyền và chưa thi công. Chủ muốn mở việc này cho ba vai, mỗi người do Toàn quyền cấp riêng, để người dùng tự xử lý mà không phải nhờ.

## Đ1 — «Xoá» nghĩa là gì

- Lệnh xoá đặt bản ghi vào **trạng thái đã xoá** (thay cho «đã ẩn» của ADR-0164). Không dòng nghiệp vụ nào bị xoá hay sửa (HC 5.5).
- Toàn bộ phần cô lập của ADR-0164 Đ3 áp dụng, **kể cả với chính người vừa xoá** (lời chủ: «ẩn đi hoàn toàn khỏi tất cả màn hiển thị của mọi vai»). Người không phải Toàn quyền mở thẳng đường dẫn của bản ghi đã xoá thì chỉ thấy câu «Dữ liệu này đã bị xoá», không có nội dung. Màn thường của Toàn quyền cũng không hiện bản ghi đã xoá; Toàn quyền thấy nó ở trang **«Thùng rác»** (Đ6) và mở thẳng đường dẫn được. Người soạn hiểu câu «luôn hiển thị được ở màn của Toàn quyền» là trang đó; chủ muốn bản ghi đã xoá vẫn hiện lẫn trong danh sách thường của Toàn quyền thì nói lại.
- **Hai chỗ vẫn còn một dòng nhắc, có chủ ý** (giữ từ ADR-0164 Đ3 và ADR-0165 Đ3): Sổ công nợ vẫn hiện dòng tiền của đơn đã xoá với chữ «Đơn đã xoá» thay tên (nhân viên nội bộ thấy kèm mã đơn; Đối tác không thấy mã), vì sổ không được lọc (HC 4.2); chuyến xe đã kết thúc giữ số khách và chi phí, hiện «Đơn đã xoá» thay tên. Vì thế lời chủ «ẩn hoàn toàn» đúng với mọi danh sách, tìm kiếm, ô chọn, số đếm, nhưng **không** đúng tuyệt đối với Sổ công nợ và chuyến đã chạy.
- Mỗi lần xoá **bắt buộc lý do** và ghi **một dòng nhật ký trong cùng lô**: ai, lúc nào, lý do, loại bản ghi, mã bản ghi. Không ghi tên khách, số điện thoại hay dữ liệu cá nhân nào (HC 5.12, 5.20). Nhật ký đầy đủ hôm nay chỉ Toàn quyền đọc (ô `audit.view`), đúng ý «audit trail để biết ai xoá gì». Nhật ký cũ của bản ghi (có thể mang họ tên — ngoại lệ đã có ở HC 5.20) cũng chỉ Toàn quyền đọc.
- **Nhật ký không bao giờ bị xoá** bởi lệnh này, và không thuộc loại bản ghi xoá được (đề xuất 4 của người soạn, chủ chưa bác).

## Đ2 — Ai được xoá: Toàn quyền cấp riêng từng người bằng mã quyền «Quyền xoá»

- **Thêm mã quyền thứ mười hai** «Quyền xoá» (mã máy đề xuất `DATA_TRASH`). Bản đồ quyền `src/shared/permissions.ts` thêm hai hàng, thay cho hàng `data.hide` chưa dựng của ADR-0164:
  - `data.trash` (xoá): cột mã mới `any`, Toàn quyền `any`, mọi cột khác `none`;
  - `data.restore` (khôi phục): chỉ Toàn quyền (`chiToanQuyen()`).
  Mọi hàng cũ nhận cột mới với giá trị `none`.
- **Chỉ Toàn quyền cấp hoặc gỡ mã này**, qua đúng đường đổi quyền có sẵn của tài khoản (không dựng lệnh thứ hai). Phải chặn ở **cả hai chỗ** của `src/shared/roles.ts`:
  - `highPermissionProblem` (luật LC-4, so quyền hiệu lực trước và sau, dùng cho mọi đường đổi quyền kể cả tạo tài khoản), **kể cả nhánh Quản trị**: ADR-0176 cho Quản trị đổi mọi quyền trừ Toàn quyền, nên mã mới phải là ngoại lệ thứ hai của nhánh đó;
  - `roleAssignmentProblem` (so dòng chỉnh tay thêm / bớt, kể cả dòng «ngủ» chưa làm đổi quyền hiệu lực — thứ `highPermissionProblem` không bắt), ở **cả hai nhánh**: nhánh Quản trị hôm nay chỉ canh dòng chỉnh tay `SUPER_ADMIN` (biến `tayToanQuyen`), nên phải thêm mã mới vào đúng phép so đó — **chưa có khuôn sẵn** cho mã nào khác ở nhánh này; nhánh còn lại (người làm không phải Quản trị, ví dụ Nhân sự) thêm mã mới theo khuôn phép so dòng chỉnh tay của `QUAN_TRI_GRANTED` — phép so đó hôm nay chặn Nhân sự cấp Quản lý bán hàng, không chặn Quản trị.
  Khai mã trong một danh sách riêng (như `QUAN_TRI_GRANTED` là một danh sách riêng). **Không** thêm vào `SUPER_ADMIN_GRANTED`: `canManageAccount` đọc danh sách đó, nên Quản trị sẽ mất quyền quản lý mọi tài khoản mang mã (ví dụ một Quản lý bán hàng được cấp quyền xoá). Nhân sự cũng không cấp, không gỡ được mã.
- **Luật kéo theo (mới):** tài khoản giữ mã xoá thì **phải** giữ ít nhất một trong `ADMIN`, `ACCOUNTING`, `SALES_MANAGER`. Đây là dạng luật mới cạnh danh sách «cặp không được cùng tồn tại» ở `src/shared/roles.ts` (HC 5.28 chỉ nêu dạng cặp), máy chủ chặn lúc gán. Một lần đổi vai làm tài khoản mất cả ba quyền đó mà vẫn giữ mã thì **máy chủ từ chối**, với câu nói phải nhờ Toàn quyền gỡ «Quyền xoá» trước (theo khuôn câu `CAU_GO_QUAN_TRI_SANG_DOI_TAC`). Không gỡ mã ngầm cùng lô, vì như thế Quản trị gỡ được mã gián tiếp, trái câu «chỉ Toàn quyền gỡ». Hệ quả: Quản trị muốn hạ vai một người đang giữ mã thì phải chờ Toàn quyền gỡ mã trước.
- **Đăng nhập lớp hai (đề xuất của người soạn, chủ chưa bác):** người giữ mã xoá chỉ được dùng ứng dụng xác thực (TOTP), như Quản trị, Toàn quyền, Kế toán hôm nay (`allowedFactors`, ADR-0074 điều 7). Nếu không thêm, mã mới tự rơi vào nhóm «TOTP hoặc email», và một Quản lý bán hàng được cấp quyền xoá chỉ cần mã gửi qua email. **Hành vi thật khi cấp mã** (đường đổi quyền có sẵn, hàm `haiLopSauDoiQuyen` ở `src/modules/accounts/index.ts`): nếu người được cấp đang có yếu tố email, **chính lô cấp quyền** kết thúc yếu tố email, thu hồi mọi máy được tin và **đăng xuất người đó khỏi mọi máy** ngay lúc Toàn quyền bấm cấp. Nếu sau đó người đó không còn yếu tố nào, họ theo hạn ân hạn bật bảo mật hai lớp (14 ngày nếu chưa từng có hạn — `MFA_GRACE_DAYS`, ADR-0074 điều 1; đã có hạn thì giữ hạn cũ). Không có bước «báo trước rồi mới cấp»; nên báo người đó bật ứng dụng xác thực **trước khi** cấp mã.
- Không phải mã bên ngoài: không vào `EXTERNAL_PERMISSIONS`, trigger LC-1 không đổi.
- Toàn quyền tự có mọi ô (`any`, ADR-0014 điều 2), nên xoá được mọi loại mà không cần mã mới.
- **Vì sao một mã quyền:** HC 5.28 nói «thêm vai trò = thêm cột, thêm việc = thêm hàng, không viết điều kiện quyền ở nơi khác». Cấp theo từng người bằng một mã quyền giữ mọi điều kiện quyền trong một bảng, và dùng lại sẵn màn đổi quyền cùng đường ghi quyền có sẵn của module tài khoản (mỗi dòng quyền mang người cấp và lúc cấp). Việc đóng phiên đang mở khi quyền bị **gỡ**: **chưa kiểm** hôm nay có hay không; kế hoạch phải kiểm và nói rõ.

## Đ3 — Mỗi người xoá được gì (đề xuất 1 của người soạn, chủ chưa bác)

Một người xoá được một bản ghi khi **đủ cả bốn**: (i) có ô `data.trash`; (ii) có ô quản lý loại bản ghi đó, **đúng phạm vi** (`own` / `assigned` / `any`) và các luật cấp bậc đi kèm ô đó — tức là hai lần hỏi cùng một bảng quyền; (iii) bản ghi đạt điều kiện của ADR-0164 Đ2; (iv) không thuộc danh sách không xoá được. Bốn điều kiện nằm trong **một hàm thuần duy nhất**, dùng cho mọi route xoá, khai vào `GUARDS` của `src/route-write-guard.test.ts`; giao diện chỉ ẩn/hiện nút bằng chính hàm đó.

Bảng áp dụng (đối chiếu lại từng ô khi lập kế hoạch; giá trị dưới đây đọc từ `permissions.ts` và `roles.ts` ngày 2026-12-01, hai vòng người kiểm độc lập đã đối chiếu):

| Loại bản ghi | Điều kiện ở (ii) | Quản trị | Kế toán | Quản lý bán hàng |
|---|---|---|---|---|
| Đơn chưa có tiền | `order.modify` | mọi đơn | **không** (ô `none`) | đơn mình lập hoặc đang phụ trách (qua quyền Bán hàng đi kèm, `ownOrAssigned`) |
| Đơn đã có tiền | — | **chỉ Toàn quyền** (Đ4, chủ chọn) | | |
| Hồ sơ không gắn tài khoản (khách, đại lý, đối tác) | `party.write` | có | có | có |
| Tài khoản và hồ sơ gắn tài khoản | `account.edit` + `canManageAccount` (cấp bậc) + `chamTaiKhoanTienDuoc` (ADR-0090 đ1) | tài khoản cấp dưới **không** giữ quyền tiền | không | không |
| Dịch vụ | `catalog.hidden.write` | có | không | có |
| Loại đối tác, cấp, mức hoa hồng | `partner.commission.write` | có | có | không |

- **Tài khoản giữ quyền tiền** (Kế toán, Toàn quyền) chỉ Toàn quyền xoá, đúng ADR-0090 đ1 như mọi cổng chạm tài khoản khác (đặt lại PIN, tắt bảo mật hai lớp).
- **Nhân sự** giữ `account.edit` nhưng không nhận được mã xoá, nên không xoá tài khoản.
- **Chỗ đảo chiều có chủ ý:** Kế toán và Quản lý bán hàng không ngưng được hồ sơ (`party.deactivate` chỉ Quản trị) nhưng xoá được hồ sơ không gắn tài khoản. Lý do: ADR-0164 Đ2 chỉ cho xoá hồ sơ **không còn đơn chưa xoá và không còn số dư**, và Toàn quyền khôi phục được; nếu đòi `party.deactivate` thì Kế toán chỉ còn xoá được cấu hình hoa hồng, trái ý chủ muốn mở việc xoá cho cả ba vai.
- **Cấu hình** (dịch vụ, loại đối tác, cấp, mức hoa hồng) vẫn phải **tắt hoặc ngừng bằng nút có sẵn trước** (ADR-0164 Đ2), nên ô ở (ii) chính là ô của nút tắt/ngừng đó.

## Đ4 — Đơn đã có tiền: chỉ Toàn quyền xoá (Câu 1, chủ chọn (a))

«Đơn đã có tiền» = đơn đã từng có ít nhất một khoản thu, khoản trả lại, khoản cọc hoặc dòng sổ công nợ gắn với nó, **kể cả dòng đã huỷ hoặc đã đảo** (đề xuất của người soạn; truy vấn cụ thể do kế hoạch chốt).

- **Quyết định (a), chủ chọn 2026-12-01:** người được cấp chỉ xoá **đơn chưa có tiền**; đơn đã có tiền chỉ Toàn quyền xoá, theo đúng ADR-0165. Lý do: tách nhiệm vụ (HC 5.8, 5.28; ADR-0187 Đ3) — người được cấp thường chính là người lập đơn hoặc người giữ tiền của đơn; xoá một đơn đang lệch tiền làm lỗi biến khỏi màn hình (ADR-0165, «Hệ quả»). Vùng sổ tiền không rộng hơn ADR-0165.
- Hai phương án đã bỏ: (b) người được cấp xoá được cả đơn có tiền, trừ đơn do chính mình lập hoặc chính mình đã ghi khoản thu; (c) người được cấp xoá mọi đơn trong phạm vi Đ3. Cả hai đều phải xây thêm trên HC-4.2.

Khi Toàn quyền xoá đơn có tiền, mọi luật của ADR-0165 áp nguyên: số tính từ đơn thì lọc, số tính từ sổ thì giữ; Sổ công nợ không bị lọc, không ghi dòng nào.

## Đ5 — Loại dữ liệu thuộc Đợt 1: bốn nhóm (Câu 2, chủ chọn giữ)

Đợt 1 giữ đúng **bốn nhóm** của ADR-0164 Đ2: đơn hàng; hồ sơ khách, đại lý, đối tác; tài khoản; cấu hình (loại đối tác, cấp, mức hoa hồng, dịch vụ). Ba ví dụ của chủ (đơn hàng, thành viên, hàng hoá dịch vụ) nằm trong bốn nhóm này.

**Không thuộc** quyết định này: chuyến xe, vé, khoản thu riêng lẻ và dòng sổ tiền (sai thì ghi dòng bù — đề xuất 2 của người soạn, chủ chưa bác), xe, địa điểm, nhóm hỗ trợ và phiếu hỗ trợ, ảnh bàn giao (đã có nút riêng — ADR-0232), nhật ký. Thêm loại nào sau này thì bằng một ADR ngắn, vì mỗi loại mới phải lọc mọi đường đọc của nó, và mỗi lượt duyệt tối đa ba quyết định chạm quyền/dữ liệu (`CLAUDE.md` §9).

## Đ6 — Trang «Thùng rác» của Toàn quyền và nút «Khôi phục»

- **Trang «Thùng rác», chỉ Toàn quyền:** danh sách mọi bản ghi đã xoá, lọc theo loại; mỗi dòng hiện loại, mã, tên (Toàn quyền xem đủ), ai xoá, lúc nào, lý do; mở được bản ghi đầy đủ.
- **«Khôi phục»** (đề xuất 3 của người soạn, chủ chưa bác): chỉ Toàn quyền (ô `data.restore`), bắt buộc lý do, ghi nhật ký. Nội dung ADR-0164 Đ5 giữ nguyên: khôi phục **không tự bật lại** — tài khoản vẫn ngưng, cấu hình vẫn tắt, phải bật bằng nút có sẵn.
- **Phần cấp quyền** («bảng điều khiển của toàn quyền» theo lời chủ): trang có danh sách người đang giữ «Quyền xoá» và lối cấp / gỡ. Lối này gọi **đúng lệnh đổi quyền có sẵn**, không phải lệnh thứ hai (đề xuất của người soạn).
- **Chỗ dành cho Đợt 2:** nút xoá vĩnh viễn, nếu được duyệt, chỉ áp cho bản ghi đang nằm ở «Thùng rác». Quyết định đó soạn song song, không thuộc ADR này và không được suy ra từ ADR này. Theo Hiến pháp bản đang ghim (mục 5.8), điều cấm phá bất biến (N5) áp trên dữ liệu đã phát hành thuộc **hạng tuyệt đối**, không dùng được cơ chế «Nợ hiến pháp» để bẻ tạm; muốn xoá thật thì phải sửa chính Hiến pháp ở kho luật gốc theo Điều 9 — việc của Đợt 2.
- Người đã xoá **không** thấy và **không** tự khôi phục được bản ghi mình xoá; xoá nhầm phải nhờ Toàn quyền.
- Không gửi tin cho ai khi có lần xoá (đề xuất của người soạn; khớp ADR-0165 Đ4).

## Đ7 — Điều mới so với ADR-0164 cho dịch vụ

Dịch vụ đã xoá **không được hiện lại** chỉ vì lần đồng bộ Google Sheet sau còn thấy dòng đó, hay vì Sheet đổi giá. Trạng thái đã xoá tách khỏi cột `in_sheet` (còn trên Sheet hay không) và khỏi cột `hidden` (ngừng bán, giữ nghĩa cũ — ADR-0164 «Việc kèm»). Xoá trong Nền tảng **không** xoá dòng trên Sheet.

## Tên gọi (Câu 3, chủ chọn tên khuyến nghị 2026-12-01) — HC 5.27

Khi thi công, khai các tên dưới đây ở bảng tham chiếu (`src/shared/bang-tham-chieu*.ts`, ADR-0167) với trạng thái **đã chốt**, nguồn: chủ dự án 2026-12-01, nguyên văn «theo khuyến nghị cả ba câu», trả lời Câu 3 của ADR này. `docs/BANG-THAM-CHIEU.md` là bản máy sinh, không sửa tay.

| Chỗ dùng | Tên chủ đã chọn | Phương án đã bỏ | Va chạm đã thấy trong bảng tham chiếu |
|---|---|---|---|
| Nút xoá trên bản ghi đã lưu | **«Xoá»** (giống điện thoại: «Xoá» bỏ vào thùng rác, «Xoá vĩnh viễn» mới mất hẳn) | «Bỏ vào thùng rác»; «Gỡ khỏi danh sách» | chữ «Xoá» đã dùng cho việc **bỏ dòng khỏi form chưa lưu**: «Xoá dòng», biểu tượng thùng rác «Xoá dịch vụ» ở form Tạo đơn, nút «Xoá» tên khách trên form nháp (ghi ở mục «Bỏ khỏi danh sách»); và cho việc **xoá thật**: «Xoá hẳn ảnh», «Xoá ảnh đã chọn», trang «Xoá dữ liệu cá nhân». Bảng tham chiếu phải chia nghĩa theo ngữ cảnh (form chưa lưu / bản ghi đã lưu / xoá thật có chữ «hẳn» hoặc «vĩnh viễn»), và nút mới dùng chữ, không chỉ biểu tượng |
| Trang của Toàn quyền | **«Thùng rác»** | «Dữ liệu đã xoá»; «Đã xoá» | biểu tượng thùng rác ở form Tạo đơn (chỉ là biểu tượng, không phải tên trang) |
| Nút lấy lại | **«Khôi phục»** | «Lấy lại»; «Hiện lại» (tên cũ của ADR-0164) | «Khôi phục mặc định» ở màn Giao diện là việc khác |
| Tên mã quyền mới | **«Quyền xoá»** | «Dọn dữ liệu»; «Được xoá» | không dùng «Xoá dữ liệu»: trùng tên trang «Xoá dữ liệu cá nhân» (HC 5.24) |
| Chữ thay tên trên sổ và chuyến (ADR-0165, ADR-0164 Đ3) | **«Đơn đã xoá»** | «Đơn trong thùng rác» | không |
| Câu khi mở đường dẫn của bản ghi đã xoá | **«Dữ liệu này đã bị xoá»** | «Không còn dữ liệu này» | không |

**Hộp xác nhận của nút «Xoá»** phải nói hai điều bằng lời thường: Toàn quyền khôi phục được bản ghi; đường dẫn biên nhận, vé, mã QR đã gửi khách sẽ hết hiệu lực (ADR-0164 «Việc kèm»). Chữ của hộp này chưa có tên chốt: khai «chờ chọn» khi thi công.

## Đối chiếu

- **Theo Oracle:** đổi trạng thái qua một lệnh có kiểm luật và quyền, cùng lô với dấu vết (Oracle 2; checklist «vết kiểm toán»); luật chặn ghi vào bản ghi đã xoá đặt ở tầng lưu trữ (Oracle 3); quyền xét ai × thao tác × phạm vi dữ liệu (Oracle 4) — đúng hai lần hỏi ở Đ3. Theo hiểu biết chung của người soạn (chưa đối chiếu tài liệu Oracle cụ thể), Oracle Fusion không xoá bản ghi giao dịch mà đặt không hiệu lực, và cấp năng lực qua vai thay vì cờ riêng ngoài mô hình vai.
- **Theo MWG:** kiểm soát bằng thiết kế, chặn tại nguồn (T3) — trigger từ chối ghi vào bản ghi đã xoá, hàm quyền một nơi; năng lực dùng chung (phân quyền) xây một lần, mọi mảng dùng lại (T5) — một mã quyền trong bảng chung thay vì danh sách riêng.
- **Kernel 18:** chạm dòng **4** (quyền: mã mới, hai hàng mới), **5** (vòng đời: trạng thái đã xoá của bốn nhóm), **12** (nhật ký xoá và khôi phục); dòng **2** (hồ sơ đã xoá không hiện khi tra trùng) và **13** (sổ tiền không đổi) chỉ bị nhắc. Không dòng nào đổi trạng thái; cột chi tiết của dòng 4, 5, 12 sửa trong cùng lần lưu khi thi công.
- **Chọn:** đánh dấu trạng thái + một mã quyền cấp riêng + hai lần hỏi bảng quyền. Cách này đúng HC 5.5 (không xoá cứng), HC 5.28 (quyền một bảng), giữ nguyên thiết kế đã duyệt của ADR-0164/0165, và hợp quy mô ~30 nhân viên: không thêm thủ tục duyệt hai người cho mỗi lần xoá, vì mỗi lần xoá đã khôi phục được và Toàn quyền thấy hết.

## Trang ghép (`CLAUDE.md` §9; nội dung theo `docs/adr/README.md`)

1. **Bảng nào nhận loại dữ liệu mới.** Trạng thái đã xoá do **từng module chủ** giữ cho bản ghi gốc của mình và công bố qua view `v_<tiền tố>_*` (ADR-0164 Đ4): đơn (`orders`), hồ sơ (`parties`), tài khoản, dịch vụ (`catalog`), loại đối tác/cấp/mức (`pricing`). Bảng loại quyền (`stf_permission_type`) và bảng quyền của tài khoản nhận thêm một mã mới.
2. **Dòng bản đồ quyền chạm.** Thêm `data.trash`, `data.restore`; thêm một cột cho mọi hàng (mặc định `none`). Hàm quyền xoá **đọc kèm** `order.modify`, `party.write`, `account.edit`, `catalog.hidden.write`, `partner.commission.write` cùng `canManageAccount`, `chamTaiKhoanTienDuoc` — các hàng và hàm này không đổi giá trị. `audit.view` không đổi (chỉ Toàn quyền).
3. **Cổng nào canh cửa nào.** Route xoá đứng sau cổng văn phòng và hỏi hàm quyền xoá trong thân xử lý (mặc định từ chối). Trang «Thùng rác» và route khôi phục đứng sau ô chỉ Toàn quyền. Đường đổi quyền giữ cổng cũ, thêm luật ở `highPermissionProblem` và cả hai nhánh của `roleAssignmentProblem`. **Chỗ giao diện ẩn/hiện bị đổi nghĩa:** nút «Xoá» trên mỗi màn chỉ hiện khi hàm quyền xoá cho phép — giao diện không phải cổng; ô tick quyền ở màn tài khoản hiện mã mới chỉ cho Toàn quyền.

## Phương án bị loại

- **Danh sách người được xoá lưu riêng** (khuôn thành viên nhóm hỗ trợ, ADR-0119): thành nguồn quyền thứ hai ngoài bản đồ quyền, lệch HC 5.28 (ADR-0119 có trước điều 5.28), đúng dạng lỗi 2026-09-24 «bản đồ được đọc nhầm là đang thi hành».
- **Cho cả ba vai xoá mà không cấp riêng** (ô `any` cho ba cột): trái lời chủ «Toàn quyền sẽ cấp cho thành viên khác».
- **Người xoá vẫn thấy và tự khôi phục trong một thời hạn:** trái lời chủ «ẩn đi hoàn toàn khỏi tất cả màn hiển thị».
- **Gỡ mã xoá ngầm khi tài khoản mất cả ba quyền:** Quản trị sẽ gỡ được mã gián tiếp, trái «chỉ Toàn quyền gỡ».
- **Người được cấp xoá cả đơn có tiền** (phương án (b), (c) ở Đ4): chủ chọn (a).
- **Xoá thật ngay ở lệnh này:** thuộc Đợt 2, cần sửa Hiến pháp ở kho luật gốc trước (Đ6).

## Hệ quả chủ cần biết

- **Chữ «Xoá» nhưng dữ liệu vẫn còn** cho tới khi có Đợt 2. Hộp xác nhận phải nói rõ, để người dùng không tưởng đã mất hẳn.
- **Sổ công nợ và chuyến xe đã chạy vẫn còn một dòng «Đơn đã xoá»** (nhân viên nội bộ thấy kèm mã đơn), có chủ ý, vì sổ tiền không được lọc (ADR-0165, ADR-0164 Đ3).
- **Xoá nhầm chỉ Toàn quyền cứu được**; người xoá không còn thấy bản ghi.
- **Đơn đã có tiền chỉ Toàn quyền xoá.** Người được cấp gặp đơn có tiền thì nhận câu báo, phải nhờ Toàn quyền.
- **Kế toán không xoá được đơn** theo đề xuất 1, vì hôm nay Kế toán không sửa đơn. Kế toán xoá được hồ sơ không gắn tài khoản và cấu hình hoa hồng. **Tài khoản Kế toán chỉ Toàn quyền xoá.**
- **Quản trị không hạ vai được người đang giữ «Quyền xoá»** cho tới khi Toàn quyền gỡ quyền đó trước.
- **Quản lý bán hàng đang dùng mã email để đăng nhập lớp hai sẽ bị đăng xuất khỏi mọi máy ngay lúc được cấp «Quyền xoá»**, và từ đó chỉ dùng được ứng dụng xác thực (đề xuất ở Đ2). Nên báo người đó bật ứng dụng xác thực trước khi cấp.
- **Đường dẫn đã gửi khách sẽ chết** khi đơn bị xoá, cho tới khi Toàn quyền khôi phục (ADR-0164).
- **Hồ sơ đã xoá không hiện khi tra trùng**, nên có thể tạo hồ sơ trùng; khôi phục rồi phải gộp (ADR-0164).
- **Thêm một mã quyền làm mọi bài kiểm «tập con quyền» chạy gấp đôi** (từ 2^11 lên 2^12 tập — `src/modules/parties/CLAUDE.md`); kế hoạch phải đo thời gian bộ kiểm.
- **Việc lớn hơn vẻ ngoài** (như ADR-0164): sửa mọi đường đọc của bốn nhóm. **Chưa kiểm:** số route và số màn cần sửa; kế hoạch thi công phải đếm.
- **Migration lên bản chính thức** trong lúc diễn tập khôi phục dữ liệu (HC-5.19) vẫn chưa làm.

## Việc kèm khi thi công

Như ADR-0164 «Việc kèm», cộng:

- **Mã quyền mới:** `PERMISSION_CODES`, `PERMISSION_LABEL`; danh sách chỉ-Toàn-quyền-cấp và luật kéo theo ở `src/shared/roles.ts` (`highPermissionProblem`, cả hai nhánh của `roleAssignmentProblem`); ô tick ở màn tài khoản.
- **Đăng nhập lớp hai:** thêm mã vào `allowedFactors` ở `src/modules/auth/mfa-rules.ts` **và** vào danh sách viết cứng của bất biến `R-AUT-MFA-4` ở `scripts/audit-checks.mjs` (hôm nay là `'ADMIN','SUPER_ADMIN','ACCOUNTING'`); bài `src/audit-invariants.test.ts` đối chiếu hai danh sách này, sửa một bên thì `npm test` đỏ.
- **Migration** (theo khuôn `migrations/0140_quan_ly_ban_hang.sql`, nhưng **không** chạm `pty_role_type`: mã quyền xoá không phải vai hồ sơ): một dòng `stf_permission_type` (bảng quyền của tài khoản có khoá ngoại bắt buộc tới đó — `migrations/0012`); một dòng công tắc trợ lý theo mã quyền (`tl_vai`, như `0140`); rà ràng buộc `acting_role` của «Xem như vai trò khác» (`migrations/0145_xem_nhu_vai.sql`, `CHECK` liệt kê mã). Nếu cho mã mới «xem như» được thì phải dựng lại bảng `aut_session` (SQLite không sửa `CHECK` tại chỗ), một việc tốn — người soạn đề xuất **không** đưa mã này vào «xem như». Luật kéo theo ở cơ sở dữ liệu nếu làm được (HC 5.1), không thì ghi «dựa vào kỷ luật» và thêm luật `audit-invariants`.
- **Bản đồ quyền:** hai hàng ở `src/shared/permissions.ts` và bài ghim từng ô; hàm quyền xoá trong `GUARDS` của `src/route-write-guard.test.ts`.
- **Tên:** sáu dòng «đã chốt» ở `src/shared/bang-tham-chieu*.ts` theo mục «Tên gọi», chia nghĩa «Xoá» theo ngữ cảnh; chữ hộp xác nhận khai «chờ chọn».
- **Sổ và tờ khai:** `docs/SO-HANG-RAO.md` (hàm quyền xoá trong `GUARDS`, trigger); `docs/data-dictionary.json` + `npm run dict`; cột chi tiết dòng 4, 5, 12 của `docs/kernel-18.md`.
- **Lúc nhập vào bản chính:** dòng mục lục của ADR-0164, ADR-0165, ADR-0166 trong `docs/adr/README.md` thêm chỉ dẫn sang ADR-0238.

## Tiêu chí nghiệm thu

1. Quản trị, Kế toán, Quản lý bán hàng **chưa** được cấp mã gọi lệnh xoá → từ chối (403). Được cấp → xoá được đúng các ô ở bảng Đ3; ngoài phạm vi (ví dụ Quản lý bán hàng xoá đơn của người khác, Kế toán xoá đơn, Quản trị xoá tài khoản Kế toán) → 403.
2. Không gán được mã xoá cho tài khoản thiếu cả `ADMIN`, `ACCOUNTING`, `SALES_MANAGER` (gồm Nhân sự, Bán hàng thuần, Đối tác) → máy chủ từ chối lúc gán. Quản trị hoặc Nhân sự cấp hoặc gỡ mã cho người khác → 403, ở **cả ba đường**: gán vai (kể cả dòng chỉnh tay thêm / bớt), đường đổi quyền cũ `PUT …/permissions`, tạo tài khoản mới mang mã.
3. Đổi vai làm tài khoản mất quyền cuối cùng trong ba quyền khi còn mã xoá → bị từ chối với câu hướng dẫn nhờ Toàn quyền gỡ mã. Không bao giờ có tài khoản giữ mã mà thiếu cả ba — có luật kiểm ở `audit-invariants`.
4. Sau khi xoá, **người xoá** và mọi vai khác (kể cả Đối tác, Tài xế) không thấy bản ghi ở bất kỳ danh sách, tìm kiếm, ô chọn, số đếm hay màn chi tiết nào (bộ quét của ADR-0164 Đ4), **trừ hai chỗ có chủ ý** ở Đ1: dòng «Đơn đã xoá» trên Sổ công nợ và trên chuyến đã kết thúc. Thêm cố ý một route không lọc → bài quét đỏ; hoàn nguyên → xanh (ghi sổ hàng rào).
5. Toàn quyền thấy bản ghi ở «Thùng rác», với ai xoá, lúc nào, lý do. Dòng nhật ký có mã bản ghi, không có tên, số điện thoại, email.
6. Người được cấp xoá đơn đã có tiền → từ chối với câu nói rõ lý do; Toàn quyền xoá được, và mọi tiêu chí của ADR-0165 đạt.
7. Khôi phục: chỉ Toàn quyền; mọi dòng của bản ghi giống hệt trước khi xoá; `audit-invariants` đạt trước khi xoá, sau khi xoá và sau khi khôi phục; tài khoản vẫn ngưng, cấu hình vẫn tắt.
8. Không xoá được chính mình, tài khoản Toàn quyền cuối cùng, hồ sơ công ty chủ.
9. Xoá một dịch vụ rồi chạy đồng bộ Sheet (dòng còn trên Sheet, kể cả khi Sheet đổi giá) → dịch vụ vẫn không hiện cho người lập đơn.
10. Sáu tên ở mục «Tên gọi» có dòng «đã chốt» ở bảng tham chiếu; chữ hộp xác nhận có dòng «chờ chọn»; bài so chữ nút xanh.
11. Hàm quyền xoá là **một** hàm thuần, có trong `GUARDS`: thêm cố ý một route xoá không hỏi hàm đó → `src/route-write-guard.test.ts` đỏ; hoàn nguyên → xanh.
12. Người đã xoá (có mã xoá, không phải Toàn quyền) gọi lệnh khôi phục chính bản ghi mình vừa xoá → 403.
13. (Nếu chủ không bác đề xuất đăng nhập lớp hai ở Đ2.) Cấp mã xoá cho một Quản lý bán hàng đang có yếu tố email: trong cùng lô, yếu tố email bị kết thúc, máy được tin bị thu hồi, mọi phiên đăng nhập của người đó bị đóng; sau đó người đó bật lại yếu tố email → bị từ chối; `R-AUT-MFA-4` không báo vi phạm với tài khoản đó.

## Câu chủ đã chọn (2026-12-01, nguyên văn «theo khuyến nghị cả ba câu»)

1. **Đơn đã có tiền ai được xoá?** → **(a)**: chỉ Toàn quyền; người được cấp chỉ xoá đơn chưa có tiền (Đ4).
2. **Đợt 1 có giữ bốn nhóm dữ liệu của quyết định 4/11 không?** → **Giữ bốn nhóm**; loại khác thêm sau bằng quyết định ngắn (Đ5).
3. **Tên gọi** → «Xoá», «Thùng rác», «Khôi phục», mã quyền «Quyền xoá», chữ trên sổ «Đơn đã xoá», câu «Dữ liệu này đã bị xoá» (mục «Tên gọi»).

**Chủ đã duyệt 2026-12-01** bằng đúng câu duyệt mẫu: «Duyệt ADR-0238; cho phép xây trên HC-5.19, có ghi lý do.» Bước kế tiếp: kế hoạch thi công ở `docs/superpowers/plans/`.

## Bổ sung sau duyệt (2026-12-02)

Chủ dự án trả lời ba câu lúc phát hành Phần 1, nguyên văn *«Duyệt trần +280 byte, theo khuyến nghị cả ba câu»* (chat trực tiếp ở phiên thi công serene-wilbur). Không sửa chữ các mục trên; các điểm sau đọc kèm:

- **Đ1, câu «Dữ liệu này đã bị xoá»** (Câu 3): với **đơn** (Phần 1), câu này (mã 410) chỉ trả cho người **từng xem được** đơn. Người vốn không xem được vẫn nhận đúng câu «không tìm thấy» / «không có quyền» như với đơn còn sống, để không ai dò được đơn nào đã xoá. Loại bản ghi của Phần 2, 3 quyết theo kế hoạch riêng của phần đó.
- **Phát hành** (Câu 1): Phần 1 phát hành **sau** buổi diễn tập khôi phục dữ liệu (HC-5.19); buổi diễn tập chạy trên bản chính chưa có Phần 1. Ghi ở khoá `xay_tren_cho_phep_adr_0238` của `docs/quyen-hoan.json`.
- **Điểm xác nhận** (báo cáo cho chủ 2026-12-02 ghi «mặc định theo khuyến nghị nếu bạn không nói gì»; lời chủ chỉ nhắc ba câu, chủ **chưa nói riêng** các điểm này — người điều phối áp khuyến nghị theo quy ước đó): Toàn quyền cũng không sửa được đơn đã xoá, phải «Khôi phục» trước (ADR-0164 Đ4). Ba nhóm lệnh vẫn chạy trên đơn đã xoá: gộp hồ sơ, gỡ hẳn ảnh bàn giao (mọi lý do gỡ của ADR-0232 Đ7, Đ8), huỷ vé và bỏ lượt quét. Riêng lệnh **ẩn** ảnh bàn giao (ADR-0232 Đ7) phải «Khôi phục» đơn trước, vì ẩn là một chiều. Báo cáo cho chủ có một dòng xếp «ẩn / gỡ ảnh» vào nhóm vẫn chạy và dòng ngay sau khuyến nghị ngược lại, nên điểm ẩn ảnh được báo lại chủ một lần; chủ muốn giữ cách cũ (ẩn được trên đơn đã xoá) thì đảo bằng một lần sửa nhỏ.

## Bổ sung sau duyệt (2026-12-03)

Chủ dự án, chat trực tiếp ở phiên thi công serene-wilbur, nguyên văn: *«theo khuyến nghị cả ba câu, đồng thời trong thao tác Xóa bản ghi, không cần ghi những dòng kiểu "Đơn sẽ biến khỏi mọi màn hình, kể cả với bạn. Toàn quyền vẫn khôi phục được đơn này ở trang Thùng rác. " Chỉ cần hỏi đơn giản là : Bạn có chắc chắn muốn xóa hay không, đây là thao tác không thể đảo ngược? đồng thời không bắt buộc ghi lý do xóa»*. Không sửa chữ các mục trên; các điểm sau đọc kèm:

- **Đ1, «Mỗi lần xoá bắt buộc lý do»: thay bằng không bắt buộc.** Ô lý do vẫn có, để trống thì Thùng rác và nhật ký ghi «Không nêu lý do». Nhật ký vẫn ghi ai, lúc nào, loại, mã bản ghi trong cùng lô. Lý do có chữ vẫn không được mang số điện thoại, email, mã vé. «Khôi phục» (Đ6) vẫn bắt buộc lý do: chủ chỉ nói «lý do xóa».
- **Hộp «Xoá» chỉ còn một câu hỏi**, dùng chung cho mọi loại bản ghi: «Bạn có chắc chắn muốn xoá hay không? Đây là thao tác không thể đảo ngược.» Câu này đúng với người bấm xoá; Toàn quyền vẫn «Khôi phục» được (Đ6 không đổi).
- **Ba câu đã trình kèm khuyến nghị** (chủ: «theo khuyến nghị cả ba câu»): (1) câu chặn khi gộp hồ sơ có «Đơn đã xoá» nói thêm «Đơn đã xoá thì nhờ Toàn quyền «Khôi phục» trước.»; (2) đơn nháp đã xoá không còn chặn gỡ vai được hưởng cuối cùng (ADR-0155 C3 đọc là đơn nháp **chưa xoá**); (3) số đơn đã xác nhận ở màn «Ngừng bán theo ngày» không đếm đơn đã xoá.
- **Rủi ro đã biết của (2):** khôi phục đơn nháp sau khi vai đã gỡ thì lúc xác nhận đơn đó không có hoa hồng và không ai được báo. Chỉ Toàn quyền khôi phục được.
- **Đối chiếu:** Oracle và MWG đều giữ dấu vết ai, việc gì, lúc nào cùng lô ghi; lý do chỉ bắt khi luật đòi (Hiến chương 5.12). Ở quy mô Tour Đảo, bỏ bắt buộc lý do không làm mất dấu vết đó. Kernel 18: chạm dòng **12** (nhật ký thao tác) ở nội dung lý do; nhật ký vẫn ghi cùng lô, trạng thái dòng không đổi.

## Bổ sung sau duyệt (2026-12-05) — Phần 2: hồ sơ và tài khoản

Không sửa chữ các mục trên; các điểm sau đọc kèm.

**Nguồn của từng điểm:**
- Lời chủ được chép nguyên văn.
- Phần ghi «cách áp» là của người điều phối. **Chủ duyệt phần này bằng lượt nhập nhánh Phần 2** (`claude/xoa-phan-2-ho-so-tai-khoan-d9733c`) vào bản chính.
- Lý do chi tiết nằm ở kế hoạch `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-ho-so-tai-khoan.md` và sổ điều phối `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-thi-cong-nhat-ky.md`.

### P2-1, P2-2 — lời chủ

Chủ gõ ở phiên chính «Thiết kế quản lý dữ liệu toàn hệ thống» ngày 2026-12-03 lúc 18:17, nguyên văn: *«báo phiên Đợt 1: theo khuyến nghị cả ba câu»*. Ba câu đó là P2-1, P2-2, P3-1 ở mục «Chủ trả lời ba câu» của kế hoạch Phần 2. P3-1 thuộc Phần 3 và sẽ ghi ở lần bổ sung của Phần 3.

- **P2-1:** xoá được nhân viên từng lập đơn khi người đó không còn việc dở. Tên người đó vẫn hiện trên đơn cũ, sổ tiền, phiếu hỗ trợ và chuyến đã chạy.
  - Đây là **ngoại lệ có tên** của Đ1 («ẩn hoàn toàn») và của tiêu chí nghiệm thu 4. Ngoài hai chỗ «Đơn đã xoá» đã có, **tên** hồ sơ hoặc tài khoản đã xoá còn hiện ở một chỗ nữa: dòng lịch sử ghi ai đã làm một việc có hệ quả.
  - Số điện thoại, email, giấy tờ và số tài khoản nhận tiền không bao giờ hiện. Ngoại lệ duy nhất là Toàn quyền, ở ba chỗ: trang Thùng rác, chi tiết bản ghi mở thẳng, và nhật ký.
- **P2-2:** đại lý hoặc đối tác còn thoả thuận thương mại đang hiệu lực, hay sắp áp, thì phải đóng thoả thuận trước rồi mới xoá được. Vai, liên hệ, giấy tờ, nhóm hỗ trợ để nguyên, để khi khôi phục thì về y nguyên.

### Cách áp P2-1 trên các màn khác

Đây là ruling 31 của sổ điều phối; chủ duyệt bằng lượt nhập.

- **Giữ tên** người đã xoá trên dòng ghi ai đã làm một việc có hệ quả về đơn, tiền, vé, chuyến đã chạy xong hay phiếu hỗ trợ.
- **Lọc** người đó khỏi danh sách trạng thái hiện tại và màn cấu hình.
- **Hai chỗ mở rộng** ngoài danh sách trong lời chủ, đều giữ tên:
  - người huỷ vé trong kho vé, vì vé là chứng từ có tiền gắn với đơn;
  - người đánh dấu đơn đã nhập phần mềm kế toán, vì đó là dấu vết trên đơn cũ.

### Số định danh của bản ghi đã xoá vẫn giữ chỗ

Đây là ruling 18 của sổ điều phối; chủ duyệt bằng lượt nhập.

- Các số sau vẫn tính cả bản ghi đã xoá: căn cước, hộ chiếu, mã số thuế, số tài khoản nhận tiền, email, số đăng nhập, và mọi luật «duy nhất» khác. Không tạo được hồ sơ hay tài khoản mới mang số trùng với bản ghi đang ở Thùng rác.
- Câu báo trùng giống hệt khi người giữ số còn sống, nên không lộ rằng bản ghi đó đã bị xoá.
- **Lý do:**
  - Nếu số bị người khác chiếm, đường «khôi phục rồi gộp» (ADR-0164) không còn đi được.
  - Bỏ giữ chỗ là nới luật ở cơ sở dữ liệu (HC 5.1).
- **Dòng «có thể tạo hồ sơ trùng»** ở mục «Hệ quả chủ cần biết» nay đọc như sau. Tra trùng vẫn không hiện hồ sơ đã xoá, nên vẫn tạo được hồ sơ trùng tên. Nhưng số định danh thì không trùng được. Muốn dùng lại số của bản ghi đã xoá thì nhờ Toàn quyền «Khôi phục» rồi gộp.

### T1, T2 — tiền khi xoá: lời chủ

Chủ gõ trực tiếp ở phiên thi công Phần 2 ngày 2026-12-05, nguyên văn: *«Theo khuyến nghị A»*. Lời này áp cho cả hai câu T1 và T2.

- **T1-A — chặn xoá khi còn công nợ:**
  - Không xoá được hồ sơ hay tài khoản khi **bất kỳ** cột «đang giữ», «công ty nợ», «phân định» khác 0.
  - Máy xét **từng cột trên từng đơn**, không xét số dư ròng. Chặn tới khi quyết toán đóng các khoản.
  - Câu đọc và câu gác trong lô ghi dựng từ cùng một biểu thức.
- **T2-A — không ghi tiền mới cho bên đã xoá:**
  - Áp cho mọi lệnh ghi một dòng tiền **mới**, gồm dòng sổ, phí, khoản thu, điều chỉnh, quyết toán, hoàn, đảo, dòng chi phí chuyến, phân định, chuyển cọc và thay khoản thu.
  - Nếu bên trả hoặc bên nhận đang ở Thùng rác thì lệnh trả 410 «Dữ liệu này đã bị xoá». Luật áp cả khi bên đó lấy gián tiếp, qua chuyến, qua yêu cầu hay qua khoản thu.
  - Muốn ghi thì Toàn quyền khôi phục trước (ADR-0164 Đ4).
  - Luật đã áp ở 15 lệnh. Bất biến `R-PTY-XOA-4` báo đỏ nếu có dòng tiền nào tạo sau lúc bên nó trỏ tới vào Thùng rác.
- **Lớp chặn khoản chờ:** phiên lập kế hoạch trình chủ lớp này cùng phương án A.
  - Không xoá được khi còn khoản tiền **đang chờ** trỏ tới hồ sơ hay tài khoản: yêu cầu điều chỉnh chờ duyệt, khoản thu đã khai mà chưa xác nhận, khoản nộp chờ xác nhận.
  - Máy báo 409 và nêu rõ đang vướng khoản nào.
- **Hệ quả đã biết, chờ chủ quyết** (ruling 40 của sổ điều phối):
  - Nếu trên **cùng một đơn**, hoa hồng công ty nợ bằng đúng khoản phân định người đó phải nộp, thì hồ sơ đó chưa xoá được. Lý do là chưa có loại dòng nào cấn trừ hai khoản này.
  - Cách này chặt hơn và không làm mất tiền. Thêm loại dòng cấn trừ là một luật tiền mới, cần quyết định riêng.

### Đối chiếu

- **Oracle:** nhân sự nghỉ việc được đặt ngày hết hiệu lực, chứng từ cũ vẫn mang tên người làm. Đây là hiểu biết chung, chưa tra tài liệu cụ thể.
- **MWG T3 — chặn tại nguồn:**
  - điều kiện xoá và cổng 410 nằm ở máy chủ;
  - trigger 0198 nằm ở cơ sở dữ liệu;
  - bất biến soi thẳng vào dữ liệu.
- **Lựa chọn ở quy mô Tour Đảo:** chặn xoá khi còn tiền, thay vì chuyển số dư sang một hồ sơ khác.
- **Kernel 18:** chạm dòng **2** (hồ sơ đưa vào Thùng rác, bảng riêng), dòng **5** (vòng đời) và dòng **12** (nhật ký). Dòng **13** (sổ tiền) chỉ bị nhắc: sổ không lọc, các ô tổng vẫn tính trên toàn bộ sổ.

## Bổ sung sau duyệt (2026-12-05) — Phần 3: dịch vụ và cấu hình hoa hồng

Không sửa chữ các mục trên; các điểm sau đọc kèm.

**Nguồn của từng điểm:**
- Lời chủ được chép nguyên văn.
- Phần ghi «cách áp» là của người điều phối Phần 3; riêng ruling 19 và ruling 23 là của người lập kế hoạch. **Chủ duyệt phần này bằng lượt nhập nhánh Phần 3** (`claude/happy-franklin-dcfeaa`) vào bản chính, và bác được từng điểm trước lượt nhập.
- Lý do chi tiết nằm ở kế hoạch `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-3-cau-hinh.md` và sổ điều phối `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-3-thi-cong-nhat-ky.md`. Số ruling dưới đây là số trong sổ đó.

### P3-1 — lời chủ

Cùng lời chủ ngày 2026-12-03 lúc 18:17 ở mục Phần 2 trên (*«báo phiên Đợt 1: theo khuyến nghị cả ba câu»*); P3-1 là câu thứ ba.

- **P3-1:** trong lúc dịch vụ ở Thùng rác, Google Sheet vẫn là nơi quyết giá và lần đồng bộ vẫn cập nhật như thường. «Khôi phục» thì dịch vụ mang **giá đang có trên Sheet** và **vẫn ngừng bán**.
- Vì vậy tiêu chí nghiệm thu 7 («mọi dòng của bản ghi giống hệt trước khi xoá») **không áp cho dòng giá đồng bộ từ Sheet** (`catalog_item`) của dịch vụ. Các dòng khác của dịch vụ vẫn về y nguyên, kể cả giá ghi đè (`catalog_override`) nếu đã đặt: khi đó dịch vụ trở lại với giá ghi đè.

### Nơi giữ dấu «đã xoá» của loại đối tác

- Mục 1 của «Trang ghép» ghi «loại đối tác/cấp/mức (`pricing`)», và cùng câu đó nêu nguyên tắc «từng module chủ giữ cho bản ghi gốc của mình». Bảng loại đối tác thuộc module hồ sơ (`parties`), module này không được đọc sang `pricing`.
- Làm theo nguyên tắc: dấu của **loại đối tác** ở `parties`; dấu của **cấp, mức** ở `pricing`; dấu của **dịch vụ** ở `catalog`.
- **Chủ chưa có lời riêng** cho điểm này. Điểm này đã được báo cùng lượt với P3-1, nhưng lời «theo khuyến nghị cả ba câu» không gồm nó.

### Cách áp, chủ duyệt bằng lượt nhập

- **Thứ còn được dùng thì chưa xoá được (nhóm dịch vụ: chưa tắt được), kể cả khi thứ dùng nó đang ở Thùng rác:**
  - đơn ở Thùng rác vẫn chặn xoá dịch vụ của đơn (ruling 3);
  - hồ sơ ở Thùng rác vẫn tính là đang mang loại đối tác, cấp (ruling 10, theo quyết định của người lập kế hoạch);
  - nhóm dịch vụ chỉ còn dịch vụ đã xoá vẫn chưa tắt được (ruling 15);
  - đơn chờ chụp bù ở Thùng rác vẫn chặn xoá mức hoa hồng (ruling 18).
  Câu báo nêu số bản ghi đang ở Thùng rác và nhờ Toàn quyền khôi phục, xử lý, rồi xoá lại. Lý do: khôi phục thứ kia thì thứ nó dùng phải còn.
- **Số gợi ý Trả sau theo cấp không chặn xoá cấp** (ruling 19, người lập kế hoạch). Số gợi ý không đổi số tiền nào và không có ngày hiệu lực; giữ chặn thì cấp từng có số gợi ý không bao giờ xoá được. Số gợi ý nằm yên; khôi phục cấp thì về y nguyên.
- **«Thử tra» mức hoa hồng ở ngày cũ gặp cấu hình đã xoá** (ruling 23, người lập kế hoạch): nhân viên văn phòng nhận câu «Dữ liệu này đã bị xoá», Toàn quyền xem đủ. Màn không bao giờ tính một mức thay thế, vì đơn của ngày đó chưa từng áp mức ấy. Không số tiền nào đổi.
- **Phiếu đăng ký mang vai trò đã xoá** (ruling 20, 21, 24): phiếu còn sửa được hiện như chưa chọn vai, với người đăng ký lẫn văn phòng; phiếu đã quyết giữ tên vai như chứng từ cũ (P2-1). Hàng chờ văn phòng hiện «—» ở cột vai của phiếu đó, không nhầm thành «Chỉ làm cho tổ chức». Hệ quả đã biết, chưa xử lý: phiếu «cần bổ sung» (đã gửi ít nhất một lần) mang vai đã xoá không đi tiếp được. Ô vai khoá sau lần gửi đầu, còn máy chủ chỉ nhận lại vai đang bật và đang nhận đăng ký mới. Lối ra đã thử: Toàn quyền khôi phục vai, bật lại vai và đưa vai trở lại khối «Nhận đăng ký mới». Chỗ kẹt này đã có từ trước Phần 3 với vai bị tắt hay bị rút khỏi khối đó; gỡ nó là việc riêng.
- **Màn lịch sử vẫn hiện tên cấu hình đã xoá** (ruling 22): vai đã kết thúc trên hồ sơ, cấp riêng đã ngừng, luật bán đã hết, chương trình phí đã qua ngày (theo P2-1); kho vé và lô vé (ADR-0164 Đ2 dòng cuối: vé không thuộc quyết định đó). Ngoại lệ mới chỉ thêm theo đúng hai khuôn này.
- **Trang Thùng rác với cấu hình (Đ6)** (ruling 25): dòng hiện loại, mã, tên, ai xoá, lúc nào, lý do; dòng mức hiện phạm vi, tỉ lệ, thời hạn. **Chưa có màn mở xem riêng** một cấu hình đã xoá, nên ý «mở được bản ghi đầy đủ» của Đ6 với cấu hình mới đạt ở mức dòng. Mức riêng của một đối tác hiện «một đối tác», chưa nêu tên, vì nêu tên phải thêm một ngoại lệ vào bài quét của Phần 2. Muốn màn xem riêng hay tên đối tác thì là việc mới.

### Đối chiếu

- **Oracle 5:** cấu hình là dữ liệu có ngày hiệu lực; ngừng trước rồi mới gỡ khỏi danh sách — đúng điều kiện «đã tắt mới xoá được».
- **MWG T1, T2:** một nơi sinh giá là Google Sheet, nên khôi phục lấy giá Sheet (P3-1). **MWG T3:** điều kiện «đã tắt» và chặn ghi vào cấu hình đã xoá nằm ở cả cơ sở dữ liệu (trigger 0199) lẫn máy chủ (cổng 410 trước lô ghi). Riêng ba đường ghi chỉ có cổng máy chủ: dấu Trả sau theo dịch vụ và số gợi ý Trả sau theo cấp (bảng `bil_*`; kế hoạch cấm đặt trigger ở `billing` đọc view mới, bất biến `R-BIL-XOA-1` soi dấu Trả sau theo dịch vụ), và thêm vé vào lô của dịch vụ đã xoá (`vdt_ticket`).
- **Lựa chọn ở quy mô Tour Đảo:** chặn xoá khi còn thứ đang dùng, thay vì tự gỡ dây chuyền.
- **Kernel 18:** chạm dòng **4** (hai hàm quyền xoá cấu hình trong `GUARDS`, không mã quyền mới), dòng **5** (vòng đời: trạng thái đã xoá của dịch vụ, loại đối tác, cấp, mức) và dòng **12** (nhật ký xoá, khôi phục cấu hình). Dòng **13** (sổ tiền) chỉ bị nhắc: đường tính tiền của đơn đã có không lọc (ruling 4), số tiền không đổi.
