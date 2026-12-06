# Kiểm lại giao diện ngày 06/12/2026: bốn màn thí điểm và năm màn hằng ngày, bốn trạng thái màu

> Hồ sơ có ngày, không sửa lại cho khớp hiện trạng. Chủ dự án yêu cầu «giao cho Subagent về giao diện kiểm lại» sau khi bản 3.68 (kho chủ đề ADR-0241, bốn màn thí điểm) và bản 3.69 đã lên bản chạy thật. Lúc kiểm, bản chạy thật đang áp chủ đề Tĩnh cho mọi người và đang bảo trì tới 20:23 ngày 06/12/2026. Việc còn mở ghi ở `docs/BACKLOG.md` mục 83.

## Kết luận

- Không có điểm chặn việc ở 12 màn × 2 khổ (390 và 1280).
- **Một điểm gắn với chủ đề Tĩnh, không phải lỗi mới:** nút chốt (`data-tong="san-ho"`) cùng màu nút chính (`data-cap="chinh"`), vì Tĩnh đặt `--c-accent` bằng `--c-primary` (`#0c4a6e`). Đây là cái giá đã ghi ở ADR-0241 mục 3 giả định 2 («ở Tĩnh nút chốt trông giống nút chính, phân biệt bằng vị trí và chữ», chủ bác được); lượt này chỉ cho thấy nó trông ra sao. Thấy rõ ở đơn nháp của Đối tác («Gửi đơn» cạnh «Tạo biên nhận cho khách») và ở khối xem trước của màn Giao diện. Trợ lý chấm màn đơn xếp mức Nặng; trợ lý chấm màn Giao diện xếp mức Nhỏ vì chỉ thấy khối xem trước. Biển (`--c-accent: #c0392b`) và «Chưa chọn chủ đề» không có điểm này. ADR-0241 duyệt cả hai chủ đề và để Toàn quyền chọn, không buộc dùng Tĩnh.
- **Cách gỡ không cần sửa mã (trạng thái thứ tư, đã chụp):** giữ Tĩnh và chỉnh riêng núm «Nền nút hành động chốt (Tạo đơn, Xác nhận)» về `#c0392b` ở màn Giao diện, tức cấu hình `{ "chu-de": "tinh", "nen-nut-chot": "#c0392b" }`. `kiemGiaoDien` không báo lỗi; CSS chỉ khác Tĩnh thuần ở `--c-accent`. Một trợ lý xem bảy màn: không thêm điểm Nặng, năm điểm Nhỏ (hai dòng T6, một S2 vì «Tạo đơn» ở thanh trên cũng đỏ, hai S6 vì đỏ san hô đứng gần đỏ thẫm của chấm báo mới và của nút «Về mặc định toàn bộ»). Khi rê chuột ở máy tính nút vẫn chuyển xanh đậm, vì `--c-accent-strong` thuộc chủ đề; ảnh tĩnh không chụp được điều này.
- **Ba điểm Nặng không do chủ đề:** (1) Dịch vụ & giá của Quản trị ở khổ 390, danh sách dịch vụ nằm dưới các dòng nhóm (trùng dòng DV-2 ở `docs/SYSTEM-DESIGN.md` §16, đang chờ chủ chọn); (2) màn hẹp của Quản lý bán hàng mang tên «Dịch vụ & giá» nhưng không có giá (vai này không thấy giá là theo ADR-0169 Đ4, nên việc còn lại chỉ là tên màn; tên có chữ «giá» có từ trước ở khổ 1280; lô 2 đổi thanh trên của khổ 390 từ «Dịch vụ» thành «Dịch vụ & giá»); (3) khối xem trước ở màn Giao diện không có tiêu đề (có từ trước lô 1).
- Các điểm Nhỏ: từng dòng `PHÁT HIỆN` ở bốn báo cáo trong thư mục này.

## Máy đo

Cả tám lượt đo không có dòng «chưa đo». Tương phản (T8) đạt ở cả 24 ô của mỗi trạng thái màu. Bảng dưới là ba trạng thái chụp đầu; trạng thái thứ tư ghi ở câu dưới bảng.

| Bộ màn | Tĩnh | Chưa chọn chủ đề | Biển |
|---|---|---|---|
| A (7 màn) | 3 tiêu chí không đạt: T5, T6, M3 | giống Tĩnh, riêng số hình nút (T6) nhiều hơn một ở `PARTNER:/order` và `SUPER_ADMIN:/giao-dien` | giống hệt «Chưa chọn chủ đề» |
| B (5 màn) | 2 tiêu chí không đạt: T6, M3 | giống hệt Tĩnh | giống hệt «Chưa chọn chủ đề» |

T5, T6 và M3 đều ở mức Nhỏ theo `docs/TIEU-CHI-GIAO-DIEN.md` và có ở cả ba trạng thái. Trạng thái thứ tư («Tĩnh, nút chốt đỏ»): bộ A giống «Chưa chọn chủ đề» về số hình nút (nhiều hơn Tĩnh thuần một ở hai màn trên), bộ B giống hệt Tĩnh thuần; T8 đạt ở cả 24 ô.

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
- Ảnh và bảng đo đầy đủ nằm ngoài kho (ADR-0215 Đ3): `~/tourdao-hop-dong-thiet-ke-2026-12-05/kiem-lai-2026-12-06/`, tám thư mục `A-tinh`, `A-chua-chon`, `A-bien`, `A-tinh-chot-do`, `B-tinh`, `B-chua-chon`, `B-bien`, `B-tinh-chot-do`; mỗi thư mục có `tom-tat.md` và `anh/`. Bộ A có 49 ảnh, bộ B có 16 ảnh cho mỗi trạng thái, tổng 260 ảnh. Hai thư mục `…-tinh-chot-do` chụp sau, trên lần lưu `425ca0100` (chỉ khác `f01e30de6` ở tài liệu).

## Tệp trong thư mục này

| Tệp | Trợ lý chấm gì |
|---|---|
| `A1-trang-chu-don-hang-chi-tiet-don.md` | `SALES:/`, `SALES:/orders`, `SALES:/order`, `PARTNER:/order` dưới Tĩnh, so với chưa chọn chủ đề |
| `A2-dich-vu-gia-va-giao-dien.md` | `ADMIN:/catalog`, `SALES_MANAGER:/catalog`, `SUPER_ADMIN:/giao-dien` dưới Tĩnh, so với chưa chọn chủ đề |
| `B-nam-man-hang-ngay.md` | năm màn của bộ B dưới Tĩnh, so với chưa chọn chủ đề |
| `C-chu-de-bien-so-voi-chua-chon.md` | sáu màn chính dưới Biển, chỉ tìm điều Biển làm khác đi |
| `F-tinh-nut-chot-do-so-voi-tinh.md` | bảy màn ở trạng thái «Tĩnh, nút chốt đỏ», chỉ tìm điều khác Tĩnh thuần |

## Giới hạn của lượt kiểm

- Năm trợ lý `nguoi-danh-gia-giao-dien` chấm trên ảnh chụp sẵn; máy đo do phiên điều phối chạy. Phiên điều phối cũng là phiên đã điều phối thi công lô 1 và lô 2, nên phần chấm là của trợ lý, không phải của phiên đó.
- Ở màn Giao diện, tệp tiêm chỉ đổi màu của trang, không đổi lựa chọn đang lưu: trong ảnh ô «Chưa chọn chủ đề» vẫn được đánh dấu dù trang hiện màu Tĩnh.
- Chưa kiểm: trạng thái sau khi bấm (hộp huỷ đơn, gửi đơn, «⋯», «▾»), đơn nháp của nhân viên, đơn đã huỷ, Điều phối xe và Chuyến (cũng có nút chốt), danh sách dài (dữ liệu thử chỉ có vài đơn), iPhone thật, tốc độ.
- Trợ lý chấm Biển chỉ so mắt mốc cuộn đầu và vài mốc cuối của `SALES:/order` và `SALES:/order-form`; các mốc giữa so bằng số liệu điểm ảnh. Sáu màn còn lại dưới Biển chỉ có bảng máy đo.
- Chưa chụp màn nào của Tài xế, Hướng dẫn viên, Nhân sự.
- Bài học của lượt này: bản đầu của trang gửi chủ coi điểm «nút chốt cùng màu» là lỗi mới và khuyến nghị đổi sang Biển. Một trợ lý chỉ đọc soát trang đã chỉ ra ADR-0241 ghi sẵn cái giá này. Lượt soát hai (ba trợ lý, ba góc nhìn) chỉ thêm: quyết định duyệt cả hai chủ đề chứ không buộc dùng Tĩnh; «chủ bác được» ở giả định 2 nghĩa là sửa chính chủ đề Tĩnh chứ không phải đổi sang chủ đề khác; và lượt này chỉ xem ảnh tĩnh nên không đủ để nói «mở lại được». Trang cuối trình bốn lựa chọn, khuyến nghị giữ Tĩnh nếu chính chủ đã chọn. Trước khi gọi một hiện tượng là lỗi, tra ADR của đúng phần đó.
