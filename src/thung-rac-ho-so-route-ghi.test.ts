// BÀI CHẠY THẬT của hai cổng ghi hồ sơ / tài khoản đã xoá (ADR-0238 Phần 2, Task 5 Bước 4; ADR-0238 Đ1; ADR-0164 Đ4 «từ chối … mọi lệnh sửa nó»; Hiến chương 5.1). Khuôn
// src/thung-rac-route-ghi.test.ts của Phần 1. Phần tĩnh (mọi route ghi xếp nhóm, thứ tự cổng, bảng «route → cổng bắt buộc») ở src/thung-rac-ho-so-ghi.test.ts.
// Kế hoạch docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-ho-so-tai-khoan.md mục «Quyết định» («410 hay 404»): 410 «Dữ liệu này đã bị xoá» CHỈ cho ghế từng xem được bản ghi,
// xét SAU mọi cổng xem; ghế khác giữ 403 / 404 cũ. Mỗi ca: bản ghi X ở Thùng rác (Toàn quyền xoá bằng ROUTE THẬT của Task 3), bản ghi sinh đôi Y còn sống, cùng hình dạng.
//   - ghế TỪNG THẤY (đọc được Y — đối chứng) gọi lệnh trên X ⇒ 410, thân đúng câu chung;
//   - ghế KHÔNG thấy / không được làm ⇒ mã và mã lỗi trên X ĐÚNG BẰNG trên Y (không dò được bản ghi nào đã xoá);
//   - sau MỌI lời gọi: không dòng nào trỏ X đổi (mọi bảng, mọi cột mã), thân trả về không mang dấu tên / số của X.
// Tên, số điện thoại ở đây là dữ liệu GIẢ (dấu «Qxw» để dò lộ).
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { seedStaff, world } from "../tests/audit/harness.mjs";
import { CAU_DA_XOA } from "./shared/thung-rac.ts";

const A = "0e238500-0000-4000-8000-000000000001"; // Bán hàng (không qua cổng accounts)
const ADM = "0e238500-0000-4000-8000-000000000002"; // Quản trị
const SUP = "0e238500-0000-4000-8000-000000000003"; // Toàn quyền
const HR = "0e238500-0000-4000-8000-000000000004"; // Nhân sự (không xem Danh bạ)
const PARTNER = "0e238500-0000-4000-8000-000000000005"; // Đối tác
const TKX = "0e238500-0000-4000-8000-0000000000a1"; // tài khoản sẽ xoá
const TKY = "0e238500-0000-4000-8000-0000000000a2"; // tài khoản sinh đôi còn sống
const HSX = "pty-0e238500-0000-4000-8000-0000000000b1"; // hồ sơ không tài khoản sẽ xoá
const HSY = "pty-0e238500-0000-4000-8000-0000000000b2"; // hồ sơ sinh đôi còn sống
const DAU = "Qxw";
const AT = "2026-11-01T00:00:00.000Z";
const DA_XOA = { error: { code: "da_xoa", message: CAU_DA_XOA } };

function setup() {
  const w = world();
  seedStaff(w.sqlite, { id: A, phone: "0900000501", name: "An Bán", perms: ["SALES"] });
  seedStaff(w.sqlite, { id: ADM, phone: "0900000502", name: "Quản Trị", perms: ["ADMIN"] });
  seedStaff(w.sqlite, { id: SUP, phone: "0900000503", name: "Chủ", perms: ["SUPER_ADMIN"] });
  seedStaff(w.sqlite, { id: HR, phone: "0900000504", name: "Nhân Sự", perms: ["HR"] });
  seedStaff(w.sqlite, { id: PARTNER, phone: "0900000505", name: "Đối Tác", perms: ["PARTNER"] });
  seedStaff(w.sqlite, { id: TKX, phone: "0911000511", name: `${DAU} Tài Khoản Xoá`, perms: ["SALES"], vai: "SALES_STAFF" });
  seedStaff(w.sqlite, { id: TKY, phone: "0911000512", name: "Tài Khoản Sống", perms: ["SALES"], vai: "SALES_STAFF" });
  for (const [id, ten, so] of [[HSX, `${DAU} Hồ Sơ Xoá`, "0652000521"], [HSY, "Hồ Sơ Sống", "0652000522"]]) {
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', ?, 1, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_party_role (id, party_id, role_type_code, valid_from_date, created_at, updated_at) VALUES (?, ?, 'CUSTOMER', '2026-01-01', ?, ?)").run(`r-${id}`, id, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_contact_point (id, party_id, contact_kind_code, value, value_normalized, is_primary, valid_from_date, created_at, updated_at) VALUES (?, ?, 'PHONE', ?, ?, 1, '2026-01-01', ?, ?)")
      .run(`c-${id}`, id, so, so, AT, AT);
  }
  w.env.PASSKEY_RP_ID = "booking.tourdao.vn";
  w.env.PASSKEY_ORIGIN = "https://booking.tourdao.vn";
  return w;
}
type W = ReturnType<typeof setup>;

/** Mọi dòng trỏ một trong `ids`: mọi bảng, mọi cột `id` / `*_id` / `*_by` (kể cả nhật ký) — chụp trước / sau từng lời gọi. */
function chup(w: W, ids: readonly string[]): Record<string, unknown[]> {
  const bang = (w.q("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name") as { name: string }[]).map((r) => r.name);
  const out: Record<string, unknown[]> = {};
  const dsIn = ids.map(() => "?").join(", ");
  for (const b of bang) {
    for (const c of (w.q(`PRAGMA table_info(${b})`) as { name: string }[]).filter((x) => /^(id|.*_id|.*_by)$/.test(x.name))) {
      // Không ORDER BY rowid (có bảng WITHOUT ROWID): sắp theo chuỗi JSON của dòng.
      const r = (w.q(`SELECT * FROM ${b} WHERE ${c.name} IN (${dsIn})`, ...ids) as object[]).map((x) => JSON.stringify(x)).sort();
      if (r.length) out[`${b}.${c.name}`] = r;
    }
  }
  return out;
}
function khongLo(r: { text: string }, tag: string): void {
  for (const dau of [DAU, "0911000511", "0652000521"]) assert.ok(!r.text.includes(dau), `${tag}: thân trả về lộ «${dau}» — ${r.text.slice(0, 200)}`);
}

interface Ca {
  ten: string;
  m: "POST" | "PUT" | "PATCH";
  /** Đường dẫn trên bản ghi `x` (X đã xoá hoặc Y còn sống). */
  p: (x: { tk: string; hs: string }) => string;
  body: (x: { tk: string; hs: string }) => unknown;
  /** Lời gọi ĐỐI CHỨNG «ghế này thấy bản ghi Y» (GET, 200). */
  doiChung: (y: { tk: string; hs: string }) => string;
  thay: string[];
  khongThay: string[];
}
const X = { tk: TKX, hs: HSX };
const Y = { tk: TKY, hs: HSY };
const XEM_TK = (y: { tk: string }) => `/api/staff/${y.tk}/roles`;
const XEM_HS = (y: { hs: string }) => `/api/parties/${y.hs}`;
let soMoi = 600;
const CA_TAI_KHOAN: Ca[] = [
  { ten: "sửa tên tài khoản", m: "PATCH", p: (x) => `/api/staff/${x.tk}`, body: () => ({ fullName: "Tên Đổi Thử" }), doiChung: XEM_TK, thay: [ADM, SUP, HR], khongThay: [A, PARTNER] },
  { ten: "kích hoạt lại tài khoản", m: "PATCH", p: (x) => `/api/staff/${x.tk}`, body: () => ({ active: true }), doiChung: XEM_TK, thay: [ADM, SUP, HR], khongThay: [A] },
  { ten: "đổi quyền kiểu cũ", m: "PUT", p: (x) => `/api/staff/${x.tk}/permissions`, body: () => ({ permissions: ["SALES", "FIELD"] }), doiChung: XEM_TK, thay: [SUP], khongThay: [ADM, HR, A] },
  { ten: "đổi vai", m: "PUT", p: (x) => `/api/staff/${x.tk}/roles`, body: () => ({ roles: ["SALES_STAFF", "GUIDE_INTERNAL"] }), doiChung: XEM_TK, thay: [ADM, SUP, HR], khongThay: [A] },
  { ten: "đặt lại PIN", m: "POST", p: (x) => `/api/staff/${x.tk}/reset-pin`, body: () => ({}), doiChung: XEM_TK, thay: [ADM, SUP], khongThay: [HR, A] },
  { ten: "gỡ mọi Face ID", m: "POST", p: (x) => `/api/staff/${x.tk}/passkeys/remove-all`, body: () => ({}), doiChung: XEM_TK, thay: [ADM, SUP], khongThay: [HR, A] },
  { ten: "mở khoá đăng nhập", m: "POST", p: (x) => `/api/staff/${x.tk}/unlock`, body: () => ({}), doiChung: XEM_TK, thay: [ADM, SUP], khongThay: [HR, A] },
  { ten: "tắt bảo mật hai lớp", m: "POST", p: (x) => `/api/staff/${x.tk}/mfa-reset`, body: () => ({}), doiChung: XEM_TK, thay: [ADM, SUP], khongThay: [HR, A] },
  {
    ten: "tạo tài khoản trên hồ sơ có sẵn", m: "POST", p: () => "/api/staff", body: (x) => ({ roles: ["SALES_STAFF"], partyId: x.hs, phone: `0913000${soMoi++}` }), doiChung: XEM_HS,
    // Nhân sự không xem Danh bạ: hồ sơ không vai tài khoản ⇒ «Không tìm thấy hồ sơ đã chọn.» ở cả hai (không dò được); Quản trị không tạo tài khoản (403).
    thay: [SUP], khongThay: [HR, ADM, A],
  },
];

async function chayCa(w: W, ds: readonly Ca[], idsX: readonly string[]): Promise<string[]> {
  const truoc = chup(w, idsX);
  assert.ok(Object.values(truoc).reduce((s, v) => s + v.length, 0) >= 5, "chống bài rỗng: bản ghi X phải có đủ dòng");
  const loi: string[] = [];
  for (const ca of ds) {
    for (const ghe of ca.thay) {
      const doi = await w.call("GET", ca.doiChung(Y), { as: ghe });
      assert.equal(doi.status, 200, `${ca.ten} — đối chứng: ghế ${ghe} phải đọc được bản ghi còn sống (${doi.text.slice(0, 160)})`);
      const r = await w.call(ca.m, ca.p(X), { as: ghe, body: ca.body(X) });
      if (r.status !== 410 || JSON.stringify(r.json) !== JSON.stringify(DA_XOA)) loi.push(`${ca.ten} · ghế ${ghe}: ${r.status} ${r.text.slice(0, 160)}`);
      khongLo(r, `${ca.ten} · ${ghe}`);
      assert.deepEqual(chup(w, idsX), truoc, `${ca.ten} · ghế ${ghe}: dòng của bản ghi đã xoá bị đổi`);
    }
    for (const ghe of ca.khongThay) {
      const rx = await w.call(ca.m, ca.p(X), { as: ghe, body: ca.body(X) });
      const ry = await w.call(ca.m, ca.p(Y), { as: ghe, body: ca.body(Y) });
      if (rx.status !== ry.status || rx.json?.error?.code !== ry.json?.error?.code || rx.status === 410 || rx.status < 400) {
        loi.push(`${ca.ten} · ghế không thấy ${ghe}: đã xoá ${rx.status} ${rx.json?.error?.code} ≠ còn sống ${ry.status} ${ry.json?.error?.code}`);
      }
      khongLo(rx, `${ca.ten} · ${ghe}`);
      assert.deepEqual(chup(w, idsX), truoc, `${ca.ten} · ghế ${ghe}: dòng của bản ghi đã xoá bị đổi`);
    }
  }
  return loi;
}

test("accounts — route ghi trên TÀI KHOẢN / HỒ SƠ ở Thùng rác: ghế từng thấy ⇒ 410 (kể cả Toàn quyền), ghế không thấy ⇒ đúng mã của bản ghi còn sống; không dòng nào đổi, thân không lộ", async () => {
  const w = setup();
  const xoaTk = await w.call("POST", `/api/staff/${TKX}/xoa`, { as: SUP, body: { lyDo: "Nhân viên nghỉ việc" } });
  assert.equal(xoaTk.status, 200, xoaTk.text);
  const xoaHs = await w.call("POST", `/api/parties/${HSX}/xoa`, { as: SUP, body: {} });
  assert.equal(xoaHs.status, 200, xoaHs.text);
  assert.deepEqual(await chayCa(w, CA_TAI_KHOAN, [TKX, `pty-${TKX}`, HSX]), []);
});
