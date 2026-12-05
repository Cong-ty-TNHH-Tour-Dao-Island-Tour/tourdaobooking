// Bài NỐI DÂY của màn Chi tiết đơn, lô 2 kế hoạch docs/superpowers/plans/2026-12-05-kho-chu-de-va-bon-man-thi-diem.md (Task 10; bản khảo sát chiTietDon,
// mã thay đổi gọi là CT-n): canh các điểm bố cục mà kịch bản Chrome không chạy trong `npm test`. Khớp mẫu chữ trong mã giao diện — đổi cấu trúc thì bài đỏ để
// người sửa đọc lại kế hoạch. Màn có tiền: lô này chỉ đổi cách bày, không đổi phép tính hay lệnh gửi máy chủ; luật thuần có bài riêng (src/shared/order-view.test.ts).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const doc = (tep: string): string => readFileSync(new URL(`../${tep}`, import.meta.url), "utf8");
const don = doc("web/order.ts");
const css = doc("public/app.css");

test("CT-1: bỏ dải tóm tắt nền xanh đậm; dòng đầu trang nền sáng dựng bằng dauTrang của khung — huy hiệu, ngày đi · giờ đón, số khách viết đủ chữ, dòng «Lập … bởi … · Xác nhận …»", () => {
  assert.doesNotMatch(don, /summaryBand|order-summary-band/, "không còn dải tóm tắt");
  assert.doesNotMatch(css, /\.order-summary-band/, "luật kiểu của dải đã gỡ");
  const dau = don.slice(don.indexOf("function dauDon("), don.indexOf("function badgeTrangThai("));
  assert.ok(dau.length > 0, "có hàm dựng dòng đầu trang dauDon, đứng trước badgeTrangThai");
  assert.match(dau, /dauTrang\(\s*\{ "data-khoi": "dau-don" \}/, "dòng đầu trang là thành phần dauTrang của khung, có dấu data-khoi cho kịch bản kiểm");
  assert.match(dau, /badgeTrangThai\(order\)/, "huy hiệu trạng thái dùng lại hàm cũ");
  assert.match(dau, /order\.services\[0\]/, "ngày đi lấy từ dịch vụ đầu (tripRows bỏ dòng «Khởi hành» trùng ngày nên ngày phải còn ở đầu trang)");
  assert.match(dau, /"Chưa có ngày khởi hành"/);
  assert.match(dau, /soKhachDon\(order\.services\)/, "số khách cộng mọi dịch vụ, viết đủ chữ — luật thuần soKhachDon");
  assert.match(dau, /anChiTiet\("staffName"\) \? `Lập \$\{dateTime\(order\.createdAt\)\}` : `Lập \$\{dateTime\(order\.createdAt\)\} bởi \$\{order\.staffName\}`/, "tên người lập vẫn theo chính sách ẩn hiển thị (ADR-0195)");
  assert.match(dau, /order\.confirmedAt && ` · Xác nhận \$\{dateTime\(order\.confirmedAt\)\}`/, "giữ «· Xác nhận …»");
  assert.doesNotMatch(dau, /vnd\(|tien\b|tien\?\./, "tiền không lên đầu trang: mọi số tiền đã có ở khối Thanh toán");
  assert.equal(don.split("`Lập ${dateTime(order.createdAt)}`").length - 1, 1, "dòng «Lập …» chỉ dựng một nơi (đã dời lên đầu trang, không còn đoạn riêng)");
  assert.match(don, /h\("header", \{ class: "detail-head gop" \}, h\("h1", null, order\.orderCode\)\),\n\s*dauDon\(order\),/, "h1 (ẩn khỏi mắt) giữ nguyên, dòng đầu trang đứng ngay sau");
});

test("CT-4: vùng nội dung từ 560 dòng đầu trang đứng TRÊN thanh việc (thanh việc mang order -1 của phần khung); điện thoại giữ thứ tự trong mã", () => {
  assert.match(css, /@container trang \(min-width: 560px\) \{ #order > \.dau-trang \{ order: -2; \} \}/);
});
