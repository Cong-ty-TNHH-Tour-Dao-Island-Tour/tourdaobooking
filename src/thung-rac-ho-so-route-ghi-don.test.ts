// BÀI CHẠY THẬT của hai cổng ghi hồ sơ / tài khoản đã xoá trên các lệnh GẮN VỚI ĐƠN (ADR-0238 Phần 2, Task 6 Bước 1; ADR-0164 Đ4; Hiến chương 5.1): lần thu, người phụ trách,
// Bán hàng phụ trách, lập / sửa đơn, đổi bên đặt, ghi tay bên bán, khôi phục đơn, chuyến xe. Khuôn src/thung-rac-ho-so-route-ghi.test.ts (Task 5) trên thế giới của
// tests/audit/xac-nhan-khung.mjs (đơn, dịch vụ danh mục). Luật «410 hay 404» của kế hoạch: 410 chỉ cho ghế từng xem được bản ghi, sau mọi cổng xem; ghế khác giữ đúng mã của bản
// ghi còn sống. Tên, số điện thoại là dữ liệu GIẢ (dấu «Qxw»).
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { seedStaff } from "../tests/audit/harness.mjs";
import { A, ACC, ADM, SUP, inDays, lap, setup as setupDon, svc } from "../tests/audit/xac-nhan-khung.mjs";
import { CAU_DA_XOA } from "./shared/thung-rac.ts";

const DAU = "Qxw";
const AT = "2026-11-01T00:00:00.000Z";
const DA_XOA = { error: { code: "da_xoa", message: CAU_DA_XOA } };
const HSX = "pty-0e238600-0000-4000-8000-0000000000b1"; // hồ sơ cá nhân không tài khoản sẽ xoá
const HSY = "pty-0e238600-0000-4000-8000-0000000000b2"; // sinh đôi còn sống
const TKX = "0e238600-0000-4000-8000-0000000000a1"; // tài khoản sẽ xoá
const TKY = "0e238600-0000-4000-8000-0000000000a2"; // sinh đôi còn sống

function setup() {
  const w = setupDon();
  for (const [id, ten, so] of [[HSX, `${DAU} Hồ Sơ Xoá`, "0652000621"], [HSY, "Hồ Sơ Sống", "0652000622"]]) {
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', ?, 1, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_contact_point (id, party_id, contact_kind_code, value, value_normalized, is_primary, valid_from_date, created_at, updated_at) VALUES (?, ?, 'PHONE', ?, ?, 1, '2026-01-01', ?, ?)")
      .run(crypto.randomUUID(), id, so, so, AT, AT);
  }
  seedStaff(w.sqlite, { id: TKX, phone: "0911000611", name: `${DAU} Tài Khoản Xoá`, perms: ["SALES"], vai: "SALES_STAFF" });
  seedStaff(w.sqlite, { id: TKY, phone: "0911000612", name: "Tài Khoản Sống", perms: ["SALES"], vai: "SALES_STAFF" });
  return w;
}
type W = ReturnType<typeof setup>;

/** Mọi dòng trỏ một trong `ids` (mọi bảng, mọi cột `id` / `*_id` / `*_by`) — chụp trước / sau (khuôn src/thung-rac-ho-so-route-ghi.test.ts). */
function chup(w: W, ids: readonly string[]): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = {};
  const dsIn = ids.map(() => "?").join(", ");
  for (const { name: b } of w.q("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name") as { name: string }[]) {
    for (const c of (w.q(`PRAGMA table_info(${b})`) as { name: string }[]).filter((x) => /^(id|.*_id|.*_by)$/.test(x.name))) {
      const r = (w.q(`SELECT * FROM ${b} WHERE ${c.name} IN (${dsIn})`, ...ids) as object[]).map((x) => JSON.stringify(x)).sort();
      if (r.length) out[`${b}.${c.name}`] = r;
    }
  }
  return out;
}
function khongLo(r: { text: string }, tag: string): void {
  for (const dau of [DAU, "0911000611", "0652000621"]) assert.ok(!r.text.includes(dau), `${tag}: thân trả về lộ «${dau}» — ${r.text.slice(0, 200)}`);
}
async function xoaThat(w: W): Promise<void> {
  assert.equal((await w.call("POST", `/api/parties/${HSX}/xoa`, { as: SUP, body: {} })).status, 200, "xoá hồ sơ bằng route Xoá");
  assert.equal((await w.call("POST", `/api/staff/${TKX}/xoa`, { as: SUP, body: { lyDo: "Nhân viên nghỉ việc" } })).status, 200, "xoá tài khoản bằng route Xoá");
}
type Res = { status: number; text: string; json: any };
/** Ghế từng thấy: lệnh trên bản ghi đã xoá ⇒ 410 câu chung; ghế không thấy: mã + mã lỗi giống hệt bản ghi còn sống. Không dòng nào của `ids` đổi, thân không lộ. */
async function soDoi(w: W, ten: string, goi: (ben: "x" | "y") => Promise<Res>, thay: boolean, ids: readonly string[], loi: string[]): Promise<void> {
  const truoc = chup(w, ids);
  const rx = await goi("x");
  khongLo(rx, ten);
  if (thay) {
    if (rx.status !== 410 || JSON.stringify(rx.json) !== JSON.stringify(DA_XOA)) loi.push(`${ten}: ${rx.status} ${rx.text.slice(0, 160)}`);
  } else {
    const ry = await goi("y");
    if (rx.status !== ry.status || rx.json?.error?.code !== ry.json?.error?.code || rx.status === 410) loi.push(`${ten}: đã xoá ${rx.status} ${rx.json?.error?.code} ≠ còn sống ${ry.status} ${ry.json?.error?.code}`);
  }
  assert.deepEqual(chup(w, ids), truoc, `${ten}: dòng của bản ghi đã xoá bị đổi`);
}

test("billing (Task 6) — lần thu với NGƯỜI THU là hồ sơ ở Thùng rác: Kế toán, Toàn quyền ⇒ 410 (trước: «Không tìm thấy người thu tiền»); người lập không phải Kế toán ⇒ đúng câu của hồ sơ còn sống", async () => {
  const w = setup();
  const don = await lap(w, A, [svc("ZB1", inDays(3))]);
  assert.equal((await w.call("POST", `/api/orders/${don.id}/status`, { as: A, body: { status: "confirmed" } })).status, 200);
  await xoaThat(w);
  const loi: string[] = [];
  const thu = (as: string) => (ben: "x" | "y") => w.call("POST", `/api/orders/${don.id}/payments`, { as, body: { soTien: 100_000, hinhThuc: "CASH", nguoiThu: { partyId: ben === "x" ? HSX : HSY } } });
  for (const ghe of [ACC, SUP]) await soDoi(w, `lần thu · ${ghe}`, thu(ghe), true, [HSX], loi);
  await soDoi(w, "lần thu · người lập (Bán hàng)", thu(A), false, [HSX], loi);
  assert.deepEqual(loi, []);
});

test("dispatch (Task 6) — giao người phụ trách / đặt Bán hàng phụ trách là TÀI KHOẢN ở Thùng rác: ghế văn phòng giao được ⇒ 410 (trước: «đã ngưng hoạt động»); ghế không giao được ⇒ đúng mã của tài khoản còn sống", async () => {
  const w = setup();
  const don = await lap(w, A, [svc("ZB1", inDays(3))]);
  assert.equal((await w.call("POST", `/api/orders/${don.id}/status`, { as: A, body: { status: "confirmed" } })).status, 200);
  await xoaThat(w);
  const loi: string[] = [];
  const giao = (as: string) => (ben: "x" | "y") => w.call("PUT", `/api/orders/${don.id}/handler`, { as, body: { staffId: ben === "x" ? TKX : TKY } });
  const banHang = (as: string) => (ben: "x" | "y") => w.call("PUT", `/api/orders/${don.id}/ban-hang`, { as, body: { staffId: ben === "x" ? TKX : TKY } });
  const ids = [TKX, `pty-${TKX}`];
  for (const ghe of [A, ADM, SUP]) await soDoi(w, `giao người phụ trách · ${ghe}`, giao(ghe), true, ids, loi);
  for (const ghe of [ADM, SUP]) await soDoi(w, `đặt Bán hàng phụ trách · ${ghe}`, banHang(ghe), true, ids, loi);
  await soDoi(w, "đặt Bán hàng phụ trách · Bán hàng (không có ô)", banHang(A), false, ids, loi);
  await soDoi(w, "giao người phụ trách · Kế toán (không có ô)", giao(ACC), false, ids, loi);
  assert.deepEqual(loi, []);
});
