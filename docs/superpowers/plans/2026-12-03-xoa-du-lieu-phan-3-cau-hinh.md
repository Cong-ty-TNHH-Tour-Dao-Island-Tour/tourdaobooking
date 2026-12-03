# Kế hoạch thi công: nút «Xoá» và «Thùng rác», Phần 3 — dịch vụ, loại đối tác, cấp, mức hoa hồng (ADR-0238)

> **Cho người thi công:** dùng `superpowers:subagent-driven-development`. **Làm sau khi Phần 2 vào bản chính** (hai phần cùng sửa `quyen-xoa.ts`, `web/thung-rac.ts`, `GUARDS`, số migration). Sổ điều phối riêng: `docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-3-thi-cong-nhat-ky.md`.

**Mục tiêu:** người có «Quyền xoá» xoá được bốn loại cấu hình **đã tắt và không còn gì đang áp theo**; chúng rời mọi màn và ô chọn, không hiện lại vì đồng bộ Google Sheet, không làm đổi số tiền của đơn nào; Toàn quyền «Khôi phục» thì trở lại ở trạng thái **vẫn tắt**.

**Đặc tả:** ADR-0238 Đ1–Đ7 và tiêu chí 9; ADR-0164 Đ2–Đ5. **Kiểm kê mã** (2026-12-03, `17674a45e`): `dot-1-phan-3-kiem-ke.md` ở thư mục ghi chú chung. Phần 2 đổi mã thì kiểm kê lại đúng chỗ bị đổi.

**Xây trên lỗ đang hở: HC-5.19** — chủ cho phép, như Phần 2. **Kernel 18:** dòng 4, 5, 12.

**Đối chiếu:** Oracle 5 (cấu hình là dữ liệu có ngày hiệu lực; ngừng trước khi gỡ khỏi danh sách); MWG T1, T2 (một nơi sinh giá: Google Sheet). Chọn: khoá trạng thái «đã tắt» bằng trigger, dấu đã xoá ở bảng riêng của module chủ.

## Chủ trả lời P3-1 (2026-12-03)

Khôi phục dịch vụ lấy giá đang có trên Google Sheet, vẫn ngừng bán: chủ chọn khuyến nghị. Nguyên văn «báo phiên Đợt 1: theo khuyến nghị cả ba câu», gõ ở phiên chính, chuyển qua phiên chính; nguồn và ngày giờ đầy đủ ở kế hoạch Phần 2, mục «Chủ trả lời ba câu». **Nơi giữ dấu của loại đối tác** (`parties`, không phải `pricing`) đã báo chủ cùng lượt nhưng ba câu trên không gồm điểm này: **chưa có lời riêng**, làm theo nguyên tắc trong chính ADR-0238 và ghi đúng như vậy ở dòng bổ sung ADR.

**Thứ tự:** làm sau khi Phần 2 vào `main` (lúc đó ADR-0240 cũng đã vào, vì Phần 2 chờ cổng ADR-0240 — kế hoạch Phần 2, mục «Thứ tự với ADR-0240»); chữ người dùng thấy là «Dữ liệu đã xoá» (ADR-0240 Đ7), lấy từ bảng tham chiếu; số migration đặt lúc thi công.

## Lời chủ 2026-12-03 về hộp «Xoá»

Như mục cùng tên ở kế hoạch Phần 2: một câu `CAU_HOI_XOA` cho mọi loại, lý do xoá không bắt buộc, cột `reason` nhận NULL, lý do khôi phục vẫn bắt buộc. Số đơn ở «Ngừng bán theo ngày» đã do nhánh `claude/serene-wilbur-77ba2b` sửa, không làm lại.

## Ràng buộc chung

Như kế hoạch Phần 2 (trần gói Đơn hàng dư 0, điều kiện dừng về lượt kiểm GitHub, không nới hàng rào, việc hoãn phải có task nhận, bộ kiểm dài chạy một lần). Cộng:

- `billing` không có cạnh tới `catalog`, `pricing`: **không** đặt trigger ở `bil_*` đọc view mới; chặn ở máy chủ, thêm luật bất biến, ghi lý do ở `docs/SO-HANG-RAO.md`.
- Câu SQL về `prc_sales_block`, `ctl_attribute*` phải ở đúng tệp repo đang giữ chúng (`src/luat-ban-mot-tep.test.ts`, `src/dac-diem-chi-mot-tep.test.ts`).
- **Không** thêm cột vào `v_pty_role_type` (cột bị ghim): tạo view mới.

## Trọng tâm soát

1. **Đồng bộ Sheet 15 phút một lần** với dịch vụ đã xoá còn trên Sheet, đổi giá, đổi tên, biến mất rồi quay lại ⇒ vẫn đã xoá, **không** sinh nhật ký «thêm mới» mỗi lượt, không làm đổ lô đồng bộ của dịch vụ khác. Task 2.
2. **Đơn cũ mở lại, sửa nháp, chụp bù** với dịch vụ / cấp / mức đã xoá ⇒ bản chụp và số tiền y nguyên. Task 2, Task 3.
3. **Đơn Trả sau cơ sở dịch vụ đã xác nhận** mà dịch vụ bị xoá sau đó ⇒ điều kiện Trả sau của đơn không đổi. Task 2.
4. **Khôi phục loại đối tác** còn mã trong `dk_policy.open_role_codes` rồi bật lại ⇒ không tự mở đăng ký công khai mà người bật không biết. Task 3.
5. **Tạo lại cấp / loại trùng tên** với cái đã xoá ⇒ 409 câu có sẵn, không nêu đó là bản ghi đã xoá. Task 3.

## Quyết định

**Chủ đã trả lời 2026-12-03:**

- **P3-1 — Giá khi khôi phục dịch vụ (chọn khuyến nghị).** Trong lúc dịch vụ ở Thùng rác, Google Sheet vẫn là nơi quyết giá. Khuyến nghị: cho đồng bộ cập nhật như thường; khôi phục thì dịch vụ mang **giá đang có trên Sheet** và vẫn ngừng bán. Hệ quả: tiêu chí 7 («giống hệt trước khi xoá») không áp cho dòng `catalog_item` — cần dòng bổ sung ADR-0238.

**Người lập kế hoạch quyết:**

- **Dấu đã xoá ở module chủ bảng:** `ctl_service_trash` (catalog), `pty_role_type_trash` (**parties** — bảng `pty_role_type` thuộc `parties`), `prc_rate_tier_trash`, `prc_commission_rule_trash` (pricing). Trang ghép ADR-0238 mục 1 ghi «loại đối tác / cấp / mức (`pricing`)»; cùng câu đó nêu nguyên tắc «từng module chủ giữ cho bản ghi gốc của mình», và `parties` không có cạnh tới `pricing`. Làm theo nguyên tắc; dòng bổ sung ADR ghi ở Task 5 Bước 4.
- **Hồ sơ đang ở Thùng rác vẫn tính là «đang mang» loại / cấp.** `soHoSoTheoVai`, `soDoiTac` đếm cả hồ sơ đó, và Phần 2 khoá sửa vai của nó, nên loại / cấp ấy chưa xoá được. Giữ chặn (hướng an toàn: khôi phục hồ sơ thì loại phải còn), nhưng câu 409 nói «trong đó N hồ sơ ở Thùng rác — nhờ Toàn quyền khôi phục hồ sơ, gỡ vai rồi xoá lại». Đảo ngược được; báo chủ ở báo cáo cuối.
- **Đã tắt là điều kiện bắt buộc, và bị khoá khi ở Thùng rác.** Dịch vụ: `catalog_override.hidden = 1` (dịch vụ chỉ rời Sheet mà `hidden = 0` thì phải ngừng bán trước, nếu không khôi phục xong là bán ngay). Loại: `pty_role_type.active = 0` **và** `prc_beneficiary_role.active = 0`. Cấp: `prc_rate_tier.active = 0`. Mức: đã hết hạn hoặc đã huỷ.
- **Năm loại đối tác có sẵn** không tắt được nên không xoá được; nút không hiện.
- **«Không còn gì đang áp theo»** (409 liệt kê từng thứ):
  - dịch vụ: đơn nháp, đơn chờ, đơn đã xác nhận chưa giao xong có mã; mức riêng, điều khoản cung ứng, luật bán, Trả sau theo dịch vụ, luật «Trả lúc check-in», giá mùa vụ, ngừng bán theo ngày, chương trình phí **còn hiệu lực hoặc sắp có hiệu lực**; lô vé còn vé chưa dùng;
  - loại: hồ sơ đang mang vai (`soHoSoTheoVai`), mức, gắn cấp mặc định, chính sách đăng ký, phiếu đăng ký đang mở, **mã trong `dk_policy.open_role_codes`** (bắt gỡ trước — đóng Trọng tâm 4);
  - cấp: loại và đối tác đang gắn (`soLoai`, `soDoiTac`; tắt cấp không dừng gắn), dòng mức còn áp, chính sách đăng ký, giảm phí, điều kiện phí, gợi ý Trả sau;
  - mức: còn đơn đã xác nhận **chưa có bản chụp** trong khoảng ngày của mức (chụp bù sẽ cần tới).
- **Đường tính tiền không lọc:** `rulesOn`, `coVeTheoMa`, `nguonVeTheoMa`, `giaGocPhiDon`, `giaMuaVuChoDon`, `v_ctl_service_group`, `v_ctl_service_transfer`. Mức đã xoá vốn đã hết hạn nên không áp cho ngày mới.
- **«Xoá» mức khác «huỷ»:** huỷ (`voided_at`) là thay dòng nhập sai trong lệnh «Sửa», giữ nguyên nghĩa; xoá là rời màn hình, khôi phục được, không đổi phép tính.
- **Dịch vụ rời Sheet mà chưa ngừng bán:** màn hẹp của Quản lý bán hàng không liệt kê nên họ không tự ngừng được; chỉ Quản trị xoá được loại này. Không mở rộng màn đó ở đợt này; ghi báo cáo cuối.
- **Dịch vụ nhận diện bằng mã tour.** Đổi mã trên Sheet = dịch vụ mới; máy không chặn được. Đã báo chủ; ghi ở bài hướng dẫn, không ghi ở hộp.
- **Tài khoản lai có quyền Đối tác** bị từ chối như mọi route cấu hình hôm nay (`holdsPartner`): hai hàm `quyenXoaDichVu`, `quyenXoaCauHinhHoaHong` xét thêm.
- **Trùng tên** với bản ghi đã xoá giữ 409 và câu có sẵn (tên vẫn giữ chỗ — cùng lẽ với số điện thoại ở Phần 2).

---

### Task 1: Cơ sở dữ liệu

**Tệp:** tạo migration (số kế tiếp sau Phần 2), `src/migrations-thung-rac-cau-hinh.test.ts`; sửa `docs/data-dictionary.json`, `npm run dict`.

- Bốn bảng Thùng rác (cột như `ord_order_trash`, khoá trỏ `catalog_item(code)`, `pty_role_type(code)`, `prc_rate_tier(code)`, `prc_commission_rule(id)`), chỉ mục một phần, hai trigger mỗi bảng, bốn view `v_*_trash`.
- **Trigger khoá trạng thái tắt** (`da_xoa:`): `catalog_override` không UPDATE, không DELETE khi dịch vụ ở Thùng rác (ADR-0164 Đ4 «mọi lệnh sửa»; đồng bộ Sheet không chạm bảng này); `pty_role_type`, `prc_beneficiary_role`, `prc_rate_tier` không được bật lại hay đổi tên; `prc_commission_rule` không UPDATE.
- **Trigger chặn chèn** cho bảng trỏ tới mà trigger «đang bật» có sẵn chưa phủ: `pty_party_role` (chèn và mở lại), các bảng con `ctl_*` **trừ** `ctl_service_transfer_price`, `prc_*` có khoá dịch vụ, `vdt_batch`, `ord_checkin_service_rule`, `ord_service_confirm_flag`. Danh sách từng bảng ở bản kiểm kê mục 2.
- **Miễn có tên, có lý do:** mọi câu của đồng bộ Sheet (`catalog_item` upsert, `in_sheet = 0`, `ctl_service_transfer_price`) — Đ7 coi đồng bộ là việc vẫn chạy; `order_service`, `order_item` (nháp giữ bản chụp dịch vụ cũ, đúng hành vi của dịch vụ đã ngừng bán); `bil_*` (không có cạnh); bản chụp `ord_service_terms`.

- [ ] **Bước 1: Bài đỏ:** quét lược đồ «bảng trỏ tới bốn loại ⇒ có trigger hoặc có dòng miễn» (gồm cột khoá chữ không khoá ngoại, danh sách ở bản kiểm kê); từng trigger trên một ca chặn và một ca cho qua; lô đồng bộ 40 câu có một dịch vụ đã xoá ⇒ chạy trọn.
- [ ] **Bước 2–4:** đỏ, viết migration kèm khảo sát câu ghi ở đầu tệp, chạy lại cùng `src/architecture.test.ts src/hang-du-lieu.test.ts src/migrations-loai-doi-tac.test.ts 'src/modules/catalog/*.test.ts' 'src/modules/pricing/*.test.ts'` ⇒ PASS.
- [ ] **Bước 5: Lưu.**

### Task 2: Dịch vụ — lệnh, lọc, đồng bộ

**Tạo ra:** `quyenXoaDichVu(who)`; `src/modules/catalog/thung-rac-repo.ts` (nửa nghiêm, khai `NUA_NGHIEM`), `thung-rac-route.ts`: `POST /api/catalog/:code/xoa`, `/khoi-phuc`, `GET /api/catalog/thung-rac`; nhật ký `service_trashed` / `service_restored`. Điều kiện của module khác tiêm ở `src/index.ts` (câu đọc + câu gác). Hàm mới `danhMucConSong()` và `tenDichVuLichSu()` tách hai nghĩa của `loadAll` / `getEffectiveServices`.

- [ ] **Bước 1: Bài đỏ** (harness): tiêu chí 1, 5, 7, 9, 12; Trọng tâm 1, 2, 3; từng thứ «đang áp» ⇒ 409 nêu đúng tên việc; khôi phục ⇒ `hidden` vẫn 1.
- [ ] **Bước 2:** đồng bộ (`src/modules/catalog/service.ts`) **tiếp tục** đọc `loadAll` đủ dòng; tin «dòng Sheet sai» và `problems` bỏ dịch vụ đã xoá.
- [ ] **Bước 3:** chuyển nhóm A và nhóm «còn chọn được không» của B (bản kiểm kê mục 1) sang `danhMucConSong`; nhóm «tên cho lịch sử» sang `tenDichVuLichSu` (giữ tên). Sửa các câu đứng ngoài: `dichVuChoDacDiem`, `v_ctl_service_attribute`, `service_count`, `danhMucChoTraSauDichVu` (danh sách và chọn mới thì lọc; điều kiện Trả sau của đơn **đã xác nhận** không đổi — Trọng tâm 3), `dichVuDuaDonChuaCoGiaGoc`, `GET /api/catalog/:code/anh`, `so-ho-tro`, `ngung-ban-ngay`, `gia-mua-vu`.
- [ ] **Bước 4:** nhóm I (route chỉ trả mã, web ghép tên): máy chủ bỏ dòng của dịch vụ đã xoá.
- [ ] **Bước 5:** chạy bài của `catalog`, `ve-dien-tu`, `orders`, `pricing`, `billing` liên quan ⇒ PASS. **Lưu.**

### Task 3: Loại đối tác, cấp, mức hoa hồng — lệnh và lọc

**Tạo ra:** `quyenXoaCauHinhHoaHong(who)`; route `POST /api/pricing/loai-doi-tac/:code/xoa`, `/muc-ta/:code/xoa`, `/hoa-hong/:id/xoa` và `…/khoi-phuc`, `GET /api/pricing/thung-rac`. Câu ghi dấu của loại do `parties` xuất, chạy trong lô của `pricing` (khuôn `doiTrangThaiLoai`). Nhật ký sáu hành động mới.

- [ ] **Bước 1: Bài đỏ:** như Task 2, cộng: Quản lý bán hàng ⇒ 403; loại có sẵn ⇒ 409; mức còn đơn chưa chụp ⇒ 409; số tiền của đơn đã xác nhận tính lại bằng «chụp bù» trước và sau khi xoá mức ⇒ bằng nhau; Trọng tâm 4, 5.
- [ ] **Bước 2:** lọc `listRoleTypes` cho ô chọn và danh sách; **giữ** tên ở dòng vai đã đóng của hồ sơ (lịch sử, P2-1). `GET /api/dang-ky/cau-hinh` đã lọc loại tắt: thêm bài canh. Lọc `rateTiers` và các JOIN riêng (bản kiểm kê mục 1F), `allRules` (không lọc `rulesOn`).
- [ ] **Bước 3:** chạy bài của `pricing`, `parties`, `dang-ky`, `billing` liên quan ⇒ PASS. **Lưu.**

### Task 4: Bài quét đọc và ghi cho cấu hình

- [ ] **Bước 1:** khung quét như Phần 2 với dấu riêng ở tên / mã của bốn loại đã xoá, kể cả **route công khai** của đăng ký và route Đối tác thấy; danh sách «chưa lọc» rỗng khi lưu; ngoại lệ chỉ là bản chụp đơn cũ và dòng lịch sử.
- [ ] **Bước 2:** quét ghi: mọi route ghi chạm bốn loại qua cổng `ctx.chanGhiCauHinhDaXoa`, hoặc không chạm, hoặc miễn có lý do — gồm `billing` (chỉ có cổng máy chủ).
- [ ] **Bước 3:** phá thử từng bài ⇒ đỏ ⇒ hoàn nguyên; đo giờ; **Lưu.**

### Task 5: Giao diện, hàng rào, tài liệu, kiểm toàn bộ

- [ ] **Bước 1: Nút «Xoá»:** dịch vụ `web/catalog.ts` (menu «⋯») và `web/catalog-kiem-ve.ts`; loại `web/hoa-hong-loai.ts`; cấp `web/hoa-hong-cap.ts`; mức ở cột việc của dòng. **Mức đã ngừng của cấp hôm nay không hiện** (`hoa-hong-cap.ts`): thêm bộ lọc trạng thái như hai danh sách mức kia, không thì không ai bấm xoá được. Nút chỉ hiện khi đã tắt và hàm quyền cho phép.
- [ ] **Bước 2:** `web/thung-rac.ts` thêm bốn khối vào bộ lọc loại của Phần 2; hộp theo lời chủ 2026-12-03.
- [ ] **Bước 3: Bất biến** `R-CTL-XOA-1` (dịch vụ ở Thùng rác ⇒ ngừng bán), `R-PRC-XOA-1` (cấp, loại, mức ở Thùng rác ⇒ đã tắt / hết hạn), `R-BIL-XOA-1` (không luật Trả sau còn hiệu lực trỏ tới dịch vụ đã xoá). Phá thử từng luật.
- [ ] **Bước 4: Tài liệu, kiểm một lần, hai người kiểm, báo cáo:** như Task 7 Bước 3–6 của Phần 2.

## Còn chờ chủ

- **Lời cho phép bắt đầu** Phần 3 (sau khi Phần 2 vào `main`).
