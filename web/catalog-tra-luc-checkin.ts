// Dấu «Trả lúc check-in» theo nhóm / dịch vụ ở màn Dịch vụ & giá và màn hẹp của Quản lý bán hàng (ADR-0237) — khuôn `web/catalog-tra-sau-dich-vu.ts`.
//   GET  /api/tra-luc-checkin/dich-vu      → dấu đang mở (ô `checkin.service_rule.view`: Kế toán, Quản trị, Quản lý bán hàng, Toàn quyền)
//   POST /api/tra-luc-checkin/dich-vu      { targetKind, targetCode, allowed } → đặt / đổi (ô `checkin.service_rule.write`: Quản trị, Quản lý bán hàng, Toàn quyền)
//   POST /api/tra-luc-checkin/dich-vu/go   { targetKind, targetCode } → gỡ (404 khi không còn dấu, 409 `stale`)
// Giao diện chỉ ẩn/hiện theo `can()`; máy chủ kiểm lại. Trạng thái hiệu lực của một dịch vụ tính bằng CÙNG hàm thuần máy chủ dùng (`dichVuDuocCheckin`). Không innerHTML.
import { ApiError, api, type Api } from "./api";
import { moBangTruot } from "./bang-truot";
import { h } from "./dom";
import { icon } from "./icons";
import { showError } from "./shell";
import { hienBaoNgan } from "./toast";
import { NHAN_TRA_LUC_CHECKIN, dichVuDuocCheckin } from "../src/shared/tra-luc-checkin";

const URL_DAU = "/api/tra-luc-checkin/dich-vu";
const URL_GO = "/api/tra-luc-checkin/dich-vu/go";
type Loai = "GROUP" | "SERVICE";
type Dau = Api.DauCheckinDichVuDto;

export interface TraLucCheckinDv {
  tai(): Promise<void>;
  /** Huy hiệu của một dịch vụ: được (riêng hoặc theo nhóm) / không cho riêng. Không ô xem hoặc không dấu nào chạm ⇒ rỗng. */
  nhanDichVu(ma: string, maNhom: string | null): HTMLElement[];
  nhanNhom(maNhom: string): HTMLElement[];
  /** Nút mở hộp bật / tắt / gỡ; không có ô ghi thì null. */
  nut(loai: Loai, ma: string, ten: string, lop: string): HTMLButtonElement | null;
}

const lyDo = (err: unknown): string => (err instanceof ApiError ? err.message : "Không kết nối được máy chủ. Hãy thử lại.");

export function taoTraLucCheckinDv(errorEl: HTMLElement, duocXem: boolean, duocSua: boolean, sauKhiDoi: () => void): TraLucCheckinDv {
  let ds: Dau[] = [];
  const cua = (loai: Loai, ma: string): Dau | undefined => ds.find((x) => x.targetKind === loai && x.targetCode === ma);
  const huyHieu = (duoc: boolean, chu: string, khoa: string): HTMLElement =>
    h("span", { class: "huy-hieu", "data-tong": duoc ? "bien" : "cat", "data-tra-luc-checkin-dv": khoa }, icon(duoc ? "check" : "ban", 14), chu);

  const gui = async (url: string, than: Record<string, unknown>): Promise<void> => {
    ds = (await api<Api.DauCheckinDichVuResponse>(url, { method: "POST", body: than })).dau;
  };
  const taiLaiNeuLech = async (err: unknown): Promise<void> => {
    if (!(err instanceof ApiError) || (err.status !== 404 && err.status !== 409)) return;
    try {
      ds = (await api<Api.DauCheckinDichVuResponse>(URL_DAU)).dau;
      sauKhiDoi();
    } catch {
      /* giữ câu lỗi đầu */
    }
  };

  function mo(loai: Loai, ma: string, ten: string, opener: HTMLButtonElement): void {
    const dang = cua(loai, ma);
    const loi = h("div", { class: "alert", role: "alert", hidden: true });
    const chon = (gt: "cho" | "khong", nhan: string): HTMLElement =>
      h("label", null, h("input", { type: "radio", name: "tlc-dv", value: gt, checked: dang ? dang.allowed === (gt === "cho") : gt === "cho" }), ` ${nhan}`);
    const nhom = h("fieldset", { class: "nhom-chon" }, h("legend", null, NHAN_TRA_LUC_CHECKIN),
      chon("cho", "Cho trả lúc check-in"), chon("khong", "Không cho trả lúc check-in"));
    const luu = h("button", { type: "button", class: "nut", "data-cap": "chinh", "data-action": "tra-luc-checkin-dv-luu" }, "Lưu Trả lúc check-in theo dịch vụ") as HTMLButtonElement;
    const nutGo = dang ? (h("button", { type: "button", class: "nut", "data-cap": "phu", "data-action": "tra-luc-checkin-dv-go" }, "Gỡ Trả lúc check-in theo dịch vụ") as HTMLButtonElement) : null;
    const bang = moBangTruot({
      title: `${NHAN_TRA_LUC_CHECKIN}: ${ten}`,
      opener,
      body: [
        h("p", { class: "muted" }, loai === "GROUP"
          ? "Đơn chỉ chọn được «Trả lúc check-in» khi mọi dịch vụ trong đơn được cho. Dấu của nhóm áp cả cho dịch vụ thêm vào nhóm sau này; dịch vụ đặt riêng thì theo dấu riêng. Đơn đã xác nhận không đổi."
          : "Dấu riêng của dịch vụ thắng dấu của nhóm. Gỡ dấu riêng thì dịch vụ theo nhóm; nhóm cũng không có dấu thì không cho. Đơn đã xác nhận không đổi."),
        nhom,
        loi,
      ],
      foot: nutGo ? [nutGo, luu] : [luu],
    });
    if (!bang) return;
    const chay = async (url: string, than: Record<string, unknown>, cauXong: string, nut: HTMLButtonElement): Promise<void> => {
      loi.hidden = true;
      nut.disabled = true;
      bang.setBusy(true);
      try {
        await gui(url, than);
        bang.setBusy(false);
        bang.close(false);
        hienBaoNgan(cauXong);
        sauKhiDoi();
      } catch (err) {
        bang.setBusy(false);
        loi.textContent = lyDo(err);
        loi.hidden = false;
        nut.disabled = false;
        await taiLaiNeuLech(err);
      }
    };
    luu.addEventListener("click", () => {
      const cho = nhom.querySelector<HTMLInputElement>('input[name="tlc-dv"]:checked')?.value === "cho";
      void chay(URL_DAU, { targetKind: loai, targetCode: ma, allowed: cho }, `${ten}: ${cho ? "cho" : "không cho"} trả lúc check-in.`, luu);
    });
    nutGo?.addEventListener("click", () => void chay(URL_GO, { targetKind: loai, targetCode: ma }, `${ten}: đã gỡ dấu «${NHAN_TRA_LUC_CHECKIN}».`, nutGo));
  }

  return {
    async tai() {
      if (!duocXem) return;
      try {
        ds = (await api<Api.DauCheckinDichVuResponse>(URL_DAU)).dau;
      } catch (err) {
        showError(errorEl, `Chưa tải được ${NHAN_TRA_LUC_CHECKIN} theo dịch vụ: ${lyDo(err)}`);
      }
    },
    nhanDichVu(ma, maNhom) {
      if (!duocXem) return [];
      const rieng = cua("SERVICE", ma);
      const theoNhom = maNhom === null ? undefined : cua("GROUP", maNhom);
      if (!rieng && !theoNhom?.allowed) return [];
      const duoc = dichVuDuocCheckin({ ma, nhom: maNhom }, ds);
      return [huyHieu(duoc, duoc ? (rieng ? NHAN_TRA_LUC_CHECKIN : `${NHAN_TRA_LUC_CHECKIN} (theo nhóm)`) : "Không trả lúc check-in", `SERVICE:${ma}`)];
    },
    nhanNhom(maNhom) {
      const d = duocXem ? cua("GROUP", maNhom) : undefined;
      return d ? [huyHieu(d.allowed, d.allowed ? NHAN_TRA_LUC_CHECKIN : "Không trả lúc check-in", `GROUP:${maNhom}`)] : [];
    },
    nut(loai, ma, ten, lop) {
      if (!duocSua) return null;
      const b = h("button", { type: "button", class: lop, "data-action": "tra-luc-checkin-dv", "aria-label": `${NHAN_TRA_LUC_CHECKIN}: ${ten}` }, NHAN_TRA_LUC_CHECKIN) as HTMLButtonElement;
      b.addEventListener("click", () => mo(loai, ma, ten, b));
      return b;
    },
  };
}
