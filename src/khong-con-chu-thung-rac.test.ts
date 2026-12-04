// ADR-0240 Đ4, tiêu chí 13: chữ NGƯỜI DÙNG THẤY không còn «Thùng rác» (tên mới «Dữ liệu đã xoá», chủ chọn 2026-12-04). Quét mọi `.ts` ở `web/`, `src/` (trừ `*.test.ts`) và `public/*.html`:
// chú thích bị che (chỉ chuỗi và chữ HTML được xét — tên biến, tên tệp, đường dẫn `/thung-rac` không có dấu cách nên không trúng). Giới hạn: bài canh QUÊN chữ cũ, không canh nghĩa;
// chữ lọt vào qua ghép chuỗi (`"Thùng" + " rác"`) không bắt được; regex literal có `//` có thể làm bản che sai (bài đo bằng `maskSource`, xem scripts/source-mask-lib.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { maskSource } from "../scripts/source-mask-lib.mjs";

const goc = fileURLToPath(new URL("..", import.meta.url));
const CHU_CU = /thùng rác/iu;

/** Tệp được miễn, kèm lý do (đủ rõ để người sau không thêm tuỳ tiện). */
const MIEN: Readonly<Record<string, string>> = {
  "src/shared/changelog.ts": "nhật ký phiên bản cũ: hồ sơ có ngày, đóng băng (ADR-0240 Đ4 «không đổi»)",
  "src/shared/huong-dan-ban-hang.ts": "«thùng rác để bỏ» tả BIỂU TƯỢNG của nút Xoá dịch vụ trên form chưa lưu, không phải trang «Dữ liệu đã xoá»",
  "src/shared/bang-tham-chieu-viec.ts": "bảng tham chiếu: «biểu tượng thùng rác» của nút Xoá dịch vụ; ghi nguồn tên cũ",
  "src/shared/bang-tham-chieu-khai-niem.ts": "bảng tham chiếu: «biểu tượng thùng rác» của nút Xoá dịch vụ; ghi nguồn tên cũ «Thùng rác» (chủ chọn 2026-12-01)",
};

function lietKe(thuMuc: string, dauDuoi: RegExp, ra: string[] = []): string[] {
  for (const ten of readdirSync(join(goc, thuMuc))) {
    const duong = join(thuMuc, ten);
    if (statSync(join(goc, duong)).isDirectory()) lietKe(duong, dauDuoi, ra);
    else if (dauDuoi.test(ten) && !/\.test\.ts$/.test(ten)) ra.push(duong);
  }
  return ra;
}

function chuHienThi(tep: string): string {
  const tho = readFileSync(join(goc, tep), "utf8");
  return tep.endsWith(".html") ? tho.replace(/<!--[\s\S]*?-->/g, "") : maskSource(tho, { strings: false, comments: true });
}

test("không còn chữ «Thùng rác» ở chữ người dùng thấy (web/, src/, public/*.html), trừ danh sách miễn", () => {
  const tep = [...lietKe("web", /\.ts$/), ...lietKe("src", /\.ts$/), ...lietKe("public", /\.html$/).filter((t) => !t.includes(`${"/"}js${"/"}`))].map((t) => relative("", t));
  assert.ok(tep.length > 300, "chống bài rỗng: phải quét đủ nhiều tệp");
  const lech: string[] = [];
  for (const t of tep) {
    if (MIEN[t]) continue;
    chuHienThi(t).split("\n").forEach((dong, i) => { if (CHU_CU.test(dong)) lech.push(`${t}:${i + 1}: ${dong.trim().slice(0, 140)}`); });
  }
  assert.deepEqual(lech, [], "chữ người dùng thấy còn «Thùng rác»: đổi sang «Dữ liệu đã xoá» (bảng 2.3 của đặc tả ADR-0240), hoặc thêm tệp vào MIEN kèm lý do");
});

test("danh sách miễn không chứa tệp thừa: mỗi tệp miễn còn thật sự có chữ cũ", () => {
  for (const t of Object.keys(MIEN)) assert.ok(CHU_CU.test(chuHienThi(t)), `${t} không còn chữ «thùng rác» — bỏ khỏi MIEN`);
});
