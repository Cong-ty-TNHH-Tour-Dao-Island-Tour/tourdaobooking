import { test } from "node:test";
import assert from "node:assert/strict";
import { chiTietDoi } from "./rules.ts";

test("chiTietDoi: nêu nhãn tiếng Việt, cũ → mới, 'mặc định' khi vắng; không đổi → 'Không đổi'", () => {
  assert.equal(chiTietDoi({}, {}), "Không đổi");
  assert.equal(chiTietDoi({ "nen-thanh-tren": "#ffffff" }, {}), "Nền thanh trên: #ffffff → mặc định");
  assert.equal(chiTietDoi({}, { "phong-noi-dung": "nunito" }), "Phông nội dung: mặc định → nunito");
});

test("chiTietDoi: khoá chu-de hiện nhãn «Chủ đề», giá trị là TÊN chủ đề (không phải mã), vắng là «Chưa chọn» (ADR-0241 Đ(g))", () => {
  assert.equal(chiTietDoi({}, { "chu-de": "bien" }), "Chủ đề: Chưa chọn → Biển");
  assert.equal(chiTietDoi({ "chu-de": "tinh" }, { "chu-de": "bien" }), "Chủ đề: Tĩnh → Biển");
  assert.equal(chiTietDoi({ "chu-de": "tinh" }, {}), "Chủ đề: Tĩnh → Chưa chọn");
  assert.equal(chiTietDoi({ "chu-de": "bien" }, { "chu-de": "bien" }), "Không đổi");
  // Dòng chủ đề đứng đầu (nền của mọi núm), các núm sau theo thứ tự khoá như cũ — «chu-chinh» xếp trước «chu-de» theo chữ cái nhưng vẫn đứng sau.
  assert.equal(chiTietDoi({ "chu-chinh": "#000000" }, { "chu-de": "tinh" }), "Chủ đề: Chưa chọn → Tĩnh; Chữ chính: #000000 → mặc định");
});
