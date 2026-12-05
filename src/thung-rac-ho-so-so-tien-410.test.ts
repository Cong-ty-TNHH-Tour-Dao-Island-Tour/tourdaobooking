// ADR-0238 Phần 2, ruling 38/39 (chủ chọn T2-A) — bài CHẠY THẬT 410 cho các lệnh sổ tiền đã gắn cổng `chanGhiHoSoDaXoa` mà trước đó chỉ có bài quét tĩnh canh
// (kiểm độc lập N3: «cổng gắn SAI bên» không bài nào bắt). Mỗi lệnh hai ca trên cùng một thế giới dựng bằng route thật (khuôn src/thung-rac-so-tien.test.ts):
//   (1) ĐÚNG bên mà dòng tiền mới sẽ trỏ tới ở Thùng rác ⇒ 410 `da_xoa` (câu đã chốt), số dòng MỌI bảng bil_* trước = sau, không dòng nhật ký mới của đơn;
//   (2) ĐỐI CHỨNG: bên KHÁC (một hồ sơ không dính lệnh) ở Thùng rác ⇒ lệnh chạy như cũ — để cổng lấy sai bên (lấy bên kia, bỏ bên này) làm bài đỏ.
// Cách đưa hồ sơ vào Thùng rác: thử lệnh Xoá thật `POST /api/parties/:id/xoa` (Toàn quyền); nếu lệnh Xoá chặn (hồ sơ còn tiền giữ / khoản chờ / việc dở — chính là trạng thái
// «dữ liệu đua» mà cổng canh) thì đặt dòng Thùng rác bằng tay như các bài sẵn có (src/modules/billing/phan-dinh-vong-2.test.ts, ruling 39). Hồ sơ nào đi đường nào ghi ở `DUONG`.
// Tên người, SĐT là GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { A, ACC, ADM, H, PARTNER, SUP, inDays, setup, svc } from "../tests/audit/xac-nhan-khung.mjs";
import { CAU_DA_XOA } from "./shared/thung-rac.ts";

type W = ReturnType<typeof setup>;
type Ket = { status: number; text: string; json: any };
const ok = async (p: Promise<Ket>, ma: number, viec: string): Promise<Ket> => {
  const r = await p;
  assert.equal(r.status, ma, `${viec}: ${r.text}`);
  return r;
};
const hs = (id: string) => `pty-${id}`;
const congTy = (w: W): string => String(w.q("SELECT party_id FROM v_pty_owner_company")[0].party_id);
const homNayVn = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, 7, 7, 7]);
const khoanThu = (w: W, id: string): string => String(w.q("SELECT id FROM bil_payment_receipt WHERE order_id = ? AND reverses_id IS NULL AND kind_code = 'CUSTOMER_PAYMENT' ORDER BY rowid DESC LIMIT 1", id)[0].id);

async function donXacNhan(w: W, ngay = inDays(3), them: Record<string, unknown> = {}): Promise<{ id: string; tong: number; ma: string }> {
  const r = await ok(w.call("POST", "/api/orders", { as: A, body: { customerName: "Khách Sổ Tiền", customerPhone: "0912345678", services: [svc("ZB1", ngay)], ...them } }), 201, "lập đơn");
  await ok(w.call("POST", `/api/orders/${r.json.order.id}/status`, { as: A, body: { status: "confirmed" } }), 200, "xác nhận");
  return { id: r.json.order.id, ma: r.json.order.orderCode, tong: Number(w.q("SELECT total FROM orders WHERE id = ?", r.json.order.id)[0].total) };
}
async function nenDaiLy(w: W) {
  await ok(w.call("PUT", `/api/parties/${congTy(w)}/tai-khoan-nhan-tien`, { as: SUP, body: { maNganHang: "VCB", soTaiKhoan: "0011001234567", chuTaiKhoan: "CONG TY TNHH TOUR DAO", truocDo: null } }), 200, "tài khoản nhận tiền");
  await ok(w.call("POST", "/api/pricing/hoa-hong", { as: ACC, body: { doiTuong: { loai: "VAI", code: "TRAVEL_AGENCY" }, phamVi: "ALL", kieu: "PER_PAX", moiKhach: 50_000, tuNgay: "2026-01-01" } }), 201, "mức hoa hồng");
}
/** Người lập A tự thu `so` tiền mặt (dòng giữ hộ trên A). */
const aGiuTien = (w: W, id: string, so: number) => ok(w.call("POST", `/api/orders/${id}/payments`, { as: A, body: { soTien: so, hinhThuc: "CASH", nguoiThu: "toi" } }), 201, "người lập thu");
const congTyThu = (w: W, id: string, so: number) => ok(w.call("POST", `/api/orders/${id}/payments`, { as: ACC, body: { soTien: so, hinhThuc: "CASH", nguoiThu: "cong_ty" } }), 201, "công ty thu");
async function donHuyGiuCoc(w: W) {
  const d = await donXacNhan(w);
  await aGiuTien(w, d.id, 200_000);
  await ok(w.call("POST", `/api/orders/${d.id}/status`, { as: A, body: { status: "cancelled", lyDo: "KHACH_DOI_Y" } }), 200, "huỷ");
  return d;
}
async function donCoKhoanNop(w: W) {
  await nenDaiLy(w);
  const r = await ok(w.call("POST", "/api/orders", { as: PARTNER, body: { customerName: "Khách Thử", customerPhone: "0912345678", services: [svc("ZA1", inDays(3))], paymentTerm: "PREPAID" } }), 201, "đại lý lập đơn");
  const id = r.json.order.id as string;
  await ok(w.call("POST", `/api/orders/${id}/gui-don`, { as: PARTNER, body: {} }), 200, "gửi đơn");
  const phieu = (await ok(w.call("GET", `/api/orders/${id}/cong-no-dai-ly`, { as: PARTNER }), 200, "phiếu công nợ")).json.phieu;
  await ok(w.call("POST", `/api/orders/${id}/khoan-nop`, { as: PARTNER, body: { soTien: phieu.nop.tran, ngayChuyen: homNayVn(), khachDaTra: phieu.nop.khachDaTra, bienLai: { noiDung: Buffer.from(PNG).toString("base64") } } }), 201, "khoản nộp");
  const nop = w.q("SELECT id, amount FROM bil_agent_remittance WHERE order_id = ?", id)[0] as { id: string; amount: number };
  return { id, x: { nop: nop.id, soTien: nop.amount } };
}

/** Số dòng của MỌI bảng bil_* (danh sách lấy từ lược đồ — bảng mới không lọt). */
function demBil(w: W): Record<string, number> {
  const bang = (w.q("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'bil\\_%' ESCAPE '\\' ORDER BY name") as { name: string }[]).map((r) => r.name);
  assert.ok(bang.length >= 20, `chống bài rỗng: chỉ ${bang.length} bảng bil_*`);
  return Object.fromEntries(bang.map((t) => [t, Number(w.q(`SELECT count(*) AS n FROM "${t}"`)[0].n)]));
}
/** Hồ sơ vào Thùng rác: lệnh Xoá thật nếu được; bị chặn thì đặt dòng tay. Trả đường đã đi. */
const DUONG: Record<string, "xoa-that" | "dong-tay"> = {};
async function vaoThungRac(w: W, partyId: string, tenCa: string): Promise<void> {
  const mastId = partyId.replace(/^pty-/, "");
  const r = await w.call("POST", `/api/parties/${partyId}/xoa`, { as: SUP, body: { lyDo: "Xoá thử để canh cổng sổ tiền" } });
  if (r.status === 200) { DUONG[`${tenCa}:${mastId}`] = "xoa-that"; return; }
  w.sqlite.prepare("INSERT INTO pty_party_trash (id, party_id, nguon, deleted_at, deleted_by, created_at, created_by, updated_at, updated_by) VALUES (?, ?, 'HO_SO', ?, ?, ?, ?, ?, ?)")
    .run(`tay-${tenCa}-${partyId}`.slice(0, 60) + Math.random().toString(16).slice(2, 10), partyId, new Date().toISOString(), SUP, "2026-09-01T00:00:00.000Z", SUP, "2026-09-01T00:00:00.000Z", SUP);
  DUONG[`${tenCa}:${mastId}`] = "dong-tay";
}

type Ca = {
  ten: string;
  truoc: (w: W) => Promise<{ id: string; x?: any }>;
  lam: (w: W, id: string, x: any) => Promise<Ket>;
  /** Hồ sơ mà dòng tiền mới trỏ tới (đưa vào Thùng rác ⇒ 410). */
  ben: (w: W) => string;
  /** Hồ sơ KHÁC, không dính lệnh (đưa vào Thùng rác ⇒ lệnh chạy như cũ). */
  khac: (w: W) => string;
  mong: 200 | 201;
};
const CA: Ca[] = [
  {
    ten: "xác nhận «Công ty đã nhận» (đại lý khai «Công ty thu» còn giữ hộ)",
    truoc: async (w) => {
      await nenDaiLy(w);
      const r = await ok(w.call("POST", "/api/orders", { as: PARTNER, body: { customerName: "Khách Thử", customerPhone: "0912345678", services: [svc("ZA1", inDays(3))], paymentTerm: "PREPAID" } }), 201, "đại lý lập đơn");
      const id = r.json.order.id as string;
      await ok(w.call("POST", `/api/orders/${id}/gui-don`, { as: PARTNER, body: {} }), 200, "gửi đơn");
      await ok(w.call("POST", `/api/orders/${id}/payments`, { as: PARTNER, body: { soTien: 300_000, hinhThuc: "CASH", nguoiThu: "cong_ty" } }), 201, "đại lý khai công ty thu");
      return { id, x: khoanThu(w, id) };
    },
    lam: (w, _id, rc) => w.call("POST", `/api/ledger/company-receipts/${rc}/confirm`, { as: ACC, body: {} }),
    ben: () => hs(PARTNER), khac: () => hs(A), mong: 200,
  },
  {
    ten: "xác nhận «Bên kia đã nhận» (người thu của khoản khai)",
    truoc: async (w) => {
      await nenDaiLy(w);
      const d = await donXacNhan(w, inDays(3), { bookerPartyId: hs(PARTNER) });
      await ok(w.call("POST", `/api/orders/${d.id}/payments`, { as: A, body: { soTien: 100_000, hinhThuc: "CASH", nguoiThu: "ben_dat" } }), 201, "khai khách trả bên đặt");
      return { id: d.id, x: khoanThu(w, d.id) };
    },
    lam: (w, _id, rc) => w.call("POST", `/api/ledger/counterparty-receipts/${rc}/confirm`, { as: ACC, body: {} }),
    ben: () => hs(PARTNER), khac: () => hs(A), mong: 200,
  },
  {
    ten: "xác nhận khoản nộp của đại lý (đại lý của khoản nộp)",
    truoc: donCoKhoanNop,
    lam: (w, id, k) => w.call("POST", `/api/orders/${id}/khoan-nop/${k.nop}/xac-nhan`, { as: ACC, body: { maGiaoDich: "NOPXOA0001", soThucChuyen: k.soTien } }),
    ben: () => hs(PARTNER), khac: () => hs(A), mong: 200,
  },
  {
    ten: "quyết toán «nộp về công ty» (bên của thân)",
    truoc: async (w) => { const d = await donXacNhan(w); await aGiuTien(w, d.id, 200_000); return d; },
    lam: (w, id) => w.call("POST", "/api/ledger/settlements", { as: ACC, body: { chieu: "nop", partyId: hs(A), phanBo: [{ orderId: id, soTien: 100_000 }] } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "hoàn khách (người trả của thân)",
    truoc: async (w) => { const d = await donXacNhan(w); await aGiuTien(w, d.id, d.tong); return d; },
    lam: (w, id) => w.call("POST", "/api/ledger/refunds", { as: ACC, body: { orderId: id, soTien: 100_000, hinhThuc: "CASH", nguoiTra: { partyId: hs(A) } } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "chi hoàn cọc (người trả của thân)",
    truoc: async (w) => {
      const d = await donHuyGiuCoc(w);
      return { id: d.id, x: (await ok(w.call("POST", `/api/orders/${d.id}/coc/duyet`, { as: SUP, body: { loai: "hoan", soTien: 100_000, lyDo: "Khách xin hoàn một phần cọc" } }), 201, "duyệt")).json.duyetId };
    },
    lam: (w, id, duyet) => w.call("POST", `/api/orders/${id}/coc/chi`, { as: ACC, body: { duyetId: duyet, soTien: 100_000, hinhThuc: "CASH", nguoiTra: { partyId: hs(A) }, ngayPhatSinh: homNayVn() } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "chuyển cọc sang đơn khác (người đang cầm tiền)",
    truoc: async (w) => {
      const d = await donHuyGiuCoc(w);
      const nhan = await donXacNhan(w);
      return { id: d.id, x: (await ok(w.call("POST", `/api/orders/${d.id}/coc/duyet`, { as: ADM, body: { loai: "chuyen", soTien: 100_000, lyDo: "Lập lại đơn cho khách", donNhan: nhan.ma } }), 201, "duyệt chuyển")).json.duyetId };
    },
    lam: async (w, id, duyet) => {
      return w.call("POST", `/api/orders/${id}/coc/chuyen`, { as: ACC, body: { duyetId: duyet, soTien: 100_000, ngayPhatSinh: homNayVn(), nguoiGiu: { partyId: hs(A) } } });
    },
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "thay khoản thu — người thu của khoản CŨ bị đảo",
    truoc: async (w) => { const d = await donXacNhan(w); await aGiuTien(w, d.id, 300_000); return { id: d.id, x: khoanThu(w, d.id) }; },
    lam: (w, id, rc) => w.call("POST", "/api/ledger/receipt-replacements", { as: ACC, body: { orderId: id, cu: [rc], moi: [{ soTien: 250_000, hinhThuc: "CASH", nguoiThu: "cong_ty" }], lyDo: "khách đưa thiếu, sửa lại cho đúng" } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "thay khoản thu — người thu của khoản MỚI",
    truoc: async (w) => { const d = await donXacNhan(w); await congTyThu(w, d.id, 300_000); return { id: d.id, x: khoanThu(w, d.id) }; },
    lam: (w, id, rc) => w.call("POST", "/api/ledger/receipt-replacements", { as: ACC, body: { orderId: id, cu: [rc], moi: [{ soTien: 250_000, hinhThuc: "CASH", nguoiThu: { partyId: hs(A) } }], lyDo: "khách đưa thiếu, người lập thu hộ" } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "điều chỉnh «dieu_chinh» (bên nợ của thân)",
    truoc: async (w) => donXacNhan(w),
    lam: (w, id) => w.call("POST", "/api/ledger/adjustments", { as: ACC, body: { loai: "dieu_chinh", orderId: id, benNo: hs(A), benDuocNo: congTy(w), soTien: 100_000, loaiDong: "HELD", lyDo: "nhân viên giữ hộ tiền khách đưa" } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "điều chỉnh «dao_lan_thu» (người thu của khoản bị huỷ)",
    truoc: async (w) => { const d = await donXacNhan(w); await aGiuTien(w, d.id, 100_000); return { id: d.id, x: khoanThu(w, d.id) }; },
    lam: (w, _id, rc) => w.call("POST", "/api/ledger/adjustments", { as: ACC, body: { loai: "dao_lan_thu", receiptId: rc, lyDo: "ghi nhầm số tiền khách đưa" } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
  {
    ten: "điều chỉnh «dao_dong» (hai bên của dòng gốc)",
    truoc: async (w) => {
      const d = await donXacNhan(w);
      await aGiuTien(w, d.id, 200_000);
      await ok(w.call("POST", "/api/ledger/settlements", { as: ACC, body: { chieu: "nop", partyId: hs(A), phanBo: [{ orderId: d.id, soTien: 100_000 }] } }), 201, "nộp");
      return { id: d.id, x: String(w.q("SELECT id FROM bil_debt_line WHERE order_id = ? AND kind_code = 'SETTLEMENT' AND reverses_line_id IS NULL", d.id)[0].id) };
    },
    lam: (w, _id, dong) => w.call("POST", "/api/ledger/adjustments", { as: ACC, body: { loai: "dao_dong", lineId: dong, lyDo: "ghi nhầm lần nộp" } }),
    ben: () => hs(A), khac: () => hs(H), mong: 201,
  },
];

for (const c of CA) {
  test(`T2-A chạy thật — ${c.ten}: bên của dòng tiền mới ở Thùng rác ⇒ 410 «da_xoa», bil_* trước = sau; bên khác ở Thùng rác ⇒ lệnh chạy như cũ`, async () => {
    // Ca 1: ĐÚNG bên.
    const w = setup();
    const t = await c.truoc(w);
    const ben = c.ben(w);
    await vaoThungRac(w, ben, c.ten);
    assert.equal(Number(w.q("SELECT count(*) AS n FROM v_pty_party_trash WHERE party_id = ?", ben)[0].n), 1, "chống bài rỗng: bên đã ở Thùng rác");
    const truoc = demBil(w);
    const nhatKy = () => Number(w.q("SELECT count(*) AS n FROM audit_log WHERE order_id = ?", t.id)[0].n);
    const nk0 = nhatKy();
    const r = await c.lam(w, t.id, t.x);
    assert.equal(r.status, 410, r.text);
    assert.deepEqual(r.json, { error: { code: "da_xoa", message: CAU_DA_XOA } }, "410 câu đã chốt, không lỗi thô");
    assert.deepEqual(demBil(w), truoc, "bị chặn thì không ghi dòng nào ở bil_*");
    assert.equal(nhatKy(), nk0, "không dòng nhật ký mới của đơn");
    // Ca 2: đối chứng — hồ sơ KHÁC ở Thùng rác.
    const w2 = setup();
    const t2 = await c.truoc(w2);
    const khac = c.khac(w2);
    assert.notEqual(khac, c.ben(w2));
    await vaoThungRac(w2, khac, c.ten);
    assert.equal(Number(w2.q("SELECT count(*) AS n FROM v_pty_party_trash WHERE party_id = ?", khac)[0].n), 1, "chống bài rỗng: bên khác đã ở Thùng rác");
    const truoc2 = demBil(w2);
    const r2 = await c.lam(w2, t2.id, t2.x);
    assert.equal(r2.status, c.mong, `đối chứng: ${r2.text}`);
    const sau2 = demBil(w2);
    assert.ok(Object.keys(sau2).some((k) => sau2[k] !== truoc2[k]), "đối chứng: lệnh có ghi (chống bài rỗng)");
    if (process.env.IN_DUONG) console.log(c.ten, JSON.stringify(Object.entries(DUONG).filter(([k]) => k.startsWith(c.ten))));
  });
}
