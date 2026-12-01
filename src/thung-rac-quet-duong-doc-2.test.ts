// BÀI QUÉT ĐƯỜNG ĐỌC CỦA ĐƠN ĐÃ XOÁ — phần 2 (ADR-0238 Đ1 + tiêu chí 4; ADR-0164 Đ3–Đ4; ADR-0165 Đ2–Đ3). Kế hoạch 2026-12-01 Phần 1, Task 4.
// Luật, danh sách «chưa lọc» (chỉ co lại), ngoại lệ có chủ ý, cách gieo, giới hạn: tests/audit/thung-rac-quet-khung.mjs. Chia phần để các tệp chạy song song.
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { kiemPhan } from "../tests/audit/thung-rac-quet-khung.mjs";

await kiemPhan(1);
