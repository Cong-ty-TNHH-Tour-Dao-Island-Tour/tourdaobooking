// ĐIỀU KIỆN TIỀN chặn «Xoá» hồ sơ / tài khoản (ADR-0238 Phần 2, Task 2; ADR-0164 Đ2; kế hoạch 2026-12-03 «Quyết định»: «Không còn số dư» xét MỌI cặp nợ, cộng nợ Trả sau — «Một hàm ở
// billing»). MỘT hàm công bố cho gốc lắp ráp (src/index.ts vuongXoaHoSo / cauGacXoaHoSo): số dư mọi cặp (xét từng cột theo từng đơn — ruling 38, T1-A), hạn mức Trả sau còn hiệu lực
// hoặc sắp áp, số đơn Trả sau còn nợ (kể cả đơn đã xoá — chủ C2), khoản tiền ĐANG CHỜ trỏ tập (yêu cầu điều chỉnh chờ duyệt, khoản thu đã khai chờ xác nhận, khoản nộp chờ xác nhận —
// bổ sung ruling 38, «lớp chặn khoản chờ»), cùng câu gác CHƯA CHẠY của tất cả. Không câu SQL nào ở tệp này (câu ở repository.ts, tra-sau-repo.ts).
import { cauGacTienCuaTap, demTienCuaTap, type DemTienCuaTap } from "./repository";
import { cauGacTraSauCuaTap } from "./tra-sau-repo";
import { traSauCuaTap } from "./tra-sau";
import { mocConHan } from "./dieu-chinh";

export interface TienCuaTapDeXoa extends DemTienCuaTap {
  tra_sau_con_no: number;
  /** Câu gác đặt đầu lô Xoá: số dư, hạn mức, khoản chờ cùng biểu thức với câu đọc; nợ Trả sau là số đếm lúc dựng + phiên bản công nợ đọc TRƯỚC khi tính nợ (khuôn ADR-0168 Đ2 mục 4). */
  cauGac: D1PreparedStatement[];
}
/** `tap` = tập hồ sơ (hồ sơ + hồ sơ phụ đã gộp), `homNay` = ngày Việt Nam. Chỉ đọc; không kiểm quyền (route đã kiểm). Mốc «yêu cầu điều chỉnh còn hạn» lấy lúc gọi. */
export async function tienCuaTapDeXoa(db: D1Database, tap: readonly string[], homNay: string): Promise<TienCuaTapDeXoa> {
  const moc = mocConHan(new Date().toISOString());
  const [dem, traSau] = await Promise.all([demTienCuaTap(db, tap, homNay, moc), traSauCuaTap(db, tap)]);
  return { ...dem, tra_sau_con_no: traSau.soDon, cauGac: [...cauGacTienCuaTap(db, tap, homNay, moc), ...cauGacTraSauCuaTap(db, traSau)] };
}
