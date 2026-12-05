#!/usr/bin/env node
// `npm run don-nhanh-github` — CHỦ DỰ ÁN tự gõ trong cửa sổ Terminal (xoá nhánh trên GitHub là một lần `git push`: AI không chạy — CLAUDE.md §8).
// Dọn MỘT LẦN mọi nhánh trên GitHub: giữ `main` và nhánh chờ kiểm của bản chính hiện tại; xoá nhánh đã nằm trong bản chính; xoá nhánh chưa nhập SAU KHI đã gói
// các lần lưu đó vào tệp sao lưu trong thư mục .git. In kế hoạch và chỗ sao lưu, hỏi c/k rồi mới xoá. Từ đó về sau `npm run day-len` tự dọn nhánh chờ kiểm cũ.
// Logic: scripts/nhanh-github-lib.mjs (bài src/nhanh-github.test.ts).
import { writeFile } from "node:fs/promises";
import { donNhanhGitHub } from "./nhanh-github-lib.mjs";
import { ask, isTTY, log, run } from "./release-shell.mjs";

process.exitCode = await donNhanhGitHub({ run, ask, isTTY, log, ghiTep: (duongDan, noiDung) => writeFile(duongDan, noiDung, { flag: "wx" }) });
