// Luật thuần của dòng ở màn Dịch vụ & giá (kế hoạch 2026-12-05 lô 2 — DV-3, DV-6, DV-7, DV-8): huy hiệu chính của dòng dịch vụ, dòng phụ giá, giá Sheet khi đang
// ghi đè, chữ tóm tắt của dòng nhóm. Giao diện (web/catalog.ts) chỉ vẽ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { dongPhuDichVu, giaSheetKhiGhiDe, tomTatNhom, trangThaiDichVu } from "./catalog-dong.ts";

const vnd = (n: number): string => `${n} ₫`;
const TRONG = { adult: null, child: null, senior: null, infant: null };
const THUONG = { hidden: false, inSheet: true, supported: true, coLechSheet: false, ngungTheoNgay: false, coGhiDe: false };

test("DV-7: dịch vụ không vướng gì thì trạng thái duy nhất là «Đang bán»", () => {
  assert.deepEqual(trangThaiDichVu(THUONG), ["dang-ban"]);
});

test("DV-7: thứ tự ưu tiên Đã ngừng bán > Không còn trong Sheet > Đơn vị chưa hỗ trợ > Sheet đã đổi giá > Ngừng bán theo ngày > Ghi đè giá; không kèm «Đang bán»", () => {
  assert.deepEqual(
    trangThaiDichVu({ hidden: true, inSheet: false, supported: false, coLechSheet: true, ngungTheoNgay: true, coGhiDe: true }),
    ["da-ngung", "roi-sheet", "don-vi", "lech-sheet", "ngung-ngay", "ghi-de"],
  );
  assert.deepEqual(trangThaiDichVu({ ...THUONG, coGhiDe: true, ngungTheoNgay: true }), ["ngung-ngay", "ghi-de"]);
  assert.deepEqual(trangThaiDichVu({ ...THUONG, coGhiDe: true, coLechSheet: true }), ["lech-sheet", "ghi-de"]);
  assert.deepEqual(trangThaiDichVu({ ...THUONG, hidden: true, coGhiDe: true }), ["da-ngung", "ghi-de"]);
  assert.deepEqual(trangThaiDichVu({ ...THUONG, inSheet: false }), ["roi-sheet"]);
  assert.deepEqual(trangThaiDichVu({ ...THUONG, supported: false }), ["don-vi"]);
});

test("DV-6: dòng phụ = mã · đơn vị · giá có nhãn đủ theo thứ tự bốn loại khách · nhóm", () => {
  assert.equal(
    dongPhuDichVu({ ma: "T3D-S", donVi: "theo người", nhom: "Tour đảo", supported: true, prices: { adult: 450000, child: 320000, senior: null, infant: null } }, vnd),
    "T3D-S · theo người · Người lớn 450000 ₫ · Trẻ em 320000 ₫ · Nhóm: Tour đảo",
  );
  assert.equal(
    dongPhuDichVu({ ma: "X1", donVi: null, nhom: null, supported: true, prices: { infant: 4, senior: 3, child: 2, adult: 1 } }, vnd),
    "X1 · Người lớn 1 ₫ · Trẻ em 2 ₫ · Người cao tuổi 3 ₫ · Em bé 4 ₫",
    "đơn vị ẩn (Toàn quyền ẩn cột), nhóm ẩn (đang xem một nhóm); Người cao tuổi, Em bé vẫn hiện khi có giá",
  );
});

test("DV-6: không có giá nào, hoặc đơn vị chưa hỗ trợ, thì phần giá là «—» (như dòng giá cũ)", () => {
  assert.equal(dongPhuDichVu({ ma: "X2", donVi: "theo người", nhom: null, supported: true, prices: TRONG }, vnd), "X2 · theo người · —");
  assert.equal(dongPhuDichVu({ ma: "X3", donVi: "đơn vị per7", nhom: "Lặn biển", supported: false, prices: { ...TRONG, adult: 5 } }, vnd), "X3 · đơn vị per7 · — · Nhóm: Lặn biển");
});

test("DV-8: giá Sheet khi đang ghi đè — chỉ loại khách đang ghi đè mà giá Sheet khác giá đang bán; Sheet trống thì «—»", () => {
  assert.deepEqual(
    giaSheetKhiGhiDe({ prices: { adult: 500, child: 300, senior: null, infant: 90 }, sheetPrices: { adult: 450, child: 300, senior: 200, infant: null }, overridden: ["adult", "child", "senior", "infant"] }, vnd),
    ["Người lớn 450 ₫", "Người cao tuổi 200 ₫", "Em bé —"],
  );
  assert.deepEqual(giaSheetKhiGhiDe({ prices: { ...TRONG, adult: 500 }, sheetPrices: { ...TRONG, adult: 450 }, overridden: [] }, vnd), [], "không ghi đè thì không có giá Sheet riêng");
});

test("DV-3: chữ tóm tắt dòng nhóm — kiểm vé, có vé chỉ hiện khi bật; nguồn vé hiện khi đọc được; không có quyền xem ô vé thì bỏ phần vé", () => {
  assert.equal(tomTatNhom({ soDichVu: 12, duaDon: true, canKiem: false, ve: { coVe: false, nguon: "Vé hãng ngoài" } }), "12 dịch vụ · Có đưa đón · Vé hãng ngoài");
  assert.equal(tomTatNhom({ soDichVu: 6, duaDon: true, canKiem: true, ve: { coVe: false, nguon: "Vé Tour Đảo" } }), "6 dịch vụ · Có đưa đón · Cần kiểm vé · Vé Tour Đảo");
  assert.equal(tomTatNhom({ soDichVu: 5, duaDon: true, canKiem: false, ve: { coVe: true, nguon: "Vé Tour Đảo" } }), "5 dịch vụ · Có đưa đón · Có vé · Vé Tour Đảo");
  assert.equal(tomTatNhom({ soDichVu: 0, duaDon: false, canKiem: true, ve: null }), "0 dịch vụ · Không đưa đón · Cần kiểm vé");
});
