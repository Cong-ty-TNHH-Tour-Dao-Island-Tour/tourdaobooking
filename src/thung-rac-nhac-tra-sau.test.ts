// ADR-0238 Đ1 + ADR-0164 Đ3 («tác vụ tự động chạy theo lịch» không nói về đơn đã xoá) — Task 5 kế hoạch 2026-12-01: Cron nhắc hạn Trả sau BỎ QUA đơn đã xoá TRƯỚC khi ghi tin.
// Trigger 0196 chặn dòng `bil_credit_reminder` của đơn đã xoá: thiếu bước bỏ qua thì lô của đơn đó ném lỗi giữa vòng, cả lượt dừng (đơn còn sống sau nó không được nhắc) và gốc
// lắp ráp gửi thư báo lỗi việc định giờ. Số nợ Trả sau vẫn tính đơn đã xoá (chủ chọn C2) — bài chỉ nói về TIN NHẮC.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { app, seedStaff } from "../tests/audit/harness.mjs";
import { tacNhan } from "./shared/permissions.ts";
import { A, SUP, inDays, setup, svc } from "../tests/audit/xac-nhan-khung.mjs";

const DT = "88888888-8888-4888-8888-888888888801";
const BEN = `pty-${DT}`;
type W = ReturnType<typeof setup>;
const congGio = (iso: string, gio: number) => new Date(Date.parse(iso) + gio * 3_600_000).toISOString();

async function donTraSau(w: W, ngay: number): Promise<string> {
  const r = await w.call("POST", "/api/orders", { as: A, body: { customerName: "Khách Nhắc Hạn", customerPhone: "0912345678", bookerPartyId: BEN, paymentTerm: "CREDIT", services: [svc("ZB1", inDays(ngay))] } });
  assert.equal(r.status, 201, r.text);
  const xn = await w.call("POST", `/api/orders/${r.json.order.id}/status`, { as: A, body: { status: "confirmed" } });
  assert.equal(xn.status, 200, xn.text);
  return r.json.order.id;
}

test("Cron nhắc hạn Trả sau: một đơn đã xoá + một đơn còn sống cùng quá hạn ⇒ lượt chạy KHÔNG ném, ghi tin của đơn còn sống, không tin nào của đơn đã xoá", async () => {
  const w = setup();
  seedStaff(w.sqlite, { id: DT, phone: "0900000021", name: "Đối Tác Hưởng", perms: ["PARTNER"] });
  assert.equal((await w.call("POST", "/api/tra-sau/han-muc", { as: SUP, body: { partyId: BEN, hanMuc: 10_000_000, gioTra: 36, gioAnHan: 12, lyDo: "thử" } })).status, 201);
  // Đơn sẽ xoá đứng TRƯỚC trong vòng (hạn sớm hơn — câu đọc xếp theo hạn trả): trước khi sửa, lô của nó ném và đơn còn sống phía sau không bao giờ được nhắc.
  const xoa = await donTraSau(w, 2);
  const song = await donTraSau(w, 3);
  const han = (id: string) => w.q("SELECT credit_due_at AS h FROM orders WHERE id = ?", id)[0].h as string;
  assert.ok(han(xoa) < han(song), "đơn sẽ xoá có hạn sớm hơn");
  const r = await w.call("POST", `/api/orders/${xoa}/xoa`, { as: SUP, body: { lyDo: "Nhập trùng đơn" } });
  assert.equal(r.status, 200, r.text);
  const bayGio = congGio(han(song), 1); // cả hai đơn đã quá hạn trả
  const so = await app.nhacHanTraSau(w.env.DB, tacNhan("NHAC_HAN_TRA_SAU"), bayGio);
  assert.equal(so, 1, "đúng một tin (đơn còn sống)");
  assert.deepEqual(w.q("SELECT order_id FROM bil_credit_reminder").map((x: { order_id: string }) => x.order_id), [song], "sổ nhắc chỉ có đơn còn sống");
  assert.equal(w.q("SELECT count(*) AS n FROM audit_log WHERE order_id = ? AND action IN ('credit_due_soon_reminded', 'credit_overdue_reminded')", xoa)[0].n, 0, "không dòng tin nào của đơn đã xoá");
  // Khôi phục ⇒ lượt sau nhắc lại đơn đó như cũ (bỏ qua là lọc lúc đọc, không ghi gì).
  const kp = await w.call("POST", `/api/orders/${xoa}/khoi-phuc`, { as: SUP, body: { lyDo: "Xoá nhầm, khôi phục" } });
  assert.equal(kp.status, 200, kp.text);
  assert.equal(await app.nhacHanTraSau(w.env.DB, tacNhan("NHAC_HAN_TRA_SAU"), congGio(bayGio, 1)), 1, "đơn đã khôi phục được nhắc");
});
