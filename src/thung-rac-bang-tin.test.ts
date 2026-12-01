// ADR-0238 Đ1 + ADR-0164 Đ3 («thông báo» không nói về đơn đã xoá) — Task 5 kế hoạch 2026-12-01: «Bảng tin» KHÔNG phát sự kiện của đơn đã xoá. Mọi lệnh ghi lên đơn đã xoá
// bị trigger 0196 chặn, trừ các lệnh SỔ của ADR-0165 Đ3 (nộp, quyết toán, đảo, cọc, dấu nhập phần mềm kế toán…) — những lệnh đó vẫn gọi `baoThayDoi` của gốc lắp ráp. Gốc lắp
// ráp lọc ở đó (bangtin hạng KHONG_DB, không đọc CSDL): đơn đang ở Thùng rác ⇒ không sự kiện, không báo đẩy (sự kiện mang mã đơn tới người lập / phụ trách).
// Lệnh Xoá KHÔNG phát sự kiện nào (ADR-0165 Đ4, ADR-0238 Đ6 «Không gửi tin cho ai khi có lần xoá») — bài thứ hai ghim điều đó.
// Khung thử không có trạm BANG_TIN: bài gắn một trạm GIẢ ghi lại mọi lời phát (khuôn src/modules/bangtin/bat-tay.test.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { A, ACC, SUP, inDays, setup, svc } from "../tests/audit/xac-nhan-khung.mjs";

type W = ReturnType<typeof setup>;
type Phat = { suKien: { orderId?: string; maDon?: string; thayDoi?: string }; nhan: string[] };

/** Gắn trạm Bảng tin GIẢ vào env của khung thử: ghi mọi lời phát (và đóng cửa — đăng nhập có thể gọi). */
function tramGia(w: W): Phat[] {
  const phat: Phat[] = [];
  (w.env as Record<string, unknown>).BANG_TIN = {
    getByName: () => ({ phat: async (suKien: Phat["suKien"], nhan: string[]) => void phat.push({ suKien, nhan }), dongCua: async () => {} }),
  };
  return phat;
}

async function donDaXacNhan(w: W): Promise<{ id: string; ma: string }> {
  const r = await w.call("POST", "/api/orders", { as: A, body: { customerName: "Khách Bảng Tin", customerPhone: "0912345678", services: [svc("ZB1", inDays(3))] } });
  assert.equal(r.status, 201, r.text);
  assert.equal((await w.call("POST", `/api/orders/${r.json.order.id}/status`, { as: A, body: { status: "confirmed" } })).status, 200);
  return { id: r.json.order.id, ma: r.json.order.orderCode };
}
const danhDauNhap = (w: W, id: string) => w.call("POST", `/api/orders/${id}/nhap-ke-toan`, { as: ACC, body: { daNhap: true, truocDo: null } });

test("Bảng tin: lệnh sổ trên đơn ĐÃ XOÁ (Kế toán đánh dấu đã nhập phần mềm kế toán — ADR-0165 Đ3, vẫn chạy) không phát sự kiện nào; cùng lệnh trên đơn còn sống phát đúng một", async () => {
  const w = setup();
  const song = await donDaXacNhan(w);
  const xoa = await donDaXacNhan(w);
  assert.equal((await w.call("POST", `/api/orders/${xoa.id}/xoa`, { as: SUP, body: { lyDo: "Nhập trùng đơn" } })).status, 200);
  await w.choNen();
  const phat = tramGia(w);
  const r = await danhDauNhap(w, xoa.id);
  assert.equal(r.status, 200, `lệnh sổ vẫn chạy trên đơn đã xoá (ADR-0165 Đ3): ${r.text}`);
  assert.equal(r.json.doi, true, "lệnh có ghi (nếu không ghi thì route không gọi baoThayDoi — bài rỗng nghĩa)");
  await w.choNen();
  assert.deepEqual(phat, [], "không sự kiện nào của đơn đã xoá");
  // Đối chứng: đơn còn sống ⇒ đúng một sự kiện mang mã đơn (trạm giả nhận được lời phát thật).
  assert.equal((await danhDauNhap(w, song.id)).status, 200);
  await w.choNen();
  assert.deepEqual(phat.map((p) => [p.suKien.orderId, p.suKien.maDon, p.suKien.thayDoi]), [[song.id, song.ma, "tien"]]);
});

test("Bảng tin: lệnh Xoá không phát sự kiện nào (ADR-0165 Đ4 — không gửi tin cho ai khi có lần xoá)", async () => {
  const w = setup();
  const d = await donDaXacNhan(w);
  await w.choNen();
  const phat = tramGia(w);
  assert.equal((await w.call("POST", `/api/orders/${d.id}/xoa`, { as: SUP, body: { lyDo: "Nhập trùng đơn" } })).status, 200);
  await w.choNen();
  assert.deepEqual(phat, []);
});
