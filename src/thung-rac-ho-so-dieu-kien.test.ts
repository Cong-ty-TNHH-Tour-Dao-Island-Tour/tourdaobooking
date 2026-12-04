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

// ---- Tiền và thoả thuận thương mại (billing, pricing) ---------------------------------------------------------------------------------------------------------
const homQuaVn = () => inDays(-1);
/** Hồ sơ mang một vai (nhà cung cấp, đại lý…) — không tài khoản. */
function hoSoVai(w: W, id: string, vai: string, ten: string): string {
  w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'ORGANIZATION', ?, 1, ?, ?)").run(id, ten, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_organization (party_id, legal_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(id, ten, AT, AT);
  w.sqlite.prepare("INSERT INTO pty_party_role (id, party_id, role_type_code, valid_from_date, created_at, updated_at) VALUES (?, ?, ?, '2026-01-01', ?, ?)").run(`r-${id}`, id, vai, AT, AT);
  return id;
}

test("số dư: xét MỌI cặp nợ — số dư giữa hai bên đều không phải công ty chủ ⇒ chặn cả hai bên; cặp về 0 ⇒ hết chặn", async () => {
  const w = setup();
  const x = hoSo(w, pid(11), "Bên X");
  const y = hoSo(w, pid(12), "Bên Y");
  const d = await lap(w, A, [svc("ZB1", inDays(3))]);
  // Dòng sổ thẳng (sổ chỉ thêm; loại «Hoa hồng» giữa hai bên đều không phải công ty chủ — đủ để thấy phép cộng theo CẶP, không phải đường nghiệp vụ thật).
  const dong = (id: string, no: string, duocNo: string) =>
    w.sqlite.prepare("INSERT INTO bil_debt_line (id, posting_id, debtor_party_id, creditor_party_id, amount, kind_code, order_id, created_at, updated_at) VALUES (?, 'ps-xy', ?, ?, 150000, 'HOA_HONG', ?, ?, ?)").run(id, no, duocNo, d.id, AT, AT);
  w.sqlite.prepare("INSERT INTO bil_posting (id, kind_code, order_id, occurred_date, created_at, updated_at) VALUES ('ps-xy', 'SETTLEMENT', ?, '2026-11-01', ?, ?)").run(d.id, AT, AT);
  dong("ln-xy", x, y);
  const congTy = (w.q("SELECT party_id FROM v_pty_owner_company")[0] as { party_id: string }).party_id;
  assert.notEqual(x, congTy);
  await kiem(w, "hs", x, ["so_du"], "bên nợ");
  await kiem(w, "hs", y, ["so_du"], "bên được nợ");
  dong("ln-yx", y, x);
  await kiem(w, "hs", x, [], "dòng ngược chiều cùng số ⇒ số dư của cặp về 0");
  await kiem(w, "hs", y, [], "dòng ngược chiều cùng số ⇒ số dư của cặp về 0");
});

test("Trả sau: đơn trả sau còn nợ chặn kể cả khi đơn ĐÃ XOÁ; hạn mức trả sau mở chặn tới khi «Đóng hạn mức»; câu gác bắt công nợ trả sau đổi giữa lúc đọc và lúc ghi", async () => {
  const w = setup();
  const DT = "0e238222-0000-4000-8000-00000000d701";
  const ben = `pty-${DT}`;
  const { seedStaff } = await import("../tests/audit/harness.mjs");
  const { SUP } = await import("../tests/audit/xac-nhan-khung.mjs");
  seedStaff(w.sqlite, { id: DT, phone: "0900000071", name: "Đại Lý Trả Sau", perms: ["PARTNER"] });
  assert.equal((await w.call("POST", "/api/tra-sau/han-muc", { as: SUP, body: { partyId: ben, hanMuc: 10_000_000, gioTra: 36, gioAnHan: 12, lyDo: "thử" } })).status, 201);
  await kiem(w, "hs", ben, ["han_muc_tra_sau"], "hạn mức mở");
  const r = await w.call("POST", "/api/orders", { as: A, body: { customerName: "Khách Trả Sau", customerPhone: "0912345678", bookerPartyId: ben, paymentTerm: "CREDIT", services: [svc("ZB1", inDays(2))] } });
  assert.equal(r.status, 201, r.text);
  await xacNhan(w, r.json.order.id);
  await kiem(w, "hs", ben, ["don_chua_xoa", "tra_sau_con_no", "han_muc_tra_sau"], "đơn trả sau còn sống còn nợ");
  const x = await w.call("POST", `/api/orders/${r.json.order.id}/xoa`, { as: SUP, body: { lyDo: "Nhập trùng đơn" } });
  assert.equal(x.status, 200, x.text);
  await kiem(w, "hs", ben, ["tra_sau_con_no", "han_muc_tra_sau"], "đơn đã xoá: không còn «đơn gắn», nợ trả sau vẫn tính (chủ C2)");
  await kiem(w, "tk", DT, ["tra_sau_con_no", "han_muc_tra_sau"], "tài khoản xét cả hồ sơ của nó");
  const gac = await app.cauGacXoaHoSo(w.env.DB, ben);
  assert.equal((await w.call("POST", `/api/tra-sau/han-muc/${ben}/ngung`, { as: SUP, body: {} })).status, 200, "Đóng hạn mức (đường thật)");
  await kiem(w, "hs", ben, ["tra_sau_con_no"], "đã đóng hạn mức");
  const nem = new Set<string>();
  for (const c of gac) { const m = await chayGac([c], w); if (m) nem.add(m); }
  assert.ok(nem.has("tra_sau_doi"), "câu gác dựng trước khi đóng hạn mức bắt phiên bản công nợ trả sau đã đổi");
  assert.equal(nem.has("han_muc_tra_sau"), false, "hạn mức đã đóng: câu gác hạn mức qua");
});

test("điều khoản nhà cung cấp còn hiệu lực ⇒ không xoá được; (đối chứng) bỏ qua điều kiện mà xoá thì xác nhận đơn của dịch vụ đó HỎNG; ngừng điều khoản bằng route thật rồi xoá ⇒ xác nhận đơn vẫn chạy", async () => {
  const w = setup();
  const { SUP } = await import("../tests/audit/xac-nhan-khung.mjs");
  const ncc = hoSoVai(w, pid(21), "SUPPLIER", "Nhà Cung Cấp Thử");
  const t = await w.call("POST", "/api/pricing/cung-ung", { as: SUP, body: { phamVi: "SERVICE", catalogCode: "ZB1", nguoiBanPartyId: ncc, tyLeMuaBp: 8000, tuNgay: "2026-01-01" } });
  assert.equal(t.status, 201, t.text);
  const termId = t.json.dong.id as string;
  await kiem(w, "hs", ncc, ["dieu_khoan_cung_ung"], "điều khoản đang hiệu lực");
  // Đối chứng (vì sao phải chặn): đặt thẳng dòng Thùng rác khi điều khoản còn mở ⇒ xác nhận đơn ZB1 của NGƯỜI KHÁC vấp trigger xoa_hs_ord_service_terms.
  const trashId = crypto.randomUUID();
  w.sqlite.prepare("INSERT INTO pty_party_trash (id, party_id, nguon, deleted_at, deleted_by, created_at, created_by, updated_at, updated_by) VALUES (?, ?, 'HO_SO', ?, ?, ?, ?, ?, ?)").run(trashId, ncc, AT, SUP, AT, SUP, AT, SUP);
  const hong = await lap(w, B, [svc("ZB1", inDays(3))]);
  const xnHong = await w.xacNhanDon(hong.id, B);
  assert.equal(xnHong.status, 410, "xác nhận đơn của người khác hỏng (410 «đã bị xoá») khi nhà cung cấp đã xoá mà điều khoản còn mở");
  assert.equal(xnHong.json?.error?.code, "da_xoa");
  w.sqlite.prepare("UPDATE pty_party_trash SET restored_at = ?, restored_by = ?, restore_reason = 'đối chứng', updated_at = ?, updated_by = ? WHERE id = ?").run(AT, SUP, AT, SUP, trashId);
  // Đường đúng: ngừng điều khoản (ngày cuối = hôm qua) ở màn «Nhà cung cấp» ⇒ hết vướng ⇒ xoá ⇒ xác nhận đơn ZB1 vẫn chạy, bên bán về công ty chủ.
  const dong = await w.call("POST", `/api/pricing/cung-ung/${termId}/dong`, { as: SUP, body: { denNgay: homQuaVn() } });
  assert.equal(dong.status, 200, dong.text);
  await kiem(w, "hs", ncc, [], "điều khoản đã ngừng (ngày cuối đã qua)");
  w.sqlite.prepare("INSERT INTO pty_party_trash (id, party_id, nguon, deleted_at, deleted_by, created_at, created_by, updated_at, updated_by) VALUES (?, ?, 'HO_SO', ?, ?, ?, ?, ?, ?)").run(crypto.randomUUID(), ncc, AT, SUP, AT, SUP, AT, SUP);
  const tot = await lap(w, B, [svc("ZB1", inDays(4))]);
  const xn = await w.xacNhanDon(tot.id, B);
  assert.equal(xn.status, 200, xn.text);
  const congTy = (w.q("SELECT party_id FROM v_pty_owner_company")[0] as { party_id: string }).party_id;
  assert.deepEqual(w.q("SELECT DISTINCT seller_party_id AS s FROM ord_service_terms WHERE order_id = ?", tot.id).map((x: any) => x.s), [congTy], "bên bán về công ty chủ");
});

test("mức hoa hồng riêng và cấp riêng: đang hiệu lực, SẮP ÁP đều chặn; đã huỷ hoặc ngày cuối đã qua thì không", async () => {
  const w = setup();
  const dl = hoSoVai(w, pid(31), "TRAVEL_AGENCY", "Đại Lý Thử");
  w.sqlite.prepare("INSERT INTO prc_rate_tier (code, name, name_key, active, created_at, updated_at) VALUES ('CAP-THU-XOA', 'Cấp thử xoá', 'cap thu xoa', 1, ?, ?)").run(AT, AT);
  const muc = (id: string, tu: string, den: string | null) =>
    w.sqlite.prepare("INSERT INTO prc_commission_rule (id, target_party_id, scope, kind, rate_bp, valid_from_date, valid_to_date, created_at, updated_at) VALUES (?, ?, 'ALL', 'RATE', 500, ?, ?, ?, ?)").run(id, dl, tu, den, AT, AT);
  muc("muc-cu", "2026-01-01", "2026-02-01");
  w.sqlite.prepare("INSERT INTO prc_party_tier (id, party_id, tier_code, valid_from_date, valid_to_date, created_at, updated_at) VALUES ('cap-cu', ?, 'CAP-THU-XOA', '2026-01-01', '2026-02-01', ?, ?)").run(dl, AT, AT);
  await kiem(w, "hs", dl, [], "chỉ còn dòng đã hết hạn");
  muc("muc-sap", inDays(10), null);
  w.sqlite.prepare("INSERT INTO prc_party_tier (id, party_id, tier_code, valid_from_date, created_at, updated_at) VALUES ('cap-sap', ?, 'CAP-THU-XOA', ?, ?, ?)").run(dl, inDays(10), AT, AT);
  await kiem(w, "hs", dl, ["muc_hoa_hong_rieng", "cap_rieng"], "mức riêng, cấp riêng sắp áp");
  w.sqlite.prepare("UPDATE prc_commission_rule SET voided_at = ?, voided_by = ?, updated_at = ? WHERE id = 'muc-sap'").run(AT, ADM, AT);
  w.sqlite.prepare("UPDATE prc_party_tier SET voided_at = ?, voided_by = ?, updated_at = ? WHERE id = 'cap-sap'").run(AT, ADM, AT);
  await kiem(w, "hs", dl, [], "đã huỷ");
  muc("muc-nay", "2026-03-01", null);
  await kiem(w, "hs", dl, ["muc_hoa_hong_rieng"], "đang hiệu lực, chưa có ngày cuối");
  w.sqlite.prepare("UPDATE prc_commission_rule SET valid_to_date = ?, updated_at = ? WHERE id = 'muc-nay'").run(inDays(0), AT);
  await kiem(w, "hs", dl, ["muc_hoa_hong_rieng"], "ngày cuối là hôm nay: vẫn còn hiệu lực hôm nay");
});
