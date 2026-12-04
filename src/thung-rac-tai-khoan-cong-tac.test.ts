// ADR-0238 Phần 2 Task 3 Bước 0 — tài khoản ở «Thùng rác» KHÔNG vướng công tắc «Quyền xoá» theo vai (ADR-0240). Route Xoá chưa có, nên gieo trạng thái «đã xoá» như lô Xoá sẽ làm
// (dòng mở stf_staff_trash + staff.active = 0; cùng cách gieo của tests/audit/thung-rac-ho-so-khung.mjs). Một chỗ sửa: CHON_TAI_KHOAN_TU (staff/repository.ts) cho L2, L3, câu chốt L6; và bất biến R-STF-XOA-2.
// Trigger xoa_tk_stf_permission (migration 0198) chặn CHÈN stf_permission cho tài khoản ở Thùng rác ⇒ không bỏ qua thì bật công tắc làm cả lô đổ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { world, seedStaff } from "../tests/audit/harness.mjs";

interface Check { code: string; sql: string; level: string; mode?: "rows"; dem?: (rows: unknown[]) => number }
const { CHECKS, demViPham } = (await import(new URL("../scripts/audit-checks.mjs", import.meta.url).href)) as { CHECKS: Check[]; demViPham: (c: Check, rows: unknown[]) => number };

const TQ = "0e238000-0000-4000-8000-000000000001"; // Toàn quyền (người đổi công tắc)
const QT = "0e238000-0000-4000-8000-000000000002"; // Quản trị (Giám đốc)
const KT_XOA = "0e238000-0000-4000-8000-000000000003"; // Kế toán — sẽ ở Thùng rác
const KT = "0e238000-0000-4000-8000-000000000004"; // Kế toán còn sống
const BH = "0e238000-0000-4000-8000-000000000005"; // Nhân viên kinh doanh
const KHOA = Buffer.alloc(32, 7).toString("base64");

function setup() {
  const w = world();
  w.env.MFA_ENCRYPTION_KEY = KHOA;
  w.env.FEEDBACK_MAIL_FROM = "no-reply@tourdao.vn";
  w.env.EMAIL = { send: async () => {} };
  seedStaff(w.sqlite, { id: TQ, phone: "0907238001", name: "Toàn Quyền", perms: ["SUPER_ADMIN"] });
  seedStaff(w.sqlite, { id: QT, phone: "0907238002", name: "Quản Trị", perms: ["ADMIN"], vai: "DIRECTOR" });
  seedStaff(w.sqlite, { id: KT_XOA, phone: "0907238003", name: "Kế Toán Đã Xoá", perms: ["ACCOUNTING"], vai: "ACCOUNTANT" });
  seedStaff(w.sqlite, { id: KT, phone: "0907238004", name: "Kế Toán Sống", perms: ["ACCOUNTING"], vai: "ACCOUNTANT" });
  seedStaff(w.sqlite, { id: BH, phone: "0907238005", name: "Bán Hàng", perms: ["SALES"], vai: "SALES_STAFF" });
  return w;
}
type W = ReturnType<typeof setup>;

/** Đưa tài khoản vào Thùng rác như lô Xoá sẽ làm: dòng mở + ngưng. */
function xoaTaiKhoan(w: W, id: string) {
  const at = new Date().toISOString();
  w.sqlite.prepare("INSERT INTO stf_staff_trash (id, staff_id, deleted_at, deleted_by, created_at, created_by, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(crypto.randomUUID(), id, at, TQ, at, TQ, at, TQ);
  w.sqlite.prepare("UPDATE staff SET active = 0 WHERE id = ?").run(id);
}
const quyenMo = (w: W, id: string): string[] =>
  w.q("SELECT permission_type_code AS c FROM stf_permission WHERE staff_id = ? AND valid_to_at IS NULL ORDER BY permission_type_code", id).map((x: any) => x.c);
const coXoa = (w: W, id: string): boolean => quyenMo(w, id).includes("DATA_TRASH");
const tatCaDong = (w: W, id: string): unknown[] => w.q("SELECT * FROM stf_permission WHERE staff_id = ? ORDER BY id", id);
const viPham = (w: W, code: string): number => {
  const c = CHECKS.find((x) => x.code === code)!;
  return demViPham(c, w.sqlite.prepare(c.sql.replace(/\s+/g, " ").trim()).all());
};
const xemTruoc = (w: W, vaiTro: string, bat: boolean) => w.call("GET", `/api/staff/quyen-xoa-theo-vai/xem-truoc?vaiTro=${vaiTro}&bat=${bat ? 1 : 0}`, { as: TQ });
const luu = (w: W, vaiTro: string, bat: boolean, xt: any) =>
  w.call("PUT", "/api/staff/quyen-xoa-theo-vai", { as: TQ, body: { vaiTro, bat, xemTruoc: { coThem: xt.coThem, matDi: xt.matDi, dangXuat: xt.dangXuat, kieuCu: xt.kieuCu, ngung: xt.ngung } } });
/** Đúng luồng màn hình: xem trước rồi lưu với con số đã xem. */
async function datCongTac(w: W, vaiTro: string, bat: boolean) {
  const xt = await xemTruoc(w, vaiTro, bat);
  assert.equal(xt.status, 200, xt.text);
  return luu(w, vaiTro, bat, xt.json);
}

test("ca a: bật công tắc Kế toán khi có tài khoản Kế toán ở Thùng rác ⇒ 200 chạy trọn; tài khoản đã xoá không được thêm «Quyền xoá», người còn sống cùng vai thì có", async () => {
  const w = setup();
  xoaTaiKhoan(w, KT_XOA);
  const truoc = tatCaDong(w, KT_XOA);
  const r = await datCongTac(w, "ACCOUNTING", true);
  assert.equal(r.status, 200, r.text);
  assert.equal(r.json.daDoi, true);
  assert.equal(coXoa(w, KT), true, "người còn sống cùng vai có «Quyền xoá»");
  assert.equal(coXoa(w, KT_XOA), false, "tài khoản đã xoá không được thêm");
  assert.deepEqual(tatCaDong(w, KT_XOA), truoc, "dòng quyền của tài khoản đã xoá y nguyên");
});

test("ca b: tắt lại công tắc ⇒ 200; tài khoản đã xoá không bị đụng, người còn sống mất «Quyền xoá»", async () => {
  const w = setup();
  assert.equal((await datCongTac(w, "ACCOUNTING", true)).status, 200);
  assert.equal(coXoa(w, KT_XOA), true, "chống bài rỗng: lúc còn sống đã được thêm");
  xoaTaiKhoan(w, KT_XOA);
  const truoc = tatCaDong(w, KT_XOA);
  const r = await datCongTac(w, "ACCOUNTING", false);
  assert.equal(r.status, 200, r.text);
  assert.equal(coXoa(w, KT), false);
  assert.deepEqual(tatCaDong(w, KT_XOA), truoc, "dòng quyền của tài khoản đã xoá giữ nguyên như lúc xoá");
});

test("ca c: xem trước không đếm tài khoản đã xoá (có thêm / ngưng chỉ tính người còn sống)", async () => {
  const w = setup();
  const sach = await xemTruoc(w, "ACCOUNTING", true);
  assert.equal(sach.json.coThem, 2, "chống bài rỗng: cả hai Kế toán còn sống");
  xoaTaiKhoan(w, KT_XOA);
  const xt = await xemTruoc(w, "ACCOUNTING", true);
  assert.equal(xt.status, 200, xt.text);
  assert.equal(xt.json.coThem, 1);
  assert.equal(xt.json.ngung, 0, "tài khoản đã xoá bị ngưng nhưng không đếm vào «ngưng»");
  assert.equal(xt.json.matDi, 0);
  assert.equal(xt.json.dangXuat, 0);
});

test("ca d: gán vai cho người khác trong lúc có tài khoản đã xoá ⇒ vẫn chạy; công tắc bật thì người nhận có «Quyền xoá»", async () => {
  const w = setup();
  assert.equal((await datCongTac(w, "ACCOUNTING", true)).status, 200);
  xoaTaiKhoan(w, KT_XOA);
  const r = await w.call("PUT", `/api/staff/${BH}/roles`, { as: QT, body: { roles: ["SALES_STAFF", "ACCOUNTANT"], adds: [], removes: [] } });
  assert.equal(r.status, 200, r.text);
  assert.equal(coXoa(w, BH), true);
});

test("ca e: R-STF-XOA-2 không báo tài khoản ở Thùng rác dù quyền lệch công tắc hiện hành; VẪN báo tài khoản còn sống bị lệch (đối chứng)", () => {
  const w = setup();
  // Công tắc Kế toán BẬT từ giờ (ghi thẳng dòng chính sách), tài khoản đã xoá thì không có «Quyền xoá» ⇒ nếu tính nó là lệch.
  const at = new Date().toISOString();
  w.sqlite.prepare("INSERT INTO stf_role_grant_policy (id, root_permission_code, granted_permission_code, enabled, valid_from_at, created_at, created_by, updated_at, updated_by) VALUES ('rg-e', 'ACCOUNTING', 'DATA_TRASH', 1, ?, ?, ?, ?, ?)").run(at, at, TQ, at, TQ);
  const capQuyen = (id: string) => w.sqlite.prepare("INSERT INTO stf_permission (id, staff_id, permission_type_code, valid_from_at, created_at, created_by, updated_at, updated_by) VALUES (?, ?, 'DATA_TRASH', ?, ?, ?, ?, ?)").run(crypto.randomUUID(), id, at, at, TQ, at, TQ);
  capQuyen(KT); // người còn sống khớp công tắc
  xoaTaiKhoan(w, KT_XOA); // đã xoá: không có «Quyền xoá» mà công tắc bật ⇒ lệch, nhưng không xét
  assert.equal(viPham(w, "R-STF-XOA-2"), 0, "tài khoản ở Thùng rác không bị báo");
  capQuyen(BH); // đối chứng: người còn sống không đáng có «Quyền xoá» (không có quyền gốc)
  assert.equal(viPham(w, "R-STF-XOA-2"), 1, "tài khoản còn sống lệch vẫn bị báo");
});

test("ca f: xem trước khi tài khoản còn sống, rồi nó vào Thùng rác, rồi lưu với con số cũ ⇒ 409 chinh_sach_da_doi, không dòng nào đổi", async () => {
  const w = setup();
  const xt = await xemTruoc(w, "ACCOUNTING", true);
  assert.equal(xt.status, 200, xt.text);
  const truocKt = tatCaDong(w, KT);
  const truocXoa = tatCaDong(w, KT_XOA);
  w.chenTruocLo((stmts: { sql: string }[]) => stmts.some((x) => /INSERT INTO stf_role_grant_policy/.test(x.sql)), () => xoaTaiKhoan(w, KT_XOA));
  const r = await luu(w, "ACCOUNTING", true, xt.json);
  assert.equal(r.status, 409, r.text);
  assert.equal(r.json.error.code, "chinh_sach_da_doi");
  assert.equal(Number((w.q("SELECT count(*) AS n FROM stf_role_grant_policy")[0] as { n: number }).n), 0, "không dòng chính sách");
  assert.deepEqual(tatCaDong(w, KT), truocKt);
  assert.deepEqual(tatCaDong(w, KT_XOA), truocXoa);
});
