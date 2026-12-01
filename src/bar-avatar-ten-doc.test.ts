// Nút chữ cái đầu ở thanh trên (`.bar-avatar`, web/shell.ts): tên đọc cho máy đọc màn hình phải CHỨA chữ đang hiện trên nút
// (WCAG 2.5.3 «nhãn nằm trong tên»; axe `label-content-name-mismatch`). Máy đo giao diện 01/12/2026 bắt lỗi này trên mọi trang:
// nút hiện «TT» mà tên đọc là «Tài khoản: Toàn Quyền Thử» ⇒ người điều khiển bằng giọng nói nói «bấm TT» không trúng.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const shell = readFileSync(new URL("../web/shell.ts", import.meta.url), "utf8");

test("nút .bar-avatar: tên đọc bắt đầu bằng chữ cái đầu đang hiện (tat), rồi mới tới tên tài khoản", () => {
  const dong = shell.split("\n").filter((l) => l.includes('h("button", { class: "bar-avatar"'));
  assert.equal(dong.length, 1, "đúng một chỗ dựng nút .bar-avatar");
  const m = dong[0]!.match(/"aria-label": `([^`]*)`\s*\}, tat\)/);
  assert.ok(m, `nút hiện chữ \`tat\` và có aria-label dạng chuỗi mẫu — ${dong[0]}`);
  assert.ok(m[1]!.startsWith("${tat}"), `tên đọc phải bắt đầu bằng \${tat} — đang là «${m[1]}»`);
  assert.ok(m[1]!.includes("${st.fullName}"), "tên đọc vẫn có tên tài khoản");
});
