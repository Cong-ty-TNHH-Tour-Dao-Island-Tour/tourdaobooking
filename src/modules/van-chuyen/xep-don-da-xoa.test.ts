// ADR-0238 Đ1 (kế hoạch 2026-12-01 Phần 1, Task 6 vòng sửa 1): lệnh đưa chặng vào xe với chặng của ĐƠN ĐÃ XOÁ. Từ Task 6, `lichChungChang` bỏ đơn ở Thùng rác nên chặng đó rơi sang nhánh
// «chặng ngoài lịch» (I38) — trước sửa, nhánh đó gắn lý do sai «Ngày đón … đã đổi ra ngoài ngày chạy» KÈM MÃ ĐƠN (409). Nay: 410 «Dữ liệu này đã bị xoá», không mã / id đơn, như trước
// Task 6 (trigger 0196 + router). Đối chứng: đơn CÒN SỐNG có ngày đón thật sự ngoài ngày chạy vẫn 409 GIO_HEN_NGOAI_CHUYEN kèm mã đơn. Chạy CẢ ứng dụng trên SQLite thật, đồng hồ giả
// (tests/audit/dieu-phoi-khung.mjs). Tên, SĐT GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { ADM, DRIVER, SALES, SUP, batDongHo, chiTiet, chuyenSan, denGio, don, setup, taoChuyen, tienDo, uuid, xe } from "../../../tests/audit/dieu-phoi-khung.mjs";
import { CAU_DA_XOA } from "../../shared/thung-rac.ts";

const LY_DO_XOA = "Nhập trùng đơn, đơn thật đã lập lại";
async function xoa(w: any, id: string) {
  const r = await w.call("POST", `/api/orders/${id}/xoa`, { as: SUP, body: { lyDo: LY_DO_XOA } });
  assert.equal(r.status, 200, r.text);
}
const soSuat = (w: any, tripId: string) => Number(w.q("SELECT count(*) AS n FROM vc_trip_allocation WHERE trip_id = ?", tripId)[0].n);
function la410(r: any, d: { id: string; code: string }, ten: string) {
  assert.equal(r.status, 410, `${ten}: ${r.text.slice(0, 300)}`);
  assert.deepEqual(r.json, { error: { code: "da_xoa", message: CAU_DA_XOA } }, ten);
  assert.ok(!r.text.includes(d.code) && !r.text.includes(d.id), `${ten}: không mã đơn, không id đơn`);
}

test("Xếp (phan-bo) chặng của đơn đã xoá ⇒ 410, không mã đơn, không mở suất; đối chứng: đơn còn sống ngày đón ngoài ngày chạy ⇒ vẫn 409 GIO_HEN_NGOAI_CHUYEN kèm mã đơn", async () => {
  const tat = batDongHo();
  try {
    const w = setup();
    const d = await don(w, {});
    const ngoai = await don(w, { ngay: "2027-03-14" }); // ngoài khoảng đọc quanh ngày chạy (ngày chạy ± 1)
    const c = await taoChuyen(w, { xe: xe(w), taiXe: `pty-${DRIVER}` });
    await xoa(w, d.id);
    const ct = await chiTiet(w, c.chuyen.id);
    const truoc = soSuat(w, c.chuyen.id);
    const r = await w.call("POST", `/api/van-chuyen/chuyen/${c.chuyen.id}/phan-bo`, { as: SALES, body: { version: ct.chuyen.version, requestId: uuid(), chang: [{ legId: d.legId, soSuat: 2 }] } });
    la410(r, d, "xếp chặng của đơn đã xoá");
    // Lẫn với chặng của đơn còn sống ngoài lịch: 410 thắng (không lộ mã đơn đã xoá trong danh sách lý do).
    const lan = await w.call("POST", `/api/van-chuyen/chuyen/${c.chuyen.id}/phan-bo`, { as: SALES, body: { version: ct.chuyen.version, requestId: uuid(), chang: [{ legId: ngoai.legId, soSuat: 2 }, { legId: d.legId, soSuat: 2 }] } });
    la410(lan, d, "xếp lẫn chặng đơn sống ngoài lịch và chặng đơn đã xoá");
    assert.equal(soSuat(w, c.chuyen.id), truoc, "không mở suất nào");
    // Đối chứng: không nới — đơn còn sống, ngày đón thật sự ngoài ngày chạy.
    const dc = await w.call("POST", `/api/van-chuyen/chuyen/${c.chuyen.id}/phan-bo`, { as: SALES, body: { version: ct.chuyen.version, requestId: uuid(), chang: [{ legId: ngoai.legId, soSuat: 2 }] } });
    assert.equal(dc.status, 409, dc.text);
    assert.equal(dc.json.error.code, "chang_khong_hop_le");
    assert.deepEqual(dc.json.error.lyDo.map((x: any) => x.ma), ["GIO_HEN_NGOAI_CHUYEN"]);
    assert.ok(dc.json.error.lyDo[0].loiNhan.includes(ngoai.code), "đơn còn sống: lý do kèm mã đơn như cũ");
  } finally {
    tat();
  }
});

test("Thêm điểm khi xe đang chạy (them-diem, điều chỉnh khẩn cấp) với chặng của đơn đã xoá ⇒ 410, không mã đơn, không mở suất", async () => {
  const tat = batDongHo();
  try {
    const w = setup();
    const a = await chuyenSan(w);
    const d = await don(w, { gio: "13:30", noiDon: "Khách sạn Hai Dò Tìm" });
    await xoa(w, d.id);
    denGio("12:40");
    const xb = await tienDo(w, "tai-xe", a.id, "xuat-ben");
    assert.equal(xb.status, 200, xb.text);
    denGio("12:41");
    const ct = await chiTiet(w, a.id, ADM);
    const truoc = soSuat(w, a.id);
    const r = await w.call("POST", `/api/van-chuyen/chuyen/${a.id}/them-diem`, {
      as: SALES, body: { version: ct.chuyen.version, requestId: uuid(), chang: [{ legId: d.legId, soSuat: 2 }], phaLe: { lyDo: "PHA_LE_SU_CO" } },
    });
    la410(r, d, "thêm điểm khi xe chạy với chặng của đơn đã xoá");
    assert.equal(soSuat(w, a.id), truoc, "không mở suất nào");
  } finally {
    tat();
  }
});
