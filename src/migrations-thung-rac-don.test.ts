// Kiểm migration *_thung_rac_don.sql (ADR-0238 Đ1; phần giữ nguyên của ADR-0164 Đ2–Đ4; ADR-0165 Đ3 — kế hoạch 2026-12-01 Phần 1, Task 2): THÙNG RÁC CỦA ĐƠN ở lớp CSDL.
// Bảng riêng `ord_order_trash` (không thêm cột vào `orders`), view `v_ord_order_trash`, cột `is_trashed` của `v_ord_order_flag`, trigger chặn ghi vào đơn đã xoá.
// Dựng schema THẬT từ MỌI migrations/*.sql bằng node:sqlite, chèn / sửa THẲNG bằng SQL: chứng minh chặn nằm ở CSDL. Mỗi ca CHẶN có ca «sinh đôi» ĐƯỢC (đơn còn sống,
// hoặc sau khi khôi phục) — để lỗi gieo dữ liệu (sức chứa, phạm vi, luật tiền…) không giả làm chặn. Lớp máy chủ (lệnh Xoá / Khôi phục, 410) ở Task 3.
// Tên khách ở đây là tên GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts — hàm gieo DÙNG CHUNG mốc giờ hẹn (ADR-0051, 0043: suất khách đòi chặng có mốc)
import { gieoMocXep } from "../tests/audit/gieo-vc.mjs";

const DIR = new URL("../migrations/", import.meta.url);
const files = readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort();
const MATCHES = files.filter((f) => f.endsWith("_thung_rac_don.sql"));

type Db = DatabaseSync;
function openDb(): Db {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  for (const f of files) db.exec(readFileSync(new URL(f, DIR), "utf8"));
  return db;
}
const AT = "2026-11-30T03:00:00.000Z";
const AT2 = "2026-12-01T03:00:00.000Z";
const DAY = "2026-12-05";
const LOC = "a941dd7d-faab-4098-9ab9-1df7fa6dd551"; // "Bến tàu du lịch Nha Trang" (0010)
const POLICY = "d53b6dd9-60e2-4644-8e63-9ca7dcff35d0"; // dòng chính sách gieo của 0041
const H = 3_600_000;
const ms = (hhmm: string) => Date.parse(`${DAY}T${hhmm}:00.000+07:00`);
const iso = (m: number) => new Date(m).toISOString();
const DA_XOA = /da_xoa:/;

let n = 0;
const nid = (p: string) => `${p}-${++n}`;
const run = (db: Db, sql: string, ...a: (string | number | null)[]) => db.prepare(sql).run(...a);
const one = <T>(db: Db, sql: string, ...a: (string | number | null)[]) => db.prepare(sql).get(...a) as T;
const chan = (fn: () => unknown, msg: string) => assert.throws(fn, DA_XOA, msg);

/**
 * Bảng.cột trỏ đơn KHÔNG có trigger `<bảng>_khong_ghi_don_da_xoa` — mỗi mục một lý do. Luật: miễn khi và chỉ khi một lệnh ADR-0164 Đ4 / ADR-0165 Đ3 cho chạy tiếp
 * (nhật ký; chính lệnh Xoá / Khôi phục; nộp, quyết toán, hoàn khách, đảo, điều chỉnh, xác nhận công ty đã nhận, phân định, các lệnh cọc) THẬT SỰ chèn vào bảng đó.
 * Thêm mục = quyết định có chủ đích; mục không còn bảng.cột thật ⇒ đỏ («miễn thừa»).
 */
const MIEN_CHAN_DON_DA_XOA: Record<string, string> = {
  "audit_log.order_id": "nhật ký — mọi lệnh được phép trên đơn đã xoá (chính lệnh Xoá / Khôi phục, lệnh sổ tiền) vẫn ghi nhật ký vào đơn (ADR-0164 Đ4 «miễn cho nhật ký»)",
  "ord_order_trash.order_id": "chính lệnh Xoá / Khôi phục (ADR-0164 Đ4); dòng mở thứ hai cho cùng đơn bị chỉ mục duy nhất một phần chặn",
  "bil_adjustment_request.order_id": "lệnh điều chỉnh công nợ cần duyệt (ADR-0115) — ADR-0165 Đ3 «điều chỉnh» cho chạy tiếp",
  "bil_agent_remittance.order_id": "lệnh nộp (khoản nộp đại lý, ADR-0182 phần B) — ADR-0165 Đ3 «nộp» cho chạy tiếp",
  "bil_attribution.order_id": "lệnh phân định trách nhiệm (ADR-0116) — ADR-0165 Đ3 «phân định» cho chạy tiếp",
  "bil_debt_line.order_id": "dòng nợ của phiếu sổ (quyết toán, hoàn, đảo, phân định) — ADR-0165 Đ3; sổ không bị lọc, không bị chặn (HC 4.2)",
  "bil_posting.order_id":
    "phiếu sổ của quyết toán, xác nhận công ty đã nhận, bên kia đã nhận, hoàn, đảo, điều chỉnh, phân định — ADR-0165 Đ3; phiếu Đã giao / Hoàn thành vẫn bị chặn vì đi cùng lô với câu UPDATE orders (trigger orders_trash_frozen_update)",
  "bil_deposit_approval.order_id": "các lệnh cọc của chính đơn (duyệt hoàn, duyệt chuyển, huỷ duyệt — ADR-0089) — ADR-0165 Đ3 «cọc»; chiều ĐÍCH target_order_id thì bị chặn",
  "bil_outside_refund.order_id": "hoàn khách ngoài hệ thống: ghi, xác nhận, từ chối (ADR-0089) — ADR-0165 Đ3 «hoàn khách», «cọc»",
  "fbk_ticket.order_id":
    "CHỜ QUYẾT (Task 2 báo NEEDS_CONTEXT): hàng rào ADR-0127 chỉ cho feedback đọc ba view v_ord_order_owner / v_ord_order_label / v_ord_order_state — trigger trên fbk_ticket đọc v_ord_order_trash là nới hàng rào, cần chủ duyệt; trong lúc chờ, máy chủ chặn gắn đơn đã xoá vào phiếu (Task 5, hàm tiêm ở gốc lắp ráp)",
};

/** Cột trỏ đơn: `order_id`, `target_order_id` và mọi cột `*_order_id` sau này. */
const LA_COT_TRO_DON = /(^|_)order_id$/;

// ---- gieo ---------------------------------------------------------------------------------------------------------------------------------------------
function hoSo(db: Db, kind: "PERSON" | "ORGANIZATION", ten: string): string {
  const id = nid("p");
  run(db, "INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)", id, kind, ten, AT, AT);
  if (kind === "PERSON") run(db, "INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)", id, ten, AT, AT);
  return id;
}
const congTyChu = (db: Db) => one<{ party_id: string }>(db, "SELECT party_id FROM v_pty_owner_company").party_id;
function nhanVien(db: Db): { id: string; party: string } {
  const id = nid("s");
  const party = hoSo(db, "PERSON", "Nhân viên");
  run(db, "INSERT INTO staff (id, full_name, phone, pin_hash, role, active, created_at, party_id) VALUES (?, '', ?, 'x', 'sales', 1, ?, ?)", id, `09${String(n).padStart(8, "0")}`, AT, party);
  return { id, party };
}
/** Đơn NHÁP trơn (không dịch vụ). */
function donNhap(db: Db): string {
  const id = nid("o");
  run(db, "INSERT INTO orders (id, order_code, staff_id, status, customer_name, customer_phone, created_at, updated_at) VALUES (?, ?, ?, 'draft', 'Khách Giả', '0900000009', ?, ?)",
    id, `TD-${id}`, nhanVien(db).id, AT, AT);
  return id;
}
/** Đơn ĐÃ XÁC NHẬN (chèn thẳng trạng thái — sổ tiền không cần dịch vụ; trigger xác nhận chỉ canh UPDATE). */
function donXacNhanTho(db: Db, staffId: string): string {
  const id = nid("o");
  run(db, `INSERT INTO orders (id, order_code, staff_id, status, customer_name, customer_phone, subtotal, total, remaining_amount, created_at, updated_at, confirmed_at)
    VALUES (?, ?, ?, 'confirmed', 'Khách Giả', '0900000009', 1000000, 1000000, 1000000, ?, ?, ?)`, id, `TD-${id}`, staffId, AT, AT, AT);
  return id;
}
interface Don { id: string; svc: string; legs: string[]; khach: string[] }
/** Đơn đã xác nhận có dịch vụ, hai chặng MỞ và hai hành khách (khuôn src/migrations-chuyen-xe.test.ts). */
function donCoChang(db: Db): Don {
  const id = nid("o");
  run(db, "INSERT INTO orders (id, order_code, staff_id, status, customer_name, customer_phone, created_at, updated_at) VALUES (?, ?, ?, 'draft', 'Khách Giả', '0900000009', ?, ?)",
    id, `TD-${id}`, nhanVien(db).id, AT, AT);
  const svc = nid("sv");
  run(db, "INSERT INTO order_service (id, order_id, sort_order, catalog_code, name, unit, pax_adult, depart_date) VALUES (?, ?, 0, 'ZH1', 'Tour', 'perPax', 2, ?)", svc, id, DAY);
  const legs: string[] = [];
  for (const huong of ["OUT", "RETURN"]) {
    const l = nid("leg");
    run(db, `INSERT INTO ord_transfer_leg (id, order_id, order_service_id, direction, pickup_date, pickup_time, pickup_location_id, pickup_place, dropoff_location_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, '07:00', NULL, 'Khách sạn A', ?, ?, ?)`, l, id, svc, huong, DAY, LOC, AT, AT);
    legs.push(l);
  }
  const khach: string[] = [];
  for (let i = 0; i < 2; i++) {
    const k = nid("pax");
    run(db, "INSERT INTO ord_passenger (id, order_id, full_name, birth_year, person_key, created_at, updated_at) VALUES (?, ?, 'Khách Giả', 1990, ?, ?, ?)", k, id, k, AT, AT);
    khach.push(k);
  }
  run(db, "UPDATE orders SET status = 'confirmed', confirmed_at = ?, updated_at = ? WHERE id = ?", AT, AT, id);
  return { id, svc, legs, khach };
}

/** Đưa đơn vào Thùng rác (dòng mở). Trả id dòng. */
function thungRac(db: Db, orderId: string, id = nid("tr")): string {
  run(db, `INSERT INTO ord_order_trash (id, order_id, deleted_at, deleted_by, reason, created_at, created_by, updated_at, updated_by)
    VALUES (?, ?, ?, 'nguoi-xoa', 'Đơn thử nhập trùng', ?, 'nguoi-xoa', ?, 'nguoi-xoa')`, id, orderId, AT, AT, AT);
  return id;
}
/** Khôi phục dòng Thùng rác (đặt ba cột khôi phục từ NULL, một lần). */
const khoiPhuc = (db: Db, trashId: string) =>
  run(db, `UPDATE ord_order_trash SET restored_at = ?, restored_by = 'toan-quyen', restore_reason = 'Xoá nhầm, lấy lại', updated_at = ?, updated_by = 'toan-quyen'
    WHERE id = ? AND restored_at IS NULL`, AT2, AT2, trashId);

// ---- vận chuyển (khuôn src/migrations-chuyen-xe.test.ts) ---------------------------------------------------------------------------------------------
interface Chuyen { id: string; di: string; tra: string }
function chuyenChuan(db: Db): Chuyen {
  const chu = congTyChu(db);
  const xe = nid("xe");
  const bien = `79B${String(n).padStart(5, "0")}`;
  run(db, `INSERT INTO vc_vehicle (id, plate_number, plate_key, chassis_number, chassis_key, name, model_year, passenger_capacity, owner_party_id, status, valid_from_date,
     created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'Xe thử', 2020, 15, ?, 'active', '2026-09-01', ?, ?)`, xe, bien, bien, `KHUNG${n}`, `KHUNG${n}`, chu, AT, AT);
  const id = nid("tr");
  const tu = ms("07:00");
  run(db, `INSERT INTO vc_trip (id, code, vehicle_id, carrier_party_id, service_date, planned_start_ms, planned_end_ms, earliest_start_ms, rest_minutes_snapshot, rented, last_cmd_id,
     created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 30, 0, ?, ?, ?)`, id, `CX-${id}`, xe, chu, DAY, tu, tu + 2 * H, tu, randomUUID(), AT, AT);
  run(db, "INSERT INTO vc_trip_driver (id, trip_id, driver_party_id, valid_from_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)", nid("dr"), id, hoSo(db, "PERSON", "Tài xế"), AT, AT, AT);
  const diem = (kind: string, seq: number, loc: string | null, text: string | null, key: string) => {
    const s = nid("st");
    run(db, "INSERT INTO vc_trip_stop (id, trip_id, seq, kind, location_id, place_text, place_key, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", s, id, seq, kind, loc, text, key, AT, AT);
    return s;
  };
  return { id, di: diem("PICKUP", 1, null, "Khách sạn A", `T:${"a".repeat(64)}`), tra: diem("DROPOFF", 2, LOC, null, `L:${LOC}`) };
}
/** Một suất khách (mốc XEP gieo TRƯỚC qua hàm dùng chung — gieo mốc cho chặng của đơn đã xoá phải làm trước khi xoá). */
function suat(db: Db, c: Chuyen, leg: string, key: string): string {
  const id = nid("al");
  gieoMocXep(db, leg, { ngay: DAY });
  run(db, `INSERT INTO vc_trip_allocation (id, trip_id, kind, leg_id, passenger_key, board_stop_id, alight_stop_id, status, valid_from_at, created_at, updated_at)
     VALUES (?, ?, 'PASSENGER', ?, ?, ?, ?, 'WAITING', ?, ?, ?)`, id, c.id, leg, key, c.di, c.tra, AT, AT, AT);
  return id;
}
/** Lô xuất bến đúng thứ tự (cổng → sự kiện DEPARTED → bản chụp ĐẠT → RUNNING). Trả id bản chụp. */
function xuatBen(db: Db, trip: string): string {
  const cmd = randomUUID();
  const luc = iso(ms("07:00"));
  db.exec("BEGIN");
  run(db, "UPDATE vc_trip SET version = version + 1, last_cmd_id = ?, updated_at = ? WHERE id = ?", cmd, AT, trip);
  run(db, `INSERT INTO vc_trip_event (id, trip_id, related_trip_id, kind, request_id, decided_mode, occurred_at, occurred_ms, occurred_source, policy_id, created_at, updated_at)
     VALUES (?, ?, NULL, 'DEPARTED', ?, 'NGUOI', ?, ?, 'MAY_CHU', NULL, ?, ?)`, cmd, trip, randomUUID(), luc, Date.parse(luc), luc, luc);
  const t = one<{ vehicle_id: string; carrier_party_id: string }>(db, "SELECT vehicle_id, carrier_party_id FROM vc_trip WHERE id = ?", trip);
  const lai = one<{ d: string }>(db, "SELECT driver_party_id d FROM vc_trip_driver WHERE trip_id = ? AND valid_to_at IS NULL", trip);
  const ck = nid("ck");
  run(db, `INSERT INTO vc_trip_departure_check (id, trip_id, cmd_id, policy_id, ket_qua, vehicle_id, plate_number, passenger_capacity, owner_party_id, driver_party_id,
     rest_minutes_used, checked_at, created_at, updated_at) VALUES (?, ?, ?, ?, 'DAT', ?, '79B-000.00', 15, ?, ?, 30, ?, ?, ?)`,
    ck, trip, cmd, POLICY, t.vehicle_id, t.carrier_party_id, lai.d, AT, AT, AT);
  run(db, "UPDATE vc_trip SET status = 'RUNNING', departed_at = ?, departed_ms = ?, updated_at = ? WHERE id = ? AND last_cmd_id = ?", luc, Date.parse(luc), luc, trip, cmd);
  db.exec("COMMIT");
  return ck;
}

// ---- tiền (khuôn src/migrations-billing.test.ts) ------------------------------------------------------------------------------------------------------
function khoanThu(db: Db, r: { order: string; amount: number; kind?: "CUSTOMER_PAYMENT" | "CUSTOMER_REFUND"; collector: string; reverses?: string }): string {
  const id = nid("r");
  const owner = congTyChu(db);
  const refund = r.kind === "CUSTOMER_REFUND";
  run(db, `INSERT INTO bil_payment_receipt (id, order_id, kind_code, amount, collector_party_id, collector_role_code, method_code, collected_for_party_id, stage_code,
    occurred_date, reverses_id, note, created_at, created_by, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, 'CASH', ?, 'PREPAID', '2026-11-30', NULL, NULL, ?, 's-thu', ?, 's-thu')`,
    id, r.order, r.kind ?? "CUSTOMER_PAYMENT", r.amount, refund ? owner : r.collector, refund ? "COMPANY" : "STAFF", owner, AT, AT);
  return id;
}
/** Dòng ĐẢO đúng khuôn câu `receipt_reversal` (src/modules/billing/repository.ts): chép nguyên dòng gốc, đặt `reverses_id`. */
function dongDao(db: Db, gocId: string): string {
  const id = nid("rv");
  run(db, `INSERT INTO bil_payment_receipt (id, order_id, kind_code, amount, collector_party_id, collector_role_code, method_code, collected_for_party_id, stage_code,
    occurred_date, reverses_id, note, created_at, created_by, updated_at, updated_by)
    SELECT ?, g.order_id, g.kind_code, g.amount, g.collector_party_id, g.collector_role_code, g.method_code, g.collected_for_party_id, g.stage_code, '2026-11-30', g.id,
      'Đảo dòng nhập sai', ?, 's-thu', ?, 's-thu' FROM bil_payment_receipt g WHERE g.id = ?`, id, AT, AT, gocId);
  return id;
}

// =========================================================================================================================================================
test("đúng MỘT tệp *_thung_rac_don.sql, số 0196; bảng, chỉ mục duy nhất một phần, view, trigger đúng tên", () => {
  assert.deepEqual(MATCHES, ["0196_thung_rac_don.sql"]);
  const db = openDb();
  const ten = (type: string) => (db.prepare("SELECT name FROM sqlite_master WHERE type = ? ORDER BY name").all(type) as { name: string }[]).map((r) => r.name);
  assert.ok(ten("table").includes("ord_order_trash"));
  assert.ok(ten("view").includes("v_ord_order_trash"));
  const ix = one<{ sql: string }>(db, "SELECT sql FROM sqlite_master WHERE type = 'index' AND tbl_name = 'ord_order_trash' AND sql LIKE '%UNIQUE%'");
  assert.match(ix.sql, /WHERE\s+restored_at\s+IS\s+NULL/i);
  for (const t of ["ord_order_trash_no_delete", "ord_order_trash_restore_once", "orders_trash_frozen_update", "vc_trip_allocation_khong_ghi_don_da_xoa",
    "vc_trip_manifest_khong_ghi_don_da_xoa", "vc_leg_appt_ack_khong_ghi_don_da_xoa"]) assert.ok(ten("trigger").includes(t), `thiếu trigger ${t}`);
  // Không lách: không trigger nào của 0196 chứa CASE (bẫy bộ đọc của D1).
  const sql = readFileSync(new URL("0196_thung_rac_don.sql", DIR), "utf8");
  assert.doesNotMatch(sql.replace(/--.*$/gm, ""), /\bCASE\b/i);
});

test("mọi bảng có cột trỏ đơn đều có trigger chặn ghi hoặc nằm trong danh sách miễn có lý do", () => {
  const db = openDb();
  const bang = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as { name: string }[]).map((r) => r.name);
  const cot: string[] = [];
  for (const b of bang) for (const c of db.prepare(`PRAGMA table_info(${b})`).all() as { name: string }[]) if (LA_COT_TRO_DON.test(c.name)) cot.push(`${b}.${c.name}`);
  assert.ok(cot.length >= 30, `chống bài rỗng: phải có ≥ 30 cột trỏ đơn, thấy ${cot.length}`);
  const trig = new Map((db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'trigger'").all() as { name: string; sql: string }[]).map((t) => [t.name, t.sql]));
  const thieu: string[] = [];
  for (const k of cot) {
    if (k in MIEN_CHAN_DON_DA_XOA) continue;
    const [b, c] = k.split(".") as [string, string];
    const sql = trig.get(`${b}_khong_ghi_don_da_xoa`);
    if (!sql) {
      thieu.push(`${k}: thiếu trigger ${b}_khong_ghi_don_da_xoa`);
      continue;
    }
    const than = sql.replace(/'[^']*'/g, "''");
    if (!new RegExp(`BEFORE\\s+INSERT\\s+ON\\s+${b}\\b`, "i").test(sql)) thieu.push(`${k}: trigger phải là BEFORE INSERT ON ${b}`);
    if (!new RegExp(`\\bNEW\\.${c}\\b`).test(than)) thieu.push(`${k}: thân trigger không xét NEW.${c}`);
    if (!/\bv_ord_order_trash\b/.test(than)) thieu.push(`${k}: thân trigger phải đọc view công bố v_ord_order_trash`);
    if (!/RAISE\s*\(\s*ABORT\s*,\s*'da_xoa: /.test(sql)) thieu.push(`${k}: lời báo phải mở đầu bằng 'da_xoa: '`);
  }
  assert.deepEqual(thieu, [], "bảng có cột trỏ đơn phải có trigger <bảng>_khong_ghi_don_da_xoa (ADR-0164 Đ4) hoặc vào MIEN_CHAN_DON_DA_XOA kèm lý do");
  const thua = Object.keys(MIEN_CHAN_DON_DA_XOA).filter((k) => !cot.includes(k));
  assert.deepEqual(thua, [], "miễn thừa — mục miễn không còn bảng.cột thật");
  for (const [k, ly] of Object.entries(MIEN_CHAN_DON_DA_XOA)) assert.ok(ly.trim().length >= 30, `${k}: lý do miễn quá ngắn`);
});

test("đơn trong Thùng rác: chèn order_service, UPDATE orders → da_xoa; đơn còn sống → được; sau khi khôi phục → được lại", () => {
  const db = openDb();
  const song = donNhap(db);
  const xoa = donNhap(db);
  const tr = thungRac(db, xoa);
  const chenDv = (o: string) =>
    run(db, "INSERT INTO order_service (id, order_id, sort_order, name, unit, pax_adult, depart_date) VALUES (?, ?, 0, 'Tour', 'perPax', 1, ?)", nid("sv"), o, DAY);
  chenDv(song);
  chan(() => chenDv(xoa), "chèn order_service vào đơn đã xoá");
  assert.equal(run(db, "UPDATE orders SET payment_note = 'x' WHERE id = ?", song).changes, 1);
  chan(() => run(db, "UPDATE orders SET payment_note = 'x' WHERE id = ?", xoa), "UPDATE orders của đơn đã xoá");
  assert.equal(one<{ is_trashed: number }>(db, "SELECT is_trashed FROM v_ord_order_flag WHERE id = ?", xoa).is_trashed, 1);
  assert.deepEqual(db.prepare("SELECT order_id FROM v_ord_order_trash").all().map((r) => ({ ...(r as object) })), [{ order_id: xoa }]);
  assert.equal(khoiPhuc(db, tr).changes, 1);
  assert.equal(run(db, "UPDATE orders SET payment_note = 'x' WHERE id = ?", xoa).changes, 1);
  chenDv(xoa);
  assert.equal(one<{ is_trashed: number }>(db, "SELECT is_trashed FROM v_ord_order_flag WHERE id = ?", xoa).is_trashed, 0);
  assert.deepEqual(db.prepare("SELECT order_id FROM v_ord_order_trash").all(), []);
});

/** Cột của `orders` LỌT khoá Thùng rác: đổi riêng cột đó (kèm hình gộp hồ sơ: đổi bên đặt + giờ sửa) trên đơn đã xoá mà không bị `da_xoa:`. Khuôn `cotLotKhoa`. */
function cotLotThungRac(db: Db, orderId: string, benMoi: string): string[] {
  // Đo RIÊNG trigger Thùng rác: gỡ mọi trigger khác của orders trong CSDL thử (khoá tiền 0081, khoá Đã giao… báo lỗi riêng).
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'orders' AND name <> 'orders_trash_frozen_update'").all() as { name: string }[]) {
    db.exec(`DROP TRIGGER "${t.name}"`);
  }
  const cols = (db.prepare("PRAGMA table_info(orders)").all() as { name: string }[]).map((c) => c.name);
  const lot: string[] = [];
  for (const c of cols.filter((x) => !["booker_party_id", "updated_at"].includes(x))) {
    db.exec("SAVEPOINT thu");
    try {
      // Giá trị KHÁC giá trị cũ, bất kể kiểu (trigger BEFORE chạy trước kiểm ràng buộc, nên CHECK/NOT NULL không che được lời báo của trigger).
      run(db, `UPDATE orders SET booker_party_id = ?, updated_at = ?, ${c} = CASE WHEN ${c} IS NULL THEN 'z' ELSE NULL END WHERE id = ?`, benMoi, AT2, orderId);
      lot.push(c);
    } catch (e) {
      if (!DA_XOA.test(String(e))) lot.push(`${c} (lỗi khác: ${String(e).slice(0, 80)})`);
    } finally {
      db.exec("ROLLBACK TO thu");
      db.exec("RELEASE thu");
    }
  }
  return lot;
}

test("orders_trash_frozen_update: chỉ hình gộp hồ sơ (đổi bên đặt + giờ sửa) đi qua; đổi thêm BẤT KỲ cột nào khác → da_xoa; chỉ đẩy giờ sửa / bên đặt giữ nguyên → da_xoa", () => {
  const db = openDb();
  const a = hoSo(db, "PERSON", "Bên đặt A");
  const b = hoSo(db, "PERSON", "Bên đặt B");
  const xoa = donNhap(db);
  run(db, "UPDATE orders SET booker_party_id = ? WHERE id = ?", a, xoa);
  thungRac(db, xoa);
  chan(() => run(db, "UPDATE orders SET updated_at = ? WHERE id = ?", AT2, xoa), "chỉ đẩy giờ sửa (câu khoá lạc quan của lô sửa bảng con) phải bị chặn");
  chan(() => run(db, "UPDATE orders SET booker_party_id = booker_party_id, updated_at = ? WHERE id = ?", AT2, xoa), "bên đặt giữ nguyên + giờ sửa phải bị chặn");
  chan(() => run(db, "UPDATE orders SET booker_party_id = NULL, updated_at = ? WHERE id = ?", AT2, xoa), "bỏ bên đặt (NULL) không phải gộp hồ sơ");
  db.exec("SAVEPOINT gop");
  assert.equal(run(db, "UPDATE orders SET booker_party_id = ?, updated_at = ? WHERE id = ?", b, AT2, xoa).changes, 1, "hình gộp hồ sơ đi qua");
  db.exec("ROLLBACK TO gop");
  db.exec("RELEASE gop");
  assert.deepEqual(cotLotThungRac(db, xoa, b), [], "cột lọt khoá Thùng rác — thêm cột vào orders thì PHẢI tạo lại trigger orders_trash_frozen_update liệt kê cột đó");
  // Tự kiểm bộ bắt: thêm tạm một cột (không đổi trigger) → phải báo đúng cột đó lọt.
  db.exec("ALTER TABLE orders ADD COLUMN cot_them_sau TEXT");
  assert.deepEqual(cotLotThungRac(db, xoa, b), ["cot_them_sau"]);
});

test("tiền: khoản thu MỚI của khách vào đơn trong Thùng rác → da_xoa; trả lại khách, dòng đảo khoản thu có sẵn → được (ADR-0165 Đ3)", () => {
  const db = openDb();
  const nv = nhanVien(db);
  const thu = (o: string) => ({ p0: khoanThu(db, { order: o, amount: 300_000, collector: nv.party }), p1: khoanThu(db, { order: o, amount: 500_000, collector: nv.party }) });
  // Sinh đôi trên đơn còn sống: cùng ba câu đều được (gieo đúng luật tiền).
  const song = donXacNhanTho(db, nv.id);
  const s = thu(song);
  khoanThu(db, { order: song, amount: 100_000, kind: "CUSTOMER_REFUND", collector: nv.party });
  dongDao(db, s.p0);
  khoanThu(db, { order: song, amount: 50_000, collector: nv.party });
  // Đơn có tiền đưa vào Thùng rác (Toàn quyền — ADR-0238 Đ4).
  const xoa = donXacNhanTho(db, nv.id);
  const x = thu(xoa);
  const tr = thungRac(db, xoa);
  chan(() => khoanThu(db, { order: xoa, amount: 50_000, collector: nv.party }), "khoản thu mới của khách vào đơn đã xoá");
  khoanThu(db, { order: xoa, amount: 100_000, kind: "CUSTOMER_REFUND", collector: nv.party });
  dongDao(db, x.p0);
  assert.equal(one<{ n: number }>(db, "SELECT count(*) n FROM bil_payment_receipt WHERE order_id = ?", xoa).n, 4);
  khoiPhuc(db, tr);
  khoanThu(db, { order: xoa, amount: 50_000, collector: nv.party });
});

test("vận chuyển (trỏ đơn gián tiếp): suất khách, bản chốt, mốc giờ hẹn cho chặng của đơn trong Thùng rác → da_xoa; đơn còn sống / sau khôi phục → được", () => {
  const db = openDb();
  const c = chuyenChuan(db);
  const song = donCoChang(db);
  const xoa = donCoChang(db);
  // Gieo TRƯỚC khi xoá: một suất của mỗi đơn (để thử bản chốt sau xuất bến) — kèm mốc XEP của chặng đi, nên câu chèn suất sau đo đúng trigger suất.
  const alSong = suat(db, c, song.legs[0]!, song.khach[0]!);
  const alXoa = suat(db, c, xoa.legs[0]!, xoa.khach[0]!);
  const tr1 = thungRac(db, xoa.id);
  assert.equal(one<{ f: number }>(db, "SELECT f.is_trashed f FROM v_ord_leg_key k JOIN v_ord_order_flag f ON f.id = k.order_id WHERE k.id = ?", xoa.legs[0]!).f, 1);

  // vc_trip_allocation (kind PASSENGER) — chuyến còn PLANNED.
  const chenSuat = (leg: string, key: string) =>
    run(db, `INSERT INTO vc_trip_allocation (id, trip_id, kind, leg_id, passenger_key, board_stop_id, alight_stop_id, status, valid_from_at, created_at, updated_at)
       VALUES (?, ?, 'PASSENGER', ?, ?, ?, ?, 'WAITING', ?, ?, ?)`, nid("al"), c.id, leg, key, c.di, c.tra, AT, AT, AT);
  chenSuat(song.legs[0]!, song.khach[1]!);
  chan(() => chenSuat(xoa.legs[0]!, xoa.khach[1]!), "suất khách cho chặng của đơn đã xoá");

  // vc_leg_appt_ack — mốc XEP (lô xếp) cho chặng về chưa có mốc; trigger cũ vc_leg_appt_ack_active bỏ qua XEP nên phải có trigger riêng.
  const mocXep = (leg: string) =>
    run(db, "INSERT INTO vc_leg_appt_ack (id, leg_id, seq, kind, appt_date, appt_time, created_at, updated_at) VALUES (?, ?, 1, 'XEP', ?, '09:00', ?, ?)", nid("moc"), leg, DAY, AT, AT);
  mocXep(song.legs[1]!);
  chan(() => mocXep(xoa.legs[1]!), "mốc giờ hẹn cho chặng của đơn đã xoá");

  // Khôi phục → hai câu trên được lại; rồi xoá lần hai (dòng Thùng rác mới) để thử bản chốt sau xuất bến.
  khoiPhuc(db, tr1);
  chenSuat(xoa.legs[0]!, xoa.khach[1]!);
  mocXep(xoa.legs[1]!);
  const tr2 = thungRac(db, xoa.id);
  const ck = xuatBen(db, c.id);

  // vc_trip_manifest — bản chốt trỏ suất / dòng hành khách của đơn đã xoá.
  const chot = (al: string, row: string) =>
    run(db, `INSERT INTO vc_trip_manifest (id, trip_id, check_id, allocation_id, passenger_row_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`, nid("mf"), c.id, ck, al, row, AT, AT);
  chot(alSong, song.khach[0]!);
  chan(() => chot(alXoa, xoa.khach[0]!), "bản chốt cho khách của đơn đã xoá");
  khoiPhuc(db, tr2);
  chot(alXoa, xoa.khach[0]!);
});

test("dòng Thùng rác: dòng mở thứ hai cùng đơn → UNIQUE; DELETE → da_xoa; khôi phục lần hai / sửa dòng đang mở → da_xoa; khôi phục xong xoá lại được", () => {
  const db = openDb();
  const o = donNhap(db);
  const tr = thungRac(db, o);
  assert.throws(() => thungRac(db, o), /UNIQUE constraint failed: ord_order_trash\.order_id/);
  chan(() => run(db, "DELETE FROM ord_order_trash"), "không xoá dòng Thùng rác");
  chan(() => run(db, "UPDATE ord_order_trash SET reason = 'Sửa lý do', updated_at = ? WHERE id = ?", AT2, tr), "dòng đang mở không sửa được (chỉ khôi phục)");
  chan(() => run(db, "UPDATE ord_order_trash SET updated_at = ? WHERE id = ?", AT2, tr), "đẩy giờ sửa dòng đang mở");
  assert.equal(khoiPhuc(db, tr).changes, 1);
  chan(() => run(db, "UPDATE ord_order_trash SET restored_at = ?, restored_by = 'khac', restore_reason = 'Lần hai', updated_at = ? WHERE id = ?", AT2, AT2, tr), "đặt restored_at lần hai");
  chan(() => run(db, "UPDATE ord_order_trash SET restored_at = NULL, restored_by = NULL, restore_reason = NULL WHERE id = ?", tr), "mở lại dòng đã khôi phục");
  chan(() => run(db, "DELETE FROM ord_order_trash WHERE id = ?", tr), "không xoá dòng đã khôi phục");
  const tr2 = thungRac(db, o);
  assert.notEqual(tr2, tr);
  assert.equal(one<{ n: number }>(db, "SELECT count(*) n FROM ord_order_trash WHERE order_id = ?", o).n, 2, "lịch sử xoá / khôi phục giữ đủ");
});

test("ord_order_trash_restore_once phủ MỌI cột không thuộc nhóm khôi phục (đổi kèm câu khôi phục → da_xoa); tự kiểm: cột thêm tạm → lọt", () => {
  const db = openDb();
  const o = donNhap(db);
  const tr = thungRac(db, o);
  const lotCot = (): string[] => {
    const cols = (db.prepare("PRAGMA table_info(ord_order_trash)").all() as { name: string }[]).map((c) => c.name);
    const lot: string[] = [];
    for (const c of cols.filter((x) => !["restored_at", "restored_by", "restore_reason", "updated_at", "updated_by"].includes(x))) {
      db.exec("SAVEPOINT thu");
      try {
        run(db, `UPDATE ord_order_trash SET restored_at = ?, restored_by = 'tq', restore_reason = 'Khôi phục thử', updated_at = ?, updated_by = 'tq',
          ${c} = CASE WHEN ${c} IS NULL THEN 'z' ELSE NULL END WHERE id = ?`, AT2, AT2, tr);
        lot.push(c);
      } catch (e) {
        if (!DA_XOA.test(String(e))) lot.push(`${c} (lỗi khác: ${String(e).slice(0, 80)})`);
      } finally {
        db.exec("ROLLBACK TO thu");
        db.exec("RELEASE thu");
      }
    }
    return lot;
  };
  assert.deepEqual(lotCot(), []);
  db.exec("ALTER TABLE ord_order_trash ADD COLUMN cot_them_sau TEXT");
  assert.deepEqual(lotCot(), ["cot_them_sau"]);
});

test("v_ord_order_flag giữ id, is_confirmed, is_cancelled và thêm is_trashed; v_ord_order_trash chỉ dòng mở", () => {
  const db = openDb();
  assert.deepEqual((db.prepare("PRAGMA table_info(v_ord_order_flag)").all() as { name: string }[]).map((c) => c.name), ["id", "is_confirmed", "is_cancelled", "is_trashed"]);
  assert.deepEqual((db.prepare("PRAGMA table_info(v_ord_order_trash)").all() as { name: string }[]).map((c) => c.name), ["order_id", "deleted_at"]);
  const o = donNhap(db);
  const tr = thungRac(db, o);
  assert.deepEqual({ ...(db.prepare("SELECT * FROM v_ord_order_flag WHERE id = ?").get(o) as object) }, { id: o, is_confirmed: 0, is_cancelled: 0, is_trashed: 1 });
  khoiPhuc(db, tr);
  assert.deepEqual({ ...(db.prepare("SELECT * FROM v_ord_order_flag WHERE id = ?").get(o) as object) }, { id: o, is_confirmed: 0, is_cancelled: 0, is_trashed: 0 });
});
