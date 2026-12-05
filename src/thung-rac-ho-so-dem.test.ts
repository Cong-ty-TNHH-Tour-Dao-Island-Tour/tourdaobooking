// SỐ ĐẾM «người đang…» KHÔNG TÍNH bản ghi đã xoá (ADR-0238 Phần 2, Task 6 Bước 2; ruling 7a, ruling 9 của sổ điều phối). Bài quét đọc (tests/audit/thung-rac-ho-so-khung.mjs) chỉ bắt
// tên / số / mã lộ ra — một con số đếm người không kèm tên thì không bắt được (giới hạn ghi ở đầu tệp quét), nên mỗi số đếm có bài riêng ở đây: trước khi xoá đếm N, xoá bằng ROUTE THẬT
// (Toàn quyền), sau khi xoá đếm N − 1, đối chứng còn sống vẫn được đếm. Tên ở đây là dữ liệu GIẢ.
import { test } from "node:test";
import assert from "node:assert/strict";
// tệp .mjs không có khai kiểu; typecheck không phủ *.test.ts
import { seedStaff, world } from "../tests/audit/harness.mjs";

const SUP = "0e238700-0000-4000-8000-000000000001";
const KT = "0e238700-0000-4000-8000-000000000002";
const ADM = "0e238700-0000-4000-8000-000000000003";
const KTX = "0e238700-0000-4000-8000-0000000000a1"; // tài khoản kiểu cũ (chưa gán vai) giữ Kế toán — sẽ xoá
const KTY = "0e238700-0000-4000-8000-0000000000a2"; // sinh đôi còn sống
const AT = "2026-11-01T00:00:00.000Z";

function setup() {
  const w = world();
  seedStaff(w.sqlite, { id: SUP, phone: "0900000701", name: "Chủ", perms: ["SUPER_ADMIN"] });
  seedStaff(w.sqlite, { id: KT, phone: "0900000702", name: "Kế Toán", perms: ["ACCOUNTING"], vai: "ACCOUNTANT" });
  seedStaff(w.sqlite, { id: ADM, phone: "0900000703", name: "Quản Trị", perms: ["ADMIN"], vai: "OPERATIONS_MANAGER" });
  // Không truyền `vai`: hình dạng KIỂU CŨ (không giữ vai tài khoản nào) — đúng tập DEM_KIEU_CU đếm.
  seedStaff(w.sqlite, { id: KTX, phone: "0911000701", name: "Kế Toán Cũ Xoá", perms: ["ACCOUNTING"] });
  seedStaff(w.sqlite, { id: KTY, phone: "0911000702", name: "Kế Toán Cũ Sống", perms: ["ACCOUNTING"] });
  return w;
}

test("Bước 2 (ruling 9): số «tài khoản kiểu cũ» ở xem trước công tắc «Quyền xoá» theo vai (DEM_KIEU_CU) không tính tài khoản đã xoá", async () => {
  const w = setup();
  const dem = async () => {
    const r = await w.call("GET", "/api/staff/quyen-xoa-theo-vai/xem-truoc?vaiTro=ACCOUNTING&bat=1", { as: SUP });
    assert.equal(r.status, 200, r.text);
    return r.json.kieuCu as number;
  };
  const truoc = await dem();
  assert.ok(truoc >= 2, `đối chứng: hai tài khoản kiểu cũ giữ Kế toán được đếm (${truoc})`);
  const xoa = await w.call("POST", `/api/staff/${KTX}/xoa`, { as: SUP, body: { lyDo: "Nhân viên nghỉ việc" } });
  assert.equal(xoa.status, 200, xoa.text);
  assert.equal(await dem(), truoc - 1, "tài khoản đã xoá không còn trong số «kiểu cũ»; tài khoản sinh đôi còn sống vẫn đếm");
});

test("Bước 2 (ruling 7a): số «hồ sơ đang mang loại đối tác» ở màn Loại đối tác không tính hồ sơ đã xoá (vai của hồ sơ đã xoá để nguyên — P2-2)", async () => {
  const w = setup();
  const loai = (await w.call("POST", "/api/pricing/loai-doi-tac", { as: KT, body: { ten: "Loại Đếm Thử" } })).json.loai.code as string;
  const hs = ["pty-0e238700-0000-4000-8000-0000000000b1", "pty-0e238700-0000-4000-8000-0000000000b2"];
  for (const id of hs) {
    w.sqlite.prepare("INSERT INTO pty_party (id, party_kind, display_name, active, created_at, updated_at) VALUES (?, 'PERSON', 'Hồ Sơ Đếm', 1, ?, ?)").run(id, AT, AT);
    w.sqlite.prepare("INSERT INTO pty_person (party_id, given_name, created_at, updated_at) VALUES (?, 'Hồ Sơ Đếm', ?, ?)").run(id, AT, AT);
    const r = await w.call("POST", `/api/parties/${id}/roles`, { as: ADM, body: { roleTypeCode: loai } });
    assert.equal(r.status, 201, r.text);
  }
  const dem = async () => {
    const r = await w.call("GET", "/api/pricing/loai-doi-tac", { as: KT });
    assert.equal(r.status, 200, r.text);
    return (r.json.loai as { code: string; soHoSo: number }[]).find((x) => x.code === loai)!.soHoSo;
  };
  assert.equal(await dem(), 2, "đối chứng: hai hồ sơ đang mang loại");
  const xoa = await w.call("POST", `/api/parties/${hs[0]}/xoa`, { as: SUP, body: {} });
  assert.equal(xoa.status, 200, xoa.text);
  assert.equal(await dem(), 1, "hồ sơ đã xoá (vai còn mở — để nguyên) không còn trong số hồ sơ đang mang loại");
});
