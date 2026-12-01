// ADR-0238 Đ4 (kế hoạch 2026-12-01 Task 3): «đơn đã có tiền» đọc MỌI bảng `bil_*` có cột trỏ đơn. Bài này quét LƯỢC ĐỒ THẬT (dựng từ mọi migrations/*.sql) và so với hằng
// `BANG_TIEN_CUA_DON` của hàm `donDaCoDongTien` — thêm một bảng tiền mới có cột trỏ đơn mà quên thêm vào hằng thì đỏ (bảng mới không lọt khỏi luật «đơn có tiền chỉ Toàn quyền xoá»).
// Cùng khuôn cột trỏ đơn với src/migrations-thung-rac-don.test.ts (`order_id`, `target_order_id`, mọi `*_order_id`).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { BANG_TIEN_CUA_DON, donDaCoDongTien } from "./repository.ts";

const DIR = new URL("../../../migrations/", import.meta.url);
const LA_COT_TRO_DON = /(^|_)order_id$/;

function luocDo(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  for (const f of readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort()) db.exec(readFileSync(new URL(f, DIR), "utf8"));
  return db;
}
const db = luocDo();

test("BANG_TIEN_CUA_DON = đúng mọi (bảng bil_*, cột trỏ đơn) của lược đồ thật — không thiếu, không thừa, không trùng", () => {
  const thuc: string[] = [];
  const bang = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'bil\\_%' ESCAPE '\\' ORDER BY name").all() as { name: string }[];
  for (const { name } of bang) {
    for (const c of db.prepare(`PRAGMA table_info(${name})`).all() as { name: string }[]) if (LA_COT_TRO_DON.test(c.name)) thuc.push(`${name}.${c.name}`);
  }
  assert.ok(thuc.length >= 10, `chống bài rỗng: ${thuc.length}`);
  const khai = BANG_TIEN_CUA_DON.map(([b, c]) => `${b}.${c}`);
  assert.equal(new Set(khai).size, khai.length, "trùng mục");
  assert.deepEqual([...khai].sort(), thuc.sort());
});

/** D1 giả tối thiểu trên node:sqlite — chỉ `prepare().bind().first()` mà hàm dùng. */
const d1 = (sqlite: DatabaseSync) => ({
  prepare: (sql: string) => ({ bind: (...a: unknown[]) => ({ first: async () => sqlite.prepare(sql).get(...(a as string[])) ?? null }) }),
}) as unknown as D1Database;

test("donDaCoDongTien: đơn không dòng tiền → false; câu chạy được trên lược đồ thật (ca «có tiền» đi đường thật ở src/thung-rac-don.test.ts — khoản thu qua route)", async () => {
  const AT = "2026-12-01T03:00:00.000Z";
  db.exec(`INSERT INTO staff (id, full_name, phone, pin_hash, role, active, created_at) VALUES ('s-1', '', '0900000001', 'x', 'sales', 1, '${AT}')`);
  db.exec(`INSERT INTO orders (id, order_code, staff_id, status, customer_name, customer_phone, created_at, updated_at) VALUES ('o-trong', 'TD-o-trong', 's-1', 'draft', 'Khách Giả', '0900000009', '${AT}', '${AT}')`);
  assert.equal(await donDaCoDongTien(d1(db), "o-trong"), false);
  // Câu chạy được trên lược đồ thật với MỌI mục của hằng (không có bảng / cột sai tên).
  const sql = `SELECT ${BANG_TIEN_CUA_DON.map(([b, c]) => `(SELECT count(*) FROM ${b} WHERE ${c} = 'o-trong')`).join(" + ")} AS n`;
  assert.equal((db.prepare(sql).get() as { n: number }).n, 0);
});
