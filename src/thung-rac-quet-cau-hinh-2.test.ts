// BÀI QUÉT ĐƯỜNG ĐỌC CỦA CẤU HÌNH ĐÃ XOÁ — phần 2 (ADR-0238 Phần 3, Task 4 Bước 1; ADR-0238 Đ1 + tiêu chí 4; ADR-0164 Đ3–Đ4; ruling 2, 16, 19).
// Luật, danh sách «chưa lọc» (chỉ co lại), ngoại lệ có chủ ý, cách gieo, giới hạn: tests/audit/thung-rac-cau-hinh-khung.mjs. Chia phần để các tệp chạy song song.
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { kiemPhanCauHinh } from "../tests/audit/thung-rac-cau-hinh-khung.mjs";

await kiemPhanCauHinh(1);
