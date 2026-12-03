-- Migration 0197 — ADR-0240 (accepted 2026-12-04): «Quyền xoá» cấp theo vai trò. Module staff (tiền tố `stf_`). Đặc tả docs/superpowers/specs/2026-12-03-quyen-xoa-theo-vai-tro.md mục 3.
-- CHỈ THÊM: một bảng, một chỉ mục, ba trigger (tên KHÔNG mở đầu bằng `stf_` — bài «hai pha» của src/migrations-n1.test.ts dành tiền tố đó cho trigger siết B5 — và KHÔNG chứa `_new` — bài N-20 của src/migrations-dung-lai-muc.test.ts coi đó là bảng tạm), một view công bố của parties. KHÔNG gieo dòng «bật», KHÔNG đổi quyền của ai: bảng RỖNG = mọi công tắc TẮT = tập quyền mọi tài khoản y như trước.
-- Bảng stf_role_grant_policy: «quyền gốc × quyền được cấp × bật/tắt», chỉ-thêm (khuôn ord_partner_customer_policy 0133, gd_field_policy 0154). Đổi công tắc = chèn dòng mới; dòng hiệu lực của một
-- cặp = dòng có valid_from_at LỚN NHẤT; không có dòng nào = TẮT. Danh sách mã hợp lệ (ba quyền gốc, mã được cấp) kiểm ở MÁY CHỦ (GOC_CUA_QUYEN_XOA, TOAN_QUYEN_GRANTED của src/shared/roles.ts),
-- không CHECK liệt kê. Không dữ liệu cá nhân: chỉ mã quyền, 0/1, mốc giờ, id người ghi.
CREATE TABLE stf_role_grant_policy (
  id                    TEXT PRIMARY KEY,
  root_permission_code  TEXT NOT NULL REFERENCES stf_permission_type(code),
  granted_permission_code TEXT NOT NULL REFERENCES stf_permission_type(code),
  enabled               INTEGER NOT NULL CHECK (enabled IN (0, 1)),
  valid_from_at         TEXT NOT NULL,
  created_at            TEXT NOT NULL,
  created_by            TEXT,
  updated_at            TEXT NOT NULL,
  updated_by            TEXT,
  UNIQUE (root_permission_code, granted_permission_code, valid_from_at)
);
CREATE INDEX stf_role_grant_policy_o ON stf_role_grant_policy (root_permission_code, granted_permission_code, valid_from_at);
CREATE TRIGGER role_grant_policy_no_update BEFORE UPDATE ON stf_role_grant_policy
BEGIN SELECT RAISE(ABORT, 'stf_policy_append_only: chính sách cấp quyền theo vai trò chỉ thêm dòng mới, không sửa'); END;
CREATE TRIGGER role_grant_policy_no_delete BEFORE DELETE ON stf_role_grant_policy
BEGIN SELECT RAISE(ABORT, 'stf_policy_append_only: chính sách cấp quyền theo vai trò không xoá'); END;
-- Dòng mới phải LỚN HƠN mọi dòng cũ của cặp: đồng hồ lệch về trước thì dòng mới không thành «hiệu lực» (valid_from_at lớn nhất vẫn là dòng cũ) — chặn thay vì để công tắc im lặng không đổi.
CREATE TRIGGER role_grant_policy_must_be_later BEFORE INSERT ON stf_role_grant_policy
WHEN EXISTS (SELECT 1 FROM stf_role_grant_policy o WHERE o.root_permission_code = NEW.root_permission_code AND o.granted_permission_code = NEW.granted_permission_code AND o.valid_from_at >= NEW.valid_from_at)
BEGIN SELECT RAISE(ABORT, 'stf_policy_stale: dòng chính sách mới phải có mốc lớn hơn dòng đang hiệu lực'); END;

-- View công bố của parties: vai TÀI KHOẢN đang mở của hồ sơ — CÙNG định nghĩa với nguồn sinh quyền `openRoleCodesFor` / `accountRolesOf` (Ruling R1, R26: vai KHÔNG gắn nơi, chưa đóng).
-- Khác v_pty_open_role (không lọc nơi). Module staff đọc view này để chọn tài khoản cho lệnh đổi công tắc «Quyền xoá» theo vai (stf_role_grant_policy). Chỉ khoá + mã vai + nhóm.
CREATE VIEW v_pty_account_open_role AS
  SELECT DISTINCT r.party_id, r.role_type_code, t.role_group
  FROM pty_party_role r JOIN pty_role_type t ON t.code = r.role_type_code
  WHERE r.location_id IS NULL AND r.valid_to_date IS NULL;
