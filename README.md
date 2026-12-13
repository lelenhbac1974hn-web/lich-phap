# Lịch Pháp

Lịch vạn niên âm dương cho người Việt: mỗi ngày là một tờ lịch có âm lịch, can chi, tiết khí, trực,
nhị thập bát tú, giờ hoàng đạo và sao tốt xấu theo **Ngọc Hạp Thông Thư**, kèm Nhắc việc và Ngày lặp lại.


**Bản chính thức:** https://lelenhbac1974hn-web.github.io/lich-phap/

Ứng dụng web tĩnh, không cần máy chủ, cài được lên màn hình điện thoại và chạy được khi mất mạng
sau lần mở đầu tiên. Dữ liệu nhắc việc chỉ lưu trong máy người dùng.

## Tính năng

| Thẻ | Nội dung |
|---|---|
| **Ngày** | Tờ lịch lật: vuốt trái hoặc lên sang ngày sau, vuốt phải hoặc xuống về ngày trước, mỗi hướng một kiểu lật. Lễ tết hiện trên tờ lịch; nhấn giữ biểu tượng lễ để đọc phong tục, món ăn, ca dao. Câu ca dao, tục ngữ mỗi ngày. |
| **Giờ** | Dải 12 giờ theo việc, đồng hồ nhỏ khi xem hôm nay, giờ hoàng đạo / hắc đạo, hướng Hỷ thần, Tài thần. |
| **Tháng** | Lịch tháng âm dương, tô màu ngày tốt xấu theo việc đang xem, đánh dấu lễ tết, ngày có nhắc. |
| **Luận giải** | Xét ngày theo việc (việc chung, động thổ · khởi công, ký kết hợp đồng, khai trương · bàn giao, xuất hành) bằng hai kiểu: **Cộng sao** (thang điểm) và **Theo sách** (quy tắc Ngọc Hạp Thông Thư: sáu ngày đại kỵ không sao nào cứu, ngày kiêng theo việc, hoàng đạo, trực, sao tốt xấu hợp việc ), trực, sao Ngọc Hạp của ngày, tra cứu 155 sao (nghĩa, nên, kỵ, cách an theo tháng). |
| **Nhắc** | *Nhắc việc*: gõ câu tự nhiên ("Họp giao ban 8h sáng mai", "Đi lễ chùa rằm tháng tới") — tự hiểu ngày, giờ, lặp lại, ưu tiên; xác nhận trước khi đánh dấu xong việc chưa tới hẹn. *Ngày lặp lại*: giỗ theo âm lịch, sinh nhật, kỷ niệm theo dương lịch ("Giỗ bố 20/10 âm, năm mất 2021"). Mỗi mục có biểu tượng vẽ sẵn (tự chọn theo nội dung hoặc chọn tay), sắp gần nhất lên đầu, chạm để xem ghi chú. |

**Lớp nâng cao** (mở bằng mã tác giả cấp riêng cho từng người, mục *Lớp nâng cao* trong menu): thêm việc **Cưới hỏi**
(Kim lâu cô dâu, năm hung niên, Tam tai, tháng Đại lợi, ngày xung tuổi, Châu đường, ngày Bất tương, ngày kỵ cưới gả) và
**Nhập trạch** (Tam tai, ngày xung tuổi gia chủ, ngày tốt nhập trạch; Kim lâu, Hoang ốc chỉ nhắc). Đây là khóa hiển thị:
mã chỉ lưu dạng băm SHA-256 (`ma-nang-cao.js`), dữ liệu luận vẫn nằm trong mã nguồn công khai.

Bấm logo 曆 ở góc trên để mở **menu**: Giao diện (theo máy · sáng · tối), Hướng dẫn sử dụng, Về chương trình, Căn cứ và tài liệu, Bản quyền. Lần mở đầu có **hướng dẫn 5 bước**
(xem lại trong menu khi bấm logo 曆). Giao diện **sáng / tối** theo máy hoặc chọn trong menu; ô chọn ngày hiện kiểu
ngày/tháng/năm kèm ngày âm. Từ 23 giờ (giờ Tý) lịch hiện ngày hôm sau theo can chi.

## Hai kiểu luận ngày

Ở mục **Luận giải** có nút chuyển **Cộng sao · Theo sách** (mặc định **Theo sách**); lịch tháng tô màu theo kiểu đang chọn.
Khi hai kiểu chênh nhau từ hai mức trở lên, thẻ phán định ghi thêm một dòng kiểu kia nói gì.

**Cộng sao** — chấm điểm nhanh: cộng cho hoàng đạo, trực tốt, nhị thập bát tú tốt, sao tốt; trừ cho
hắc đạo, sao xấu, Tam nương, Nguyệt kỵ, Dương công kỵ. Tổng điểm quy ra 5 mức (Rất xấu → Rất tốt).
Sáu ngày đại kỵ của sách (mục 1 dưới đây) luôn là *Rất xấu*, như kiểu Theo sách.

**Theo sách** — xét đúng thứ tự *Ngọc Hạp Thông Thư* dạy (số trang sách giữ trong dữ liệu để rà soát, không hiện trên màn hình):

1. **Sáu ngày đại kỵ** — Thụ tử, Sát chủ, Tam nương, Nguyệt kỵ, Dương công kỵ, ngày con nước: sách
   dạy sao tốt không cứu được (tr.9) → *Rất xấu*.
2. **Ngày kiêng** — ngày kiêng mọi việc (Thiên cương, Đại hao – Tử khí – Quan phù, Tiểu hồng sa, Tứ ly,
   Tứ tuyệt, Thập ác đại bại…) và ngày kiêng riêng của việc đang chọn (động thổ: Vãng vong, Thổ cấm,
   Thiên hoả, Địa hoả, Nguyệt phá, Lỗ ban sát…; xuất hành: Không vong bốn mùa…) → *Xấu* hoặc *Rất xấu*.
3. **Điều tốt** — ngày hoàng đạo (tr.45–47), trực tốt (Kiến, Mãn, Bình, Định, Chấp, Thành — tr.153–154),
   sao tốt hợp việc (đọc phần "nên" của từng sao), quy tắc tốt theo việc (Tạo ốc, Lộc mã, Thiên thành,
   Thiên quan, Sinh khí…). Giải thần giải được sao xấu (tr.9, 153); sao xấu nhẹ (tr.11) được sao tốt gánh đỡ.

Theo sách thì khắt khe: khoảng 60% số ngày trong năm là ngày kiêng cho việc chung — đúng như lời sách.
Ba mức khi không phạm kiêng (Bình thường, Tốt, Rất tốt) là cách chia của chương trình. Các quy tắc theo
tuổi người, theo giờ, cưới hỏi, an táng có trong cơ sở tri thức (148 quy tắc) nhưng chưa đưa vào luận ngày.

## Căn cứ lịch pháp

- Âm lịch tính theo thuật toán thiên văn của **Hồ Ngọc Đức**, múi giờ Việt Nam (GMT+7): điểm sóc,
  trung khí, tháng nhuận, tháng đủ / thiếu, can chi năm – tháng – ngày – giờ, 24 tiết khí, trực.

## Căn cứ xem sao

- Sao tốt xấu an theo bảng 12 tháng trong sách **Ngọc Hạp Thông Thư** (bản dịch Việt); không trộn
  với hệ xem ngày khác. Mỗi sao trong ứng dụng ghi *Đã đối chiếu Ngọc Hạp* (hai sách trở lên khớp
  nhau; khi các sách khác nhau thì theo đa số) hoặc *Theo Ngọc Hạp Thông Thư (một nguồn)*.
- Sao không có bảng an hay quy tắc tính trong sách nào thì loại khỏi chương trình; ô sách để trống thì không an.
- **Tháng an sao:** sao Ngọc Hạp và thần ngày tra theo tháng âm; trực, Tứ ly, Tứ tuyệt theo tiết khí. Tháng nhuận:
  15 ngày đầu theo tháng trước, từ ngày 16 theo tháng sau (*Ngọc Hạp Chánh Tông* tr.90).
- **Dương công kỵ** (tháng 2 ngày 11, tháng 7 ngày 1 và 29) và **Thập ác đại bại** theo bản chữ Hán và *Chánh Tông*,
  nơi bản dịch Thông Thư in lệch.
- Bảng an sao đối chiếu thêm với hai bản gốc: bản khắc chữ Hán **Tăng bổ tuyển trạch thông thư quảng Ngọc hạp ký** và bản Hán Nôm **"Ngọc hạp toản yếu thông dụng"** (1926); ô nào bản dịch in thiếu hoặc vỡ bảng được bổ sung, sửa theo bản gốc.

## Tài liệu tham khảo

1. *Ngọc Hạp Thông Thư* — bảng an sao 12 tháng, sao tốt, sao xấu, ngày kỵ.
2. *Tăng bổ tuyển trạch thông thư quảng Ngọc hạp ký* (bản khắc chữ Hán) — bảng sao 12 tháng.
3. *Ngọc Hạp Chánh Tông* (Viên Tài Hà Tấn Phát) — cưới gả, làm nhà, quy tắc tháng nhuận.
4. *Ngọc hạp toản yếu thông dụng* (Hán Nôm, 1926) — bảng an sao, tên sao chữ Hán.
5. Hồ Ngọc Đức, *Thuật toán tính âm lịch* — phần lịch pháp.
6. Ca dao, tục ngữ Việt Nam — câu in trên tờ lịch.

## Cài lên điện thoại

- **iPhone (Safari):** mở địa chỉ trên → nút Chia sẻ → *Thêm vào MH chính*.
- **Android (Chrome):** mở địa chỉ trên → menu ⋮ → *Thêm vào màn hình chính* / *Cài đặt ứng dụng*.

## Cấu trúc

| Tệp | Vai trò |
|---|---|
| `index.html`, `style.css` | Giao diện |
| `lich-phap.js` | Lõi lịch pháp, danh sách sao dùng để luận ngày, lễ tết, ca dao |
| `ngoc-hap.js` | Cơ sở dữ liệu 155 sao Ngọc Hạp (nghĩa, nên, kỵ, bảng an 12 tháng) — nguồn duy nhất của bảng an sao |
| `luan-giai.js` | 72 quy tắc luận ngày rút từ chương luận giải Ngọc Hạp Thông Thư (sinh tự động) |
| `luan-sach.js` | Bộ máy "Luận theo sách" |
| `le-tet.js` | Thiệp lễ tết (phong tục, món ăn, hiệu ứng) |
| `bieu-tuong.js` | Bộ biểu tượng vẽ nét cho Nhắc việc và Ngày lặp lại |
| `ui-chung.js` | Giao diện — phần dùng chung: hằng, tiện ích, trạng thái, chuyển mục, chiều cao màn hình |
| `ui-to-lich.js` | Tờ lịch, lễ tết, hiệu ứng lật, vuốt, cảnh theo mùa |
| `ui-gio-thang.js` | Thẻ phán định (Cộng sao / Theo sách), dải 12 giờ, trực · thần · tú, lịch tháng |
| `ui-sao.js` | Sao Ngọc Hạp của ngày, thẻ sao, tra cứu, trang Giới thiệu |
| `ui-nhac.js` | Nhắc việc, Ngày lặp lại, hiểu câu tiếng Việt |
| `ui-nang-cao.js`, `ma-nang-cao.js` | Lớp nâng cao: mở khóa bằng mã, ô năm sinh, cưới hỏi và nhập trạch theo tuổi |
| `ui-khoi-dong.js` | Vẽ lại, sự kiện chung, khởi động |
| `sw.js`, `manifest.json` | Chạy ngoại tuyến, cài như ứng dụng |

Xem ngày là tham khảo văn hoá truyền thống, không thay cho quyết định của người dùng.

## Bản quyền

© 2026 Lê Lệnh Bắc. Bảo lưu mọi quyền — xem tệp [LICENSE](LICENSE).

Lịch Pháp được tặng **miễn phí** cho mọi người. Bản chính thức duy nhất:
https://lelenhbac1974hn-web.github.io/lich-phap/ — nếu bạn phải trả tiền cho ứng dụng này, đó là bản sao trái phép.

- **Được:** dùng ứng dụng, cài lên điện thoại, chia sẻ đường dẫn, xem mã nguồn để học hỏi.
- **Không được** (khi chưa có đồng ý bằng văn bản của tác giả): đưa lên App Store, Google Play hay bất kỳ
  chợ ứng dụng nào; bán, thu phí, gắn quảng cáo; phát hành lại dưới tên hoặc địa chỉ khác; dùng mã,
  cơ sở dữ liệu sao, hình ảnh trong sản phẩm khác.

Phông chữ Be Vietnam Pro và Bodoni Moda theo giấy phép SIL OFL 1.1.

*This repository is source-available, not open source. Publishing this app or any derivative on any
app store, or any commercial use, is prohibited without the author's written permission. See LICENSE.*

## Cập nhật v1.46.0

Mở Menu → Nhắc tự động để bật nhắc rằm, mồng Một và xung tuổi. Các dòng nhắc hiện trên lịch. Nhắc việc có thể hiện thông báo khi ứng dụng đang chạy và đã được cấp quyền. Thời tiết chỉ xin vị trí sau khi bật, làm tròn tới 0,1 độ trước khi gửi tới Open-Meteo.

Ngày dân sự dùng đồng hồ của thiết bị. Âm lịch tính theo UTC+7. Khi xem hôm nay từ 23 giờ, mục Giờ chuyển ngày Can Chi; nhắc xung tuổi trên tờ lịch vẫn tính theo ngày dân sự. Người sinh trước Tết cần nhập năm âm lịch tương ứng.

Nhắc → Xuất ra tệp tạo JSON phiên 3 chứa việc, ngày lặp lại, nhắc rằm và năm sinh. Cất bản sao ở nơi riêng. Nhập từ tệp cho xem số mục thêm, mục trùng và các thiết lập sẽ áp dụng trước khi xác nhận. Tệp phiên 2 hoặc mảng nhắc cũ giữ thiết lập hiện tại. Khôi phục ghi cả bộ trong một lần.

`thoi-gian.js` xác định ngày dân sự và ngày Can Chi. `luan-gio.js` chấm giờ theo bảng `gio-phep.js`. `nhac-tu-dong.js` lập lời nhắc trên lịch. `kho-nhac.js` đọc dữ liệu cũ và lưu nguyên bộ. `worker.in` và `python tao_cache.py` tạo service worker từ mã băm tài nguyên. Khi đã tải đủ bản mới, đóng các cửa sổ Lịch Pháp rồi mở lại để chuyển phiên bản.

## Cập nhật v1.47.0

- Trong **Nhắc việc**, gõ “Họp giao ban 8h sáng mai”. Kiểm tra ngày và giờ hiện dưới câu vừa gõ. Ô đã chỉnh bằng tay được ưu tiên. Chọn giờ đến từng phút rồi nhập số phút báo trước từ 0 đến 1.440. Để 0 để báo đúng giờ. Cần để ứng dụng hoạt động. Trình duyệt có thể tạm dừng khi chạy nền.
- Trong **Ngày lặp lại**, chọn loại, chạm ngày để gõ ngày và tháng hoặc chọn trên lưới. Nhập số ngày nhắc trước từ 0 đến 60. Ví dụ “Giỗ bố 20/10 âm, năm mất 2021 nhắc trước 2 ngày”. Có thể mở phần bên dưới để chọn biểu tượng hoặc ghi chú.
- Chạm một dòng để mở chi tiết. **Nhắc tự động** và **Sao lưu và nhập** ở ngay đầu thẻ Nhắc. Nhập năm sinh rồi nhấn Enter để lưu. Đổi tùy chọn nhắc rằm vẫn giữ năm đang nhập.
- Chạm tiêu đề tháng để chọn ngày. Trong **Tìm ngày**, chọn **Chọn khoảng ngày** để tìm trong 1 đến 366 ngày, tính cả hai đầu. Chạm dòng kết quả để mở tờ lịch.
