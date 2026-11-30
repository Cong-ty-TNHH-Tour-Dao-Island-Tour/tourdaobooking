# Kịch bản bấm thử đợt D2 khung gốc (30/11/2026)

Bản chép giữ TÊN tệp cũ vì bảng «sửa tệp nào → chạy kịch bản nào» (`docs/KICH-BAN-CHROME.md`) trỏ tới tên đó. Bản gốc là hồ sơ có ngày, không sửa. Ba tệp `bang-man.json`, `chup.mjs`, `don-kieu-cu.py` cùng thư mục là công cụ chụp / dọn của đợt D2, không thuộc bộ kịch bản này.

| Bản chép | Bản gốc | Màn |
|---|---|---|
| `phi-don-smoke.mjs` | `docs/evidence/2026-11-phi-don/kich-ban/` | Phí đưa đón (+ khu vực đón ở Địa điểm) |
| `danh-muc-nhom-smoke.mjs` | `docs/evidence/2026-09-30-nhom-dich-vu/kich-ban/` | Dịch vụ & giá — nhóm dịch vụ |
| `danh-muc-dua-don-smoke.mjs` | `docs/evidence/2026-10-01-dua-don-hanh-khach/kich-ban/` | Dịch vụ & giá — Đưa đón của một dịch vụ |
| `dua-don-dich-vu-smoke.mjs` | `docs/evidence/2026-10-29-dua-don-theo-dich-vu/kich-ban/` | Dịch vụ & giá — ô «Được đón không» |
| `ngung-ban-ngay-smoke.mjs` | `docs/evidence/2026-11-20-ngung-ban-theo-ngay/kich-ban/` | Dịch vụ & giá — Ngừng bán theo ngày |
| `ql-ban-hang-smoke.mjs` | `docs/evidence/2026-11-05-quan-ly-ban-hang/kich-ban/` | Dịch vụ & giá — màn hẹp Quản lý bán hàng |
| `so-seri-smoke.mjs` | `docs/evidence/2026-11-17-so-seri-ve/kich-ban/` | Kho vé (Xem vé, Huỷ vé, Tìm vé), Tạo vé |
| `loc-kho-ve-smoke.mjs` | `docs/evidence/2026-11-21-loc-kho-ve/kich-ban/` | Kho vé — thanh lọc |
| `ve-qr-smoke.mjs` | `docs/evidence/2026-11-02-ve-qr-tran-lo/kich-ban/` | Kho vé (nhập lô, huỷ lô) + Cài đặt vé điện tử |

Chạy từ gốc kho sau `npm run build:web` (mỗi kịch bản tự dựng máy thử riêng trên D1 tạm, không dùng cổng 8891; ảnh ra `$OUT`, mặc định thư mục tạm, không vào kho):

```
AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh node docs/evidence/2026-11-26-khung-goc-dot-d2/kich-ban/<tên>.mjs
```

`ql-ban-hang-smoke.mjs` chạy hai lần: thêm `LB_KHO=390` rồi `LB_KHO=1040`.

## Bảng đổi bộ chọn (cũ → mới)

| Trang | Cũ | Mới |
|---|---|---|
| Phí đưa đón | biểu mẫu «Đặt ngày bắt đầu áp» trong `#pd-form` (khối luật cũ) | `#pd-trang-thai #pd-form-ngay-ap` (ngay trong khối trạng thái) |
| Phí đưa đón | mức phí `#pd-muc table tbody tr` / `.card-list .card` | `#pd-muc .ds-dong > .dong` ở mọi bề rộng; tiêu đề khung nhập `h3` (không còn `strong`) |
| Dịch vụ & giá | `table.items` mười cột (Chọn, Nhóm, Đơn vị riêng), `.nhom-o` | `table.bang` tám cột; nhóm · đơn vị ở `td:nth-child(2) .o-phu`; ô chọn trong ô Mã; chip / huy hiệu của dòng ở dòng phụ `tr[data-code-phu]` |
| Dịch vụ & giá | nút việc trên dòng (Ghi đè giá, Đưa đón, Ngừng bán, Mở bán lại, Ngừng bán theo ngày…) | sau nút «⋯» `.hh-viec-khac` → bảng trượt `.sheet .hh-viec-ds` (nút chỉ có trong trang khi bảng mở; ở bảng, «Sửa chi tiết» đứng đầu «⋯») |
| Dịch vụ & giá | nhóm: Lên / Xuống / Tắt / Bật trên dòng nhóm; huy hiệu `.badge` | sau «⋯» của dòng nhóm; `.huy-hieu` «Đã tắt» |
| Dịch vụ & giá | Thêm nhóm / Đổi tên: ô trong khối (`.nhom-ten-sua`), lỗi 409 ở `#nhom-loi` | bảng trượt, ô `#nhom-ten-moi`, nút `.sheet-foot [data-act=luu-moi\|luu-ten\|huy-moi\|huy-ten]`, lỗi 409 ở `#nhom-loi-bang` (lỗi Tắt nhóm vẫn ở `#nhom-loi`) |
| Dịch vụ & giá | «Ghi đè giá», «Đưa đón» (máy tính) trong khung `#edit` | bảng trượt (`.sheet-title`; Đưa đón `.dd-sheet`, đóng bằng ✕ `.sheet-close`) |
| Dịch vụ & giá (màn hẹp) | `[data-ma] [data-action=ngung-ban]` trên dòng vé, `.row-off` | sau «⋯» của dòng vé; dòng ngừng bán `[data-ngung]` |
| Kho vé | `ul > li` (vé trong lô, tìm vé, số vé còn, lô trong kho, lô đã huỷ) | `.ds-dong > .dong` (chữ phụ `.o-phu`) |
| Kho vé | khối «Nhập lô mới», «Tạo vé Tour Đảo» hiện sẵn | đóng sẵn; mở bằng `[data-action=mo-nhap-lo]`, `[data-action=mo-tao-ve]` ở đầu trang |
| Kho vé | xác nhận huỷ vé `.sheet .btn-danger` | `.sheet [data-tong="nguy-hiem"]` (hộp Huỷ lô / Mở ảnh vẫn `.btn-danger`) |
| Cài đặt vé điện tử | ô `#vcd-tran-lo` trên trang | khối chỉ đọc «Mỗi lô tối đa N vé» + `[data-action=sua-tran-lo]` mở bảng trượt có `#vcd-tran-lo` |
| Mọi trang danh sách | khổ máy tính 1040 | 1280 ở bước cần BẢNG (như đợt D1) |

Dòng `[trước D2]` trong bản chép: chỗ đổi để bước chạy tới phần D2, lý do không do D2 (đã kiểm các lần lưu đều nằm trước gốc nhánh D2 2cf905d6c):
- Địa điểm: «Sửa khu vực đón» mở bảng trượt (65e1d541c), không còn thay thẻ trong `#zone-list`.
- Phí đưa đón: ADR-0218 (a80f5f281, 18/11) — câu ADR-0214 thay bằng ghi chú `[data-chu=adr-0218]`, bảng mức + Thử tra nằm trong khối gập `#pd-luat-cu` đóng sẵn (kịch bản mở khối gập).
- axe bỏ qua `#topbar` (nút ảnh đại diện / chuông, `label-content-name-mismatch`, đã ghi ở đợt D1).
- Tên đã đổi: «Sửa giá» → «Ghi đè giá» (5/11), «Lưu bản mới» → «Lưu thành bản mới», câu từ chối «Tài khoản này không vào được trang này.»; ô «Được đón không» (ADR-0149) cũng dùng lớp `.dd-che-do`.
- Quản lý bán hàng khổ 1040: kiểm lối vào «Dịch vụ & giá» ở thanh bên dời xuống cuối bước 2 (nhóm Thiết lập chia sáu nhóm con gập sẵn ở máy tính từ 691374673) để các bước sau vẫn chạy.

## Kết quả chạy 30/11/2026 (máy thử riêng của kịch bản, AXE_JS đặt)

Mã sản phẩm lúc chạy: nhánh đợt D2 từ 5937d0d67 tới c57ead173 (bốn sửa giao diện sau rà soát); `phi-don-smoke`, `luat-ban-smoke`, `dac-diem-smoke` chạy lại lần cuối sau `npm run build:web` ở f2d233f1e, vẫn đạt hết.

- `phi-don-smoke`: **10/10 bước đạt**, gồm axe (Địa điểm 1040 + 390, Phí đưa đón 1040 + 390).
- `danh-muc-nhom-smoke`: **11/11 bước đạt**. Bước 9, 10 (vùng bấm ≥ 44px — nợ NỢ-NHOM-DV-44PX, đỏ sẵn ở bản gốc) nay XANH vì nút nhóm đã là `.nut`.
- `danh-muc-dua-don-smoke`: **9/9 bước đạt**, gồm axe bảng trượt Đưa đón.
- `dua-don-dich-vu-smoke`: **4/4 bước đạt**.
- `ngung-ban-ngay-smoke`: chạy hết, đạt (bản gốc là kịch bản chụp ảnh không có kiểm; bản chép thêm kiểm nhãn trên dòng, nút trong «⋯» của nhóm, không tràn ngang).
- `ql-ban-hang-smoke`: 390 **8/8 đạt**; 1040 **7/8 đạt** — bước 2 đỏ ở lối vào thanh bên (không do D2, xem trên); mọi phần màn hẹp của bước 2 đã qua.
- `so-seri-smoke`: **8/8 bước đạt**.
- `loc-kho-ve-smoke`: **12/12 bước đạt**.
- `ve-qr-smoke`: **23/23 bước đạt** (khối ảnh vé thật bỏ qua vì không đặt `VE_ANH_THAT`, như bản gốc).

Chạy nguyên bản gốc, không cần chép:
- `luat-ban-smoke`, `dac-diem-smoke` (`docs/evidence/2026-10-30-luat-ban-dac-diem/kich-ban/`): đạt hết (luật bán 12/12, đặc điểm 14/14) trên bản dựng sau D2.
- `dot-a-smoke` bản chép đợt D1 (`docs/evidence/2026-11-26-khung-goc-dot-d1/kich-ban/`): phần Dịch vụ (1280 + 390) đạt nguyên vì bản D1 đã đọc cả bộ chọn mới; chỉ còn Nhật ký đỏ sẵn (403 với Quản trị, ADR-0038) như đợt D1.
- `hai-man-smoke` (`docs/evidence/2026-11-15-dot-1-sau-kiem-toan/kich-ban/`): 3/4 — phần Danh mục (cảnh báo dòng Sheet sai) đạt ở cả hai khổ; bước 390-a đỏ ở axe thanh trên `.bar-avatar` (không do D2, đã ghi ở D1).

- `quet-ve-treo-smoke` (`docs/evidence/2026-11-21-quet-ve-treo/kich-ban/`): 9/9 đạt (Quét vé không đổi ở D2; chạy vì cùng nhóm vé).

Chưa rõ nguyên nhân, chưa kiểm:
- `ql-dong-bo-smoke` (`docs/evidence/2026-11-08-tac-nhan-dong-bo/kich-ban/`): bước 1, 2 khổ 390 đạt (nút «Đồng bộ ngay từ Google Sheet» `[data-action=dong-bo]` ở màn hẹp còn đúng sau D2); bước 3 (bấm đồng bộ, đọc Google Sheet thật) treo quá giới hạn chờ 90 giây của chính nó — một lời gọi vào trang không trả về, không chỉ là chậm mạng (máy có mạng tới Google). Bước 3–4 khổ 390 và cả khổ 1040 chưa chạy; chưa biết có do D2 không.

Không có kịch bản Chrome nào mở màn Đối chiếu vé (`/ve-doi-chieu`, D2 có đổi).

Không chạy được, không do D2, chưa chép:
- `kiem-ve-smoke` (`docs/evidence/2026-11-04-dich-vu-kiem-ve/kich-ban/`): trang `/dich-vu-kiem-ve` đã gỡ từ trước (404); `ql-ban-hang-smoke` thay nó (ghi ở đầu bản gốc của `ql-ban-hang-smoke`).

Không có kịch bản Chrome nào bấm khối «Chương trình miễn phí» (`web/chuong-trinh-phi-don.ts`, nút «Tạo chương trình») của màn Phí đưa đón.
