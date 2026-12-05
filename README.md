# Island Booking System

Nền tảng nội bộ của **Công ty TNHH Tour Đảo** (Nha Trang) dùng để bán và điều hành dịch vụ tour. Nhân viên lập và xác nhận đơn, điều phối xe và tài xế, quản lý hồ sơ khách, đại lý và đối tác; kế toán theo dõi công nợ và biên nhận. Bản chạy thật ở `https://booking.tourdao.vn`, cài được lên màn hình chính iPhone.

| Tên | Dùng ở đâu |
|---|---|
| **Island Booking System** | tên người dùng thấy trên các trang; trên màn hình chính iPhone là «Island Booking» (tên cũ: «Tour Đảo Booking») |
| `tourdao-sales` | tên dự án trong mã, tên Worker và cơ sở dữ liệu trên Cloudflare |
| `tourdaobooking` | tên kho trên GitHub |

> **Bản quyền và bảo mật.** Mã nguồn và tài liệu thuộc Công ty TNHH Tour Đảo, mọi quyền được bảo lưu. Kho tạm để công khai để dùng máy kiểm miễn phí của GitHub; kho không kèm giấy phép mã nguồn mở nào, nên xem được không có nghĩa là được sao chép hay dùng lại. Thấy lỗi bảo mật thì báo riêng cho chủ dự án, đừng đăng công khai.

Dự án độc lập với website công khai `tourdaovn` (khác Worker, khác cơ sở dữ liệu, khác tên miền); hai bên chỉ dùng chung giá trị màu và phông chữ.

## Nền tảng làm gì

- **Bán hàng:** lập đơn từ danh mục dịch vụ và giá (đồng bộ từ Google Sheet), ghi thông tin chuyến theo từng dịch vụ, xác nhận đơn, gửi biên nhận cho khách, cấp vé điện tử từ kho vé cho từng đơn.
- **Điều hành:** phân công người phụ trách đơn; phân hệ vận chuyển (xe, giấy tờ xe, chuyến, tài xế); ảnh bàn giao.
- **Hồ sơ và đối tác:** mỗi người hay tổ chức một hồ sơ, mang nhiều vai (khách, đại lý, nhà xe…); đối tác tự đăng ký tài khoản; bảng mức hoa hồng và điều khoản người bán.
- **Tiền:** sổ công nợ, khoá sổ theo tháng. Mọi số tiền chỉ tính ở máy chủ, không tin số tiền gửi từ trình duyệt.
- **Quản trị:** tài khoản và quyền, địa điểm, giao diện công ty, thông báo, bảng tin tức thì, nhật ký thao tác, thùng rác dữ liệu, chế độ bảo trì, kênh Góp ý / Báo lỗi, trợ lý hỏi đáp cách dùng.

Một tài khoản có thể giữ nhiều vai trò (Bán hàng, Quản lý bán hàng, Kế toán, Quản trị, Toàn quyền, Nhân sự, Hướng dẫn viên, Tài xế, Tài xế đối tác, Đối tác…). Máy chủ quyết định ai được làm gì; giao diện chỉ ẩn hay hiện nút. Bản đồ quyền nằm ở một nơi duy nhất: `src/shared/permissions.ts`.

## Bắt đầu ở đây

| Bạn muốn | Đọc |
|---|---|
| Làm việc trong kho: luật, lệnh, đọc gì khi nào (kể cả các phiên AI) | [`CLAUDE.md`](CLAUDE.md) |
| Sửa hoặc thêm nhanh: công thức từng loại việc, bẫy hay dính | [`docs/CHANGE-GUIDE.md`](docs/CHANGE-GUIDE.md) |
| Xem sơ đồ kiến trúc | [`docs/so-do-kien-truc/`](docs/so-do-kien-truc/README.md) |
| Hiểu hệ thống chạy thế nào: luồng, API, quyền, dữ liệu, giao diện | [`docs/SYSTEM-DESIGN.md`](docs/SYSTEM-DESIGN.md) |
| Luật kiến trúc và các quyết định đã duyệt | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/adr/`](docs/adr/README.md) |
| Nghiệp vụ và quyết định của chủ dự án | [`docs/SPEC-tourdao-sales.md`](docs/SPEC-tourdao-sales.md) |
| Bảng, cột, view của cơ sở dữ liệu | [`docs/DATA-DICTIONARY.md`](docs/DATA-DICTIONARY.md) |
| Tên gọi chuẩn cho chữ trên giao diện | [`docs/BANG-THAM-CHIEU.md`](docs/BANG-THAM-CHIEU.md) |
| Phát hành, triển khai, hoàn tác, trạng thái bản chạy thật | [`docs/QUY-TRINH-PHAT-HANH.md`](docs/QUY-TRINH-PHAT-HANH.md), [`docs/HANDOFF-N1.md`](docs/HANDOFF-N1.md) |
| Việc đã nghĩ tới nhưng để sau | [`docs/BACKLOG.md`](docs/BACKLOG.md) |

## Kiến trúc trong một đoạn

Một Cloudflare Worker phục vụ cả API lẫn trang tĩnh (Workers Assets). Dữ liệu nằm ở D1 (SQLite), tệp (hồ sơ, vé điện tử, biên lai, ảnh) ở R2, bảng tin tức thì chạy qua Durable Object, việc định kỳ chạy qua Cron. Máy chủ chia thành các module trong `src/modules/<tên>/`: mỗi module sở hữu route, bảng và luật của mình, chỉ lộ ra qua `index.ts`, và chỉ đọc chéo qua view công bố; bài kiểm `src/architecture.test.ts` canh các ranh giới này. Luật thuần dùng chung giữa máy chủ và giao diện nằm ở `src/shared/`. Giao diện viết bằng TypeScript thuần (`web/*.ts` → esbuild → `public/js/`), không dùng framework và không có thư viện chạy kèm.

## Chạy trên máy

```
cp .dev.vars.example .dev.vars   # điền các khoá theo chú thích trong tệp (tệp này không vào kho)
npm ci
npm run db:migrate:local
npm run dev                      # wrangler dev, tự dựng lại web/ → public/js/
```

Tạo tài khoản đầu tiên trên máy: đọc chú thích đầu tệp `scripts/create-staff.mjs`. Thử trên iPhone thật với cơ sở dữ liệu tạm (không đụng dữ liệu thật): `node scripts/dev-iphone.mjs`.

## Kiểm tra

```
npm run typecheck   # phải 0 lỗi
npm test            # toàn bộ bài kiểm
npm run test:e2e    # gọi API thật trên cơ sở dữ liệu tạm; cần mạng (tests/e2e/README.md)
```

Sửa giao diện thì chạy lại đúng kịch bản Chrome tương ứng: [`docs/KICH-BAN-CHROME.md`](docs/KICH-BAN-CHROME.md).

## Nhánh và phát hành

- `main` là bản chính duy nhất trên GitHub. Mỗi việc làm trên một nhánh riêng ở máy và không cần đưa nhánh đó lên GitHub.
- Nhập vào bản chính bằng `npm run day-len`. Lệnh này đẩy bản sắp nhập lên một nhánh chờ kiểm `cho-kiem/<mã>`, chờ GitHub chạy đủ bộ kiểm (`.github/workflows/kiem.yml`), kiểm xanh mới đẩy `main`, rồi tự xoá các nhánh chờ kiểm cũ. Muốn dọn một lần mọi nhánh cũ trên GitHub: `npm run don-nhanh-github` (lệnh sao lưu trước và hỏi trước khi xoá).
- Triển khai bằng `npm run trien-khai`. Cloudflare không nối với GitHub, nên đẩy mã lên GitHub không tự triển khai.
- Các lệnh ghi lên GitHub hay Cloudflare chỉ do chủ dự án gõ. Chi tiết từng bước: [`docs/QUY-TRINH-PHAT-HANH.md`](docs/QUY-TRINH-PHAT-HANH.md).
