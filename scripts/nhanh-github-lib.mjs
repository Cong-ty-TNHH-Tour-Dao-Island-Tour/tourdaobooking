// Dọn nhánh trên GitHub (chủ dự án 5/12/2026: «dọn nhánh trên Github của dự án và trình bày một cách có trật tự, đúng chuẩn thực hành tốt Enterprise»).
// Quy ước sau khi dọn: GitHub chỉ giữ `main` (bản chính) và nhánh chờ kiểm `cho-kiem/<mã>` của bản chính hiện tại (cộng nhánh của lệnh nhập đang chạy). Nhánh
// làm việc của từng phiên (`claude/…`) sống trên máy; nhánh đã nằm trong bản chính thì không cần giữ trên GitHub.
//  - donNhanhChoKiem: `day-len` gọi SAU khi GitHub nhận `main` (scripts/release-lib.mjs). Mỗi lần nhập để lại một nhánh chờ kiểm (ADR-0179 Đ2.1); tới 5/12/2026
//    GitHub đã có 186 nhánh như vậy. Hàm xoá nhánh chờ kiểm đã nằm trong bản vừa đẩy, giữ nhánh của chính bản đó.
//  - donNhanhGitHub: dọn MỘT LẦN mọi nhánh (scripts/don-nhanh-github.mjs, chủ gõ trong Terminal): sao lưu danh sách tên → mã và gói các lần lưu chưa nhập,
//    in kế hoạch, hỏi c/k rồi mới xoá. Dùng lại được cho bước «xoá các nhánh cũ trên GitHub» của ADR-0216.
// Lệnh xoá luôn là `git push origin :refs/heads/<tên>`, dựng từ tên hợp lệ, không bao giờ cho `main`, không --force. Xoá nhánh là một lần đẩy lên GitHub nên
// AI không tự chạy (CLAUDE.md §8): chỉ `day-len` và lệnh dọn do chủ gõ mới gọi tới đây. Bài: src/nhanh-github.test.ts (bộ chạy lệnh giả).

/** Số nhánh xoá trong một lệnh đẩy: lần đầu có ~186 nhánh, một lệnh quá dài dễ hỏng giữa chừng. */
export const SO_NHANH_MOT_LAN = 50;
const SHA_RE = /^[0-9a-f]{40}$/;
/** Nhánh chờ kiểm do day-len đặt tên (`cho-kiem/<40 ký tự hex>`). Tên khác dưới `cho-kiem/` không phải của day-len — không tự đụng. */
export const laNhanhChoKiem = (ten) => /^cho-kiem\/[0-9a-f]{40}$/.test(ten);
const tenXoaDuoc = (ten) =>
  typeof ten === "string" && /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(ten) && !ten.includes("..") && ten !== "main" && ten !== "HEAD" && !ten.startsWith("refs/");
const dongDau = (s) => String(s ?? "").trim().split("\n")[0] ?? "";
/** Tên ngắn để in: nhánh chờ kiểm in 8 ký tự đầu của mã. */
const hienTen = (ten) => (laNhanhChoKiem(ten) ? `${ten.slice(0, "cho-kiem/".length + 8)}…` : ten);

/** Đầu ra `git ls-remote --heads origin` → [{ ten, dinh }]. Dòng lạ (thẻ, dòng hỏng) bỏ qua. */
export function docLsRemote(text) {
  const ds = [];
  for (const dong of String(text ?? "").split("\n")) {
    const m = /^([0-9a-f]{40})\trefs\/heads\/(\S+)$/.exec(dong.trim());
    if (m) ds.push({ ten: m[2], dinh: m[1] });
  }
  return ds;
}

/** Đầu ra `git for-each-ref --format=%(objectname) %(refname) refs/remotes/origin/` → [{ ten, dinh }]. Bỏ `origin/HEAD` (chỉ là con trỏ tới main). */
export function docNhanhTheoDoi(text) {
  const ds = [];
  for (const dong of String(text ?? "").split("\n")) {
    const m = /^([0-9a-f]{40}) refs\/remotes\/origin\/(\S+)$/.exec(dong.trim());
    if (m && m[2] !== "HEAD") ds.push({ ten: m[2], dinh: m[1] });
  }
  return ds;
}

/** Đối số `git` để xoá các nhánh trên GitHub. Ném lỗi nếu có tên không được xoá (main, HEAD, tên lạ) — không bao giờ dựng lệnh xoá bản chính. */
export function lenhXoaNhanh(dsTen) {
  if (!dsTen.length) throw new Error("không có nhánh nào để xoá");
  for (const t of dsTen) if (!tenXoaDuoc(t)) throw new Error(`tên nhánh không được xoá: ${JSON.stringify(t)}`);
  return ["push", "origin", ...dsTen.map((t) => `:refs/heads/${t}`)];
}

export function chiaDot(ds, n = SO_NHANH_MOT_LAN) {
  const kq = [];
  for (let i = 0; i < ds.length; i += n) kq.push(ds.slice(i, i + n));
  return kq;
}

/**
 * Xoá theo từng đợt. Đợt lỗi thì ĐỌC LẠI GitHub (không thử lại): nhánh đã bị xoá trước (lệnh nhập khác vừa dọn, hay xoá tay) làm git báo «remote ref does
 * not exist» cho cả lệnh dù các nhánh khác trong đợt vẫn xoá được — nhánh nào không còn trên GitHub thì tính là đã xoá; còn nhánh nào thì mới là lỗi thật và
 * dừng. Đọc lại cũng lỗi thì không đoán: báo lỗi, không tính đợt đó (kiểm độc lập 5/12/2026). Trả { daXoa, loi }.
 */
async function xoaTheoDot(run, dsTen) {
  let daXoa = 0;
  for (const dot of chiaDot(dsTen)) {
    const r = await run("git", lenhXoaNhanh(dot));
    if (r.code === 0) {
      daXoa += dot.length;
      continue;
    }
    const loiGit = dongDau(r.stderr) || `mã thoát ${r.code}`;
    const ls = await run("git", ["ls-remote", "--heads", "origin"]);
    if (ls.code !== 0) return { daXoa, loi: loiGit };
    const conTren = new Set(docLsRemote(ls.stdout).map((n) => n.ten));
    const conLai = dot.filter((t) => conTren.has(t));
    daXoa += dot.length - conLai.length;
    if (conLai.length) return { daXoa, loi: `${loiGit} (còn ${conLai.length} nhánh chưa xoá được)` };
  }
  return { daXoa, loi: null };
}

/**
 * day-len, SAU khi GitHub nhận `main` = `sha`: xoá mọi nhánh chờ kiểm có đỉnh nằm trong lịch sử `sha`, TRỪ nhánh có đỉnh là chính `sha` (giữ để `trien-khai`
 * còn chạy lại được lượt kiểm của đỉnh `main`). Nhánh của lệnh nhập khác còn chờ (đỉnh chưa vào `main`), nhánh có mã không có trên máy, nhánh tên lạ: để nguyên.
 * Lỗi ở bất kỳ bước nào chỉ in MỘT dòng cảnh báo, không ném: `main` đã lên rồi, kết quả của lệnh nhập không đổi; lần nhập sau dọn tiếp.
 */
export async function donNhanhChoKiem({ run, log, sha }) {
  const canhBao = (ly) => log(`Chưa dọn được nhánh chờ kiểm cũ trên GitHub (${ly}). Bản vừa đẩy không bị ảnh hưởng; lần nhập sau sẽ dọn tiếp.`);
  try {
    const ls = await run("git", ["ls-remote", "--heads", "origin", "refs/heads/cho-kiem/*"]);
    if (ls.code !== 0) return canhBao("không đọc được danh sách nhánh trên GitHub");
    const xoa = [];
    for (const { ten, dinh } of docLsRemote(ls.stdout)) {
      if (!laNhanhChoKiem(ten) || dinh === sha || ten === `cho-kiem/${sha}`) continue;
      // Thoát 0 = đã nằm trong bản vừa đẩy; 1 = chưa (lệnh nhập khác còn chờ); khác = không có mã trên máy ⇒ để nguyên.
      if ((await run("git", ["merge-base", "--is-ancestor", dinh, sha])).code === 0) xoa.push(ten);
    }
    if (!xoa.length) return;
    const { daXoa, loi } = await xoaTheoDot(run, xoa);
    if (daXoa) log(`Đã xoá ${daXoa} nhánh chờ kiểm cũ trên GitHub (bản của chúng đã nằm trong \`main\`); giữ nhánh của bản vừa đẩy.`);
    if (loi) canhBao(`lệnh xoá trên GitHub lỗi: ${loi}`);
  } catch (e) {
    canhBao(dongDau(e instanceof Error ? e.message : String(e)));
  }
}

/** Nhãn thời gian giờ Việt Nam (không đổi giờ theo mùa) cho tên tệp sao lưu: 2026-12-05-1030. */
function nhanGioVN(d) {
  const s = new Date(d.getTime() + 7 * 3600e3).toISOString();
  return `${s.slice(0, 10)}-${s.slice(11, 13)}${s.slice(14, 16)}`;
}

/**
 * Dọn một lần mọi nhánh trên GitHub (chủ gõ: scripts/don-nhanh-github.mjs). Giữ `main`, nhánh chờ kiểm của bản chính hiện tại, và nhánh đã gộp vào `main`
 * trên máy mà chưa lên GitHub (lần nhập còn dở). Xoá nhánh đã nằm trong bản chính; xoá cả nhánh CHƯA nhập nhưng chỉ sau khi đã gói các lần lưu đó vào tệp sao
 * lưu và kiểm lại được tệp. Nhánh không so được thì giữ, nêu lý do.
 * Thứ tự: không TTY ⇒ dừng; đang có day-len / trien-khai ⇒ dừng (nhánh chờ kiểm của nó có thể bị xoá nhầm); lấy trạng thái mới (fetch --prune) → phân loại →
 * ghi danh sách tên → mã vào thư mục .git → gói sao lưu → in kế hoạch → hỏi c/k (chỉ đúng `c` thường) → xoá theo đợt → đọc lại danh sách trên GitHub.
 * @param ghiTep (duongDan, noiDung) — ghi tệp (bài kiểm truyền bản giả). Trả mã thoát: 0 xong / không còn gì để xoá, 1 dừng.
 */
export async function donNhanhGitHub({ run, ask, isTTY, log, now = () => new Date(), ghiTep }) {
  const dung = (...dong) => {
    log(`DỪNG: ${dong[0]}`);
    for (const d of dong.slice(1)) log(d);
    return 1;
  };
  if (!isTTY) return dung("lệnh này phải gõ trong cửa sổ Terminal (nó hỏi c/k trước khi xoá).");

  const pg = await run("pgrep", ["-f", "scripts/(day-len|trien-khai)\\.mjs"]);
  if (pg.code === 0) return dung("đang có lệnh nhập (`day-len`) hoặc triển khai (`trien-khai`) chạy — nhánh chờ kiểm của nó có thể bị xoá nhầm.", "Chờ lệnh đó chạy xong rồi chạy lại lệnh này.");
  if (pg.code !== 1) return dung("không kiểm được có lệnh nhập hay triển khai nào đang chạy không (`pgrep` lỗi).");

  const f = await run("git", ["fetch", "--prune", "origin"]);
  if (f.code !== 0) return dung("không lấy được trạng thái mới nhất từ GitHub (`git fetch --prune origin` lỗi).", dongDau(f.stderr));
  const m = await run("git", ["rev-parse", "refs/remotes/origin/main"]);
  const dinhMain = String(m.stdout ?? "").trim();
  if (m.code !== 0 || !SHA_RE.test(dinhMain)) return dung("không đọc được mã bản chính trên GitHub (`origin/main`).");
  const fe = await run("git", ["for-each-ref", "--format=%(objectname) %(refname)", "refs/remotes/origin/"]);
  if (fe.code !== 0) return dung("không đọc được danh sách nhánh (`git for-each-ref` lỗi).");
  const ds = docNhanhTheoDoi(fe.stdout);

  const giu = [];
  const daNhap = [];
  const chuaNhap = [];
  for (const n of ds) {
    if (n.ten === "main") giu.push({ ...n, ly: "bản chính" });
    else if (n.ten === `cho-kiem/${dinhMain}`) giu.push({ ...n, ly: "nhánh chờ kiểm của bản chính hiện tại (lệnh triển khai còn cần)" });
    else if (!tenXoaDuoc(n.ten)) giu.push({ ...n, ly: "tên lạ — không tự xoá" });
    else {
      const tt = await run("git", ["merge-base", "--is-ancestor", n.dinh, dinhMain]);
      if (tt.code === 0) daNhap.push(n);
      else if (tt.code !== 1) giu.push({ ...n, ly: "không so được với bản chính (`git merge-base` lỗi) — giữ lại" });
      else {
        // Chưa vào bản chính trên GitHub. Đã gộp vào `main` TRÊN MÁY thì đây là lần nhập dừng giữa chừng chưa đẩy (5/12/2026 gặp thật: day-len gộp ở máy rồi
        // dừng) — nhánh chờ kiểm của nó còn dùng khi chạy lại, nên giữ.
        const may = await run("git", ["merge-base", "--is-ancestor", n.dinh, "refs/heads/main"]);
        if (may.code === 0) giu.push({ ...n, ly: "đã gộp vào nhánh chính trên máy nhưng chưa lên GitHub (lần nhập còn dở) — giữ lại" });
        else if (may.code !== 1) giu.push({ ...n, ly: "không so được với nhánh chính trên máy (`git merge-base` lỗi) — giữ lại" });
        else {
          const dem = await run("git", ["rev-list", "--count", `${dinhMain}..${n.dinh}`]);
          const tren = await run("git", ["branch", "--points-at", n.dinh, "--format=%(refname:short)"]);
          chuaNhap.push({ ...n, soLan: dem.code === 0 ? String(dem.stdout).trim() : "?", trenMay: tren.code === 0 ? String(tren.stdout).trim().split("\n").filter(Boolean) : [] });
        }
      }
    }
  }

  // Sao lưu TRƯỚC câu hỏi: danh sách tên → mã của mọi nhánh (đường lùi `git push origin <mã>:refs/heads/<tên>`), và gói các lần lưu chưa nhập.
  const gd = await run("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  const thuMuc = String(gd.stdout ?? "").trim();
  if (gd.code !== 0 || !thuMuc) return dung("không tìm được thư mục .git để ghi bản sao lưu — không xoá gì.");
  const nhan = nhanGioVN(now());
  const tepDs = `${thuMuc}/nhanh-github-truoc-don-${nhan}.txt`;
  try {
    await ghiTep(tepDs, ds.map((n) => `${n.dinh}\t${n.ten}\n`).join(""));
  } catch (e) {
    return dung(`không ghi được danh sách sao lưu (${dongDau(e instanceof Error ? e.message : String(e))}) — không xoá gì.`);
  }
  let tepGoi = null;
  if (chuaNhap.length) {
    tepGoi = `${thuMuc}/sao-luu-nhanh-github-${nhan}.bundle`;
    const b = await run("git", ["bundle", "create", tepGoi, ...chuaNhap.map((n) => `refs/remotes/origin/${n.ten}`), "--not", "refs/remotes/origin/main"]);
    if (b.code !== 0) return dung("không tạo được gói sao lưu các nhánh chưa nhập (`git bundle create` lỗi) — không xoá gì.", dongDau(b.stderr));
    const v = await run("git", ["bundle", "verify", tepGoi]);
    if (v.code !== 0) return dung("gói sao lưu không kiểm lại được (`git bundle verify` lỗi) — không xoá gì.", dongDau(v.stderr));
  }

  const choKiemCu = daNhap.filter((n) => laNhanhChoKiem(n.ten));
  const khac = daNhap.filter((n) => !laNhanhChoKiem(n.ten));
  log("\n══════════ DỌN NHÁNH TRÊN GITHUB ══════════");
  log(`GitHub đang có ${ds.length} nhánh.`);
  log(`Giữ lại (${giu.length}):`);
  for (const n of giu) log(`  ${hienTen(n.ten)} — ${n.ly}`);
  if (daNhap.length) log(`Xoá — đã nằm trong bản chính (${daNhap.length}): ${choKiemCu.length} nhánh chờ kiểm cũ${khac.length ? `, ${khac.length} nhánh khác: ${khac.map((n) => n.ten).join(", ")}` : ""}`);
  if (chuaNhap.length) {
    log(`Xoá — CHƯA nằm trong bản chính, đã sao lưu (${chuaNhap.length}):`);
    for (const n of chuaNhap) log(`  ${hienTen(n.ten)} (${n.soLan} lần lưu chưa nhập; ${n.trenMay.length ? `trên máy còn ở nhánh: ${n.trenMay.join(", ")}` : "trên máy không còn nhánh nào giữ — chỉ còn trong gói sao lưu"})`);
  }
  log(`Sao lưu: ${tepDs}${tepGoi ? ` và ${tepGoi}` : ""}`);
  log("Khôi phục một nhánh lên GitHub nếu cần: git push origin <mã>:refs/heads/<tên> (mã lấy trong tệp danh sách).");
  log("════════════════════════════════════════");
  const tong = daNhap.length + chuaNhap.length;
  if (!tong) {
    log("Không có nhánh nào cần xoá.");
    return 0;
  }
  if (String((await ask(`Xoá ${tong} nhánh trên GitHub? (c/k) `)) ?? "").trim() !== "c") return dung("Không xoá gì (chỉ đúng chữ `c` thường mới xoá).");

  const { daXoa, loi } = await xoaTheoDot(run, [...daNhap, ...chuaNhap].map((n) => n.ten));
  if (loi) return dung(`xoá được ${daXoa}/${tong} nhánh rồi lỗi: ${loi}`, "Chạy lại lệnh này để xoá nốt (nhánh đã xoá không bị tính lại).");
  // Đọc lại từ GitHub, không tin bản theo dõi trên máy.
  const sau = await run("git", ["ls-remote", "--heads", "origin"]);
  const conLai = sau.code === 0 ? docLsRemote(sau.stdout) : null;
  log(`Đã xoá ${daXoa} nhánh. ${conLai ? `GitHub còn ${conLai.length} nhánh: ${conLai.map((n) => hienTen(n.ten)).join(", ")}` : "Không đọc lại được danh sách trên GitHub — mở trang Branches của kho để xem."}`);
  return 0;
}
