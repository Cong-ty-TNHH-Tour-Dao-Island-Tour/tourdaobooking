// ADR-0237 — «Trả lúc check-in» theo nhóm / dịch vụ: route đặt / đổi / gỡ dấu (Quản trị, Quản lý bán hàng, Toàn quyền), xem (thêm Kế toán), bản gọn cho form (mọi người lập đơn),
// và cổng đơn ở lập đơn, lưu nháp, xác nhận (chưa đặt dấu là không cho; dấu riêng thắng dấu nhóm; mọi dòng phải được cho). Route thật trên khung thử (tests/audit/xac-nhan-khung.mjs).
// Tên người, SĐT là GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { seedStaff } from "../tests/audit/harness.mjs";
import { A, ACC, ADM, PARTNER, SUP, datCo, inDays, setup, svc } from "../tests/audit/xac-nhan-khung.mjs";

const SM = "12121212-1212-4121-8121-121212121212"; // Quản lý bán hàng (luôn kèm Bán hàng)
const AT = "2026-01-01T00:00:00.000Z";
type W = ReturnType<typeof setup>;
type R = { status: number; text: string; json: any };

function dung(): W {
  const w = setup();
  seedStaff(w.sqlite, { id: SM, phone: "0900000031", name: "Quản Lý Bán", perms: ["SALES_MANAGER", "SALES"] });
  w.sqlite.prepare("INSERT INTO ctl_group (code, name, sort_order, active, created_at, updated_at) VALUES ('NDAO', 'Nhóm thử đảo', 1, 1, ?, ?)").run(AT, AT);
  w.sqlite.prepare("INSERT INTO ctl_service_group (id, service_code, group_code, seq, valid_from_at, created_at, updated_at) VALUES ('g-zb1', 'ZB1', 'NDAO', 1, ?, ?, ?)").run(AT, AT, AT);
  return w;
}
const ma = (r: R) => r.json?.error?.code;
const dat = (w: W, as: string, body: Record<string, unknown>): Promise<R> => w.call("POST", "/api/tra-luc-checkin/dich-vu", { as, body });
const go = (w: W, as: string, body: Record<string, unknown>): Promise<R> => w.call("POST", "/api/tra-luc-checkin/dich-vu/go", { as, body });
const than = (o: Record<string, unknown> = {}) => ({ customerName: "Khách Thử", customerPhone: "0912345678", services: [svc("ZB1", inDays(3))], ...o });
const lap = (w: W, as: string, o: Record<string, unknown> = {}): Promise<R> => w.call("POST", "/api/orders", { as, body: than(o) });
const nhatKy = (w: W, action: string) => w.q("SELECT staff_id, target_id, detail FROM audit_log WHERE action = ? ORDER BY rowid", action);
const dongMo = (w: W) => w.q("SELECT target_kind AS k, target_code AS c, allowed AS a FROM ord_checkin_service_rule WHERE valid_to IS NULL ORDER BY target_kind, target_code").map((r: any) => ({ ...r }));

test("quyền: Quản trị, Quản lý bán hàng, Toàn quyền đặt được; Kế toán chỉ xem; Bán hàng, Đối tác không xem, không đặt", async () => {
  const w = dung();
  for (const as of [ADM, SM, SUP]) {
    const r = await dat(w, as, { targetKind: "GROUP", targetCode: "NDAO", allowed: as !== SM });
    assert.equal(r.status, 200, `${as}: ${r.text}`);
  }
  assert.deepEqual(dongMo(w), [{ k: "GROUP", c: "NDAO", a: 1 }]);
  assert.equal((await w.call("GET", "/api/tra-luc-checkin/dich-vu", { as: ACC })).status, 200);
  assert.equal((await dat(w, ACC, { targetKind: "GROUP", targetCode: "NDAO", allowed: false })).status, 403);
  for (const as of [A, PARTNER]) {
    assert.equal((await w.call("GET", "/api/tra-luc-checkin/dich-vu", { as })).status, 403, as);
    assert.equal((await dat(w, as, { targetKind: "GROUP", targetCode: "NDAO", allowed: false })).status, 403, as);
    assert.equal((await go(w, as, { targetKind: "GROUP", targetCode: "NDAO" })).status, 403, as);
  }
  // Bản gọn cho form: người lập đơn (Bán hàng, Đối tác) đọc được, chỉ ba khoá.
  for (const as of [A, PARTNER]) {
    const f = await w.call("GET", "/api/tra-luc-checkin/dich-vu/cho-form", { as });
    assert.equal(f.status, 200, f.text);
    assert.deepEqual(f.json.dau, [{ targetKind: "GROUP", targetCode: "NDAO", allowed: true }]);
  }
});

test("đặt, đổi, gửi lại y nguyên, gỡ: nhật ký chỉ loại đích, mã, cho / không; một dòng mở; gỡ lần hai 404; đích lạ 400", async () => {
  const w = dung();
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: true })).status, 200);
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: true })).status, 200); // y nguyên ⇒ không ghi
  assert.equal((await dat(w, SM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: false })).status, 200);
  assert.deepEqual(nhatKy(w, "checkin_service_rule_set").map((x: any) => [x.staff_id, x.target_id, x.detail]), [
    [ADM, "SERVICE:ZB1", "SERVICE ZB1: chưa có dấu → cho"],
    [SM, "SERVICE:ZB1", "SERVICE ZB1: cho → không cho"],
  ]);
  assert.equal(w.q("SELECT count(*) AS n FROM ord_checkin_service_rule WHERE target_code = 'ZB1'")[0].n, 2);
  assert.deepEqual(dongMo(w), [{ k: "SERVICE", c: "ZB1", a: 0 }]);
  assert.equal((await go(w, SUP, { targetKind: "SERVICE", targetCode: "ZB1" })).status, 200);
  assert.deepEqual(dongMo(w), []);
  assert.deepEqual(nhatKy(w, "checkin_service_rule_removed").map((x: any) => x.detail), ["SERVICE ZB1: không cho → gỡ dấu"]);
  assert.equal((await go(w, SUP, { targetKind: "SERVICE", targetCode: "ZB1" })).status, 404);
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "KHONG-CO", allowed: true })).status, 400);
  assert.equal((await dat(w, ADM, { targetKind: "GROUP", targetCode: "NDAO" })).status, 400, "thiếu allowed");
});

test("lập đơn: chưa đặt dấu ⇒ 409 không tạo đơn; dấu nhóm cho ⇒ 201; dấu riêng không cho thắng nhóm ⇒ 409; đơn không chọn không bị đụng", async () => {
  const w = dung();
  const soDon = () => w.q("SELECT count(*) AS n FROM orders")[0].n;
  const truoc = soDon();
  const r0 = await lap(w, A, { traLucCheckin: true });
  assert.deepEqual([r0.status, ma(r0)], [409, "tra_luc_checkin_dich_vu_khong_cho"], r0.text);
  assert.equal(soDon(), truoc);
  assert.equal((await lap(w, A, {})).status, 201, "đơn không chọn «Trả lúc check-in» không cần dấu");
  assert.equal((await dat(w, ADM, { targetKind: "GROUP", targetCode: "NDAO", allowed: true })).status, 200);
  const r1 = await lap(w, A, { traLucCheckin: true });
  assert.equal(r1.status, 201, r1.text);
  assert.equal((await dat(w, SM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: false })).status, 200);
  const r2 = await lap(w, A, { traLucCheckin: true });
  assert.deepEqual([r2.status, ma(r2)], [409, "tra_luc_checkin_dich_vu_khong_cho"], r2.text);
});

test("đơn nháp đã chọn khi còn được, sau đó dịch vụ bị tắt ⇒ lưu nháp 409, xác nhận 409, đơn giữ nháp; bật lại ⇒ xác nhận được", async () => {
  const w = dung();
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: true })).status, 200);
  const id = (await lap(w, A, { traLucCheckin: true })).json.order.id;
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: false })).status, 200);
  const d = (await w.call("GET", `/api/orders/${id}`, { as: A })).json.order;
  const luu = await w.call("PUT", `/api/orders/${id}`, { as: A, body: than({ expectedUpdatedAt: d.updatedAt }) });
  assert.deepEqual([luu.status, ma(luu)], [409, "tra_luc_checkin_dich_vu_khong_cho"], luu.text);
  const xn = await w.xacNhanDon(id, A);
  assert.equal(xn.status, 409, xn.text);
  assert.equal(xn.json?.error?.code, "tra_luc_checkin_dich_vu_khong_cho");
  assert.equal(w.q("SELECT status FROM orders WHERE id = ?", id)[0].status, "draft");
  // Bật lại ⇒ xác nhận được, đơn giữ «Trả lúc check-in».
  assert.equal((await dat(w, SM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: true })).status, 200);
  const xn2 = await w.xacNhanDon(id, A);
  assert.equal(xn2.status, 200, xn2.text);
  assert.equal(w.q("SELECT status FROM orders WHERE id = ?", id)[0].status, "confirmed");
});

test("đơn nháp đang chọn, dịch vụ bị tắt ⇒ đổi về Thanh toán ngay thường thì lưu được", async () => {
  const w = dung();
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: true })).status, 200);
  const id = (await lap(w, A, { traLucCheckin: true })).json.order.id;
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: false })).status, 200);
  const d = (await w.call("GET", `/api/orders/${id}`, { as: A })).json.order;
  const veThuong = await w.call("PUT", `/api/orders/${id}`, { as: A, body: than({ expectedUpdatedAt: d.updatedAt, traLucCheckin: false }) });
  assert.equal(veThuong.status, 200, veThuong.text);
});

test("Gửi xác nhận (cửa không qua kiemCongXacNhan): dịch vụ chưa được bật ⇒ 409, không mở yêu cầu; bật lại ⇒ 201", async () => {
  const w = dung();
  datCo(w, "SERVICE", "ZB1", true); // ZB1 «cần xác nhận» ⇒ đơn đi đường Gửi xác nhận
  assert.equal((await dat(w, ADM, { targetKind: "GROUP", targetCode: "NDAO", allowed: true })).status, 200);
  const id = (await lap(w, A, { traLucCheckin: true })).json.order.id;
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: false })).status, 200);
  const r = await w.call("POST", `/api/orders/${id}/gui-xac-nhan`, { as: A, body: {} });
  assert.deepEqual([r.status, ma(r)], [409, "tra_luc_checkin_dich_vu_khong_cho"], r.text);
  assert.equal(w.q("SELECT count(*) AS n FROM ord_confirm_request WHERE order_id = ?", id)[0].n, 0);
  assert.equal((await go(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1" })).status, 200); // về theo nhóm (cho)
  const r2 = await w.call("POST", `/api/orders/${id}/gui-xac-nhan`, { as: A, body: {} });
  assert.equal(r2.status, 201, r2.text);
});

test("lưới cuối: trigger chặn câu xác nhận chạy tay khi dịch vụ chưa được bật", async () => {
  const w = dung();
  assert.equal((await dat(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1", allowed: true })).status, 200);
  const id = (await lap(w, A, { traLucCheckin: true })).json.order.id;
  assert.equal((await go(w, ADM, { targetKind: "SERVICE", targetCode: "ZB1" })).status, 200);
  assert.throws(() => w.sqlite.prepare("UPDATE orders SET status = 'confirmed' WHERE id = ?").run(id), /checkin_service_not_allowed:/);
});
