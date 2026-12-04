-- Migration 0198 — Thùng rác của HỒ SƠ và TÀI KHOẢN ở cơ sở dữ liệu (ADR-0238 Phần 2; phần giữ nguyên của ADR-0164 Đ2–Đ4, ADR-0165 Đ3). Kế hoạch
-- docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-ho-so-tai-khoan.md, Task 1. Xây trên lỗ đang hở HC-5.19 — chủ cho phép (docs/quyen-hoan.json, khoá xay_tren_cho_phep_adr_0238).
-- Số 0198: 0197 do ADR-0240 giữ (quyen_xoa_theo_vai, chưa vào main lúc viết); wrangler theo dõi theo TÊN tệp, không đòi số liên tiếp.
-- CHỈ THÊM: hai bảng pty_party_trash (parties) và stf_staff_trash (staff), chỉ mục duy nhất một phần, hai view v_pty_party_trash / v_stf_staff_trash, trigger.
-- TẠO LẠI v_pty_party_label: ĐÚNG năm cột cũ đúng thứ tự (cột bị ghim), KHÔNG lọc dòng (nhiều câu nối trong — lọc là mất cả đơn), chỉ đổi cách tính `active`: = 0 khi hồ
-- sơ ở Thùng rác. pty_party.active giữ nguyên (tiêu chí 7). Không sửa dòng nào, không thêm cột vào pty_party / staff, không nới hàng rào nào.
-- «Hồ sơ đã xoá» ⇔ có dòng trong v_pty_party_trash = dòng MỞ (restored_at NULL) của pty_party_trash CỘNG mọi hồ sơ phụ đã gộp thẳng vào hồ sơ của dòng mở (gộp không dời
-- đơn đã giao / đã huỷ, số dư của hồ sơ phụ). Chuỗi gộp chỉ MỘT bước: trigger pty_party_merge_target (0056) cấm cả hai chiều nối tiếp (khảo sát ở sổ điều phối, bài ghim
-- trong src/migrations-thung-rac-ho-so.test.ts). «Tài khoản đã xoá» ⇔ dòng mở của stf_staff_trash (v_stf_staff_trash). Mọi trigger và cột active chỉ hỏi hai view này.
-- Lời báo «da_xoa: » (máy chủ dịch ra 410). Bốn trigger của CHÍNH hai bảng Thùng rác báo «thung_rac: …» — lỗi lập trình, không giả làm «đã xoá» (khuôn 0196).
-- Tên trigger: xoa_hs_ (hồ sơ), xoa_tk_ (tài khoản) — kể cả trigger của stf_staff_trash; tên staff_% / stf_% dành cho migration siết B5 (src/migrations-n1.test.ts).
--
-- (1) CHẶN CHÈN (BEFORE INSERT) — trigger xoa_hs_<bảng> đọc v_pty_party_trash, xoa_tk_<bảng> đọc v_stf_staff_trash (module chủ của bảng có cạnh tới parties / staff):
--     hồ sơ: orders (booker / acting / sales_invitee), ord_service_terms (ba cột), ord_member_submit.org_party_id, dsp_assignment, dsp_release_event, dsp_sales_invite,
--       dsp_sales_owner, prc_commission_rule.target_party_id, prc_party_tier, prc_supply_term (hai cột), prc_transfer_fee_program_scope, bil_credit_limit, staff.party_id,
--       dk_registration (bốn cột), và mọi bảng pty_* con: liên hệ, vai, quan hệ (hai đầu), giấy tờ người / tổ chức, tệp, tài khoản nhận tiền, đồng ý chính sách, xác minh,
--       phiếu tự khai, lời mời, chế độ thành viên, yêu cầu đổi người quản lý (hai cột), pty_person / pty_organization.
--     tài khoản: stf_permission, stf_permission_adjustment, stf_thanh_duoi, aut_session, aut_passkey, aut_trusted_device, aut_mfa_factor, aut_mfa_email_code,
--       aut_mfa_recovery_code, orders.staff_id, ord_member_submit.member_staff_id, fbk_team_member, fbk_ticket (assignee / submitter), ntf_push_sub.
--     Bài src/migrations-thung-rac-ho-so.test.ts quét lược đồ: cột trỏ hồ sơ / tài khoản mới mà thiếu trigger ⇒ đỏ (miễn và lý do: MIEN_HO_SO, MIEN_TAI_KHOAN).
-- (2) CHẶN SỬA bảng pty_* mang nội dung hồ sơ (xoa_hs_sua_<bảng>, BEFORE UPDATE mọi cột, OLD lẫn NEW — không dời dòng sang hồ sơ đã xoá): pty_party (kể cả gộp VÀO hồ sơ đã
--     xoá: NEW.merged_into_id), pty_person, pty_organization, pty_contact_point, pty_party_role, pty_party_relationship (hai đầu), pty_person_document,
--     pty_organization_document, pty_attachment, pty_bank_account, pty_self_submission. Miễn ĐÚNG ba hình:
--       (a) lô THỰC HIỆN phiếu xoá dữ liệu cá nhân (HC 5.24): có dòng pty_erasure_request của tập hồ sơ (hồ sơ hoặc hồ sơ nó đã gộp vào) với status DA_THUC_HIEN,
--           decided_at = NEW.updated_at, decided_by = NEW.updated_by (khuôn DA_THANG_XOA của parties/repository.ts); dòng không đổi hồ sơ. Chỉ ở sáu bảng lô đó sửa.
--       (b) câu chèn pty_verification «cần xác minh lại» của cùng lô (an_danh_xac_minh_lai): so created_at / created_by như trên (ở trigger chặn chèn của pty_verification).
--       (c) dọn kho tệp SAU lô (pty_attachment): chỉ đổi purged_at (từ NULL), purge_reason, content_hash (về NULL), r2_deleted_at (từ NULL), updated_at, updated_by —
--           đúng các cột mà purge_attachment / purge_attachment_without_keep_reason / an_danh_tep / mark_attachment_r2_deleted đặt; mọi cột khác giữ nguyên; phải là
--           một bước dọn thật (purged_at hoặc r2_deleted_at đổi). Thêm cột vào pty_attachment thì PHẢI tạo lại trigger liệt kê cột đó (bài «cột lọt» bắt).
--     KHÔNG đặt trigger sửa (lý do đủ ở KHONG_CHAN_SUA_HO_SO của bài): pty_consent, pty_verification, pty_org_member_mode (chỉ-thêm sẵn — trigger *_no_update);
--     pty_org_invite (Cron dọn phiếu đăng ký chạy lm_het_han / lm_an_danh trên MỌI lời mời trong một câu — trigger sửa làm đổ cả lượt vì một tổ chức đã xoá);
--     pty_org_transfer_request (câu đóng chạy trong lô đổi quản lý của tổ chức còn sống); pty_erasure_request (HC 5.24).
-- (3) CHUYỂN DÒNG SỐNG SANG HỒ SƠ ĐÃ XOÁ (cột chỉ đặt bằng UPDATE — khảo sát vế SET dưới): xoa_hs_sua_orders (booker / acting / sales_invitee), xoa_hs_sua_dk_registration
--     (match / referrer / org_match / party_id), xoa_hs_sua_staff (party_id), và NEW.merged_into_id ở xoa_hs_sua_pty_party. So GIÁ TRỊ (cột đổi và giá trị mới ở Thùng rác):
--     câu giữ nguyên giá trị hoặc đặt NULL (trả phiếu đăng ký về xác minh) đi qua.
-- (4) TÀI KHOẢN: xoa_tk_khong_mo_lai (BEFORE UPDATE OF active, NEW.active = 1 — chặn cả PATCH mở lại lẫn SET_PIN_ACTIVATE của tài khoản duyệt từ phiếu chưa kích hoạt);
--     xoa_tk_sua (đổi phone hoặc party_id — SO GIÁ TRỊ: UPDATE_STAFF luôn nêu phone trong vế SET bằng COALESCE, `UPDATE OF` sẽ đổ chính lô xoá / lô ngưng).
--     Đóng phiên, gỡ Face ID, thu hồi máy tin, làm rỗng sổ phiên là UPDATE nên đi qua; cửa đăng nhập đóng nhờ staff.active = 0 (câu nền getActiveStaff giữ ba câu).
-- (5) N5 của Phần 1: abg_photo_khong_an_anh_don_da_xoa — ẩn ảnh bàn giao của đơn đã xoá (đổi hidden_at) ⇒ da_xoa; gỡ hẳn ảnh (không đổi hidden_at) đi qua.
--
-- VẬN CHUYỂN (vc_*: chủ xe, nhà xe của chuyến, tài xế, người đi kèm, giá thuê, ngày bận, đề nghị chuyển, bản chốt, chi phí chuyến, hạn từ chối): KHÔNG đặt trigger. Thân trigger
--   vc_* chỉ được đọc bảng vc_ và view trong VIEW_CHO_TRIGGER_VC (src/architecture.test.ts — không nới); không view nào trong đó phủ MỌI hồ sơ / tài khoản (v_pty_carrier,
--   v_pty_carrier_driver, v_pty_owner_company chỉ phủ nhà xe, tài xế nhà xe, công ty chủ — tài xế công ty, người đi kèm thì không; thêm cột vào các view đó là đổi hợp đồng
--   các trigger vc_* đang đọc) ⇒ cổng máy chủ của van-chuyen (ruling 1 của sổ điều phối: Task 6 Bước 1); bài quét ghi Task 4 canh trong lúc chờ.
-- MIỄN khác (lý do đủ trong bài): sổ tiền bil_* (ADR-0165 Đ3 — hồ sơ còn số dư thì không xoá được; phân định MỚI vẫn bị bil_attribution_ruling_check từ chối nhờ cột active),
--   bil_credit_reminder (Phần 1 chặn theo đơn), nhật ký, cột dấu vết ai làm, pty_erasure_request, dấu của chính người đăng nhập (đã đọc, vé chống ghi trùng, lượt hỏi trợ lý),
--   pty_org_invite.used_by_staff_id / pty_org_transfer_request.requested_by_staff_id (parties không có cạnh tới staff), dk_registration.staff_id (tài khoản vừa sinh cùng lô).
--
-- NGƯỜI ĐỌC CỘT active CỦA v_pty_party_label (đổi nghĩa một cột của hợp đồng giữa module — báo cáo Task 1 có danh sách đủ): bil_attribution_ruling_check (0135) ⇒ không phân
--   định mới lên hồ sơ đã xoá; orders doi_nguoi_dat_gop ⇒ gộp vào / từ hồ sơ đã xoá không đổi đơn nào (lô gộp vẫn đổ ở trigger (2)/(1), vì LINH_GAC đọc pty_party.active
--   thô); BOOKER_VALUE (orders sửa nháp / đổi bên đặt) ⇒ ra NULL — việc hoãn Task 6 Bước 1; danh sách hồ sơ (parties list), tài xế cho điều phối, người hưởng / nhà cung cấp
--   (pricing), nhãn bên trong sổ (billing), tên bên đặt (orders service) ⇒ hồ sơ đã xoá hiện như «ngưng dùng» / rời danh sách đang dùng.
--
-- KHẢO SÁT (Bước 3) — câu → chặn / miễn / không với tới (bài «khảo sát câu sửa hồ sơ / tài khoản» ghim số câu UPDATE theo tệp; câu mới ⇒ đỏ ⇒ rà lại):
--   Lô THỰC HIỆN phiếu xoá dữ liệu cá nhân (parties anDanhStatements: an_danh_rut_phieu_cho, an_danh_phieu_tu_khai, an_danh_giay_to, an_danh_lien_he, an_danh_nguoi,
--     an_danh_ten_ho_so, an_danh_tep; chèn an_danh_xac_minh_lai) → MIỄN (a) / (b) / (c). Cùng lô: decide_erasure_request, erasure_batch_abort_if_lost (pty_erasure_request —
--     ngoài nhóm), auth session_anonymize_of_staff (UPDATE aut_session — không chặn), anh-ban-giao photo_purge_by_erasure_ticket (không đổi hidden_at) → đi qua. Đã kiểm:
--     lô KHÔNG đổi staff.phone / staff.party_id, KHÔNG chèn stf_* / aut_* ⇒ trigger tài khoản không vướng (bài chạy lô trên hồ sơ gắn tài khoản ở Thùng rác).
--   Gửi phiếu (insert_erasure_request + withdraw_pending_self_submissions_on_erasure_request): route /api/parties/cua-toi/phieu-xoa — chỉ CHÍNH chủ tài khoản đang đăng nhập
--     gửi cho hồ sơ của mình; hồ sơ gắn tài khoản chỉ xoá cùng tài khoản (staff.active = 0) ⇒ không với tới. Rút / từ chối / đánh dấu bản ngoài: pty_erasure_request → đi qua.
--   Gộp hồ sơ (gop_dong_lien_he, gop_dong_vai, gop_dong_quan_he, gop_huy_giay_to, gop_lat; chèn gop_mo_*, gop_chep_giay_to, gop_noi_tep; orders doi_nguoi_dat_gop) → CHẶN
--     khi một trong hai hồ sơ ở Thùng rác (gộp VÀO hồ sơ đã xoá vấp NEW.merged_into_id; câu đổi đơn đọc view nên tự không đổi gì). Hệ quả có tên: gộp một hồ sơ sống còn
--     quan hệ với hồ sơ đã xoá cũng đổ (đóng / mở quan hệ chạm hồ sơ đã xoá) — khôi phục trước rồi gộp.
--   Sửa hồ sơ theo một hồ sơ do người bấm (update_party, rename_party, update_person, rename_person, update_org, end_contact, demote_primary, end_role, reopen_role,
--     end_relationship, update_person_document, void_person_document, bank_account_close, mark_attachment_stored, withdraw_self_submission, decide_self_submission,
--     accept_self_submission_birth_date, accept_self_submission_touch_party, withdraw_pending_self_submissions_of_party, registration_set_birth_date,
--     registration_org_fill_legal, tc_dong_quan_ly, tc_dong_thanh_vien, tc_dong_thanh_vien_gac, tc_dat_da_gui) → CHẶN (cổng máy chủ Task 5 trả 410 trước).
--   Dọn kho tệp: purge_attachment, purge_attachment_without_keep_reason, mark_attachment_r2_deleted → MIỄN (c). Không lượt Cron nào chạm pty_attachment (Cron của src/index.ts:
--     đồng bộ danh mục, dọn ảnh vé, nhắc hạn Trả sau, dọn phiếu đăng ký, soát tiền); lượt quét «tải dở dang» / «chạy lại» là route, một lô nhiều hồ sơ ⇒ miễn (c) đủ.
--   Lời mời tổ chức: lm_het_han, lm_an_danh (Cron dọn phiếu đăng ký, nhiều tổ chức một câu) và lm_bo_giu (Cron: một lô bỏ giữ chỗ cho nhiều phiếu hết hạn) → KHÔNG
--     trigger sửa (đi qua); lm_dung / lm_dung_phieu chèn quan hệ MEMBER_OF cùng lô ⇒ vấp chặn chèn quan hệ; lm_huy, lm_giu_cho (một lời mời, người bấm) ⇒ cổng máy chủ
--     Task 5. tc_dong_yeu_cau (pty_org_transfer_request) → đi qua.
--   staff (8 câu): set_pin_activate → CHẶN; update → CHẶN khi đổi SĐT / bật lại, ĐI QUA khi ngưng hoặc giữ nguyên; touch_credentials(_if_changed) (lô ngưng, gỡ Face ID) →
--     đi qua; record_login, mfa_grace_if_null (WHERE active = 1) → không với tới; set_pin (đặt lại PIN), mfa_enroll_set → không chặn ở CSDL, cổng máy chủ Task 5.
--   Đổi bên trỏ hồ sơ bằng UPDATE (khảo sát vế SET của mọi câu): orders changeBooker, sửa nháp (BOOKER_VALUE ra NULL — Task 6), order_sales_invitee_write → CHẶN khi giá trị
--     mới là hồ sơ đã xoá; dk_registration registration_verify_pass, registration_approve → CHẶN, registration_return_to_verification (đặt NULL) → đi qua; vc_trip,
--     vc_vehicle, vc_trip_driver, vc_transfer_request → cổng máy chủ Task 6.
--   Câu chèn NHIỀU hồ sơ trong một câu: chỉ an_danh_xac_minh_lai (tập hồ sơ của một phiếu — miễn b). Mọi INSERT … SELECT … FROM khác vào bảng trỏ hồ sơ / tài khoản đều theo
--     MỘT hồ sơ / một đơn (chép tệp phiếu đăng ký, xác minh khi duyệt, địa chỉ từ phiếu tự khai, hạng khi đăng ký, sự kiện nhả việc của một đơn).
--   Lô / vòng lặp ghi NHIỀU bản ghi (bài học A1 Phần 1 — một bản ghi đã xoá trong lô làm đổ việc của mọi người) — đã kiểm: chèn stf_permission /
--     stf_permission_adjustment chỉ theo MỘT tài khoản mỗi lô (staff setPermissionStatements, roleChangeStatements, tạo tài khoản); chưa có lô tính lại quyền cho nhiều
--     tài khoản (L2 của ADR-0240 — va chạm giao Task 3 Bước 0). fbk_ticket: câu chèn (feedback insert yêu cầu) đặt submitter_id = người đang đăng nhập, KHÔNG đặt
--     assignee_id (giao / nhận việc là UPDATE) ⇒ phiếu của người còn sống không vướng thành viên nhóm hỗ trợ đã xoá. fbk_team_member, ntf_push_sub: một tài khoản mỗi
--     câu. dsp_*, ord_service_terms: một đơn mỗi lô — riêng lô XÁC NHẬN chép bên cung ứng / bên bán của MỌI điều khoản còn hiệu lực (DK_NGAY) vào ord_service_terms, nên
--     dựa vào điều kiện Xoá của Task 2 (hồ sơ còn điều khoản cung ứng, mức hoa hồng, cấp riêng còn hiệu lực hoặc sắp áp thì không xoá được). Cron không chèn bảng nào
--     được canh: đồng bộ danh mục, dọn ảnh vé, nhắc hạn Trả sau (bil_credit_reminder — miễn), dọn phiếu đăng ký (chỉ UPDATE, không chạm cột hồ sơ của dk_registration),
--     soát tiền (chỉ đọc). Làm sạch bản dùng thử DROP bảng (không vướng trigger không-xoá dòng Thùng rác); bản mẫu dùng thử dựng lại trọn (đã thử xuất rồi nạp: 0 lỗi).

CREATE TABLE pty_party_trash (
  id             TEXT PRIMARY KEY,
  party_id       TEXT NOT NULL REFERENCES pty_party(id),
  nguon          TEXT NOT NULL CHECK (nguon IN ('HO_SO', 'TAI_KHOAN')),
  deleted_at     TEXT NOT NULL,
  deleted_by     TEXT NOT NULL,
  reason         TEXT CHECK (reason IS NULL OR length(trim(reason)) > 0),
  restored_at    TEXT,
  restored_by    TEXT,
  restore_reason TEXT CHECK (restore_reason IS NULL OR length(trim(restore_reason)) > 0),
  created_at     TEXT NOT NULL,
  created_by     TEXT,
  updated_at     TEXT NOT NULL,
  updated_by     TEXT,
  CHECK ((restored_at IS NULL) = (restored_by IS NULL) AND (restored_at IS NULL) = (restore_reason IS NULL))
);
-- Mỗi hồ sơ tối đa MỘT dòng mở: hai người cùng xoá ⇒ người sau vấp chỉ mục.
CREATE UNIQUE INDEX pty_party_trash_open_uq ON pty_party_trash(party_id) WHERE restored_at IS NULL;

CREATE TABLE stf_staff_trash (
  id             TEXT PRIMARY KEY,
  staff_id       TEXT NOT NULL REFERENCES staff(id),
  deleted_at     TEXT NOT NULL,
  deleted_by     TEXT NOT NULL,
  reason         TEXT CHECK (reason IS NULL OR length(trim(reason)) > 0),
  restored_at    TEXT,
  restored_by    TEXT,
  restore_reason TEXT CHECK (restore_reason IS NULL OR length(trim(restore_reason)) > 0),
  created_at     TEXT NOT NULL,
  created_by     TEXT,
  updated_at     TEXT NOT NULL,
  updated_by     TEXT,
  CHECK ((restored_at IS NULL) = (restored_by IS NULL) AND (restored_at IS NULL) = (restore_reason IS NULL))
);
CREATE UNIQUE INDEX stf_staff_trash_open_uq ON stf_staff_trash(staff_id) WHERE restored_at IS NULL;

-- View công bố (chỉ khoá + mốc xoá; không người xoá, không lý do). Hồ sơ: dòng mở + hồ sơ phụ gộp thẳng vào hồ sơ của dòng mở (một bước — 0056 cấm chuỗi).
CREATE VIEW v_pty_party_trash AS
  SELECT t.party_id AS party_id, t.deleted_at AS deleted_at FROM pty_party_trash t WHERE t.restored_at IS NULL
  UNION ALL
  SELECT s.id AS party_id, t.deleted_at AS deleted_at FROM pty_party_trash t JOIN pty_party s ON s.merged_into_id = t.party_id WHERE t.restored_at IS NULL;

CREATE VIEW v_stf_staff_trash AS
  SELECT staff_id, deleted_at FROM stf_staff_trash WHERE restored_at IS NULL;

-- Tạo lại v_pty_party_label: năm cột cũ giữ tên, thứ tự (bài ghim src/migrations-n1.test.ts); KHÔNG lọc dòng. active = 0 khi hồ sơ ở Thùng rác — tập hồ sơ đã xoá là
-- câu con KHÔNG tương quan (NOT IN), dựng một lần mỗi câu đọc (câu nền getActiveStaff chạy ở mọi yêu cầu có đăng nhập).
DROP VIEW v_pty_party_label;
CREATE VIEW v_pty_party_label AS
  SELECT p.id, p.display_name, p.party_kind,
         (p.active = 1 AND p.id NOT IN (SELECT x.party_id FROM v_pty_party_trash x)) AS active,
         CASE p.party_kind
           WHEN 'PERSON' THEN COALESCE(trim(pe.given_name || ' ' || COALESCE(pe.family_name || ' ', '') || COALESCE(pe.middle_name, '')), p.display_name)
           ELSE p.display_name
         END AS sort_key
  FROM pty_party p LEFT JOIN pty_person pe ON pe.party_id = p.id;

-- Dòng Thùng rác: không xoá; chỉ một lần khôi phục (đặt ba cột khôi phục từ NULL, kèm giờ sửa / người sửa); mọi cột khác không đổi.
CREATE TRIGGER xoa_hs_trash_no_delete BEFORE DELETE ON pty_party_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER xoa_hs_trash_restore_once BEFORE UPDATE ON pty_party_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.party_id IS NOT OLD.party_id OR NEW.nguon IS NOT OLD.nguon OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

CREATE TRIGGER xoa_tk_trash_no_delete BEFORE DELETE ON stf_staff_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER xoa_tk_trash_restore_once BEFORE UPDATE ON stf_staff_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.staff_id IS NOT OLD.staff_id OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

-- (1) Chặn chèn — hồ sơ. orders, ord_* (cạnh orders → parties).
CREATE TRIGGER xoa_hs_orders BEFORE INSERT ON orders
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (NEW.booker_party_id, NEW.acting_party_id, NEW.sales_invitee_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_ord_service_terms BEFORE INSERT ON ord_service_terms
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (NEW.supplier_party_id, NEW.seller_party_id, NEW.beneficiary_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_ord_member_submit BEFORE INSERT ON ord_member_submit
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.org_party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) dispatch (cạnh dispatch → parties).
CREATE TRIGGER xoa_hs_dsp_assignment BEFORE INSERT ON dsp_assignment
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_dsp_release_event BEFORE INSERT ON dsp_release_event
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_dsp_sales_invite BEFORE INSERT ON dsp_sales_invite
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.invitee_party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_dsp_sales_owner BEFORE INSERT ON dsp_sales_owner
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) pricing (cạnh pricing → parties) và billing — chỉ hạn mức Trả sau; sổ tiền được miễn (ADR-0165 Đ3).
CREATE TRIGGER xoa_hs_prc_commission_rule BEFORE INSERT ON prc_commission_rule
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.target_party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_prc_party_tier BEFORE INSERT ON prc_party_tier
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_prc_supply_term BEFORE INSERT ON prc_supply_term
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (NEW.supplier_party_id, NEW.seller_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_prc_transfer_fee_program_scope BEFORE INSERT ON prc_transfer_fee_program_scope
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_bil_credit_limit BEFORE INSERT ON bil_credit_limit
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) staff (cạnh staff → parties) và dang-ky (cạnh dang-ky → parties).
CREATE TRIGGER xoa_hs_staff BEFORE INSERT ON staff
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_dk_registration BEFORE INSERT ON dk_registration
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (NEW.match_party_id, NEW.referrer_party_id, NEW.org_match_party_id, NEW.party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) bảng pty_* con (cùng module). pty_verification mang miễn (b): dòng «cần xác minh lại» của lô thực hiện phiếu xoá dữ liệu cá nhân của tập hồ sơ.
CREATE TRIGGER xoa_hs_pty_person BEFORE INSERT ON pty_person
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_organization BEFORE INSERT ON pty_organization
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_contact_point BEFORE INSERT ON pty_contact_point
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_party_role BEFORE INSERT ON pty_party_role
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_party_relationship BEFORE INSERT ON pty_party_relationship
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (NEW.from_party_id, NEW.to_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_person_document BEFORE INSERT ON pty_person_document
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_organization_document BEFORE INSERT ON pty_organization_document
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_attachment BEFORE INSERT ON pty_attachment
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_bank_account BEFORE INSERT ON pty_bank_account
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_consent BEFORE INSERT ON pty_consent
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_verification BEFORE INSERT ON pty_verification
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
  AND NOT (NEW.outcome = 'CAN_XAC_MINH_LAI' AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.created_at AND r.decided_by = NEW.created_by
      AND (r.party_id = NEW.party_id OR r.party_id = (SELECT p.merged_into_id FROM pty_party p WHERE p.id = NEW.party_id))))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_self_submission BEFORE INSERT ON pty_self_submission
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_org_invite BEFORE INSERT ON pty_org_invite
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.org_party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_org_member_mode BEFORE INSERT ON pty_org_member_mode
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.org_party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_pty_org_transfer_request BEFORE INSERT ON pty_org_transfer_request
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (NEW.org_party_id, NEW.proposed_person_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Chặn sửa bảng pty_* mang nội dung hồ sơ. Miễn (a) chỉ ở sáu bảng lô thực hiện phiếu xoá sửa: pty_party, pty_person, pty_contact_point, pty_person_document,
-- pty_self_submission, pty_attachment. pty_party: xét chính hồ sơ (OLD.id) và câu gộp VÀO hồ sơ đã xoá (NEW.merged_into_id đổi).
CREATE TRIGGER xoa_hs_sua_pty_party BEFORE UPDATE ON pty_party
WHEN (EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = OLD.id)
      OR (NEW.merged_into_id IS NOT OLD.merged_into_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.merged_into_id)))
  AND NOT (NEW.merged_into_id IS OLD.merged_into_id AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.updated_at AND r.decided_by = NEW.updated_by AND (r.party_id = OLD.id OR r.party_id = OLD.merged_into_id)))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_person BEFORE UPDATE ON pty_person
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
  AND NOT (NEW.party_id IS OLD.party_id AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.updated_at AND r.decided_by = NEW.updated_by
      AND (r.party_id = OLD.party_id OR r.party_id = (SELECT p.merged_into_id FROM pty_party p WHERE p.id = OLD.party_id))))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_organization BEFORE UPDATE ON pty_organization
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_contact_point BEFORE UPDATE ON pty_contact_point
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
  AND NOT (NEW.party_id IS OLD.party_id AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.updated_at AND r.decided_by = NEW.updated_by
      AND (r.party_id = OLD.party_id OR r.party_id = (SELECT p.merged_into_id FROM pty_party p WHERE p.id = OLD.party_id))))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_party_role BEFORE UPDATE ON pty_party_role
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_party_relationship BEFORE UPDATE ON pty_party_relationship
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.from_party_id, OLD.to_party_id, NEW.from_party_id, NEW.to_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_person_document BEFORE UPDATE ON pty_person_document
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
  AND NOT (NEW.party_id IS OLD.party_id AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.updated_at AND r.decided_by = NEW.updated_by
      AND (r.party_id = OLD.party_id OR r.party_id = (SELECT p.merged_into_id FROM pty_party p WHERE p.id = OLD.party_id))))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_organization_document BEFORE UPDATE ON pty_organization_document
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_bank_account BEFORE UPDATE ON pty_bank_account
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_pty_self_submission BEFORE UPDATE ON pty_self_submission
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
  AND NOT (NEW.party_id IS OLD.party_id AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.updated_at AND r.decided_by = NEW.updated_by
      AND (r.party_id = OLD.party_id OR r.party_id = (SELECT p.merged_into_id FROM pty_party p WHERE p.id = OLD.party_id))))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- pty_attachment: miễn (a) và (c). (c) liệt kê từng cột giữ nguyên — thêm cột vào pty_attachment thì PHẢI tạo lại trigger này.
CREATE TRIGGER xoa_hs_sua_pty_attachment BEFORE UPDATE ON pty_attachment
WHEN EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id IN (OLD.party_id, NEW.party_id))
  AND NOT (NEW.party_id IS OLD.party_id AND EXISTS (SELECT 1 FROM pty_erasure_request r
    WHERE r.status = 'DA_THUC_HIEN' AND r.decided_at = NEW.updated_at AND r.decided_by = NEW.updated_by
      AND (r.party_id = OLD.party_id OR r.party_id = (SELECT p.merged_into_id FROM pty_party p WHERE p.id = OLD.party_id))))
  AND NOT (NEW.id IS OLD.id AND NEW.party_id IS OLD.party_id AND NEW.storage_key IS OLD.storage_key AND NEW.content_kind IS OLD.content_kind
    AND NEW.byte_size IS OLD.byte_size AND NEW.stored_at IS OLD.stored_at AND NEW.created_at IS OLD.created_at AND NEW.created_by IS OLD.created_by
    AND (NEW.content_hash IS OLD.content_hash OR NEW.content_hash IS NULL)
    AND (NEW.purged_at IS OLD.purged_at OR OLD.purged_at IS NULL)
    AND (NEW.purge_reason IS OLD.purge_reason OR OLD.purged_at IS NULL)
    AND (NEW.r2_deleted_at IS OLD.r2_deleted_at OR OLD.r2_deleted_at IS NULL)
    AND (NEW.purged_at IS NOT OLD.purged_at OR NEW.r2_deleted_at IS NOT OLD.r2_deleted_at))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (3) Chuyển dòng sống sang hồ sơ đã xoá — cột chỉ đặt bằng UPDATE. So GIÁ TRỊ: cột đổi VÀ giá trị mới ở Thùng rác.
CREATE TRIGGER xoa_hs_sua_orders BEFORE UPDATE OF booker_party_id, acting_party_id, sales_invitee_party_id ON orders
WHEN (NEW.booker_party_id IS NOT OLD.booker_party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.booker_party_id))
  OR (NEW.acting_party_id IS NOT OLD.acting_party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.acting_party_id))
  OR (NEW.sales_invitee_party_id IS NOT OLD.sales_invitee_party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.sales_invitee_party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_dk_registration BEFORE UPDATE OF match_party_id, referrer_party_id, org_match_party_id, party_id ON dk_registration
WHEN (NEW.match_party_id IS NOT OLD.match_party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.match_party_id))
  OR (NEW.referrer_party_id IS NOT OLD.referrer_party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.referrer_party_id))
  OR (NEW.org_match_party_id IS NOT OLD.org_match_party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.org_match_party_id))
  OR (NEW.party_id IS NOT OLD.party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_hs_sua_staff BEFORE UPDATE OF party_id ON staff
WHEN NEW.party_id IS NOT OLD.party_id AND EXISTS (SELECT 1 FROM v_pty_party_trash t WHERE t.party_id = NEW.party_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (4) Tài khoản ở Thùng rác: không mở lại (PATCH, SET_PIN_ACTIVATE), không đổi SĐT đăng nhập / hồ sơ (so giá trị). Ngưng (active 1 → 0) và câu giữ nguyên đi qua.
CREATE TRIGGER xoa_tk_khong_mo_lai BEFORE UPDATE OF active ON staff
WHEN NEW.active = 1 AND EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = OLD.id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_sua BEFORE UPDATE ON staff
WHEN (NEW.phone IS NOT OLD.phone OR NEW.party_id IS NOT OLD.party_id) AND EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = OLD.id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Chặn chèn — tài khoản. staff (cùng module), auth (cạnh auth → staff), orders, feedback, thongbao (cạnh → staff).
CREATE TRIGGER xoa_tk_stf_permission BEFORE INSERT ON stf_permission
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_stf_permission_adjustment BEFORE INSERT ON stf_permission_adjustment
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_stf_thanh_duoi BEFORE INSERT ON stf_thanh_duoi
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_aut_session BEFORE INSERT ON aut_session
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_aut_passkey BEFORE INSERT ON aut_passkey
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_aut_trusted_device BEFORE INSERT ON aut_trusted_device
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_aut_mfa_factor BEFORE INSERT ON aut_mfa_factor
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_aut_mfa_email_code BEFORE INSERT ON aut_mfa_email_code
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_aut_mfa_recovery_code BEFORE INSERT ON aut_mfa_recovery_code
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_orders BEFORE INSERT ON orders
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_ord_member_submit BEFORE INSERT ON ord_member_submit
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.member_staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_fbk_team_member BEFORE INSERT ON fbk_team_member
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_fbk_ticket BEFORE INSERT ON fbk_ticket
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id IN (NEW.assignee_id, NEW.submitter_id))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_tk_ntf_push_sub BEFORE INSERT ON ntf_push_sub
WHEN EXISTS (SELECT 1 FROM v_stf_staff_trash t WHERE t.staff_id = NEW.staff_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (5) N5 của Phần 1 (cạnh anh-ban-giao → orders): ẩn ảnh bàn giao của đơn đã xoá. Chỉ theo cột hidden_at — gỡ hẳn ảnh (hạn giữ, theo phiếu, chụp nhầm) đi qua.
CREATE TRIGGER abg_photo_khong_an_anh_don_da_xoa BEFORE UPDATE OF hidden_at ON abg_photo
WHEN NEW.hidden_at IS NOT OLD.hidden_at AND EXISTS (SELECT 1 FROM v_ord_order_trash t WHERE t.order_id = OLD.order_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;
