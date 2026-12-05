import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { CHU_DE, TOKEN_THEM } from "./chu-de.ts";
import { KEO_THEO, MAC_DINH, NUM, PHONG, bienCss, docTokensDaLuu, dungCss, etagCss, giaTriHieuLuc, giaTriKhiBoGhiDe, kiemGiaoDien, numCheChuDe, tuongPhan } from "./giao-dien.ts";

test("tuongPhan: trắng/đen 21:1, cùng màu 1:1, đối xứng", () => {
  assert.equal(tuongPhan("#ffffff", "#000000").toFixed(2), "21.00");
  assert.equal(tuongPhan("#0c4a6e", "#0c4a6e"), 1);
  assert.equal(tuongPhan("#0c4a6e", "#dcebf6"), tuongPhan("#dcebf6", "#0c4a6e"));
});

test("mặc định hợp lệ; tập rỗng hợp lệ", () => {
  assert.deepEqual(kiemGiaoDien({}), []);
  assert.deepEqual(kiemGiaoDien({ ...MAC_DINH }), []);
});

test("mỗi núm có khoá duy nhất, nhãn tiếng Việt, token bắt đầu --, có giá trị mặc định", () => {
  const khoa = NUM.map((n) => n.khoa);
  assert.equal(new Set(khoa).size, khoa.length);
  for (const n of NUM) {
    assert.match(n.token, /^--[a-z0-9-]+$/);
    assert.ok(MAC_DINH[n.khoa] !== undefined, `thiếu mặc định ${n.khoa}`);
    assert.match(n.nhan, /[àáảãạăâđèéêìíòóôơùúưỳýÀ-ỹ]/i, `nhãn ${n.khoa} phải tiếng Việt có dấu`);
  }
});

test("từ chối: không phải object, khoá lạ, sai dạng màu, ngoài khoảng, phông lạ", () => {
  assert.equal(kiemGiaoDien(null).length, 1);
  assert.equal(kiemGiaoDien([]).length, 1);
  assert.equal(kiemGiaoDien({ "khong-co": "#ffffff" })[0]!.khoa, "khong-co");
  assert.ok(kiemGiaoDien({ "nen-trang": "red" }).some((l) => l.khoa === "nen-trang"));
  assert.ok(kiemGiaoDien({ "nen-trang": "#fff" }).some((l) => l.khoa === "nen-trang"), "chỉ nhận #rrggbb");
  assert.ok(kiemGiaoDien({ "co-noi-dung": "40" }).some((l) => l.khoa === "co-noi-dung"));
  assert.ok(kiemGiaoDien({ "co-noi-dung": "15.5" }).some((l) => l.khoa === "co-noi-dung"), "cỡ là số nguyên px");
  assert.ok(kiemGiaoDien({ "phong-noi-dung": "comic-sans" }).some((l) => l.khoa === "phong-noi-dung"));
});

test("chặn chèn CSS qua giá trị (Review Focus 1)", () => {
  for (const xau of ["#ffffff;}body{display:none}", "16;--x:1", "#ffffff\n", "500}", "be-vietnam-pro;}", "<style>"]) {
    for (const n of NUM) {
      const loi = kiemGiaoDien({ [n.khoa]: xau });
      assert.ok(loi.some((l) => l.khoa === n.khoa), `${n.khoa} nhận "${xau}"`);
    }
  }
  assert.equal(dungCss({ "nen-trang": "#ffffff;}body{display:none}" }), ":root{}");
});

test("chặn tương phản dưới 4,5:1, câu lỗi nêu tên ô bằng tiếng Việt kèm tỉ lệ", () => {
  const loi = kiemGiaoDien({ "nen-thanh-tren": "#ffffff", "chu-thanh-tren": "#dddddd" });
  const l = loi.find((x) => x.khoa === "chu-thanh-tren");
  assert.ok(l, JSON.stringify(loi));
  assert.match(l!.message, /khó đọc/);
  assert.match(l!.message, /\d,\d+:1/);
  assert.match(l!.message, /4,5:1/);
});

test("tương phản đi theo núm cha: đổi nền thẻ / màu chính / màu chính nhạt kéo thanh và nút theo", () => {
  const a = kiemGiaoDien({ "nen-the": "#0c4a6e" });
  assert.ok(a.some((l) => l.khoa === "nen-thanh-tren" && /khó đọc/.test(l.message)), JSON.stringify(a));
  // Đợt 4 G5 (lời chủ 2/10): thanh bên theo NỀN TRANG (không còn theo nền thẻ) — đổi nền trang tối kéo thanh bên theo, đổi nền thẻ thì không.
  assert.ok(!a.some((l) => l.khoa === "nen-thanh-ben"), JSON.stringify(a));
  const c = kiemGiaoDien({ "nen-trang": "#0c4a6e" });
  assert.ok(c.some((l) => l.khoa === "nen-thanh-ben"), JSON.stringify(c));
  const b = kiemGiaoDien({ "mau-chinh": "#dcebf6" });
  // Thị giác 1.70: nút lưu / xác nhận đặc màu có nền theo Màu chính (chữ trắng cố định) — màu chính nhạt làm chữ trắng của nút khó đọc, lỗi gắn vào ô nền nút.
  assert.ok(b.some((l) => l.khoa === "nen-nut-chinh" && /nút lưu, xác nhận/i.test(l.message)), JSON.stringify(b));
  // núm con tự đặt thì thắng núm cha: nền thanh trên tối + chữ thanh trên sáng hợp lệ dù nền thẻ đổi
  assert.deepEqual(kiemGiaoDien({ "nen-the": "#0c4a6e", "nen-thanh-tren": "#ffffff" }).filter((l) => l.khoa === "nen-thanh-tren" || l.khoa === "chu-thanh-tren"), []);
});

test("câu lỗi màu không lộ định dạng kỹ thuật", () => {
  assert.equal(kiemGiaoDien({ "nen-trang": "red" })[0]!.message, "Nền trang: chọn một màu trong bảng màu.");
});

test("độ đậm: mọi giá trị chọn được ở mọi núm độ đậm đều có tệp phông ở MỌI phông (Review Focus 5); số lẻ bị chặn", () => {
  for (const n of NUM.filter((x) => x.loai === "dam")) {
    for (let d = n.min!; d <= n.max!; d += 100) {
      for (const p of Object.values(PHONG)) assert.ok(p.dam.includes(d), `${p.ten} thiếu độ đậm ${d} mà núm ${n.khoa} cho chọn — thu hẹp khoảng hoặc bỏ phông`);
      assert.deepEqual(kiemGiaoDien({ [n.khoa]: String(d) }), [], `${n.khoa}=${d}`);
    }
  }
  assert.ok(kiemGiaoDien({ "dam-noi-dung": "450" }).some((l) => l.khoa === "dam-noi-dung"));
});

test("bienCss / dungCss: chỉ khoá hợp lệ, đúng token, cỡ thêm px, phông thành chồng phông", () => {
  const css = dungCss({ "nen-thanh-tren": "#123456", "co-noi-dung": "17", "phong-noi-dung": "nunito", "khong-co": "#000000" });
  assert.match(css, /^:root\{.*\}$/s);
  assert.match(css, /--c-bar-bg:#123456;/);
  assert.match(css, /--fs-step-5:17px;/);
  assert.match(css, /--font:"Nunito",/);
  assert.doesNotMatch(css, /khong-co|#000000/);
  assert.deepEqual(bienCss({}), []);
});

// Chữ nhẹ hơn (đặc tả 2026-11-21-chu-nhe-hon): hai núm độ đậm độc lập. Từ đợt 0 (28/10) núm «Độ đậm tiêu đề» kéo cả --fw-bold, --fw-heavy,
// nên đổi tiêu đề là đổi luôn nút, tên, số lớn. Nay ba mức của chữ nhấn về lại núm «Độ đậm chữ nhấn (nút, tên, số tiền)» như đặc tả gốc của màn (2/10).
test("núm «Độ đậm tiêu đề» chỉ đổi tiêu đề: không kéo mức của nút, tên, số lớn", () => {
  assert.deepEqual(bienCss({ "dam-tieu-de": "400" }), [["--fw-heading", "400"]]);
  assert.equal(dungCss({ "dam-tieu-de": "700" }), ":root{--fw-heading:700;}");
});

test("núm «Độ đậm chữ nhấn (nút, tên, số tiền)» đổi cả ba mức của chữ nhấn, không đổi tiêu đề", () => {
  assert.deepEqual(bienCss({ "dam-nhan": "600" }), [["--fw-semibold", "600"], ["--fw-bold", "600"], ["--fw-heavy", "600"]]);
});

// Bộ chủ dự án đang lưu trên bản chạy thật lúc tách núm (đọc /giao-dien.css công khai, 21/11/2026): hai núm độ đậm đều 400.
// Triển khai bản tách núm không được làm nút, tên, số lớn của bộ này đậm trở lại.
test("bộ đang lưu lúc tách núm (hai núm độ đậm đều 400): bốn mức đậm vẫn ra 400, mỗi mức đúng một lần", () => {
  const dangLuu = { "chu-chinh": "#000000", "co-tieu-de-trang": "20", "phong-tieu-de": "lexend", "phong-noi-dung": "nunito", "co-tieu-de-muc": "16", "dam-tieu-de": "400", "dam-nhan": "400" };
  assert.deepEqual(kiemGiaoDien(dangLuu), []);
  const dam = bienCss(dangLuu).filter(([t]) => t.startsWith("--fw-"));
  assert.deepEqual(dam.sort(), [["--fw-bold", "400"], ["--fw-heading", "400"], ["--fw-heavy", "400"], ["--fw-semibold", "400"]]);
});

test("mỗi token CSS chỉ do MỘT núm đặt (kể cả token kéo theo): thứ tự lưu không quyết định giá trị", () => {
  const chu = new Map<string, string[]>();
  for (const n of NUM) for (const t of [n.token, ...(KEO_THEO[n.khoa] ?? [])]) chu.set(t, [...(chu.get(t) ?? []), n.khoa]);
  for (const [t, ds] of chu) assert.equal(ds.length, 1, `${t} bị nhiều núm cùng đặt: ${ds.join(", ")}`);
  for (const khoa of Object.keys(KEO_THEO)) assert.ok(NUM.some((n) => n.khoa === khoa), `KEO_THEO có khoá không phải núm: ${khoa}`);
});

test("docTokensDaLuu: JSON hỏng → {}, khoá lạ/sai dạng bị bỏ, khoá đúng giữ (Review Focus 2)", () => {
  assert.deepEqual(docTokensDaLuu("không phải json"), {});
  assert.deepEqual(docTokensDaLuu("[]"), {});
  assert.deepEqual(docTokensDaLuu("null"), {});
  assert.deepEqual(docTokensDaLuu("5"), {});
  assert.deepEqual(docTokensDaLuu(JSON.stringify({ "co-noi-dung": 16, "nen-trang": "#f0f0f0" })), { "nen-trang": "#f0f0f0" }, "giá trị không phải chuỗi bị bỏ");
  assert.deepEqual(docTokensDaLuu(JSON.stringify({ "da-bo": "#ffffff", "nen-trang": "#f0f0f0", "nen-the": "x" })), { "nen-trang": "#f0f0f0" });
});

// Vòng sửa cuối: bảng tối qua được phép kiểm cũ nhưng chữ trong ô nhập (nền trắng cố định) và chữ trắng trên huy hiệu màu chính đọc không được.
test("bảng tối: chữ chính sáng (ô nhập nền trắng) và màu chính nhạt (huy hiệu chữ trắng) bị chặn, lỗi gắn vào ô núm", () => {
  const toi = { "nen-trang": "#0f172a", "nen-the": "#1e293b", "chu-chinh": "#f1f5f9", "chu-phu": "#cbd5e1", "mau-chinh": "#7dd3fc", "mau-chinh-nhat": "#0c4a6e" };
  const loi = kiemGiaoDien(toi);
  assert.ok(loi.some((l) => l.khoa === "chu-chinh" && /ô nhập/.test(l.message)), JSON.stringify(loi));
  assert.ok(loi.some((l) => l.khoa === "mau-chinh" && /huy hiệu/.test(l.message)), JSON.stringify(loi));
});

test("không lỗi nào mang khoá bắt đầu bằng #; mặc định vẫn qua hai cặp cố định mới", () => {
  assert.deepEqual(kiemGiaoDien({}), []);
  for (const t of [{ "mau-chinh": "#7dd3fc" }, { "chu-chinh": "#f1f5f9" }, { "nen-nut-chot": "#fde68a" }, { "chu-chinh": "#ffffff", "nen-trang": "#000000", "nen-the": "#000000" }]) {
    for (const l of kiemGiaoDien(t)) assert.ok(l.khoa === null || !l.khoa.startsWith("#"), JSON.stringify(l));
  }
});

test("giaTriHieuLuc: tự đặt > theo núm cha > mặc định", () => {
  assert.equal(giaTriHieuLuc({}, "chu-thanh-tren"), MAC_DINH["chu-thanh-tren"]);
  assert.equal(giaTriHieuLuc({ "mau-chinh": "#112233" }, "chu-thanh-tren"), "#112233");
  assert.equal(giaTriHieuLuc({ "mau-chinh": "#112233", "chu-thanh-tren": "#445566" }, "chu-thanh-tren"), "#445566");
  assert.equal(giaTriHieuLuc({ "mau-chinh": "#112233" }, "mau-chinh"), "#112233");
  assert.equal(giaTriHieuLuc({}, "co-noi-dung"), "16");
});

test("giaTriKhiBoGhiDe: giá trị của núm khi KHÔNG có ghi đè riêng (cha đổi thì con đổi theo)", () => {
  assert.equal(giaTriKhiBoGhiDe({ "mau-chinh": "#112233", "chu-thanh-tren": "#445566" }, "chu-thanh-tren"), "#112233");
  assert.equal(giaTriKhiBoGhiDe({ "chu-thanh-tren": "#445566" }, "chu-thanh-tren"), MAC_DINH["mau-chinh"]);
  assert.equal(giaTriKhiBoGhiDe({ "co-noi-dung": "14" }, "co-noi-dung"), "16");
});

// ---- Kho chủ đề (ADR-0241): khoá `chu-de` đặt phẳng cạnh khoá núm; thứ tự hiệu lực núm đã đặt > chủ đề > núm cha > app.css ----

/** Bộ núm đang chạy trên bản thật (đọc /giao-dien.css công khai 05/12/2026, ADR-0241 mục 1). */
const DANG_CHAY = { "phong-noi-dung": "noto-sans", "dam-noi-dung": "500", "dam-nhan": "600" };

test("giaTriHieuLuc có chủ đề: núm tự đặt > giá trị chủ đề > núm cha > mặc định (ADR-0241 Đ(d))", () => {
  assert.equal(giaTriHieuLuc({ "chu-de": "tinh" }, "nen-trang"), "#fafafa");
  assert.equal(giaTriHieuLuc({ "chu-de": "tinh" }, "chu-thanh-ben"), "#5f5f68", "chủ đề không khai chữ thanh bên: theo núm cha «chu-phu» của chủ đề");
  assert.equal(giaTriHieuLuc({ "chu-de": "tinh", "nen-trang": "#ffffff" }, "nen-trang"), "#ffffff");
  assert.equal(giaTriHieuLuc({ "chu-de": "tinh", "nen-trang": "#ffffff" }, "nen-thanh-ben"), "#ffffff", "chủ đề khai thẳng nền thanh bên");
  // Chủ đề khai thẳng núm con thì núm con thôi theo cha: đổi nền trang không kéo nền thanh bên của Biển (#f7fafc) theo.
  assert.equal(giaTriHieuLuc({ "chu-de": "bien", "nen-trang": "#000000" }, "nen-thanh-ben"), "#f7fafc");
  assert.equal(giaTriHieuLuc({ "chu-de": "xyz" }, "nen-trang"), MAC_DINH["nen-trang"], "mã lạ = chưa chọn chủ đề");
  assert.equal(giaTriHieuLuc({ "chu-de": "tinh" }, "co-noi-dung"), "16", "chủ đề không chạm cỡ chữ");
});

test("giaTriKhiBoGhiDe có chủ đề: về giá trị của chủ đề nếu chủ đề khai núm đó, nếu không thì như cũ", () => {
  assert.equal(giaTriKhiBoGhiDe({ "chu-de": "tinh", "nen-trang": "#ffffff" }, "nen-trang"), "#fafafa");
  assert.equal(giaTriKhiBoGhiDe({ "chu-de": "tinh", "chu-thanh-ben": "#000000" }, "chu-thanh-ben"), "#5f5f68", "chủ đề không khai: theo núm cha (giá trị chủ đề)");
  assert.equal(giaTriKhiBoGhiDe({ "chu-de": "tinh", "co-noi-dung": "14" }, "co-noi-dung"), "16");
});

test("kiemGiaoDien nhận khoá chu-de: hai chủ đề hợp lệ, cả khi kèm bộ núm đang chạy (ADR-0241 mục 6 bài 1)", () => {
  for (const ma of ["tinh", "bien"]) {
    assert.deepEqual(kiemGiaoDien({ "chu-de": ma }), [], ma);
    assert.deepEqual(kiemGiaoDien({ "chu-de": ma, ...DANG_CHAY }), [], ma);
  }
  // Phần núm của từng chủ đề kiểm như một bộ núm tự đặt: bắt khoá núm gõ sai (bienCss lặng lẽ bỏ khoá lạ), giá trị sai dạng, tương phản.
  for (const c of CHU_DE) {
    assert.deepEqual(kiemGiaoDien({ ...c.num }), [], c.ma);
    assert.deepEqual(kiemGiaoDien({ ...c.num, ...DANG_CHAY }), [], c.ma);
  }
});

test("kiemGiaoDien: mã chủ đề lạ hay sai dạng bị chặn, lỗi gắn khoá chu-de; chuỗi chèn CSS không lọt vào :root", () => {
  const l = kiemGiaoDien({ "chu-de": "xyz" });
  assert.equal(l[0]!.khoa, "chu-de");
  assert.equal(l[0]!.message, "Chủ đề không có trong kho — tải lại trang.");
  for (const xau of ["tinh;}body{display:none}", "", "TINH", "__proto__", 1, null, ["tinh"], { ma: "tinh" }]) {
    assert.ok(kiemGiaoDien({ "chu-de": xau }).some((x) => x.khoa === "chu-de"), JSON.stringify(xau));
  }
  assert.equal(dungCss({ "chu-de": "tinh;}body{display:none}" }), ":root{}");
});

test("kiemGiaoDien xét tương phản trên nền chủ đề: bộ đọc được khi chưa chọn có thể khó đọc khi chọn — lỗi gắn đúng núm đã đặt (Review Focus 2)", () => {
  // (a) Nền trang xám #cccccc: chữ phụ mặc định #475569 trên đó 4,72:1 (đạt); chữ phụ của Tĩnh #5f5f68 3,94:1, của Biển #526077 3,97:1 (trượt).
  //     Chữ phụ không bị ghi đè nên lỗi gắn vào núm đã đặt «nen-trang». (Thanh bên: chủ đề khai thẳng nền thanh bên nên không theo nền trang.)
  const nen = { "nen-trang": "#cccccc" };
  assert.ok(tuongPhan("#475569", "#cccccc") >= 4.5 && tuongPhan("#5f5f68", "#cccccc") < 4.5 && tuongPhan("#526077", "#cccccc") < 4.5);
  assert.deepEqual(kiemGiaoDien(nen), []);
  for (const ma of ["tinh", "bien"]) {
    const loi = kiemGiaoDien({ ...nen, "chu-de": ma });
    assert.ok(loi.length > 0 && loi.every((x) => x.khoa === "nen-trang"), `${ma}: ${JSON.stringify(loi)}`);
    assert.match(loi[0]!.message, /^Chữ phụ trên nền trang khó đọc/);
  }
  // (b) Chữ phụ #707070: trên nền trang mặc định #f4f6f8 4,57:1 và trên nền Tĩnh #fafafa 4,74:1 (đạt); trên nền Biển #eef3f7 4,43:1 (trượt) — lỗi gắn «chu-phu».
  const chu = { "chu-phu": "#707070" };
  assert.ok(tuongPhan("#707070", "#f4f6f8") >= 4.5 && tuongPhan("#707070", "#fafafa") >= 4.5 && tuongPhan("#707070", "#eef3f7") < 4.5);
  assert.deepEqual(kiemGiaoDien(chu), []);
  assert.deepEqual(kiemGiaoDien({ ...chu, "chu-de": "tinh" }), []);
  const loiBien = kiemGiaoDien({ ...chu, "chu-de": "bien" });
  assert.ok(loiBien.length > 0 && loiBien.every((x) => x.khoa === "chu-phu"), JSON.stringify(loiBien));
});

test("bienCss có chủ đề: cặp của chủ đề đi TRƯỚC, cặp của núm đã đặt đi SAU (khai sau thắng); khoá chu-de không tự sinh cặp", () => {
  const ra = bienCss({ "chu-de": "tinh", "nen-trang": "#ffffff" });
  assert.ok(ra.some(([k, v]) => k === "--radius-md" && v === "10px"), JSON.stringify(ra));
  const nenTrang = ra.filter(([k]) => k === "--c-surface-alt").map(([, v]) => v);
  assert.deepEqual(nenTrang, ["#fafafa", "#ffffff"], "giá trị chủ đề trước, núm đã đặt CUỐI CÙNG");
  assert.ok(!ra.some(([k, v]) => k.includes("chu-de") || v === "tinh"), "khoá chu-de không sinh cặp CSS");
  assert.deepEqual(bienCss({ "nen-trang": "#ffffff", "chu-de": "tinh" }), ra, "thứ tự khoá trong JSON không quyết định");
  assert.deepEqual(bienCss({ "chu-de": "xyz" }), [], "mã lạ: không cặp nào");
  // Chỉ chủ đề: đủ mọi token thêm, núm của chủ đề ra token của núm, không có --c-status-bar.
  const bien = new Map(bienCss({ "chu-de": "bien" }));
  for (const t of TOKEN_THEM) assert.ok(bien.has(t), `thiếu ${t}`);
  assert.equal(bien.get("--c-accent"), "#c0392b");
  assert.equal(bien.get("--radius-sm"), "12px");
  assert.ok(!bien.has("--c-status-bar"));
  const css = dungCss({ "chu-de": "tinh" });
  assert.match(css, /--c-surface-alt:#fafafa;/);
  assert.match(css, /--radius-md:10px;/);
});

test("docTokensDaLuu: giữ chu-de khi mã có trong kho, bỏ khi lạ hay sai dạng; núm giữ như cũ (Review Focus 1: dữ liệu cũ, lui bản)", () => {
  assert.deepEqual(docTokensDaLuu('{"chu-de":"bien","nen-trang":"#ffffff"}'), { "chu-de": "bien", "nen-trang": "#ffffff" });
  assert.deepEqual(docTokensDaLuu('{"chu-de":"xyz","nen-trang":"#ffffff"}'), { "nen-trang": "#ffffff" });
  assert.deepEqual(docTokensDaLuu('{"chu-de":5,"nen-trang":"#ffffff"}'), { "nen-trang": "#ffffff" });
  assert.deepEqual(docTokensDaLuu('{"nen-trang":"#ffffff"}'), { "nen-trang": "#ffffff" }, "thiếu khoá chu-de = chưa chọn");
});

test("numCheChuDe: chỉ khi đã chọn chủ đề — các núm MÀU đang ghi đè, theo thứ tự NUM", () => {
  assert.deepEqual(numCheChuDe({ "nen-trang": "#ffffff" }), []);
  assert.deepEqual(numCheChuDe({ "chu-de": "tinh", "nen-trang": "#ffffff", "phong-noi-dung": "nunito" }), ["nen-trang"]);
  assert.deepEqual(numCheChuDe({ "chu-de": "xyz", "nen-trang": "#ffffff" }), [], "mã lạ = chưa chọn");
  assert.deepEqual(numCheChuDe({ "chu-de": "bien", "nen-nut-chot": "#0c4a6e", "nen-trang": "#ffffff" }), ["nen-trang", "nen-nut-chot"]);
});

test("etagCss: ETag mạnh = 16 ký tự hex đầu của SHA-256 nội dung CSS; khác nội dung thì khác ETag (ADR-0241 Đ(e), Review Focus 4)", async () => {
  const a = await etagCss(":root{}");
  assert.match(a, /^"[0-9a-f]{16}"$/);
  assert.equal(a, `"${createHash("sha256").update(":root{}").digest("hex").slice(0, 16)}"`);
  assert.equal(await etagCss(":root{}"), a, "cùng chuỗi cùng ETag");
  assert.notEqual(await etagCss(":root{--c-surface-alt:#fafafa;}"), a);
  // Bẫy z9: cùng bộ đã lưu (cùng version) mà mã dựng ra CSS khác (vd đổi giá trị chủ đề khi phát hành) — ETag theo nội dung nên khác.
  assert.notEqual(await etagCss(dungCss({ "chu-de": "tinh" })), await etagCss(dungCss({ "chu-de": "bien" })));
});

test("tương phản phần token thêm của mọi chủ đề ≥ 4,5:1 (ADR-0241 mục 6 bài 5)", () => {
  for (const c of CHU_DE) {
    const t = { "chu-de": c.ma };
    const cap: [string, string, string][] = [
      [c.them["--c-tile"]!, c.them["--c-tile-bg"]!, "chữ ô biểu tượng Trang chủ trên nền ô"],
      ["#ffffff", giaTriHieuLuc(t, "nen-nut-chot"), "chữ trắng trên nút chốt"],
      ["#ffffff", c.them["--c-accent-strong"]!, "chữ trắng trên nút chốt đậm"],
      [giaTriHieuLuc(t, "mau-chinh"), c.them["--c-primary-soft-hover"]!, "màu chính trên nền rê chuột nút nhạt"],
      // Cùng các cặp của app.css ở src/token-giao-dien.test.ts mà một vế là token của chủ đề:
      ["#ffffff", c.them["--c-btn-primary-hover-bg"]!, "chữ trắng trên nút lưu khi rê chuột"],
      [giaTriHieuLuc(t, "chu-chinh"), c.them["--c-sidebar-hover"]!, "chữ trên nền rê chuột mục thanh bên"],
      [giaTriHieuLuc(t, "chu-phu"), c.them["--c-tile-all-bg"]!, "chữ ô «Tất cả chức năng»"],
      [giaTriHieuLuc(t, "nen-nut-chot"), c.them["--c-accent-soft"]!, "màu chốt trên nền chốt nhạt (ô «Tạo đơn» Trang chủ)"],
    ];
    for (const [chu, nen, ten] of cap) assert.ok(tuongPhan(chu, nen) >= 4.5, `${c.ma}: ${ten} ${tuongPhan(chu, nen).toFixed(2)}:1`);
  }
});

// Cùng ngưỡng với bài mặc định «thanh bên: nền rê chuột mục khác hẳn nền thanh bên (≥ 1,08:1)» ở src/token-giao-dien.test.ts (L1 vòng vá 1 Đợt 4), bài đó chỉ đọc
// app.css: chủ đề đặt nền thanh bên riêng (Biển #f7fafc) mà nền rê chuột gần trùng thì rê chuột mục thanh bên không thấy. Nền thanh bên lấy giá trị HIỆU LỰC của núm.
test("thanh bên: nền rê chuột mục khác hẳn nền thanh bên (≥ 1,08:1) ở MỌI chủ đề, cùng cách tính bài mặc định", () => {
  for (const c of CHU_DE) {
    const r = tuongPhan(c.them["--c-sidebar-hover"]!, giaTriHieuLuc({ "chu-de": c.ma }, "nen-thanh-ben"));
    assert.ok(r >= 1.08, `${c.ma}: nền rê chuột gần trùng nền thanh bên: ${r.toFixed(3)}:1`);
  }
});
