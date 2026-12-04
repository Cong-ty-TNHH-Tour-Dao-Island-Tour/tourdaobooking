// ĐIỀU KIỆN TIỀN chặn «Xoá» hồ sơ / tài khoản (ADR-0238 Phần 2, Task 2; ADR-0164 Đ2; kế hoạch 2026-12-03 «Quyết định»: «Không còn số dư» xét MỌI cặp nợ, cộng nợ Trả sau — «Một hàm ở
// billing»). MỘT hàm công bố cho gốc lắp ráp (src/index.ts vuongXoaHoSo / cauGacXoaHoSo): số dư mọi cặp, hạn mức Trả sau còn hiệu lực hoặc sắp áp, số đơn Trả sau còn nợ (kể cả đơn
// đã xoá — chủ C2), cùng câu gác CHƯA CHẠY của cả ba. Không câu SQL nào ở tệp này (câu ở repository.ts, tra-sau-repo.ts).
import { cauGacTienCuaTap, demTienCuaTap } from "./repository";
import { cauGacTraSauCuaTap } from "./tra-sau-repo";
import { traSauCuaTap } from "./tra-sau";

export interface TienCuaTapDeXoa {
  so_du: number;
  han_muc_tra_sau: number;
  tra_sau_con_no: number;
  /** Câu gác đặt đầu lô Xoá: số dư và hạn mức cùng biểu thức với câu đọc; nợ Trả sau là số đếm lúc dựng + phiên bản công nợ đọc TRƯỚC khi tính nợ (khuôn ADR-0168 Đ2 mục 4). */
  cauGac: D1PreparedStatement[];
}
/** `tap` = tập hồ sơ (hồ sơ + hồ sơ phụ đã gộp), `homNay` = ngày Việt Nam. Chỉ đọc; không kiểm quyền (route đã kiểm). */
export async function tienCuaTapDeXoa(db: D1Database, tap: readonly string[], homNay: string): Promise<TienCuaTapDeXoa> {
  const [dem, traSau] = await Promise.all([demTienCuaTap(db, tap, homNay), traSauCuaTap(db, tap)]);
  return { ...dem, tra_sau_con_no: traSau.soDon, cauGac: [...cauGacTienCuaTap(db, tap, homNay), ...cauGacTraSauCuaTap(db, traSau)] };
}
