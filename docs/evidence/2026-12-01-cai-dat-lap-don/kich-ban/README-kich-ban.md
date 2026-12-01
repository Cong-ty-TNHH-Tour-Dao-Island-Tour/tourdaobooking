# Kịch bản bấm thử trang «Cài đặt lập đơn» (01/12/2026, bản 3.57)

Mười một công tắc lập đơn của Toàn quyền chuyển từ cuối trang Tôi sang trang riêng `/cai-dat-lap-don` (Thiết lập › Hệ thống). Ba kịch bản dưới đây là bản chép giữ TÊN tệp cũ, chỉ đổi chỗ mở trang; bản gốc là hồ sơ có ngày, không sửa. `dat-out.mjs` đặt OUT mặc định ra ngoài kho (`/tmp/cai-dat-lap-don`).

| Bản chép | Bản gốc | Đổi |
|---|---|---|
| `dot-c-smoke.mjs` | `docs/evidence/2026-11-30-khung-goc-dot-e/kich-ban/` | Phần 2 (Tôi): trang Tôi phải KHÔNG còn `#cai-dat-lap-don` hay thẻ `*-cai-dat`. Phần 3 mới: Toàn quyền mở `/cai-dat-lap-don` thấy đủ 11 thẻ đúng thứ tự, không nút nền đặc, không lớp cũ, không tràn ngang, axe (1280 + 390); Quản trị thấy câu chặn «Trang này chỉ Toàn quyền dùng được.» |
| `gio-don-smoke.mjs` | `docs/evidence/2026-11-30-khung-goc-dot-e/kich-ban/` | Bước 1 mở `/cai-dat-lap-don` thay cho `/account` |
| `dat-coc-smoke.mjs` | `docs/evidence/2026-11-02-dat-coc/kich-ban/` | Hai thẻ ô cọc / ô bằng lái mở ở `/cai-dat-lap-don` (Quản trị: trang chặn, hai thẻ ẩn); thêm `dat-out.mjs` |

Chạy từ gốc kho sau `npm run build:web`, LUÔN đặt `OUT` ra ngoài kho:

```
AXE_JS=$PWD/node_modules/axe-core/axe.min.js CHROME_BIN=$PWD/docs/evidence/2026-09-20-a2/kich-ban/chrome-wrap.sh OUT=<thư mục tạm> node docs/evidence/2026-12-01-cai-dat-lap-don/kich-ban/<tên>.mjs
```

## Kết quả lần chạy 01/12/2026

Cả ba ĐẠT trên bản dựng nhánh `claude/cai-dat-lap-don` (trên nền 3.57): `dot-c-smoke` — Đăng nhập 2 khổ, Tôi 2 khổ (không còn thẻ cài đặt), Cài đặt lập đơn 2 khổ đủ 11 thẻ, Quản trị thấy câu chặn; `gio-don-smoke` 5 bước; `dat-coc-smoke` 18 bước. Trang Tôi của Toàn quyền còn hai nút nền đặc ở khối Hồ sơ của tôi («Đăng phiên bản mới») và Bảo mật đăng nhập («Bật ứng dụng xác thực») — có từ đợt E, đã ghi ở README của đợt E.
