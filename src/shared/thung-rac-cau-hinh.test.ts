// ADR-0238 Phần 3 (Task 2): phần thuần của Thùng rác cấu hình — «đã ngừng bán» là CÓ dòng ghi đè hidden = 1 (cùng định nghĩa trigger xoa_dv_trash_chua_tat, ruling 11); lời báo chua_tat:
// khác da_xoa:; mỗi loại cấu hình có câu 503 riêng.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CAU_CHUA_KIEM_CAU_HINH, CAU_DICH_VU_CHUA_NGUNG_BAN, daNgungBan, laLoiChuaTat } from "./thung-rac-cau-hinh.ts";

test("daNgungBan: chỉ khi có dòng ghi đè hidden = 1 — không ghi đè, ghi đè giá mà vẫn bán ⇒ chưa ngừng bán (dịch vụ chỉ rời Sheet cũng vậy)", () => {
  assert.equal(daNgungBan({ override: { hidden: true } }), true);
  assert.equal(daNgungBan({ override: { hidden: false } }), false);
  assert.equal(daNgungBan({ override: null }), false);
});

test("laLoiChuaTat: nhận lời báo trigger ruling 11, không nhận da_xoa: hay lỗi khác", () => {
  assert.equal(laLoiChuaTat(new Error("D1_ERROR: chua_tat: dịch vụ chưa ngừng bán — phải Ngừng bán trước khi xoá: SQLITE_CONSTRAINT")), true);
  assert.equal(laLoiChuaTat(new Error("da_xoa: Dữ liệu này đã bị xoá")), false);
  assert.equal(laLoiChuaTat("UNIQUE constraint failed: ctl_service_trash.catalog_code"), false);
});

test("câu tiếng Việt có dấu, không rỗng", () => {
  for (const c of [...Object.values(CAU_CHUA_KIEM_CAU_HINH), CAU_DICH_VU_CHUA_NGUNG_BAN]) assert.match(c, /[ạ-ỹ]/);
});
