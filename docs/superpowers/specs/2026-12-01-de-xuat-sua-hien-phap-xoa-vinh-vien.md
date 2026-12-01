# Đề xuất sửa Hiến pháp: ranh giới «xoá vĩnh viễn có tên» cho N5

> **Sửa sau vòng kiểm độc lập 2026-12-01** (người kiểm chỉ đọc, lần lưu `5b3c54eef`): bỏ phần sửa Hiến chương hệ thống 5.5, vì Hiến pháp 9.7 cho dự án lệch có chủ ý khỏi Hiến chương (6.2) khi chủ duyệt; sửa câu sai về tag của kho gốc (B.1); ghi rõ chỗ là cách hiểu của người soạn (B.2). Các sửa này chưa qua vòng kiểm thứ hai.

- **Ngày:** 2026-12-01. **Người soạn:** AI, phiên phụ Đợt 2 của tourdao-sales (vai soạn đề xuất; không phê chuẩn, không ghi vào kho luật gốc).
- **Trạng thái:** dự thảo. **Chưa ghi nhận ở kho luật gốc, nên chưa bắt đầu đếm 7 ngày** (Hiến pháp 9.2). Bước ghi nhận: mục B.2.
- **Lời chủ dự án (nguyên văn):**
  - 2026-12-01, sau khi được báo một lần rằng xoá hẳn dữ liệu đã dùng thật đang bị Hiến pháp chặn: *«ok cho xóa, trái hiến pháp nhưng đây quyết định cuối cùng. Toàn quyền sẽ cấp cho thành viên khác :"QUản trị, kế toán, quản lý bán hàng" được quyền xóa dữ liệu trong bảng điều khiển của toàn quyền, audittrail vẫn hoạt động để biết ai xóa gì, sau hành động xóa , dữ liệu ẩn đi hoàn toàn khỏi tất cả màn hiển thị của mọi vai tương ứng với quyền dữ liệu đó nhưng luôn hiển thị được ở màn của Toàn quyền (tức toàn quyền sẽ là người được permantly xóa sau đó với nút hành động cụ thể )»*.
  - Cùng ngày, chọn đường làm: *«Chọn cách 1, làm hai đợt , chia ra 2 phiên phụ làm song song»* (cách 1: Đợt 1 nút «Xoá» vào chỗ Toàn quyền giữ, làm ngay; Đợt 2 nút xoá vĩnh viễn, chờ Hiến pháp sửa xong).
- **Cách dùng tệp:** **Phần A** viết theo văn phong của kho luật gốc, không nhắc dự án nào, để chép nguyên vào `specs/inbox/` của kho đó. **Phần B** chỉ dành cho tourdao-sales, **không chép** sang kho gốc.
- **Quyết định kèm theo ở tourdao-sales:** [ADR-0239](../../adr/ADR-0239-toan-quyen-xoa-vinh-vien-tu-cho-cho.md) (proposed, chờ bản sửa này); Đợt 1 là ADR-0238 (phiên song song, chưa duyệt lúc soạn).

---

## Phần A. Đề xuất cho kho luật gốc (chép nguyên)

### A.1 Tóm tắt

Đề xuất thêm một ranh giới hẹp cho điều cấm N5: một dự án được khai đúng một lệnh xoá vĩnh viễn có tên cho dữ liệu đã phát hành, chỉ người giữ vai cao nhất được chạy, chỉ trên bản ghi đã được đưa ra khỏi sử dụng bằng một bước riêng trước đó, và không bao giờ xoá nhật ký, sổ ghi việc xoá hay phần mà nghĩa vụ pháp lý còn bắt giữ. Mọi đường xoá hay sửa quá khứ khác vẫn bị cấm như cũ. Hiến chương hệ thống không sửa: dự án nào dùng lệnh này khai lệch có chủ ý khỏi các điều liên quan của Hiến chương theo thủ tục 6.2 của Hiến chương, thủ tục mà Hiến pháp 9.7 cho phép riêng với Hiến chương.

### A.2 Điều khoản bị ảnh hưởng, lý do, tác động (Hiến pháp 9.1)

| Văn bản | Điều | Đổi gì | Hướng |
|---|---|---|---|
| Hiến pháp v4.1.0 | N5 | thêm phần Ranh giới, theo cách N9 đã có phần Ranh giới | nới |
| Hiến pháp v4.1.0 | 5.8 | câu hạng tuyệt đối trỏ tới phần Ranh giới của N5 | nới |

Không đổi: N5 phần còn lại, mọi điều cấm khác, Hiến chương hệ thống (kể cả 4.2a, 4.5, 5.5, 5.12, 5.14), Mô hình dữ liệu lõi.

Lý do: chủ một dự án đang chạy thật cần xoá hẳn dữ liệu không còn giá trị (dữ liệu thử, bản ghi lập nhầm) khỏi hệ thống thật, sau khi dữ liệu đó đã bị đưa ra khỏi mọi màn hình. Ẩn và ngưng đã có nhưng không thay được, vì chủ muốn dữ liệu mất hẳn. Hôm nay không có đường hợp lệ nào: một bản ghi quyết định hay ràng buộc cấp dự án không mở được (9.7), Nợ hiến pháp không áp cho hạng tuyệt đối (5.8).

Tác động: dự án nào khai lệnh này phải dựng đủ sáu điều kiện ở A.3 trước khi lệnh chạy trên dữ liệu thật, và khai lệch có chủ ý khỏi Hiến chương 5.5 (cùng 4.2a nếu lệnh chạm đối tượng đã qua mốc chốt) được chủ dự án duyệt. Dự án không khai thì không có gì đổi.

### A.3 Chữ đề xuất, nguyên văn

Hiến pháp, N5. Giữ nguyên câu đầu và hai gạch hiện có. Thêm một gạch thứ ba ngay sau gạch «Dấu hiệu vi phạm»:

> - *Ranh giới:* một dự án được khai, trong bản ghi quyết định của dự án, đúng một lệnh xoá vĩnh viễn có tên cho dữ liệu đã phát hành. Lệnh đó không tính là phá vỡ điều này khi đủ cả sáu điều kiện. (1) Chỉ người giữ vai cao nhất do chủ dự án chỉ định được chạy lệnh, xác nhận lại danh tính ngay trước mỗi lần chạy; tác nhân tự động và AI không được chạy. (2) Bản ghi bị xoá đã được đưa ra khỏi sử dụng trước đó bằng một bước riêng có nhật ký, và không còn dữ liệu đang dùng nào trỏ tới nó. (3) Nhật ký thao tác và sổ ghi việc xoá không bao giờ bị xoá hay sửa, kể cả bằng chính lệnh này; sổ ghi việc xoá ghi ai, lúc nào, lý do, loại và mã của bản ghi, số dòng đã xoá, không ghi nội dung đã xoá. (4) Sau khi xoá, dữ liệu còn lại vẫn đạt mọi bất biến đã tuyên bố: không có dòng mồ côi, sổ vẫn cân, mã định danh đã cấp không bao giờ được cấp lại; nơi nhật ký cần chỗ trỏ thì giữ lại một dòng gốc chỉ còn mã. (5) Không xoá phần mà nghĩa vụ pháp lý với bên ngoài còn bắt giữ (sổ, bút toán, chứng từ kế toán, thuế, hợp đồng) khi chưa hết thời hạn lưu giữ do người có chuyên môn xác nhận. (6) Dự án đã khôi phục thử thành công từ bản sao lưu ít nhất một lần trước khi lệnh chạy trên dữ liệu thật. Ngoài lệnh này, mọi đường xoá hay sửa quá khứ của dữ liệu đã phát hành vẫn bị cấm như cũ.

Hiến pháp, 5.8. Câu hạng tuyệt đối, hiện là:

> - **Hạng tuyệt đối (không bao giờ bẻ, kể cả chủ dự án):** N2, N3, N6, N8, N9, N10, và N5 áp trên dữ liệu đã phát hành. Đây là những lằn ranh mà vi phạm tạo ra thiệt hại không đảo ngược; quyền tối cao của con người không vượt khỏi chúng.

đổi thành:

> - **Hạng tuyệt đối (không bao giờ bẻ, kể cả chủ dự án):** N2, N3, N6, N8, N9, N10, và N5 áp trên dữ liệu đã phát hành; lệnh xoá vĩnh viễn có tên đủ điều kiện ở phần Ranh giới của N5 không phải là bẻ N5. Đây là những lằn ranh mà vi phạm tạo ra thiệt hại không đảo ngược; quyền tối cao của con người không vượt khỏi chúng.

Hiến chương hệ thống: không sửa chữ. Dự án dùng lệnh này ghi «lệch có chủ ý: điều 5.5, vì …» (và 4.2a nếu cần) trong bản ghi quyết định của mình, chủ dự án duyệt (Hiến chương 6.2, Hiến pháp 9.7).

### A.4 Phân loại và lịch (9.2, 9.3)

- Thay đổi lớn: nới một điều cấm. Hiến pháp v4.1.0 lên v5.0.0; tag kho mới do kho gốc đặt số. Hiến chương hệ thống giữ v1.1.0.
- 7 ngày cân nhắc kể từ ngày đề xuất được ghi nhận. Không có lý do khẩn cấp về an toàn hay bảo mật để rút ngắn.
- Ghi CHANGELOG trước khi có hiệu lực (9.6). Không hồi tố (9.5).

### A.5 Rủi ro mới do nới (9.4) và cách giảm

| Rủi ro | Giảm bằng |
|---|---|
| Mất dữ liệu không đảo ngược, kể cả do bấm nhầm | điều kiện (2): phải qua bước đưa ra khỏi sử dụng trước; điều kiện (6): đã diễn tập khôi phục; xem trước phần sẽ xoá (để bản ghi quyết định của dự án quy định) |
| Phiên của người giữ vai cao nhất bị chiếm, kẻ lạ xoá hàng loạt | điều kiện (1): xác nhận lại danh tính mỗi lần; chỉ xoá được thứ đã ở bước chờ; sổ ghi việc xoá không xoá được nên vẫn thấy dấu vết |
| Mất dấu «ai đã làm gì» | điều kiện (3): nhật ký và sổ ghi việc xoá không bao giờ bị xoá; điều kiện (4): giữ dòng gốc chỉ còn mã để nhật ký còn chỗ trỏ |
| Vi phạm nghĩa vụ lưu giữ sổ sách, chứng từ với cơ quan nhà nước | điều kiện (5) |
| Mã đã gửi ra ngoài (biên nhận, vé) bị cấp lại cho bản ghi khác | điều kiện (4) |
| Xói mòn: lần sau lại nới thêm «một chút» | đúng một lệnh có tên; câu cuối của phần Ranh giới giữ nguyên lệnh cấm cho mọi đường khác; mở rộng sang sổ hay chứng từ phải đi một lần sửa đổi lớn khác |

### A.6 Phương án đã loại

1. Giữ nguyên, chỉ cho ẩn hoặc ngưng. Loại vì trái quyết định cuối của chủ dự án.
2. Ghi thành Nợ hiến pháp. Loại vì 5.8 chỉ cho Nợ ở hạng có điều kiện; N5 trên dữ liệu đã phát hành thuộc hạng tuyệt đối.
3. Mở ngoại lệ ở ràng buộc cấp dự án hay bản ghi quyết định. Loại vì 9.7 cấm tầng dưới nới tầng trên.
4. Bỏ N5 trên dữ liệu đã phát hành khỏi hạng tuyệt đối. Loại vì quá rộng: mở mọi việc sửa quá khứ, không chỉ việc xoá.
5. Phát hành một bản sửa riêng trên một dòng luật cũ cho một dự án. Loại vì sinh hai nguồn sự thật cho cùng bộ luật (N7).
6. Cho xoá cả sổ, bút toán và chứng từ. Loại ở bản này vì chạm nghĩa vụ pháp lý và thêm Hiến chương 4.2a, 5.14; nếu cần thì là một lần sửa đổi lớn khác.
7. Sửa cả Hiến chương hệ thống 5.5 ở kho gốc thành một ngoại lệ có tên. Loại vì không cần: Hiến pháp 9.7 đã cho dự án lệch có chủ ý khỏi Hiến chương theo 6.2, có chủ dự án duyệt; sửa thêm 5.5 chỉ làm phần nới lớn hơn.

### A.7 Tiền lệ (dữ kiện, để chủ dự án đọc 9.4)

- Câu đầu của 9.4 nói nguyên tắc lõi và điều cấm «chỉ được phép siết chặt thêm, không được nới lỏng»; câu sau nói đề xuất làm yếu một điều cấm «phải vượt một ngưỡng cẩn trọng cao hơn nhiều». Hai câu đọc được theo hai cách. Người soạn không tự chọn cách đọc.
- Dòng 4.0.0 của CHANGELOG ghi, qua 9.4 «kèm rủi ro đã nêu», việc nới N3 (trỏ về vùng một chiều và bảng 7.1) và việc thu hẹp N9 (thêm phần Ranh giới); cả hai thuộc hạng tuyệt đối. Cùng dòng ghi chủ dự án duyệt tạm ngày 2026-09-26 và việc chốt có hiệu lực ngày 2026-10-03, sau 7 ngày.

### A.8 Điều chủ dự án chốt khi phê chuẩn

1. Cách đọc 9.4 cho lần này (tiền lệ ở A.7).
2. Giữ điều kiện (5) như trên. Nếu bỏ thì là phương án 6 ở A.6.

---

## Phần B. Riêng tourdao-sales (không chép sang kho gốc)

### B.1 Hiện trạng đã kiểm (2026-12-01)

- tourdao-sales ghim **Hiến pháp v2.3.0** chép từ dòng Core (`playbook/PIN-README.md`), không phải từ kho luật gốc. Ở bản đó, 5.8 cũng xếp N5 trên dữ liệu đã phát hành vào hạng tuyệt đối, nên bản ghim hiện tại chặn giống bản mới.
- Kho luật gốc: Hiến pháp **v4.1.0**, Hiến chương hệ thống **v1.1.0**. Tag mới nhất `v2.0.0` trỏ đúng commit cuối `8fae544` (2026-10-05) và đã chứa cả hai bản đó (`git rev-parse v2.0.0^{commit}` = HEAD; `git show v2.0.0:CONSTITUTION.md` ghi v4.1.0). `specs/inbox/` trống.
- Lộ trình nâng ghim ngày 2026-10-05 (`docs/superpowers/specs/2026-10-05-doi-chieu-bo-luat-v2.md` mục 6): **bước 4** (phiên hợp nhất luật thi hành ở kho gốc: đưa `FRAMEWORK.md`, cổng QA1, QA2, tiêu chí PQ lên kho gốc) **chưa làm**; **bước 5** (môi trường thử giống thật, Hiến pháp v4 N2 đòi trước khi nâng ghim) **chưa xong**.
- Bản Development (ADR-0162) **chưa dựng xong**: `wrangler.dev.jsonc` còn mã cơ sở dữ liệu toàn số 0, tức Task 7 của kế hoạch `docs/superpowers/plans/2026-11-04-ban-development-adr-0162.md` (chủ tạo tài nguyên) chưa làm. Theo `docs/HANDOFF-N1.md`, chủ đã tạo kho tệp của bản Development ngày 12/11.

### B.2 Ghi nhận ở đâu để bắt đầu đếm 7 ngày

`CLAUDE.md` của kho luật gốc mục 3: «spec mới vào specs/inbox/». Tiền lệ của bản 4.0.0 (A.7): chủ duyệt tạm, việc duyệt tạm được ghi ở kho gốc, 7 ngày sau tự thành chốt nếu chủ không rút lại. Hiến pháp 9.2 chỉ nói «kể từ khi đề xuất được ghi nhận», không định nghĩa «ghi nhận»; cách hiểu dưới đây là của người soạn, rút từ tiền lệ, **chưa có câu luật xác nhận**. Theo cách hiểu đó, ngày 0 là ngày **cả hai** điều sau có ở kho gốc:

1. Phần A của tệp này nằm trong `specs/inbox/` của kho luật gốc (một lần lưu ở kho đó).
2. Lời duyệt tạm của chủ, nguyên văn, ghi kèm (đầu tệp hoặc một phiếu quyết định như `archive/2026-09-26-phieu-quyet-dinh.md`).

Lưu ý từ cùng tiền lệ (`archive/2026-09-26-phieu-quyet-dinh.md`, đoạn về ngoại lệ): một thay đổi làm đổi chữ của nguyên tắc hay điều cấm so với bản đã ghi nhận là đề xuất mới, đồng hồ 7 ngày chạy lại. Vì vậy chữ ở A.3 nên được chủ đọc và chốt **trước** ngày 0.

Phiên này **không ghi** vào kho gốc (chủ chưa nêu nơi đó). Việc của chủ: mở một phiên đứng ở thư mục `Master-Project-Framework`, giao việc «chép Phần A của tệp đề xuất vào `specs/inbox/`, ghi lời duyệt tạm của tôi, lưu», rồi ghi ngày. Sớm nhất ngày thứ 7 sau đó thì chốt; sau chốt, phiên ở kho gốc ghi CHANGELOG, chép chữ đã duyệt vào ba văn bản (N9 phần Ranh giới cho phép) và gắn tag.

### B.3 Đường để luật đã sửa có hiệu lực cho tourdao-sales

Sửa ở kho gốc chưa đủ: luật chỉ áp cho tourdao-sales khi `playbook/` được nâng ghim lên tag chứa bản sửa. Cả hai phương án đều cần bản Development chạy thật trước khi nâng ghim (Hiến pháp v4 N2), và cần sàn 7 ngày ở B.2.

| Phương án | Làm gì | Được | Mất | Ước thời gian |
|---|---|---|---|---|
| **A (khuyến nghị)** | Một lần phát hành gộp ở kho gốc (tag mới): bản sửa này + phiên hợp nhất luật thi hành (bước 4) + việc sửa Hiến chương 5.12 về họ tên trong nhật ký mà chủ đã quyết 5/10 (mục 7 của bản đối chiếu, chưa làm); song song chủ dựng xong Development (Task 7); rồi nâng ghim một lần và rút Phần I `docs/ARCHITECTURE.md` theo Hiến chương chung (bước 6, 7) | đúng luật trọn vẹn; trả luôn món nợ nâng ghim treo từ 5/10; không mất công cụ nào | lâu nhất | sàn 7 ngày; tổng **ước 3–5 tuần, chưa kiểm** (bước 4 chưa ai ước) |
| B | Phát hành tag mới chỉ gồm bản sửa này, nâng ghim ngay khi chốt, bỏ qua bước 4 | nhanh hơn | `playbook/` mất `FRAMEWORK.md` mà `CLAUDE.md` trỏ tới ở nhiều chỗ, mất cổng QA1, QA2 và tiêu chí PQ; trái lời chủ 5/10 (làm bước 4 trước) | **ước 2–3 tuần, chưa kiểm** |

Cả hai đường, khi nâng ghim, các ngoại lệ riêng đang có của dự án với «không xoá cứng» (5.24 xoá theo yêu cầu chủ thể, `XOA_CUNG_NHAP` của đơn nháp) phải được khai lệch có chủ ý theo 6.2 như các chỗ lỏng khác ở mục 3.3 của bản đối chiếu.

Loại, mỗi dòng một lý do:
- Vá riêng dòng Core v2.3.0 cho tourdao-sales: CHANGELOG kho gốc ghi dòng Core «chấm dứt khi Core nâng ghim lên kho luật», tức kho gốc đã là nguồn duy nhất cho đường tiếp theo; vá dòng cũ là hai nguồn sự thật cho cùng bộ luật (N7).
- Mở ngoại lệ ở Phần I `docs/ARCHITECTURE.md` hay ADR mà không sửa Hiến pháp: tầng dự án không được nới Hiến pháp (9.7; thủ tục lệch có chủ ý chỉ áp cho Hiến chương, «không bao giờ áp cho hiến pháp»).
- Ghi Nợ hiến pháp: không áp cho hạng tuyệt đối (5.8).

### B.4 Phần I của Hiến chương dự án

Không cần điều mới. ADR-0239 ghi «lệch có chủ ý: điều 5.5 (và 4.2a khi đơn đã qua mốc chốt)», chủ duyệt cùng lúc duyệt ADR (Hiến chương hệ thống 6.2; Phần I 6.1 của dự án), và bảng thi hành cuối Phần I thêm dòng lệch đó. Câu «ngoại lệ có tên duy nhất» ở `CLAUDE.md` §7 phải sửa cùng lần thi công (tệp luật, chủ duyệt).

### B.5 Đối chiếu

- **Theo Oracle:** bất biến nằm sát nơi giữ dữ liệu (nguyên lý 3) và mọi thay đổi để lại vết kiểm toán (checklist vết kiểm toán). Theo hiểu biết của người soạn (chưa đối chiếu tài liệu Oracle), các bộ Oracle không cho xoá giao dịch đã ghi sổ; dữ liệu cũ chỉ được dọn bằng chương trình dọn có tên, theo chính sách lưu giữ, do quản trị chạy, có vết. Đề xuất đi đúng hướng đó: một lệnh có tên, không chạm sổ, sổ ghi việc xoá không xoá được.
- **Theo MWG:** T3 «kiểm soát bằng thiết kế, không bằng lòng tin»: giới hạn phải nằm ở luật và ở tầng lưu trữ, không ở lời hứa của người bấm; T5: mỗi việc có chủ rõ, ở đây là đúng một vai.
- **Kernel 18:** đề xuất luật không tự chạm tờ khai; ADR-0239 ghi các dòng chạm.
- **Chọn:** ranh giới hẹp có sáu điều kiện, không bỏ N5 khỏi hạng tuyệt đối, vì giữ được ý chống phá nền (nhật ký, sổ, mã, nghĩa vụ pháp lý) mà vẫn thi hành được quyết định cuối của chủ. Hợp quy mô: không thêm thành phần mới ngoài một sổ ghi việc xoá.

### B.6 Câu cần chủ trả lời (gom một lần; đánh số «Đợt 2 – câu …» để không lẫn với các câu của ADR-0238)

1. **Đợt 2 – câu 1. Bản ghi có tiền khi xoá vĩnh viễn.** (a) **Từ chối**, giữ điều kiện (5): đơn có tiền nằm mãi ở chỗ chờ, ẩn với mọi người trừ Toàn quyền (**khuyến nghị**, vì nghĩa vụ lưu giữ sổ sách chưa ai kiểm và cách này giữ phần nới nhỏ nhất). (b) Xoá phần không thuộc tiền, giữ đơn rút gọn cùng sổ: chỉ làm được sau khi kế toán hoặc luật sư xác nhận chứng từ không cần phần bị xoá. (c) Cho xoá cả tiền: phải bỏ điều kiện (5) ở A.3 và lệch thêm Hiến chương 4.2a, 5.14; rủi ro pháp lý kế toán, thuế.
2. **Đợt 2 – câu 2. Đường hiệu lực:** phương án A (**khuyến nghị**) hay B ở B.3.
