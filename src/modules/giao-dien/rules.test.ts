import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dungCss, etagCss } from "../../shared/giao-dien.ts";
import { chiTietDoi, traLoiCss } from "./rules.ts";

// ---- ETag của /giao-dien.css (ADR-0241 Đ(e); phát hiện 1 của người kiểm độc lập lô 1, 05/12: trước đây chỉ e2e cần mạng canh chỗ này) ----
test("traLoiCss: ETag theo nội dung CSS vừa dựng; 304 chỉ khi If-None-Match khớp ETag đó (bẫy z9)", async () => {
  const BIEN = JSON.stringify({ "chu-de": "bien" });
  const chua = await traLoiCss(null, null);
  assert.equal(chua.status, 200);
  assert.equal(chua.than, dungCss({}));
  assert.equal(chua.etag, await etagCss(chua.than));
  const bien = await traLoiCss(BIEN, null);
  assert.notEqual(bien.etag, chua.etag, "đổi chủ đề mà ETag đứng yên ⇒ máy đã đệm giữ màu cũ");
  assert.equal(bien.etag, await etagCss(bien.than));
  // Máy đã đệm bản «chưa chọn» hỏi lại sau khi Toàn quyền chọn Biển: phải nhận CSS mới, không phải 304.
  const hoiLai = await traLoiCss(BIEN, chua.etag);
  assert.equal(hoiLai.status, 200);
  assert.equal(hoiLai.than, bien.than);
  // ETag kiểu cũ theo số phiên bản («"v3"») không bao giờ được 304.
  assert.equal((await traLoiCss(BIEN, '"v3"')).status, 200);
  const khop = await traLoiCss(BIEN, bien.etag);
  assert.equal(khop.status, 304);
  assert.equal(khop.etag, bien.etag);
  // Dòng hỏng đọc như chưa chọn (docTokensDaLuu không ném).
  assert.equal((await traLoiCss("{hỏng", null)).etag, chua.etag);
});

test("phucVuCss của index.ts chỉ trả lời qua traLoiCss — không tự dựng CSS / ETag, không đọc version (bẫy z9)", () => {
  const ma = readFileSync(new URL("./index.ts", import.meta.url), "utf8");
  const dau = ma.indexOf("async function phucVuCss");
  assert.ok(dau >= 0, "không tìm thấy phucVuCss trong index.ts");
  const than = ma.slice(dau, ma.indexOf("\n}\n", dau));
  assert.match(than, /traLoiCss\(/);
  assert.doesNotMatch(than, /etagCss\(|dungCss\(|version/);
});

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
