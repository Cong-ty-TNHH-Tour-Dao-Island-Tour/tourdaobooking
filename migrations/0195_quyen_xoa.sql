-- Migration 0195 — ADR-0238 Đ2 (chủ duyệt 2026-12-01): mã quyền thứ mười hai «Quyền xoá» (DATA_TRASH). CHỈ THÊM hai dòng danh mục; KHÔNG đổi quyền, vai, hồ sơ của ai.
-- Mã quyền cấp riêng từng người, KHÔNG phải vai hồ sơ: không chạm pty_role_type. Quyền NỘI BỘ: trigger LC-1 tự chặn trên tài khoản có vai bên ngoài, không tạo lại trigger.
-- Không vào «Xem như vai trò khác»: CHECK của aut_session.acting_role (0145) giữ nguyên. Luật kéo theo (phải giữ Quản trị, Kế toán hoặc Quản lý bán hàng) ở máy chủ +
-- bất biến R-STF-XOA-1, không có trigger. Ô quyền ở src/shared/permissions.ts; luật cấp / gỡ ở src/shared/roles.ts.
INSERT INTO stf_permission_type (code, name, description, sort_order) VALUES
  ('DATA_TRASH', 'Quyền xoá', 'Quyền xoá (ADR-0238): đưa bản ghi vào Thùng rác. Chỉ Toàn quyền cấp, gỡ; chỉ cấp cho người có quyền Quản trị, Kế toán hoặc Quản lý bán hàng.', 12);
-- Công tắc trợ lý theo mã quyền: mã thiếu dòng = tắt; gieo BẬT như mọi mã khác (khuôn 0140).
INSERT INTO tl_vai (id, ma_quyen, bat, valid_from_at, created_at, created_by, updated_at, updated_by) VALUES ('gieo-0195-DATA_TRASH', 'DATA_TRASH', 1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), NULL, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), NULL);
