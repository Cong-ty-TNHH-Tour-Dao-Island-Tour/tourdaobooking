# Rút lượt kiểm đủ bộ trên GitHub, 03/12/2026 (nhật ký thi công)

> Hồ sơ có ngày, viết xong là đóng băng. Nhánh `claude/youthful-colden-425bed`, gốc `d3d807c9a`. Mọi số «sau» là ƯỚC TÍNH: chưa có lượt GitHub nào chạy bản này.

## Nguyên nhân (đo, không đoán)

Ngày 25/11 (lượt 45572851753) cả lượt 5:05. Ngày 03/12: 8:05 (47019486536), 8:49 (47024219284); lượt 47020956430 đỏ một bài rồi chạy lại, lần đầu việc dài nhất 8:28.

1. **Tám tệp «mọi tổ hợp quyền» (`src/muc-hien-mo-duoc-1…8`)**: 615 giây tệp ngày 25/11 → trung bình 2.308 giây (bốn lượt xanh 03/12). Quyền thứ mười hai (`DATA_TRASH`) làm số tập quyền từ 2048 thành 4096, và mỗi lời gọi đắt theo số tài khoản có trong CSDL thử (câu `find_by_id` quét hết hồ sơ; `GET /api/staff`, `/api/parties` trả cả 4096 dòng). Số giây khai (190–238) thấp hơn thật (200–359).
2. **Xếp luồng trong một phần**: tám tệp nặng trên sáu phần ⇒ phần 5 và 6 có hai tệp nặng; `node --test` xếp theo chữ nên tệp thứ hai bắt đầu giữa chừng ⇒ 495 và 510 giây, trong khi phần 4 chỉ 237.
3. **Đo khung gốc**: 23 màn → 68 màn (khung gốc phủ thêm trang, đúng chủ ý), 4.186 → khoảng 10.800 giây thẻ, mà chỉ thêm một mảnh (4 → 5).
4. `src/thung-rac-quet-duong-doc-{1,2}` (23 và 27 giây) và e2e (2.624 → khoảng 2.890 giây kịch bản) không phải nguyên nhân chính.

## Đã đổi

- `tests/audit/muc-hien-mo-duoc-khung.mjs`: chia theo TẬP QUYỀN thay cho theo đường gọi. Vẫn tám tệp (chủ chọn C1), mỗi tệp gieo 512 tài khoản của lát mình và gọi đủ 50 đường. So từng ô với bản cũ: 204.800 ô, 0 ô khác (148.286 lần 200, 56.514 lần 403). Số bài 108 → 120. Giờ máy trên Mac khi chạy cùng lúc tám tệp: 1.696 → 330 giây; chạy riêng mỗi tệp 17–20 giây (trước 91–114).
- `scripts/kiem-phan.mjs`: `chayPhanTest` chia phần thành (số lõi − 1) luồng cân theo giây (`chiaLuong`, `gopDemNhieu`).
- `scripts/thoi-gian-test.json` (1.097 → 1.120 tệp) và `scripts/giao-dien/thoi-gian-khung.json` (68 màn): trung bình bốn lượt xanh 46999499151, 47014104590, 47019486536, 47024219284. Riêng tám tệp `muc-hien` ghi 55 giây là ƯỚC TÍNH (Mac 19 giây × 2,8, tỉ lệ GitHub/Mac của bản cũ) — thay bằng số thật sau lượt GitHub đầu.
- Không đổi: e2e, `tests/e2e/thoi-gian.json`, `.github/workflows/kiem.yml`, số phần, số mảnh.

## Trước / sau (giây mỗi việc, theo máy GitHub của lượt 47024219284)

Mô hình thời gian thử lại trên 24 phần npm test của bốn lượt đã biết: 21 phần lệch không quá 10 giây; ba phần lệch 13 (đoán thiếu), 34 và 60 giây (đoán dư).

| Việc | 25/11 | 03/12 trước | Sau, giữ 6 + 5 việc (bản này) | Sau, đổi thành 5 + 6 việc (đề xuất) |
|---|---|---|---|---|
| npm test phần 1 | 215 | 322 | 226 | 268 |
| phần 2 | 220 | 397 | 230 | 278 |
| phần 3 | 181 | 418 | 217 | 275 |
| phần 4 | 180 | 237 | 229 | 276 |
| phần 5 | 243 | 495 | 241 | 265 |
| phần 6 | 174 | 510 | 236 | (bỏ) |
| phần 7 | 185 | (đã bỏ 30/11) | — | — |
| đo khung mảnh 1 | 178 | 326 | 393 | 339 |
| mảnh 2 | 239 | 405 | 386 | 346 |
| mảnh 3 | 210 | 428 | 372 | 329 |
| mảnh 4 | 232 | 386 | 405 | 321 |
| mảnh 5 | — | 382 | 369 | 336 |
| mảnh 6 | — | — | — | 327 |
| e2e (chín máy, dài nhất) | 289 | 267 | 267 (không đổi) | 267 (không đổi) |
| **Cả lượt** | **5:05** | **8:49** | **khoảng 7,1 phút** | **khoảng 6,1 phút** |
| Cả lượt, theo máy của bốn lượt | | 7:12 – 8:49 | 6,3 – 7,1 phút | 5,5 – 6,2 phút |

Máy GitHub nhanh chậm khác nhau giữa các lượt khoảng 20–30 %, nên lượt thật có thể lệch các số này.

| Không giảm | Trước | Sau |
|---|---|---|
| Tệp kiểm | 1.121 | 1.121 |
| Bài (GitHub, lượt 47024219284) | 10.981 | 10.995 dự kiến (+12 bài tổ hợp quyền, +2 bài `kiem-phan`) |
| Cặp (đường gọi, tập quyền) | 204.800 | 204.800 |
| Màn đo khung | 68 | 68 |
| Kịch bản e2e | 97 | 97 |

## Đề xuất chờ chủ duyệt: đổi một việc npm test thành một mảnh đo khung

Sau bản này phần dài nhất là đo khung. Vẫn 20 việc (trần gói miễn phí): npm test 6 → 5, đo khung 5 → 6. Danh sách việc nằm ở `.github/workflows/kiem.yml` là tệp luật, nên tôi không sửa, chỉ soạn sẵn:

```diff
--- .github/workflows/kiem.yml
-        manh: [1, 2, 3, 4, 5]
+        manh: [1, 2, 3, 4, 5, 6]
-        phan: [1, 2, 3, 4, 5, 6]
+        phan: [1, 2, 3, 4, 5]
--- scripts/kiem-phan.mjs
-export const SO_MANH_KHUNG = 5;
+export const SO_MANH_KHUNG = 6;
-export const SO_PHAN_TEST = 6;
+export const SO_PHAN_TEST = 5;
```

Bốn chỗ phải đổi cùng lần lưu (bài `src/kiem-phan.test.ts` khoá khớp). Mỗi mảnh khung còn 11–12 màn (nay 13–14; mốc từng treo 30/11 là 16). Phương án 4 + 7 cho kết quả ngang nhưng phần npm test hết chỗ dự phòng.

Dưới 5 phút thì chia lại không đủ: chia đều tuyệt đối cho 20 máy cũng đã khoảng 4,9 phút, kể cả việc gom. Cần bớt việc thật (xem mục cuối).

## Câu trả lời mẫu khi `day-len` hỏi lý do đổi tệp điều khiển việc kiểm

> Bài «mọi tổ hợp quyền» chia theo tập quyền thay cho theo đường gọi (8 tệp như cũ, 204.800 ô khớp bản cũ); mỗi phần npm test chạy ba luồng cân theo giây; giây khai cập nhật theo bốn lượt 03/12. Không bỏ bài nào: 1.121 tệp, 97 kịch bản, 68 màn giữ nguyên, số bài tăng 14.

## Kiểm

- `npm run typecheck` 0 lỗi. `npm test` trên `7e2278020` (Mac, 12:07–12:14): 10.995 bài, 0 đỏ, 4 để làm. Lần chạy trước đó (cùng mã, chưa có nhật ký này) đỏ một bài `(r7)` của `src/modules/parties/xac-minh-route.test.ts` vì dò «079» trong dòng có mã phiếu ngẫu nhiên; tệp đó không đổi, chạy riêng ba lần xanh.
- Người kiểm độc lập (chỉ đọc) trên `7e2278020`: ĐẠT; tự dựng lại phép so 204.800 ô, 0 ô khác; không thấy khẳng định nào yếu đi. Không chạy e2e, không chạy lượt GitHub.

## Việc khác thấy trong lúc đo (ngoài phạm vi)

- Câu `find_by_id` (`src/modules/staff/repository.ts`) chạy ở MỌI lời gọi có đăng nhập dựng lại cả view `v_pty_party_label` (EXPLAIN: `MATERIALIZE v_pty_party_label`, `SCAN p`, `SCAN pl LEFT-JOIN`): số dòng D1 đọc mỗi lời gọi tăng theo tổng số hồ sơ. Đo trên CSDL thử 4096 hồ sơ: 0,84 trong 1,19 mili giây của `GET /api/auth/me`. Chưa đo trên bản chạy thật.
