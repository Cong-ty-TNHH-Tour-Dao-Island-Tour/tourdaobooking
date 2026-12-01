// Lệnh đo khung gốc trên trang thật (ADR-0222 Đ7b, `npm run do-khung`): bài này chấm thử các ô đo dựng tay để biết MÁY CHẤM bắt đúng từng loại lỗi,
// và ô sạch thì qua. Phép đo trong trình duyệt (DO_TRONG_TRANG) chỉ kiểm được trên trang thật: xem dòng «Lệnh đo khung gốc» ở docs/SO-HANG-RAO.md.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DIEU_DO, DO_TRONG_TRANG, THANG, TRAN_THI_GIAC, chamO, dayBeRong, trangDoThieu } from "../scripts/giao-dien/cham-khung-goc.mjs";

const sach = { khuon: "chi-tiet", noiDung: 834, tranNgang: false, bop: 0, vd: [], lech: 0, tho: 0, vdTho: [], vo: ["24px/24px/12px/bong"], nhip: [16], soKhoi: 6, coDinh: 0, loiNut: [], tiLeDam: 0.4, nutDac: 1, tienLech: 0, vdTien: [], bongKhoi: 0 };

test("ô đo sạch thì đạt; khối bảng không đệm không tính là kiểu vỏ thứ hai", () => {
  assert.deepEqual(chamO(sach, "chi-tiet"), []);
  assert.deepEqual(chamO({ ...sach, vo: ["24px/24px/12px/bong", "bang/12px/bong"] }, "chi-tiet"), []);
});

test("mỗi điều của Đ7(b) vi phạm thì máy chấm báo đúng tên", () => {
  const ca: Array<[Record<string, unknown>, RegExp]> = [
    [{ tranNgang: true }, /tràn ngang/],
    [{ bop: 3, vd: ["Khách Thử"] }, /chữ bị bóp 3 đoạn \(Khách Thử\)/],
    [{ lech: 1 }, /khối lệch mép vùng nội dung: 1/],
    [{ tho: 2, vdTho: ["span.badge"] }, /thò ra ngoài khối: 2 \(span\.badge\)/],
    [{ vo: ["24px/24px/12px/bong", "16px/16px/8px/khong-bong"] }, /nhiều kiểu vỏ khối/],
    [{ nhip: [16, 30] }, /khoảng cách ngoài thang: 30/],
    [{ coDinh: 1 }, /fixed trong vùng nội dung: 1/],
    [{ loiNut: ["nút chính không ở mép trái thanh việc"] }, /nút chính sai chỗ: nút chính không ở mép trái thanh việc/],
    [{ tiLeDam: 0.59 }, /chữ đậm vượt trần: 59 % > 58 %/],
    [{ nutDac: 2 }, /nút nền đặc vượt trần: 2 > 1/],
    [{ tienLech: 1, vdTien: ["450.000 ₫ rgb(150, 39, 26)"] }, /số tiền lệch màu: 1 \(450\.000 ₫ rgb\(150, 39, 26\)\)/],
    [{ bongKhoi: 2 }, /khối có bóng: 2/],
  ];
  assert.equal(ca.length, DIEU_DO.length, "mỗi điều đo có một ca thử");
  for (const [sua, mau] of ca) assert.match(chamO({ ...sach, ...sua }, "chi-tiet").join(" | "), mau);
});

test("không bao giờ ghi là đạt khi không đo được, khi máy thử chạy bản cũ, hay khi trang chưa có khối nào", () => {
  assert.deepEqual(chamO({ loi: "hết giờ" }, "chi-tiet"), ["không đo được: hết giờ"]);
  assert.match(chamO({ ...sach, khuon: null }, "chi-tiet").join(" | "), /máy thử đang chạy bản cũ/);
  assert.match(chamO({ ...sach, soKhoi: 0 }, "chi-tiet").join(" | "), /không thấy khối nào của khung/);
  // Khuôn Trạng thái (đợt F, chủ duyệt ảnh 1/12/2026): trạng thái cả trang không có khối — đạt khi main có đúng MỘT .trang-thai; thiếu hay thừa thì đỏ.
  assert.deepEqual(chamO({ ...sach, khuon: "trang-thai", soKhoi: 0, soTrangThai: 1, vo: [], tiLeDam: 0.67 }, "trang-thai"), []);
  assert.match(chamO({ ...sach, khuon: "trang-thai", soKhoi: 0, soTrangThai: 0, vo: [] }, "trang-thai").join(" | "), /khuôn Trạng thái cần đúng một khối trạng thái/);
  assert.match(chamO({ ...sach, khuon: "chi-tiet", soKhoi: 0, soTrangThai: 1 }, "chi-tiet").join(" | "), /không thấy khối nào của khung/, "khuôn khác vẫn cần khối");
  // main là vùng tự do (Trang chủ, Đăng nhập — sổ ngoại lệ): không đòi khối; mọi phép đo trong main đã bỏ qua vùng tự do.
  assert.deepEqual(chamO({ ...sach, khuon: "tong-quan", soKhoi: 0, tuDoChinh: true, vo: [], tiLeDam: 0 }, "tong-quan"), []);
  // …kể cả khoảng cách giữa các phần của bản vẽ riêng (Đăng nhập: chân trang dồn xuống đáy màn — khoảng cách tuỳ chiều cao màn).
  assert.match(DO_TRONG_TRANG, /tuDoChinh \? \[\] :/, "đoạn đo không lấy khoảng cách giữa con của main khi main là vùng tự do");
  assert.match(chamO({ ...sach, tiLeDam: undefined }, "chi-tiet").join(" | "), /không đo được bốn phép đo ngôn ngữ thị giác/);
});

test("dãy bề rộng: 360 tới 1.920 bước 20 là 79 bề rộng; khoảng sai thì báo", () => {
  const d = dayBeRong();
  assert.equal(d.length, 79);
  assert.deepEqual([d[0], d[1], d.at(-1)], [360, 380, 1920]);
  assert.throws(() => dayBeRong(500, 400, 20));
});

test("trang đã chuyển khuôn mà bảng màn không có là ĐO THIẾU", () => {
  assert.deepEqual(trangDoThieu(["/orders", "/order", "/xe-sua"], [{ khoa: "a", tk: "sales", trang: "/orders" }, { khoa: "b", tk: "sales", trang: "/order?id=1" }]), ["/xe-sua"]);
  assert.deepEqual(trangDoThieu(["/orders"], [{ khoa: "a", tk: "sales", trang: "/orders" }]), []);
});

test("đoạn đo trong trang là một biểu thức hợp lệ, đọc khuôn từ data-khung-goc, bỏ qua vùng tự do, và thang là bảy bậc cộng 0", () => {
  assert.doesNotThrow(() => new Function(`return ${DO_TRONG_TRANG};`));
  assert.match(DO_TRONG_TRANG, /document\.body\.dataset\.khungGoc/);
  assert.match(DO_TRONG_TRANG, /\.vung-tu-do/);
  assert.deepEqual(THANG, [0, 4, 8, 12, 16, 24, 32, 48]);
});

test("trần bốn phép đo ngôn ngữ thị giác (ADR-0234 Đ5b) chỉ được hạ: không cao hơn lúc lập 24/11/2026", () => {
  // Khuôn Tổng quan thêm ngày 24/11/2026 (đợt B khung gốc): trần lập bằng số đo của bốn màn Tổng quan, mức cao hơn của máy thử và lượt kiểm GitHub.
  // Khuôn Trạng thái thêm ngày 1/12/2026 (đợt F): trạng thái cả trang chỉ có hai đến bốn đoạn chữ (câu chính và chữ nút đậm theo hình chủ duyệt) nên tỉ lệ chữ đậm không
  // mang nghĩa — trần 1 (không giới hạn); cái canh là đúng một khối trạng thái và tối đa một nút nền đặc.
  const LUC_LAP = { tiLeDam: { "danh-sach": 0.44, "chi-tiet": 0.58, "bieu-mau": 0.57, "thiet-lap": 0.28, "tong-quan": 0.44, "trang-thai": 1 }, nutDac: 1, tienLech: 0, bongKhoi: 0 };
  for (const [k, v] of Object.entries(TRAN_THI_GIAC.tiLeDam)) assert.ok(v <= (LUC_LAP.tiLeDam as Record<string, number>)[k]!, `trần chữ đậm khuôn ${k} nâng lên ${v}`);
  assert.deepEqual(Object.keys(TRAN_THI_GIAC.tiLeDam).sort(), Object.keys(LUC_LAP.tiLeDam).sort(), "không bỏ khuôn khỏi bảng trần (bỏ là nới về mức cao nhất)");
  for (const k of ["nutDac", "tienLech", "bongKhoi"] as const) assert.ok(TRAN_THI_GIAC[k] <= LUC_LAP[k], `trần ${k} nâng lên ${TRAN_THI_GIAC[k]}`);
  assert.match(chamO({ ...sach, khuon: "thiet-lap", tiLeDam: 0.3 }, "thiet-lap").join(" | "), /chữ đậm vượt trần: 30 % > 28 %/);
  assert.match(chamO({ ...sach, khuon: "tong-quan", tiLeDam: 0.45 }, "tong-quan").join(" | "), /chữ đậm vượt trần: 45 % > 44 %/);
});
