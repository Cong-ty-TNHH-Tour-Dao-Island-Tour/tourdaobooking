// Kho chủ đề (ADR-0241 mục 6, bài 2): token thêm của chủ đề (src/shared/chu-de.ts) phải có khai ở :root của public/app.css và được luật CSS đọc bằng var().
// Thiếu một trong hai thì /giao-dien.css đặt một biến mà không chỗ nào vẽ theo — chủ đề "đổi" mà màn hình đứng yên. Dò :root như src/giao-dien-mac-dinh.test.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TOKEN_THEM } from "./shared/chu-de.ts";

const css = readFileSync(new URL("../public/app.css", import.meta.url), "utf8");
const root = css.slice(css.indexOf(":root"), css.indexOf("\n}", css.indexOf(":root")));
const daKhai = new Set([...root.matchAll(/\n\s*(--[\w-]+):\s*([^;]+);/g)].map((m) => m[1]!));

test("mọi token thêm của kho chủ đề có khai ở :root của public/app.css", () => {
  const thieu = TOKEN_THEM.filter((t) => !daKhai.has(t));
  assert.deepEqual(thieu, [], `chưa khai ở :root của app.css: ${thieu.join(", ")}`);
});

test("mọi token thêm của kho chủ đề được đọc bằng var() ở app.css", () => {
  const khongDoc = TOKEN_THEM.filter((t) => !css.includes(`var(${t})`));
  assert.deepEqual(khongDoc, [], `không luật nào đọc: ${khongDoc.join(", ")}`);
});
