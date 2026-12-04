import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { DAU_CHAN_QUYEN_XOA, cauChotMau, loaiChanQuyenXoa, type LoaiChanQuyenXoa } from "./quyen-xoa-theo-vai.ts";

test("trên SQLite thật: điều kiện hỏng ⇒ câu chốt ném lỗi mang ĐÚNG dấu của nó (mỗi lý do một dấu); điều kiện ổn ⇒ không ném; lỗi lạ ⇒ null", () => {
  const db = new DatabaseSync(":memory:");
  const loai = Object.keys(DAU_CHAN_QUYEN_XOA) as LoaiChanQuyenXoa[];
  assert.equal(new Set(Object.values(DAU_CHAN_QUYEN_XOA)).size, loai.length, "dấu không trùng nhau");
  for (const l of loai) {
    assert.throws(() => db.prepare(cauChotMau(l, "1")).all(), (e: unknown) => loaiChanQuyenXoa(e) === l, l);
    assert.deepEqual(db.prepare(cauChotMau(l, "0")).all(), [], l);
  }
  assert.equal(loaiChanQuyenXoa(new Error("UNIQUE constraint failed: stf_role_grant_policy.valid_from_at")), null);
  assert.equal(loaiChanQuyenXoa(new Error("lc1: lỗi khác")), null);
});
