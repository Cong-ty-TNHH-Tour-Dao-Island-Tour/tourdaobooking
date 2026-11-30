// Migration 0194 «Trả lúc check-in» theo nhóm / dịch vụ (ADR-0237): bảng chỉ thêm `ord_checkin_service_rule` (mỗi đích một dòng mở, cấm xoá, chỉ đóng một lần) và trigger
// `orders_checkin_service_allowed` (lưới cuối ở câu xác nhận: đơn mang «Trả lúc check-in» mà có dòng không được cho ⇒ chặn). Cùng luật thuần `checkinTheoDichVuDuoc`.
// Chạy thật trên SQLite mọi migration; SQL chạy tay cũng bị chặn. Tên, SĐT là GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const DIR = new URL("../migrations/", import.meta.url);
const files = readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort();
const AT = "2026-11-30T03:00:00.000Z";
const open = () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  for (const f of files) db.exec(readFileSync(new URL(f, DIR), "utf8"));
  db.exec(`INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES ('pty-s1', 'PERSON', 'Nhân Viên', 1, '${AT}', '${AT}')`);
  db.exec(`INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES ('pty-s1', 'Nhân Viên', '${AT}', '${AT}')`);
  db.exec(`INSERT INTO staff (id, full_name, phone, pin_hash, role, active, created_at, party_id) VALUES ('s1', '', '0900000001', 'x', 'sales', 1, '${AT}', 'pty-s1')`);
  for (const [code, sort] of [["DAO", 1], ["BIEN", 2]] as const)
    db.prepare(`INSERT INTO ctl_group (code, name, sort_order, active, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)`).run(code, `Nhóm ${code}`, sort, AT, AT);
  for (const [code, nhom] of [["TOUR4", "DAO"], ["TOUR2", "DAO"], ["LAN", "BIEN"]] as const) {
    db.prepare(`INSERT INTO catalog_item (code, name, unit, price_adult, in_sheet, first_seen_at, updated_at) VALUES (?, 'Dịch vụ thử', 'perPax', 100000, 1, ?, ?)`).run(code, AT, AT);
    db.prepare(`INSERT INTO ctl_service_group (id, service_code, group_code, seq, valid_from_at, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?, ?)`).run(`g-${code}`, code, nhom, AT, AT, AT);
  }
  return db;
};
const run = (db: DatabaseSync, sql: string, ...a: (string | number | null)[]) => db.prepare(sql).run(...a);
let seq = 0;
/** Đơn nháp Thanh toán ngay với các dòng dịch vụ (`null` = nhập tay); `checkin` = có chọn «Trả lúc check-in». */
function don(db: DatabaseSync, id: string, ma: (string | null)[], checkin = true) {
  run(db, `INSERT INTO orders (id, order_code, staff_id, status, customer_name, customer_phone, subtotal, total, remaining_amount, payment_term, created_at, updated_at)
    VALUES (?, ?, 's1', 'draft', 'Khách Giả', '0900000009', 100000, 100000, 100000, 'PREPAID', ?, ?)`, id, `TD-${id}`, AT, AT);
  ma.forEach((m, i) => run(db, `INSERT INTO order_service (id, order_id, sort_order, catalog_code, name, unit, pax_adult, depart_date) VALUES (?, ?, ?, ?, 'Tour', 'perPax', 1, '2026-12-10')`, `${id}-s${i}`, id, i, m));
  run(db, `INSERT INTO order_item (id, order_id, service_id, description, quantity, unit_price, line_total) VALUES (?, ?, ?, 'Người lớn', 1, 100000, 100000)`, `${id}-it`, id, `${id}-s0`);
  if (checkin) run(db, `INSERT INTO ord_checkin_payment (id, order_id, enabled, valid_from_at, created_at, created_by, updated_at, updated_by) VALUES (?, ?, 1, ?, ?, 's1', ?, 's1')`, `ck-${++seq}`, id, AT, AT, AT);
}
const dau = (db: DatabaseSync, kind: "GROUP" | "SERVICE", code: string, allowed: number) =>
  run(db, `INSERT INTO ord_checkin_service_rule (id, target_kind, target_code, allowed, valid_from, valid_to, created_at, created_by, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, NULL, ?, 's1', ?, 's1')`,
    `r-${++seq}`, kind, code, allowed, AT, AT, AT);
const xacNhan = (db: DatabaseSync, id: string) => run(db, "UPDATE orders SET status = 'confirmed', confirmed_at = ?, updated_at = ? WHERE id = ?", AT, AT, id);
const CHAN = /checkin_service_not_allowed:/;

test("bảng dấu: mỗi đích một dòng mở; cấm xoá; chỉ đóng một lần, không sửa giá trị", () => {
  const db = open();
  dau(db, "GROUP", "DAO", 1);
  assert.throws(() => dau(db, "GROUP", "DAO", 0), /UNIQUE/, "hai dòng mở cho cùng đích");
  dau(db, "SERVICE", "DAO", 1); // khác loại đích ⇒ được
  assert.throws(() => run(db, "DELETE FROM ord_checkin_service_rule"), /ord_append_only:/);
  assert.throws(() => run(db, "UPDATE ord_checkin_service_rule SET allowed = 0 WHERE target_kind = 'GROUP'"), /ord_append_only:/);
  run(db, "UPDATE ord_checkin_service_rule SET valid_to = ?, updated_at = ? WHERE target_kind = 'GROUP'", "2026-11-30T04:00:00.000Z", "2026-11-30T04:00:00.000Z");
  assert.throws(() => run(db, "UPDATE ord_checkin_service_rule SET valid_to = ? WHERE target_kind = 'GROUP'", "2026-11-30T05:00:00.000Z"), /ord_append_only:/, "đóng lần hai");
  dau(db, "GROUP", "DAO", 0); // dòng cũ đã đóng ⇒ mở dòng mới được
  assert.throws(() => dau(db, "GROUP", "BIEN", 2), /CHECK/, "allowed chỉ 0/1");
  assert.throws(() => dau(db, "ALL" as "GROUP", "X", 1), /CHECK/, "loại đích chỉ GROUP / SERVICE");
});

test("xác nhận: không dấu nào ⇒ chặn (mặc định không cho)", () => {
  const db = open();
  don(db, "a", ["TOUR4"]);
  assert.throws(() => xacNhan(db, "a"), CHAN);
});

test("xác nhận: dấu nhóm cho ⇒ qua; dấu riêng không cho thắng dấu nhóm ⇒ chặn; dấu riêng cho thắng nhóm không có dấu ⇒ qua", () => {
  const db = open();
  dau(db, "GROUP", "DAO", 1);
  don(db, "a", ["TOUR4", "TOUR2"]);
  xacNhan(db, "a");
  dau(db, "SERVICE", "TOUR2", 0);
  don(db, "b", ["TOUR4", "TOUR2"]);
  assert.throws(() => xacNhan(db, "b"), CHAN);
  dau(db, "SERVICE", "LAN", 1);
  don(db, "c", ["LAN"]);
  xacNhan(db, "c");
});

test("xác nhận: một dòng nhóm khác chưa bật ⇒ chặn cả đơn; dòng nhập tay không chặn (chủ 30/11), đơn chỉ dòng nhập tay qua dù không dấu nào", () => {
  const db = open();
  don(db, "chiTay", [null]);
  xacNhan(db, "chiTay");
  dau(db, "GROUP", "DAO", 1);
  don(db, "a", ["TOUR4", "LAN"]);
  assert.throws(() => xacNhan(db, "a"), CHAN);
  don(db, "b", ["TOUR4", null]);
  xacNhan(db, "b");
  don(db, "c", ["LAN", null]);
  assert.throws(() => xacNhan(db, "c"), CHAN);
});

test("đơn không chọn «Trả lúc check-in» không bị trigger đụng; dấu đã đóng không còn tính", () => {
  const db = open();
  don(db, "a", ["LAN", null], false);
  xacNhan(db, "a");
  dau(db, "GROUP", "DAO", 1);
  run(db, "UPDATE ord_checkin_service_rule SET valid_to = ?, updated_at = ? WHERE target_code = 'DAO'", "2026-11-30T04:00:00.000Z", "2026-11-30T04:00:00.000Z");
  don(db, "b", ["TOUR4"]);
  assert.throws(() => xacNhan(db, "b"), CHAN);
});
