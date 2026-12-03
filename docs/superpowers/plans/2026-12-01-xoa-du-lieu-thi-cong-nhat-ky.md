# Nhật ký thi công — nút «Xoá» và «Thùng rác», Phần 1 (ADR-0238)

> Tài liệu sống của việc này (P19): trạng thái ghi ở đây, không ở trí nhớ phiên. Phiên làm vai **điều phối thi công**; mỗi task do trợ lý thi công riêng, soát bởi trợ lý khác; nghiệm thu cuối do người kiểm độc lập chỉ đọc (N8).
> Kế hoạch: `2026-12-01-xoa-du-lieu-dot-1-adr-0238.md`. Đặc tả: ADR-0238 (accepted 1/12) + phần giữ nguyên của ADR-0164, ADR-0165. Nhánh `claude/serene-wilbur-77ba2b`. Không nhập bản chính, không triển khai.
> Xây trên lỗ đang hở HC-5.19 — chủ cho phép xây 1/12 (`docs/quyen-hoan.json`, khoá `xay_tren_cho_phep_adr_0238`).

## Bảng việc

| Task | Việc | Trạng thái |
|---|---|---|
| 0 | Người kiểm độc lập soát kế hoạch trước thi công | **xong** 1/12: 5 Nghiêm trọng, 13 Quan trọng, 19 Nhỏ; kế hoạch sửa ở `9acdabbec` |
| 1 | Mã quyền «Quyền xoá» (`DATA_TRASH`), luật cấp / gỡ, luật kéo theo | **xong** `d5330fdc7`, soát duyệt; còn đỏ đúng một bài: trần gói trang Đơn hàng (+100 byte, C5) |
| 1b | Chia bài «mọi tổ hợp quyền» 4 → 8 tệp (C1) | **xong** `82d2ac861`, `ba4237c59`, `f721cf2a8`, soát duyệt: đường nặng `GET /api/staff` cắt lát theo tập; tệp dài nhất ~150 giây GitHub; vẫn 20 việc |
| 2 | Thùng rác của đơn ở cơ sở dữ liệu (bảng, view, trigger) | **xong** `7f84bcf1f`, `06aefbe24`, `63f61c004` (vòng sửa: «Đổi bên đặt» lọt — tách trigger theo cột), soát duyệt |
| 3 | Lệnh «Xoá» / «Khôi phục» đơn ở máy chủ | **xong** `1f0e2a2f4`, `17567cd70` (vòng sửa: câu gác khách / vé / tiền trong cùng lô Xoá), soát duyệt |
| 4 | Bài quét đường đọc; lọc 12 route của module đơn | **xong** `f19b77fc9`, `249419828`, `75e2eea0a`, `6314b8839` (vòng sửa 1–3: `CHUA_NHAY`, cổng đủ danh sách, nguồn dữ liệu đơn tính từ lược đồ), soát duyệt |
| 5 | Lọc đơn đã xoá ở tiền, biên nhận, phụ trách, hỗ trợ, thông báo | **xong** `888fb5a46`, `5b28ef63b`, `bccfe7469`, `9a39f5ab7`, `7cabef8b7` (vòng sửa: tài khoản lai, mọi lệnh sổ), soát duyệt |
| 6 | Lọc ở vận chuyển, vé, ảnh bàn giao | **xong** `c05c3919c`, `4a7ef426f`, `7e650ee4a` (vòng sửa: xếp chặng của đơn đã xoá trả 410, vé về kho, số chuyến), soát duyệt; `CHUA_LOC_DON` rỗng |
| 7 | Giao diện «Xoá», «Thùng rác», «Khôi phục» | **xong** `c792301e5`, `bd365bca0`, `bb28385b1`, `4fdc89a38` (vòng sửa: biểu mẫu sửa của đơn đã xoá, Phần đối tác chỉ đọc), soát duyệt; Chrome 7/7 |
| 5b | Thi hành lời chủ C7, C8 | **xong** `3750dc0a2`, `a25919425`, `48a9c7b06`, `8146bed14` (vòng sửa: «Thay lần thu» không làm tăng tiền thu), soát duyệt; `CHUA_NHAY` rỗng |
| 8 | Hàng rào, bất biến, tài liệu, kiểm toàn bộ | thi công `ca1bc9358` (ba luật `R-ORD-XOA-1..3`, điểm nhỏ đã hoãn), `8952c6d31` (sổ hàng rào, tài liệu, e2e `thung-rac`), `85e5e62c4` (trọng số giờ), `27843af81` (trần gói 120.148 — chủ duyệt C5), lần lưu số đo; npm test chỉ đỏ trần gói (trước khi nâng), e2e 102/102, Chrome xanh trừ đỏ có từ trước (mục «Số đo»); chờ người kiểm độc lập và người đánh giá giao diện |
| Đợt sửa cuối | Sau soát toàn nhánh (I-1: lệnh sửa dòng con của đơn đã xoá; A4 gộp hồ sơ lộ mã; g4 khối trống) | thi công `d3f0e24c7` (A1 trigger sửa 15 bảng), `1acfdc63d` (A2, A3 cổng máy chủ + bài quét route ghi), `8bec0d70f` (A4), `4a77fe948` (A5 tài liệu), `ab7d04ab8` (B), `7e2b51f8a` (gộp main `b0fec5e14`), `e7461703b` (sửa chữ lý do); báo cáo `.superpowers/sdd/2026-12-01-xoa-du-lieu-dot-1-adr-0238/dot-sua-cuoi-report.md` (chỉ trên máy); chờ người kiểm độc lập soát lại, người đánh giá giao diện chấm khối trống trang Thùng rác, chủ duyệt Câu 2 |

## Lời chủ dự án

- 1/12, qua phiên gốc, nguyên văn «ok, tiếp tục đi» — làm tiếp kế hoạch sau khi soát.
- 1/12, qua phiên gốc, nguyên văn «theo khuyến nghị cả năm» — trả lời năm câu:
  - **C1** (thời gian lượt kiểm GitHub, ước tính ~6,5 phút nếu giữ cách chia): chia bài «mọi tổ hợp quyền» từ 4 thành 8 tệp, vẫn 20 việc trên GitHub.
  - **C2** (Trả sau): số nợ và hạn mức Trả sau vẫn tính đơn đã xoá; chỉ ẩn đơn khỏi danh sách.
  - **C3** (luật kiểm dữ liệu ADR-0164 Đ4): hiểu HẸP — chỉ cấm khách trên chuyến chưa chạy và vé chưa đóng; dòng phụ trách giữ nguyên.
  - **C4** (chữ hai câu lỗi cấp Quyền xoá): giữ «Toàn quyền»; câu «Chỉ Toàn quyền mới cấp hoặc gỡ Quyền xoá.» đã chốt.
  - **C5** (trần gói trang Đơn hàng vượt +100 byte sau Task 1): đo con số cuối sau Task 7 rồi trình **một lần** nâng trần đúng bằng số đó. Chỉ duyệt cách làm, **chưa duyệt con số** — không tự nâng trần.
- 1/12, qua phiên gốc, nguyên văn «theo khuyến nghị» — trả lời **C6** (ADR-0135 «nháp riêng tư» va ADR-0238 «chỉ Toàn quyền thấy đơn đã xoá»): chọn (a). Nháp do **chính người lập** xoá vẫn hiện ở «Thùng rác», kèm tên khách như mọi đơn đã xoá, và Toàn quyền khôi phục được — **ngoại lệ có tên của ADR-0135**, chỉ áp cho nháp đã bị chính người lập xoá. Lệnh Xoá với nháp của người khác vẫn trả 404 (kể cả Toàn quyền), như mọi lệnh ghi nháp.
- 1/12, qua phiên gốc, nguyên văn «theo khuyến nghị cả bốn» — trả lời **C7** và **C8**: (C7a) đơn đã xoá vẫn đếm vào hạn mức «Từ chối» — cùng lý, màn theo dõi lượt quét vé giữ lượt quét của đơn đã xoá; (C7b) mức giá / hoa hồng đã chụp vào đơn đã xoá vẫn khoá sửa; (C8-1 = a, kéo theo C7c = a) lệnh sổ tiền trên trang đơn đã xoá do Toàn quyền làm (hoặc khôi phục rồi Kế toán làm), ảnh chứng từ chỉ Toàn quyền mở, lệnh trên Sổ công nợ Kế toán vẫn làm; (C8-2) cho phép «Thay lần thu» trên đơn đã xoá — sửa sổ, không phải khoản thu mới.
- 1/12, báo thêm (phiên gốc đã trình, chủ không phản đối): đơn còn **vé điện tử chưa thu hồi** (kể cả vé khách đã dùng) không xoá được, kể cả Toàn quyền — phải thu hồi vé trước. Đây là đọc chặt điều kiện «không còn vé đã cấp chưa đóng» của ADR-0164 Đ2; giữ cho Phần 1, luật kiểm dữ liệu Task 8 dùng chung định nghĩa này.
- 1/12, chat ở phiên youthful-hertz, chuyển qua phiên điều phối, nguyên văn «Duyệt nâng trần gói trang Đơn hàng lên 120.148 byte.» — trả lời C5 (con số). Task 8 đo lại `node --test src/goi-trang-nhe.test.ts`: đúng 120.148 byte ⇒ `TRAN_ORDERS` 119.868 → 120.148 (+280: mã quyền DATA_TRASH +100, hai ô `data.trash` / `data.restore` +58, trang /thung-rac ở bảng mục +122), lần lưu riêng.
- 2/12, chat trực tiếp ở phiên serene-wilbur, nguyên văn «Duyệt trần +280 byte, theo khuyến nghị cả ba câu» — trả lời ba câu của báo cáo cho chủ (thư mục ghi chú chung, `ADR-0238-phan-1-bao-cao-cho-chu.md`):
  - **Câu 1**: phát hành SAU diễn tập khôi phục; diễn tập chạy trên bản chính chưa nhập Phần 1. Ghi ở khoá `xay_tren_cho_phep_adr_0238` (`docs/quyen-hoan.json`).
  - **Câu 2**: trần gói trang Đơn hàng = 120.479 (đo trên mã đã gộp main `a528bfaa6`, đúng 120.199 + 280). Lần lưu `f732b81b7`.
  - **Câu 3**: 410 chỉ cho người từng xem được bản ghi — mục «Bổ sung sau duyệt» của ADR-0238 (lần lưu `c1dfdadbb`), không sửa chữ Đ1.
  - Điểm xác nhận áp theo quy ước «mặc định theo khuyến nghị» (chủ chưa nói riêng, đã báo lại chủ 02/12): Toàn quyền cũng 410; ba nhóm miễn giữ; **ẩn ảnh bàn giao phải Khôi phục trước** — sửa ở `aac786d44` (bài đỏ 200 → xanh 410, lệnh ẩn rời nhóm miễn, `TRAN_MIEN` 35 → 34). Câu chặn gộp hồ sơ (m3): không có tên khuyến nghị nên chưa đổi, chờ chủ chọn.
  - Thêm mục nhật ký phiên bản 3.62 (bước A.0) cùng lần lưu `f732b81b7`.
- 3/12, diễn tập khôi phục phần cơ sở dữ liệu **ĐẠT** (chủ chạy, phiên điều phối chuyển đầu ra) ⇒ điều kiện của Câu 1 thoả. Ghi ở `docs/HANDOFF-N1.md` mục «Diễn tập khôi phục», `docs/SO-HANG-RAO.md`, `docs/quyen-hoan.json` (khoá `dien_tap_2026_12_03`). `HC-5.19` giữ mở: còn thời hạn Time Travel, kho tệp R2, và lần tự chạy đầu tiên của lịch sao lưu (lịch đã cài 3/12 05:44).
- 3/12, m3 (câu «sửa đơn trước khi gộp» khi đơn lệch tiền đã ở Thùng rác): thử thêm vế ở `3a0b65358` rồi **hoàn nguyên** cùng ngày, vì m3 không nằm trong ba câu chủ đã trả lời và chữ giao diện mới phải do chủ chọn (CLAUDE.md §7). Chữ giữ như cũ, không chặn phát hành; đưa chủ ba câu để chọn. Câu «chờ thanh toán xong rồi gộp» (`merge_credit_debt`), xem 3/12 bằng đọc mã (chưa dựng ca chạy thử): **vướng giống m3** — nợ Trả sau vẫn tính đơn đã xoá (chủ C2, `conNoTraSau` ở `src/index.ts`), còn trigger `bil_payment_receipt_khong_ghi_don_da_xoa` chặn khoản thu mới của khách, nên phải «Khôi phục» mới thu được. Trình chủ chung một lần với m3.
- 3/12 07:10, chủ tự chạy `day-len` rồi `trien-khai`: ADR-0238 Phần 1 **đã lên production ở bản 3.62** (lần lưu `17674a45e`, migration 0195 và 0196). Khối triển khai và phần đã / chưa tự kiểm: `docs/HANDOFF-N1.md` mục trạng thái 3.62. Còn mở: m3 (chủ chọn chữ), N5 (trigger chặn ẩn ảnh ở tầng cơ sở dữ liệu — cần migration riêng), bấm thử «Xoá» / «Khôi phục» trên production.
- 3/12, chat trực tiếp ở phiên serene-wilbur, nguyên văn «theo khuyến nghị cả ba câu, đồng thời trong thao tác Xóa bản ghi, không cần ghi những dòng kiểu "Đơn sẽ biến khỏi mọi màn hình, kể cả với bạn. Toàn quyền vẫn khôi phục được đơn này ở trang Thùng rác. " Chỉ cần hỏi đơn giản là : Bạn có chắc chắn muốn xóa hay không, đây là thao tác không thể đảo ngược? đồng thời không bắt buộc ghi lý do xóa». Làm ở `52bea9088`, mục nhật ký 3.64; nghĩa từng điểm ở ADR-0238 «Bổ sung sau duyệt (2026-12-03)». Đóng m3 và câu `merge_credit_debt`. Điều người thi công tự quyết, đảo lại được:
  - Để trống lý do ⇒ máy chủ ghi «Không nêu lý do» (chữ đã có ở phần vận chuyển) thay vì dựng lại bảng `ord_order_trash`.
  - Câu của chủ tách làm hai câu, viết «xoá» như tên nút. Nơi khác của Nền tảng đang nói «không hoàn tác được»; chưa đổi nơi nào.
  - Câu ngừng hồ sơ đại lý còn nợ Trả sau (`cauConNoTraSau`) nối cùng câu chỉ cách gỡ, vì vướng y như hai câu của gộp hồ sơ.
  - «Khôi phục» vẫn bắt buộc lý do.
  - Kiểm `52bea9088`: người kiểm độc lập **ĐẠT**, không lỗi chặn (tự phá hai chỗ thấy đỏ rồi hoàn nguyên); kịch bản Chrome Thùng rác 8/8, e2e `thung-rac` đạt (một lần xoá để trống lý do trên D1 thật). Hai điểm nhỏ để lại: `lyDo` không phải chữ nhận câu lỗi về độ dài (chỉ khi gọi API tay); câu ngừng đại lý có hơn năm đơn thì nhãn «Đơn đã xoá» có thể nằm trong «và N đơn khác». Đủ `npm test`: chờ gộp 3.63.
  - Việc nối sau khi 3.63 vào main: gộp main, rút hai dòng của `TRA_DON_CON_LO` (`tests/audit/thung-rac-route-ghi-ds.mjs`), chạy đủ bộ.
- 3/12 10:11, bản **3.64 lên production** (cùng 3.63; `d3d807c9a`, không migration). Đã đóng: hộp «Xoá» gọn, lý do không bắt buộc, m3, hai dòng `TRA_DON_CON_LO`. Còn mở: N5 (trigger ẩn ảnh); bấm thử trên bản thật; Phần 2, 3 (kế hoạch ở nhánh `claude/youthful-hertz-bc23c1`).

## Ruling của người điều phối (đảo ngược được)

- **Chặn xếp khách đơn đã xoá lên xe** trong hàng rào có sẵn: thêm cột `is_trashed` vào `v_ord_order_flag` (đã thuộc `VIEW_CHO_TRIGGER_VC`); không nới hàng rào. Task 2 làm bằng ba trigger `vc_*_khong_ghi_don_da_xoa` mới (báo `da_xoa:`) thay vì tạo lại trigger LC-09 — chấp nhận.
- **Phiếu hỗ trợ gắn đơn đã xoá** (`fbk_ticket`): thêm cột `is_trashed` vào `v_ord_order_state` (một trong ba view ADR-0127 cho `feedback`) + trigger; không nới hàng rào ADR-0127.
- **Miễn chặn** `bil_accounting_entry` (đánh dấu đã nhập phần mềm kế toán) và `bil_soat_tu_ghi` (soát dòng tự ghi): ADR-0165 Đ3 «mọi lệnh sổ tiền vẫn chạy … trừ ghi khoản thu mới của khách», Đ2 «bảng kiểm khoá tháng không đổi».
- **Giữ chặn**: tin nhắc hạn Trả sau, nửa thu mới của «Thay lần thu», chuyển cọc VÀO đơn đã xoá, «Hoàn thành», lùi hạn Trả sau (đều là thao tác trên đơn hoặc khoản thu mới).
- **Trần gói**: Task 1 lưu với đúng một bài đỏ (trần gói) — điều kiện dừng chỉ chặn phát hành, không chặn task máy chủ (`CLAUDE.md` §3).
- **«Quyền xoá» không phải vai**: hằng `MA_VAI`; trợ lý, hiển thị trường, nhóm nhận thông báo, «Xem như» bỏ qua `DATA_TRASH`; dòng `tl_vai` vẫn gieo bật như `0140`.
- **Đổi chữ cho chủ xem**: hai câu «chỉ dùng ứng dụng xác thực» thêm «và người giữ Quyền xoá» (chỉ dùng tên đã chốt).
- **Đua đọc → ghi của lệnh Xoá** (khách trên chuyến, vé, tiền): **đã đóng** ở vòng sửa Task 3 — `van-chuyen`, `ve-dien-tu`, `billing`, `orders` công bố câu gác chưa chạy (khuôn `cauChanDuoiSoDaDung`), gốc lắp ráp tiêm, đặt trước câu chèn dòng Thùng rác trong cùng lô. Rủi ro M19 của kế hoạch không còn.
- **«Đổi bên đặt» trên đơn đã xoá**: trigger chặn sửa tách theo cột (`UPDATE OF` mọi cột trừ bên đặt / giờ sửa) để chỉ câu gộp hồ sơ (SET đúng hai cột đó) đi qua; bài quét mã ghim chỉ `orders/nguoi-dat-gop-repo.ts` có dạng câu đó. Dấu «hồ sơ đã gộp» chắc hơn cần `parties` công bố `merged_into_id` — đổi hợp đồng, chưa làm.
- **Đường dẫn của đơn đã xoá (Task 4):** chỉ trả 410 «Dữ liệu này đã bị xoá» cho ghế **từng xem được** đơn trước khi xoá (kiểm SAU mọi cổng xem của route — ở chi tiết đơn là sau cổng `money.view` / `contact.view`, như route hành khách); ghế không bao giờ xem được giữ nguyên 403 / 404 cũ (không ai dò được đơn nào đã xoá — cùng tinh thần ADR-0135 Đ2: nháp người khác vẫn 404). Toàn quyền mở thẳng được, kèm `daXoa: true`. Bài quét ép cả hai vế cho mọi đường dẫn gắn đơn.
- **Hai trigger riêng của bảng Thùng rác báo `thung_rac:`** (`ord_order_trash_restore_once`, `ord_order_trash_no_delete`; Task 8 `ca1bc9358`), không `da_xoa:` như văn bản kế hoạch (mục Task 2): router dịch `da_xoa:` thành 410 «Dữ liệu này đã bị xoá», nên lỗi lập trình (xoá cứng dòng Thùng rác, khôi phục hai lần) sẽ bị che thành câu cho người dùng. Nếu sai thì lỗi lập trình hiện 500 thay vì 410, không mất dữ liệu. Không sửa văn bản kế hoạch (hồ sơ có ngày) — dòng này là chỗ ghi lần lệch.
- **Lệnh sửa dòng con của đơn đã xoá (đợt sửa cuối, I-1):** sửa ở HAI lớp (Hiến chương 5.1). Lớp cơ sở dữ liệu: trigger BEFORE UPDATE `<bảng>_khong_sua_don_da_xoa` trên 15 bảng con của nhóm đơn và phụ trách (danh sách `CHAN_SUA_DON_DA_XOA`, không miễn nào). Lớp máy chủ: MỘT cổng chung `ctx.chanGhiDonDaXoa` cho mọi route ghi gắn đơn, cộng bài quét route ghi (luật `CONG_DON_DA_XOA`, ba nhóm qua cổng / không chạm đơn / miễn). Nhóm tiền, vé, ảnh bàn giao, góp ý, vận chuyển CHỈ có cổng máy chủ (không trigger sửa), vì còn lệnh hợp lệ trên các nhóm đó (sổ tiền ADR-0165 Đ3; lệnh trên vé; gỡ hẳn ảnh — lệnh ẩn ảnh qua cổng từ 02/12; nhận / chuyển / đóng phiếu; lệnh cả chuyến) — lý do từng nhóm ở tiêu đề 0196 mục (2).
- **Lần lưu gộp main mang đúng một bài đỏ** — trần gói trang Đơn hàng — để chờ chủ duyệt Câu 2; theo lời phiên gốc (qua người điều phối) «đo lại nhưng CHƯA nâng trần»: `TRAN_ORDERS` giữ 120.199 của main.

## Số đo

- `npm test` trên máy này trước Task 1 (1/12 ~13:00): 1.466 giây, thoát 1 chỉ vì `src/muc-hien-mo-duoc-1.test.ts` quá giờ 600 giây — máy đang tải ~204 trên 10 lõi do phiên khác; **không phải lỗi**. Số này không dùng để ước tính GitHub.
- Ước tính GitHub (từ `scripts/thoi-gian-test.json` + `bangChia`): hiện mỗi phần npm test ~595 giây tệp, tệp dài nhất `muc-hien-mo-duoc-1` 193,6 giây; gấp đôi tập quyền thì tệp đó ~387 giây ⇒ phần 1 ~6,5 phút.
- e2e chạy được không cần `.dev.vars` (thử `pwa`: 4/4 xanh, 190 giây).
- Trần gói sau Task 1: `web/orders.ts` 119.968 byte / `TRAN_ORDERS` 119.868 (+100).
- Task 4 — bài quét đường đọc (1/12, Mac, tải 3,7–4,2): hai tệp `src/thung-rac-quet-duong-doc-{1,2}.test.ts` 4,6 / 4,6 giây (238 route × 12 ghế × 4 lượt, mỗi phần tự gieo); bài canh `src/thung-rac-luu-sau-khi-xoa.test.ts` 0,31 giây. Đo cùng lúc `src/tai-xe-cong.test.ts` 1,44 giây ↔ 5,9 giây GitHub (tỉ lệ 4,1; tệp nhỏ `cong-no-dai-ly` cho tỉ lệ 6,15 ⇒ trần ~28 giây mỗi tệp) ⇒ ghi `scripts/thoi-gian-test.json` 19 / 19 / 1,5 giây. `bangChia` sau khi thêm: mỗi phần npm test ~664 giây tệp (trước 657,7), ~3 tệp song song ⇒ ~221 giây; tệp dài nhất vẫn `muc-hien-mo-duoc-1` 150 giây. Dưới 6 phút, không đổi `SO_PHAN` (= 2). Vòng sửa 1 (thêm đơn X7, hai biến thể `?ngay=` cho vé): đo lúc máy tải ~18–21, hai tệp quét 16,8 / 23,1 giây, cùng lúc `tai-xe-cong` 4,6 / 6,8 giây (tỉ lệ quét ÷ tai-xe-cong 3,4–3,7) ⇒ ~22 giây GitHub mỗi tệp, ghi 22 / 22; `bangChia` ~665 giây tệp mỗi phần ⇒ ~222 giây.
- **Task 8 — kiểm toàn bộ (1/12, Mac 10 lõi, mã máy chủ của lần lưu `85e5e62c4`):**
  - `npm test` một lần (22:33–22:42, 540 giây; tải 1,8 lúc bắt đầu, đỉnh ~16): 10.950 bài, 10.945 xanh, 4 todo, **1 đỏ đã biết** — trần gói trang Đơn hàng 120.148 / 119.868; bài đo giờ của hook 1/1. Không tệp nào quá giờ. Sau đó chủ duyệt con số (C5) ⇒ trần nâng lên 120.148 ở lần lưu riêng `27843af81`; `src/goi-trang-nhe.test.ts` 7/7.
  - `npm run test:e2e` (22:42–22:56, 805 giây, 3 nhóm; tải 7,5 → 26): **102/102 xanh**, kể cả kịch bản mới `thung-rac` (6,7 giây); `audit-invariants --strict` cả ba nhóm thoát 0 (R-ORD-XOA-1..3, R-STF-XOA-1 đạt).
  - `npm run typecheck`: 0 lỗi.
  - Kịch bản Chrome (16 kịch bản, chạy lần lượt, sau `npm run build:web`; ảnh chỉ trên máy): xanh `thung-rac-smoke` 7/7, `vai-smoke`, `nhan-tai-xe-smoke`, `a2-smoke-form`, `huong-dan-smoke`, `hai-lop-email`, `bang-dieu-khien-tro-ly-smoke`, `phan-dinh-smoke`, `dieu-chinh-smoke` (khổ 390), `khoan-nop-smoke`. Đỏ **có từ trước** — chạy lại trên bản chính `f37b73644` (worktree tạm) cho ĐÚNG cùng bước đỏ: `a2-smoke-order`, `a2-smoke-sheet` (bộ chọn cũ trước khung gốc), `trang-chu-smoke` bản đợt F (bước D-1 thanh bên tài khoản chỉ Hướng dẫn viên có thêm «Quét vé»), `dot-a-smoke` (Nhật ký của Quản trị — đỏ sẵn ghi ở README đợt D1), `quyen-thieu-quan-tri-smoke` (hai bước đỏ sẵn ghi ở README đợt D1), `so-dai-ly-smoke` (14 bước, cùng danh sách). Lượt bổ sung: `dat-coc-smoke` (bản 01/12) 18/18 và `thu-truoc-smoke` 5/5 xanh; `xac-nhan-smoke` (2 bước) và `so-dai-ly-dot-2-smoke` đỏ có từ trước (cùng bước trên `f37b73644`) ⇒ khối «Chờ đối chiếu» của Trang chủ chưa kiểm bằng Chrome. `web/bang-dieu-khien-truong.ts` không có dòng kịch bản riêng. `web/account.ts` chỉ đổi chú thích.
  - Trọng số giờ đo lại khi máy rảnh (tải 1,6–2,3), chạy một mình: `muc-hien-mo-duoc-1…8` 91–114 giây Mac, bài quét Thùng rác 6,0 / 5,9 giây; đổi sang giây GitHub bằng đường thẳng khớp tám tệp có số GitHub (≈ 4,1 + 2,04 × Mac) ⇒ ghi 190–238 / 16 giây (`85e5e62c4`, số phía cao). `bangChia`: sáu phần, mỗi phần ~800 giây tệp, tệp dài nhất ~238 giây ⇒ ước ~4–4,5 phút mỗi phần trên GitHub (dưới 6 phút, C1); số thật chỉ có sau lượt GitHub đầu.
- **Đợt sửa cuối — kiểm trên bản đã gộp main `b0fec5e14` (02/12, Mac 10 lõi):**
  - `npm run typecheck`: 0 lỗi.
  - `npm test` một lần (00:58–01:09, 10 phút 19 giây): 10.965 bài, 10.958 xanh, 4 todo, 3 đỏ — (1) trần gói trang Đơn hàng: dự kiến, chờ Câu 2; (2) bài tĩnh «(1b) một nguồn» của `tests/audit/muc-hien-mo-duoc-khung.mjs` (`web/thung-rac.ts` gọi `moTrang` cho khoá trang khác): sửa bằng `can(staff, "account.view")`, gấp vào lần lưu B (`ab7d04ab8`), làm lại lần gộp, chạy lại bài đó và các bài chạm tệp ⇒ xanh (KHÔNG chạy lại đủ bộ); (3) `src/so-la-doi-tac.test.ts` Task 9 (1): đỏ GIẢ — id ngẫu nhiên chứa dấu dò «4817», chạy lại riêng hai lần 11/11 xanh. Bài đo giờ của hook 1/1; không tệp nào quá giờ.
  - `npm run test:e2e` đủ bộ (762 giây, 3 nhóm): 102/102 xanh, `audit-invariants` xanh.
  - Kịch bản Chrome (sau `npm run build:web`; ảnh ngoài kho): `thung-rac-smoke` 8/8 (thêm bước 8 khối trống), bản G2 `a2-smoke-form` OK. Đỏ GIỐNG HỆT trên main `b0fec5e14` (worktree tạm, đã gỡ): bản G2 `a2-smoke-order` (dòng 57), bản đợt F `trang-chu-smoke` (bước D-1), bản đợt E `dot-c-smoke` (hết giờ chờ trang Tôi 1280), bản G1 `dot-0-smoke` (bước 3) ⇒ có từ trước.
  - Gói trang Đơn hàng: `web/orders.ts` = **120.479** byte, trần **120.199** (của main) ⇒ vượt +280, đúng phần ADR-0238 (DATA_TRASH +100, hai ô +58, trang /thung-rac ở bảng mục +122); đợt sửa cuối không thêm byte nào vào gói.
  - Tệp kiểm mới `src/thung-rac-route-ghi.test.ts`: ~0,7 giây Mac ⇒ ghi 4 giây ở `scripts/thoi-gian-test.json`.

## Mang sang task sau

> Mọi mục dưới đây đã làm ở Task 5–8 (bảng việc ở trên); giữ lại làm hồ sơ. Việc còn mở sau Task 8: phát hành trước hay sau diễn tập khôi phục (HC-5.19) — mục «Còn chờ chủ» của kế hoạch; con số trần gói (C5) chủ đã duyệt, xem «Lời chủ dự án», hai tên đã bỏ «Dọn dữ liệu», «Được xoá» chưa vào `chuDaLoai` (chủ quyết).

**Còn chờ chủ sau đợt sửa cuối (02/12)** — chủ đã trả lời chiều 02/12 (mục «Lời chủ dự án»); khối dưới giữ làm hồ sơ, trừ câu gộp hồ sơ (m3) vẫn chờ chủ chọn:
- **Câu 2** — trần gói trang Đơn hàng sau gộp main: 120.479 / 120.199 (+280). Chưa nâng.
- Xác nhận **ba nhóm miễn thêm ngoài đề bài** ở bài quét route ghi (`tests/audit/thung-rac-route-ghi-ds.mjs`): (1) gộp hồ sơ — đổi bên đặt của mọi đơn của hồ sơ phụ, kể cả đơn đã xoá, để đơn đã xoá trỏ sang hồ sơ còn lại (miễn theo cột ở trigger `orders_trash_frozen_*`); (2) ẩn / xoá hẳn ảnh bàn giao — chỉ Toàn quyền, theo hạn giữ ADR-0232 Đ7, Đ8, ảnh của đơn đã xoá vẫn phải dọn; (3) huỷ vé theo số sê-ri / hoàn tác (bỏ) lượt quét — lệnh trên vé và lượt quét của sổ vé (ADR-0164 Đ2; C7a giữ lượt quét của đơn đã xoá), không trên đơn.
- **Toàn quyền cũng nhận 410** với mọi lệnh ghi không được miễn trên đơn đã xoá — phải Khôi phục trước (suy từ ADR-0164 Đ4 và C8-1; chủ chưa có lời riêng).
- **Câu chặn gộp hồ sơ đổi chữ** cả với đơn còn sống: «Có đơn của hồ sơ phụ đang lệch số tiền: <danh sách> — …», «Có đơn trả sau của hồ sơ phụ còn nợ: <danh sách> — …» (để nhãn «Đơn đã xoá» đọc được; không tên mới).

- Task 5: Cron nhắc hạn Trả sau phải bỏ qua đơn đã xoá trước khi ghi tin (trigger chặn `bil_credit_reminder`).
- Task 6: lọc `donXacNhanTheoMa` và `lichChungChang` của `orders`.
- Task 5, Task 6: danh sách route còn lộ là `CHUA_LOC_DON` ở `tests/audit/thung-rac-quet-khung.mjs` (chỉ co lại); phân loại ngoại lệ có chủ ý (sổ, Trả sau C2, chuyến đã kết thúc) ở `NGOAI_LE_CO_CHU_Y` cùng tệp — phân loại chuyến và `GET /api/tra-sau/han-muc/:partyId/don` là tạm, task đó quyết.
- Task 5, Task 6: **«CHUA_LOC_DON rỗng» chưa đủ** — route đọc dữ liệu đơn mà bài quét chưa gieo tới nằm ở `CHUA_NHAY` cùng tệp (chỉ co lại; gieo xong thì chuyển sang `PHAI_NHAY`). Việc gieo còn thiếu, mỗi dòng một việc:
  - chuyến ENDED_INTERRUPTED chở khách của đơn (cứu hộ, xe nhận của văn phòng và của tài xế) — chuyến RUNNING thì điều kiện xoá chặn, không gieo được;
  - đề nghị chuyển khách có khách của đơn (văn phòng, tài xế); dòng chi phí của chuyến chở khách của đơn;
  - vé đã cấp rồi đóng của đơn: ảnh vé, lô vé, tìm vé, đối chiếu theo ngày, lượt quét, đường dẫn vé công khai và ảnh vé của khách (Task 6, Trọng tâm soát 3);
  - ảnh bàn giao của đơn (xem ảnh, hàng chờ dọn kho);
  - ảnh biên lai chuyển khoản của khoản thu (xem biên lai, hàng chờ dọn kho);
  - khoản nộp của đơn (chờ xác nhận, biên lai khoản nộp);
  - khoản cọc của đơn (Sổ cọc, đối chiếu, đếm);
  - yêu cầu điều chỉnh tiền; phân định trách nhiệm (của văn phòng, của tôi); kỳ khoá tháng; dòng tiền tự ghi chờ soát (danh sách, đếm);
  - thông báo gắn đơn với mã thông báo thật (người đã hiểu).
  Chặng đón chưa lên chuyến đã gieo ở Task 4 (đơn X7 — lịch điều phối thấy). «Nhắc gọi báo khách» không với tới được theo cấu trúc (ghi ở `KHONG_VOI_TOI`).
- Task 8 / đợt sửa cuối (điểm nhỏ người soát Task 1): `tro-ly/index.ts` ô «vai giả định» nhận `DATA_TRASH` (dùng `MA_VAI`); `scripts/staff-lib.mjs` gọi `quyenXoaThieuGocProblem`; `docs/SYSTEM-DESIGN.md` §5 («10 quyền», dòng 0195/0196); tên đã bỏ «Dọn dữ liệu», «Được xoá» vào `chuDaLoai` — chủ quyết; bài cấp/gỡ ca Nhân sự gỡ kiểm câu; dòng sổ hàng rào cho luật cấp mã và luật kéo theo.
