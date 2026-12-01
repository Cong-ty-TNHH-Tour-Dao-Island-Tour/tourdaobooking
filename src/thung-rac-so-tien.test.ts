// ADR-0165 tiêu chí nghiệm thu 1–7 (đọc bằng tên mới của ADR-0238 «Tên gọi»: Ẩn → Xoá, Hiện lại → Khôi phục, «Đơn đã ẩn» → «Đơn đã xoá») — Task 5 kế hoạch 2026-12-01, với đơn CÓ TIỀN
// do Toàn quyền xoá qua route thật. Bài quét đường đọc (tests/audit/thung-rac-quet-khung.mjs) giữ phần «không lộ» của mọi route; bài này giữ phần SỐ và LỆNH SỔ:
//   1. mọi bảng bil_* có đúng số dòng như trước; số dư từ v_bil_party_balance giống hệt;   2. kiểm dữ liệu (audit-checks) 0 vi phạm mức fail trước / sau, kể cả đơn đã giao;
//   3. «Doanh thu của tôi» và số đếm giảm đúng đơn đó;   4. Kế toán nộp, đảo được dòng của đơn đã xoá; khoản thu MỚI của khách bị CSDL từ chối (và route trả 410 rõ ràng —
//      cả «Khách đã trả bạn X» kèm khoản nộp của đại lý);   5. xoá rồi khôi phục: mọi con số như cũ;   6. tài khoản giữ quyền Đối tác thấy «Đơn đã xoá» mà không nhận mã đơn
//      lẫn id của đơn; Đối tác không mở được đơn;   7. đơn huỷ còn giữ cọc sau khi xoá vẫn ở Sổ cọc với hạn hoàn đúng.
// Tên người, SĐT là GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { CHECKS, demViPham } from "../scripts/audit-checks.mjs";
import { A, ACC, H, LAI, PARTNER, SUP, inDays, setup, svc } from "../tests/audit/xac-nhan-khung.mjs";
import { CAU_DA_XOA, CHU_DON_DA_XOA } from "./shared/thung-rac.ts";

type W = ReturnType<typeof setup>;
const LY_DO = { lyDo: "Đơn thử có tiền, xoá thử" };
const xoa = (w: W, id: string) => w.call("POST", `/api/orders/${id}/xoa`, { as: SUP, body: LY_DO });
const khoiPhuc = (w: W, id: string) => w.call("POST", `/api/orders/${id}/khoi-phuc`, { as: SUP, body: { lyDo: "Xoá nhầm, khôi phục" } });
const ok = async (p: Promise<{ status: number; text: string; json: any }>, ma: number, viec: string) => {
  const r = await p;
  assert.equal(r.status, ma, `${viec}: ${r.text}`);
  return r;
};

async function donXacNhan(w: W, ngay = inDays(3), them: Record<string, unknown> = {}): Promise<{ id: string; ma: string; tong: number }> {
  const r = await ok(w.call("POST", "/api/orders", { as: A, body: { customerName: "Khách Sổ Tiền", customerPhone: "0912345678", services: [svc("ZB1", ngay)], ...them } }), 201, "lập đơn");
  await ok(w.call("POST", `/api/orders/${r.json.order.id}/status`, { as: A, body: { status: "confirmed" } }), 200, "xác nhận");
  return { id: r.json.order.id, ma: r.json.order.orderCode, tong: Number(w.q("SELECT total FROM orders WHERE id = ?", r.json.order.id)[0].total) };
}
/** Đơn ĐÃ GIAO có tiền: ngày đi hôm nay, người phụ trách H; người lập A tự thu đủ tiền mặt (dòng giữ hộ trên A) rồi H bấm «Khách đã trả đủ». */
async function donDaGiao(w: W) {
  const d = await donXacNhan(w, inDays(0), { handlerStaffId: H });
  await ok(w.call("POST", `/api/orders/${d.id}/payments`, { as: A, body: { soTien: d.tong, hinhThuc: "CASH", nguoiThu: "toi" } }), 201, "thu đủ");
  await ok(w.call("POST", `/api/orders/${d.id}/delivered`, { as: H, body: {} }), 200, "khách đã trả đủ");
  return d;
}
/** Số dòng của MỌI bảng bil_* (danh sách lấy từ lược đồ — bảng mới không lọt) + toàn bộ view số dư. */
function anhSo(w: W) {
  const bang = (w.q("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'bil\\_%' ESCAPE '\\' ORDER BY name") as { name: string }[]).map((r) => r.name);
  assert.ok(bang.length >= 20, `chống bài rỗng: chỉ ${bang.length} bảng bil_*`);
  return {
    dem: Object.fromEntries(bang.map((t) => [t, Number(w.q(`SELECT count(*) AS n FROM "${t}"`)[0].n)])),
    soDu: w.q("SELECT * FROM v_bil_party_balance ORDER BY 1, 2"),
  };
}
function kiemDuLieu(w: W): { fail: number; loi: string[] } {
  let fail = 0;
  const loi: string[] = [];
  for (const c of CHECKS) {
    if (c.level !== "fail") continue;
    const n = demViPham(c, w.sqlite.prepare(c.sql.replace(/\s+/g, " ").trim()).all());
    fail += n;
    if (n > 0) loi.push(`${c.code}: ${n}`);
  }
  return { fail, loi };
}

test("tiêu chí 1, 2, 5: đơn ĐÃ GIAO có tiền — xoá: mọi bảng bil_* đúng số dòng, số dư v_bil_party_balance giống hệt, kiểm dữ liệu 0 vi phạm; khôi phục: mọi con số như cũ", async () => {
  const w = setup();
  // Dữ liệu khoẻ (khuôn src/audit-invariants.test.ts): tài khoản lai kiểu cũ của khung thử ĐÚNG là vi phạm R-LC-1c — không liên quan đơn — đóng dòng Đối tác của nó.
  w.sqlite.prepare("UPDATE stf_permission SET valid_to_at = valid_from_at WHERE staff_id = ? AND permission_type_code = 'PARTNER'").run(LAI);
  const d = await donDaGiao(w);
  const truoc = anhSo(w);
  assert.ok(truoc.dem.bil_debt_line > 0 && truoc.soDu.length > 0, "đơn có dòng sổ và số dư");
  const k0 = kiemDuLieu(w);
  assert.equal(k0.fail, 0, `trước khi xoá: ${k0.loi.join("; ")}`);
  const soCongNo0 = (await ok(w.call("GET", "/api/ledger", { as: ACC }), 200, "Sổ công nợ")).json.soDu;
  await ok(xoa(w, d.id), 200, "Toàn quyền xoá đơn đã giao có tiền");
  assert.deepEqual(anhSo(w), truoc, "sau khi xoá: số dòng mọi bảng bil_* và số dư không đổi");
  const k1 = kiemDuLieu(w);
  assert.equal(k1.fail, 0, `sau khi xoá: ${k1.loi.join("; ")}`);
  assert.deepEqual((await w.call("GET", "/api/ledger", { as: ACC })).json.soDu, soCongNo0, "Sổ công nợ: số dư từng bên không đổi");
  // «Sổ của tôi» của người đang giữ tiền: dòng còn nguyên, ghi «Đơn đã xoá» (nhân viên nội bộ thấy kèm mã đơn — ADR-0165 Đ3).
  const cuaToi = (await ok(w.call("GET", "/api/ledger/mine", { as: A }), 200, "Sổ của tôi")).json;
  const dong = cuaToi.dong.filter((x: { nhanDon?: string }) => x.nhanDon === CHU_DON_DA_XOA);
  assert.ok(dong.length > 0 && dong.every((x: { maDon: string | null }) => x.maDon === d.ma), "dòng của đơn đã xoá: nhãn «Đơn đã xoá» kèm mã đơn cho nhân viên nội bộ");
  await ok(khoiPhuc(w, d.id), 200, "khôi phục");
  assert.deepEqual(anhSo(w), truoc, "sau khôi phục: như cũ");
  assert.equal(kiemDuLieu(w).fail, 0);
  assert.ok(!(await w.call("GET", "/api/ledger/mine", { as: A })).text.includes(CHU_DON_DA_XOA), "khôi phục: không còn nhãn");
});

test("tiêu chí 3, 5: «Doanh thu của tôi» và số đếm giảm đúng giá trị đơn đã xoá, khớp danh sách đơn; «Còn thiếu tiền» bỏ đơn đó; khôi phục ⇒ như cũ", async () => {
  const w = setup();
  await donXacNhan(w);
  const d = await donXacNhan(w);
  await ok(w.call("POST", `/api/orders/${d.id}/payments`, { as: A, body: { soTien: 100_000, hinhThuc: "CASH", nguoiThu: "toi" } }), 201, "thu một phần");
  const doc = async () => {
    const db = (await ok(w.call("GET", "/api/orders/dashboard", { as: A }), 200, "Trang chủ")).json.revenueWeek;
    const ds = (await ok(w.call("GET", "/api/orders?limit=100", { as: A }), 200, "danh sách")).json.orders as { id: string; total: number; status: string }[];
    const thieu = (await ok(w.call("GET", "/api/ledger/unpaid-summary", { as: ACC }), 200, "Còn thiếu tiền")).json;
    return { tong: db.total as number, so: db.count as number, ds, thieu };
  };
  const truoc = await doc();
  assert.ok(truoc.so >= 2 && truoc.tong >= 2 * d.tong, "chống bài rỗng: doanh thu tuần có hai đơn");
  await ok(xoa(w, d.id), 200, "xoá");
  const sau = await doc();
  assert.equal(sau.tong, truoc.tong - d.tong, "doanh thu giảm đúng giá trị đơn");
  assert.equal(sau.so, truoc.so - 1, "số đơn giảm một");
  assert.deepEqual(sau.ds.map((o) => o.id).sort(), truoc.ds.map((o) => o.id).filter((id) => id !== d.id).sort(), "danh sách bỏ đúng đơn đó");
  assert.equal(sau.tong, sau.ds.filter((o) => o.status === "confirmed").reduce((s, o) => s + o.total, 0), "doanh thu khớp danh sách đơn sau khi lọc");
  assert.equal(sau.thieu.count, truoc.thieu.count - 1, "«Còn thiếu tiền» bỏ đơn đã xoá");
  assert.equal(sau.thieu.total, truoc.thieu.total - (d.tong - 100_000));
  await ok(khoiPhuc(w, d.id), 200, "khôi phục");
  const lai = await doc();
  assert.deepEqual([lai.tong, lai.so, lai.thieu], [truoc.tong, truoc.so, truoc.thieu], "khôi phục: mọi con số như cũ");
});

test("tiêu chí 4: Kế toán nộp (quyết toán) và đảo được dòng của đơn đã xoá; khoản thu MỚI của khách bị chặn ở CSDL (quan sát chặn thật) và route trả 410 «Dữ liệu này đã bị xoá»", async () => {
  const w = setup();
  const d = await donDaGiao(w);
  await ok(xoa(w, d.id), 200, "xoá");
  const nop = await ok(w.call("POST", "/api/ledger/settlements", { as: ACC, body: { chieu: "nop", partyId: `pty-${A}`, phanBo: [{ orderId: d.id, soTien: 100_000 }] } }), 201, "nộp trên đơn đã xoá");
  assert.ok(nop.json.ok);
  const dongNop = String(w.q("SELECT l.id FROM bil_debt_line l JOIN bil_posting p ON p.id = l.posting_id WHERE l.order_id = ? AND p.kind_code = 'SETTLEMENT'", d.id)[0].id);
  await ok(w.call("POST", "/api/ledger/adjustments", { as: ACC, body: { loai: "dao_dong", lineId: dongNop, lyDo: "ghi nhầm số tiền nộp" } }), 201, "đảo dòng nộp của đơn đã xoá");
  // Khoản thu mới của khách (đơn đã xác nhận, CHƯA giao — đơn đã giao thì máy chủ trả 409 «Khách đã trả đủ» trước): route trả 410 (máy chủ dịch lỗi CSDL) — không 500, không ghi gì.
  const c = await donXacNhan(w);
  await ok(xoa(w, c.id), 200, "xoá đơn chưa giao");
  const truoc = anhSo(w).dem;
  const thu = await w.call("POST", `/api/orders/${c.id}/payments`, { as: ACC, body: { soTien: 50_000, hinhThuc: "CASH", nguoiThu: "cong_ty" } });
  assert.equal(thu.status, 410, thu.text);
  assert.deepEqual(thu.json, { error: { code: "da_xoa", message: CAU_DA_XOA } });
  assert.deepEqual(anhSo(w).dem, truoc, "không dòng nào được ghi");
  // Lớp CSDL (không qua máy chủ): chèn thẳng một khoản thu của khách vào đơn đã xoá ⇒ trigger 0196 chặn.
  const at = new Date().toISOString();
  assert.throws(() => w.sqlite.prepare(`INSERT INTO bil_payment_receipt (id, order_id, kind_code, amount, method_code, collector_role_code, collector_party_id, stage_code, occurred_date, created_at, created_by, updated_at, updated_by)
    VALUES (?, ?, 'CUSTOMER_PAYMENT', 1000, 'CASH', 'COMPANY', (SELECT party_id FROM v_pty_owner_company), 'PREPAID', ?, ?, ?, ?, ?)`).run(crypto.randomUUID(), c.id, at.slice(0, 10), at, ACC, at, ACC), /da_xoa/);
});

test("tiêu chí 4 (khoản nộp của đại lý): «Đã chuyển tiền» kèm «Khách đã trả bạn X ₫» trên đơn đã xoá ⇒ 410 «Dữ liệu này đã bị xoá» (CSDL chặn khoản thu mới của khách trong cùng lô), không ghi gì", async () => {
  const w = setup();
  const ct = String(w.q("SELECT party_id FROM v_pty_owner_company LIMIT 1")[0].party_id);
  await ok(w.call("PUT", `/api/parties/${ct}/tai-khoan-nhan-tien`, { as: SUP, body: { maNganHang: "VCB", soTaiKhoan: "0011001234567", chuTaiKhoan: "CONG TY TNHH TOUR DAO", truocDo: null } }), 200, "tài khoản nhận tiền");
  await ok(w.call("POST", "/api/pricing/hoa-hong", { as: ACC, body: { doiTuong: { loai: "VAI", code: "TRAVEL_AGENCY" }, phamVi: "ALL", kieu: "PER_PAX", moiKhach: 100_000, tuNgay: "2026-01-01" } }), 201, "mức hoa hồng");
  const r = await ok(w.call("POST", "/api/orders", { as: PARTNER, body: { customerName: "Khách Thử", customerPhone: "0912345678", services: [svc("ZA1", inDays(3))], paymentTerm: "PREPAID" } }), 201, "đại lý lập đơn");
  const id = r.json.order.id as string;
  await ok(w.call("POST", `/api/orders/${id}/gui-don`, { as: PARTNER, body: {} }), 200, "gửi đơn");
  const phieu = (await ok(w.call("GET", `/api/orders/${id}/cong-no-dai-ly`, { as: PARTNER }), 200, "phiếu công nợ")).json.phieu;
  assert.ok(phieu.nop.khachDaTra > 0, "chống bài rỗng: phiếu mời khai «Khách đã trả bạn X»");
  await ok(xoa(w, id), 200, "xoá");
  const truoc = anhSo(w).dem;
  const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, 7, 7, 7]);
  const n = await w.call("POST", `/api/orders/${id}/khoan-nop`, {
    as: PARTNER, body: { soTien: phieu.nop.tran, ngayChuyen: new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10), khachDaTra: phieu.nop.khachDaTra, bienLai: { noiDung: Buffer.from(PNG).toString("base64") } },
  });
  assert.equal(n.status, 410, n.text);
  assert.deepEqual(n.json, { error: { code: "da_xoa", message: CAU_DA_XOA } });
  assert.deepEqual(anhSo(w).dem, truoc, "không khoản nộp, không khoản thu, không ảnh");
  assert.equal(w.r2BienLai.soLan.put, 0, "không đặt ảnh vào kho");
  // Phiếu công nợ của đơn đã xoá: 410 với chính đại lý (từng mở được), không tên khách.
  const p2 = await w.call("GET", `/api/orders/${id}/cong-no-dai-ly`, { as: PARTNER });
  assert.deepEqual([p2.status, p2.json], [410, { error: { code: "da_xoa", message: CAU_DA_XOA } }]);
});

test("tiêu chí 6: tài khoản giữ quyền Đối tác (kể cả tài khoản lai) thấy «Đơn đã xoá» ở «Sổ của tôi» mà không nhận mã đơn lẫn id đơn; Đối tác không mở được đơn đã xoá", async () => {
  const w = setup();
  const d = await donXacNhan(w);
  // Kế toán ghi người thu là tài khoản lai Bán hàng + Đối tác ⇒ dòng giữ hộ trên hồ sơ của họ (ghế Đối tác thuần không có «Sổ của tôi» — ô ledger.view của Đối tác là none).
  await ok(w.call("POST", `/api/orders/${d.id}/payments`, { as: ACC, body: { soTien: 100_000, hinhThuc: "CASH", nguoiThu: { partyId: `pty-${LAI}` } } }), 201, "thu hộ bởi tài khoản lai");
  const s0 = (await ok(w.call("GET", "/api/ledger/mine", { as: LAI }), 200, "Sổ của tôi (lai)")).text;
  assert.ok(s0.includes(d.ma), "chống bài rỗng: trước khi xoá dòng mang mã đơn");
  await ok(xoa(w, d.id), 200, "xoá");
  const s1 = await ok(w.call("GET", "/api/ledger/mine", { as: LAI }), 200, "Sổ của tôi (lai) sau khi xoá");
  assert.ok(s1.text.includes(CHU_DON_DA_XOA), "dòng ghi «Đơn đã xoá»");
  assert.ok(!s1.text.includes(d.ma) && !s1.text.includes(d.ma.replaceAll("-", "")) && !s1.text.toLowerCase().includes(d.id), "không mã đơn, không id đơn — kể cả trong dữ liệu máy chủ trả về");
  assert.equal(s1.json.dangGiu, JSON.parse(s0).dangGiu, "số đang giữ không đổi");
  assert.equal((await w.call("GET", "/api/ledger/mine", { as: PARTNER })).status, 403, "Đối tác thuần: không có «Sổ của tôi» (như trước)");
  for (const as of [PARTNER, LAI]) {
    const r = await w.call("GET", `/api/orders/${d.id}`, { as });
    assert.ok([403, 404, 410].includes(r.status), `${as}: không mở được đơn đã xoá (${r.status})`);
    assert.ok(!r.text.includes(d.ma) && !r.text.includes("Khách Sổ Tiền"), `${as}: không nội dung đơn`);
  }
});

test("tiêu chí 7: đơn huỷ còn giữ cọc, sau khi xoá vẫn ở Sổ cọc với số còn giữ và hạn hoàn tiền đúng, ghi «Đơn đã xoá»; ô đếm không đổi", async () => {
  const w = setup();
  const d = await donXacNhan(w);
  await ok(w.call("POST", `/api/orders/${d.id}/payments`, { as: A, body: { soTien: 150_000, hinhThuc: "CASH", nguoiThu: "toi" } }), 201, "thu cọc");
  await ok(w.call("POST", `/api/orders/${d.id}/status`, { as: A, body: { status: "cancelled", lyDo: "KHACH_DOI_Y" } }), 200, "huỷ");
  const doc = async () => (await ok(w.call("GET", "/api/ledger/coc", { as: ACC }), 200, "Sổ cọc")).json;
  const dem = async () => (await ok(w.call("GET", "/api/ledger/coc/dem", { as: ACC }), 200, "ô đếm")).json;
  const truoc = (await doc()).donHuyGiuCoc.find((x: { orderId: string }) => x.orderId === d.id);
  assert.ok(truoc && truoc.conGiu === 150_000 && truoc.han, "chống bài rỗng: đơn huỷ giữ cọc có trong Sổ cọc");
  const dem0 = await dem();
  await ok(xoa(w, d.id), 200, "xoá đơn huỷ còn giữ cọc");
  const sau = (await doc()).donHuyGiuCoc.find((x: { orderId: string }) => x.orderId === d.id);
  assert.deepEqual(sau, { ...truoc, nhanDon: CHU_DON_DA_XOA }, "dòng giữ nguyên (còn giữ, hạn hoàn), thêm nhãn «Đơn đã xoá»");
  assert.deepEqual(await dem(), dem0, "ô đếm của Sổ cọc không đổi");
});
