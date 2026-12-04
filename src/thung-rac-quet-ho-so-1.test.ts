// BÀI QUÉT ĐƯỜNG ĐỌC CỦA HỒ SƠ VÀ TÀI KHOẢN ĐÃ XOÁ — phần 1 (ADR-0238 Phần 2, Task 4; ADR-0238 Đ1 + tiêu chí 4; ADR-0164 Đ3–Đ4; lời chủ P2-1).
// Luật, danh sách «chưa lọc» (chỉ co lại), ngoại lệ có chủ ý, cách gieo, giới hạn: tests/audit/thung-rac-ho-so-khung.mjs. Chia phần để các tệp chạy song song.
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { kiemPhanHoSo } from "../tests/audit/thung-rac-ho-so-khung.mjs";

await kiemPhanHoSo(0);
