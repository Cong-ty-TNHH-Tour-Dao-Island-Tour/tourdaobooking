# Sửa lệnh đo khung gốc treo trên máy GitHub («đo thiếu /cho-xac-nhan») — 2/12/2026

Loại việc: kỹ thuật bên trong (kịch bản đo `scripts/giao-dien/`). Không đổi giao diện, dữ liệu, quyền, luật hay hàng rào; không nới trần, không bỏ màn khỏi `BANG_CI`, không đổi số mảnh.

## Triệu chứng
Lượt kiểm 46780368759 (bản 8b985c342, chỉ đổi tài liệu so với b0fec5e14 đã xanh) đỏ hai lần ở mảnh 1: «đo thiếu màn: cho-xac-nhan». Lần 1 còn đỏ mảnh 4 (44 ô `/404`). Nhật ký: ô «trang chưa tải xong sau 20 giây (còn dở: 1–4 lời gọi máy chủ)», rồi «CDP Page.navigate / Emulation.setDeviceMetricsOverride không trả lời sau 45 s».

## Gốc lỗi (có bằng chứng)
1. **Không riêng `/cho-xac-nhan`.** Rà 12 việc đo khung đỏ trong 11 lượt kiểm 30/11–2/12 (đủ 5 mảnh, nhiều màn: `dac-diem-dich-vu`, `feedback`, `help`, `thiet-lap`, `account-hdv`, `ngoai-mang`, `/404`, `cho-xac-nhan`…): cùng một chữ ký, ô đầu tiên hỏng sau **4–7 phút** đo, rồi mọi ô sau hỏng theo. `/cho-xac-nhan` đo ở lượt hai (sau gieo đơn chờ), tức cuối mảnh 1, nên hay dính.
2. **Trên Mac không tái hiện được:** mảnh 1/5 xanh 176 giây; cả bộ 67 màn không chia mảnh xanh 689 giây, đầu dò gọi máy chủ mỗi 5 giây không chậm lần nào.
3. **Tái hiện được trên Linux** (Docker, `node:22-bookworm` + chromium, 4 nhân, 8 GB, chạy y lệnh GitHub `node scripts/kiem-phan.mjs khung 1`): đỏ đúng chữ ký sau ~3 phút. Đầu dò: số tiến trình vẽ trang (renderer) của Chrome đo tăng 18 → 73, chiếm **5,7 GB**; bộ nhớ máy 7.935/7.936 MB; sau đó máy thử và Chrome ngừng trả lời.
4. **Cơ chế thứ nhất — tab thừa:** `do-khung-goc.mjs --song-song 8` — mỗi thẻ đo mở một tab (ngăn cookie riêng) cho mỗi bộ quyền nó gặp và **giữ tới hết lượt**. Ô được chia lần lượt theo màn, nên mỗi thẻ đi qua gần như mọi bộ quyền của mảnh ⇒ 8 thẻ × 5–6 bộ ≈ 48 tab sống, ~90 MB mỗi tab ở bề rộng lớn. Số bộ quyền mỗi mảnh tăng dần theo các đợt chuyển khuôn (thêm Toàn quyền, Kế toán, Khách…) nên lỗi xuất hiện dần từ 30/11 và chập chờn (tuỳ máy GitHub còn bao nhiêu bộ nhớ).
5. **Nguồn áp lực thứ hai (đo được, chưa tái hiện đỏ riêng) — ống nhật ký không được đọc:** `do-khung-ci.mjs` giữ ống nhật ký của `wrangler dev` (startEnv đọc bằng `on("data")`) nhưng chạy mỗi lượt đo bằng `spawnSync`, chặn vòng sự kiện vài phút. workerd gửi nhật ký TỪNG yêu cầu sang wrangler qua cổng nội bộ (`/core/log`); wrangler tụt lại nên kết nối chờ dồn lên. Đo trên Linux, cùng bản đã sửa tab, mảnh 1: `spawnSync` ⇒ **7.636** kết nối từ workerd tới wrangler; chạy lệnh con bất đồng bộ ⇒ không quá **376** (bốn lần: 279–376), đều là kết nối trình duyệt. Lần `spawnSync` đó vẫn XANH trên máy 8 GB, và tải CPU đỉnh không phân biệt hai cách (2,8–8,4 ở cả hai) — nên đây là áp lực có số đo trên một máy chủ thử vốn đã từng treo, sửa để bớt rủi ro, không phải nguyên nhân đỏ đã chứng minh. (Tài liệu Node nói ghi ra ống là bất đồng bộ trên POSIX, nên ban đầu đã gạt hướng này — số đo bác lại.) Đồng hồ `--han-phut` của `moi-truong.mjs` cũng không chạy được trong lúc `spawnSync`.
6. Đã loại: thiếu giây ở `thoi-gian-khung.json` (`cho-xac-nhan` có giây, mảnh cân).

## Cách sửa
1. `do-khung-goc.mjs`: mỗi thẻ đo giữ **một** tab — đổi bộ quyền thì đóng tab (và ngăn cookie) cũ rồi mới mở tab mới; cookie phiên vẫn dùng chung theo bộ, không đăng nhập lại. In «Tab đo mở cùng lúc nhiều nhất: N» cuối mỗi lượt để soát (phải ≤ số thẻ). Tám điều đo, ngưỡng, bảng màn giữ nguyên.
2. `do-khung-ci.mjs`: chạy lệnh đo bằng `spawn` rồi chờ «exit» (không `spawnSync`). Bài `src/do-khung-ci.test.ts` đỏ nếu tệp này dùng lại `spawnSync`/`execSync`/`execFileSync` (đã thấy đỏ thật khi cố ý đưa lại, 2/12).

## Xong khi
- Linux (Docker như trên, bản sửa): mảnh 1/5 xanh **3 lần liền**, «tab mở cùng lúc nhiều nhất» ≤ 8. **Kết quả 2/12:** mảnh 1 xanh 3/3 (218–228 giây), mảnh 2 và 4 mỗi mảnh xanh 1/1; tiến trình vẽ trang đứng ở 25 (bản cũ leo tới 73). Bộ nhớ đã dùng đỉnh của cả máy chỉ giảm ~300–400 MB (bản cũ 7.896–7.935, bản sửa 7.527–7.654 trên 7.936 MB) — vẫn sát trần máy thử 8 GB; một lần đầu dò gọi máy chủ hết 10 giây ở lần 4 dù lượt đo vẫn xanh.
- Mac: mảnh 1/5 xanh; `npm test`, `npm run typecheck` xanh.
- Người kiểm độc lập (chỉ đọc) báo ĐẠT.
- Sau khi chủ đẩy lên: lượt kiểm GitHub của lần đẩy đó xanh **cả 5 mảnh đo khung ở lần chạy đầu** (không chạy lại). Theo dõi thêm hai lượt kế tiếp: nếu còn đỏ cùng chữ ký thì mở lại việc này.

## Giả định, chưa chắc
- Máy Docker là arm64, 8 GB; máy GitHub là x64, 16 GB — khắc nghiệt hơn, nên bản sửa xanh ở đây là dấu hiệu tốt nhưng chưa phải bằng chứng trên GitHub.
- Số đo «Xong khi» dòng đầu là của riêng sửa 1; nguồn áp lực thứ hai (người kiểm độc lập chỉ ra) đã điều tra và thành sửa 2, kết quả chạy lại hai phần ghi ở sổ thi công khung gốc (`docs/superpowers/plans/2026-11-21-khung-goc-giao-dien-thi-cong-nhat-ky.md`, dòng 2/12).
- `startEnv` vẫn gọi `execFileSync` (lệnh `wrangler d1 execute`, vài giây) khi gieo đơn chờ — ngắn, ngoài tệp được canh; để nguyên.
- Số lần chứng minh còn mỏng (bản cũ đỏ 2/2, bản sửa xanh 5/5 trên hai cấu hình máy khác GitHub); chỉ coi là xong khi lượt GitHub xanh như mục «Xong khi».
- Hai Chrome thừa do `startEnv`/`moi-truong.mjs` bật mà không dùng (~300 MB) để nguyên; ghi làm việc tồn đọng nhỏ.
- Bài e2e `anh-ban-giao` chập chờn không thuộc việc này.
