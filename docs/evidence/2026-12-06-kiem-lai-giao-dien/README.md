# Kiểm lại giao diện ngày 06/12/2026: bốn màn thí điểm và năm màn hằng ngày, ba trạng thái chủ đề

> Hồ sơ có ngày, không sửa lại cho khớp hiện trạng. Chủ dự án yêu cầu «giao cho Subagent về giao diện kiểm lại» sau khi bản 3.68 (kho chủ đề ADR-0241, bốn màn thí điểm) và bản 3.69 đã lên bản chạy thật. Lúc kiểm, bản chạy thật đang áp chủ đề Tĩnh cho mọi người và đang bảo trì tới 20:23 ngày 06/12/2026. Việc còn mở ghi ở `docs/BACKLOG.md` mục 83.

## Kết luận

- Không có điểm chặn việc ở 12 màn × 2 khổ (390 và 1280).
- **Chủ đề Tĩnh gây một điểm:** nút chốt (`data-tong="san-ho"`) cùng màu nút chính (`data-cap="chinh"`), vì Tĩnh đặt `--c-accent` bằng `--c-primary` (`#0c4a6e`). Thấy rõ ở đơn nháp của Đối tác («Gửi đơn» cạnh «Tạo biên nhận cho khách») và ở khối xem trước của màn Giao diện. Trợ lý chấm màn đơn xếp mức Nặng; trợ lý chấm màn Giao diện xếp mức Nhỏ vì chỉ thấy khối xem trước. Biển (`--c-accent: #c0392b`) và «Chưa chọn chủ đề» không có điểm này.
- **Ba điểm Nặng không do chủ đề:** (1) Dịch vụ & giá của Quản trị ở khổ 390, danh sách dịch vụ nằm dưới các dòng nhóm (trùng dòng DV-2 ở `docs/SYSTEM-DESIGN.md` §16, đang chờ chủ chọn); (2) màn hẹp của Quản lý bán hàng mang tên «Dịch vụ & giá» nhưng không có giá (có từ trước ở khổ 1280; lô 2 đổi thanh trên của khổ 390 từ «Dịch vụ» thành «Dịch vụ & giá»); (3) khối xem trước ở màn Giao diện không có tiêu đề (có từ trước lô 1).
- Các điểm Nhỏ: từng dòng `PHÁT HIỆN` ở bốn báo cáo trong thư mục này.

## Máy đo

Cả sáu lượt đo không có dòng «chưa đo». Tương phản (T8) đạt ở cả 24 ô của mỗi trạng thái chủ đề.

| Bộ màn | Tĩnh | Chưa chọn chủ đề | Biển |
|---|---|---|---|
| A (7 màn) | 3 tiêu chí không đạt: T5, T6, M3 | giống Tĩnh, riêng số hình nút (T6) nhiều hơn một ở `PARTNER:/order` và `SUPER_ADMIN:/giao-dien` | giống hệt «Chưa chọn chủ đề» |
| B (5 màn) | 2 tiêu chí không đạt: T6, M3 | giống hệt Tĩnh | giống hệt «Chưa chọn chủ đề» |

T5, T6 và M3 đều ở mức Nhỏ theo `docs/TIEU-CHI-GIAO-DIEN.md` và có ở cả ba trạng thái.

## Chụp thế nào (làm lại được)

- Mã: lần lưu `f01e30de6` (bản 3.69), cây làm việc sạch. Máy đo: `scripts/giao-dien/do-man.mjs`, không sửa.
- Bộ A: `SALES:/,SALES:/orders,SALES:/order,ADMIN:/catalog,PARTNER:/order,SALES_MANAGER:/catalog,SUPER_ADMIN:/giao-dien`.
- Bộ B: `KHACH:/login,SALES:/order-form,PARTNER:/,PARTNER:/orders,ACCOUNTING:/` (`PARTNER:/` tự chuyển sang `/orders`).
- Lệnh, chạy lần lượt, không chạy hai lệnh cùng lúc: `node scripts/giao-dien/do-man.mjs --o <bộ> --tiem <tệp tiêm> --ra <thư mục ngoài kho>`.
- Máy đo chưa có tuỳ chọn chủ đề, nên chủ đề được đặt bằng tệp `--tiem`. Đây không phải cấy lỗi: tệp chỉ thêm một thẻ `<style>` mang đúng CSS mà máy chủ trả ở `/giao-dien.css`.

```js
// <css> = dungCss({ "chu-de": "tinh" | "bien" }) của src/shared/giao-dien.ts, nối với bộ núm phông chữ của bản chạy thật;
// trạng thái «Chưa chọn chủ đề» chỉ có bộ núm phông chữ.
const s = document.createElement("style"); s.id = "chu-de-thu"; s.textContent = "<css>"; document.head.append(s);
if (document.fonts) await document.fonts.ready;
```

- Đối chiếu trước khi chụp: `/giao-dien.css` của bản chạy thật lúc 13:50 ngày 06/12/2026 có 33 biến, trùng từng giá trị với `dungCss({ "chu-de": "tinh" })` cộng bộ núm phông chữ.
- Ảnh và bảng đo đầy đủ nằm ngoài kho (ADR-0215 Đ3): `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/`, sáu thư mục `A-tinh`, `A-chua-chon`, `A-bien`, `B-tinh`, `B-chua-chon`, `B-bien`; mỗi thư mục có `tom-tat.md` và `anh/`. Bộ A có 49 ảnh, bộ B có 16 ảnh cho mỗi trạng thái.

## Tệp trong thư mục này

| Tệp | Trợ lý chấm gì |
|---|---|
| `A1-trang-chu-don-hang-chi-tiet-don.md` | `SALES:/`, `SALES:/orders`, `SALES:/order`, `PARTNER:/order` dưới Tĩnh, so với chưa chọn chủ đề |
| `A2-dich-vu-gia-va-giao-dien.md` | `ADMIN:/catalog`, `SALES_MANAGER:/catalog`, `SUPER_ADMIN:/giao-dien` dưới Tĩnh, so với chưa chọn chủ đề |
| `B-nam-man-hang-ngay.md` | năm màn của bộ B dưới Tĩnh, so với chưa chọn chủ đề |
| `C-chu-de-bien-so-voi-chua-chon.md` | sáu màn chính dưới Biển, chỉ tìm điều Biển làm khác đi |

## Giới hạn của lượt kiểm

- Bốn trợ lý `nguoi-danh-gia-giao-dien` chấm trên ảnh chụp sẵn; máy đo do phiên điều phối chạy. Phiên điều phối cũng là phiên đã điều phối thi công lô 1 và lô 2, nên phần chấm là của trợ lý, không phải của phiên đó.
- Ở màn Giao diện, tệp tiêm chỉ đổi màu của trang, không đổi lựa chọn đang lưu: trong ảnh ô «Chưa chọn chủ đề» vẫn được đánh dấu dù trang hiện màu Tĩnh.
- Chưa kiểm: trạng thái sau khi bấm (hộp huỷ đơn, gửi đơn, «⋯», «▾»), đơn nháp của nhân viên, đơn đã huỷ, Điều phối xe và Chuyến (cũng có nút chốt), danh sách dài (dữ liệu thử chỉ có vài đơn), iPhone thật, tốc độ.
- Trợ lý chấm Biển chỉ so mắt mốc cuộn đầu và vài mốc cuối của `SALES:/order` và `SALES:/order-form`; các mốc giữa so bằng số liệu điểm ảnh.
