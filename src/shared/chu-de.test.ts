// Kho chủ đề giao diện (ADR-0241): dữ liệu thuần ở src/shared/chu-de.ts. Bài này canh tra cứu theo mã, dạng giá trị, số bậc bo và TRẦN RIÊNG của kho.
// Tương phản của từng chủ đề nằm ở src/shared/giao-dien.test.ts (cần giá trị hiệu lực của núm); token thêm có khai ở app.css: src/chu-de-khop-app-css.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHU_DE, KHOA_CHU_DE, TOKEN_THEM, timChuDe } from "./chu-de.ts";
import { NUM } from "./giao-dien.ts";

const HEX = /^#[0-9a-f]{6}$/;
const BO = ["--radius-sm", "--radius-xs", "--radius-md", "--radius-lg", "--radius-tile"];

/**
 * TRẦN RIÊNG của kho chủ đề — ADR-0241 Đ(i), CHỈ ĐƯỢC HẠ (thay Đ5(a) của ADR-0234 vốn chỉ đếm app.css, không thấy giá trị trong tệp này).
 * Số màu = số mã #rrggbb khác nhau của một chủ đề, gộp phần núm và phần token thêm. Đếm lúc viết 05/12/2026: Tĩnh 15, Biển 17.
 * Thêm chủ đề cần ADR hoặc chủ duyệt bằng ảnh (ADR-0241 Đ(a)): chủ đề chưa có dòng trần ở đây là đỏ.
 */
const TRAN_SO_CHU_DE = 2;
const TRAN_MAU_CHU_DE: Readonly<Record<string, number>> = { tinh: 15, bien: 17 };

test("timChuDe: tra đúng mã trong kho; mã lạ, không phải chuỗi, chuỗi chèn CSS, tên thuộc tính của Object → null", () => {
  assert.equal(KHOA_CHU_DE, "chu-de");
  assert.equal(timChuDe("tinh")?.ten, "Tĩnh");
  assert.equal(timChuDe("bien")?.ten, "Biển");
  for (const x of ["x", undefined, null, 1, "tinh;}", "TINH", " tinh", "__proto__", "constructor", "toString", "hasOwnProperty", {}, ["tinh"]]) {
    assert.equal(timChuDe(x), null, JSON.stringify(x) ?? String(x));
  }
});

test("kho đúng thứ tự Tĩnh, Biển; tên và câu mô tả tiếng Việt chốt ở kế hoạch thi công 2026-12-05", () => {
  assert.deepEqual(CHU_DE.map((c) => [c.ma, c.ten, c.moTa]), [
    ["tinh", "Tĩnh", "Gần như một màu, nền trắng xám, một màu nhấn biển đậm."],
    ["bien", "Biển", "Nền xanh nhạt, bo tròn hơn, nút chốt màu san hô."],
  ]);
});

test("mọi chủ đề khai cùng một tập khoá núm và cùng tập token thêm (= TOKEN_THEM); không chủ đề nào chạm --c-status-bar", () => {
  const khoa = (o: Readonly<Record<string, string>>) => Object.keys(o).sort();
  assert.equal(new Set(TOKEN_THEM).size, TOKEN_THEM.length, "TOKEN_THEM có khoá lặp");
  for (const c of CHU_DE) {
    assert.deepEqual(khoa(c.num), khoa(CHU_DE[0]!.num), `${c.ma}: tập khoá núm khác chủ đề đầu`);
    assert.deepEqual(khoa(c.them), [...TOKEN_THEM].sort(), `${c.ma}: tập token thêm khác TOKEN_THEM`);
    // --c-status-bar phải khớp thẻ meta theme-color và manifest (tests/e2e/pwa.mjs) nên giữ #ffffff ở mọi chủ đề.
    assert.ok(!Object.hasOwn(c.them, "--c-status-bar"), `${c.ma} chạm --c-status-bar`);
  }
});

test("phần núm chỉ chạm núm MÀU có thật, giá trị #rrggbb (phông, độ đậm, cỡ chữ không thuộc chủ đề — ADR-0241 Đ(b), Đ(h))", () => {
  const numMau = new Set(NUM.filter((n) => n.loai === "mau").map((n) => n.khoa));
  for (const c of CHU_DE) {
    for (const [k, v] of Object.entries(c.num)) {
      assert.ok(numMau.has(k), `${c.ma}: «${k}» không phải núm màu của NUM`);
      assert.match(v, HEX, `${c.ma} ${k}`);
    }
  }
});

test("token thêm: bo góc là số px nguyên, còn lại là #rrggbb chữ thường; không chuỗi nào có color-mix()", () => {
  for (const c of CHU_DE) {
    for (const [k, v] of Object.entries(c.them)) {
      assert.match(k, /^--[a-z0-9-]+$/, `${c.ma}: tên token ${k}`);
      if (k.startsWith("--radius-")) assert.match(v, /^\d+px$/, `${c.ma} ${k}`);
      else assert.match(v, HEX, `${c.ma} ${k}`);
    }
    for (const v of [...Object.values(c.num), ...Object.values(c.them)]) assert.ok(!v.includes("color-mix"), `${c.ma}: ${v}`);
  }
});

test("mỗi chủ đề đúng HAI bậc bo trên năm token bo, tính cả --radius-tile (ADR-0241 Đ(i): bậc khối và bậc nút)", () => {
  for (const c of CHU_DE) {
    for (const k of BO) assert.ok(Object.hasOwn(c.them, k), `${c.ma} thiếu ${k}`);
    const bac = new Set(BO.map((k) => c.them[k]));
    assert.equal(bac.size, 2, `${c.ma}: ${[...bac].join(", ")}`);
  }
});

test("trần kho chủ đề (chỉ được hạ): số chủ đề và số màu khác nhau trong mỗi chủ đề", () => {
  assert.ok(CHU_DE.length <= TRAN_SO_CHU_DE, `${CHU_DE.length} chủ đề > trần ${TRAN_SO_CHU_DE}. Thêm chủ đề cần ADR hoặc chủ duyệt bằng ảnh (ADR-0241 Đ(a)).`);
  for (const c of CHU_DE) {
    assert.ok(Object.hasOwn(TRAN_MAU_CHU_DE, c.ma), `chủ đề ${c.ma} chưa có trần màu — thêm chủ đề cần ADR (ADR-0241 Đ(a))`);
    const mau = new Set([...Object.values(c.num), ...Object.values(c.them)].filter((v) => HEX.test(v)));
    assert.ok(mau.size <= TRAN_MAU_CHU_DE[c.ma]!, `${c.ma}: ${mau.size} màu khác nhau > trần ${TRAN_MAU_CHU_DE[c.ma]}. Trần chỉ được hạ (ADR-0241 Đ(i)): dùng lại màu đã có của chủ đề.`);
  }
});
