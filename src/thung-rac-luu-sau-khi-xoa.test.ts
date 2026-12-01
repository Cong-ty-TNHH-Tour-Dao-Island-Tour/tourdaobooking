// BÀI CANH — Trọng tâm soát 1 của kế hoạch ADR-0238 Phần 1 (Task 4 Bước 2): đơn bị xoá GIỮA lúc người khác đọc form và lúc bấm lưu ⇒ lần lưu nhận 410 «Dữ liệu này đã bị xoá»
// (không 500, không lưu một phần). Không có mã mới: route đọc xong (đơn còn sống), lô ghi chạm trigger 0196 (`da_xoa: …`), router dịch thành 410 (Task 2–3). Bài canh xanh ngay khi viết;
// quan sát đỏ bằng cách tạm gỡ nhánh dịch `da_xoa:` ở src/shared/router.ts → 500 → hoàn nguyên (ghi ở báo cáo Task 4). Khung tests/audit/harness.mjs (cả ứng dụng, SQLite thật).
// Tên khách, số điện thoại là dữ liệu GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { seedStaff, world } from "../tests/audit/harness.mjs";
import { A, SUP, inDays, lap, svc } from "../tests/audit/xac-nhan-khung.mjs";
import { CAU_DA_XOA } from "./shared/thung-rac.ts";

function setup() {
  const w = world();
  seedStaff(w.sqlite, { id: A, phone: "0900000001", name: "An", perms: ["SALES"] });
  seedStaff(w.sqlite, { id: SUP, phone: "0900000007", name: "Chủ", perms: ["SUPER_ADMIN"] });
  w.sqlite.exec("INSERT INTO catalog_item (code, name, unit, price_adult, in_sheet, first_seen_at, updated_at) VALUES ('ZB1', 'Tour thường', 'perPax', 300000, 1, '2026-01-01', '2026-01-01')");
  return w;
}
type W = ReturnType<typeof setup>;
/** Mọi dòng của đơn ở ba bảng chính — so trước / sau lần lưu thua. */
const chup = (w: W, id: string) => ({
  don: w.q("SELECT * FROM orders WHERE id = ?", id),
  dichVu: w.q("SELECT * FROM order_service WHERE order_id = ? ORDER BY id", id),
  dong: w.q("SELECT * FROM order_item WHERE order_id = ? ORDER BY id", id),
});
/** Người khác xoá đơn NGAY TRƯỚC lô ghi của lần lưu (sau khi route đã đọc đơn còn sống): chèn dòng Thùng rác như lô xoá (thung-rac-repo.ts). */
function xoaGiuaDocVaLuu(w: W, id: string): void {
  w.chenTruocLo((stmts: { sql: string }[]) => stmts.some((s) => /\bUPDATE orders\b/.test(s.sql)), async () => {
    const at = new Date().toISOString();
    w.sqlite.prepare("INSERT INTO ord_order_trash (id, order_id, deleted_at, deleted_by, reason, created_at, created_by, updated_at, updated_by) VALUES (?, ?, ?, ?, 'Xoá giữa lúc sửa', ?, ?, ?, ?)")
      .run(crypto.randomUUID(), id, at, SUP, at, SUP, at, SUP);
  });
}
const DA_XOA = { error: { code: "da_xoa", message: CAU_DA_XOA } };

test("Trọng tâm 1: lưu nháp (PUT /api/orders/:id) khi đơn vừa bị xoá giữa lúc đọc và lúc lưu → 410 «Dữ liệu này đã bị xoá», dòng đơn không đổi", async () => {
  const w = setup();
  const d = await lap(w, A, [svc("ZB1", inDays(3))]);
  const doc = await w.call("GET", `/api/orders/${d.id}`, { as: A });
  assert.equal(doc.status, 200, doc.text);
  const truoc = chup(w, d.id);
  xoaGiuaDocVaLuu(w, d.id);
  const r = await w.call("PUT", `/api/orders/${d.id}`, {
    as: A, body: { customerName: "Khách Đổi Tên", customerPhone: "0912345678", services: [svc("ZB1", inDays(4))], expectedUpdatedAt: doc.json.order.updatedAt },
  });
  assert.equal(r.status, 410, r.text);
  assert.deepEqual(r.json, DA_XOA);
  assert.deepEqual(chup(w, d.id), truoc, "cả lô đã huỷ — không lưu một phần");
  assert.equal(w.q("SELECT count(*) AS n FROM ord_order_trash WHERE order_id = ? AND restored_at IS NULL", d.id)[0].n, 1, "đối chứng: đơn đã ở Thùng rác");
});

test("Trọng tâm 1: sửa thông tin chuyến (PUT /api/orders/:id/trip) của đơn đã xác nhận vừa bị xoá giữa lúc đọc và lúc lưu → 410, dòng đơn không đổi", async () => {
  const w = setup();
  const d = await lap(w, A, [svc("ZB1", inDays(3))]);
  assert.equal((await w.call("POST", `/api/orders/${d.id}/status`, { as: A, body: { status: "confirmed" } })).status, 200);
  const doc = await w.call("GET", `/api/orders/${d.id}`, { as: A });
  assert.equal(doc.status, 200, doc.text);
  const dv = doc.json.order.services[0];
  const truoc = chup(w, d.id);
  xoaGiuaDocVaLuu(w, d.id);
  const r = await w.call("PUT", `/api/orders/${d.id}/trip`, {
    as: A,
    body: { expectedUpdatedAt: doc.json.order.updatedAt, services: [{ id: dv.id, departDate: dv.departDate, departTime: "", pickupTime: "07:30", pickupPlace: "Khách sạn Mới", checkinDate: "", checkinTime: "", checkinPlace: "", note: "Ghi chú mới" }] },
  });
  assert.equal(r.status, 410, r.text);
  assert.deepEqual(r.json, DA_XOA);
  assert.deepEqual(chup(w, d.id), truoc, "cả lô đã huỷ — không lưu một phần");
});
