// Bố cục màn Dịch vụ & giá theo bản vẽ (kế hoạch 2026-12-05 lô 2, Task 11; bản khảo sát dichVuGia.md): lưới VĂN BẢN rẻ trên public/catalog.html, web/catalog.ts,
// web/catalog-kiem-ve.ts và public/app.css. Bắt việc lùi về bố cục cũ (bảng tám cột, nút đồng bộ nền đặc ở thanh lọc, nhóm đứng sau dịch vụ, mỗi nhóm một khối ở màn hẹp)
// và việc làm rơi một mục của bảng kiểm kê (Trả lúc check-in trong «⋯» của nhóm, giá Sheet khi ghi đè, dòng «Chưa phân loại»). Hình thật là việc của kịch bản Chrome.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ROOT = new URL("../", import.meta.url).pathname;
const doc = (rel: string): string => readFileSync(`${ROOT}${rel}`, "utf8");
const boChuThichTs = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
const html = doc("public/catalog.html").replace(/<!--[\s\S]*?-->/g, "");
const viTri = (dau: string): number => {
  const i = html.indexOf(dau);
  assert.ok(i >= 0, `public/catalog.html thiếu ${dau}`);
  return i;
};

test("DV-1: tên trang «Dịch vụ & giá»; nút đồng bộ ở đầu trang bên phải, cấp phụ; đoạn dẫn tĩnh đã gộp vào dòng tình trạng", () => {
  assert.match(html, /<h1>Dịch vụ &amp; giá<\/h1>/);
  assert.match(html, /data-title="Dịch vụ &amp; giá"/);
  const dau = html.slice(viTri('class="dau-trang"'), viTri('id="kv-tu-kiem"'));
  assert.match(dau, /<button id="pull" class="nut day-phai" data-cap="phu" type="button">Đồng bộ ngay từ Google Sheet<\/button>/);
  assert.doesNotMatch(html, /Ở đây có thể <strong>ghi đè giá<\/strong>/, "đoạn dẫn tĩnh đã tách: «Nguồn chính là Google Sheet» vào dòng tình trạng, ý ghi đè vào bảng Ghi đè giá");
  const ts = boChuThichTs(doc("web/catalog.ts"));
  assert.match(ts, /"Nguồn chính là Google Sheet"/, "dòng tình trạng mở đầu bằng nguồn");
  assert.match(ts, /"Chưa đồng bộ thành công lần nào"/, "giữ trạng thái chưa đồng bộ lần nào");
  assert.match(ts, /Đơn đã lập luôn giữ giá lúc lập\./, "ý «đơn đã lập giữ giá» của đoạn dẫn cũ còn ở bảng Ghi đè giá");
});

test("DV-2, DV-9: thứ tự đầu trang → tự kiểm vé → Nhóm dịch vụ → khối dịch vụ; thanh lọc và thanh chọn nhiều nằm trong khối dịch vụ", () => {
  const a = viTri('class="dau-trang"');
  const b = viTri('id="kv-tu-kiem"');
  const c = viTri('id="nhom-dv"');
  const d = viTri('id="dv-khoi"');
  assert.ok(a < b && b < c && c < d, "đầu trang < tự kiểm vé < nhóm < dịch vụ");
  const khoi = html.slice(d, viTri('id="list-cards"'));
  for (const id of ['id="q"', 'id="filter"', 'id="chon-bar"']) assert.ok(khoi.includes(id), `${id} nằm trong khối dịch vụ`);
  assert.match(html.slice(c, d), /data-giu-cho aria-busy="true"/, "khung chờ của khối nhóm vẫn viết sẵn");
});

test("DV-6: không còn bảng tám cột; danh sách dòng ở mọi bề rộng (không mang data-thay-bang, kẻo khung ẩn nó khi khối từ 800)", () => {
  assert.doesNotMatch(html, /<table/);
  assert.match(html, /<div id="list-cards" class="ds-dong"><\/div>/);
  assert.doesNotMatch(html, /data-thay-bang/);
  const ts = boChuThichTs(doc("web/catalog.ts"));
  for (const cu of [/byId\("list"\)/, /function priceCell/, /function rowChinh/, /function dongPhu\(/, /function priceLine/]) assert.doesNotMatch(ts, cu);
});

test("DV-3, DV-4, DV-10: nhóm là dòng chọn được; «⋯» của nhóm gom Đổi tên … Trả lúc check-in … Tắt/Bật; «+ Thêm nhóm» là nút lối", () => {
  const ts = boChuThichTs(doc("web/catalog.ts"));
  assert.match(ts, /"data-cap": "loi" \}, "\+ Thêm nhóm"\)/);
  const viec = /nutViecDong\(g\.name, \[([\s\S]*?)\]\)/.exec(ts)?.[1] ?? "";
  for (const nut of ["doiTen", 'ngungNgay.nut("GROUP"', 'traSauDv.nut("GROUP"', 'traLucCheckinDv.nut("GROUP"', 'giaMuaVu.nut("GROUP"', '"Lên"', '"Xuống"', '"Tắt"', '"Bật"']) assert.ok(viec.includes(nut), `«⋯» của nhóm thiếu ${nut}`);
  assert.match(ts, /id: "nhom-chua"/, "dòng «Chưa phân loại» vẫn có");
  assert.match(ts, /kể cả dịch vụ đã ngừng bán/);
  assert.match(ts, /congTacDuaDon\(g\)/, "công tắc «Có đưa đón» của nhóm vẫn dựng (dải công tắc khi chọn nhóm)");
});

test("DV-5: chọn nhóm = lọc «nhom:‹mã›» sẵn có; trang cuộn tới khối dịch vụ và tiêu điểm theo tới tên khối (không ở lại dòng nhóm đã cuộn khuất)", () => {
  const ts = boChuThichTs(doc("web/catalog.ts"));
  assert.match(ts, /filterEl\.value = loc;\s*render\(\);\s*dvKhoiEl\.scrollIntoView\(\{ block: "start" \}\);\s*dvKhoiEl\.querySelector<HTMLElement>\("#dv-tieu-de"\)\?\.focus\(\{ preventScroll: true \}\);/);
  assert.match(ts, /h\("h2", \{ id: "dv-tieu-de", tabindex: "-1" \}, `Dịch vụ trong nhóm «\$\{ten\}»`\)/, "tên khối nhận được tiêu điểm bằng mã");
  assert.match(doc("public/app.css"), /\.ds-dong > \.dong:has\(> \.dv-mo:not\(\[aria-current="true"\]\):hover\)/, "chỉ tô dòng khi rê lên phần bấm được");
});

test("DV-8: phần mở rộng của dòng dịch vụ giữ giá Sheet khi ghi đè, nút «Sửa chi tiết» thật và «⋯»", () => {
  const ts = boChuThichTs(doc("web/catalog.ts"));
  assert.match(ts, /giaSheetKhiGhiDe\(/);
  assert.match(ts, /"aria-expanded"/);
  assert.match(ts, /h\("button", \{ type: "button", class: "nut", "data-cap": cap \}, label\)/, "nút việc của dòng vẫn là nút thật dựng bằng h()");
  assert.match(ts, /btn\("Sửa chi tiết"/);
});

test("DV-12: màn hẹp (Quản lý bán hàng, Kế toán) gom các nhóm vào một khối, mỗi nhóm một dòng mở / đóng; nút đồng bộ lên đầu màn, cấp phụ", () => {
  const kv = boChuThichTs(doc("web/catalog-kiem-ve.ts"));
  assert.doesNotMatch(kv, /return h\("section", \{ class: "khoi" \}, the\)/, "mỗi nhóm không còn là một khối riêng");
  assert.match(kv, /h\("section", \{ class: "khoi" \}, h\("div", \{ class: "thanh-loc" \}[\s\S]*?, dsEl\)/, "ô «Tìm vé» và các nhóm chung một khối");
  assert.match(kv, /class: "nut day-phai", "data-cap": "phu", "data-action": "dong-bo" \}, "Đồng bộ ngay từ Google Sheet"\)/);
  assert.match(kv, /h\("div", \{ class: "dau-trang" \}/);
  assert.match(kv, /h\("summary", \{ class: "kv-dau" \}, h\("h2", \{\}, n\.ten\), h\("span", \{ class: "hint" \}, demKiemVe\(n\)\)\)/, "giữ chữ đếm vé cần kiểm của nhóm");
  assert.match(kv, /open: moSan \|\| nhomMo\.has\(khoa\)/, "giữ tự mở và nhớ nhóm đang mở");
  assert.match(doc("public/app.css"), /^\.kv-ds > \.kv-nhom \+ \.kv-nhom \{ border-top: 1px solid var\(--c-border\); \}/m, "các nhóm trong một khối ngăn bằng nét kẻ");
});

test("DV-14: luật CSS của bảng và dòng nhóm cũ đã gỡ; luật còn dùng (.nhom-dua-don, nhãn .nhom-so, #list .row-actions của trang tài khoản) vẫn còn", () => {
  const css = doc("public/app.css");
  for (const cu of [/^\.nhom-ds\b/m, /^\.nhom-dong\b/m, /^\.nhom-nut\b/m, /^\.price-cell\b/m, /--w-nhom-ten:/, /#list > tr\.co-dong-phu/]) assert.doesNotMatch(css, cu);
  assert.match(css, /^\.nhom-dua-don \{/m);
  assert.match(css, /^\.nhom-so \{/m);
  assert.match(css, /^#list \.row-actions \{/m);
});
