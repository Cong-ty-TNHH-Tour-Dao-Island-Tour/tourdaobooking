// XẾP NHÓM MỌI ROUTE GHI theo cổng HỒ SƠ / TÀI KHOẢN đã xoá (ADR-0238 Phần 2, Task 4 Bước 2; ADR-0238 Đ1; ADR-0164 Đ4 «từ chối … mọi lệnh sửa nó»; Hiến chương 5.1 — lớp
// máy chủ đi đôi trigger 0198). Kế hoạch docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-ho-so-tai-khoan.md; ruling 1, 3, 5 của sổ điều phối
// docs/superpowers/plans/2026-12-03-xoa-du-lieu-phan-2-thi-cong-nhat-ky.md. Khuôn tests/audit/thung-rac-route-ghi-ds.mjs của Phần 1. Dùng ở src/thung-rac-ho-so-ghi.test.ts.
//
// MỖI route POST / PUT / PATCH / DELETE đã đăng ký thuộc ĐÚNG MỘT nhóm:
//   «qua cổng»      — thân handler GỌI `chanGhiHoSoDaXoa(…)` / `chanGhiTaiKhoanDaXoa(…)` (hai hàm của router do gốc lắp ráp tiêm — CHƯA CÓ, Task 5 Bước 4 tạo, ruling 3) và DÙNG
//                     kết quả. Máy nhận ra từ mã (bộ bắt viTriCongDaDung của tests/audit/gom-route.mjs), KHÔNG liệt kê ở đây. Lúc lập (04/12/2026): 0 route.
//   «không chạm»    — KHONG_CHAM_HO_SO: route không nhận hồ sơ / tài khoản nào làm đích hay làm giá trị trỏ tới, từ đường dẫn lẫn thân gửi lên (người gọi không tính:
//                     tài khoản đã xoá không đăng nhập được). Mỗi mục một lý do.
//   «miễn»          — MIEN_GHI_HO_SO: route nhận hồ sơ / tài khoản nhưng được chạy tiếp trên bản ghi đã xoá, hoặc từ chối bằng đường khác đã quyết (đăng nhập, kích hoạt — không
//                     410). Mỗi mục một lý do có căn cứ. CHỈ CO LẠI (TRAN_MIEN_HO_SO).
//   «chưa gắn cổng» — CHUA_GAN_CONG_HO_SO, nhóm TẠM (ruling 3, khuôn CHUA_LOC_HO_SO của bài quét đọc): route cần cổng mà cổng chưa có. Mỗi mục: task nhận («Task 5 Bước 4» cho
//                     route của parties, staff, accounts, dang-ky, auth; «Task 6 Bước 1» cho module khác), cổng nào (hồ sơ / tài khoản / cả hai), ghi chú vì sao. CHỈ CO LẠI
//                     (TRAN_CHUA_GAN_CONG_HO_SO); RỖNG ở cuối Task 6. Gắn cổng xong thì gỡ mục (route vừa gọi cổng vừa có tên ⇒ đỏ «hai nhóm»).
//                     «[mơ hồ]» ở đầu ghi chú: người lập danh sách chưa chắc route cần cổng hay đáng miễn — task nhận quyết; chuyển sang miễn là nâng TRAN_MIEN_HO_SO, phải trình
//                     người điều phối (như mọi lần thêm mục miễn).
// Route chưa xếp, xếp hai nhóm, hay mục không còn route ⇒ đỏ. Đường dẫn mang mã hồ sơ / tài khoản (MANG_MA_HO_SO) KHÔNG được ở «không chạm». Nơi trigger 0198 đã chặn mà
// máy chủ chưa có cổng vẫn là «chưa gắn cổng» (cổng cho câu trả lời 410 sạch thay vì 500), trừ khi có lý do miễn.
//
// GIỚI HẠN (người sau cần biết):
//   - Xếp «không chạm» dựa vào người xếp ĐỌC thân handler và hàm nó gọi; máy chỉ chặn đường dẫn mang mã. Thân mới nhận mã hồ sơ / tài khoản trên một route đã «không chạm»
//     thì bài không thấy — người sửa route phải xếp lại (khuôn KHONG_CHAM_DON của Phần 1).
//   - Bốn route ghi của Task 3 `POST /api/parties/:id/xoa`, `/khoi-phuc`, `POST /api/staff/:id/xoa`, `/khoi-phuc` (đường dẫn mang mã ⇒ không «không chạm»): chính lệnh
//     Xoá / Khôi phục là «miễn» (khuôn XOA / KHOI_PHUC của Phần 1); TRAN_MIEN_HO_SO nâng đúng bốn theo ruling 10a của người điều phối.

// ---- Lý do «không chạm» --------------------------------------------------------------------------------------------------------------------------------------
const TU_PHUC_VU = "việc trên CHÍNH tài khoản / hồ sơ của người đang đăng nhập (PIN, Face ID, lớp hai, thông báo, phiếu tự khai, ngày bận, hỏi trợ lý) — tài khoản đã xoá không đăng nhập được (`staff.active = 0`, phiên đóng cùng lô Xoá)";
const CONG_TAC_VAI = "công tắc «Quyền xoá» theo vai (ADR-0240) — không nhận tài khoản nào làm đích; câu chọn tài khoản chung của lô tính quyền bỏ qua tài khoản ở Thùng rác (lần lưu 52739852b, Task 3 Bước 0)";
const PHIEN = "thu hồi MỘT phiên theo mã phiên, không nhận mã tài khoản — phiên của tài khoản đã xoá đóng cùng lô Xoá nên route trả 409 «Máy này đã đăng xuất» trước câu ghi";
const THU_THACH_FACE_ID = "xin thử thách Face ID khi CHƯA đăng nhập (allowCredentials rỗng, không định danh) — không nhận tài khoản nào";
const TAO_HO_SO = "tạo hồ sơ MỚI — chưa có hồ sơ nào để ở Thùng rác; thân không nhận mã hồ sơ / tài khoản nào";
const PHIEU_DANG_KY_CUA_TOI = "phiếu đăng ký của CHÍNH người đăng ký (cookie đăng ký), chưa có tài khoản — thân không nhận mã hồ sơ / tài khoản (người giới thiệu là chữ tự khai); lời mời tổ chức chỉ xét lúc «Gửi»";
const PHIEU_DANG_KY = "phiếu đăng ký ở bước xác minh / duyệt: lệnh chỉ đổi trạng thái phiếu hay xem số của phiếu, không nhận mã hồ sơ / tài khoản, không ghi cột trỏ hồ sơ («Trả về xác minh» đặt NULL — đi qua xoa_hs_sua_dk_registration)";
const CAI_DAT = "cài đặt, danh mục, chính sách, mức chung theo vai / cấp / dịch vụ, tuyến, cỡ xe, lý do, trợ lý của Nền tảng — không nhận hồ sơ / tài khoản nào làm đích hay giá trị";
const DONG_THOA_THUAN = "đóng một dòng thoả thuận theo mã dòng (mức hoa hồng, điều khoản cung ứng, cấp riêng) — thân không nhận hồ sơ; dòng còn hiệu lực hoặc sắp áp chặn lệnh Xoá hồ sơ nó trỏ tới (kế hoạch «Quyết định»), nên dòng còn đóng được không trỏ hồ sơ đã xoá";
const DON_KHO = "chạy lại hàng chờ dọn kho tệp / phiếu xoá, ẩn danh phiên cũ theo hạn giữ — theo hàng chờ, mốc ngày, không nhận hồ sơ / tài khoản; tệp và phiên của bản ghi đã xoá vẫn phải dọn đúng hạn";
const CHI_DOC = "route POST chỉ ĐỌC (thân là bộ lọc / câu hỏi, hay đọc lý do phiên đã kết thúc) — không ghi dòng nào";
const PHIEU_HO_TRO = "lệnh trên PHIẾU / NHÓM hỗ trợ (gửi phiếu của mình, nhận việc cho chính mình, chuyển NHÓM, gửi tin, gỡ tệp, tạo / sửa nhóm) — thân không nhận tài khoản nào; phiếu của người gửi đã xoá xử lý tiếp như dòng lịch sử (lời chủ P2-1)";
const THONG_BAO = "tin thủ công gửi theo VAI (nhóm nhận = mã vai, src/shared/thong-bao.ts) hoặc thu hồi tin — không nhận tài khoản nào; máy của người đã xoá tắt tin đẩy cùng lô Xoá";
const TREN_DON = "lệnh trên ĐƠN, chặng, vé, ảnh bàn giao (lớp đơn đã xoá: luật CONG_DON_DA_XOA của Phần 1) — mã hồ sơ / tài khoản lô ghi dùng lấy từ chính đơn, người gọi hoặc bảng mức, không từ thân / đường dẫn; đơn chưa xoá mà hồ sơ là BÊN của đơn (bên đặt, bên thay mặt, ba cột ord_service_terms) và việc dở của người lập / người phụ trách / Bán hàng phụ trách / người được mời Bán hàng chặn lệnh Xoá (kế hoạch «Quyết định», ruling 12); riêng Chụp bù chép điều khoản theo ngày xác nhận — đơn chờ chụp bù trong thời hạn điều khoản của tập chặn lệnh Xoá (ruling 14)";
const XOA_DON = "chính lệnh Xoá ĐƠN (ADR-0238 Đ3) — không nhận hồ sơ / tài khoản; xoá đơn chỉ bớt «đơn gắn với hồ sơ», không thêm dòng trỏ hồ sơ";
const CHUYEN = "lệnh trên CHUYẾN cả xe, suất khách, đề nghị chuyển khách (tiến độ, thứ tự, đổi chuyến, huỷ, cứu hộ…) — không nhận hồ sơ / tài khoản mới; chuyến PLANNED / RUNNING có người đó lái, đi kèm hoặc là chủ xe chặn lệnh Xoá (kế hoạch «Quyết định»); lệnh của tài xế là của chính người gọi";
const XE = "giấy tờ, ngày bận của XE theo mã xe — không nhận hồ sơ; «còn đứng tên xe đang dùng» chặn lệnh Xoá hồ sơ chủ xe (kế hoạch «Quyết định»)";
const VE = "kho vé, sổ vé, lượt quét theo MÃ VÉ / LÔ VÉ (nhập, xác nhận, bỏ lô, huỷ vé, quét) — không nhận hồ sơ / tài khoản nào";
const KHOA_KY = "khoá kỳ sổ theo tháng (ADR-0165 Đ2) — không nhận hồ sơ / tài khoản nào";

// ---- Lý do «miễn» --------------------------------------------------------------------------------------------------------------------------------------------
const DANG_NHAP = "đăng nhập / lớp hai / Face ID CÔNG KHAI: tài khoản tìm theo SĐT, phiếu tạm hay khoá rồi qua getActiveStaff (`staff.active = 1`) — tài khoản đã xoá bị từ chối như tài khoản NGƯNG, câu trả lời giống hệt; kế hoạch «Quyết định»: không 410, không ai dò được (bài ở Task 3 Bước 1)";
const KICH_HOAT = "đặt PIN kích hoạt từ phiếu đăng ký — kế hoạch «Quyết định»: tài khoản đã xoá phải nhận câu chung KHONG_CHO_KICH_HOAT, không 410 (Trọng tâm soát 1). HIỆN CHƯA ĐÚNG: trigger xoa_tk_khong_mo_lai chặn SET_PIN_ACTIVATE (tài khoản không bật lại được), nhưng loiLoKichHoat (dang-ky/kich-hoat-route.ts) CHƯA dịch «da_xoa:» nên người bấm nhận 500 và mất mã email vừa nhập; phần dịch sang KHONG_CHO_KICH_HOAT, có bài đỏ trước, do Task 5 Bước 4 nhận (dòng sổ việc hoãn)";
const PHIEU_XOA_DLCN = "phiếu xoá dữ liệu cá nhân (Hiến chương 5.24): phiếu của hồ sơ đang ở Thùng rác vẫn quyết, thực hiện trọn lô — kế hoạch Trọng tâm soát 4, Task 5 Bước 3 «phiếu xoá không lọc»; miễn (a) của trigger 0198";
const XOA_ANH_HET_GIU = "xoá HẲN ảnh giấy tờ hết lý do giữ (ADR-0126 đ6) theo danh sách mã tệp — dọn theo hạn giữ, không theo việc của hồ sơ: ảnh của hồ sơ đã xoá vẫn phải dọn đúng hạn; CSDL cho qua theo miễn (c) của trigger 0198";
const CHI_DOC_CO_MA = "route POST chỉ ĐỌC (xem trước gộp — ROUTE_CHI_DOC của Phần 1), không ghi dòng nào; đường dẫn mang mã hồ sơ nên bài quét ĐƯỜNG ĐỌC (tests/audit/thung-rac-ho-so-khung.mjs) canh 410 và dấu lộ";
// ADR-0238 Phần 2 Task 3 (ruling 10a; khuôn XOA / KHOI_PHUC của tests/audit/thung-rac-route-ghi-ds.mjs): chính hai lệnh của Thùng rác.
const XOA = "chính lệnh Xoá hồ sơ / tài khoản (ADR-0164 Đ4, ADR-0238 Đ3) — cổng riêng: bản ghi đã ở Thùng rác ⇒ 409 da_xoa (không 410), còn vướng ⇒ 409 nêu từng điều";
const KHOI_PHUC = "chính lệnh Khôi phục hồ sơ / tài khoản (ADR-0164 Đ4, Đ5; ADR-0238 Đ6) — chỉ chạy được trên bản ghi đang ở Thùng rác, chỉ Toàn quyền";
const SO_TIEN = "lệnh sổ tiền (cọc, hoàn, nộp, quyết toán, điều chỉnh, phân định, Thay lần thu, soát, gỡ biên lai, nhập phần mềm kế toán) — ADR-0165 Đ3 «mọi lệnh sổ tiền vẫn chạy»; sổ bil_* miễn ở trigger 0198; hồ sơ còn số dư thì không xoá được, phân định MỚI lên hồ sơ đã xoá bị bil_attribution_ruling_check từ chối (cột active)";

/** Đường dẫn mang mã hồ sơ / tài khoản (khuôn MANG_MA_DON của Phần 1): không được ở «không chạm». `:pid` KHÔNG tính — mỗi chỗ một nghĩa (phiếu tự khai, phiếu xoá, phiếu của tôi). */
export const MANG_MA_HO_SO = /^\/api\/(?:parties|staff|to-chuc|pricing\/ho-so)\/:id\b|:partyId\b|:staffId\b/;

/** Module mà mục «chưa gắn cổng» nhận ở «Task 5 Bước 4» (ruling 3); module khác nhận ở «Task 6 Bước 1». Route `/api/staff/*` khai ở module `accounts`. */
export const MODULE_TASK_5 = ["parties", "staff", "accounts", "dang-ky", "auth"];
export const TASK_CONG = ["Task 5 Bước 4", "Task 6 Bước 1"];
export const LOAI_CONG = ["hồ sơ", "tài khoản", "cả hai"];

/**
 * Trần số mục miễn — chỉ được GIẢM; số mục PHẢI BẰNG trần (gỡ mục thì hạ trần cùng lần lưu). Thêm mục miễn = nới hàng rào, phải nâng trần ở đây VÀ số lúc lập ở bài,
 * trình người điều phối; Task 3 Bước 1 đã biết trước: +4.
 */
export const TRAN_MIEN_HO_SO = 43; // 39 lúc lập + 4 (ruling 10a, Task 3): POST /api/parties/:id/xoa, …/khoi-phuc, POST /api/staff/:id/xoa, …/khoi-phuc
/** Trần nhóm tạm «chưa gắn cổng» — chỉ được GIẢM; số mục PHẢI BẰNG trần (gắn cổng, gỡ mục thì hạ trần cùng lần lưu); rỗng (0) ở cuối Task 6. */
export const TRAN_CHUA_GAN_CONG_HO_SO = 77;
/**
 * Sàn «cần cổng»: số route «qua cổng» CỘNG số mục «chưa gắn cổng» không được dưới số này. Gỡ một mục «chưa gắn cổng» mà không gắn cổng (chuyển sang «không chạm») làm tổng tụt ⇒
 * đỏ; muốn hạ sàn thì phải nói vì sao xếp lúc lập là sai (người rà thấy). Bài học Phần 1: danh sách tạm co lại bằng cách đổi tên nhóm, không bằng việc thật.
 */
export const SAN_CAN_CONG_HO_SO = 77;

/** Tên hàm cổng của từng loại cổng (loại trong LOAI_CONG). Một nguồn cho bài «route → cổng bắt buộc». */
export const HAM_CUA_LOAI_CONG = { "hồ sơ": ["chanGhiHoSoDaXoa"], "tài khoản": ["chanGhiTaiKhoanDaXoa"], "cả hai": ["chanGhiHoSoDaXoa", "chanGhiTaiKhoanDaXoa"] };

/**
 * BẢNG SỐNG «route → cổng bắt buộc» (Task 5 Bước 4; soát Task 4 Bước 2, nhỏ 6): MỌI route «qua cổng» có tên ở đây cùng loại cổng nó PHẢI gọi (hồ sơ / tài khoản / cả hai). Nguồn là
 * trường `cong` của mục CHUA_GAN_CONG_HO_SO lúc route rời nhóm tạm (chép nguyên loại; đổi loại = nói vì sao ở chú thích dòng). Bài src/thung-rac-ho-so-ghi.test.ts ép: route qua cổng
 * mà không có tên ⇒ đỏ; có tên mà không qua cổng ⇒ đỏ; tập hàm cổng thân route DÙNG KẾT QUẢ phải BẰNG đúng tập của loại (thiếu một cổng của «cả hai», hay gọi cổng tài khoản cho
 * route «hồ sơ» ⇒ đỏ — loại sai thì sửa bảng có chủ đích). Bảng chỉ lớn lên tới cuối Task 6 (CHUA_GAN_CONG_HO_SO rỗng).
 * @type {Record<string, "hồ sơ" | "tài khoản" | "cả hai">}
 */
export const DA_GAN_CONG_HO_SO = {
};

export const MIEN_GHI_HO_SO = {
  "POST /api/auth/login": DANG_NHAP,
  "POST /api/auth/mfa/email": DANG_NHAP,
  "POST /api/auth/mfa/enroll/confirm": DANG_NHAP,
  "POST /api/auth/mfa/enroll/start": DANG_NHAP,
  "POST /api/auth/mfa/verify": DANG_NHAP,
  "POST /api/auth/passkey/login": DANG_NHAP,
  "POST /api/dang-ky/phieu/dat-pin": KICH_HOAT,
  "POST /api/parties/phieu-xoa/:pid/thuc-hien": PHIEU_XOA_DLCN,
  "POST /api/parties/phieu-xoa/:pid/tu-choi": PHIEU_XOA_DLCN,
  "POST /api/parties/anh-can-xoa/xoa": XOA_ANH_HET_GIU,
  "POST /api/parties/:id/merge/preview": CHI_DOC_CO_MA,
  "POST /api/ledger/adjustment-requests/:requestId/approve": SO_TIEN,
  "POST /api/ledger/adjustment-requests/:requestId/reject": SO_TIEN,
  "POST /api/ledger/adjustment-requests/:requestId/withdraw": SO_TIEN,
  "POST /api/ledger/adjustments": SO_TIEN,
  "POST /api/ledger/company-receipts/:receiptId/confirm": SO_TIEN,
  "POST /api/ledger/counterparty-receipts/:receiptId/confirm": SO_TIEN,
  "POST /api/ledger/phan-dinh": SO_TIEN,
  "POST /api/ledger/phan-dinh-cua-toi/:id/phan-hoi": SO_TIEN,
  "POST /api/ledger/phan-dinh/:id/doi-ben-chiu": SO_TIEN,
  "POST /api/ledger/phan-dinh/:id/ghi": SO_TIEN,
  "POST /api/ledger/phan-dinh/:id/huy": SO_TIEN,
  "POST /api/ledger/phan-dinh/:id/quyet": SO_TIEN,
  "POST /api/ledger/receipt-replacements": SO_TIEN,
  "POST /api/ledger/refunds": SO_TIEN,
  "POST /api/ledger/settlements": SO_TIEN,
  "POST /api/ledger/tu-ghi/:auditId/da-soat": SO_TIEN,
  "POST /api/orders/:id/coc/chi": SO_TIEN,
  "POST /api/orders/:id/coc/chuyen": SO_TIEN,
  "POST /api/orders/:id/coc/duyet": SO_TIEN,
  "POST /api/orders/:id/coc/duyet/:duyetId/huy": SO_TIEN,
  "POST /api/orders/:id/coc/hoan-ngoai": SO_TIEN,
  "POST /api/orders/:id/coc/hoan-ngoai/:ghiId/xac-nhan": SO_TIEN,
  "POST /api/orders/:id/khoan-nop": SO_TIEN,
  "POST /api/orders/:id/khoan-nop/:nopId/bien-lai/go": SO_TIEN,
  "POST /api/orders/:id/khoan-nop/:nopId/tu-choi": SO_TIEN,
  "POST /api/orders/:id/khoan-nop/:nopId/xac-nhan": SO_TIEN,
  "POST /api/orders/:id/nhap-ke-toan": SO_TIEN,
  "POST /api/orders/:id/payments/:receiptId/bien-lai/go": SO_TIEN,
  "POST /api/parties/:id/xoa": XOA,
  "POST /api/parties/:id/khoi-phuc": KHOI_PHUC,
  "POST /api/staff/:id/xoa": XOA,
  "POST /api/staff/:id/khoi-phuc": KHOI_PHUC,
};

/** @type {Record<string, { task: string; cong: string; ghiChu: string }>} */
export const CHUA_GAN_CONG_HO_SO = {
  // ---- Task 5 Bước 4: parties, staff, accounts, dang-ky, auth ----
  "PATCH /api/staff/:id": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "sửa tài khoản; kế hoạch Task 5 Bước 4: 410 thay vì 500 (xoa_tk_sua, xoa_tk_khong_mo_lai)" },
  "POST /api/staff": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "thân `partyId` — tạo tài khoản trên hồ sơ có sẵn (trigger chặn staff.party_id)" },
  "POST /api/staff/:id/mfa-reset": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "mở cửa sổ bật lại lớp hai — CSDL không chặn (sổ việc hoãn, Task 1 việc b)" },
  "POST /api/staff/:id/passkeys/remove-all": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "gỡ Face ID của tài khoản — sửa bản ghi đã xoá (ADR-0164 Đ4)" },
  "POST /api/staff/:id/reset-pin": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "đặt lại PIN — CSDL không chặn (sổ việc hoãn, Task 1 việc b)" },
  "POST /api/staff/:id/unlock": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "mở khoá đăng nhập của tài khoản — sửa bản ghi đã xoá (ADR-0164 Đ4)" },
  "PUT /api/staff/:id/permissions": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "đổi quyền của tài khoản (trigger chặn chèn stf_permission)" },
  "PUT /api/staff/:id/roles": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "đổi vai của tài khoản và hồ sơ của nó (trigger chặn chèn stf_permission, pty_party_role)" },
  "POST /api/dang-ky/phieu/:id/dat": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "thân mang hồ sơ có sẵn, người giới thiệu, tổ chức có sẵn (xoa_hs_sua_dk_registration)" },
  "POST /api/dang-ky/phieu/:id/duyet": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "hồ sơ khớp, người giới thiệu, tổ chức của phiếu; dùng lời mời (staff.party_id, quan hệ mới)" },
  "POST /api/dang-ky/phieu/:id/gui-lai-loi-moi": { task: "Task 5 Bước 4", cong: "tài khoản", ghiChu: "[mơ hồ] mở lại hạn đặt PIN và gửi lại thư cho tài khoản đã duyệt từ phiếu (Trọng tâm soát 1)" },
  "POST /api/dang-ky/phieu/:id/tu-choi": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "[mơ hồ] bỏ giữ lời mời của tổ chức (sổ việc hoãn, Task 1 việc b)" },
  "POST /api/dang-ky/phieu/:id/tu-choi-duyet": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "[mơ hồ] bỏ giữ lời mời của tổ chức (sổ việc hoãn, Task 1 việc b)" },
  "POST /api/dang-ky/phieu/gui": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "giữ chỗ lời mời của tổ chức (lm_giu_cho — sổ việc hoãn, Task 1 việc b)" },
  "POST /api/dang-ky/phieu/rut": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "[mơ hồ] bỏ giữ lời mời của tổ chức (sổ việc hoãn, Task 1 việc b; 0198: lm_bo_giu đi qua CSDL)" },
  "POST /api/parties/:id/contacts": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "liên hệ của hồ sơ (trigger chặn pty_contact_point)" },
  "POST /api/parties/:id/contacts/:cid/end": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "liên hệ của hồ sơ (trigger chặn pty_contact_point)" },
  "POST /api/parties/:id/documents": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "giấy tờ của hồ sơ (trigger chặn pty_person_document)" },
  "POST /api/parties/:id/documents/:did/correct": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "giấy tờ của hồ sơ (trigger chặn pty_person_document)" },
  "POST /api/parties/:id/documents/:did/renew": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "giấy tờ của hồ sơ (trigger chặn pty_person_document)" },
  "POST /api/parties/:id/documents/:did/reveal": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "xem đủ số giấy tờ của hồ sơ — đọc số riêng tư của bản ghi đã xoá, có nhật ký" },
  "POST /api/parties/:id/documents/:did/tep": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tệp giấy tờ; quyết xoá tệp tay đi qua CSDL theo miễn (c) — sổ việc hoãn soát Task 1, nhỏ 4" },
  "POST /api/parties/:id/merge": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "gộp hồ sơ: hai đầu (sổ việc hoãn Task 1 việc a — câu rõ thay vì 410 khi còn quan hệ)" },
  "POST /api/parties/:id/relationships": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "quan hệ giữa hai hồ sơ (trigger chặn pty_party_relationship, hai đầu)" },
  "POST /api/parties/:id/relationships/:rid/end": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "quan hệ giữa hai hồ sơ (trigger chặn pty_party_relationship, hai đầu)" },
  "POST /api/parties/:id/roles": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "vai của hồ sơ — P2-2 để nguyên vai để khôi phục y nguyên" },
  "POST /api/parties/:id/roles/:rid/end": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "vai của hồ sơ — P2-2 để nguyên vai để khôi phục y nguyên" },
  "POST /api/parties/:id/to-chuc/go-nguoi-quan-ly": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức (đường dẫn mang mã hồ sơ tổ chức): giao / gỡ người quản lý, gỡ thành viên, gửi lại thư; đóng yêu cầu đổi quản lý — sổ việc hoãn soát Task 1, nhỏ 5" },
  "POST /api/parties/:id/to-chuc/go-thanh-vien": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức (đường dẫn mang mã hồ sơ tổ chức): giao / gỡ người quản lý, gỡ thành viên, gửi lại thư; đóng yêu cầu đổi quản lý — sổ việc hoãn soát Task 1, nhỏ 5" },
  "POST /api/parties/:id/to-chuc/gui-lai-thu": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức (đường dẫn mang mã hồ sơ tổ chức): giao / gỡ người quản lý, gỡ thành viên, gửi lại thư; đóng yêu cầu đổi quản lý — sổ việc hoãn soát Task 1, nhỏ 5" },
  "POST /api/parties/:id/to-chuc/nguoi-quan-ly": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức (đường dẫn mang mã hồ sơ tổ chức): giao / gỡ người quản lý, gỡ thành viên, gửi lại thư; đóng yêu cầu đổi quản lý — sổ việc hoãn soát Task 1, nhỏ 5" },
  "POST /api/parties/xac-minh/:pid/chap-nhan": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "chấp nhận phiếu tự khai — ghi vào hồ sơ (decide_self_submission bị chặn ở CSDL)" },
  "POST /api/parties/xac-minh/:pid/tu-choi": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "từ chối phiếu tự khai của hồ sơ (decide_self_submission bị chặn ở CSDL)" },
  "POST /api/parties/xac-minh/:pid/xem-so": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "xem đủ số giấy tờ trên phiếu tự khai của hồ sơ" },
  "POST /api/to-chuc/:id/go-thanh-vien": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức của người gọi (đường dẫn mang mã hồ sơ tổ chức)" },
  "POST /api/to-chuc/:id/loi-moi": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức của người gọi (đường dẫn mang mã hồ sơ tổ chức)" },
  "POST /api/to-chuc/:id/loi-moi/:mid/huy": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "huỷ lời mời của tổ chức — CSDL không chặn (sổ việc hoãn, Task 1 việc b)" },
  "POST /api/to-chuc/:id/roi": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức của người gọi (đường dẫn mang mã hồ sơ tổ chức)" },
  "POST /api/to-chuc/:id/yeu-cau-chuyen": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức của người gọi (đường dẫn mang mã hồ sơ tổ chức)" },
  "POST /api/to-chuc/loi-moi/nhan": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "nhận lời mời vào tổ chức (lm_dung chèn quan hệ MEMBER_OF — trigger chặn)" },
  "PUT /api/parties/:id": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "sửa hồ sơ (xoa_hs_sua_pty_party chặn ở CSDL)" },
  "PUT /api/parties/:id/tai-khoan-nhan-tien": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tài khoản nhận tiền của hồ sơ (chỉ công ty chủ có — trigger bank_account_not_owner)" },
  "PUT /api/to-chuc/:id/che-do": { task: "Task 5 Bước 4", cong: "hồ sơ", ghiChu: "tổ chức của người gọi (đường dẫn mang mã hồ sơ tổ chức)" },
  // ---- Task 6 Bước 1: module khác ----
  "POST /api/orders/:id/payments": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] ghi lần thu có người thu là hồ sơ (sổ việc hoãn Task 1 việc c; nay 400 nhờ nhãn active)" },
  "POST /api/tra-sau/han-muc": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân `partyId` — hạn mức Trả sau (trigger chặn bil_credit_limit)" },
  "POST /api/tra-sau/han-muc/:partyId/ngung": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "ngưng hạn mức của một hồ sơ (đường dẫn mang mã hồ sơ)" },
  "POST /api/dispatch/han-muc-tu-choi/dat-lai": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] thân `partyId` hướng dẫn viên (nay 404 nhờ lọc active)" },
  "PUT /api/orders/:id/ban-hang": { task: "Task 6 Bước 1", cong: "tài khoản", ghiChu: "mời Bán hàng phụ trách (thân `staffId`; trigger chặn dsp_sales_invite)" },
  "PUT /api/orders/:id/handler": { task: "Task 6 Bước 1", cong: "tài khoản", ghiChu: "giao người phụ trách (thân `staffId`; trigger chặn dsp_assignment)" },
  "DELETE /api/feedback/admin/teams/:id/members/:staffId": { task: "Task 6 Bước 1", cong: "tài khoản", ghiChu: "[mơ hồ] gỡ thành viên nhóm hỗ trợ — P2-2 để nguyên tư cách để khôi phục y nguyên" },
  "PATCH /api/feedback/:id": { task: "Task 6 Bước 1", cong: "tài khoản", ghiChu: "giao phiếu cho người khác (thân assignee — sổ việc hoãn, Task 1 việc b)" },
  "PATCH /api/feedback/:id/xu-ly": { task: "Task 6 Bước 1", cong: "tài khoản", ghiChu: "giao phiếu cho người khác (thân assignee — sổ việc hoãn, Task 1 việc b)" },
  "PUT /api/feedback/admin/teams/:id/members/:staffId": { task: "Task 6 Bước 1", cong: "tài khoản", ghiChu: "[mơ hồ] thêm thành viên nhóm hỗ trợ (trigger chặn fbk_team_member)" },
  "POST /api/orders": { task: "Task 6 Bước 1", cong: "cả hai", ghiChu: "thân bookerPartyId (hồ sơ), handlerStaffId (tài khoản) — BOOKER_VALUE ra NULL (ruling 4)" },
  "POST /api/orders/:id/khoi-phuc": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] khôi phục đơn mà bên đặt / bên thay mặt đang ở Thùng rác — dòng sống trỏ hồ sơ đã xoá, CSDL không chặn" },
  "POST /api/orders/:id/thuong-mai/:serviceId": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân `nguoiBan.partyId` — ghi tay bên bán (trigger chặn ord_service_terms)" },
  "PUT /api/orders/:id": { task: "Task 6 Bước 1", cong: "cả hai", ghiChu: "sửa nháp: bookerPartyId, handlerStaffId, Bán hàng mời (ruling 4: BOOKER_VALUE)" },
  "PUT /api/orders/:id/booker": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "đổi bên đặt (xoa_hs_sua_orders chặn ở CSDL)" },
  "POST /api/pricing/chuong-trinh-phi-don": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "phạm vi theo đối tác (trigger chặn prc_transfer_fee_program_scope)" },
  "POST /api/pricing/cung-ung": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân supplierPartyId, sellerPartyId (trigger chặn prc_supply_term)" },
  "POST /api/pricing/ho-so/:id/muc-rieng": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "cấp riêng của một hồ sơ (đường dẫn mang mã hồ sơ; trigger chặn prc_party_tier)" },
  "POST /api/pricing/hoa-hong": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân targetPartyId — mức hoa hồng riêng (trigger chặn prc_commission_rule)" },
  "POST /api/pricing/hoa-hong/:id/doi": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chèn dòng mới mang target_party_id của dòng cũ" },
  "POST /api/pricing/hoa-hong/:id/sua": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chèn dòng mới mang target_party_id của dòng cũ" },
  "POST /api/pricing/muc-rieng/:id/doi": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chèn dòng cấp riêng mới mang party_id của dòng cũ" },
  "POST /api/pricing/muc-rieng/:id/sua": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chèn dòng cấp riêng mới mang party_id của dòng cũ" },
  "POST /api/van-chuyen/bang-gia": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân nhaXePartyId — giá thuê theo nhà xe (vc_* không trigger, ruling 1)" },
  "POST /api/van-chuyen/bang-gia/:id/ket-thuc": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] kết thúc giá thuê của nhà xe — nhà xe không bị chặn Xoá vì giá thuê (vc_* không trigger, ruling 1)" },
  "POST /api/van-chuyen/chuyen": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân taiXePartyId; chủ xe từ xe (vc_* không trigger, ruling 1)" },
  "POST /api/van-chuyen/chuyen/:id/chi-phi/chup-lai": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chi phí chuyến đã chạy, như chi-phi/dieu-chinh" },
  "POST /api/van-chuyen/chuyen/:id/chi-phi/dao": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chi phí chuyến đã chạy, như chi-phi/dieu-chinh" },
  "POST /api/van-chuyen/chuyen/:id/chi-phi/dieu-chinh": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chi phí chuyến đã chạy, bên nhận là nhà xe / tài xế có thể đã xoá (vc_* không trigger) — hay miễn sổ tiền?" },
  "POST /api/van-chuyen/chuyen/:id/chi-phi/gia-thoa-thuan": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "[mơ hồ] chi phí chuyến đã chạy, như chi-phi/dieu-chinh" },
  "POST /api/van-chuyen/chuyen/:id/phan-bo": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân nguoiDiKem — người đi kèm (vc_* không trigger, ruling 1)" },
  "POST /api/van-chuyen/xe": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân ownerPartyId — chủ xe (vc_* không trigger, ruling 1)" },
  "PUT /api/van-chuyen/chuyen/:id": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân taiXePartyId — đổi tài xế (vc_* không trigger, ruling 1)" },
  "PUT /api/van-chuyen/xe/:id": { task: "Task 6 Bước 1", cong: "hồ sơ", ghiChu: "thân ownerPartyId — đổi chủ xe (vc_* không trigger, ruling 1)" },
};

export const KHONG_CHAM_HO_SO = {
  "DELETE /api/account/passkeys/:id": TU_PHUC_VU,
  "DELETE /api/auth/xem-nhu-vai": TU_PHUC_VU,
  "POST /api/account/change-pin": TU_PHUC_VU,
  "POST /api/account/dung-thu-vai": TU_PHUC_VU,
  "POST /api/account/mfa/email/confirm": TU_PHUC_VU,
  "POST /api/account/mfa/email/start": TU_PHUC_VU,
  "POST /api/account/mfa/recovery/regenerate": TU_PHUC_VU,
  "POST /api/account/mfa/remove": TU_PHUC_VU,
  "POST /api/account/mfa/totp/confirm": TU_PHUC_VU,
  "POST /api/account/mfa/totp/start": TU_PHUC_VU,
  "POST /api/account/mfa/trusted/:id/forget": TU_PHUC_VU,
  "POST /api/account/mfa/trusted/forget-all": TU_PHUC_VU,
  "POST /api/account/passkeys": TU_PHUC_VU,
  "POST /api/account/passkeys/options": TU_PHUC_VU,
  "POST /api/account/passkeys/remove-all": TU_PHUC_VU,
  "POST /api/account/pin-by-passkey": TU_PHUC_VU,
  "POST /api/account/pin-by-passkey/options": TU_PHUC_VU,
  "POST /api/account/thong-bao/:id/da-hieu": TU_PHUC_VU,
  "POST /api/account/thong-bao/da-doc": TU_PHUC_VU,
  "POST /api/account/thong-bao/may": TU_PHUC_VU,
  "POST /api/account/thong-bao/may/huy": TU_PHUC_VU,
  "POST /api/auth/logout": TU_PHUC_VU,
  "POST /api/auth/xem-nhu-vai": TU_PHUC_VU,
  "POST /api/parties/cua-toi/dong-y": TU_PHUC_VU,
  "POST /api/parties/cua-toi/phieu": TU_PHUC_VU,
  "POST /api/parties/cua-toi/phieu-xoa": TU_PHUC_VU,
  "POST /api/parties/cua-toi/phieu-xoa/:pid/rut": TU_PHUC_VU,
  "POST /api/parties/cua-toi/phieu/:pid/rut": TU_PHUC_VU,
  "POST /api/tro-ly/hoi": TU_PHUC_VU,
  "POST /api/van-chuyen/ban": TU_PHUC_VU,
  "POST /api/van-chuyen/ban/:id/rut": TU_PHUC_VU,
  "PUT /api/account/thanh-duoi": TU_PHUC_VU,
  "PUT /api/staff/quyen-xoa-theo-vai": CONG_TAC_VAI,
  "POST /api/sessions/:id/revoke": PHIEN,
  "POST /api/auth/passkey/options": THU_THACH_FACE_ID,
  "POST /api/parties": TAO_HO_SO,
  "POST /api/dang-ky/ma": PHIEU_DANG_KY_CUA_TOI,
  "POST /api/dang-ky/phieu/tep": PHIEU_DANG_KY_CUA_TOI,
  "POST /api/dang-ky/xac-nhan": PHIEU_DANG_KY_CUA_TOI,
  "PUT /api/dang-ky/phieu": PHIEU_DANG_KY_CUA_TOI,
  "POST /api/dang-ky/phieu/:id/bo-sung": PHIEU_DANG_KY,
  "POST /api/dang-ky/phieu/:id/gui-lai-thu": PHIEU_DANG_KY,
  "POST /api/dang-ky/phieu/:id/ket-luan": PHIEU_DANG_KY,
  "POST /api/dang-ky/phieu/:id/tra-ve-xac-minh": PHIEU_DANG_KY,
  "POST /api/dang-ky/phieu/:id/xem-so": PHIEU_DANG_KY,
  "DELETE /api/catalog/:code/override": CAI_DAT,
  "PATCH /api/catalog/:code": CAI_DAT,
  "PATCH /api/catalog/dac-diem/:code": CAI_DAT,
  "PATCH /api/catalog/dac-diem/gia-tri/:code": CAI_DAT,
  "PATCH /api/catalog/groups/:code": CAI_DAT,
  "PATCH /api/pricing/loai-doi-tac/:code": CAI_DAT,
  "PATCH /api/pricing/muc-ta/:code": CAI_DAT,
  "POST /api/cai-dat/an-thong-tin-khach": CAI_DAT,
  "POST /api/cai-dat/ban-hang-phu-trach": CAI_DAT,
  "POST /api/cai-dat/bat-buoc-gio-don": CAI_DAT,
  "POST /api/cai-dat/chan-chua-gio-sat-ngay": CAI_DAT,
  "POST /api/cai-dat/giao-dien": CAI_DAT,
  "POST /api/cai-dat/giao-dien/khoi-phuc": CAI_DAT,
  "POST /api/cai-dat/hanh-khach-doi-tac": CAI_DAT,
  "POST /api/cai-dat/khong-can-gio-don": CAI_DAT,
  "POST /api/cai-dat/khung-gio-don": CAI_DAT,
  "POST /api/cai-dat/mien-du-ten-doi-tac": CAI_DAT,
  "POST /api/cai-dat/nhap-tay": CAI_DAT,
  "POST /api/cai-dat/noi-don-doi-tac": CAI_DAT,
  "POST /api/cai-dat/o-dat-coc-doi-tac": CAI_DAT,
  "POST /api/cai-dat/phi-don-bien-nhan": CAI_DAT,
  "POST /api/cai-dat/xac-nhan-don": CAI_DAT,
  "POST /api/catalog/:code/ack": CAI_DAT,
  "POST /api/catalog/co-ve": CAI_DAT,
  "POST /api/catalog/dac-diem": CAI_DAT,
  "POST /api/catalog/dac-diem/:code/gia-tri": CAI_DAT,
  "POST /api/catalog/gia-mua-vu": CAI_DAT,
  "POST /api/catalog/gia-mua-vu/:id/duyet": CAI_DAT,
  "POST /api/catalog/gia-mua-vu/:id/ket-thuc": CAI_DAT,
  "POST /api/catalog/gia-mua-vu/tran": CAI_DAT,
  "POST /api/catalog/groups": CAI_DAT,
  "POST /api/catalog/ngung-ban-ngay": CAI_DAT,
  "POST /api/catalog/ngung-ban-ngay/:id/ket-thuc": CAI_DAT,
  "POST /api/catalog/nguon-ve": CAI_DAT,
  "POST /api/catalog/so-ho-tro": CAI_DAT,
  "POST /api/catalog/sync": CAI_DAT,
  "POST /api/dang-ky/chinh-sach": CAI_DAT,
  "POST /api/dispatch/han-muc-tu-choi/chinh-sach": CAI_DAT,
  "POST /api/kenh-thu-doi-tac": CAI_DAT,
  "POST /api/location-zones": CAI_DAT,
  "POST /api/locations": CAI_DAT,
  "POST /api/parties/chinh-sach-rieng-tu": CAI_DAT,
  "POST /api/parties/document-types": CAI_DAT,
  "POST /api/parties/license-classes": CAI_DAT,
  "POST /api/pricing/cap-mac-dinh": CAI_DAT,
  "POST /api/pricing/chuong-trinh-phi-don/:id/ket-thuc": CAI_DAT,
  "POST /api/pricing/giam-phi-don": CAI_DAT,
  "POST /api/pricing/giam-phi-don/:id/ket-thuc": CAI_DAT,
  "POST /api/pricing/gioi-han-nhap": CAI_DAT,
  "POST /api/pricing/loai-doi-tac": CAI_DAT,
  "POST /api/pricing/loai-doi-tac/:code/bat": CAI_DAT,
  "POST /api/pricing/loai-doi-tac/:code/tat": CAI_DAT,
  "POST /api/pricing/luat-ban": CAI_DAT,
  "POST /api/pricing/luat-ban/:id/ket-thuc": CAI_DAT,
  "POST /api/pricing/muc-ta": CAI_DAT,
  "POST /api/pricing/muc-ta/:code/bat": CAI_DAT,
  "POST /api/pricing/muc-ta/:code/dong": CAI_DAT,
  "POST /api/pricing/muc-ta/:code/tat": CAI_DAT,
  "POST /api/pricing/muc-ta/gan": CAI_DAT,
  "POST /api/pricing/muc-ta/gan/:id/doi": CAI_DAT,
  "POST /api/pricing/muc-ta/gan/:id/ket-thuc": CAI_DAT,
  "POST /api/pricing/muc-ta/gan/:id/sua": CAI_DAT,
  "POST /api/pricing/phi-don": CAI_DAT,
  "POST /api/pricing/phi-don/:id/ket-thuc": CAI_DAT,
  "POST /api/pricing/phi-don/bat-dau-ap": CAI_DAT,
  "POST /api/tra-luc-checkin/dich-vu": CAI_DAT,
  "POST /api/tra-luc-checkin/dich-vu/go": CAI_DAT,
  "POST /api/tra-sau/dich-vu": CAI_DAT,
  "POST /api/tra-sau/dich-vu/go": CAI_DAT,
  "POST /api/tra-sau/muc-toi-da": CAI_DAT,
  "POST /api/tro-ly/cai-dat": CAI_DAT,
  "POST /api/tro-ly/loi-dan": CAI_DAT,
  "POST /api/tro-ly/ngu-canh": CAI_DAT,
  "POST /api/tro-ly/thu": CAI_DAT,
  "POST /api/tro-ly/thu-khoa": CAI_DAT,
  "POST /api/tro-ly/vai": CAI_DAT,
  "POST /api/van-chuyen/chinh-sach-dieu-phoi": CAI_DAT,
  "POST /api/van-chuyen/co-xe": CAI_DAT,
  "POST /api/van-chuyen/dieu-kien": CAI_DAT,
  "POST /api/van-chuyen/dieu-kien/:id/dong": CAI_DAT,
  "POST /api/van-chuyen/hang-bang": CAI_DAT,
  "POST /api/van-chuyen/loai-giay-to-xe": CAI_DAT,
  "POST /api/van-chuyen/ly-do": CAI_DAT,
  "POST /api/van-chuyen/mau-chang/:code": CAI_DAT,
  "POST /api/van-chuyen/moc-ra-lenh": CAI_DAT,
  "POST /api/van-chuyen/nguong-het-han": CAI_DAT,
  "POST /api/van-chuyen/tuyen": CAI_DAT,
  "PUT /api/catalog/:code/anh": CAI_DAT,
  "PUT /api/catalog/:code/chi-tiet": CAI_DAT,
  "PUT /api/catalog/:code/dac-diem/:attr": CAI_DAT,
  "PUT /api/catalog/:code/ngung-ban": CAI_DAT,
  "PUT /api/catalog/:code/transfer-rule": CAI_DAT,
  "PUT /api/catalog/group-assignments": CAI_DAT,
  "PUT /api/catalog/groups/:code/dac-diem/:attr": CAI_DAT,
  "PUT /api/giao-dien": CAI_DAT,
  "PUT /api/location-zones/:code": CAI_DAT,
  "PUT /api/locations/:id": CAI_DAT,
  "PUT /api/maintenance": CAI_DAT,
  "PUT /api/maintenance/content": CAI_DAT,
  "PUT /api/parties/document-types/:code": CAI_DAT,
  "PUT /api/parties/license-classes/:code": CAI_DAT,
  "PUT /api/sessions/policy": CAI_DAT,
  "PUT /api/tra-sau/goi-y/:cap": CAI_DAT,
  "PUT /api/tro-ly/bo-nao": CAI_DAT,
  "PUT /api/tro-ly/ngu-canh/:id": CAI_DAT,
  "PUT /api/van-chuyen/co-xe/:code": CAI_DAT,
  "PUT /api/van-chuyen/loai-giay-to-xe/:code": CAI_DAT,
  "PUT /api/van-chuyen/ly-do/:code": CAI_DAT,
  "PUT /api/van-chuyen/tuyen/:code": CAI_DAT,
  "PUT /api/ve/cai-dat": CAI_DAT,
  "POST /api/pricing/cung-ung/:id/dong": DONG_THOA_THUAN,
  "POST /api/pricing/hoa-hong/:id/dong": DONG_THOA_THUAN,
  "POST /api/pricing/muc-rieng/:id/ket-thuc": DONG_THOA_THUAN,
  "POST /api/anh-ban-giao/cho-xoa/chay-lai": DON_KHO,
  "POST /api/feedback/tep-cho-xoa/chay-lai": DON_KHO,
  "POST /api/ledger/bien-lai-cho-xoa/chay-lai": DON_KHO,
  "POST /api/parties/phieu-xoa/chay-lai": DON_KHO,
  "POST /api/parties/tep-cho-xoa/chay-lai": DON_KHO,
  "POST /api/sessions/an-danh-cu": DON_KHO,
  "POST /api/auth/session-ended": CHI_DOC,
  "POST /api/ledger/balances": CHI_DOC,
  "PATCH /api/feedback/admin/teams/:id": PHIEU_HO_TRO,
  "POST /api/feedback": PHIEU_HO_TRO,
  "POST /api/feedback/:id/claim": PHIEU_HO_TRO,
  "POST /api/feedback/:id/messages": PHIEU_HO_TRO,
  "POST /api/feedback/:id/tep/:tid/go": PHIEU_HO_TRO,
  "POST /api/feedback/:id/transfer": PHIEU_HO_TRO,
  "POST /api/feedback/admin/teams": PHIEU_HO_TRO,
  "POST /api/thong-bao": THONG_BAO,
  "POST /api/thong-bao/:id/thu-hoi": THONG_BAO,
  "POST /api/anh-ban-giao/anh/:anhId/an": TREN_DON,
  "POST /api/anh-ban-giao/anh/:anhId/xoa": TREN_DON,
  "POST /api/anh-ban-giao/don/:orderId": TREN_DON,
  "POST /api/orders/:id/ban-hang/nhan": TREN_DON,
  "POST /api/orders/:id/ban-hang/tu-choi": TREN_DON,
  "POST /api/orders/:id/cancel-reason": TREN_DON,
  "POST /api/orders/:id/chup-bu": TREN_DON,
  "POST /api/orders/:id/completed": TREN_DON,
  "POST /api/orders/:id/delivered": TREN_DON,
  "POST /api/orders/:id/gui-don": TREN_DON,
  "POST /api/orders/:id/gui-quan-ly": TREN_DON,
  "POST /api/orders/:id/gui-xac-nhan": TREN_DON,
  "POST /api/orders/:id/handler-cancel": TREN_DON,
  "POST /api/orders/:id/handler-money-edit": TREN_DON,
  "POST /api/orders/:id/handler-refuse": TREN_DON,
  "POST /api/orders/:id/legs": TREN_DON,
  "POST /api/orders/:id/legs/:legId/close": TREN_DON,
  "POST /api/orders/:id/legs/:legId/replace": TREN_DON,
  "POST /api/orders/:id/legs/:legId/short-notice": TREN_DON,
  "POST /api/orders/:id/money-edit": TREN_DON,
  "POST /api/orders/:id/passengers": TREN_DON,
  "POST /api/orders/:id/quyet-dinh": TREN_DON,
  "POST /api/orders/:id/rut-gui-quan-ly": TREN_DON,
  "POST /api/orders/:id/rut-xac-nhan": TREN_DON,
  "POST /api/orders/:id/status": TREN_DON,
  "POST /api/orders/:id/tra-lai": TREN_DON,
  "POST /api/tra-sau/don/:id/an-han": TREN_DON,
  "POST /api/van-chuyen/chang/:legId/bo-danh-dau-goi-bao": TREN_DON,
  "POST /api/van-chuyen/chang/:legId/da-goi-bao": TREN_DON,
  "POST /api/ve/cap": TREN_DON,
  "POST /api/ve/duong-dan": TREN_DON,
  "POST /api/ve/duong-dan/:id/thu-hoi": TREN_DON,
  "POST /api/ve/giao": TREN_DON,
  "PUT /api/orders/:id/legs/:legId": TREN_DON,
  "PUT /api/orders/:id/trip": TREN_DON,
  "POST /api/orders/:id/xoa": XOA_DON,
  "POST /api/van-chuyen/chuyen/:id/cap-nhat-diem": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/cap-nhat-khach": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/cho-chay-thieu-giay": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/cuu-ho": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/diem/:sid/da-toi": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/doi": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/huy": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/ket-thuc": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/ket-thuc-gian-doan": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/phan-bo/:aid/bao-huy": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/phan-bo/:aid/dieu-chinh": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/phan-bo/:aid/don": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/phan-bo/:aid/khach-huy": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/phan-bo/:aid/tra": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/phan-bo/:aid/vang": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/rut": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/them-diem": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/thu-hoi-xuat-ben": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/thu-tu": CHUYEN,
  "POST /api/van-chuyen/chuyen/:id/xuat-ben": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/de-nghi": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/diem/:sid/da-toi": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/hanh-khach": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/ket-thuc": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/ket-thuc-gian-doan": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/phan-bo/:aid/don": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/phan-bo/:aid/khach-huy": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/phan-bo/:aid/tra": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/phan-bo/:aid/vang": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/thu-tu": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/tu-choi": CHUYEN,
  "POST /api/van-chuyen/cuoc-cua-toi/:id/xuat-ben": CHUYEN,
  "POST /api/van-chuyen/de-nghi/:rid/bac": CHUYEN,
  "POST /api/van-chuyen/de-nghi/:rid/duyet": CHUYEN,
  "POST /api/van-chuyen/de-nghi/:rid/khong-nhan": CHUYEN,
  "POST /api/van-chuyen/de-nghi/:rid/nhan": CHUYEN,
  "POST /api/van-chuyen/de-nghi/:rid/rut": CHUYEN,
  "POST /api/van-chuyen/xe/:id/ban": XE,
  "POST /api/van-chuyen/xe/:id/ban/:bid/rut": XE,
  "POST /api/van-chuyen/xe/:id/giay-to": XE,
  "POST /api/van-chuyen/xe/:id/giay-to/:did/gia-han": XE,
  "POST /api/van-chuyen/xe/:id/giay-to/:did/sua-sai": XE,
  "POST /api/ve/huy-ve": VE,
  "POST /api/ve/lo": VE,
  "POST /api/ve/lo-da-huy/:veId/mo": VE,
  "POST /api/ve/lo/:id/bo": VE,
  "POST /api/ve/lo/:id/sua-ma-tour": VE,
  "POST /api/ve/lo/:id/ve": VE,
  "POST /api/ve/lo/:id/xac-nhan": VE,
  "POST /api/ve/quet": VE,
  "POST /api/ve/quet/:id/bo": VE,
  "POST /api/ledger/ky/:period/khoa": KHOA_KY,
};
