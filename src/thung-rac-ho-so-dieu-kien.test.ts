// ADR-0238 Phần 2, Task 2 Bước 2 — ĐIỀU KIỆN CHẶN «XOÁ» HỒ SƠ VÀ TÀI KHOẢN trên khung thử thật (tests/audit/harness.mjs: router + mọi module trên SQLite dựng từ migrations).
// Gọi thẳng bốn hàm ghép ở gốc lắp ráp (src/index.ts: vuongXoaHoSo / cauGacXoaHoSo / vuongXoaTaiKhoan / cauGacXoaTaiKhoan — route Xoá là Task 3). Mỗi ca kiểm HAI phía: danh sách
// còn vướng (câu đọc) và lô câu gác (chạy trên cùng dữ liệu: vướng ⇒ lô ném đúng dấu, không vướng ⇒ lô qua). Trạng thái «đã xoá» gieo thẳng như lô Xoá sẽ làm (khuôn
// tests/audit/thung-rac-ho-so-khung.mjs). Định nghĩa: kế hoạch 2026-12-03 mục «Quyết định»; ruling 6 của sổ điều phối. Tên, số điện thoại là dữ liệu GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { app } from "../tests/audit/harness.mjs";
import { A, ADM, B, inDays, lap, setup, svc } from "../tests/audit/xac-nhan-khung.mjs";
import { loaiVuongXoa, type MaVuongXoa, type VuongXoa } from "./shared/thung-rac-ho-so.ts";

type W = ReturnType<typeof setup>;
const AT = "2026-11-01T00:00:00.000Z";
const LY_DO_HUY = "KHACH_DOI_Y";

/** Mã hồ sơ thử đúng dạng PARTY_ID_RE (bên đặt chỉ nhận mã dạng này). */
const pid = (n: number): string => `0e238222-0000-4000-8000-${String(n).padStart(12, "0")}`;
/** Hồ sơ cá nhân không tài khoản (dùng làm bên đặt). */
function hoSo(w: W, id: string, ten = "Khách Thử Xoá"): string {
  w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', ?, 1, ?, ?)").run(id, ten, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(id, ten, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_party_role (id, party_id, role_type_code, valid_from_date, created_at, updated_at) VALUES (?, ?, 'CUSTOMER', '2026-01-01', ?, ?)").run(`r-${id}`, id, AT, AT);
  return id;
}
const vuongHs = async (w: W, id: string): Promise<VuongXoa[]> => app.vuongXoaHoSo(w.env.DB, id);
const vuongTk = async (w: W, id: string): Promise<VuongXoa[]> => app.vuongXoaTaiKhoan(w.env.DB, id);
/** Chạy lô câu gác (như đầu lô Xoá): qua ⇒ null; ném ⇒ mã của dấu (lỗi lạ thì ném tiếp). */
async function chayGac(cau: unknown[], w: W): Promise<MaVuongXoa | null> {
  try {
    await w.env.DB.batch(cau);
    return null;
  } catch (e) {
    const ma = loaiVuongXoa(e);
    if (ma === null) throw e;
    return ma;
  }
}
const gacHs = async (w: W, id: string) => chayGac(await app.cauGacXoaHoSo(w.env.DB, id), w);
const gacTk = async (w: W, id: string) => chayGac(await app.cauGacXoaTaiKhoan(w.env.DB, id), w);
/**
 * Hai phía cùng kết quả trên CÙNG dữ liệu (bài so đôi phần chạy — phần chữ ở src/thung-rac-ho-so-cau-gac.test.ts): danh sách mã còn vướng = `mong`; chạy RIÊNG TỪNG câu gác thì đúng các câu
 * của `mong` ném, mỗi câu một dấu (không thừa, không thiếu); cả lô câu gác ném khi `mong` khác rỗng, qua khi rỗng.
 */
async function kiem(w: W, loai: "hs" | "tk", id: string, mong: MaVuongXoa[], viec: string) {
  const v = loai === "hs" ? await vuongHs(w, id) : await vuongTk(w, id);
  assert.deepEqual(v.map((x) => x.ma), mong, `${viec}: câu đọc`);
  const cau = loai === "hs" ? await app.cauGacXoaHoSo(w.env.DB, id) : await app.cauGacXoaTaiKhoan(w.env.DB, id);
  const nem: MaVuongXoa[] = [];
  for (const c of cau) {
    const m = await chayGac([c], w);
    if (m !== null) nem.push(m);
  }
  assert.deepEqual([...nem].sort(), [...mong].sort(), `${viec}: từng câu gác`);
  const g = loai === "hs" ? await gacHs(w, id) : await gacTk(w, id);
  if (mong.length === 0) assert.equal(g, null, `${viec}: cả lô câu gác phải qua`);
  else assert.ok(g !== null && mong.includes(g), `${viec}: cả lô câu gác phải ném một trong ${mong.join(", ")} (được ${g})`);
}
const soCua = (v: VuongXoa[], ma: MaVuongXoa): number => Number(/\d+/.exec(v.find((x) => x.ma === ma)?.cau ?? "")?.[0] ?? 0);
/** Đưa đơn vào Thùng rác như lô Xoá đơn của Phần 1 (dòng mở). */
const xoaDon = (w: W, orderId: string) =>
  w.sqlite.prepare("INSERT INTO ord_order_trash (id, order_id, deleted_at, deleted_by, reason, created_at, created_by, updated_at, updated_by) VALUES (?, ?, ?, ?, 'thử', ?, ?, ?, ?)")
    .run(crypto.randomUUID(), orderId, AT, ADM, AT, ADM, AT, ADM);
const huyDon = async (w: W, id: string) => assert.equal((await w.call("POST", `/api/orders/${id}/status`, { as: ADM, body: { status: "cancelled", lyDo: LY_DO_HUY } })).status, 200);
const xacNhan = async (w: W, id: string, as = A) => assert.equal((await w.xacNhanDon(id, as)).status, 200);

test("đơn gắn với hồ sơ: đơn nháp / đã xác nhận / đã HUỶ đều tính (đơn huỷ CÓ tính); đơn ĐÃ XOÁ không tính; câu nêu số đơn", async () => {
  const w = setup();
  const k = hoSo(w, pid(1));
  await kiem(w, "hs", k, [], "chưa có đơn");
  const d1 = await lap(w, A, [svc("ZB1", inDays(3))], { bookerPartyId: k });
  const d2 = await lap(w, A, [svc("ZB1", inDays(4))], { bookerPartyId: k });
  await xacNhan(w, d2.id);
  await kiem(w, "hs", k, ["don_chua_xoa"], "nháp + đã xác nhận");
  assert.equal(soCua(await vuongHs(w, k), "don_chua_xoa"), 2, "câu nêu đúng số đơn");
  await huyDon(w, d2.id);
  assert.equal(soCua(await vuongHs(w, k), "don_chua_xoa"), 2, "đơn đã huỷ vẫn tính");
  xoaDon(w, d1.id);
  xoaDon(w, d2.id);
  await kiem(w, "hs", k, [], "mọi đơn đã xoá ⇒ không vướng");
});

test("việc dở của tài khoản (người LẬP): nháp, đã xác nhận chưa giao tính; đơn HUỶ không tính; đơn đã xoá không tính; người khác không vướng", async () => {
  const w = setup();
  await kiem(w, "tk", A, [], "chưa lập đơn nào");
  const nhap = await lap(w, A, [svc("ZB1", inDays(3))]);
  const xn = await lap(w, A, [svc("ZB1", inDays(4))]);
  await xacNhan(w, xn.id);
  await kiem(w, "tk", A, ["don_dang_lam"], "nháp + đã xác nhận");
  assert.equal(soCua(await vuongTk(w, A), "don_dang_lam"), 2);
  await kiem(w, "tk", B, [], "Bán hàng khác không lập đơn nào");
  await huyDon(w, xn.id);
  assert.equal(soCua(await vuongTk(w, A), "don_dang_lam"), 1, "đơn huỷ không còn là việc dở");
  xoaDon(w, nhap.id);
  await kiem(w, "tk", A, [], "nháp đã xoá không tính");
});

test("đang phụ trách và Bán hàng phụ trách (theo hồ sơ của tài khoản): đơn chưa giao tính; đơn huỷ, đơn đã xoá không tính", async () => {
  const w = setup();
  const d = await lap(w, B, [svc("ZB1", inDays(3))]);
  await xacNhan(w, d.id, B);
  const moDong = (bang: "dsp_assignment" | "dsp_sales_owner", party: string, id: string) =>
    bang === "dsp_assignment"
      ? w.sqlite.prepare("INSERT INTO dsp_assignment (id, order_id, task_kind_code, party_id, status_code, valid_from_at, created_at, updated_at) VALUES (?, ?, 'HANDLE', ?, 'PENDING', ?, ?, ?)").run(id, d.id, party, AT, AT, AT)
      : w.sqlite.prepare("INSERT INTO dsp_sales_owner (id, order_id, party_id, valid_from_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)").run(id, d.id, party, AT, AT, AT);
  w.sqlite.prepare("UPDATE dsp_assignment SET valid_to_at = ?, updated_at = ? WHERE order_id = ? AND valid_to_at IS NULL").run(AT, AT, d.id);
  w.sqlite.prepare("UPDATE dsp_sales_owner SET valid_to_at = ?, updated_at = ? WHERE order_id = ? AND valid_to_at IS NULL").run(AT, AT, d.id);
  moDong("dsp_assignment", `pty-${A}`, "pt-a");
  moDong("dsp_sales_owner", `pty-${A}`, "bh-a");
  await kiem(w, "tk", A, ["don_dang_phu_trach", "ban_hang_phu_trach"], "A phụ trách + Bán hàng phụ trách đơn chưa giao");
  await kiem(w, "hs", `pty-${A}`, ["don_dang_phu_trach", "ban_hang_phu_trach"], "cùng điều kiện theo hồ sơ");
  xoaDon(w, d.id);
  await kiem(w, "tk", A, [], "đơn đã xoá không tính");
  const d2 = await lap(w, B, [svc("ZB1", inDays(5))]);
  await xacNhan(w, d2.id, B);
  w.sqlite.prepare("UPDATE dsp_assignment SET valid_to_at = ?, updated_at = ? WHERE order_id = ? AND valid_to_at IS NULL").run(AT, AT, d2.id);
  w.sqlite.prepare("INSERT INTO dsp_assignment (id, order_id, task_kind_code, party_id, status_code, valid_from_at, created_at, updated_at) VALUES ('pt-a2', ?, 'HANDLE', ?, 'PENDING', ?, ?, ?)").run(d2.id, `pty-${A}`, AT, AT, AT);
  await kiem(w, "tk", A, ["don_dang_phu_trach"], "đơn mới");
  await huyDon(w, d2.id);
  await kiem(w, "tk", A, [], "đơn huỷ không tính ở việc dở");
});

test("chuyến chưa kết thúc (lái) và xe đang dùng (chủ xe là nhà xe) chặn; xe ngừng dùng thì không", async () => {
  const w = setup();
  const congTy = (w.q("SELECT party_id FROM v_pty_owner_company")[0] as { party_id: string }).party_id;
  const taiXe = hoSo(w, pid(2), "Tài Xế Thử");
  const ngay = inDays(2);
  const bd = Date.parse(`${ngay}T08:00:00+07:00`);
  const xe = (id: string, chu: string) =>
    w.sqlite.prepare(`INSERT INTO vc_vehicle (id, plate_number, plate_key, name, passenger_capacity, owner_party_id, status, valid_from_date, created_at, updated_at)
      VALUES (?, ?, ?, 'Xe thử', 15, ?, 'active', '2026-01-01', ?, ?)`).run(id, `79B${id.slice(-5)}`, `79B${id.slice(-5)}`, chu, AT, AT);
  xe("xe-cong-ty-00001", congTy);
  w.sqlite.prepare(`INSERT INTO vc_trip (id, code, vehicle_id, carrier_party_id, service_date, planned_start_ms, planned_end_ms, earliest_start_ms, rest_minutes_snapshot, last_cmd_id, created_at, updated_at)
    VALUES ('tr-xoa-1', 'CX-XOA-1', 'xe-cong-ty-00001', ?, ?, ?, ?, ?, 30, ?, ?, ?)`).run(congTy, ngay, bd, bd + 7200e3, bd, crypto.randomUUID(), AT, AT);
  w.sqlite.prepare("INSERT INTO vc_trip_driver (id, trip_id, driver_party_id, valid_from_at, created_at, updated_at) VALUES ('dr-xoa-1', 'tr-xoa-1', ?, ?, ?, ?)").run(taiXe, AT, AT, AT);
  await kiem(w, "hs", taiXe, ["chuyen_chua_xong"], "đang lái chuyến PLANNED");
  // Nhà xe đối tác đứng tên một xe đang dùng.
  const nhaXe = pid(3);
  w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'ORGANIZATION', 'Nhà Xe Thử', 1, ?, ?)").run(nhaXe, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_organization (party_id, legal_name, created_at, updated_at) VALUES (?, 'Nhà Xe Thử', ?, ?)").run(nhaXe, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_party_role (id, party_id, role_type_code, valid_from_date, created_at, updated_at) VALUES ('r-nx', ?, 'CARRIER', '2026-01-01', ?, ?)").run(nhaXe, AT, AT);
  xe("xe-nha-xe-000002", nhaXe);
  await kiem(w, "hs", nhaXe, ["xe_dang_dung"], "đứng tên xe đang dùng");
  w.sqlite.prepare("UPDATE vc_vehicle SET status = 'retired', valid_to_date = '2026-06-30', updated_at = ? WHERE id = 'xe-nha-xe-000002'").run(AT);
  await kiem(w, "hs", nhaXe, [], "xe đã ngừng dùng");
});

test("tập hồ sơ: hồ sơ phụ đã gộp còn một đơn ĐÃ GIAO ⇒ hồ sơ chính không xoá được", async () => {
  const w = setup();
  const chinh = hoSo(w, pid(4), "Khách Chính");
  const phu = hoSo(w, pid(5), "Khách Phụ");
  const d = await lap(w, A, [svc("ZB1", inDays(0))], { bookerPartyId: phu });
  await xacNhan(w, d.id);
  assert.equal((await w.call("POST", `/api/orders/${d.id}/payments`, { as: A, body: { soTien: 600_000, hinhThuc: "CASH", nguoiThu: "toi" } })).status, 201);
  const giao = await w.call("POST", `/api/orders/${d.id}/delivered`, { as: ADM, body: {} });
  assert.equal(giao.status, 200, giao.text);
  await kiem(w, "hs", chinh, [], "trước khi gộp: hồ sơ chính không vướng");
  const gop = await w.call("POST", `/api/parties/${phu}/merge`, { as: ADM, body: { intoPartyId: chinh, xacNhan: "Khách Phụ" } });
  assert.equal(gop.status, 200, gop.text);
  assert.equal((w.q("SELECT booker_party_id AS b FROM orders WHERE id = ?", d.id)[0] as { b: string }).b, phu, "gộp không dời đơn đã giao");
  await kiem(w, "hs", chinh, ["don_chua_xoa"], "đơn đã giao của hồ sơ phụ tính vào tập");
});

test("câu gác bắt việc CHEN GIỮA lúc đọc và lúc ghi: dựng câu gác khi sạch, rồi lập đơn / gộp hồ sơ mới vào ⇒ lô ném đúng dấu", async () => {
  const w = setup();
  const k = hoSo(w, pid(6), "Khách Chen");
  assert.deepEqual(await vuongHs(w, k), []);
  const gac = await app.cauGacXoaHoSo(w.env.DB, k);
  await lap(w, A, [svc("ZB1", inDays(3))], { bookerPartyId: k });
  assert.equal(await chayGac(gac, w), "don_chua_xoa", "đơn chen vào sau lúc dựng câu gác");
  // Gộp chen giữa: tập đọc lúc dựng câu gác chỉ có hồ sơ chính.
  const chinh = hoSo(w, pid(7), "Chính Chen");
  const phu = hoSo(w, pid(8), "Phụ Chen");
  const gac2 = await app.cauGacXoaHoSo(w.env.DB, chinh);
  const gop = await w.call("POST", `/api/parties/${phu}/merge`, { as: ADM, body: { intoPartyId: chinh, xacNhan: "Phụ Chen" } });
  assert.equal(gop.status, 200, gop.text);
  assert.equal(await chayGac(gac2, w), "tap_ho_so_doi", "tập hồ sơ đổi giữa lúc đọc và lúc ghi");
  assert.equal(await gacHs(w, chinh), null, "dựng lại câu gác trên tập mới ⇒ qua");
  // Tài khoản: câu gác việc dở của người lập.
  const gac3 = await app.cauGacXoaTaiKhoan(w.env.DB, B);
  await lap(w, B, [svc("ZB1", inDays(3))]);
  assert.equal(await chayGac(gac3, w), "don_dang_lam");
});

test("tài khoản chưa có hồ sơ (dữ liệu cũ): chỉ xét việc riêng của tài khoản; tài khoản không có ⇒ ném (route trả 503 qua ctx)", async () => {
  const w = setup();
  w.sqlite.prepare("INSERT INTO staff (id, full_name, phone, pin_hash, role, active, created_at, party_id) VALUES ('tk-khong-ho-so', '', '0907000099', 'x', 'sales', 1, ?, NULL)").run(AT);
  await kiem(w, "tk", "tk-khong-ho-so", [], "không hồ sơ, không việc");
  await assert.rejects(() => vuongTk(w, "khong-co-tai-khoan-nay"));
  await assert.rejects(() => app.cauGacXoaTaiKhoan(w.env.DB, "khong-co-tai-khoan-nay"));
});
