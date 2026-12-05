// Bài cho scripts/nhanh-github-lib.mjs: dọn nhánh trên GitHub (chủ dự án 5/12/2026: «dọn nhánh trên Github của dự án và trình bày một cách có trật tự, đúng
// chuẩn thực hành tốt Enterprise»). Chỉ kiểm LOGIC bằng bộ chạy lệnh GIẢ (như src/release-lib.test.ts): không bài nào chạy git thật hay đụng GitHub.
// Bộ chạy giả NÉM LỖI khi gặp lệnh không có trong kịch bản, nên danh sách lệnh đã gọi (so nguyên thứ tự) là bằng chứng đầy đủ.
import { test } from "node:test";
import assert from "node:assert/strict";

type RunResult = { code: number; stdout: string; stderr: string };
type Buoc = RunResult | RunResult[] | (() => RunResult);
type KichBan = Record<string, Buoc>;
type Lib = {
  SO_NHANH_MOT_LAN: number;
  laNhanhChoKiem: (ten: string) => boolean;
  docLsRemote: (text: string) => { ten: string; dinh: string }[];
  docNhanhTheoDoi: (text: string) => { ten: string; dinh: string }[];
  lenhXoaNhanh: (dsTen: string[]) => string[];
  chiaDot: <T>(ds: T[], n?: number) => T[][];
  donNhanhChoKiem: (deps: { run: Deps["run"]; log: Deps["log"]; sha: string }) => Promise<void>;
  donNhanhGitHub: (deps: Deps) => Promise<number>;
};
type Deps = {
  run: (cmd: string, args: string[]) => RunResult | Promise<RunResult>;
  ask: (q: string) => Promise<string>;
  isTTY: boolean;
  log: (line: string) => void;
  now: () => Date;
  ghiTep: (duongDan: string, noiDung: string) => Promise<void>;
};
const lib = (await import(new URL("../scripts/nhanh-github-lib.mjs", import.meta.url).href)) as Lib;

const OK: RunResult = { code: 0, stdout: "", stderr: "" };
const out = (stdout: string): RunResult => ({ code: 0, stdout, stderr: "" });
/** `git merge-base --is-ancestor` thoát 1 = «không phải tổ tiên» (không phải lỗi). */
const KHONG: RunResult = { code: 1, stdout: "", stderr: "" };
/** Lệnh git lỗi thật (vd mã không có trên máy). */
const LOI: RunResult = { code: 128, stdout: "", stderr: "fatal: lỗi giả\nchi tiết dòng hai" };

const MAIN = "a".repeat(40);
const CU1 = "1".repeat(40);
const CU2 = "2".repeat(40);
const DANG_CHO = "3".repeat(40);
const KHONG_CO = "4".repeat(40);
const CHUA_NHAP = "5".repeat(40);
const DA_NHAP = "6".repeat(40);

function harness(script: KichBan, answers: string[] = [], isTTY = true) {
  const calls: string[] = [];
  const lines: string[] = [];
  const questions: string[] = [];
  const tep: { duongDan: string; noiDung: string }[] = [];
  const deps: Deps = {
    isTTY,
    now: () => new Date("2026-12-05T03:30:00Z"),
    log: (l) => lines.push(l),
    ask: async (q) => {
      questions.push(q);
      if (!answers.length) throw new Error(`câu hỏi ngoài kịch bản: ${q}`);
      return answers.shift() as string;
    },
    ghiTep: async (duongDan, noiDung) => void tep.push({ duongDan, noiDung }),
    run: (cmd, args) => {
      const k = `${cmd} ${args.join(" ")}`.trim();
      calls.push(k);
      const v = script[k];
      const r = typeof v === "function" ? v() : Array.isArray(v) ? (v.length > 1 ? v.shift() : v[0]) : v;
      if (!r) throw new Error(`lệnh ngoài kịch bản: ${k}`);
      return r;
    },
  };
  return { deps, calls, lines, questions, tep, text: () => lines.join("\n") };
}
const dongLs = (...cap: [string, string][]) => out(cap.map(([dinh, ten]) => `${dinh}\trefs/heads/${ten}\n`).join(""));
const laLenhXoa = (c: string) => /^git push origin :refs\/heads\//.test(c);

// ─────────────────────────── hàm thuần ───────────────────────────

test("đọc danh sách nhánh: dòng `git ls-remote` và `git for-each-ref` đúng dạng mới nhận; bỏ dòng lạ, bỏ HEAD", () => {
  assert.deepEqual(lib.docLsRemote(`${MAIN}\trefs/heads/main\n${CU1}\trefs/heads/cho-kiem/${CU1}\nrác\n${CU2}\trefs/tags/v1\n\n`), [
    { ten: "main", dinh: MAIN },
    { ten: `cho-kiem/${CU1}`, dinh: CU1 },
  ]);
  assert.deepEqual(lib.docNhanhTheoDoi(`${MAIN} refs/remotes/origin/HEAD\n${MAIN} refs/remotes/origin/main\n${CU1} refs/remotes/origin/claude/x\n${CU2} refs/remotes/khac/y\nrác\n`), [
    { ten: "main", dinh: MAIN },
    { ten: "claude/x", dinh: CU1 },
  ]);
});

test("nhánh chờ kiểm của day-len: đúng dạng `cho-kiem/<40 ký tự hex>`; tên khác dưới cho-kiem/ không phải của day-len", () => {
  assert.ok(lib.laNhanhChoKiem(`cho-kiem/${CU1}`));
  for (const t of ["cho-kiem/abc", `cho-kiem/${CU1}/x`, `claude/${CU1}`, "main", `cho-kiem/${"G".repeat(40)}`]) assert.ok(!lib.laNhanhChoKiem(t), t);
});

test("lệnh xoá: dạng `git push origin :refs/heads/<tên>` (không --force); từ chối main, HEAD, tên rỗng, tên bắt đầu bằng '-', tên có '..'", () => {
  assert.deepEqual(lib.lenhXoaNhanh(["cho-kiem/x", "claude/y"]), ["push", "origin", ":refs/heads/cho-kiem/x", ":refs/heads/claude/y"]);
  for (const t of ["main", "HEAD", "", "-d", "a..b", "có dấu cách", "refs/heads/main"]) assert.throws(() => lib.lenhXoaNhanh(["claude/y", t]), /không được xoá/, JSON.stringify(t));
  assert.throws(() => lib.lenhXoaNhanh([]), /không có nhánh/);
});

test("chia đợt: tối đa SO_NHANH_MOT_LAN nhánh một lệnh (lần đầu có ~186 nhánh)", () => {
  assert.equal(lib.SO_NHANH_MOT_LAN, 50);
  const ds = Array.from({ length: 120 }, (_, i) => i);
  assert.deepEqual(lib.chiaDot(ds).map((d) => d.length), [50, 50, 20]);
  assert.deepEqual(lib.chiaDot([]), []);
});

// ─────────────────────────── day-len: dọn nhánh chờ kiểm sau khi GitHub nhận main ───────────────────────────

const LS_CHO = "git ls-remote --heads origin refs/heads/cho-kiem/*";
/** Đọc lại toàn bộ nhánh trên GitHub: sau đợt xoá lỗi (xem nhánh nào còn) và cuối lệnh dọn một lần. */
const LS_SAU = "git ls-remote --heads origin";
const mb = (dinh: string, goc = MAIN) => `git merge-base --is-ancestor ${dinh} ${goc}`;
const XOA = (...ten: string[]) => `git push origin ${ten.map((t) => `:refs/heads/${t}`).join(" ")}`;

test("day-len dọn nhánh chờ kiểm: xoá nhánh đã nằm trong bản vừa đẩy; GIỮ nhánh của chính bản đó, nhánh lệnh nhập khác còn chờ, nhánh có mã lạ, tên lạ", async () => {
  const h = harness({
    [LS_CHO]: dongLs([MAIN, `cho-kiem/${MAIN}`], [CU1, `cho-kiem/${CU1}`], [CU2, `cho-kiem/${CU2}`], [DANG_CHO, `cho-kiem/${DANG_CHO}`], [KHONG_CO, `cho-kiem/${KHONG_CO}`], [CU1, "cho-kiem/ten-la"]),
    [mb(CU1)]: OK,
    [mb(CU2)]: OK,
    [mb(DANG_CHO)]: KHONG,
    [mb(KHONG_CO)]: LOI,
    [XOA(`cho-kiem/${CU1}`, `cho-kiem/${CU2}`)]: OK,
  });
  await lib.donNhanhChoKiem({ run: h.deps.run, log: h.deps.log, sha: MAIN });
  assert.deepEqual(h.calls, [LS_CHO, mb(CU1), mb(CU2), mb(DANG_CHO), mb(KHONG_CO), XOA(`cho-kiem/${CU1}`, `cho-kiem/${CU2}`)]);
  assert.match(h.text(), /Đã xoá 2 nhánh chờ kiểm cũ trên GitHub/);
  assert.doesNotMatch(h.text(), /Chưa dọn được/);
});

test("day-len dọn nhánh chờ kiểm: không có nhánh cũ → không gọi lệnh xoá, không in gì", async () => {
  const h = harness({ [LS_CHO]: dongLs([MAIN, `cho-kiem/${MAIN}`], [DANG_CHO, `cho-kiem/${DANG_CHO}`]), [mb(DANG_CHO)]: KHONG });
  await lib.donNhanhChoKiem({ run: h.deps.run, log: h.deps.log, sha: MAIN });
  assert.ok(!h.calls.some(laLenhXoa));
  assert.deepEqual(h.lines, []);
});

test("day-len dọn nhánh chờ kiểm: lỗi (đọc danh sách / lệnh xoá / lệnh ném lỗi) → chỉ cảnh báo một lần, không ném, không thử lại", async () => {
  const ca: [KichBan, RegExp][] = [
    [{ [LS_CHO]: LOI }, /Chưa dọn được nhánh chờ kiểm cũ trên GitHub \(không đọc được danh sách nhánh trên GitHub\)/],
    [{ [LS_CHO]: dongLs([CU1, `cho-kiem/${CU1}`]), [mb(CU1)]: OK, [XOA(`cho-kiem/${CU1}`)]: LOI, [LS_SAU]: dongLs([CU1, `cho-kiem/${CU1}`]) }, /Chưa dọn được nhánh chờ kiểm cũ trên GitHub \(lệnh xoá trên GitHub lỗi: fatal: lỗi giả \(còn 1 nhánh chưa xoá được\)\)/],
    // Lệnh ngoài kịch bản ⇒ bộ chạy giả ném lỗi: day-len đã đẩy main rồi, việc dọn không được làm sập lệnh.
    [{ [LS_CHO]: dongLs([CU1, `cho-kiem/${CU1}`]) }, /Chưa dọn được nhánh chờ kiểm cũ trên GitHub \(lệnh ngoài kịch bản/],
  ];
  for (const [script, mau] of ca) {
    const h = harness(script);
    await lib.donNhanhChoKiem({ run: h.deps.run, log: h.deps.log, sha: MAIN });
    assert.match(h.text(), mau);
    assert.equal(h.lines.length, 1, "đúng một dòng cảnh báo");
    assert.ok(h.calls.filter(laLenhXoa).length <= 1, "không thử xoá lại");
  }
});

test("day-len dọn nhánh chờ kiểm: 120 nhánh cũ → ba lệnh xoá (50, 50, 20); một đợt lỗi giữa chừng thì dừng, báo số đã xoá", async () => {
  const cu = Array.from({ length: 120 }, (_, i) => (i + 1).toString(16).padStart(40, "0"));
  const ten = cu.map((s) => `cho-kiem/${s}`);
  const script: KichBan = { [LS_CHO]: dongLs(...cu.map((s, i) => [s, ten[i]!] as [string, string])) };
  for (const s of cu) script[mb(s)] = OK;
  script[XOA(...ten.slice(0, 50))] = OK;
  script[XOA(...ten.slice(50, 100))] = OK;
  script[XOA(...ten.slice(100))] = OK;
  const h = harness(script);
  await lib.donNhanhChoKiem({ run: h.deps.run, log: h.deps.log, sha: MAIN });
  // "git push origin :refs/heads/a :refs/heads/b" ⇒ số nhánh = số từ trừ ba từ đầu.
  assert.deepEqual(h.calls.filter(laLenhXoa).map((c) => c.split(" ").length - 3), [50, 50, 20]);
  assert.match(h.text(), /Đã xoá 120 nhánh chờ kiểm cũ/);

  const h2 = harness({ ...script, [XOA(...ten.slice(50, 100))]: LOI, [LS_SAU]: dongLs(...cu.slice(50).map((s, i) => [s, ten[50 + i]!] as [string, string])) });
  await lib.donNhanhChoKiem({ run: h2.deps.run, log: h2.deps.log, sha: MAIN });
  assert.equal(h2.calls.filter(laLenhXoa).length, 2, "đợt hai lỗi ⇒ không chạy đợt ba");
  assert.match(h2.text(), /Đã xoá 50 nhánh chờ kiểm cũ/);
  assert.match(h2.text(), /Chưa dọn được/);
});

// ─────────────────────────── dọn một lần (scripts/don-nhanh-github.mjs, chủ gõ) ───────────────────────────

const PGREP = "pgrep -f scripts/(day-len|trien-khai)\\.mjs";
const FETCH = "git fetch --prune origin";
const DOC_MAIN = "git rev-parse refs/remotes/origin/main";
const FOR_EACH = "git for-each-ref --format=%(objectname) %(refname) refs/remotes/origin/";
const GIT_DIR = "git rev-parse --path-format=absolute --git-common-dir";
const NHAN = "2026-12-05-1030";
const TEP_DS = `/kho/.git/nhanh-github-truoc-don-${NHAN}.txt`;
const TEP_GOI = `/kho/.git/sao-luu-nhanh-github-${NHAN}.bundle`;
const GOI = `git bundle create ${TEP_GOI} refs/remotes/origin/claude/viec-do --not refs/remotes/origin/main`;
const KIEM_GOI = `git bundle verify ${TEP_GOI}`;
/** Nhánh chưa vào bản chính trên GitHub: so tiếp với `main` TRÊN MÁY — đã gộp ở máy mà chưa đẩy (lệnh nhập đang dở) thì GIỮ. */
const mbMay = (dinh: string) => `git merge-base --is-ancestor ${dinh} refs/heads/main`;
const DEM = `git rev-list --count ${MAIN}..${CHUA_NHAP}`;
const TREN_MAY = `git branch --points-at ${CHUA_NHAP} --format=%(refname:short)`;
const XOA_HET = XOA(`cho-kiem/${CU1}`, "claude/da-nhap", "claude/viec-do");

function donMotLanScript(over: KichBan = {}): KichBan {
  return {
    [PGREP]: KHONG,
    [FETCH]: OK,
    [DOC_MAIN]: out(`${MAIN}\n`),
    [FOR_EACH]: out(
      [
        `${MAIN} refs/remotes/origin/HEAD`,
        `${CU1} refs/remotes/origin/cho-kiem/${CU1}`,
        `${MAIN} refs/remotes/origin/cho-kiem/${MAIN}`,
        `${DA_NHAP} refs/remotes/origin/claude/da-nhap`,
        `${CHUA_NHAP} refs/remotes/origin/claude/viec-do`,
        `${MAIN} refs/remotes/origin/main`,
      ].join("\n") + "\n",
    ),
    [mb(CU1)]: OK,
    [mb(DA_NHAP)]: OK,
    [mb(CHUA_NHAP)]: KHONG,
    [mbMay(CHUA_NHAP)]: KHONG,
    [DEM]: out("3\n"),
    [TREN_MAY]: out("claude/viec-do\n"),
    [GIT_DIR]: out("/kho/.git\n"),
    [GOI]: OK,
    [KIEM_GOI]: OK,
    [XOA_HET]: OK,
    [LS_SAU]: dongLs([MAIN, "main"], [MAIN, `cho-kiem/${MAIN}`]),
    ...over,
  };
}
const DON_MOT_LAN = [PGREP, FETCH, DOC_MAIN, FOR_EACH, mb(CU1), mb(DA_NHAP), mb(CHUA_NHAP), mbMay(CHUA_NHAP), DEM, TREN_MAY, GIT_DIR, GOI, KIEM_GOI, XOA_HET, LS_SAU];

test("dọn một lần: giữ main + nhánh chờ kiểm của bản chính; sao lưu danh sách và gói nhánh chưa nhập TRƯỚC câu hỏi; trả lời c thì xoá, đọc lại từ GitHub", async () => {
  const h = harness(donMotLanScript(), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h.deps), 0);
  assert.deepEqual(h.calls, DON_MOT_LAN);
  assert.ok(h.calls.indexOf(GOI) < h.calls.indexOf(XOA_HET) && h.calls.indexOf(KIEM_GOI) < h.calls.indexOf(XOA_HET), "sao lưu xong mới xoá");
  assert.ok(!h.calls.some((c) => /--force|:refs\/heads\/main\b/.test(c)), "không ép, không bao giờ xoá main");
  assert.deepEqual(h.questions, ["Xoá 3 nhánh trên GitHub? (c/k) "]);
  // Danh sách tên → mã của MỌI nhánh (kể cả nhánh giữ lại) — đường lùi: git push origin <mã>:refs/heads/<tên>.
  assert.deepEqual(h.tep, [
    { duongDan: TEP_DS, noiDung: `${CU1}\tcho-kiem/${CU1}\n${MAIN}\tcho-kiem/${MAIN}\n${DA_NHAP}\tclaude/da-nhap\n${CHUA_NHAP}\tclaude/viec-do\n${MAIN}\tmain\n` },
  ]);
  const t = h.text();
  assert.match(t, /GitHub đang có 5 nhánh/);
  assert.match(t, /main — bản chính/);
  assert.match(t, new RegExp(`cho-kiem/${MAIN.slice(0, 8)}… — nhánh chờ kiểm của bản chính hiện tại`));
  assert.match(t, /Xoá — đã nằm trong bản chính \(2\): 1 nhánh chờ kiểm cũ, 1 nhánh khác: claude\/da-nhap/);
  assert.match(t, /claude\/viec-do \(3 lần lưu chưa nhập; trên máy còn ở nhánh: claude\/viec-do\)/);
  assert.match(t, new RegExp(TEP_GOI.replace(/[.]/g, "\\.")));
  assert.match(t, /git push origin <mã>:refs\/heads\/<tên>/);
  assert.match(t, /Đã xoá 3 nhánh\. GitHub còn 2 nhánh: main, cho-kiem\//);
});

test("dọn một lần: trả lời khác `c` (kể cả «C» hoa) → không xoá gì, thoát 1; bản sao lưu vẫn đã ghi", async () => {
  for (const tl of ["k", "C", ""]) {
    const h = harness(donMotLanScript(), [tl]);
    assert.equal(await lib.donNhanhGitHub(h.deps), 1, JSON.stringify(tl));
    assert.ok(!h.calls.some(laLenhXoa));
    assert.equal(h.tep.length, 1);
    assert.match(h.text(), /Không xoá gì/);
  }
});

test("dọn một lần: không gõ trong Terminal (không TTY) → dừng trước mọi lệnh", async () => {
  const h = harness(donMotLanScript(), [], false);
  assert.equal(await lib.donNhanhGitHub(h.deps), 1);
  assert.deepEqual(h.calls, []);
  assert.match(h.text(), /cửa sổ Terminal/);
});

test("dọn một lần: đang có day-len / trien-khai chạy → dừng trước khi đọc GitHub (nhánh chờ kiểm của nó có thể bị xoá nhầm); pgrep lỗi cũng dừng", async () => {
  for (const [pg, mau] of [
    [out("43076 node scripts/day-len.mjs claude/x\n"), /đang có lệnh nhập/],
    [LOI, /không kiểm được có lệnh nhập/],
  ] as [RunResult, RegExp][]) {
    const h = harness(donMotLanScript({ [PGREP]: pg }));
    assert.equal(await lib.donNhanhGitHub(h.deps), 1);
    assert.deepEqual(h.calls, [PGREP]);
    assert.match(h.text(), mau);
  }
});

test("dọn một lần: tạo hay kiểm gói sao lưu lỗi → dừng, không hỏi, không xoá gì (nhánh chưa nhập chỉ xoá khi đã có gói)", async () => {
  for (const over of [{ [GOI]: LOI }, { [KIEM_GOI]: LOI }]) {
    const h = harness(donMotLanScript(over));
    assert.equal(await lib.donNhanhGitHub(h.deps), 1);
    assert.deepEqual(h.questions, []);
    assert.ok(!h.calls.some(laLenhXoa));
    assert.match(h.text(), /không xoá gì/);
  }
});

test("dọn một lần: nhánh không so được với bản chính (merge-base lỗi) → GIỮ, nêu lý do; nhánh còn lại vẫn xoá", async () => {
  const h = harness(donMotLanScript({ [mb(DA_NHAP)]: LOI, [XOA(`cho-kiem/${CU1}`, "claude/viec-do")]: OK }), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h.deps), 0);
  assert.ok(h.calls.includes(XOA(`cho-kiem/${CU1}`, "claude/viec-do")));
  assert.match(h.text(), /claude\/da-nhap — không so được với bản chính/);
});

test("dọn một lần: nhánh chưa lên bản chính GitHub nhưng ĐÃ gộp vào `main` trên máy (lệnh nhập dừng giữa chừng, chưa đẩy) → GIỮ, không gói, không xoá", async () => {
  const h = harness(donMotLanScript({ [mbMay(CHUA_NHAP)]: OK, [XOA(`cho-kiem/${CU1}`, "claude/da-nhap")]: OK }), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h.deps), 0);
  assert.ok(!h.calls.includes(GOI), "không còn nhánh chưa nhập nào để gói");
  assert.ok(h.calls.includes(XOA(`cho-kiem/${CU1}`, "claude/da-nhap")));
  assert.ok(!h.calls.some((c) => laLenhXoa(c) && c.includes("claude/viec-do")));
  assert.match(h.text(), /claude\/viec-do — đã gộp vào nhánh chính trên máy nhưng chưa lên GitHub/);
  // So với `main` trên máy lỗi ⇒ cũng giữ.
  const h2 = harness(donMotLanScript({ [mbMay(CHUA_NHAP)]: LOI, [XOA(`cho-kiem/${CU1}`, "claude/da-nhap")]: OK }), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h2.deps), 0);
  assert.match(h2.text(), /claude\/viec-do — không so được với nhánh chính trên máy/);
});

test("đợt xoá lỗi vì vài nhánh ĐÃ bị xoá trước (git báo «remote ref does not exist»; vd hai lần nhập cùng dọn) → đọc lại GitHub: nhánh không còn tính là đã xoá, không báo lỗi", async () => {
  // day-len: lệnh nhập khác vừa dọn CU1 trước; đợt [CU1, CU2] lỗi nhưng CU2 vẫn xoá được ⇒ đọc lại không còn cả hai ⇒ im lặng như xoá xong.
  const h = harness({
    [LS_CHO]: dongLs([CU1, `cho-kiem/${CU1}`], [CU2, `cho-kiem/${CU2}`]),
    [mb(CU1)]: OK,
    [mb(CU2)]: OK,
    [XOA(`cho-kiem/${CU1}`, `cho-kiem/${CU2}`)]: { code: 1, stdout: "", stderr: `error: unable to delete 'cho-kiem/${CU1}': remote ref does not exist` },
    [LS_SAU]: dongLs([MAIN, "main"], [MAIN, `cho-kiem/${MAIN}`]),
  });
  await lib.donNhanhChoKiem({ run: h.deps.run, log: h.deps.log, sha: MAIN });
  assert.deepEqual(h.calls.slice(-2), [XOA(`cho-kiem/${CU1}`, `cho-kiem/${CU2}`), LS_SAU]);
  assert.match(h.text(), /Đã xoá 2 nhánh chờ kiểm cũ/);
  assert.doesNotMatch(h.text(), /Chưa dọn được/);
  // Dọn một lần: cả đợt lỗi, đọc lại thấy đã sạch ⇒ thoát 0, báo đã xoá đủ.
  const h2 = harness(donMotLanScript({ [XOA_HET]: { code: 1, stdout: "", stderr: "error: unable to delete 'claude/da-nhap': remote ref does not exist" } }), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h2.deps), 0);
  assert.match(h2.text(), /Đã xoá 3 nhánh\. GitHub còn 2 nhánh/);
  // Đọc lại cũng lỗi ⇒ không đoán: báo lỗi như cũ.
  const h3 = harness(donMotLanScript({ [XOA_HET]: LOI, [LS_SAU]: LOI }), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h3.deps), 1);
  assert.match(h3.text(), /xoá được 0\/3 nhánh rồi lỗi: fatal: lỗi giả/);
});

test("dọn một lần: nhánh tên lạ dưới cho-kiem/ (vd cho-kiem/thu-5-phut-…, có thật 5/12) đã nằm trong bản chính → xoá như nhánh khác; tên có chữ lạ (dấu, @) → GIỮ", async () => {
  const LA = "cho-kiem/thu-5-phut-21eb97da4";
  const h = harness(
    donMotLanScript({
      [FOR_EACH]: out(`${CU2} refs/remotes/origin/${LA}\n${CU1} refs/remotes/origin/nhánh-có-dấu\n${CU1} refs/remotes/origin/a@b\n${MAIN} refs/remotes/origin/main\n`),
      [mb(CU2)]: OK,
      [XOA(LA)]: OK,
    }),
    ["c"],
  );
  assert.equal(await lib.donNhanhGitHub(h.deps), 0);
  assert.ok(h.calls.includes(XOA(LA)));
  assert.ok(!h.calls.includes(mb(CU1)), "tên lạ: không so, không xoá");
  assert.match(h.text(), /1 nhánh khác: cho-kiem\/thu-5-phut-21eb97da4/);
  assert.match(h.text(), /nhánh-có-dấu — tên lạ — không tự xoá/);
  assert.match(h.text(), /a@b — tên lạ — không tự xoá/);
});

test("dọn một lần: không còn gì để xoá → nói rõ, không hỏi, thoát 0", async () => {
  const h = harness(
    donMotLanScript({ [FOR_EACH]: out(`${MAIN} refs/remotes/origin/cho-kiem/${MAIN}\n${MAIN} refs/remotes/origin/main\n`) }),
  );
  assert.equal(await lib.donNhanhGitHub(h.deps), 0);
  assert.deepEqual(h.questions, []);
  assert.ok(!h.calls.some(laLenhXoa));
  assert.ok(!h.calls.includes(GOI), "không có nhánh chưa nhập ⇒ không tạo gói");
  assert.match(h.text(), /Không có nhánh nào cần xoá/);
});

test("dọn một lần: lệnh xoá lỗi → thoát 1, báo số đã xoá, bảo chạy lại để xoá nốt", async () => {
  const h = harness(donMotLanScript({ [XOA_HET]: LOI, [LS_SAU]: dongLs([MAIN, "main"], [CU1, `cho-kiem/${CU1}`], [DA_NHAP, "claude/da-nhap"], [CHUA_NHAP, "claude/viec-do"]) }), ["c"]);
  assert.equal(await lib.donNhanhGitHub(h.deps), 1);
  assert.match(h.text(), /xoá được 0\/3 nhánh rồi lỗi: fatal: lỗi giả \(còn 3 nhánh chưa xoá được\)/);
  assert.match(h.text(), /Chạy lại lệnh này để xoá nốt/);
});
