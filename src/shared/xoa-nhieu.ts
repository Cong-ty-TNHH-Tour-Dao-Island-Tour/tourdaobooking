// Luật thuần «Xoá nhiều đơn» (đặc tả 2026-12-05-xoa-nhieu-don): không có đường xoá thứ hai — gọi LẦN LƯỢT lệnh xoá lẻ cho từng đơn, máy chủ quyết từng đơn.
// Đơn bị từ chối thì bỏ qua kèm câu máy chủ. Không rõ máy chủ đã ghi chưa (mất mạng, 5xx, còn đang xử lý) thì DỪNG, không đoán.
export const TOI_DA_XOA_NHIEU = 50;

export interface DonXoa { id: string; maDon: string }
export interface KetQuaXoaNhieu {
  daXoa: string[];
  boQua: { maDon: string; lyDo: string }[];
  /** Mã đơn đã gửi lệnh mà không biết kết quả. */
  chuaRo: string | null;
  /** Mã các đơn chưa xoá vì đã dừng. */
  chuaThu: string[];
  /** Câu máy chủ khi dừng vì lý do áp cho mọi đơn (mất quyền, lý do sai). */
  viSaoDung: string | null;
}

/** Từ chối áp cho MỌI đơn của lượt: đi tiếp chỉ lặp lại cùng câu. */
const DUNG_CA_LUOT = new Set(["khong_co_quyen_xoa", "khong_co_quyen_xoa_nhieu", "ly_do", "unauthenticated"]);
const LOI_DI: Partial<Record<string, string>> = { don_con_ve_mo: " Huỷ đơn trước rồi mới xoá." };

export async function chayXoaNhieu(dons: readonly DonXoa[], gui: (id: string) => Promise<unknown>, tien?: (thu: number, tong: number) => void): Promise<KetQuaXoaNhieu> {
  const kq: KetQuaXoaNhieu = { daXoa: [], boQua: [], chuaRo: null, chuaThu: [], viSaoDung: null };
  for (const [i, d] of dons.entries()) {
    tien?.(i + 1, dons.length);
    try {
      await gui(d.id);
      kq.daXoa.push(d.maDon);
    } catch (e) {
      const { status, code, message } = (e ?? {}) as { status?: unknown; code?: string; message?: string };
      // 503 `unavailable` là câu máy chủ trả TRƯỚC khi ghi (chưa kiểm được) ⇒ bỏ qua được.
      const ro = typeof status === "number" && code !== "dang_xu_ly" && (status < 500 || code === "unavailable");
      if (!ro) {
        kq.chuaRo = d.maDon;
        kq.chuaThu = dons.slice(i + 1).map((x) => x.maDon);
        break;
      }
      if (DUNG_CA_LUOT.has(code ?? "")) {
        kq.viSaoDung = message ?? null;
        kq.chuaThu = dons.slice(i).map((x) => x.maDon);
        break;
      }
      kq.boQua.push({ maDon: d.maDon, lyDo: `${message ?? ""}${LOI_DI[code ?? ""] ?? ""}` });
    }
  }
  return kq;
}

export const cauTongKet = (kq: KetQuaXoaNhieu): string =>
  `Đã xoá ${kq.daXoa.length} đơn. Bỏ qua ${kq.boQua.length} đơn.${kq.chuaRo !== null || kq.chuaThu.length > 0 ? " Đã dừng giữa chừng." : ""}`;
