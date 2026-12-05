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
const KT = "0e238500-0000-4000-8000-000000000006"; // Kế toán (Task 6: ghi mức, điều khoản, hạn mức)
const TKX = "0e238500-0000-4000-8000-0000000000a1"; // tài khoản sẽ xoá
const TKY = "0e238500-0000-4000-8000-0000000000a2"; // tài khoản sinh đôi còn sống
const HSX = "pty-0e238500-0000-4000-8000-0000000000b1"; // hồ sơ không tài khoản sẽ xoá
const HSY = "pty-0e238500-0000-4000-8000-0000000000b2"; // hồ sơ sinh đôi còn sống
const HSZ = "pty-0e238500-0000-4000-8000-0000000000b3"; // hồ sơ chính còn sống (đích gộp)
const ORGX = "pty-0e238500-0000-4000-8000-0000000000c1"; // tổ chức sẽ xoá
const ORGY = "pty-0e238500-0000-4000-8000-0000000000c2"; // tổ chức sinh đôi còn sống
/** Mã dòng con (dạng UUID — ROW_ID_RE / DOC_ID_RE) của hồ sơ `id`: c liên hệ, d giấy tờ, e vai. */
const dong = (id: string, k: "c" | "d" | "e"): string => `0e238500-0000-4000-8000-00000000${k}${id.slice(-3)}`;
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
  seedStaff(w.sqlite, { id: KT, phone: "0900000506", name: "Kế Toán", perms: ["ACCOUNTING"] });
  seedStaff(w.sqlite, { id: TKX, phone: "0911000511", name: `${DAU} Tài Khoản Xoá`, perms: ["SALES"], vai: "SALES_STAFF" });
  seedStaff(w.sqlite, { id: TKY, phone: "0911000512", name: "Tài Khoản Sống", perms: ["SALES"], vai: "SALES_STAFF" });
  for (const [id, ten, so] of [[HSX, `${DAU} Hồ Sơ Xoá`, "0652000521"], [HSY, "Hồ Sơ Sống", "0652000522"], [HSZ, "Hồ Sơ Chính Gộp", "0652000523"]]) {
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', ?, 1, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_party_role (id, party_id, role_type_code, valid_from_date, created_at, updated_at) VALUES (?, ?, 'CUSTOMER', '2026-01-01', ?, ?)").run(dong(id, "e"), id, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_contact_point (id, party_id, contact_kind_code, value, value_normalized, is_primary, valid_from_date, created_at, updated_at) VALUES (?, ?, 'PHONE', ?, ?, 1, '2026-01-01', ?, ?)")
      .run(dong(id, "c"), id, so, so, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person_document (id, party_id, document_type_code, document_number, number_key, issued_date, created_at, updated_at) VALUES (?, ?, 'CCCD', ?, ?, '2021-05-01', ?, ?)")
      .run(dong(id, "d"), id, `0790${so.slice(-6)}55`, `0790${so.slice(-6)}55`, AT, AT);
  }
  // Tổ chức đại lý (vai đối tác): ORGX sẽ xoá, ORGY sinh đôi còn sống.
  for (const [id, ten] of [[ORGX, `${DAU} Đại Lý Xoá`], [ORGY, "Đại Lý Sống"]]) {
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'ORGANIZATION', ?, 1, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_organization (party_id, legal_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(id, ten, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_party_role (id, party_id, role_type_code, valid_from_date, created_at, updated_at) VALUES (?, ?, 'TRAVEL_AGENCY', '2026-01-01', ?, ?)").run(`r-${id}`, id, AT, AT);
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

interface BanGhi { tk: string; hs: string; org: string }
interface Ca {
  ten: string;
  m: "POST" | "PUT" | "PATCH" | "DELETE";
  /** Đường dẫn trên bản ghi `x` (X đã xoá hoặc Y còn sống). */
  p: (x: BanGhi) => string;
  body: (x: BanGhi) => unknown;
  /** Lời gọi ĐỐI CHỨNG «ghế này thấy bản ghi Y» (GET, 200). */
  doiChung: (y: BanGhi) => string;
  thay: string[];
  khongThay: string[];
}
const X: BanGhi = { tk: TKX, hs: HSX, org: ORGX };
const Y: BanGhi = { tk: TKY, hs: HSY, org: ORGY };
const XEM_TK = (y: BanGhi) => `/api/staff/${y.tk}/roles`;
const XEM_HS = (y: BanGhi) => `/api/parties/${y.hs}`;
const XEM_GIAY_TO = (y: BanGhi) => `/api/parties/${y.hs}/documents`;
const XEM_TO_CHUC = (y: BanGhi) => `/api/parties/${y.org}/to-chuc`;
const RONG = () => ({});
const UUID_GIA = "0e238500-0000-4000-8000-00000000ffff";
// Ghế: A Bán hàng (party.write), ADM Quản trị (admin.manage, giấy tờ, tổ chức), SUP Toàn quyền (mọi ô), HR Nhân sự (không ghi hồ sơ), PARTNER Đối tác (không qua cổng office).
const CA_HO_SO: Ca[] = [
  { ten: "sửa hồ sơ", m: "PUT", p: (x) => `/api/parties/${x.hs}`, body: RONG, doiChung: XEM_HS, thay: [A, ADM, SUP], khongThay: [PARTNER, HR] },
  { ten: "thêm liên hệ", m: "POST", p: (x) => `/api/parties/${x.hs}/contacts`, body: RONG, doiChung: XEM_HS, thay: [A, ADM, SUP], khongThay: [PARTNER, HR] },
  { ten: "ngừng một liên hệ", m: "POST", p: (x) => `/api/parties/${x.hs}/contacts/${dong(x.hs, "c")}/end`, body: RONG, doiChung: XEM_HS, thay: [A, ADM, SUP], khongThay: [PARTNER, HR] },
  { ten: "thêm giấy tờ", m: "POST", p: (x) => `/api/parties/${x.hs}/documents`, body: RONG, doiChung: XEM_GIAY_TO, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "gia hạn giấy tờ", m: "POST", p: (x) => `/api/parties/${x.hs}/documents/${dong(x.hs, "d")}/renew`, body: RONG, doiChung: XEM_GIAY_TO, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "sửa sai giấy tờ", m: "POST", p: (x) => `/api/parties/${x.hs}/documents/${dong(x.hs, "d")}/correct`, body: RONG, doiChung: XEM_GIAY_TO, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "xem đủ số giấy tờ", m: "POST", p: (x) => `/api/parties/${x.hs}/documents/${dong(x.hs, "d")}/reveal`, body: RONG, doiChung: XEM_GIAY_TO, thay: [SUP], khongThay: [ADM, A] },
  { ten: "tải tệp giấy tờ", m: "POST", p: (x) => `/api/parties/${x.hs}/documents/${dong(x.hs, "d")}/tep`, body: RONG, doiChung: XEM_GIAY_TO, thay: [SUP], khongThay: [ADM, A] },
  { ten: "thêm vai", m: "POST", p: (x) => `/api/parties/${x.hs}/roles`, body: RONG, doiChung: XEM_HS, thay: [ADM, SUP], khongThay: [A] },
  { ten: "kết thúc vai", m: "POST", p: (x) => `/api/parties/${x.hs}/roles/${dong(x.hs, "e")}/end`, body: RONG, doiChung: XEM_HS, thay: [ADM, SUP], khongThay: [A] },
  { ten: "thêm quan hệ", m: "POST", p: (x) => `/api/parties/${x.hs}/relationships`, body: RONG, doiChung: XEM_HS, thay: [ADM, SUP], khongThay: [A] },
  { ten: "kết thúc quan hệ", m: "POST", p: (x) => `/api/parties/${x.hs}/relationships/${UUID_GIA}/end`, body: RONG, doiChung: XEM_HS, thay: [ADM, SUP], khongThay: [A] },
  { ten: "gộp vào hồ sơ khác", m: "POST", p: (x) => `/api/parties/${x.hs}/merge`, body: () => ({ intoPartyId: HSZ, xacNhan: "x" }), doiChung: XEM_HS, thay: [ADM, SUP], khongThay: [A] },
  { ten: "tài khoản nhận tiền", m: "PUT", p: (x) => `/api/parties/${x.hs}/tai-khoan-nhan-tien`, body: RONG, doiChung: XEM_HS, thay: [SUP], khongThay: [ADM, A] },
  // Tổ chức: văn phòng (ô partner.org.manager.write — Quản trị, Toàn quyền) thấy mọi tổ chức; người quản lý / thành viên của tổ chức đã xoá không còn (ruling 6).
  { ten: "giao người quản lý", m: "POST", p: (x) => `/api/parties/${x.org}/to-chuc/nguoi-quan-ly`, body: RONG, doiChung: XEM_TO_CHUC, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "gỡ người quản lý", m: "POST", p: (x) => `/api/parties/${x.org}/to-chuc/go-nguoi-quan-ly`, body: RONG, doiChung: XEM_TO_CHUC, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "văn phòng gỡ thành viên", m: "POST", p: (x) => `/api/parties/${x.org}/to-chuc/go-thanh-vien`, body: RONG, doiChung: XEM_TO_CHUC, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "gửi lại thư tổ chức", m: "POST", p: (x) => `/api/parties/${x.org}/to-chuc/gui-lai-thu`, body: RONG, doiChung: XEM_TO_CHUC, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "tạo lời mời", m: "POST", p: (x) => `/api/to-chuc/${x.org}/loi-moi`, body: RONG, doiChung: XEM_TO_CHUC, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "huỷ lời mời", m: "POST", p: (x) => `/api/to-chuc/${x.org}/loi-moi/${UUID_GIA}/huy`, body: RONG, doiChung: XEM_TO_CHUC, thay: [ADM, SUP], khongThay: [A, PARTNER] },
  { ten: "chế độ thành viên", m: "PUT", p: (x) => `/api/to-chuc/${x.org}/che-do`, body: RONG, doiChung: XEM_TO_CHUC, thay: [SUP], khongThay: [ADM, PARTNER] },
  { ten: "đề xuất chuyển quyền quản lý", m: "POST", p: (x) => `/api/to-chuc/${x.org}/yeu-cau-chuyen`, body: RONG, doiChung: XEM_TO_CHUC, thay: [], khongThay: [PARTNER, A, ADM] },
  { ten: "người quản lý gỡ thành viên", m: "POST", p: (x) => `/api/to-chuc/${x.org}/go-thanh-vien`, body: RONG, doiChung: XEM_TO_CHUC, thay: [], khongThay: [PARTNER, A, ADM] },
  { ten: "rời tổ chức", m: "POST", p: (x) => `/api/to-chuc/${x.org}/roi`, body: RONG, doiChung: XEM_TO_CHUC, thay: [], khongThay: [PARTNER, A, ADM] },
];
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

test("parties — route ghi trên HỒ SƠ / TỔ CHỨC ở Thùng rác (hồ sơ, liên hệ, giấy tờ, tệp, vai, quan hệ, gộp, tổ chức, lời mời): ghế từng thấy ⇒ 410, ghế không thấy ⇒ đúng mã của bản ghi còn sống; không dòng nào đổi", async () => {
  const w = setup();
  for (const id of [HSX, ORGX]) {
    const r = await w.call("POST", `/api/parties/${id}/xoa`, { as: SUP, body: {} });
    assert.equal(r.status, 200, r.text);
  }
  assert.deepEqual(await chayCa(w, CA_HO_SO, [HSX, ORGX, dong(HSX, "c"), dong(HSX, "d"), dong(HSX, "e")]), []);
  // Đường ĐỌC mở thẳng tổ chức / hồ sơ / giấy tờ đã xoá (Task 5 Bước 1, 3): 410 với văn phòng, Toàn quyền mở thẳng được (ruling 8a); ghế không thấy giữ 403.
  for (const [p, ghe, mong] of [
    [`/api/parties/${ORGX}/to-chuc`, ADM, 410], [`/api/parties/${ORGX}/to-chuc`, SUP, 200], [`/api/parties/${ORGX}/to-chuc`, A, 403],
    [`/api/parties/${HSX}`, A, 410], [`/api/parties/${HSX}`, SUP, 200], [`/api/parties/${HSX}/documents`, ADM, 410], [`/api/parties/${HSX}/documents`, SUP, 200],
  ] as const) {
    const r = await w.call("GET", p, { as: ghe });
    assert.equal(r.status, mong, `${p} · ${ghe}: ${r.text.slice(0, 160)}`);
    if (mong === 410) assert.deepEqual(r.json, DA_XOA);
  }
});

// Vòng sửa 1 sau soát Task 5 (m1): bốn lệnh văn phòng trên tổ chức xét cổng SAU khi nhận ra mã là TỔ CHỨC (như màn đọc GET /api/parties/:id/to-chuc — f7cd1b788): mã hồ sơ CÁ NHÂN đã xoá
// trên đường này giữ đúng 404 «không thấy tổ chức» của hồ sơ cá nhân còn sống (không dò được hồ sơ nào đã xoá); tổ chức đã xoá vẫn 410 (ca «giao người quản lý»… ở CA_HO_SO).
test("parties — bốn lệnh văn phòng /api/parties/:id/to-chuc/* trên hồ sơ CÁ NHÂN đã xoá ⇒ 404 giống hệt hồ sơ cá nhân còn sống (cổng xét sau khi nhận ra tổ chức)", async () => {
  const w = setup();
  assert.equal((await w.call("POST", `/api/parties/${HSX}/xoa`, { as: SUP, body: {} })).status, 200);
  const truoc = chup(w, [HSX]);
  const loi: string[] = [];
  for (const duoi of ["nguoi-quan-ly", "go-nguoi-quan-ly", "go-thanh-vien", "gui-lai-thu"]) {
    for (const ghe of [ADM, SUP]) {
      const rx = await w.call("POST", `/api/parties/${HSX}/to-chuc/${duoi}`, { as: ghe, body: {} });
      const ry = await w.call("POST", `/api/parties/${HSY}/to-chuc/${duoi}`, { as: ghe, body: {} });
      assert.equal(ry.status, 404, `${duoi} · ${ghe} (đối chứng hồ sơ cá nhân còn sống): ${ry.text}`);
      if (rx.status !== ry.status || JSON.stringify(rx.json) !== JSON.stringify(ry.json)) loi.push(`${duoi} · ${ghe}: đã xoá ${rx.status} ${rx.text.slice(0, 120)} ≠ còn sống ${ry.status}`);
      khongLo(rx, `${duoi} · ${ghe}`);
    }
  }
  assert.deepEqual(loi, []);
  assert.deepEqual(chup(w, [HSX]), truoc, "không dòng nào của hồ sơ đã xoá đổi");
});

test("parties — đầu KIA của quan hệ mới là hồ sơ đã xoá ⇒ 410 (sau cổng cấp bậc của đầu kia), không dòng quan hệ nào; hồ sơ phụ còn quan hệ mở với hồ sơ đã xoá ⇒ gộp và xem trước gộp báo câu rõ merge_party_trashed (không 410, không «thử lại»)", async () => {
  const w = setup();
  // Quan hệ «Người liên hệ của» MỞ giữa HSY (còn sống) và HSX — dữ liệu dựng thẳng (lệnh Xoá chặn khi còn quan hệ mở với hồ sơ còn sống — ruling 6 — nên chỉ có trên dữ liệu cũ / chèn tay).
  w.sqlite.prepare(`INSERT INTO pty_party_relationship (id, from_party_id, to_party_id, relationship_type_code, valid_from_date, created_at, updated_at) VALUES ('qh-mo', ?, ?, 'CONTACT_OF', '2026-01-01', ?, ?)`)
    .run(HSY, HSX, AT, AT);
  const at = new Date().toISOString();
  // Yêu cầu đổi người quản lý ĐANG MỞ của tổ chức còn sống đề xuất HSX — cùng loại dữ liệu chèn tay (ruling 16 chặn Xoá người được đề xuất khi yêu cầu còn mở): màn tổ chức còn sống không nêu
  // tên HSX sau khi HSX vào Thùng rác (TC_YEU_CAU_MO lọc — phòng dữ liệu cũ).
  w.sqlite.prepare("INSERT INTO pty_org_transfer_request (id, org_party_id, requested_by_staff_id, proposed_person_party_id, status, created_at, updated_at) VALUES ('yc-hsx', ?, ?, ?, 'MO', ?, ?)")
    .run(ORGY, A, HSX, at, at);
  const coYeuCau = async () => ((await w.call("GET", `/api/parties/${ORGY}/to-chuc`, { as: ADM })).json.toChuc.yeuCauChuyen as { nguoiDeXuat: { partyId: string } }[]).some((x) => x.nguoiDeXuat.partyId === HSX);
  assert.equal(await coYeuCau(), true, "đối chứng: trước khi xoá yêu cầu hiện");
  w.sqlite.prepare("INSERT INTO pty_party_trash (id, party_id, nguon, deleted_at, deleted_by, created_at, created_by, updated_at, updated_by) VALUES ('tr-hsx', ?, 'HO_SO', ?, ?, ?, ?, ?, ?)").run(HSX, at, SUP, at, SUP, at, SUP);
  assert.equal(await coYeuCau(), false, "màn tổ chức còn sống không nêu yêu cầu đề xuất người đã xoá");
  khongLo(await w.call("GET", `/api/parties/${ORGY}/to-chuc`, { as: ADM }), "màn tổ chức còn sống");
  const truoc = w.q("SELECT count(*) AS n FROM pty_party_relationship")[0];
  const moi = await w.call("POST", `/api/parties/${HSZ}/relationships`, { as: ADM, body: { relationshipTypeCode: "CONTACT_OF", fromPartyId: HSZ, toPartyId: HSX } });
  assert.equal(moi.status, 410, moi.text);
  assert.deepEqual(moi.json, DA_XOA);
  assert.deepEqual(w.q("SELECT count(*) AS n FROM pty_party_relationship")[0], truoc, "không dòng quan hệ mới");
  const xem = await w.call("POST", `/api/parties/${HSY}/merge/preview`, { as: ADM, body: { intoPartyId: HSZ } });
  assert.equal(xem.status, 200, xem.text);
  assert.ok((xem.json.chan as { code: string }[]).some((c) => c.code === "merge_party_trashed"), `xem trước gộp phải chặn bằng câu rõ: ${xem.text.slice(0, 300)}`);
  const gop = await w.call("POST", `/api/parties/${HSY}/merge`, { as: ADM, body: { intoPartyId: HSZ, xacNhan: "Hồ Sơ Sống" } });
  assert.equal(gop.status, 409, gop.text);
  assert.equal(gop.json.error.code, "merge_party_trashed");
  khongLo(gop, "gộp");
  // Bảng xem trước vẫn kê dòng quan hệ (kèm tên đầu kia) để Quản trị thấy vướng ở đâu — dữ liệu này chỉ có khi chèn tay (ruling 6 chặn Xoá khi còn quan hệ mở), không kiểm lộ ở đây.
  assert.equal(w.q("SELECT merged_into_id AS m FROM pty_party WHERE id = ?", HSY)[0].m, null, "không gộp");
});

test("lời mời vào tổ chức đã xoá: «lời mời của tôi» không còn nêu tổ chức; nhận bằng MÃ ⇒ «mã sai» như mã không có (vắng mặt — câu tra theo mã lọc tổ chức đã xoá); nhận bằng mã dòng ⇒ 410 (cổng truyền vào nhanLoiMoi); không quan hệ nào sinh ra", async () => {
  const w = setup();
  const moi = await w.call("POST", `/api/to-chuc/${ORGX}/loi-moi`, { as: ADM, body: { soDienThoai: "0900000505" } });
  assert.equal(moi.status, 201, moi.text);
  const { id, ma } = moi.json.loiMoi as { id: string; ma: string };
  assert.equal((await w.call("POST", `/api/parties/${ORGX}/xoa`, { as: SUP, body: {} })).status, 200, "tổ chức còn lời mời mở vẫn xoá được (điều kiện Xoá không xét lời mời)");
  const cua = await w.call("GET", "/api/to-chuc/loi-moi-cua-toi", { as: PARTNER });
  assert.equal(cua.status, 200, cua.text);
  assert.deepEqual(cua.json, { loiMoi: [] });
  const saiMa = await w.call("POST", "/api/to-chuc/loi-moi/nhan", { as: PARTNER, body: { ma: "ZZZZ-ZZZZ" } });
  const theoMa = await w.call("POST", "/api/to-chuc/loi-moi/nhan", { as: PARTNER, body: { ma } });
  assert.equal(theoMa.status, saiMa.status, theoMa.text);
  assert.deepEqual(theoMa.json, saiMa.json, "mã của tổ chức đã xoá trả đúng câu của mã sai");
  const theoId = await w.call("POST", "/api/to-chuc/loi-moi/nhan", { as: PARTNER, body: { loiMoiId: id } });
  assert.equal(theoId.status, 410, theoId.text);
  assert.deepEqual(theoId.json, DA_XOA);
  for (const r of [cua, theoMa, theoId]) khongLo(r, "lời mời");
  assert.equal(w.q("SELECT count(*) AS n FROM pty_party_relationship WHERE to_party_id = ?", ORGX)[0].n, 0, "không quan hệ «Thành viên của» nào");
  assert.equal(w.q("SELECT status FROM pty_org_invite WHERE id = ?", id)[0].status, "MO", "lời mời không đổi");
});

test("phiếu tự khai ĐANG CHỜ của tài khoản đã xoá: hàng chờ xác minh bỏ phiếu; chi tiết phiếu 410 (Toàn quyền mở thẳng được); chấp nhận / từ chối / xem số ⇒ 410 với người xác minh, không dòng nào đổi", async () => {
  const w = setup();
  const at = new Date().toISOString();
  w.sqlite.prepare("INSERT INTO pty_privacy_policy (id, version, purposes, body, valid_from_at, created_at, created_by, updated_at, updated_by) VALUES ('pol-rg', 1, 'thử', 'thử', ?, ?, 's', ?, 's')").run(AT, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_consent (id, party_id, policy_id, decision, created_at, created_by, updated_at, updated_by) VALUES ('cs-rg', ?, 'pol-rg', 'DONG_Y', ?, ?, ?, ?)").run(`pty-${TKX}`, at, TKX, at, TKX);
  const pid = "0e238500-0000-4000-8000-0000000000d1";
  w.sqlite.prepare(`INSERT INTO pty_self_submission (id, party_id, subject_kind, policy_id, birth_date, status, created_at, created_by, updated_at, updated_by)
     VALUES (?, ?, 'NGAY_SINH', 'pol-rg', '1990-01-01', 'CHO_XAC_MINH', ?, ?, ?, ?)`).run(pid, `pty-${TKX}`, at, TKX, at, TKX);
  const coTrongHangCho = async () => ((await w.call("GET", "/api/parties/xac-minh", { as: ADM })).json.phieu as { id: string }[]).some((x) => x.id === pid);
  assert.equal(await coTrongHangCho(), true, "đối chứng: trước khi xoá phiếu ở hàng chờ");
  assert.equal((await w.call("GET", `/api/parties/xac-minh/${pid}`, { as: ADM })).status, 200, "đối chứng: Quản trị xem được chi tiết");
  assert.equal((await w.call("POST", `/api/staff/${TKX}/xoa`, { as: SUP, body: {} })).status, 200);
  assert.equal(await coTrongHangCho(), false, "hàng chờ bỏ phiếu của hồ sơ đã xoá");
  const truoc = chup(w, [pid, `pty-${TKX}`]);
  const ct = await w.call("GET", `/api/parties/xac-minh/${pid}`, { as: ADM });
  assert.equal(ct.status, 410, ct.text);
  assert.deepEqual(ct.json, DA_XOA);
  assert.equal((await w.call("GET", `/api/parties/xac-minh/${pid}`, { as: SUP })).status, 200, "Toàn quyền mở thẳng được (ruling 8a)");
  for (const [p, body] of [[`/api/parties/xac-minh/${pid}/chap-nhan`, {}], [`/api/parties/xac-minh/${pid}/tu-choi`, { lyDo: "KHONG_KHOP_GIAY_TO" }], [`/api/parties/xac-minh/${pid}/xem-so`, {}]] as const) {
    const r = await w.call("POST", p, { as: ADM, body });
    assert.equal(r.status, 410, `${p}: ${r.text}`);
    assert.deepEqual(r.json, DA_XOA);
    khongLo(r, p);
  }
  assert.deepEqual(chup(w, [pid, `pty-${TKX}`]), truoc, "không dòng nào của phiếu / hồ sơ đã xoá đổi");
});

// ---- Task 6 (module khác) ------------------------------------------------------------------------------------------------------------------------------------
const homNayVn = (): string => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
/**
 * Đặt hồ sơ vào Thùng rác bằng CHÈN TAY — chỉ cho bản ghi mà lệnh Xoá CHẶN (còn thoả thuận hiệu lực, việc dở…): đó là dữ liệu cũ / kẽ hở mà cổng máy chủ là LƯỚI (khuôn ruling 16).
 * Bản ghi xoá được thì bài gọi route Xoá thật.
 */
function vaoThungRacTay(w: W, partyId: string): void {
  const at = new Date().toISOString();
  w.sqlite.prepare("INSERT INTO pty_party_trash (id, party_id, nguon, deleted_at, deleted_by, created_at, created_by, updated_at, updated_by) VALUES (?, ?, 'HO_SO', ?, ?, ?, ?, ?, ?)")
    .run(crypto.randomUUID(), partyId, at, SUP, at, SUP, at, SUP);
}
const okGieo = async (p: Promise<{ status: number; text: string; json: any }>, ma: number, viec: string) => {
  const r = await p;
  assert.equal(r.status, ma, `gieo «${viec}»: ${r.text.slice(0, 200)}`);
  return r;
};

test("pricing (Task 6) — mức hoa hồng, cấp riêng, điều khoản cung ứng, chương trình phí đưa đón trên ĐỐI TÁC ở Thùng rác: ghế ghi được ⇒ 410, ghế khác ⇒ đúng mã của đối tác còn sống; không dòng nào đổi", async () => {
  const w = setup();
  const h = homNayVn();
  // Dòng thoả thuận CÒN HIỆU LỰC của cả hai tổ chức (Kế toán ghi): mức riêng theo đối tác, cấp riêng (cần loại được hưởng + cấp). Dòng còn hiệu lực chặn lệnh Xoá (P2-2) nên ORGX vào
  // Thùng rác bằng chèn tay — «Đổi» / «Sửa» dòng của đối tác đã xoá chỉ có trên dữ liệu cũ: cổng là lưới.
  const loai = (await okGieo(w.call("POST", "/api/pricing/loai-doi-tac", { as: KT, body: { ten: "Loại Thử Cổng" } }), 201, "loại đối tác")).json.loai.code as string;
  const muc = (await okGieo(w.call("POST", "/api/pricing/muc-ta", { as: KT, body: { ten: "Cấp Thử Cổng" } }), 201, "cấp")).json.muc.code as string;
  await okGieo(w.call("POST", `/api/pricing/muc-ta/${muc}/dong`, { as: KT, body: { phamVi: "ALL", kieu: "RATE", tuNgay: "2026-01-01", tyLeBp: 500 } }), 201, "dòng của cấp");
  const mucHh: Record<string, string> = {};
  const capRieng: Record<string, string> = {};
  for (const org of [ORGX, ORGY]) {
    await okGieo(w.call("POST", `/api/parties/${org}/roles`, { as: ADM, body: { roleTypeCode: loai } }), 201, "gắn loại");
    mucHh[org] = (await okGieo(w.call("POST", "/api/pricing/hoa-hong", { as: KT, body: { doiTuong: { loai: "DOI_TAC", partyId: org }, phamVi: "ALL", kieu: "RATE", tuNgay: "2026-01-01", tyLeBp: 1500 } }), 201, "mức riêng"))
      .json.dong.id as string;
    await okGieo(w.call("POST", `/api/pricing/ho-so/${org}/muc-rieng`, { as: KT, body: { muc, tuNgay: "2026-01-01" } }), 201, "cấp riêng");
    capRieng[org] = String(w.q("SELECT id FROM prc_party_tier WHERE party_id = ? AND voided_at IS NULL", org)[0].id);
  }
  vaoThungRacTay(w, ORGX);
  const XEM_ORG = (y: BanGhi) => `/api/parties/${y.org}`;
  const GHI_MUC = [KT, ADM, SUP];
  const ca: Ca[] = [
    { ten: "thêm mức hoa hồng riêng cho đối tác", m: "POST", p: () => "/api/pricing/hoa-hong", body: (x) => ({ doiTuong: { loai: "DOI_TAC", partyId: x.org }, phamVi: "ALL", kieu: "RATE", tuNgay: h, tyLeBp: 900 }),
      doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "đổi mức riêng của đối tác", m: "POST", p: (x) => `/api/pricing/hoa-hong/${mucHh[x.org]}/doi`, body: () => ({ kieu: "RATE", tyLeBp: 1000, tuNgay: h }), doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "sửa mức riêng của đối tác", m: "POST", p: (x) => `/api/pricing/hoa-hong/${mucHh[x.org]}/sua`, body: () => ({ kieu: "RATE", tyLeBp: 1000, tuNgay: "2026-01-01", lyDo: "Sửa theo hợp đồng mới ký" }),
      doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "đặt cấp riêng", m: "POST", p: (x) => `/api/pricing/ho-so/${x.org}/muc-rieng`, body: () => ({ muc, tuNgay: h }), doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "đổi cấp riêng", m: "POST", p: (x) => `/api/pricing/muc-rieng/${capRieng[x.org]}/doi`, body: () => ({ muc, tuNgay: h }), doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "sửa cấp riêng", m: "POST", p: (x) => `/api/pricing/muc-rieng/${capRieng[x.org]}/sua`, body: () => ({ muc, tuNgay: "2026-01-01", lyDo: "Sửa theo hợp đồng mới ký" }),
      doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "thêm điều khoản cung ứng", m: "POST", p: () => "/api/pricing/cung-ung", body: (x) => ({ phamVi: "ALL", nguoiBanPartyId: x.org, tyLeMuaBp: 1000, tuNgay: h }),
      doiChung: XEM_ORG, thay: GHI_MUC, khongThay: [A, PARTNER] },
    { ten: "chương trình phí đưa đón theo đối tác", m: "POST", p: () => "/api/pricing/chuong-trinh-phi-don",
      body: (x) => ({ name: "Chương trình thử", scope: "PARTNERS", includePrivate: false, tripFrom: h, tripTo: h, parties: [x.org] }), doiChung: XEM_ORG, thay: [ADM, SUP], khongThay: [KT, A] },
  ];
  assert.deepEqual(await chayCa(w, ca, [ORGX, mucHh[ORGX]!, capRieng[ORGX]!]), []);
});

test("billing (Task 6) — bật / ngừng hạn mức Trả sau của ĐỐI TÁC ở Thùng rác: Quản trị, Toàn quyền ⇒ 410; ghế khác ⇒ đúng mã của đối tác còn sống; không dòng nào đổi", async () => {
  const w = setup();
  // Hạn mức MỞ của cả hai tổ chức; hạn mức mở chặn lệnh Xoá (P2-2) ⇒ ORGX vào Thùng rác bằng chèn tay (lưới cho dữ liệu cũ).
  await okGieo(w.call("POST", "/api/tra-sau/muc-toi-da", { as: SUP, body: { so: 100_000_000 } }), 201, "mức tối đa Quản trị được cấp");
  for (const org of [ORGX, ORGY]) {
    await okGieo(w.call("POST", "/api/tra-sau/han-muc", { as: SUP, body: { partyId: org, hanMuc: 5_000_000, gioTra: 48, gioAnHan: 0 } }), 201, "bật Trả sau");
  }
  vaoThungRacTay(w, ORGX);
  const XEM_ORG = (y: BanGhi) => `/api/parties/${y.org}`;
  const ca: Ca[] = [
    { ten: "bật / đổi Trả sau", m: "POST", p: () => "/api/tra-sau/han-muc", body: (x) => ({ partyId: x.org, hanMuc: 6_000_000, gioTra: 48, gioAnHan: 0 }), doiChung: XEM_ORG, thay: [ADM, SUP], khongThay: [KT, A, PARTNER] },
    { ten: "ngừng Trả sau", m: "POST", p: (x) => `/api/tra-sau/han-muc/${x.org}/ngung`, body: RONG, doiChung: XEM_ORG, thay: [ADM, SUP], khongThay: [KT, A, PARTNER] },
  ];
  assert.deepEqual(await chayCa(w, ca, [ORGX]), []);
});

test("dispatch (Task 6) — đặt lại hạn mức Từ chối của MỘT người ở Thùng rác: Toàn quyền ⇒ 410 (trước: «không tìm thấy»); ghế khác ⇒ đúng mã của hồ sơ còn sống", async () => {
  const w = setup();
  assert.equal((await w.call("POST", `/api/parties/${HSX}/xoa`, { as: SUP, body: {} })).status, 200);
  const ca: Ca[] = [
    { ten: "đặt lại hạn mức Từ chối", m: "POST", p: () => "/api/dispatch/han-muc-tu-choi/dat-lai", body: (x) => ({ partyId: x.hs }), doiChung: XEM_HS, thay: [SUP], khongThay: [ADM, A, PARTNER] },
  ];
  assert.deepEqual(await chayCa(w, ca, [HSX]), []);
});

test("feedback (Task 6) — thêm / gỡ thành viên nhóm hỗ trợ, giao phiếu cho TÀI KHOẢN ở Thùng rác: ghế làm được ⇒ 410 (tư cách thành viên để nguyên — P2-2), ghế khác ⇒ đúng mã của tài khoản còn sống; không dòng nào đổi", async () => {
  const w = setup();
  const phieu = (await okGieo(w.call("POST", "/api/feedback", { as: A, body: { kind: "QUESTION", title: "Hỏi thử cổng", body: "Nhờ xem giúp", clientRequestId: crypto.randomUUID() } }), 201, "gửi phiếu")).json;
  const phieuId = (phieu.id ?? phieu.ticket?.id) as string;
  const nhom = String(w.q("SELECT team_id FROM fbk_ticket WHERE id = ?", phieuId)[0].team_id);
  for (const [ai, vai] of [[TKX, "MEMBER"], [TKY, "MEMBER"], [KT, "LEAD"]] as const) {
    await okGieo(w.call("PUT", `/api/feedback/admin/teams/${nhom}/members/${ai}`, { as: SUP, body: { role: vai } }), 200, "vào nhóm hỗ trợ");
  }
  assert.equal((await w.call("POST", `/api/staff/${TKX}/xoa`, { as: SUP, body: {} })).status, 200, "thành viên nhóm hỗ trợ xoá được (tư cách để nguyên)");
  const XEM_NHOM = () => "/api/feedback/admin/teams";
  const XEM_PHIEU = () => `/api/feedback/${phieuId}`;
  const ca: Ca[] = [
    { ten: "thêm thành viên nhóm", m: "PUT", p: (x) => `/api/feedback/admin/teams/${nhom}/members/${x.tk}`, body: () => ({ role: "MEMBER" }), doiChung: XEM_NHOM, thay: [SUP], khongThay: [ADM, KT] },
    { ten: "giao phiếu (Toàn quyền)", m: "PATCH", p: () => `/api/feedback/${phieuId}`, body: (x) => ({ assigneeId: x.tk }), doiChung: XEM_PHIEU, thay: [SUP], khongThay: [ADM] },
    { ten: "giao phiếu (Trưởng nhóm)", m: "PATCH", p: () => `/api/feedback/${phieuId}/xu-ly`, body: (x) => ({ assigneeId: x.tk }), doiChung: XEM_PHIEU, thay: [KT], khongThay: [ADM] },
    { ten: "gỡ thành viên nhóm", m: "DELETE", p: (x) => `/api/feedback/admin/teams/${nhom}/members/${x.tk}`, body: RONG, doiChung: XEM_NHOM, thay: [SUP], khongThay: [ADM, KT] },
  ];
  assert.deepEqual(await chayCa(w, ca, [TKX, `pty-${TKX}`]), []);
  assert.equal(w.q("SELECT count(*) AS n FROM fbk_team_member WHERE staff_id = ? AND valid_to_at IS NULL", TKX)[0].n, 1, "tư cách thành viên của tài khoản đã xoá còn nguyên (khôi phục y nguyên)");
});

test("feedback (đợt sửa cuối Task 7b mục 12; soát Task 6 phần 1, nhỏ 5) — Trưởng nhóm giao phiếu cho tài khoản đã xoá NGOÀI nhóm (chưa từng thấy trong nhóm) ⇒ GIỐNG HỆT từng byte tài khoản sống ngoài nhóm (400), không 410", async () => {
  const w = setup();
  const NGOAI_X = "0e238500-0000-4000-8000-0000000000d1";
  const NGOAI_Y = "0e238500-0000-4000-8000-0000000000d2";
  seedStaff(w.sqlite, { id: NGOAI_X, phone: "0911000521", name: "Ngoài Nhóm Xoá", perms: ["SALES"], vai: "SALES_STAFF" });
  seedStaff(w.sqlite, { id: NGOAI_Y, phone: "0911000522", name: "Ngoài Nhóm Sống", perms: ["SALES"], vai: "SALES_STAFF" });
  const phieu = (await okGieo(w.call("POST", "/api/feedback", { as: A, body: { kind: "QUESTION", title: "Hỏi thử giao việc", body: "Nhờ xem giúp", clientRequestId: crypto.randomUUID() } }), 201, "gửi phiếu")).json;
  const phieuId = (phieu.id ?? phieu.ticket?.id) as string;
  const nhom = String(w.q("SELECT team_id FROM fbk_ticket WHERE id = ?", phieuId)[0].team_id);
  await okGieo(w.call("PUT", `/api/feedback/admin/teams/${nhom}/members/${KT}`, { as: SUP, body: { role: "LEAD" } }), 200, "Trưởng nhóm");
  assert.equal((await w.call("POST", `/api/staff/${NGOAI_X}/xoa`, { as: SUP, body: {} })).status, 200, "xoá tài khoản ngoài nhóm bằng route Xoá");
  const truoc = w.q("SELECT assignee_id, status_code, updated_at FROM fbk_ticket WHERE id = ?", phieuId).map((x: object) => ({ ...x }));
  const giao = (ai: string) => w.call("PATCH", `/api/feedback/${phieuId}/xu-ly`, { as: KT, body: { assigneeId: ai } });
  const [x, y] = [await giao(NGOAI_X), await giao(NGOAI_Y)];
  assert.equal(y.status, 400, `đối chứng tài khoản sống ngoài nhóm: ${y.text}`);
  assert.deepEqual([x.status, x.text], [y.status, y.text], "tài khoản đã xoá ngoài nhóm trả GIỐNG HỆT tài khoản sống ngoài nhóm");
  assert.deepEqual(w.q("SELECT assignee_id, status_code, updated_at FROM fbk_ticket WHERE id = ?", phieuId).map((r: object) => ({ ...r })), truoc, "phiếu không đổi");
});
