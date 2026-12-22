# 01 · Mô tả sản phẩm — HOLO Cleaning

> Phần mềm quản lý dịch vụ **vệ sinh tại nơi của khách**: nhà ở, căn hộ, văn phòng, công trình sau xây dựng, giặt sofa thảm nệm, lau kính. Một phiếu việc đi từ lúc khách đặt lịch, qua báo giá, điều phối đội đủ người, cấp dụng cụ và hóa chất, làm theo checklist, nghiệm thu, thu tiền, tới khiếu nại, làm lại và vệ sinh định kỳ. Miễn phí, mã nguồn mở (GPL-3.0-or-later).

## 1. Vấn đề

Cơ sở dịch vụ vệ sinh nhỏ thường điều phối bằng điện thoại, nhóm chat và trí nhớ:

- **Báo giá mỗi người một kiểu.** Lúc tính theo giờ, lúc theo m², lúc trọn gói; khách hỏi lại thì không ai nhớ đã báo bao nhiêu.
- **Lịch đội chồng chéo, thiếu người.** Việc tổng vệ sinh cần 3 người nhưng chỉ đi 2; một người bị hẹn hai nơi cùng giờ.
- **Dụng cụ, hóa chất mang đi không về.** Máy hút bụi, thang, cây lau kính nằm lại ở nhà khách; hóa chất dùng bao nhiêu không ai biết.
- **Làm sót việc.** Không có checklist, quên lau quạt trần, quên đổ rác; khách phát hiện lúc nghiệm thu.
- **Khách chưa hài lòng không được ghi nhận.** Làm lại, khiếu nại, bồi thường xử lý miệng, không biết nhân viên nào hay bị phàn nàn.
- **Giờ công, phụ cấp tính tay.** Đi lại, ăn trưa, làm ngoài giờ dựa vào lời kể.
- **Tiền nhân viên thu hộ thất lạc.** Cầm tiền mặt của khách, cuối ngày không đối chiếu được ai đang giữ bao nhiêu.
- **Quên khách định kỳ.** Văn phòng dọn hằng tuần, căn hộ tổng vệ sinh hằng tháng nhưng không ai nhắc, mất khách quen.

## 2. Giải pháp

```
Nhận yêu cầu → Hẹn lịch, phân đội đủ người → Cấp dụng cụ, hóa chất → Check-in: Khảo sát → Báo giá → Khách duyệt
  → Đang làm (checklist, ảnh trước sau) → Kiểm tra → Chờ nghiệm thu → Check-out, thu hồi dụng cụ
  → Nghiệm thu (chưa đạt thì làm lại), thu tiền → Khiếu nại, làm lại miễn phí, vệ sinh định kỳ
```

1. **Nhận yêu cầu trong một màn:** khách (tự nhận khách cũ theo số điện thoại), địa chỉ, khu vực, hạng mục vệ sinh, loại nơi làm, diện tích m², số người cần, loại vệ sinh, yêu cầu đặc biệt, ảnh hiện trạng, mức ưu tiên, giờ khách muốn, cọc gợi ý theo phần trăm.
2. **Bảng giá theo giờ, theo m² hoặc trọn gói**, có số tối thiểu; báo giá từng hạng mục, khách duyệt từng hạng mục; phát sinh là báo giá bổ sung.
3. **Lịch điều phối:** mỗi nhân viên một hàng theo giờ, phiếu chưa hẹn ở bên trái; bấm vào chỗ trống để hẹn. Phần mềm **gợi ý** người rảnh, đúng loại vệ sinh, đúng khu vực, ít việc; **chặn trùng lịch** có tính thời gian di chuyển; **cảnh báo thiếu người** khi đội ít hơn số người cần.
4. **Cấp và thu hồi dụng cụ, hóa chất theo phiếu:** biết dụng cụ nào đang ở đội nào; báo mất phải có lý do; hóa chất không trả coi như đã dùng và tính vào chi phí phiếu. Chưa thu hồi dụng cụ thì chưa nghiệm thu được.
5. **Checklist theo loại vệ sinh:** chép sẵn vào phiếu, đội tích từng việc trên điện thoại, bỏ qua phải ghi lý do; chưa xong thì chưa nghiệm thu được. Ảnh trước, trong, sau.
6. **Check-in, check-out:** tính phút công từng người trong đội, tiền giờ công theo đơn giá, **phụ cấp lượt và ngoài giờ**; trễ hẹn tô đỏ.
7. **Nghiệm thu có biên bản:** người ký, khách chấm sao, thu đủ số còn lại (VietQR). Khách chưa đạt thì bấm **làm lại**, phần mềm đếm số lần làm lại.
8. **Khiếu nại:** ghi loại và nội dung, xử lý bằng làm lại miễn phí (tự mở phiếu làm lại nối phiếu gốc), hoàn tiền, bồi thường hoặc bác bỏ.
9. **Tiền nhân viên thu hộ:** tiền mặt thu tại chỗ khách chưa vào két cho tới khi nộp đủ cuối ca.
10. **Khách định kỳ:** lịch theo N tuần hoặc N tháng; đến hạn thì tạo phiếu và hẹn lịch.
11. **Tiền công, thu chi, báo cáo:** m² đã làm và năng suất, tỷ lệ đạt ngay lần đầu, số lần làm lại, khiếu nại, điểm khách chấm, khách định kỳ, chi phí hóa chất, lãi từng phiếu; xuất Excel.
12. **Lưu vết:** mọi lần đổi trạng thái, đổi lịch, sửa giờ công, giảm giá, hủy, báo mất dụng cụ đều ghi người, thời điểm, lý do.

## 3. Hai cách chạy

| | Chạy trên máy | Chạy trên VPS |
|---|---|---|
| Cài đặt | Bộ cài Windows `CleaningHoloAI-Setup.exe` | Docker, xem `04-cai-dat-vps.md` |
| Dữ liệu | `%LOCALAPPDATA%\CleaningHoloAI\data` | Thư mục `/data` của container |
| Dùng nhiều máy | Bật chia sẻ mạng LAN | Truy cập qua tên miền, HTTPS; nhân viên mở trên điện thoại |

## 4. Ai dùng

| Vai trò | Việc chính |
|---|---|
| Chủ cơ sở | Mọi việc, cài đặt, tài khoản, chốt kỳ tiền công |
| Quản lý | Điều phối, sửa giá, giảm giá, hủy phiếu, kho, thu chi, báo cáo, khiếu nại |
| Tiếp nhận, điều phối | Nhận yêu cầu, hẹn lịch, phân đội, đổi lịch, ghi nhận khách duyệt, khiếu nại, nhận tiền nhân viên nộp, vệ sinh định kỳ |
| Nhân viên vệ sinh | Lịch của mình, check-in / check-out, tích checklist, chụp ảnh, nhận và trả dụng cụ, nghiệm thu, thu tiền tại chỗ khách |
| Thủ kho dụng cụ | Danh mục dụng cụ, hóa chất, nhập kho, kiểm kê, cấp và thu hồi theo phiếu |

## 5. Phạm vi

- **Bản 0.1 (đã làm):** toàn bộ vòng đời phiếu việc ở mục 2, điều phối và chống trùng lịch, thiếu người, giờ công, phụ cấp, checklist, cấp phát dụng cụ, hóa chất, nghiệm thu và làm lại, khiếu nại, tiền thu hộ, vệ sinh định kỳ, tiền công, thu chi, báo cáo, Excel, sao lưu, tiếng Việt và tiếng Anh.
- **Sau 0.1:** app nhân viên trên điện thoại (vị trí khi check-in, khách ký trên màn hình), bản đồ và tuyến đi, nhắn tin báo khách, hợp đồng vệ sinh trọn gói theo năm, nhiều chi nhánh, kho theo xe.
