-- Migration 0199 — Thùng rác của bốn loại CẤU HÌNH ở cơ sở dữ liệu (ADR-0238 Phần 3; phần giữ nguyên của ADR-0164 Đ2–Đ5, ADR-0165 Đ3): dịch vụ (catalog_item), loại đối tác
-- (pty_role_type), cấp đại lý (prc_rate_tier), mức hoa hồng (prc_commission_rule). Kế hoạch docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-3-cau-hinh.md, Task 1.
-- Xây trên lỗ đang hở HC-5.19 — chủ cho phép (docs/quyen-hoan.json, khoá xay_tren_cho_phep_adr_0238).
-- CHỈ THÊM: bốn bảng ở module chủ của bản ghi gốc — ctl_service_trash (catalog), pty_role_type_trash (parties — bảng pty_role_type thuộc parties, parties không có cạnh tới
-- pricing), prc_rate_tier_trash, prc_commission_rule_trash (pricing); chỉ mục duy nhất một phần; bốn view v_*_trash; trigger. Không DROP, không ALTER, không thêm cột vào
-- bảng nào, không sửa dòng nào; KHÔNG tạo lại v_pty_role_type (bốn cột bị ghim — src/migrations-loai-doi-tac.test.ts). Không nới hàng rào nào (ALLOWED_EDGES,
-- VIEW_CHO_TRIGGER_VC, LEGACY_TABLES): thân trigger chỉ đọc view Thùng rác của module mình hoặc của module đã có cạnh.
-- «Đã xoá» ⇔ có MỘT dòng MỞ (restored_at NULL) ở bảng Thùng rác của loại đó. Bản ghi gốc giữ nguyên từng byte (tiêu chí 7; riêng catalog_item: đồng bộ Sheet vẫn sửa — P3-1).
-- Cột khoá của bảng Thùng rác đặt theo tên cột trỏ phổ biến nhất của loại đó: catalog_code, role_type_code, tier_code, rule_id.
-- Lời báo «da_xoa: » (máy chủ dịch ra 410, ruling 1). Tám trigger của CHÍNH bốn bảng Thùng rác báo «thung_rac: …» (lỗi lập trình, không giả «đã xoá» — khuôn 0196, 0198); trigger
-- «đã tắt mới vào được» (3) báo «chua_tat: …».
-- Tên trigger: xoa_dv_ (dịch vụ), xoa_ld_ (loại), xoa_cap_ (cấp), xoa_muc_ (mức); chặn chèn xoa_<loại>_<bảng>, chặn sửa xoa_<loại>_sua_<bảng>, chặn xoá dòng xoa_dv_bo_<bảng>.
--
-- (1) KHOÁ TRẠNG THÁI ĐÃ TẮT của bản ghi gốc (kế hoạch «Đã tắt là điều kiện bắt buộc, và bị khoá khi ở Thùng rác»; ADR-0164 Đ4 «mọi lệnh sửa»):
--     catalog_override — chèn (kể cả upsert của saveOverride: BEFORE INSERT chạy trước nhánh ON CONFLICT), sửa, XOÁ (saveOverride xoá dòng khi không còn gì giữ = bỏ ngừng
--       bán) đều chặn khi dịch vụ ở Thùng rác ⇒ khôi phục xong dịch vụ vẫn ngừng bán (hidden = 1). Đồng bộ Sheet KHÔNG chạm bảng này (applySync).
--     pty_role_type, prc_beneficiary_role, prc_rate_tier — SO GIÁ TRỊ (khuôn xoa_tk_sua của 0198): chặn bật lại (NEW.active <> 0), đổi tên / khoá tên / ghi chú, đổi mã. Tắt
--       một bản ghi đã tắt khớp 0 dòng (câu có `active <> ?2`) nên không vướng; câu sửa chạm cột khác đi qua (không lệnh nào hôm nay — bài khảo sát ghim).
--     prc_commission_rule — chặn MỌI câu sửa (đóng, rút ngắn, huỷ) khi mức ở Thùng rác (kế hoạch: «prc_commission_rule không UPDATE»).
--     catalog_item — KHÔNG trigger nào: đồng bộ Sheet 15 phút một lần vẫn upsert / đánh dấu in_sheet = 0 dịch vụ đã xoá (Đ7; P3-1: khôi phục mang giá đang có trên Sheet).
-- (2) CHẶN CHÈN dòng cấu hình con trỏ bản ghi đã xoá (BEFORE INSERT, đọc view Thùng rác; cột đa hình xét cột phân loại):
--     dịch vụ — catalog: ctl_service_group, ctl_service_transfer_rule, ctl_attribute_assignment, ctl_sales_pause, ctl_seasonal_price, ctl_service_ticket_flag (scope SERVICE),
--       ctl_service_ticket_source, ctl_service_detail, ctl_service_support_phone; pricing (cạnh pricing → catalog): prc_commission_rule, prc_supply_term, prc_sales_block,
--       prc_transfer_fee_program_scope, prc_transfer_fee_condition (khoá SERVICE); orders (cạnh orders → catalog): ord_service_confirm_flag (scope SERVICE),
--       ord_checkin_service_rule (target_kind SERVICE); ve-dien-tu (cạnh → catalog): vdt_batch (chèn và đổi mã tour SANG dịch vụ đã xoá).
--     loại đối tác — parties: pty_party_role (chèn; sửa: mở lại / kéo dài / chuyển dòng sang loại đã xoá — rút ngắn đi qua); pricing (cạnh → parties): prc_beneficiary_role;
--       dispatch (cạnh → parties): dsp_assignment.role_type_code; dang-ky (cạnh → parties): dk_registration (chèn; đặt role_code / org_role_code bằng câu sửa),
--       dk_role_slot, dk_policy.open_role_codes (chuỗi mã cách dấu phẩy — so bằng instr trên ',' || chuỗi || ',', KHÔNG dùng LIKE: `_` của mã LD_… là ký tự đại diện).
--     cấp — prc_transfer_fee_condition (khoá TIER). mức — prc_commission_rule.replaces_id (dòng thay thế), prc_commission_rule_pax.rule_id.
--     PHỦ SẴN bởi trigger «đang bật» có từ trước (bản kiểm kê mục 2 «rút gọn được» — chèn đòi cấp / loại được hưởng active = 1, mà khoá (1) giữ cấp / loại ở Thùng rác ở
--       trạng thái tắt): prc_role_tier (role_ok, tier_ok), prc_party_tier_tier_ok, prc_commission_rule_target_role / _target_tier, prc_signup_tier_policy_role_ok / _tier_ok,
--       prc_transfer_fee_tier_discount_tier_ok, prc_sales_block_role_ok. Chuỗi này dựa vào ĐIỀU KIỆN XOÁ «đã tắt» (Task 3 kiểm, bất biến Task 5 soát) và trigger (3) bên dưới
--       khi Task 3 thêm phần loại / cấp / mức. Lỗi trả về là mã cũ (prc_tier_inactive…), 410 do cổng máy chủ.
-- (3) «ĐÃ TẮT MỚI VÀO ĐƯỢC THÙNG RÁC» (ruling 11 của sổ điều phối, thay quyết định 8 của Task 1; kế hoạch «Đã tắt là điều kiện bắt buộc»; HC 5.1 — luật ở cả CSDL lẫn máy chủ):
--     trigger chèn DÒNG MỞ của bảng Thùng rác, mỗi bảng một. Dịch vụ (Task 2): phải có dòng catalog_override với hidden = 1 — cùng định nghĩa «đã ngừng bán» của route Xoá
--     (dịch vụ chỉ rời Sheet mà hidden = 0 cũng bị chặn: khôi phục xong, dòng quay lại Sheet là bán ngay). Task 3: loại ⇒ pty_role_type.active = 0 VÀ is_partner_label = 1 (năm vai
--     có sẵn và vai cũ không tắt được nên không xoá được — kế hoạch; OWNER_COMPANY gieo active = 0 nên «chỉ active = 0» là không đủ); nửa prc_beneficiary_role.active = 0 chỉ ở câu gác
--     máy chủ (parties không có cạnh tới pricing — ruling 11). Cấp ⇒ prc_rate_tier.active = 0. Mức ⇒ đã huỷ (voided_at) HOẶC ngày kết thúc < hôm nay giờ Việt Nam
--     (date('now', '+7 hours') — tiền lệ 0030): đúng vị từ hết hạn của pricing (`hieuLuc`: ngày kết thúc tính cả ngày đó; `conApHoacSap`: «Đã ngừng» / «Đã huỷ»). Lời báo «chua_tat: »
--     (KHÁC «da_xoa: »): route Xoá dịch sang 409 rõ nghĩa; chỉ vấp khi đua (route kiểm trước, cùng định nghĩa).
--     Bài src/migrations-thung-rac-cau-hinh.test.ts quét lược đồ: cột trỏ bốn loại mới mà không có trigger / không phủ / không miễn ⇒ đỏ.
--
-- MIỄN (lý do đủ ở MIEN của bài):
--   ctl_service_transfer_price.catalog_code — câu chèn giá gốc phí đưa đón của đồng bộ Sheet đi CÙNG lô với dấu «đồng bộ thành công» (applySync, cauThem): chặn ở đây là đổ cả
--     lô đồng bộ của mọi dịch vụ (Đ7 coi đồng bộ là việc vẫn chạy). Bài «đồng bộ … chạy trọn» chạy chính hàm syncCatalog qua ba lượt.
--   order_service.catalog_code, order_item.catalog_code, order_item.fee_tier_code — bản chụp của đơn: sửa nháp xoá–chèn lại giữ dịch vụ / cấp cũ (Q11, ADR-0047), đúng hành vi
--     của dịch vụ đã ngừng bán; đơn mới không chọn được nhờ lọc danh mục + cổng máy chủ (Task 2).
--   ord_service_terms.commission_rule_id — bản chụp lúc xác nhận / chụp bù (ruling 4: số tiền của đơn cũ không đổi, ADR-0165 Đ3).
--   bil_service_credit_rule.target_code, bil_credit_tier_default.tier_code — billing không có cạnh tới catalog / pricing: cổng máy chủ Task 2, 3; bất biến Task 5.
--
-- KHẢO SÁT CÂU GHI (Bước 3) — câu → chặn / miễn / không với tới (bài «khảo sát câu ghi cấu hình» ghim số câu INSERT / UPDATE / DELETE theo tệp trên mọi bảng gốc và bảng có
-- trigger Phần 3; câu mới ⇒ đỏ ⇒ rà lại):
--   Đồng bộ Sheet (catalog/service.ts syncCatalog → repository.ts applySync): upsert catalog_item, UPDATE catalog_item SET in_sheet = 0 — lô 40 câu nhiều dịch vụ → MIỄN (không
--     trigger trên catalog_item); câu chèn ctl_service_transfer_price (phi-don-goc-repo.ts) cùng lô dấu thành công → MIỄN. Không câu nào của đồng bộ chạm catalog_override hay
--     bảng ctl_* khác. Cron (src/index.ts scheduled) không ghi bảng cấu hình nào khác: dọn ảnh vé, nhắc hạn Trả sau, dọn phiếu đăng ký (chỉ UPDATE dk_registration, không
--     chạm role_code / org_role_code), soát tiền (chỉ đọc), làm mới bản dùng thử (dựng lại cả CSDL).
--   Ghi đè dịch vụ (catalog/repository.ts saveOverride: upsert hoặc DELETE catalog_override — PATCH /:code, ngừng bán) → CHẶN.
--   Câu ghi dòng con theo MỘT dịch vụ do người bấm: nhóm (nhom-repo.ts ganNhomStatements — một lô nhiều MÃ DO NGƯỜI CHỌN; mã đã xoá ⇒ cả lô đổ, route hôm nay bắt mọi lỗi lô
--     thành 409 «conflict» ⇒ cổng máy chủ Task 2 phải trả 410 trước), quy tắc đưa đón, đặc điểm (dac-diem-repo.ts, một dịch vụ hoặc một nhóm mỗi câu), ngừng bán theo ngày,
--     giá mùa vụ, có vé, nguồn vé, chi tiết, số hỗ trợ, mức / điều khoản / luật bán / chương trình phí / điều kiện phí (pricing), cần xác nhận, Trả lúc check-in (orders),
--     tạo lô vé / đổi mã tour (ve-dien-tu) → CHẶN. Câu ĐÓNG dòng con (only_close / close_only có sẵn khoá cột mã nên không dời được dòng sang dịch vụ khác) → đi qua.
--     Thu hồi lô vé / kích hoạt lô (status) của lô cũ của dịch vụ đã xoá → đi qua (vé thuộc sổ vé — ADR-0164 Đ2; điều kiện Xoá: không còn lô có vé chưa dùng).
--   Loại đối tác: thêm / tắt / bật / sửa tên (parties partner_label_*, chạy trong lô của pricing cùng beneficiary_role_*) → bật / sửa CHẶN, tắt-đã-tắt 0 dòng. Vai của hồ sơ:
--     insert_role, reopen_role → CHẶN; end_role, gop_dong_vai (rút ngắn) → đi qua; gop_mo_vai (gộp hồ sơ chép vai CÒN MỞ HOẶC CÒN HẠN sang hồ sơ chính) → CHẶN nếu chép vai
--     của loại đã xoá: điều kiện Xoá loại (Task 3) phải đếm mọi dòng vai chưa kết thúc (valid_to_date IS NULL OR valid_to_date > hôm nay; v_pty_open_role của
--     soHoSoTheoVai chỉ đếm valid_to_date IS NULL) — việc hoãn ghi ở sổ điều phối. registration_open_role (duyệt phiếu mở vai) → CHẶN (phiếu mang loại đã xoá không duyệt được; điều kiện Xoá:
--     không còn phiếu đang mở). dsp_assignment: ba câu chèn của dispatch không đặt role_type_code (luôn NULL) → không với tới, trigger là lưới. dk_registration: câu đặt
--     loại (UPDATE role_code / org_role_code khi chưa nộp) → CHẶN; 15 câu sửa khác không chạm hai cột → đi qua. dk_policy (policy_switch_insert): route đã lọc mã theo
--     danh sách loại đang bật (kiemThanChinhSach) → không với tới, trigger là lưới cho Trọng tâm 4. dk_role_slot: chỉ migration gieo → không với tới.
--   Cấp: thêm / tắt / bật / sửa tên (rate_tier_*) → bật / sửa CHẶN. Gắn cấp, giảm phí, cấp khi đăng ký, mức theo cấp → phủ bởi trigger «đang bật».
--   Mức: rule_close, rule_void → CHẶN; rule_insert / rule_change_insert / rule_edit_insert → CHẶN khi trỏ dịch vụ đã xoá hoặc thay thế mức đã xoá (replaces_id); lô «Sửa»
--     (huỷ / đóng dòng cũ + chèn dòng thay) trên mức đã xoá đổ ở câu đầu. rule_pax_insert → CHẶN khi trỏ mức đã xoá. Chụp bù / xác nhận chép mức vào ord_service_terms → MIỄN.
--   Câu chèn NHIỀU bản ghi cấu hình trong một câu: không có (mọi INSERT … SELECT vào bảng có trigger Phần 3 theo MỘT bản ghi: dòng đưa đón, đặc điểm, vai của phiếu, gộp vai,
--     người phụ trách). Lô nhiều bản ghi tự động (bài học A1 Phần 1): chỉ đồng bộ Sheet — đã miễn.

CREATE TABLE ctl_service_trash (
  id             TEXT PRIMARY KEY,
  catalog_code   TEXT NOT NULL REFERENCES catalog_item(code),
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
-- Mỗi bản ghi tối đa MỘT dòng mở: hai người cùng xoá ⇒ người sau vấp chỉ mục.
CREATE UNIQUE INDEX ctl_service_trash_open_uq ON ctl_service_trash(catalog_code) WHERE restored_at IS NULL;

CREATE TABLE pty_role_type_trash (
  id             TEXT PRIMARY KEY,
  role_type_code TEXT NOT NULL REFERENCES pty_role_type(code),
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
CREATE UNIQUE INDEX pty_role_type_trash_open_uq ON pty_role_type_trash(role_type_code) WHERE restored_at IS NULL;

CREATE TABLE prc_rate_tier_trash (
  id             TEXT PRIMARY KEY,
  tier_code      TEXT NOT NULL REFERENCES prc_rate_tier(code),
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
CREATE UNIQUE INDEX prc_rate_tier_trash_open_uq ON prc_rate_tier_trash(tier_code) WHERE restored_at IS NULL;

CREATE TABLE prc_commission_rule_trash (
  id             TEXT PRIMARY KEY,
  rule_id        TEXT NOT NULL REFERENCES prc_commission_rule(id),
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
CREATE UNIQUE INDEX prc_commission_rule_trash_open_uq ON prc_commission_rule_trash(rule_id) WHERE restored_at IS NULL;

-- View công bố: bản ghi đang ở Thùng rác (chỉ khoá + mốc xoá; không người xoá, không lý do).
CREATE VIEW v_ctl_service_trash AS
  SELECT catalog_code, deleted_at FROM ctl_service_trash WHERE restored_at IS NULL;
CREATE VIEW v_pty_role_type_trash AS
  SELECT role_type_code, deleted_at FROM pty_role_type_trash WHERE restored_at IS NULL;
CREATE VIEW v_prc_rate_tier_trash AS
  SELECT tier_code, deleted_at FROM prc_rate_tier_trash WHERE restored_at IS NULL;
CREATE VIEW v_prc_commission_rule_trash AS
  SELECT rule_id, deleted_at FROM prc_commission_rule_trash WHERE restored_at IS NULL;

-- Dòng Thùng rác: không xoá; chỉ một lần khôi phục (đặt ba cột khôi phục từ NULL, kèm giờ sửa / người sửa); mọi cột khác không đổi.
CREATE TRIGGER xoa_dv_trash_no_delete BEFORE DELETE ON ctl_service_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER xoa_dv_trash_restore_once BEFORE UPDATE ON ctl_service_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.catalog_code IS NOT OLD.catalog_code OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

-- (3) Dịch vụ chỉ vào Thùng rác khi đã Ngừng bán (ruling 11): dòng ghi đè hidden = 1. Không dòng ghi đè, ghi đè giá mà hidden = 0, hay chỉ rời Sheet ⇒ chặn.
CREATE TRIGGER xoa_dv_trash_chua_tat BEFORE INSERT ON ctl_service_trash
WHEN NEW.restored_at IS NULL AND NOT EXISTS (SELECT 1 FROM catalog_override o WHERE o.code = NEW.catalog_code AND o.hidden = 1)
BEGIN SELECT RAISE(ABORT, 'chua_tat: dịch vụ chưa ngừng bán — phải Ngừng bán trước khi xoá'); END;

CREATE TRIGGER xoa_ld_trash_no_delete BEFORE DELETE ON pty_role_type_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER xoa_ld_trash_restore_once BEFORE UPDATE ON pty_role_type_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.role_type_code IS NOT OLD.role_type_code OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

-- (3) Loại đối tác chỉ vào Thùng rác khi đã Tắt và là loại do người dùng thêm (ruling 11; nửa «được hưởng» ở câu gác máy chủ).
CREATE TRIGGER xoa_ld_trash_chua_tat BEFORE INSERT ON pty_role_type_trash
WHEN NEW.restored_at IS NULL AND NOT EXISTS (SELECT 1 FROM pty_role_type t WHERE t.code = NEW.role_type_code AND t.active = 0 AND t.is_partner_label = 1)
BEGIN SELECT RAISE(ABORT, 'chua_tat: loại đối tác chưa tắt hoặc là vai có sẵn — phải Tắt trước khi xoá'); END;

CREATE TRIGGER xoa_cap_trash_no_delete BEFORE DELETE ON prc_rate_tier_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER xoa_cap_trash_restore_once BEFORE UPDATE ON prc_rate_tier_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.tier_code IS NOT OLD.tier_code OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

-- (3) Cấp chỉ vào Thùng rác khi đã Khoá (ruling 11).
CREATE TRIGGER xoa_cap_trash_chua_tat BEFORE INSERT ON prc_rate_tier_trash
WHEN NEW.restored_at IS NULL AND NOT EXISTS (SELECT 1 FROM prc_rate_tier t WHERE t.code = NEW.tier_code AND t.active = 0)
BEGIN SELECT RAISE(ABORT, 'chua_tat: cấp đại lý chưa khoá — phải Khoá trước khi xoá'); END;

CREATE TRIGGER xoa_muc_trash_no_delete BEFORE DELETE ON prc_commission_rule_trash
BEGIN SELECT RAISE(ABORT, 'thung_rac: không xoá được dòng Thùng rác, lịch sử xoá và khôi phục được giữ mãi'); END;

CREATE TRIGGER xoa_muc_trash_restore_once BEFORE UPDATE ON prc_commission_rule_trash
WHEN OLD.restored_at IS NOT NULL
  OR NEW.restored_at IS NULL OR NEW.restored_by IS NULL OR NEW.restore_reason IS NULL
  OR NEW.id IS NOT OLD.id OR NEW.rule_id IS NOT OLD.rule_id OR NEW.deleted_at IS NOT OLD.deleted_at OR NEW.deleted_by IS NOT OLD.deleted_by
  OR NEW.reason IS NOT OLD.reason OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'thung_rac: dòng Thùng rác chỉ khôi phục được một lần, các cột khác không đổi'); END;

-- (3) Mức chỉ vào Thùng rác khi đã huỷ hoặc đã ngừng — ngày kết thúc trước hôm nay giờ Việt Nam (ruling 11; mức kết thúc HÔM NAY vẫn áp hôm nay).
CREATE TRIGGER xoa_muc_trash_chua_tat BEFORE INSERT ON prc_commission_rule_trash
WHEN NEW.restored_at IS NULL AND NOT EXISTS (SELECT 1 FROM prc_commission_rule r WHERE r.id = NEW.rule_id
  AND (r.voided_at IS NOT NULL OR (r.valid_to_date IS NOT NULL AND r.valid_to_date < date('now', '+7 hours'))))
BEGIN SELECT RAISE(ABORT, 'chua_tat: mức còn hiệu lực hoặc sắp áp — phải Ngừng (ngày kết thúc đã qua) trước khi xoá'); END;

-- (1) Khoá ghi đè của dịch vụ đã xoá (catalog). Chèn / upsert, sửa, xoá dòng.
CREATE TRIGGER xoa_dv_catalog_override BEFORE INSERT ON catalog_override
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_sua_catalog_override BEFORE UPDATE ON catalog_override
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code IN (OLD.code, NEW.code))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_bo_catalog_override BEFORE DELETE ON catalog_override
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = OLD.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Khoá loại đối tác đã xoá (parties) và dòng «được hưởng» của nó (pricing, cạnh → parties). So giá trị: bật lại, đổi tên / ghi chú, đổi mã.
CREATE TRIGGER xoa_ld_sua_pty_role_type BEFORE UPDATE ON pty_role_type
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code IN (OLD.code, NEW.code))
  AND (NEW.code IS NOT OLD.code OR NEW.active <> 0 OR NEW.name IS NOT OLD.name OR NEW.note IS NOT OLD.note)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_sua_prc_beneficiary_role BEFORE UPDATE ON prc_beneficiary_role
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code IN (OLD.role_type_code, NEW.role_type_code))
  AND (NEW.role_type_code IS NOT OLD.role_type_code OR NEW.active <> 0)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Khoá cấp đã xoá (pricing). So giá trị: bật lại, đổi tên / khoá tên / ghi chú, đổi mã.
CREATE TRIGGER xoa_cap_sua_prc_rate_tier BEFORE UPDATE ON prc_rate_tier
WHEN EXISTS (SELECT 1 FROM v_prc_rate_tier_trash t WHERE t.tier_code IN (OLD.code, NEW.code))
  AND (NEW.code IS NOT OLD.code OR NEW.active <> 0 OR NEW.name IS NOT OLD.name OR NEW.name_key IS NOT OLD.name_key OR NEW.note IS NOT OLD.note)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (1) Khoá mức đã xoá (pricing): mọi câu sửa.
CREATE TRIGGER xoa_muc_sua_prc_commission_rule BEFORE UPDATE ON prc_commission_rule
WHEN EXISTS (SELECT 1 FROM v_prc_commission_rule_trash t WHERE t.rule_id = OLD.id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Dịch vụ — bảng con của catalog (cùng module).
CREATE TRIGGER xoa_dv_ctl_service_group BEFORE INSERT ON ctl_service_group
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.service_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_service_transfer_rule BEFORE INSERT ON ctl_service_transfer_rule
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.service_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_attribute_assignment BEFORE INSERT ON ctl_attribute_assignment
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.service_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_sales_pause BEFORE INSERT ON ctl_sales_pause
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_seasonal_price BEFORE INSERT ON ctl_seasonal_price
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_service_ticket_flag BEFORE INSERT ON ctl_service_ticket_flag
WHEN NEW.scope = 'SERVICE' AND EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_service_ticket_source BEFORE INSERT ON ctl_service_ticket_source
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_service_detail BEFORE INSERT ON ctl_service_detail
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ctl_service_support_phone BEFORE INSERT ON ctl_service_support_phone
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Dịch vụ — bảng của pricing (cạnh pricing → catalog).
CREATE TRIGGER xoa_dv_prc_commission_rule BEFORE INSERT ON prc_commission_rule
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_prc_supply_term BEFORE INSERT ON prc_supply_term
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_prc_sales_block BEFORE INSERT ON prc_sales_block
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_prc_transfer_fee_program_scope BEFORE INSERT ON prc_transfer_fee_program_scope
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_prc_transfer_fee_condition BEFORE INSERT ON prc_transfer_fee_condition
WHEN NEW.key_code = 'SERVICE' AND EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.value)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Dịch vụ — bảng của orders (cạnh orders → catalog) và ve-dien-tu (cạnh → catalog).
CREATE TRIGGER xoa_dv_ord_service_confirm_flag BEFORE INSERT ON ord_service_confirm_flag
WHEN NEW.scope = 'SERVICE' AND EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_ord_checkin_service_rule BEFORE INSERT ON ord_checkin_service_rule
WHEN NEW.target_kind = 'SERVICE' AND EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.target_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_dv_vdt_batch BEFORE INSERT ON vdt_batch
WHEN EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- Đổi mã tour của lô SANG dịch vụ đã xoá (câu sua_ma_tour). So giá trị: thu hồi / kích hoạt lô cũ của dịch vụ đã xoá, đổi mã lô cũ sang dịch vụ sống đi qua.
CREATE TRIGGER xoa_dv_sua_vdt_batch BEFORE UPDATE OF catalog_code ON vdt_batch
WHEN NEW.catalog_code IS NOT OLD.catalog_code AND EXISTS (SELECT 1 FROM v_ctl_service_trash t WHERE t.catalog_code = NEW.catalog_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Loại đối tác — vai của hồ sơ (parties, cùng module). Sửa: mở lại / kéo dài dòng vai của loại đã xoá, hoặc chuyển dòng sang loại đã xoá; rút ngắn đi qua.
CREATE TRIGGER xoa_ld_pty_party_role BEFORE INSERT ON pty_party_role
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.role_type_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_sua_pty_party_role BEFORE UPDATE ON pty_party_role
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.role_type_code)
  AND (NEW.role_type_code IS NOT OLD.role_type_code
    OR (NEW.valid_to_date IS NULL AND OLD.valid_to_date IS NOT NULL)
    OR NEW.valid_to_date > OLD.valid_to_date)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Loại đối tác — pricing, dispatch, dang-ky (cạnh → parties).
CREATE TRIGGER xoa_ld_prc_beneficiary_role BEFORE INSERT ON prc_beneficiary_role
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.role_type_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_dsp_assignment BEFORE INSERT ON dsp_assignment
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.role_type_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_dk_registration BEFORE INSERT ON dk_registration
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code IN (NEW.role_code, NEW.org_role_code))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_sua_dk_registration BEFORE UPDATE OF role_code, org_role_code ON dk_registration
WHEN (NEW.role_code IS NOT OLD.role_code AND EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.role_code))
  OR (NEW.org_role_code IS NOT OLD.org_role_code AND EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.org_role_code))
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_dk_role_slot BEFORE INSERT ON dk_role_slot
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE t.role_type_code = NEW.role_code)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_ld_dk_policy BEFORE INSERT ON dk_policy
WHEN EXISTS (SELECT 1 FROM v_pty_role_type_trash t WHERE instr(',' || NEW.open_role_codes || ',', ',' || t.role_type_code || ',') > 0)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Cấp — điều kiện phí đưa đón theo cấp (pricing, cùng module).
CREATE TRIGGER xoa_cap_prc_transfer_fee_condition BEFORE INSERT ON prc_transfer_fee_condition
WHEN NEW.key_code = 'TIER' AND EXISTS (SELECT 1 FROM v_prc_rate_tier_trash t WHERE t.tier_code = NEW.value)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

-- (2) Mức — dòng thay thế trỏ mức đã xoá; số theo loại khách của mức đã xoá (pricing, cùng module).
CREATE TRIGGER xoa_muc_prc_commission_rule BEFORE INSERT ON prc_commission_rule
WHEN EXISTS (SELECT 1 FROM v_prc_commission_rule_trash t WHERE t.rule_id = NEW.replaces_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;

CREATE TRIGGER xoa_muc_prc_commission_rule_pax BEFORE INSERT ON prc_commission_rule_pax
WHEN EXISTS (SELECT 1 FROM v_prc_commission_rule_trash t WHERE t.rule_id = NEW.rule_id)
BEGIN SELECT RAISE(ABORT, 'da_xoa: Dữ liệu này đã bị xoá'); END;
