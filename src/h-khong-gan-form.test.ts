// Bài canh: không truyền khoá `form` vào thuộc tính của h() (web/dom.ts).
// Vì sao: h() gán thẳng `el[khoá] = giá trị` khi phần tử có thuộc tính cùng tên; `button.form`, `input.form`… chỉ có hàm đọc, nên trong module (strict)
// phép gán ném TypeError và cả hàm dựng dừng lại. Đợt D2 khung gốc (30/11/2026) dính lỗi này ở nút «Lưu» của Cài đặt vé: bấm «Sửa» không mở bảng trượt.
// typecheck và các bài thuần không bắt được (không chạy DOM). Gắn nút vào biểu mẫu ngoài bằng `nut.setAttribute("form", id)`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAU = /[{,]\s*form:\s*["'`]/;

function tepTs(thuMuc: string): string[] {
  return readdirSync(thuMuc, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? tepTs(join(thuMuc, e.name)) : e.name.endsWith(".ts") ? [join(thuMuc, e.name)] : []);
}

test("web/: không truyền khoá form vào thuộc tính của h() (dùng setAttribute)", () => {
  const vi: string[] = [];
  for (const tep of tepTs("web")) {
    readFileSync(tep, "utf8").split("\n").forEach((dong, i) => { if (MAU.test(dong)) vi.push(`${tep}:${i + 1}: ${dong.trim()}`); });
  }
  assert.deepEqual(vi, [], `Gán form qua h() ném lỗi lúc chạy (thuộc tính chỉ đọc). Đổi sang nut.setAttribute("form", id):\n${vi.join("\n")}`);
});

test("mẫu bắt đúng cách viết lỗi và bỏ qua cách viết đúng", () => {
  assert.ok(MAU.test(`h("button", { type: "submit", form: "vcd-form" }, "Lưu")`));
  assert.ok(MAU.test(`h("button", {form: 'x'})`));
  assert.ok(!MAU.test(`nut.setAttribute("form", "vcd-form");`));
  assert.ok(!MAU.test(`const form = h("form", { id: "vcd-form" });`));
});
