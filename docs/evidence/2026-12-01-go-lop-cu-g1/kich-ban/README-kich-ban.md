# Kịch bản đợt G1 gỡ lớp kiểu cũ (01/12/2026)

Đợt G1 (kế hoạch khung gốc mục 4 phần 2): 17 tệp dùng chung + quản trị đổi `.btn*`/`.badge*` sang `.nut[data-cap]`/`.huy-hieu[data-tong]`. Chủ duyệt ảnh 01/12/2026 «1A, 2 và 3 đồng ý». Ảnh chỉ nằm trên máy (`~/tourdao-go-lop-cu-g1/anh/`), không vào kho.

| Tệp | Việc |
|---|---|
| `chup-g1.mjs` + `bang-mau.ts` | Chụp 20 cảnh × 390/1280 trên máy thử (`may-chu.mjs --d1 ~/tourdao-go-lop-cu-g1/d1 --port 8892`). Cảnh có thao tác MỞ (bấm chuông, Trợ lý, menu «⋯»); `bang-mau.ts` chèn đúng hàm thành phần thật vào trang thật cho các hộp chỉ hiện khi có sự kiện (hỏi xác nhận, Có thể trùng, mất mạng…). Không bấm nút ghi. |
| `bang-man-do-khung.json` | Bảng màn cho `npm run do-khung -- --bang …` (7 trang G1 chạm). |
| `dot-0-smoke.mjs` | BẢN CHÉP của `docs/evidence/2026-10-29-dot-0-khung-chung/kich-ban/`: hộp xác nhận `.btn-danger` → `.nut[data-tong="nguy-hiem"]`, `.sheet-foot-xac-nhan .btn` → `.nut`. |
| `giao-dien-smoke.mjs` | BẢN CHÉP của `docs/evidence/2026-10-02-giao-dien/kich-ban/`: nút «Về mặc định» `.btn-link` → `.nut[data-cap=loi]`; `[trước G1]` nhóm núm chờ `#gd-form > .khoi` thay `fieldset` (đổi từ đợt D3). |

Chạy từ gốc kho sau `npm run build:web`, đặt `OUT` ra ngoài kho:
`AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục tạm> node docs/evidence/2026-12-01-go-lop-cu-g1/kich-ban/<tên>.mjs`

## Kết quả 01/12/2026
- `dot-0-smoke` (bản chép): 19 đạt, 1 đỏ — bước 3 (`.vc-bottom-bar` ở `/xe`), đỏ y hệt từ trước (ghi ở README đợt E, F). Bước 10, 17 (hộp xác nhận đỏ đặc cả khi rê, hai nút hai đầu) và 13 (thứ tự thanh trên) đạt với bộ chọn mới. Bước 9 axe 390/1040 sạch.
- `giao-dien-smoke` (bản chép): bước 1, 2, 3, 3a, 3b đạt (bước 3 có nút «Về mặc định» mới). Dừng ở bước 4: `/api/giao-dien.css` trả `:root{}` sau khi Áp dụng. Đợt G1 không sửa mã máy chủ, nút Áp dụng hay hộp `#gd-xac-nhan`; CHƯA chạy trên bản gốc để loại trừ hẳn. Phần sau bước 4 chưa kiểm.
- `v1-xac-nhan-png` (bản gốc `docs/evidence/2026-09-21-v1-0/kich-ban/`): 2 đạt / 11 đỏ — mọi bước đỏ ở chỗ điền ô `#prepaidAmount` của màn Tạo đơn, ô đã bỏ từ ADR-0135 (4baaf3a93). Không do G1, kịch bản không chạy tới hộp Ảnh gửi khách. Thay bằng cảnh 19 của `chup-g1.mjs` (mở hộp từ đơn có sẵn): «Tải ảnh về máy» nút chính và «Chia sẻ» nút phụ trải hết bề ngang (khổ 390; khổ 1280 kịch bản chưa tìm thấy nút mở hộp).
- `npm run do-khung` (7 trang, 360–1920 bước 40): sáu trang đạt; `/cap-dai-ly` đỏ «số tiền lệch màu» ở mọi bề rộng, đỏ y hệt trên bản gốc fffddc4aa (không do G1). Đo thiếu các trang khác (bảng màn chỉ có trang G1 chạm).
- Kiểm độc lập (nguoi-kiem-doc-lap) bắt một lỗi Cao đã sửa: luật hiện `.nut.topbar-new` từ 900px làm trang Tạo đơn lặp nút «Tạo đơn» — cảnh 20 chụp lại thấy hết lặp.
