// BÀI RÀO "MỤC HIỆN ⇔ TRANG MỞ ĐƯỢC" — phần 1/8 (bước K-c sổ đại lý đợt 1; mỗi tệp một lát tập quyền, gọi đủ mọi đường, từ 03/12/2026).
// Luật, danh sách "được mà ẩn" chờ chủ (DUOC_MA_AN), quy ước "bị từ chối", giới hạn: tests/audit/muc-hien-mo-duoc-khung.mjs. Bảng mục: src/shared/muc-giao-dien.ts.
// Phần 1 chạy thêm các kiểm tĩnh (không gọi máy chủ): chia lát đủ và không trùng, chưa khai đường gọi, PAGES, chốt chặn trình duyệt, khung tạm, href viết tay.
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { kiemPhan } from "../tests/audit/muc-hien-mo-duoc-khung.mjs";

await kiemPhan(0);
