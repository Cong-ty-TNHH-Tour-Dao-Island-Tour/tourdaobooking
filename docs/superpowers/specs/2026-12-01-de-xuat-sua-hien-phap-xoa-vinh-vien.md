# Đề xuất sửa Hiến pháp và Hiến chương hệ thống: ranh giới «xoá vĩnh viễn có tên»

> **Hai vòng kiểm độc lập 2026-12-01** (người kiểm chỉ đọc). Vòng một trên lần lưu `5b3c54eef`: sửa câu sai về tag của kho gốc (B.1), ghi rõ «ngày 0» là cách hiểu của người soạn (B.2), và tạm bỏ phần sửa Hiến chương để đi đường lệch có chủ ý. Vòng hai trên `9f036f20d`: không thấy sai sự thật, nhưng chỉ ra đường lệch có chủ ý dựa vào một cách đọc còn tranh cãi giữa Hiến pháp 3.1 và 9.7, và vướng Hiến chương 6.4. Bản này **đưa lại phần sửa thẳng Hiến chương**, nay gồm cả 5.5 và 4.2a (A.3), sửa điều kiện (4) cho khớp việc giữ dòng gốc, và chuyển đường lệch xuống phương án đã loại (A.6 mục 7). Vòng ba trên `963e3ab2e`, chỉ đọc các đoạn đổi sau vòng hai: không thấy sai sự thật, Phần A chép sang kho gốc được; đã sửa theo đó điều kiện (4) cho khớp chữ Hiến chương 5.5 (giữ dòng gốc không điều kiện), A.2 «cho N5», A.4, A.6 mục 7 (đủ chữ 6.4, nhãn cách hiểu), A.7 (nêu hai cách đọc của 3.1 và 9.7). Vòng bốn trên `5e3b99afa`, chỉ đọc năm chỗ sửa đó: cả năm đạt, Phần A chép sang kho gốc được; theo hai điểm nhỏ của vòng này, A.6 mục 7 bỏ chữ «chỉ» (3.1 không có chữ đó) và A.7 trích thêm cụm «ngoại lệ duy nhất» của 9.7, để phần trình bày hai cách đọc trung tính.
>
> **Sửa nhãn 2026-12-02, sau lời duyệt tạm của chủ.** Bốn vòng trên đều đọc bản `main` trên máy của kho luật gốc, chậm 10 lần lưu so với GitHub, nên ghi nhầm Hiến chương hệ thống là v1.1.0; bản hiện hành trên GitHub là v2.0.0 (B.1). Lần sửa này chỉ đổi nhãn ở A.2 (v1.1.0 thành v2.0.0) và A.4 (v1.1.0 lên v2.0.0 thành v2.0.0 lên v3.0.0); chữ đề xuất ở A.3 và mọi chữ khác của Phần A giữ nguyên. Mọi câu trích của Phần A đã so lại với `origin/main` của kho gốc và đều có nguyên văn ở đó. Lần sửa này được giao một lượt kiểm hẹp riêng (nhãn phiên bản, câu trích so với bản GitHub, Phần A chỉ khác nhãn so với `407de1b02`).

- **Ngày:** 2026-12-01. **Người soạn:** AI, phiên phụ Đợt 2 của tourdao-sales (vai soạn đề xuất; không phê chuẩn, không ghi vào kho luật gốc).
- **Trạng thái:** chủ dự án **duyệt tạm Phần A ngày 2026-12-02** (nguyên văn ở dưới và ở B.6). **Chưa ghi nhận ở kho luật gốc, nên chưa bắt đầu đếm 7 ngày** (Hiến pháp 9.2). Bước ghi nhận: mục B.2.
- **Lời chủ dự án (nguyên văn):**
  - 2026-12-01, sau khi được báo một lần rằng xoá hẳn dữ liệu đã dùng thật đang bị Hiến pháp chặn: *«ok cho xóa, trái hiến pháp nhưng đây quyết định cuối cùng. Toàn quyền sẽ cấp cho thành viên khác :"QUản trị, kế toán, quản lý bán hàng" được quyền xóa dữ liệu trong bảng điều khiển của toàn quyền, audittrail vẫn hoạt động để biết ai xóa gì, sau hành động xóa , dữ liệu ẩn đi hoàn toàn khỏi tất cả màn hiển thị của mọi vai tương ứng với quyền dữ liệu đó nhưng luôn hiển thị được ở màn của Toàn quyền (tức toàn quyền sẽ là người được permantly xóa sau đó với nút hành động cụ thể )»*.
  - Cùng ngày, chọn đường làm: *«Chọn cách 1, làm hai đợt , chia ra 2 phiên phụ làm song song»* (cách 1: Đợt 1 nút «Xoá» vào chỗ Toàn quyền giữ, làm ngay; Đợt 2 nút xoá vĩnh viễn, chờ Hiến pháp sửa xong).
  - Cùng ngày, trả lời hai câu của Đợt 2 ở phiên gốc (phiên gốc chuyển nguyên văn): *«Đợt 2 theo khuyến nghị cả hai câu»*. Xem B.6.
  - 2026-12-02, duyệt tạm, gõ ở phiên điều phối (phiên gốc chuyển nguyên văn): *«Duyệt tạm Phần A đề xuất xoá vĩnh viễn, gồm A.8 mục 3; chốt sau 7 ngày nếu tôi không rút; cho ghi vào kho luật gốc.»* Xem B.6.
- **Cách dùng tệp:** **Phần A** viết theo văn phong của kho luật gốc, không nhắc dự án nào, để chép nguyên vào `specs/inbox/` của kho đó. **Phần B** chỉ dành cho tourdao-sales, **không chép** sang kho gốc.
- **Quyết định kèm theo ở tourdao-sales:** [ADR-0239](../../adr/ADR-0239-toan-quyen-xoa-vinh-vien-tu-cho-cho.md) (proposed, chờ bản sửa này); Đợt 1 là ADR-0238 (phiên song song, chưa duyệt lúc soạn).

---

## Phần A. Đề xuất cho kho luật gốc (chép nguyên)

### A.1 Tóm tắt

Đề xuất thêm một ranh giới hẹp cho điều cấm N5: một dự án được khai đúng một lệnh xoá vĩnh viễn có tên cho dữ liệu đã phát hành, chỉ người giữ vai cao nhất được chạy, chỉ trên bản ghi đã được đưa ra khỏi sử dụng bằng một bước riêng trước đó, và không bao giờ xoá nhật ký, sổ ghi việc xoá hay phần mà nghĩa vụ pháp lý còn bắt giữ. Hiến chương hệ thống 5.5 và 4.2a nhận một ngoại lệ có tên trỏ về đúng lệnh đó, để dự án không phải lệch khỏi Hiến chương. Mọi đường xoá hay sửa quá khứ khác vẫn bị cấm như cũ.

### A.2 Điều khoản bị ảnh hưởng, lý do, tác động (Hiến pháp 9.1)

| Văn bản | Điều | Đổi gì | Hướng |
|---|---|---|---|
| Hiến pháp v4.1.0 | N5 | thêm phần Ranh giới, theo cách N9 đã có phần Ranh giới | nới |
| Hiến pháp v4.1.0 | 5.8 | câu hạng tuyệt đối trỏ tới phần Ranh giới của N5 | nới |
| Hiến chương hệ thống v2.0.0 | 5.5 | thêm ngoại lệ có tên cho «không xoá cứng», «không xoá dây chuyền» và cho câu «không sửa và không xoá» của 4.2a | nới |
| Hiến chương hệ thống v2.0.0 | 4.2a | thêm một câu trỏ về ngoại lệ ở 5.5 | nới |

Không đổi: N5 phần còn lại, mọi điều cấm khác, Hiến chương 4.1, 4.2, 4.5, 5.1, 5.12, 5.14, Mô hình dữ liệu lõi.

Lý do: chủ một dự án đang chạy thật cần xoá hẳn dữ liệu không còn giá trị (dữ liệu thử, bản ghi lập nhầm) khỏi hệ thống thật, sau khi dữ liệu đó đã bị đưa ra khỏi mọi màn hình. Ẩn và ngưng đã có nhưng không thay được, vì chủ muốn dữ liệu mất hẳn. Hôm nay không có đường hợp lệ nào cho N5: một bản ghi quyết định hay ràng buộc cấp dự án không mở được (3.1, 9.7), Nợ hiến pháp không áp cho hạng tuyệt đối (5.8).

Tác động: dự án nào khai lệnh này phải dựng đủ sáu điều kiện ở A.3 trước khi lệnh chạy trên dữ liệu thật. Dự án không khai thì không có gì đổi. Dự án không phải khai lệch có chủ ý nào khỏi Hiến chương cho lệnh này.

### A.3 Chữ đề xuất, nguyên văn

Hiến pháp, N5. Giữ nguyên câu đầu và hai gạch hiện có. Thêm một gạch thứ ba ngay sau gạch «Dấu hiệu vi phạm»:

> - *Ranh giới:* một dự án được khai, trong bản ghi quyết định của dự án, đúng một lệnh xoá vĩnh viễn có tên cho dữ liệu đã phát hành. Lệnh đó không tính là phá vỡ điều này khi đủ cả sáu điều kiện. (1) Chỉ người giữ vai cao nhất do chủ dự án chỉ định được chạy lệnh, xác nhận lại danh tính ngay trước mỗi lần chạy; tác nhân tự động và AI không được chạy. (2) Bản ghi bị xoá đã được đưa ra khỏi sử dụng trước đó bằng một bước riêng có nhật ký, và không còn dữ liệu đang dùng nào trỏ tới nó. (3) Nhật ký thao tác và sổ ghi việc xoá không bao giờ bị xoá hay sửa, kể cả bằng chính lệnh này; sổ ghi việc xoá ghi ai, lúc nào, lý do, loại và mã của bản ghi, số dòng đã xoá, không ghi nội dung đã xoá. (4) Sau khi xoá, dữ liệu còn lại vẫn đạt mọi bất biến đã tuyên bố: không có dòng mồ côi, sổ vẫn cân, mã định danh đã cấp không bao giờ được cấp lại. Dòng gốc của bản ghi được giữ lại với mã, dấu đã xoá vĩnh viễn và thời điểm xoá, để nhật ký và sổ ghi việc xoá còn chỗ trỏ; mọi nội dung khác của dòng đó bị ghi rỗng. (5) Không xoá phần mà nghĩa vụ pháp lý với bên ngoài còn bắt giữ (sổ, bút toán, chứng từ kế toán, thuế, hợp đồng) khi chưa hết thời hạn lưu giữ do người có chuyên môn xác nhận. (6) Dự án đã khôi phục thử thành công từ bản sao lưu ít nhất một lần trước khi lệnh chạy trên dữ liệu thật. Ngoài lệnh này, mọi đường xoá hay sửa quá khứ của dữ liệu đã phát hành vẫn bị cấm như cũ.

Hiến pháp, 5.8. Câu hạng tuyệt đối, hiện là:

> - **Hạng tuyệt đối (không bao giờ bẻ, kể cả chủ dự án):** N2, N3, N6, N8, N9, N10, và N5 áp trên dữ liệu đã phát hành. Đây là những lằn ranh mà vi phạm tạo ra thiệt hại không đảo ngược; quyền tối cao của con người không vượt khỏi chúng.

đổi thành:

> - **Hạng tuyệt đối (không bao giờ bẻ, kể cả chủ dự án):** N2, N3, N6, N8, N9, N10, và N5 áp trên dữ liệu đã phát hành; lệnh xoá vĩnh viễn có tên đủ điều kiện ở phần Ranh giới của N5 không phải là bẻ N5. Đây là những lằn ranh mà vi phạm tạo ra thiệt hại không đảo ngược; quyền tối cao của con người không vượt khỏi chúng.

Hiến chương hệ thống, 5.5. Hiện là:

> 5.5 Chỉ-thêm và đảo; mọi dòng có dấu vết. Sổ, nhật ký và điều chỉnh là chỉ-thêm. Mọi dòng dữ liệu nghiệp vụ truy được ai tạo và lúc nào, bằng cột dấu vết trên chính dòng đó hoặc bằng liên kết một-một tới dòng nhật ký khi bản ghi quyết định đã chọn như vậy. Không xoá cứng: đóng hiệu lực hoặc đánh dấu ngưng. Không xoá dây chuyền. Dữ liệu cũ lệch điều này là nợ có tên, sửa khi được chạm.

Thêm ngay sau câu «Không xoá dây chuyền.»:

> Ngoại lệ có tên của hai câu trên, và của câu «không sửa và không xoá» ở 4.2a, là lệnh xoá vĩnh viễn theo phần Ranh giới của Hiến pháp N5, chỉ trên đối tượng không còn phần nào thuộc điều kiện (5) của phần đó. Lệnh đó, trong một lần ghi, tất cả hoặc không: xoá các dòng phụ thuộc thuộc riêng bản ghi theo danh sách khai sẵn, không bằng cơ chế xoá dây chuyền tự động; và ghi rỗng nội dung dòng gốc, chỉ giữ mã, dấu đã xoá vĩnh viễn và thời điểm xoá. Lệnh đó không bao giờ chạm sổ, nhật ký, điều chỉnh hay sổ ghi việc xoá, và không xoá con người đã từng có quan hệ làm việc hay đã từng là người thao tác trong nhật ký (4.5 giữ nguyên). Cơ chế chặn xoá và chặn sửa ở tầng lưu trữ (5.1) chỉ nhường cho đúng lệnh đó.

Hiến chương hệ thống, 4.2a. Hiện là:

> 4.2a Sửa sai theo mốc chốt. Mỗi nghiệp vụ tiền khai một mốc chốt trong bản ghi quyết định của nó (ví dụ: đã duyệt, đã gửi ra ngoài, kỳ đã khoá). Trước mốc chốt, đối tượng và chứng từ nháp được sửa, có nhật ký; dòng sổ đã ghi vẫn theo 5.5, tức là sửa bằng cách đảo dòng cũ và ghi dòng mới, không sửa tại chỗ. Sau mốc chốt, không sửa và không xoá; sai thì ghi dòng đảo hoặc dòng điều chỉnh trỏ về dòng sai.

Thêm vào cuối:

> Lệnh xoá vĩnh viễn nêu ở 5.5 là ngoại lệ có tên của câu «không sửa và không xoá» này, trong đúng giới hạn ghi ở đó.

### A.4 Phân loại và lịch (9.2, 9.3)

- Thay đổi lớn: nới một điều cấm (N5, cùng câu 5.8 trỏ tới nó) và hai điều của Hiến chương. Hiến pháp v4.1.0 lên v5.0.0; Hiến chương hệ thống v2.0.0 lên v3.0.0; tag kho mới do kho gốc đặt số.
- 7 ngày cân nhắc kể từ ngày đề xuất được ghi nhận, chạy chung cho cả hai văn bản. Không có lý do khẩn cấp về an toàn hay bảo mật để rút ngắn.
- Ghi CHANGELOG trước khi có hiệu lực (9.6). Không hồi tố (9.5).

### A.5 Rủi ro mới do nới (9.4) và cách giảm

| Rủi ro | Giảm bằng |
|---|---|
| Mất dữ liệu không đảo ngược, kể cả do bấm nhầm | điều kiện (2): phải qua bước đưa ra khỏi sử dụng trước; điều kiện (6): đã diễn tập khôi phục; xem trước phần sẽ xoá (để bản ghi quyết định của dự án quy định) |
| Phiên của người giữ vai cao nhất bị chiếm, kẻ lạ xoá hàng loạt | điều kiện (1): xác nhận lại danh tính mỗi lần; chỉ xoá được thứ đã ở bước chờ; sổ ghi việc xoá không xoá được nên vẫn thấy dấu vết |
| Mất dấu «ai đã làm gì» | điều kiện (3): nhật ký và sổ ghi việc xoá không bao giờ bị xoá; điều kiện (4): giữ dòng gốc để nhật ký còn chỗ trỏ |
| Vi phạm nghĩa vụ lưu giữ sổ sách, chứng từ với cơ quan nhà nước | điều kiện (5); ngoại lệ ở Hiến chương chỉ áp cho đối tượng không còn phần nào thuộc điều kiện (5) |
| Mã đã gửi ra ngoài (biên nhận, vé) bị cấp lại cho bản ghi khác | điều kiện (4) |
| Xói mòn: lần sau lại nới thêm «một chút» | đúng một lệnh có tên; câu cuối của phần Ranh giới giữ nguyên lệnh cấm cho mọi đường khác; mở rộng sang sổ hay chứng từ phải đi một lần sửa đổi lớn khác |

### A.6 Phương án đã loại

1. Giữ nguyên, chỉ cho ẩn hoặc ngưng. Loại vì trái quyết định cuối của chủ dự án.
2. Ghi thành Nợ hiến pháp. Loại vì 5.8 chỉ cho Nợ ở hạng có điều kiện; N5 trên dữ liệu đã phát hành thuộc hạng tuyệt đối.
3. Mở ngoại lệ ở ràng buộc cấp dự án hay bản ghi quyết định. Loại vì 3.1 và 9.7 cấm tầng dưới nới tầng trên.
4. Bỏ N5 trên dữ liệu đã phát hành khỏi hạng tuyệt đối. Loại vì quá rộng: mở mọi việc sửa quá khứ, không chỉ việc xoá.
5. Phát hành một bản sửa riêng trên một dòng luật cũ cho một dự án. Loại vì sinh hai nguồn sự thật cho cùng bộ luật (N7).
6. Cho xoá cả sổ, bút toán và chứng từ. Loại ở bản này vì chạm nghĩa vụ pháp lý và thêm Hiến chương 4.2, 5.14; nếu cần thì là một lần sửa đổi lớn khác.
7. Chỉ sửa Hiến pháp; Hiến chương giữ nguyên chữ, dự án dùng lệnh này khai lệch có chủ ý khỏi 5.5 và 4.2a theo 6.2. Loại vì hai lẽ. Thứ nhất, Hiến pháp 3.1 nói tầng dưới «thực sự cần nới» thì phải sửa tầng trên qua Điều 9 và nêu lệch có chủ ý cho trường hợp vì giới hạn nền tảng, còn 9.7 cho lệch khỏi Hiến chương «kể cả khi» vì giới hạn nền tảng; hai câu đọc được hai cách (A.7). Thứ hai, Hiến chương 6.4 coi chỗ dự án đang lệch là nợ có tên: không tạo thêm lệch cùng loại, sửa khi chạm vùng đó hoặc theo lịch; theo cách hiểu của người soạn, một món nợ phải trả không hợp với một lệnh thường trực chạy mỗi lần xoá. Sửa thẳng chữ của Hiến chương thì hợp lệ theo cả hai cách đọc và không tốn thêm ngày, vì đi cùng lần phát hành và cùng 7 ngày với phần sửa Hiến pháp.

### A.7 Tiền lệ và chỗ đọc hai cách (dữ kiện, để chủ dự án đọc 9.4)

- Câu đầu của 9.4 nói nguyên tắc lõi và điều cấm «chỉ được phép siết chặt thêm, không được nới lỏng»; câu sau nói đề xuất làm yếu một điều cấm «phải vượt một ngưỡng cẩn trọng cao hơn nhiều». Hai câu đọc được theo hai cách. Người soạn không tự chọn cách đọc.
- Dòng 4.0.0 của CHANGELOG ghi, qua 9.4 «kèm rủi ro đã nêu», việc nới N3 (trỏ về vùng một chiều và bảng 7.1) và việc thu hẹp N9 (thêm phần Ranh giới); cả hai thuộc hạng tuyệt đối. Cùng dòng ghi chủ dự án duyệt tạm ngày 2026-09-26 và việc chốt có hiệu lực ngày 2026-10-03, sau 7 ngày.
- Về lối lệch có chủ ý: 3.1 viết «nếu một tầng thực sự cần nới, đó là tín hiệu phải sửa tầng trên qua Điều 9» và chỉ nhắc lệch có chủ ý «vì giới hạn nền tảng»; 9.7 gọi thủ tục lệch có chủ ý của Hiến chương là «ngoại lệ duy nhất», cho một dự án được lệch khỏi Hiến chương theo thủ tục đó «kể cả khi lệch vì giới hạn nền tảng (3.1)», và nói «ngoại lệ này không bao giờ áp cho hiến pháp». PLAYBOOK bước 2b và POLICY_HIERARCHY chỉ nói tầng dưới «chỉ được siết thêm». Hai cách đọc: hẹp, lối lệch có chủ ý chỉ dành cho lệch vì giới hạn nền tảng, mọi việc nới khác phải sửa tầng trên; rộng, giới hạn nền tảng chỉ là một trường hợp, lệch theo hướng nới vì lý do khác cũng được khi chủ dự án duyệt. Đề xuất này không dựa vào cách đọc nào của các câu đó (A.6 mục 7).

### A.8 Điều chủ dự án chốt khi phê chuẩn

1. Cách đọc 9.4 cho lần này (tiền lệ ở A.7).
2. Giữ điều kiện (5) như trên. Nếu bỏ thì là phương án 6 ở A.6.
3. Đi đường sửa thẳng chữ Hiến chương 5.5 và 4.2a, thay cho đường lệch có chủ ý (A.6 mục 7).

---

## Phần B. Riêng tourdao-sales (không chép sang kho gốc)

### B.1 Hiện trạng đã kiểm (2026-12-01; kho luật gốc kiểm lại 2026-12-02)

- tourdao-sales ghim **Hiến pháp v2.3.0** chép từ dòng Core (`playbook/PIN-README.md`), không phải từ kho luật gốc. Ở bản đó, 5.8 cũng xếp N5 trên dữ liệu đã phát hành vào hạng tuyệt đối, nên bản ghim hiện tại chặn giống bản mới. 9.7 của v2.3.0 **không có** ngoại lệ cho Hiến chương; ở bản ghim, đường lệch có chủ ý duy nhất là Phần I 6.1 của `docs/ARCHITECTURE.md` (đã dùng cho `XOA_CUNG_NHAP`). Tiền lệ của dự án khi nới 5.5 là sửa chữ Phần I bằng một ngoại lệ có tên (5.24, ADR-0126), không phải khai lệch.
- Kho luật gốc, kiểm lại 2026-12-02 trên bản GitHub: `git ls-remote origin refs/heads/main` = `bcda65e`, bằng `origin/main` trên máy. Ở đó: Hiến pháp **v4.1.0**; Hiến chương hệ thống **v2.0.0** (hiệu lực 2026-10-12; nới 5.12 cho ghi họ tên người trong nhật ký; chữ 5.5, 4.2a, 6.2, 6.4 không đổi so với v1.1.0); phần hợp nhất luật thực thi (GOVERNANCE v1.4.0 khôi phục cổng QA1, QA2 và PQ1–PQ6; PLAYBOOK v1.2.0), gộp ngày 2026-10-06 (PR #3). Tag mới nhất vẫn là `v2.0.0` = `8fae544` (2026-10-05), chưa chứa các bản trên; CHANGELOG có dòng «v2.1.0 (tag kho, chờ chủ dự án gắn)» liệt kê chúng. `specs/inbox/` chỉ có `.gitkeep`.
- Bản `main` trên máy của kho gốc đứng ở `8fae544`, chậm 10 lần lưu. Bốn vòng kiểm ngày 2026-12-01 đọc bản chậm đó nên ghi nhầm Hiến chương là v1.1.0. Ngày 2026-12-02 đã so lại mọi câu trích của Phần A với `origin/main`: tất cả có nguyên văn ở đó; chỉ nhãn phiên bản Hiến chương ở A.2, A.4 phải sửa. Kiểm kho gốc về sau dùng `origin/main` hoặc `git ls-remote`, không dùng `main` trên máy.
- Lộ trình nâng ghim ngày 2026-10-05 (`docs/superpowers/specs/2026-10-05-doi-chieu-bo-luat-v2.md` mục 6, hồ sơ có ngày nên vẫn ghi «Chưa làm»): **bước 4** (phiên hợp nhất luật thực thi ở kho gốc) **đã gộp vào main kho gốc trên GitHub ngày 2026-10-06, chưa gắn tag**; việc sửa Hiến chương 5.12 về họ tên trong nhật ký cũng đã xong (v2.0.0). **Bước 5** (môi trường thử giống thật, Hiến pháp v4 N2 đòi trước khi nâng ghim) **chưa xong**.
- Bản Development (ADR-0162) **chưa dựng xong**: `wrangler.dev.jsonc` còn mã cơ sở dữ liệu toàn số 0, tức Task 7 của kế hoạch `docs/superpowers/plans/2026-11-04-ban-development-adr-0162.md` (chủ tạo tài nguyên) chưa làm. Theo `docs/HANDOFF-N1.md`, chủ đã tạo kho tệp của bản Development ngày 12/11.

### B.2 Ghi nhận ở đâu để bắt đầu đếm 7 ngày

`CLAUDE.md` của kho luật gốc mục 3: «spec mới vào specs/inbox/». Tiền lệ của bản 4.0.0 (A.7): chủ duyệt tạm, việc duyệt tạm được ghi ở kho gốc, 7 ngày sau tự thành chốt nếu chủ không rút lại. Hiến pháp 9.2 chỉ nói «kể từ khi đề xuất được ghi nhận», không định nghĩa «ghi nhận»; cách hiểu dưới đây là của người soạn, rút từ tiền lệ, **chưa có câu luật xác nhận**. Theo cách hiểu đó, ngày 0 là ngày **cả hai** điều sau có ở kho gốc:

1. Phần A của tệp này nằm trong `specs/inbox/` của kho luật gốc (một lần lưu ở kho đó).
2. Lời duyệt tạm của chủ, nguyên văn, ghi kèm (đầu tệp hoặc một phiếu quyết định như `archive/2026-09-26-phieu-quyet-dinh.md`).

Lưu ý từ cùng tiền lệ (`archive/2026-09-26-phieu-quyet-dinh.md`, đoạn về ngoại lệ): một thay đổi làm đổi chữ của nguyên tắc hay điều cấm so với bản đã ghi nhận là đề xuất mới, đồng hồ 7 ngày chạy lại. Vì vậy chữ ở A.3 nên được chủ đọc và chốt **trước** ngày 0.

Phiên này **không ghi** vào kho gốc. Chủ duyệt tạm và cho ghi vào kho gốc ngày 2026-12-02 (B.6); phiên điều phối mở một phiên đứng ở thư mục `Master-Project-Framework` để chép Phần A của tệp đề xuất vào `specs/inbox/`, ghi lời duyệt tạm nguyên văn, lưu, rồi ghi ngày. Phiên đó làm trên bản mới nhất từ GitHub, không trên `main` đang chậm của máy (B.1). Sớm nhất ngày thứ 7 sau đó thì chốt; sau chốt, phiên ở kho gốc ghi CHANGELOG, chép chữ đã duyệt vào các văn bản (N9 phần Ranh giới cho phép) và gắn tag.

### B.3 Đường để luật đã sửa có hiệu lực cho tourdao-sales

Sửa ở kho gốc chưa đủ: luật chỉ áp cho tourdao-sales khi `playbook/` được nâng ghim lên tag chứa bản sửa. Cả hai phương án đều cần bản Development chạy thật trước khi nâng ghim (Hiến pháp v4 N2), và cần sàn 7 ngày ở B.2. **Chủ chọn A ngày 2026-12-01** (B.6).

| Phương án | Làm gì | Được | Mất | Ước thời gian |
|---|---|---|---|---|
| **A (chủ đã chọn)** | Một lần phát hành gộp ở kho gốc (tag mới): bản sửa này + phần đã nằm trên main kho gốc mà chưa có tag (phiên hợp nhất luật thực thi ở bước 4, Hiến chương v2.0.0 với 5.12 về họ tên trong nhật ký; cả hai đã gộp trên GitHub từ tháng 10, B.1); song song chủ dựng xong Development (Task 7); rồi nâng ghim một lần và rút Phần I `docs/ARCHITECTURE.md` theo Hiến chương chung (bước 6, 7) | đúng luật trọn vẹn; trả luôn món nợ nâng ghim treo từ 5/10; không mất công cụ nào | lâu nhất | sàn 7 ngày; ngày 2026-12-01 ước 3–5 tuần khi tưởng bước 4 chưa làm; nay bước 4 và 5.12 đã xong trên GitHub nên **ngắn hơn, chưa ước lại** |
| B (không chọn) | Phát hành tag mới chỉ gồm bản sửa này, nâng ghim ngay khi chốt, bỏ qua bước 4 | nhanh hơn | `playbook/` mất `FRAMEWORK.md` mà `CLAUDE.md` trỏ tới ở nhiều chỗ, mất cổng QA1, QA2 và tiêu chí PQ; trái lời chủ 5/10 (làm bước 4 trước) | **ước 2–3 tuần, chưa kiểm** |

Ghi 2026-12-02: dòng B viết lúc tưởng bước 4 chưa làm; nay bước 4 đã nằm trên main kho gốc (B.1) nên cột «Mất» của B không còn đúng nguyên như trên. Không ước lại và không hỏi lại, vì chủ đã chọn A.

Khi nâng ghim, các ngoại lệ riêng đang có của dự án với «không xoá cứng» (5.24 xoá theo yêu cầu chủ thể, `XOA_CUNG_NHAP` của đơn nháp) phải được xử lý như các chỗ lỏng khác ở mục 3.3 của bản đối chiếu.

Loại, mỗi dòng một lý do:
- Vá riêng dòng Core v2.3.0 cho tourdao-sales: CHANGELOG kho gốc ghi dòng Core «chấm dứt khi Core nâng ghim lên kho luật», tức kho gốc đã là nguồn duy nhất cho đường tiếp theo; vá dòng cũ là hai nguồn sự thật cho cùng bộ luật (N7).
- Mở ngoại lệ ở Phần I `docs/ARCHITECTURE.md` hay ADR mà không sửa Hiến pháp: tầng dự án không được nới Hiến pháp (3.1, 9.7; thủ tục lệch có chủ ý chỉ áp cho Hiến chương, «không bao giờ áp cho hiến pháp»).
- Ghi Nợ hiến pháp: không áp cho hạng tuyệt đối (5.8).

### B.4 Phần I của Hiến chương dự án

Không cần điều mới và không cần khai lệch. Sau khi nâng ghim: nếu bước 7 của lộ trình đã rút Phần I thành «theo Hiến chương điều X» thì 5.5 và 4.2a của dự án tự theo ngoại lệ có tên ở A.3; nếu chưa rút thì Phần I 5.5 thêm một câu trỏ về ngoại lệ đó, cùng lần thi công ADR-0239 (tệp chuẩn tắc, chủ duyệt). Câu «ngoại lệ có tên duy nhất» ở `CLAUDE.md` §7 phải sửa cùng lần thi công (tệp luật, chủ duyệt).

### B.5 Đối chiếu

- **Theo Oracle:** bất biến nằm sát nơi giữ dữ liệu (nguyên lý 3) và mọi thay đổi để lại vết kiểm toán (checklist vết kiểm toán). Theo hiểu biết của người soạn (chưa đối chiếu tài liệu Oracle), các bộ Oracle không cho xoá giao dịch đã ghi sổ; dữ liệu cũ chỉ được dọn bằng chương trình dọn có tên, theo chính sách lưu giữ, do quản trị chạy, có vết. Đề xuất đi đúng hướng đó: một lệnh có tên, không chạm sổ, sổ ghi việc xoá không xoá được.
- **Theo MWG:** T3 «kiểm soát bằng thiết kế, không bằng lòng tin»: giới hạn phải nằm ở luật và ở tầng lưu trữ, không ở lời hứa của người bấm; T5: mỗi việc có chủ rõ, ở đây là đúng một vai.
- **Kernel 18:** đề xuất luật không tự chạm tờ khai; ADR-0239 ghi các dòng chạm.
- **Chọn:** ranh giới hẹp có sáu điều kiện cho N5, cộng ngoại lệ có tên viết thẳng vào Hiến chương 5.5 và 4.2a; không bỏ N5 khỏi hạng tuyệt đối và không dựa vào cách đọc còn tranh cãi của lối lệch có chủ ý. Giữ được ý chống phá nền (nhật ký, sổ, mã, nghĩa vụ pháp lý) mà vẫn thi hành được quyết định cuối của chủ. Hợp quy mô: không thêm thành phần mới ngoài một sổ ghi việc xoá.

### B.6 Câu đã hỏi chủ và trả lời (đánh số «Đợt 2 – câu …» để không lẫn với các câu của ADR-0238)

Chủ trả lời 2026-12-01 ở phiên gốc, phiên gốc chuyển nguyên văn: *«Đợt 2 theo khuyến nghị cả hai câu»*.

1. **Đợt 2 – câu 1. Bản ghi có tiền khi xoá vĩnh viễn.** **Chủ chọn (a): từ chối**, giữ điều kiện (5): đơn có tiền nằm mãi ở chỗ chờ, ẩn với mọi người trừ Toàn quyền. Hai phương án không chọn: (b) xoá phần không thuộc tiền, giữ đơn rút gọn cùng sổ, sau khi kế toán hoặc luật sư xác nhận; (c) cho xoá cả tiền, phải bỏ điều kiện (5) và sửa thêm Hiến chương 4.2, 5.14.
2. **Đợt 2 – câu 2. Đường hiệu lực.** **Chủ chọn phương án A** ở B.3.

Còn một điểm chủ xác nhận cùng lúc chốt chữ Phần A trước ngày 0, không phải câu hỏi riêng: A.8 mục 3 (đi đường sửa thẳng Hiến chương 5.5 và 4.2a). Câu trả lời 1/12 có trước điểm này nên không tính là đã xác nhận nó.

**Duyệt tạm 2026-12-02.** Chủ gõ ở phiên điều phối, phiên gốc chuyển nguyên văn: *«Duyệt tạm Phần A đề xuất xoá vĩnh viễn, gồm A.8 mục 3; chốt sau 7 ngày nếu tôi không rút; cho ghi vào kho luật gốc.»* Câu này xác nhận A.8 mục 3 và cho phép ghi vào kho gốc. Lời duyệt đọc trên Phần A của lần lưu `407de1b02`; lần sửa sau đó chỉ đổi nhãn phiên bản Hiến chương ở A.2 và A.4 (B.1), không đổi chữ đề xuất.
