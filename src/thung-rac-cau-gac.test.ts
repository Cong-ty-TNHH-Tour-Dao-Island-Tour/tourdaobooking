// ADR-0238 (vòng sửa 1 của người soát Task 3, I-1): CÂU GÁC của lô Xoá đơn — mỗi module chủ dữ liệu (van-chuyen, ve-dien-tu, billing, orders) công bố một câu CHƯA CHẠY có CÙNG điều kiện
// với câu đọc mà route Xoá dùng để báo «Còn N …» / «đơn có tiền». Bài này đọc câu đã đăng ký (`defineSql`) và khẳng định câu gác = khuôn `json_extract` hỏng + ĐÚNG phần điều kiện của câu
// đọc (sửa một bên mà quên bên kia ⇒ đỏ), và trên SQLite thật lời báo của câu gác mang đúng dấu để route dịch (`loaiChanXoa`). Hành vi đầu-cuối (chen giữa đọc và ghi): src/thung-rac-don.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { registeredSql } from "./shared/sql-registry.ts";
import { DAU_CHAN_XOA, loaiChanXoa, type LoaiChanXoa } from "./shared/thung-rac.ts";

await import("./modules/van-chuyen/chuyen-repo.ts");
await import("./modules/ve-dien-tu/repository.ts");
await import("./modules/billing/repository.ts");
await import("./modules/orders/thung-rac-repo.ts");

const sqlCua = (khoa: string): string => {
  const e = registeredSql().find((x) => `${x.module}.${x.name}` === khoa);
  assert.ok(e, `chưa đăng ký câu ${khoa}`);
  return e.sql;
};
const gacMau = (loai: LoaiChanXoa, dieuKien: string) => `SELECT json_extract('{}', '${DAU_CHAN_XOA[loai]}') WHERE ${dieuKien}`;

test("câu gác khách trên chuyến (van-chuyen) và vé đã cấp (ve-dien-tu) = EXISTS trên ĐÚNG phần FROM … WHERE của câu đếm", () => {
  for (const [doc, gac, loai] of [
    ["van-chuyen.khach_tren_chuyen_chua_xong", "van-chuyen.chan_xoa_khach_tren_chuyen", "khach"],
    ["ve-dien-tu.giu_cua_don", "ve-dien-tu.chan_xoa_ve_da_cap", "ve"],
  ] as const) {
    const dem = sqlCua(doc);
    assert.match(dem, /^SELECT count\(\*\) AS n FROM /, doc);
    const dk = dem.slice("SELECT count(*) AS n ".length);
    assert.equal(sqlCua(gac), gacMau(loai, `EXISTS (SELECT 1 ${dk})`), gac);
  }
});

test("câu gác đơn có tiền (billing) = ĐÚNG biểu thức của donDaCoDongTien; câu gác lời khai đặt cọc (orders) mang dấu tiền", () => {
  const doc = sqlCua("billing.don_da_co_dong_tien");
  assert.match(doc, /^SELECT \(EXISTS .* AS co$/s);
  const dk = doc.slice("SELECT ".length, -" AS co".length);
  assert.equal(sqlCua("billing.chan_xoa_don_co_tien"), gacMau("tien", dk));
  assert.equal(sqlCua("orders.thung_rac_chan_loi_khai_coc"), gacMau("tien", "(SELECT o.declared_deposit FROM orders o WHERE o.id = ?1) > 0"));
});

test("trên SQLite thật: điều kiện đúng ⇒ câu gác ném lỗi mang đúng dấu (loaiChanXoa nhận ra); điều kiện sai ⇒ không ném, không dòng; lỗi lạ ⇒ null", () => {
  const db = new DatabaseSync(":memory:");
  for (const loai of Object.keys(DAU_CHAN_XOA) as LoaiChanXoa[]) {
    assert.throws(() => db.prepare(gacMau(loai, "1")).all(), (e: unknown) => loaiChanXoa(e) === loai, loai);
    assert.deepEqual(db.prepare(gacMau(loai, "0")).all(), [], loai);
  }
  assert.equal(loaiChanXoa(new Error("UNIQUE constraint failed: ord_order_trash.order_id")), null);
  assert.equal(loaiChanXoa(new Error("da_xoa: Dữ liệu này đã bị xoá")), null);
});
