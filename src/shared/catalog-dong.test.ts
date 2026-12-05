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

// Mỗi mẩu giá «nhãn số ₫» không bị xuống dòng giữa chừng (người chấm giao diện 05/12: ở 390 «₫» rớt xuống đầu dòng sau, tách khỏi số): dấu cách TRONG mẩu là
// dấu cách không ngắt (U+00A0); dòng chỉ được xuống ở « · » giữa các mẩu. NB = U+00A0.
const NB = " ";

test("DV-6: dòng phụ = mã · đơn vị · giá có nhãn đủ theo thứ tự bốn loại khách · nhóm", () => {
  assert.equal(
    dongPhuDichVu({ ma: "T3D-S", donVi: "theo người", nhom: "Tour đảo", supported: true, prices: { adult: 450000, child: 320000, senior: null, infant: null } }, vnd),
    `T3D-S · theo người · Người${NB}lớn${NB}450000${NB}₫ · Trẻ${NB}em${NB}320000${NB}₫ · Nhóm: Tour đảo`,
  );
  assert.equal(
    dongPhuDichVu({ ma: "X1", donVi: null, nhom: null, supported: true, prices: { infant: 4, senior: 3, child: 2, adult: 1 } }, vnd),
    `X1 · Người${NB}lớn${NB}1${NB}₫ · Trẻ${NB}em${NB}2${NB}₫ · Người${NB}cao${NB}tuổi${NB}3${NB}₫ · Em${NB}bé${NB}4${NB}₫`,
    "đơn vị ẩn (Toàn quyền ẩn cột), nhóm ẩn (đang xem một nhóm); Người cao tuổi, Em bé vẫn hiện khi có giá",
  );
});

test("DV-6: mẩu giá không có dấu cách thường bên trong — số và «₫» không tách dòng", () => {
  const dong = dongPhuDichVu({ ma: "TD101", donVi: "theo người", nhom: null, supported: true, prices: { adult: 1350000, child: 950000, senior: 1200000, infant: 0 } }, vnd);
  for (const mau of dong.split(" · ").slice(2)) assert.doesNotMatch(mau, / /, `mẩu «${mau}» còn dấu cách thường`);
  for (const mau of giaSheetKhiGhiDe({ prices: { ...TRONG, adult: 1 }, sheetPrices: { ...TRONG, adult: 2 }, overridden: ["adult"] }, vnd)) assert.doesNotMatch(mau, / /);
});

test("DV-6: không có giá nào, hoặc đơn vị chưa hỗ trợ, thì phần giá là «—» (như dòng giá cũ)", () => {
  assert.equal(dongPhuDichVu({ ma: "X2", donVi: "theo người", nhom: null, supported: true, prices: TRONG }, vnd), "X2 · theo người · —");
  assert.equal(dongPhuDichVu({ ma: "X3", donVi: "đơn vị per7", nhom: "Lặn biển", supported: false, prices: { ...TRONG, adult: 5 } }, vnd), "X3 · đơn vị per7 · — · Nhóm: Lặn biển");
});

test("DV-8: giá Sheet khi đang ghi đè — chỉ loại khách đang ghi đè mà giá Sheet khác giá đang bán; Sheet trống thì «—»", () => {
  assert.deepEqual(
    giaSheetKhiGhiDe({ prices: { adult: 500, child: 300, senior: null, infant: 90 }, sheetPrices: { adult: 450, child: 300, senior: 200, infant: null }, overridden: ["adult", "child", "senior", "infant"] }, vnd),
    [`Người${NB}lớn${NB}450${NB}₫`, `Người${NB}cao${NB}tuổi${NB}200${NB}₫`, `Em${NB}bé${NB}—`],
  );
  assert.deepEqual(giaSheetKhiGhiDe({ prices: { ...TRONG, adult: 500 }, sheetPrices: { ...TRONG, adult: 450 }, overridden: [] }, vnd), [], "không ghi đè thì không có giá Sheet riêng");
});

test("DV-3: chữ tóm tắt dòng nhóm — kiểm vé, có vé chỉ hiện khi bật; nguồn vé hiện khi đọc được; không có quyền xem ô vé thì bỏ phần vé", () => {
  assert.equal(tomTatNhom({ soDichVu: 12, duaDon: true, canKiem: false, ve: { coVe: false, nguon: "Vé hãng ngoài" } }), "12 dịch vụ · Có đưa đón · Vé hãng ngoài");
  assert.equal(tomTatNhom({ soDichVu: 6, duaDon: true, canKiem: true, ve: { coVe: false, nguon: "Vé Tour Đảo" } }), "6 dịch vụ · Có đưa đón · Cần kiểm vé · Vé Tour Đảo");
  assert.equal(tomTatNhom({ soDichVu: 5, duaDon: true, canKiem: false, ve: { coVe: true, nguon: "Vé Tour Đảo" } }), "5 dịch vụ · Có đưa đón · Có vé · Vé Tour Đảo");
  assert.equal(tomTatNhom({ soDichVu: 0, duaDon: false, canKiem: true, ve: null }), "0 dịch vụ · Không đưa đón · Cần kiểm vé");
});
