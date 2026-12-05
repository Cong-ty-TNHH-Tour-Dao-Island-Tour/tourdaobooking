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

### Task 1 — cơ sở dữ liệu

**Kết quả thi công (2026-12-05).** Migration `0199_thung_rac_cau_hinh.sql` và bài `src/migrations-thung-rac-cau-hinh.test.ts` (19 ca). Bốn bảng Thùng rác ở module chủ (`ctl_service_trash`, `pty_role_type_trash`, `prc_rate_tier_trash`, `prc_commission_rule_trash`), chỉ mục duy nhất một phần, bốn view `v_*_trash` (chỉ khoá + `deleted_at`), 44 trigger (`xoa_dv_`, `xoa_ld_`, `xoa_cap_`, `xoa_muc_`). Đầu migration ghi đủ khảo sát «câu → chặn / miễn / không với tới».

- Khảo sát câu ghi (tóm tắt; chi tiết ở đầu migration, bài «khảo sát câu ghi cấu hình» ghim số câu INSERT / UPDATE / DELETE của 21 tệp): lô nhiều bản ghi tự động duy nhất là đồng bộ Google Sheet — miễn (không trigger trên `catalog_item`, miễn câu chèn `ctl_service_transfer_price` cùng lô dấu thành công). Mọi câu ghi dòng con khác theo MỘT bản ghi do người bấm ⇒ chặn; câu đóng / rút ngắn đi qua. Cron không ghi bảng cấu hình nào khác. Lô gán nhóm nhận nhiều mã do người chọn: mã đã xoá làm đổ cả lô (việc hoãn a).
- Đỏ trước: bài cuối cùng chạy khi dời migration ra ngoài (trả lại xong so từng byte: khớp): 17 / 19 ca đỏ — không thấy tệp 0199, `no such table: ctl_service_trash` (và ba bảng kia), thiếu trigger. Hai ca đúng sẵn: bài khảo sát câu ghi (ghim mã, không phụ thuộc migration) và ca đối chứng «dòng được hưởng mới cho loại vừa thêm».
- Xanh sau: bài mới 19 / 19 (3,8 giây); danh sách Bước 2–4 của brief cộng `goi-trang-nhe`, `migrations-dung-lai-muc`: 683 / 683; 135 tệp quét lược đồ và Thùng rác (mọi `src/migrations-*.test.ts`, mọi `*thung-rac*`, `sao-luu`, `don-du-lieu-thu`, `khung-thu-ban-mau`, `ban-dung-thu*`, `audit-invariants`, các tệp đọc thẳng `migrations/`): 1471 / 1471. Chạy với thư mục tạm riêng (`TMPDIR`): lần chạy chung thư mục tạm, 23 ca của ba tệp pricing đỏ `ENOENT` vì một phiên khác đang chạy `npm test` đủ bộ trên cùng máy và dọn tệp mẫu của khung thử giữa chừng — không phải lỗi mã, chạy lại với thư mục tạm riêng thì xanh.
- Phá thử (6 cách, mỗi cách một bản migration yếu đi, chạy bài, hoàn nguyên, so từng byte với bản gốc): (1) bỏ trigger chặn chèn chi tiết dịch vụ ⇒ 2 ca đỏ (quét lược đồ, chèn dòng con); (2) chặn chèn giá gốc phí đưa đón — bỏ miễn đồng bộ ⇒ ca đồng bộ đỏ `da_xoa`; (3) khoá sửa `catalog_item` của dịch vụ đã xoá ⇒ ca đồng bộ và ca quét khoá gốc đỏ; (4) cho cấp đã xoá bật lại ⇒ 3 ca đỏ (quét khoá gốc, phủ bởi trigger «đang bật», cấp); (5) chỉ mục không còn một phần ⇒ 2 ca đỏ (chỉ mục, dòng Thùng rác thứ hai sau khôi phục); (6) chính sách đăng ký so bằng LIKE ⇒ ca loại đỏ (mã gần giống `LDXA1` bị chặn nhầm).
- Đo (máy dùng chung, số dao động; 400 dịch vụ, 50 ở Thùng rác, 50 dòng đã khôi phục): câu nền tra tài khoản ×1000: 0,52 → 0,60 ms; danh sách 400 dịch vụ: 0,37 → 0,44 ms; upsert đồng bộ 400 dịch vụ: 1,03 → 0,95 ms; chèn ~350 chi tiết dịch vụ: 1,8 → 2,3 ms; chèn 300 mức theo dịch vụ: 155 → 102 ms (phần lớn là trigger chồng ngày có sẵn); danh sách mức: 2,0 → 0,9 ms — dao động trong nhiễu. 0199 không tạo lại view cũ nào nên không câu đọc nào đổi; bốn câu EXISTS của thân trigger dùng chỉ mục một phần (`SEARCH … USING INDEX *_open_uq`).
- Bài bị migration làm đỏ và cách sửa: `src/migrations-dung-lai-muc.test.ts` (bước dựng trước 0097 áp cả 0199 thì vỡ vì 0199 đặt trigger trên `prc_commission_rule_pax` của 0116 và trên bảng mức mà 0097 dựng lại) — thêm `_thung_rac_cau_hinh.sql` vào đúng bộ lọc đang loại 0116, 0126, 0198 (khuôn ruling 13 Phần 2; production luôn áp 0199 sau 0097), không đổi phép so nào.

**Quyết định người thi công tự đưa (kế hoạch / ruling chưa nói), kèm căn cứ:**

1. *Tên cột khoá của bảng Thùng rác:* `catalog_code`, `role_type_code`, `tier_code`, `rule_id` — theo tên cột trỏ phổ biến nhất của từng loại (khuôn `order_id`, `party_id`, `staff_id`). Sai thì đổi tên trong chính 0199 trước khi nhập (tệp chưa lên `main`, chưa áp ở đâu).
2. *Khoá trạng thái tắt của `pty_role_type`, `prc_beneficiary_role`, `prc_rate_tier` so giá trị* (bật lại `NEW.active <> 0`, đổi tên / khoá tên / ghi chú, đổi mã), không chặn mọi câu sửa. Căn cứ: brief «không được bật lại hay đổi tên»; câu đổi tên hôm nay đổi tên và ghi chú trong cùng một câu; tắt-đã-tắt khớp 0 dòng nên không vướng. Sai thì một câu sửa cột khác (thứ tự, nhóm) trên loại / cấp đã xoá lọt — hôm nay không câu nào như vậy (bài khảo sát ghim); siết bằng migration mới.
3. *`catalog_override` chặn cả CHÈN* (brief nêu sửa, xoá): upsert của `saveOverride` chạy BEFORE INSERT trước nhánh ON CONFLICT, và một dòng ghi đè mới cho dịch vụ đã xoá mà chưa có dòng (trạng thái sai) sẽ làm khôi phục xong là bán ngay. Siết, đảo được. Sai thì một lệnh hợp lệ trên dịch vụ đã xoá bị 410 — gỡ trigger bằng migration mới.
4. *Trigger cho các bảng có ở bản kiểm kê mục 2 nhưng không nằm trong danh sách liệt kê của brief:* `dsp_assignment.role_type_code`, `dk_registration` (chèn và câu đặt `role_code` / `org_role_code`), `dk_role_slot`, `dk_policy.open_role_codes`, `prc_beneficiary_role` (chèn), `prc_transfer_fee_condition` (khoá SERVICE và TIER), `prc_commission_rule.replaces_id`, `prc_commission_rule_pax`. Căn cứ: brief «Danh sách từng bảng ở bản kiểm kê mục 2»; kiểm kê ghi «được, nếu dấu ở parties»; ruling 4 (không dòng mới trỏ cấu hình đã xoá); module chủ có cạnh. `dk_policy` so bằng `instr` trên `','||chuỗi||','` (mã `LD_…` có `_` là ký tự đại diện của LIKE). Sai thì một lệnh ghi hợp lệ bị chặn — gỡ đúng trigger đó bằng migration mới.
5. *Vai của hồ sơ:* chặn chèn, mở lại, kéo dài, chuyển dòng sang loại đã xoá; rút ngắn / đóng đi qua (brief «chèn và mở lại»). Sai thì một câu đóng vai bị chặn hoặc một câu mở lại lọt.
6. *Lô vé:* chỉ chặn chèn và đổi mã tour SANG dịch vụ đã xoá; thu hồi, kích hoạt, đổi mã lô cũ sang dịch vụ sống đi qua (vé thuộc sổ vé — ADR-0164 Đ2, khuôn Phần 1). Sai thì một lệnh trên lô cũ của dịch vụ đã xoá lọt — siết bằng migration mới.
7. *`order_item.fee_tier_code` miễn* như bản chụp (cùng lẽ `order_service` / `order_item.catalog_code` của brief). Sai thì sửa nháp chép bản chụp cấp đã xoá — vô hại về tiền, gỡ miễn bằng trigger mới nếu cần.
8. *Không đặt trigger «đã tắt mới vào được Thùng rác»* trên bảng Thùng rác (kế hoạch: hai trigger mỗi bảng). Chuỗi «phủ bởi trigger đang bật» (gắn cấp, mức theo cấp / loại, luật bán, cấp khi đăng ký) vì thế dựa vào điều kiện Xoá + câu gác của Task 2, 3 và bất biến Task 5 (việc hoãn b). Sai thì thêm trigger điều kiện ở migration sau, trước khi lên production.

**Việc hoãn đề nghị (người điều phối chuyển lên bảng):**
- (a) Task 2: cổng ghi (ruling 1) của lệnh gán nhóm phải trả 410 trước lô — route hôm nay bắt mọi lỗi lô thành 409 «Có người vừa đổi nhóm»; cùng kiểu với mọi route bắt lỗi lô chung (Task 4 quét).
- (b) Task 2, 3: lô Xoá mang câu gác trạng thái đã tắt cùng lô với dòng Thùng rác (dịch vụ `hidden = 1`; loại `pty_role_type.active = 0` VÀ `prc_beneficiary_role.active = 0`; cấp `active = 0`; mức hết hạn / đã huỷ) — đóng khe giữa lúc kiểm và lúc ghi; sau khi dòng mở có rồi thì trigger khoá chặn bật lại.
- (c) Task 3: điều kiện Xoá loại phải đếm mọi dòng vai chưa kết thúc (`valid_to_date IS NULL OR valid_to_date > hôm nay`) — `v_pty_open_role` của `soHoSoTheoVai` chỉ đếm `valid_to_date IS NULL` (và bỏ hồ sơ ở Thùng rác, ruling 7a Phần 2). Không thì lô gộp hồ sơ (`gop_mo_vai` chép vai đang hiệu lực có ngày kết thúc trong tương lai — `conMo` của `parties/gop.ts`) đổ ở trigger `xoa_ld_pty_party_role`.
- (d) Task 5: luật bất biến đọc view 0199 ⇒ `src/migrations-dung-lai-muc.test.ts` cần view rỗng đứng thay ở bước dựng trước 0097 (khuôn ruling 13); dòng `docs/SO-HANG-RAO.md` cho trigger 0199 và bài quét lược đồ dùng ngày quan sát chặn thật 2026-12-05 (phá thử ở trên).
