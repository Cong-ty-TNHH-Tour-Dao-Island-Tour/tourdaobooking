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

test("dòng nhập tay không bị chặn (chủ 30/11: «đơn có dòng nhập tay vẫn được trả lúc checkin»), kể cả khi không có dấu nào", () => {
  assert.equal(dichVuDuocCheckin({ ma: null, nhom: null }, []), true);
  assert.equal(dichVuDuocCheckin({ ma: null, nhom: "DAO" }, [G("DAO", false)]), true);
});

test("đơn: rỗng ⇒ không; mọi dòng danh mục được ⇒ có; một dòng danh mục không ⇒ không; dòng nhập tay không đổi kết quả", () => {
  const dau = [G("DAO"), S("LAN", false)];
  assert.equal(checkinTheoDichVuDuoc([], dau), false);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "TOUR4", nhom: "DAO" }, { ma: "TOUR2", nhom: "DAO" }], dau), true);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "TOUR4", nhom: "DAO" }, { ma: "LAN", nhom: "DAO" }], dau), false);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "TOUR4", nhom: "DAO" }, { ma: null, nhom: null }], dau), true);
  assert.equal(checkinTheoDichVuDuoc([{ ma: "LAN", nhom: "DAO" }, { ma: null, nhom: null }], dau), false);
  assert.equal(checkinTheoDichVuDuoc([{ ma: null, nhom: null }], []), true, "đơn chỉ dòng nhập tay ⇒ được, như trước ADR-0237");
});
