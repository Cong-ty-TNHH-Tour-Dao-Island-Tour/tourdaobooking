// Luật thuần «Trả lúc check-in» theo nhóm / dịch vụ (ADR-0237 Đ1): dấu riêng thắng dấu nhóm; không dấu ⇒ không cho; đơn cần MỌI dòng được cho; dòng nhập tay ⇒ không.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkinTheoDichVuDuoc, dichVuDuocCheckin, type DauCheckin } from "./tra-luc-checkin.ts";

const G = (code: string, allowed = true): DauCheckin => ({ targetKind: "GROUP", targetCode: code, allowed });
const S = (code: string, allowed = true): DauCheckin => ({ targetKind: "SERVICE", targetCode: code, allowed });

test("không dấu nào ⇒ không cho (chủ chọn «a»)", () => {
  assert.equal(dichVuDuocCheckin({ ma: "TOUR4", nhom: "DAO" }, []), false);
});

test("dấu nhóm cho ⇒ dịch vụ trong nhóm được; dịch vụ nhóm khác / Chưa phân loại thì không", () => {
  const dau = [G("DAO")];
  assert.equal(dichVuDuocCheckin({ ma: "TOUR4", nhom: "DAO" }, dau), true);
  assert.equal(dichVuDuocCheckin({ ma: "LAN", nhom: "BIEN" }, dau), false);
  assert.equal(dichVuDuocCheckin({ ma: "LAN", nhom: null }, dau), false);
});

test("dấu riêng thắng dấu nhóm, cả hai chiều", () => {
  assert.equal(dichVuDuocCheckin({ ma: "LAN", nhom: "DAO" }, [G("DAO"), S("LAN", false)]), false);
  assert.equal(dichVuDuocCheckin({ ma: "LAN", nhom: "DAO" }, [G("DAO", false), S("LAN")]), true);
  assert.equal(dichVuDuocCheckin({ ma: "LAN", nhom: "BIEN" }, [S("LAN")]), true);
});

test("dấu nhóm «không cho» bằng như không có dấu", () => {
  assert.equal(dichVuDuocCheckin({ ma: "TOUR4", nhom: "DAO" }, [G("DAO", false)]), false);
});

test("dòng nhập tay ⇒ không cho, dù có dấu trùng mã rỗng", () => {
  assert.equal(dichVuDuocCheckin({ ma: null, nhom: "DAO" }, [G("DAO")]), false);
});

test("đơn: rỗng ⇒ không; mọi dòng được ⇒ có; một dòng không ⇒ không; có dòng nhập tay ⇒ không", () => {
  const dau = [G("DAO"), S("LAN", false)];
  assert.equal(checkinTheoDichVuDuoc([], dau), false);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "TOUR4", nhom: "DAO" }, { ma: "TOUR2", nhom: "DAO" }], dau), true);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "TOUR4", nhom: "DAO" }, { ma: "LAN", nhom: "DAO" }], dau), false);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "TOUR4", nhom: "DAO" }, { ma: null, nhom: null }], dau), false);
});
