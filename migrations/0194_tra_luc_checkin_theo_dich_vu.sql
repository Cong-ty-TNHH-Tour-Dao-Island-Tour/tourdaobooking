-- Migration 0194 — ADR-0237 (đề xuất, lệnh chủ 30/11/2026: «làm theo khuôn (theo cách của Trả sau theo dịch vụ), cấp cho Quản trị, quản lý bán hàng, Toàn quyền bật/tắt dịch vụ
-- mà có thể cho đơn được trả lúc check-in»; câu mặc định: «a»). Module orders. Số: ngày 30/11 mọi nhánh tới 0193 (quét git ls-tree trên mọi nhánh) ⇒ 0194.
-- CHỈ THÊM: một bảng mới, ba trigger mới; không đổi bảng, dòng nào đang có. Xây trên lỗ đang hở HC-5.19 (chưa diễn tập khôi phục): bảng cài đặt chỉ thêm, không chạm sổ tiền.
-- Không dữ liệu cá nhân (mã nhóm / dịch vụ, cờ 0/1, mốc giờ, id nhân viên).

-- (1) Dấu «Trả lúc check-in» theo nhóm / dịch vụ — khuôn `bil_service_credit_rule` (0186). Một dòng = một đích (GROUP / SERVICE + mã) với `allowed` 1 (cho) hoặc 0 (không cho).
-- Hiệu lực `valid_from` / `valid_to`: dòng mở = `valid_to IS NULL`, mỗi đích tối đa MỘT dòng mở. Đổi = đóng dòng mở + chèn dòng mới (một lô); gỡ = đóng dòng mở.
-- Cấm xoá; chỉ một kiểu sửa là đặt `valid_to` (kèm `updated_at` / `updated_by`) MỘT lần. Mã kiểm ở máy chủ (danh mục đồng bộ từ Sheet, không khoá ngoại).
-- Luật (ADR-0237 Đ1): dịch vụ được cho ⇔ dấu riêng SERVICE = 1, hoặc không có dấu riêng và dấu GROUP của nhóm hiện tại (`v_ctl_service_group`) = 1. Không dấu nào ⇒ KHÔNG cho.
CREATE TABLE ord_checkin_service_rule (
  id           TEXT PRIMARY KEY,
  target_kind  TEXT NOT NULL CHECK (target_kind IN ('GROUP', 'SERVICE')),
  target_code  TEXT NOT NULL CHECK (length(target_code) BETWEEN 1 AND 100),
  allowed      INTEGER NOT NULL CHECK (allowed IN (0, 1)),
  valid_from   TEXT NOT NULL,
  valid_to     TEXT,
  created_at   TEXT NOT NULL,
  created_by   TEXT,
  updated_at   TEXT NOT NULL,
  updated_by   TEXT,
  CHECK (valid_to IS NULL OR valid_to >= valid_from)
);
CREATE UNIQUE INDEX ord_checkin_service_rule_one_open ON ord_checkin_service_rule (target_kind, target_code) WHERE valid_to IS NULL;

CREATE TRIGGER ord_checkin_service_rule_no_delete BEFORE DELETE ON ord_checkin_service_rule
BEGIN SELECT RAISE(ABORT, 'ord_append_only: không xoá dấu «Trả lúc check-in» theo dịch vụ — gỡ dấu'); END;
CREATE TRIGGER ord_checkin_service_rule_close_only BEFORE UPDATE ON ord_checkin_service_rule
WHEN OLD.valid_to IS NOT NULL OR NEW.valid_to IS NULL OR NEW.id IS NOT OLD.id OR NEW.target_kind IS NOT OLD.target_kind OR NEW.target_code IS NOT OLD.target_code
  OR NEW.allowed IS NOT OLD.allowed OR NEW.valid_from IS NOT OLD.valid_from OR NEW.created_at IS NOT OLD.created_at OR NEW.created_by IS NOT OLD.created_by
BEGIN SELECT RAISE(ABORT, 'ord_append_only: dấu «Trả lúc check-in» theo dịch vụ chỉ được gỡ một lần'); END;

-- (2) Lưới cuối ở câu xác nhận (draft → confirmed), cùng chỗ với `orders_checkin_payment_prepaid` (0187): đơn đang mang lựa chọn «Trả lúc check-in» (dòng hiệu lực bật của
-- `ord_checkin_payment`) mà có dòng dịch vụ DANH MỤC không được cho (không có dấu cho) ⇒ chặn. Dòng nhập tay (`catalog_code` NULL) không chặn (chủ 30/11: «đơn có dòng
-- nhập tay vẫn được trả lúc checkin»). Máy chủ kiểm trước (`checkinTheoDichVuDuoc`); trigger chỉ là lưới.
CREATE TRIGGER orders_checkin_service_allowed BEFORE UPDATE OF status ON orders
WHEN OLD.status = 'draft' AND NEW.status = 'confirmed'
  AND (SELECT c.enabled FROM ord_checkin_payment c WHERE c.order_id = NEW.id ORDER BY c.valid_from_at DESC LIMIT 1) = 1
  AND EXISTS (
    SELECT 1 FROM order_service s
    WHERE s.order_id = NEW.id
      AND s.catalog_code IS NOT NULL
      AND COALESCE(
        (SELECT r.allowed FROM ord_checkin_service_rule r WHERE r.valid_to IS NULL AND r.target_kind = 'SERVICE' AND r.target_code = s.catalog_code),
        (SELECT r.allowed FROM ord_checkin_service_rule r JOIN v_ctl_service_group g ON g.group_code = r.target_code
          WHERE r.valid_to IS NULL AND r.target_kind = 'GROUP' AND g.catalog_code = s.catalog_code),
        0) <> 1
  )
BEGIN SELECT RAISE(ABORT, 'checkin_service_not_allowed: đơn có dịch vụ chưa được bật «Trả lúc check-in»'); END;
