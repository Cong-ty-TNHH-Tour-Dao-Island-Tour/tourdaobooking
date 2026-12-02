-- Migration 0196 — Thùng rác của đơn ở cơ sở dữ liệu (ADR-0238 Đ1, chủ duyệt 2026-12-01; phần giữ nguyên của ADR-0164 Đ2–Đ4; ADR-0165 Đ3). Kế hoạch
-- docs/superpowers/plans/2026-12-01-xoa-du-lieu-dot-1-adr-0238.md, Task 2. Xây trên lỗ đang hở HC-5.19 — chủ cho phép (docs/quyen-hoan.json, khoá xay_tren_cho_phep_adr_0238).
-- CHỈ THÊM: bảng ord_order_trash, chỉ mục, view v_ord_order_trash, trigger. TẠO LẠI (giữ tên, giữ các cột cũ đúng thứ tự, KHÔNG lọc dòng) hai view, thêm cột is_trashed:
-- v_ord_order_flag cho trigger của van-chuyen (đã nằm trong VIEW_CHO_TRIGGER_VC của src/architecture.test.ts) và v_ord_order_state cho trigger của feedback (một trong
-- ba view ADR-0127 cho feedback đọc — phán quyết điều phối 2026-12-01). Không nới hàng rào nào. KHÔNG thêm cột vào orders, không sửa dòng nào.
-- «Xoá» = có một dòng MỞ (restored_at NULL) ở ord_order_trash. Không dòng nghiệp vụ nào bị xoá hay sửa (HC 5.5). Lịch sử xoá / khôi phục giữ mãi (không xoá, khôi phục một lần).
--
-- CHẶN GHI (ADR-0164 Đ4): mọi lời báo mở đầu «da_xoa: » (máy chủ dịch ra 410 — Task 3). Riêng hai trigger của CHÍNH bảng Thùng rác (không xoá dòng, khôi phục một lần)
-- báo «thung_rac: …»: đó là lỗi lập trình, router không được đổi thành 410 «Dữ liệu này đã bị xoá» (Task 8; tệp chưa lên main nên sửa tại chỗ).
--   (1) BEFORE INSERT trên MỌI bảng có cột trỏ đơn (order_id, target_order_id) — trigger <bảng>_khong_ghi_don_da_xoa đọc view công bố v_ord_order_trash
--       (module chủ của bảng có cạnh tới orders ở ALLOWED_EDGES); riêng fbk_ticket đọc v_ord_order_state.is_trashed (hàng rào ADR-0127).
--       Bài src/migrations-thung-rac-don.test.ts quét lược đồ: bảng mới có cột trỏ đơn mà thiếu trigger ⇒ đỏ.
--   (2) BEFORE UPDATE trên orders (orders_trash_frozen_update, orders_trash_frozen_booker): chặn MỌI câu sửa đơn đã xoá, trừ đúng hình gộp hồ sơ (miễn theo CỘT
--       trong vế SET — xem khảo sát dưới và chú thích ngay trên hai trigger).
--       BEFORE UPDATE trên 15 BẢNG CON của nhóm đơn và phụ trách (<bảng>_khong_sua_don_da_xoa — đợt sửa cuối 02/12, I-1 của người kiểm độc lập: đặt gấp chặng, khép Bán hàng phụ
--       trách, từ chối lời mời từng sửa được dòng con của đơn đã xoá vì câu sửa chạy riêng, không qua khoá updated_at của orders): order_service, order_item,
--       order_money_adjustment, ord_transfer_leg, ord_passenger, ord_service_terms, ord_cancel_reason, ord_checkin_payment, ord_confirm_request, ord_member_submit,
--       ord_xac_nhan_phi_gac, dsp_assignment, dsp_sales_owner, dsp_sales_invite, dsp_release_event. MỌI cột (không UPDATE OF), xét cả OLD.order_id lẫn NEW.order_id (không dời
--       được dòng sang đơn đã xoá). Lời chủ C3: dòng phụ trách giữ nguyên để khôi phục y nguyên (ADR-0238 tiêu chí 7). KHÔNG miễn nào — khảo sát 02/12: không lệnh nào của
--       danh sách miễn (Xoá, Khôi phục, sổ tiền ADR-0165 Đ3, gộp hồ sơ) sửa các bảng này (gộp hồ sơ chỉ sửa orders.booker_party_id; câu bảo vệ người phụ trách
--       `UPDATE dsp_assignment SET updated_at = updated_at` chỉ đi trong lô «Đã giao», vốn bị chặn). Mọi câu UPDATE trên các bảng này là câu theo MỘT đơn của một lệnh người
--       bấm; Cron (src/index.ts `scheduled`) không sửa bảng nào trong số đó — bài «khảo sát câu sửa bảng con» của src/migrations-thung-rac-don.test.ts ghim danh sách câu.
--       KHÔNG đặt trigger UPDATE (lý do từng nhóm; lớp chặn của chúng là cổng máy chủ `chanGhiDonDaXoa` + bài quét route ghi CONG_DON_DA_XOA của src/route-write-guard.test.ts):
--         bil_payment_receipt, bil_deposit_approval, bil_credit_reminder — sổ tiền (ADR-0165 Đ3: mọi lệnh sổ tiền vẫn chạy trên đơn đã xoá, trừ ghi khoản thu mới — đã chặn ở INSERT);
--         vdt_allocation, vdt_guest_link, vdt_scan — vé thuộc sổ vé (ADR-0164 Đ2): lệnh trên VÉ vẫn chạy (huỷ vé theo số sê-ri, mở lại vé của lô đã huỷ, bỏ lượt
--           quét); lệnh gắn đơn (cấp, giao, tạo / thu hồi đường dẫn cho khách) đi qua cổng máy chủ;
--         abg_photo — ảnh bàn giao còn việc gỡ hẳn theo hạn giữ (ADR-0232 Đ7, Đ8); lệnh ẩn đi qua cổng máy chủ (Khôi phục trước rồi mới ẩn, chủ 2026-12-02);
--         fbk_ticket — phiếu hỗ trợ thuộc người gửi: nhận, chuyển, đóng phiếu đã có vẫn chạy;
--         vc_trip_allocation, vc_trip_manifest, vc_leg_appt_ack — một chuyến chở khách của nhiều đơn: trigger sửa ở đây làm đổ cả lô lệnh CẢ CHUYẾN (ADR-0164 Đ3
--           giữ chuyến đã kết thúc); đơn đã xoá không còn khách trên chuyến chưa kết thúc (điều kiện Xoá + câu gác) nên lệnh cả chuyến không với tới; lệnh gắn suất /
--           chặng của đơn (xếp, điều chỉnh, tiến độ từng suất, gọi báo khách) đi qua cổng máy chủ.
--   (3) Ba bảng vận chuyển trỏ đơn GIÁN TIẾP (vc_trip_allocation.leg_id, vc_trip_manifest.allocation_id / passenger_row_id, vc_leg_appt_ack.leg_id): trigger MỚI
--       vc_*_khong_ghi_don_da_xoa chỉ đọc v_ord_leg_key, v_ord_passenger_row, v_ord_order_flag (cột is_trashed). Không tạo lại trigger cũ của 0042 / 0043, vì một trigger gộp
--       điều kiện chỉ báo được lời cũ (lc09_leg:) chứ không ra «da_xoa: ». Trigger cũ vc_leg_appt_ack_active bỏ qua dòng XEP nên không gắn điều kiện vào đó được.
--
-- MIỄN (ADR-0164 Đ4: nhật ký, chính lệnh Xoá / Khôi phục, các lệnh sổ tiền ADR-0165 Đ3 — nộp, quyết toán, hoàn khách, đảo, điều chỉnh, xác nhận công ty đã nhận,
-- phân định, các lệnh cọc). Luật: một bảng.cột được miễn khi và chỉ khi một lệnh trong danh sách đó THẬT SỰ chèn vào nó. Danh sách và lý do ở MIEN_CHAN_DON_DA_XOA
-- của bài kiểm: audit_log.order_id, ord_order_trash.order_id, bil_adjustment_request.order_id, bil_agent_remittance.order_id, bil_attribution.order_id,
-- bil_debt_line.order_id, bil_posting.order_id, bil_deposit_approval.order_id, bil_outside_refund.order_id; và (phán quyết điều phối 2026-12-01 — kiểm soát sổ trên
-- tiền ĐÃ CÓ, không phải khoản thu mới; chặn thì kẹt khoá tháng — ADR-0165 Đ2, Đ3) bil_accounting_entry.order_id (đã nhập phần mềm kế toán), bil_soat_tu_ghi.order_id
-- (soát tự ghi).
--   Chặn MỘT PHẦN: bil_payment_receipt chỉ chặn khoản thu MỚI của khách (kind_code = 'CUSTOMER_PAYMENT' AND reverses_id IS NULL — khuôn 0079, 0088); trả lại khách
--   (CUSTOMER_REFUND) và dòng đảo (chép kind_code gốc, đặt reverses_id — câu receipt_reversal) đi qua. «Thay lần thu» (chủ C8-2 2026-12-01 «theo khuyến nghị cả bốn»:
--   sửa sổ = đảo + ghi lại, không phải khoản thu mới; phương án A của người điều phối, cùng khuôn miễn gộp hồ sơ — miễn theo HÌNH lô): khoản thu mang dấu replacement_id
--   của lô ĐANG GHI (phiếu REPLACEMENT cùng id chưa có — lô chèn phiếu cuối) đi qua; phiếu REPLACEMENT của đơn đã xoá đòi ít nhất một dòng ĐẢO cùng dấu, cùng đơn đã chèn
--   trước trong lô và tổng khoản thu mới không lớn hơn tổng khoản thu bị đảo (bil_posting_thay_lan_thu_don_da_xoa) ⇒ lô N = 0 (ghi bù, huỷ khoản phân định — tiền mới thật)
--   và lô tăng tiền đổ cả lô. Dấu của lô đã khép không dùng lại được.
--   Lỗ còn lại (một lô chèn dòng mang dấu mà không chèn phiếu): bài quét mã «chỉ lô Thay mang dấu…» của src/migrations-thung-rac-don.test.ts ghim mọi đường đặt
--   replacement_id đều chèn phiếu cùng lô. bil_deposit_approval chặn chiều ĐÍCH target_order_id (chuyển
--   cọc VÀO đơn đã xoá là khoản thu mới của khách); chuyển cọc RA khỏi đơn đã xoá sang đơn còn sống và dòng huỷ duyệt (target NULL) đi qua.
--   Chặn hẳn: bil_credit_reminder (tin nhắc hạn Trả sau — ADR-0164 Đ3 tác vụ lịch không nói về đơn đã xoá).
--
-- BẢNG TRỎ ĐƠN Ở TẦNG HAI (không có cột trỏ đơn, trỏ một dòng đã gắn đơn) — không đặt trigger riêng, lý do từng nhóm:
--   vdt_delivery.allocation_id (giao vé), vc_trip_event.allocation_id (sự kiện của suất): chỉ ghi khi vé đã cấp / suất đang mở; điều kiện xoá của Task 3 (không còn
--     vé đã cấp chưa đóng, không còn khách trên chuyến chưa kết thúc) cấm hai thứ đó trên đơn đã xoá ⇒ chỉ tới được khi đua giữa lúc kiểm và lúc ghi. Điều chỉnh
--     chuyến đã chạy có mở suất sửa (alloc_dieu_chinh_insert) thì vấp trigger vc_trip_allocation_khong_ghi_don_da_xoa cùng lô.
--   ord_service_terms_pax.terms_id: chèn cùng lô, sau bản chụp ord_service_terms, gác bằng WHERE changes() > 0 ⇒ bản chụp bị chặn thì dòng con không ghi.
--   Bảng con của fbk_ticket (fbk_message, fbk_ticket_event, fbk_ticket_read): trao đổi trên phiếu đã có — phiếu mới gắn đơn đã xoá đã bị chặn ở fbk_ticket.
--   bil_receipt_recon, bil_receipt_bank_txn, bil_receipt_proof, bil_remittance_proof, bil_remittance_bank_txn: đối chiếu / chứng từ của khoản thu, khoản nộp đã có
--     — lệnh sổ ADR-0165 Đ3 chạy tiếp (khoản thu MỚI của khách đã bị chặn ở bil_payment_receipt).
--
-- KHẢO SÁT LỆNH GHI CHẠM NHIỀU ĐƠN / CHẠM ĐƠN TỪ VIỆC KHÁC (Bước 3) — câu → quyết định:
--   orders/nguoi-dat-gop-repo.ts doi_nguoi_dat_gop (gộp hồ sơ ADR-0068: UPDATE orders SET booker_party_id, updated_at của MỌI đơn chưa giao của hồ sơ phụ) → MIỄN THEO
--     CỘT trong vế SET: SET chỉ gồm booker_party_id, updated_at và bên đặt đổi sang giá trị KHÁC, không NULL ⇒ qua — đơn đã xoá cũng trỏ sang hồ sơ còn lại.
--     Câu chỉ đẩy updated_at (order_touch, order_touch_draft, khoá lạc quan của lô sửa bảng con) KHÔNG được miễn. Không dùng «hồ sơ phụ đã gộp vào hồ sơ chính»
--     làm dấu: parties chưa công bố merged_into_id qua view nào, và câu đổi đơn đứng TRƯỚC câu lật trong lô (lính gác «A còn đang dùng»).
--   «Đổi bên đặt» (repository.ts changeBooker: SET customer_name, customer_phone, booker_party_id, updated_at, acting_*, partner_cash_only) → CHẶN, kể cả khi tên /
--     SĐT / tư cách gửi lại không đổi (vòng sửa 1 — trước đó miễn theo GIÁ TRỊ đã để lọt câu này).
--   Mọi câu UPDATE orders khác đều theo MỘT đơn và là thao tác trên đơn → CHẶN: sửa nháp / sửa chuyến (repository.ts), xác nhận (order_confirm), huỷ (huy_don),
--     Đã giao / Hoàn thành (dat_giao, hoan_thanh — billing ghép vào lô, phiếu DELIVERED / COMPLETED cùng lô nên cũng không ghi), chụp hạn Trả sau (tra-sau-cong.ts),
--     lùi hạn Trả sau (order_credit_extend), chụp bù (thuong-mai-repo.ts), lời mời Bán hàng (order_sales_invitee_write). Không lệnh nào thuộc danh sách ADR-0165 Đ3.
--   Khoản nộp đại lý KÈM «Khách đã trả bạn X ₫» (billing/khoan-nop.ts ghiKhoanNop, X > 0): lô có một khoản thu MỚI của khách ⇒ CẢ lô bị chặn trên đơn đã xoá (đúng —
--     khoản thu mới); khoản nộp không kèm (X = 0) đi qua (bil_agent_remittance được miễn).
--   Câu chèn hàng loạt nhiều đơn trong MỘT câu: không có (đã quét mọi INSERT … SELECT vào bảng có cột trỏ đơn: dispatch, billing, ve-dien-tu, anh-ban-giao, feedback,
--     orders, van-chuyen — đều theo một đơn / một suất mỗi câu). Vòng lặp nhiều đơn, mỗi đơn một lô, sẽ VẤP trigger nếu nguồn đọc chưa lọc (đọc lọc là việc Task 4–6):
--     Cron nhắc hạn Trả sau (billing/tra-sau-nhac.ts, đọc v_ord_don_tra_sau KHÔNG lọc — chờ chủ C2) → lô của đơn đã xoá ném lỗi, dừng cả lượt (Task 5 phải lọc);
--     cấp bù vé khi lô vào kho (donChoCapBu → donXacNhanTheoMa) → Task 6 phải lọc; xếp chuyến theo lichChungChang → Task 6 phải lọc.
--   Lệnh chuyến (xuất bến, chuyển khách, điều chỉnh) chèn suất / bản chốt theo từng suất → chặn suất của đơn đã xoá; điều kiện xoá của Task 3 (không còn khách trên
--     chuyến chưa kết thúc) làm việc này chỉ xảy ra khi đua.

CREATE TABLE ord_order_trash (
  id             TEXT PRIMARY KEY,
  order_id       TEXT NOT NULL REFERENCES orders(id),
  deleted_at     TEXT NOT NULL,
  deleted_by     TEXT NOT NULL,
  reason         TEXT NOT NULL CHECK (length(trim(reason)) > 0),
  restored_at    TEXT,
  restored_by    TEXT,
  restore_reason TEXT CHECK (restore_reason IS NULL OR length(trim(restore_reason)) > 0),
  created_at     TEXT NOT NULL,
  created_by     TEXT,
  updated_at     TEXT NOT NULL,
  updated_by     TEXT,
  CHECK ((restored_at IS NULL) = (restored_by IS NULL) AND (restored_at IS NULL) = (restore_reason IS NULL))
);
-- Mỗi đơn tối đa MỘT dòng mở: hai người cùng xoá ⇒ người sau vấp chỉ mục (Task 3 trả 409 da_xoa).
CREATE UNIQUE INDEX ord_order_trash_open_uq ON ord_order_trash(order_id) WHERE restored_at IS NULL;

-- View công bố: đơn đang ở Thùng rác (chỉ khoá + mốc xoá; không người xoá, không lý do).
CREATE VIEW v_ord_order_trash AS
  SELECT order_id, deleted_at FROM ord_order_trash WHERE restored_at IS NULL;

-- Tạo lại v_ord_order_flag: ba cột cũ giữ nguyên tên, nghĩa, thứ tự; thêm is_trashed (1 = có dòng Thùng rác mở).
DROP VIEW v_ord_order_flag;
CREATE VIEW v_ord_order_flag AS
  SELECT o.id AS id, o.status = 'confirmed' AS is_confirmed, o.status = 'cancelled' AS is_cancelled,
         EXISTS (SELECT 1 FROM ord_order_trash t WHERE t.order_id = o.id AND t.restored_at IS NULL) AS is_trashed
  FROM orders o;

-- Tạo lại v_ord_order_state: bốn cột cũ giữ nguyên tên, nghĩa, thứ tự; thêm is_trashed. KHÔNG lọc dòng (ADR-0164 Đ4 — lệnh sổ tiền tra đơn qua view này).
DROP VIEW v_ord_order_state;
CREATE VIEW v_ord_order_state AS
  SELECT o.id AS id, o.status AS status, o.delivered_at AS delivered_at, o.completed_at AS completed_at,
         EXISTS (SELECT 1 FROM ord_order_trash t WHERE t.order_id = o.id AND t.restored_at IS NULL) AS is_trashed
  FROM orders o;

-- Dòng Thùng rác: không xoá; chỉ một lần khôi phục (đặt ba cột khôi phục từ NULL, kèm giờ sửa / người sửa); mọi cột khác không đổi.
CREATE TRIGGER ord_order_trash_no_delete BEFORE DELETE ON ord_order_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER ord_order_trash_restore_once BEFORE UPDATE ON ord_order_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.order_id IS NOT OLD.order_id OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

-- Đơn đã xoá: chặn mọi câu sửa, trừ đúng hình gộp hồ sơ. Miễn theo CỘT TRONG VẾ SET (UPDATE OF), không theo giá trị: câu «Đổi bên đặt» (changeBooker) gửi lại
-- tên / SĐT / tư cách tổ chức KHÔNG đổi vẫn có các cột đó trong SET nên vẫn bị chặn (vòng sửa 1 của người soát). Hai trigger:
--   orders_trash_frozen_update — câu nào có trong SET bất kỳ cột nào ngoài booker_party_id, updated_at ⇒ chặn (kể cả khi giá trị không đổi).
--   orders_trash_frozen_booker — mọi câu còn lại (SET chỉ gồm booker_party_id và / hoặc updated_at) ⇒ chặn, trừ khi bên đặt đổi sang giá trị KHÁC, không NULL.
-- Chỉ câu gộp hồ sơ (orders/nguoi-dat-gop-repo.ts) có vế SET đúng hình đó — bài «chỉ câu gộp hồ sơ…» của src/migrations-thung-rac-don.test.ts quét mã và ghim.
-- Thêm cột vào orders thì PHẢI tạo lại orders_trash_frozen_update liệt kê cột đó (bài cotLotThungRac bắt).
CREATE TRIGGER orders_trash_frozen_update BEFORE UPDATE OF
    id, order_code, staff_id, status, customer_name, customer_phone, customer_email, customer_note, subtotal, discount, total,
    deposit_amount, deposit_method, remaining_amount, payment_note, created_at, confirmed_at, delivered_at, delivered_by, completed_at, completed_by,
    manifest_exempt, declared_deposit, sales_invitee_party_id, payment_term, credit_due_date, credit_due_at, credit_grace_until,
    company_collects_snapshot, acting_party_id, acting_link_kind, partner_cash_only, credit_basis
  ON orders
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER orders_trash_frozen_booker BEFORE UPDATE ON orders
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.id)
  AND NOT (NEW.booker_party_id IS NOT NULL AND NEW.booker_party_id IS NOT OLD.booker_party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Bảng của orders.
CREATE TRIGGER order_service_khong_ghi_don_da_xoa BEFORE INSERT ON order_service
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER order_item_khong_ghi_don_da_xoa BEFORE INSERT ON order_item
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER order_money_adjustment_khong_ghi_don_da_xoa BEFORE INSERT ON order_money_adjustment
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_transfer_leg_khong_ghi_don_da_xoa BEFORE INSERT ON ord_transfer_leg
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_passenger_khong_ghi_don_da_xoa BEFORE INSERT ON ord_passenger
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_service_terms_khong_ghi_don_da_xoa BEFORE INSERT ON ord_service_terms
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_cancel_reason_khong_ghi_don_da_xoa BEFORE INSERT ON ord_cancel_reason
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_checkin_payment_khong_ghi_don_da_xoa BEFORE INSERT ON ord_checkin_payment
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_confirm_request_khong_ghi_don_da_xoa BEFORE INSERT ON ord_confirm_request
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_member_submit_khong_ghi_don_da_xoa BEFORE INSERT ON ord_member_submit
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_xac_nhan_phi_gac_khong_ghi_don_da_xoa BEFORE INSERT ON ord_xac_nhan_phi_gac
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Bảng của dispatch (cạnh dispatch → orders). dsp_release_event dòng RESET có order_id NULL nên đi qua.
CREATE TRIGGER dsp_assignment_khong_ghi_don_da_xoa BEFORE INSERT ON dsp_assignment
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_sales_owner_khong_ghi_don_da_xoa BEFORE INSERT ON dsp_sales_owner
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_sales_invite_khong_ghi_don_da_xoa BEFORE INSERT ON dsp_sales_invite
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_release_event_khong_ghi_don_da_xoa BEFORE INSERT ON dsp_release_event
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Bảng con của orders và dispatch: chặn MỌI câu sửa dòng của đơn đã xoá (OLD) và câu dời dòng sang đơn đã xoá (NEW). dsp_release_event dòng RESET (order_id NULL) đi qua.
CREATE TRIGGER order_service_khong_sua_don_da_xoa BEFORE UPDATE ON order_service
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER order_item_khong_sua_don_da_xoa BEFORE UPDATE ON order_item
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER order_money_adjustment_khong_sua_don_da_xoa BEFORE UPDATE ON order_money_adjustment
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_transfer_leg_khong_sua_don_da_xoa BEFORE UPDATE ON ord_transfer_leg
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_passenger_khong_sua_don_da_xoa BEFORE UPDATE ON ord_passenger
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_service_terms_khong_sua_don_da_xoa BEFORE UPDATE ON ord_service_terms
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_cancel_reason_khong_sua_don_da_xoa BEFORE UPDATE ON ord_cancel_reason
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_checkin_payment_khong_sua_don_da_xoa BEFORE UPDATE ON ord_checkin_payment
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_confirm_request_khong_sua_don_da_xoa BEFORE UPDATE ON ord_confirm_request
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_member_submit_khong_sua_don_da_xoa BEFORE UPDATE ON ord_member_submit
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER ord_xac_nhan_phi_gac_khong_sua_don_da_xoa BEFORE UPDATE ON ord_xac_nhan_phi_gac
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_assignment_khong_sua_don_da_xoa BEFORE UPDATE ON dsp_assignment
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_sales_owner_khong_sua_don_da_xoa BEFORE UPDATE ON dsp_sales_owner
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_sales_invite_khong_sua_don_da_xoa BEFORE UPDATE ON dsp_sales_invite
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER dsp_release_event_khong_sua_don_da_xoa BEFORE UPDATE ON dsp_release_event
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id OR t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Bảng của billing (cạnh billing → orders): chặn một phần / chặn hẳn như đầu tệp.
CREATE TRIGGER bil_payment_receipt_khong_ghi_don_da_xoa BEFORE INSERT ON bil_payment_receipt
WHEN NEW.kind_code = 'CUSTOMER_PAYMENT' AND NEW.reverses_id IS NULL
  AND (NEW.replacement_id IS NULL OR EXISTS (SELECT 1 FROM bil_posting m WHERE m.id = NEW.replacement_id))
  AND EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- C8-2: phiếu đánh dấu của lô «Thay lần thu» trên đơn đã xoá chỉ qua khi lô đã chèn ít nhất một dòng ĐẢO cùng dấu, cùng đơn (sửa sổ = đảo + ghi lại) VÀ lô không làm tăng tiền
-- thu của khách: tổng khoản thu MỚI của khách mang dấu không lớn hơn tổng khoản thu CỦA KHÁCH bị đảo cùng dấu (vòng sửa 1 của người soát Task 5b — phán quyết điều phối (a);
-- số tiền luôn dương, dòng đảo chép số của dòng gốc; đảo một khoản trả lại khách không được tính để bù). Lô N = 0 hoặc lô tăng tiền → da_xoa, cả lô đổ (kể cả khoản thu mang dấu
-- vừa được miễn ở trigger trên). bil_posting.order_id vẫn được miễn chung (MIEN_CHAN_DON_DA_XOA) — trigger này chỉ xét phiếu REPLACEMENT.
CREATE TRIGGER bil_posting_thay_lan_thu_don_da_xoa BEFORE INSERT ON bil_posting
WHEN NEW.kind_code = 'REPLACEMENT'
  AND EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
  AND (NOT EXISTS (SELECT 1 FROM bil_payment_receipt d WHERE d.replacement_id = NEW.id AND d.order_id = NEW.order_id AND d.reverses_id IS NOT NULL)
    OR COALESCE((SELECT SUM(n.amount) FROM bil_payment_receipt n
                  WHERE n.replacement_id = NEW.id AND n.order_id = NEW.order_id AND n.reverses_id IS NULL AND n.kind_code = 'CUSTOMER_PAYMENT'), 0)
     > COALESCE((SELECT SUM(d.amount) FROM bil_payment_receipt d
                  WHERE d.replacement_id = NEW.id AND d.order_id = NEW.order_id AND d.reverses_id IS NOT NULL AND d.kind_code = 'CUSTOMER_PAYMENT'), 0))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER bil_deposit_approval_khong_ghi_don_da_xoa BEFORE INSERT ON bil_deposit_approval
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.target_order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER bil_credit_reminder_khong_ghi_don_da_xoa BEFORE INSERT ON bil_credit_reminder
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Bảng của ve-dien-tu và anh-ban-giao (cạnh → orders).
CREATE TRIGGER vdt_allocation_khong_ghi_don_da_xoa BEFORE INSERT ON vdt_allocation
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER vdt_guest_link_khong_ghi_don_da_xoa BEFORE INSERT ON vdt_guest_link
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER vdt_scan_khong_ghi_don_da_xoa BEFORE INSERT ON vdt_scan
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER abg_photo_khong_ghi_don_da_xoa BEFORE INSERT ON abg_photo
WHEN EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = NEW.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Bảng của feedback: cạnh feedback → orders CHỈ đọc ba view (ADR-0127) ⇒ đọc cột is_trashed của v_ord_order_state. Phiếu không gắn đơn (order_id NULL) đi qua.
CREATE TRIGGER fbk_ticket_khong_ghi_don_da_xoa BEFORE INSERT ON fbk_ticket
WHEN EXISTS (SELECT 1 FROM v_ord_order_state s WHERE s.id = NEW.order_id AND s.is_trashed = 1)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (3) Vận chuyển: chỉ đọc bảng vc_ và view đã liệt kê ở VIEW_CHO_TRIGGER_VC (cột is_trashed của v_ord_order_flag).
CREATE TRIGGER vc_trip_allocation_khong_ghi_don_da_xoa BEFORE INSERT ON vc_trip_allocation
WHEN NEW.leg_id IS NOT NULL AND EXISTS (
  SELECT 1 FROM v_ord_leg_key k JOIN v_ord_order_flag f ON f.id = k.order_id WHERE k.id = NEW.leg_id AND f.is_trashed = 1)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER vc_trip_manifest_khong_ghi_don_da_xoa BEFORE INSERT ON vc_trip_manifest
WHEN EXISTS (
  SELECT 1 FROM vc_trip_allocation a JOIN v_ord_leg_key k ON k.id = a.leg_id JOIN v_ord_order_flag f ON f.id = k.order_id
   WHERE a.id = NEW.allocation_id AND f.is_trashed = 1)
  OR EXISTS (SELECT 1 FROM v_ord_passenger_row r JOIN v_ord_order_flag f ON f.id = r.order_id WHERE r.id = NEW.passenger_row_id AND f.is_trashed = 1)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER vc_leg_appt_ack_khong_ghi_don_da_xoa BEFORE INSERT ON vc_leg_appt_ack
WHEN EXISTS (SELECT 1 FROM v_ord_leg_key k JOIN v_ord_order_flag f ON f.id = k.order_id WHERE k.id = NEW.leg_id AND f.is_trashed = 1)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;
