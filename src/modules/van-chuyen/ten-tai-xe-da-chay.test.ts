// TÊN NGƯỜI ĐÃ LÁI TRÊN CHUYẾN ĐÃ CHẠY (lời chủ P2-1; ADR-0238 Phần 2, Task 6 — Minor 2 của soát phần 1, ruling 30): chuyến ĐÃ KẾT THÚC (ENDED, ENDED_INTERRUPTED) giữ tên
// người đã lái kể cả người đã xoá; chuyến đã HUỶ chưa từng chạy nên không phải dòng lịch sử — người lái không còn ở bảng tài xế điều phối hiện câu trung tính như chuyến
// lên kế hoạch. Chạy trên khung thử (cả ứng dụng + SQLite thật), xoá bằng route Xoá thật.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { NGAY, SALES, SUP, batDongHo, setup, taoChuyen, thanhTaiXe, tienDo, uuid, xe } from "../../../tests/audit/dieu-phoi-khung.mjs";

const AT = "2026-09-01T00:00:00.000Z";
const TEN = "Tài Xế Huỷ Qzvw";
const KHONG_CON = "(không còn là tài xế)";

test("ruling 30 — tài xế (hồ sơ không tài khoản) ở Thùng rác: chuyến đã kết thúc giữ TÊN ở chi tiết chuyến và lịch ngày; chuyến đã huỷ mà dòng lái chưa đóng (dữ liệu lệch) hiện câu trung tính, không tên; huỷ bằng lệnh thật đóng dòng lái ⇒ không tài xế", async () => {
  const tat = batDongHo();
  try {
    const w = setup();
    const tx = `pty-${uuid()}`;
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', ?, 1, ?, ?)").run(tx, TEN, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(tx, TEN, AT, AT);
    thanhTaiXe(w, tx);
    // A: chuyến đã kết thúc (gián đoạn). B: chuyến huỷ bằng lệnh thật. C: chuyến huỷ mà dòng lái còn mở (dữ liệu lệch — chèn thẳng trạng thái).
    const a = (await taoChuyen(w, { xe: xe(w), taiXe: tx, bd: "12:30", kt: "14:00" })).chuyen.id as string;
    assert.equal((await tienDo(w, "van-phong", a, "xuat-ben")).status, 200, "xuất bến");
    assert.equal((await tienDo(w, "van-phong", a, "ket-thuc-gian-doan", { lyDo: "GIAN_DOAN_XE_HONG" })).status, 200, "kết thúc");
    const b = (await taoChuyen(w, { xe: xe(w), taiXe: tx, bd: "15:00", kt: "16:00" })).chuyen.id as string;
    const vb = (await w.call("GET", `/api/van-chuyen/chuyen/${b}`, { as: SALES })).json.chuyen.version as number;
    const h = await w.call("POST", `/api/van-chuyen/chuyen/${b}/huy`, { as: SALES, body: { version: vb, requestId: uuid(), lyDo: "HUY_KHAC" } });
    assert.equal(h.status, 200, h.text);
    const c = (await taoChuyen(w, { xe: xe(w), taiXe: tx, bd: "17:00", kt: "18:00" })).chuyen.id as string;
    w.sqlite.prepare("UPDATE vc_trip SET status = 'CANCELLED', cancel_reason_code = 'HUY_KHAC', version = version + 1 WHERE id = ?").run(c);
    assert.equal(w.q("SELECT count(*) n FROM vc_trip_driver WHERE trip_id = ? AND valid_to_at IS NULL", c)[0].n, 1, "C: dòng lái còn mở");
    const r = await w.call("POST", `/api/parties/${tx}/xoa`, { as: SUP, body: {} });
    assert.equal(r.status, 200, `xoá tài xế bằng route Xoá: ${r.text}`);
    const taiXe = async (id: string) => (await w.call("GET", `/api/van-chuyen/chuyen/${id}`, { as: SALES })).json.chuyen.taiXe as { ten: string } | null;
    assert.equal((await taiXe(a))?.ten, TEN, "chuyến đã kết thúc giữ tên người đã lái (P2-1)");
    assert.equal(await taiXe(b), null, "huỷ bằng lệnh thật đóng dòng lái ⇒ chuyến huỷ không có tài xế");
    assert.equal((await taiXe(c))?.ten, KHONG_CON, "chuyến huỷ không phải chuyến đã chạy ⇒ câu trung tính, không tên");
    const lich = await w.call("GET", `/api/van-chuyen/lich?ngay=${NGAY}`, { as: SALES });
    assert.equal(lich.status, 200, lich.text);
    const tom = (id: string) => (lich.json.chuyen as { id: string; taiXe: { ten: string } | null }[]).find((x) => x.id === id);
    assert.equal(tom(a)?.taiXe?.ten, TEN, "lịch ngày: chuyến đã kết thúc giữ tên");
    assert.equal(tom(c)?.taiXe?.ten, KHONG_CON, "lịch ngày: chuyến huỷ không tên");
  } finally {
    tat();
  }
});

test("ruling 30 (vòng sửa 1 Task 6 phần 2, soát m8) — chuyến ĐANG CHẠY của người THÔI lái (không xoá): người đó rời bảng tài xế điều phối ⇒ chi tiết chuyến và lịch ngày hiện câu trung tính «(không còn là tài xế)» như trước Phần 1 — tên người đã lái chỉ giữ trên chuyến đã kết thúc", async () => {
  const tat = batDongHo();
  try {
    const w = setup();
    const tx = `pty-${uuid()}`;
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', ?, 1, ?, ?)").run(tx, "Tài Xế Thôi Lái Qzvw", AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, ?, ?, ?)").run(tx, "Tài Xế Thôi Lái Qzvw", AT, AT);
    thanhTaiXe(w, tx);
    const d = (await taoChuyen(w, { xe: xe(w), taiXe: tx, bd: "12:30", kt: "14:00" })).chuyen.id as string;
    assert.equal((await tienDo(w, "van-phong", d, "xuat-ben")).status, 200, "xuất bến");
    // Thôi lái: kết thúc vai tài xế công ty (hồ sơ không xoá — không ở Thùng rác). Chèn thẳng ngày kết thúc: dòng vai do khung thử gieo (thanhTaiXe) mang mã «r-k-…» không đúng khuôn mã
    // dòng của route kết thúc vai (ROW_ID_RE ⇒ 404), và bài chỉ cần trạng thái «không còn ở bảng tài xế điều phối» (câu DRIVERS_FOR_DISPATCH: vai mở = valid_to_date NULL).
    w.sqlite.prepare("UPDATE pty_party_role SET valid_to_date = '2027-03-10', updated_at = ? WHERE party_id = ? AND role_type_code = 'DRIVER_INTERNAL' AND valid_to_date IS NULL").run(AT, tx);
    assert.equal(w.q("SELECT count(*) n FROM v_pty_party_trash WHERE party_id = ?", tx)[0].n, 0, "hồ sơ không ở Thùng rác");
    const ct = (await w.call("GET", `/api/van-chuyen/chuyen/${d}`, { as: SALES })).json.chuyen;
    assert.equal(ct.trangThai, "RUNNING", "chuyến đang chạy");
    assert.equal(ct.taiXe?.ten, KHONG_CON, "chi tiết chuyến: người thôi lái ⇒ câu trung tính, không tên");
    const lich = await w.call("GET", `/api/van-chuyen/lich?ngay=${NGAY}`, { as: SALES });
    assert.equal(lich.status, 200, lich.text);
    assert.equal((lich.json.chuyen as { id: string; taiXe: { ten: string } | null }[]).find((x) => x.id === d)?.taiXe?.ten, KHONG_CON, "lịch ngày: câu trung tính, không tên");
  } finally {
    tat();
  }
});
