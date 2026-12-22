# 02 · Đặc tả nghiệp vụ và kỹ thuật — HOLO Cleaning

Dịch vụ **vệ sinh tại nơi của khách**: nhà ở, căn hộ, văn phòng, công trình sau xây dựng, giặt sofa thảm nệm, lau kính. Đội nhân viên vệ sinh đi đến địa chỉ của khách theo lịch hẹn; phần mềm báo giá theo giờ, theo m² hoặc trọn gói, điều phối đủ người và chống trùng lịch, cấp và thu hồi dụng cụ, hóa chất, ghi checklist và ảnh trước sau, nghiệm thu (chưa đạt thì làm lại), khiếu nại, giờ công và phụ cấp, khách định kỳ.

Tiền lưu **số nguyên đồng**. Thời gian lưu **mili-giây UTC**, hiển thị theo giờ máy; ngày của phiếu, lượt hẹn, khoản thu và kỳ tiền công tính theo múi giờ của cơ sở trong Cài đặt. Máy chủ luôn tự tính lại tiền và giờ công (không tin số do giao diện gửi lên). Test đặt tên theo mã quy tắc (`tests/jobs.test.ts`, `tests/dispatch.test.ts`, `tests/cleaning.test.ts`, `tests/api.test.ts`).

---

## 1. Quy trình nghiệp vụ

```
Nhận yêu cầu → Hẹn lịch (lượt đến, đủ người) → Cấp dụng cụ, hóa chất → Check-in: Khảo sát → Báo giá → Khách duyệt
   → Đang làm (checklist, ảnh trước sau) ⇄ Kiểm tra → Chờ nghiệm thu → Check-out → Thu hồi dụng cụ
   → Nghiệm thu, thu tiền, khách chấm sao → Đã nghiệm thu → (khiếu nại, làm lại miễn phí, vệ sinh định kỳ)
       khách chưa đạt lúc nghiệm thu → Làm lại (về Đang làm, đếm số lần làm lại) (BR-42)
       khách thôi làm / không làm được → Chờ nghiệm thu, thu phí khảo sát (BR-10)
       mọi trạng thái chưa nghiệm thu: Hủy (BR-20)
```

| Trạng thái (`status`) | Nghĩa |
|---|---|
| `new` Mới nhận | Vừa nhận yêu cầu, chưa có lượt hẹn |
| `scheduled` Đã hẹn lịch | Có lượt đến đã hẹn, đội chưa tới |
| `surveying` Đang khảo sát | Nhân viên đã check-in, đang xem hiện trạng |
| `quoted` Chờ khách duyệt | Có hạng mục chờ khách đồng ý |
| `waiting_parts` Chờ vật tư, hẹn lại | Khách đã duyệt, kho chưa đủ vật tư bán cho khách; cần hẹn lượt sau |
| `working` Đang làm | Đội đang làm theo checklist |
| `checking` Kiểm tra | Làm xong, trưởng nhóm kiểm tra lại |
| `ready` Chờ nghiệm thu | Sẵn sàng để khách nghiệm thu (đã làm: `result = completed`, hoặc không làm: `result = not_done`) |
| `done` Đã nghiệm thu | Khách ký nghiệm thu, đã thu tiền, chốt hoa hồng, hạn làm lại và chi phí hóa chất. Không sửa được nữa |
| `cancelled` Đã hủy | Hủy trước khi nghiệm thu |

Bảng chuyển trạng thái bằng tay (`JOB_FLOW`, `packages/shared/src/service.ts`): `scheduled → surveying`; `surveying → ready`; `waiting_parts → working, ready`; `working → checking, waiting_parts, ready`; `checking → ready, working`; `ready → working`. Các bước khác đi qua thao tác riêng: Hẹn lịch (`new → scheduled`), Check-in (`scheduled → surveying`), Lập báo giá (→ `quoted`), Ghi nhận khách duyệt (→ `working` / `waiting_parts` / `ready`), Làm lại (`ready → working`, BR-42), Nghiệm thu (→ `done`), Hủy (→ `cancelled`). Hủy lượt hẹn cuối cùng của phiếu `scheduled` thì phiếu về `new`.

## 2. Quy tắc nghiệp vụ (BR)

### 2.1. Nhận yêu cầu

| Mã | Quy tắc |
|---|---|
| BR-01 | Phiếu bắt buộc có khách (tên hoặc số điện thoại), **địa chỉ làm việc** và **hạng mục vệ sinh**. Ghi thêm loại nơi làm (căn hộ, nhà phố, văn phòng, nhà xưởng), **diện tích m²**, **số người cần** (1–10), loại vệ sinh, khu vực, yêu cầu đặc biệt (vật nuôi, đồ dễ vỡ, không dùng hóa chất mạnh), lưu ý khi đến, chi phí dự kiến. Số điện thoại đã có thì gắn vào khách cũ. Địa chỉ đang có phiếu chưa xong thì **cảnh báo** (không chặn) |
| BR-02 | Mã phiếu theo ngày của cơ sở: `VS-yyMMdd-NNN`, tăng dần trong ngày, không trùng |
| BR-03 | Mọi thao tác tạo chứng từ (tạo phiếu, hẹn lượt, cọc, thu tiền, xuất kho, cấp dụng cụ, nhập kho, nghiệm thu, nộp tiền thu hộ, khiếu nại, tạo phiếu định kỳ) mang `clientKey`; gửi lại cùng khóa trả về kết quả cũ, không tạo thêm |
| BR-04 | Khu vực và loại vệ sinh phải có trong danh mục (Cài đặt › Loại vệ sinh, khu vực). Mức ưu tiên: không gấp, bình thường, gấp, khẩn cấp. Giờ khách mong đội đến lưu mili-giây UTC |
| BR-05 | Ảnh hiện trạng **trước, trong, sau** khi làm: JPEG, PNG hoặc WebP, tối đa 1,5 MB mỗi ảnh (giao diện tự thu nhỏ), tối đa 8 ảnh mỗi phiếu, lưu trong cơ sở dữ liệu (nằm trong bản sao lưu) |
| BR-17 | Cọc lúc nhận yêu cầu hoặc thu trước bất kỳ lúc nào (quyền `job.accept`). Màn nhận yêu cầu **gợi ý số cọc** = chi phí dự kiến × phần trăm cọc trong Cài đặt (0 = không gợi ý). Hủy phiếu đã thu tiền thì lập chứng từ hoàn tiền |

### 2.2. Trạng thái và lịch sử

| Mã | Quy tắc |
|---|---|
| BR-06 | Chỉ chuyển theo bảng ở mục 1. Mỗi yêu cầu đổi trạng thái gửi kèm trạng thái người dùng đang thấy (`from`); khác trạng thái thật thì báo `409 STALE` để tải lại |
| BR-07 | Mọi thay đổi ghi `job_events` (chỉ thêm): loại (gồm checklist, cấp phát, làm lại, khiếu nại), trạng thái trước và sau, ghi chú, dữ liệu kèm, người làm, thời điểm. Sửa thông tin phiếu bắt buộc lý do và lưu giá trị trước khi sửa |
| BR-15 | Lượt hẹn đã qua giờ đến mà đội chưa check-in là **trễ hẹn**: tô đỏ ở lịch điều phối, danh sách, bảng việc, tổng quan; có bộ lọc riêng. Phiếu chưa có lượt hẹn nằm ở bộ lọc **Chưa hẹn lịch** |

### 2.3. Bảng giá và báo giá

| Mã | Quy tắc |
|---|---|
| BR-37 | Mỗi dịch vụ có **cách tính giá**: theo giờ (`hour`), theo m² (`m2`) hoặc trọn gói (`package`); đơn giá; **số tối thiểu** (`min_qty`, ví dụ tối thiểu 2 giờ, 50 m²). Báo giá dòng dịch vụ lấy số lượng = max(số khách đặt, số tối thiểu). Màn báo giá gợi ý số lượng theo m² của phiếu. Lịch định kỳ ước tính = đơn giá × max(m² hoặc 1, tối thiểu, 1) |
| BR-08 | Báo giá gồm dòng công (chọn từ bảng giá hoặc tự nhập tên) và dòng vật tư bán cho khách (chọn từ kho). Giá mặc định lấy từ danh mục; giá khác cần quyền `job.price`; công tự nhập phải có giá. Lập lại chỉ thay các dòng **chờ duyệt**. **Phát sinh** giữa lúc làm là báo giá bổ sung (`quote_round` tăng), phiếu quay về Chờ khách duyệt |
| BR-09 | Khách duyệt hoặc từ chối **từng hạng mục**, ghi kênh xác nhận (tại chỗ, gọi điện, tin nhắn). Sau duyệt: thiếu vật tư bán thì Chờ vật tư, đủ thì Đang làm. Dòng chưa duyệt không xuất kho được |
| BR-10 | Khách từ chối hết, hoặc báo **không làm được**: phiếu sang Chờ nghiệm thu với `result = not_done`, khách trả **phí khảo sát** (Cài đặt, sửa trên phiếu cần quyền). Báo không làm được thì phải hoàn kho vật tư bán đã xuất trước |
| BR-21 | Giảm giá cần quyền `job.price` và lý do, không lớn hơn tổng hạng mục đã duyệt; ghi nhật ký. Giảm giá phân bổ theo tỉ lệ vào các dòng khi nghiệm thu |

Tiền phải trả = tổng dòng đã duyệt − giảm giá; nếu không có dòng nào được duyệt thì bằng phí khảo sát.

### 2.4. Điều phối đội vệ sinh

| Mã | Quy tắc |
|---|---|
| BR-30 | Hẹn **lượt đến** (`visits`): loại lượt (khảo sát, làm vệ sinh, hẹn lại, làm lại, định kỳ), giờ đến, giờ kết thúc (tối đa 12 giờ), **đội đi** 1–10 người, trưởng nhóm (mặc định người đầu tiên), **số người cần** (mặc định theo phiếu), ghi chú. Người đầu tiên của lượt đầu tiên thành nhân viên chính của phiếu. **Gợi ý nhân viên** cho một khung giờ (`/dispatch/suggest`): người rảnh trước, rồi đúng loại vệ sinh, đúng khu vực, ít phút việc trong ngày; khác loại / khác khu vực chỉ là **cảnh báo**, không chặn |
| BR-31 | **Chống trùng lịch**: một nhân viên không có hai lượt (đã hẹn hoặc đang làm) chồng nhau, và giữa hai địa chỉ phải cách nhau ít nhất **thời gian di chuyển** (Cài đặt, mặc định 30 phút). Trùng thì máy chủ trả `409 SCHEDULE_CONFLICT` kèm danh sách lượt trùng. Lượt đã hủy, đã xong không chặn |
| BR-32 | Đổi giờ, đổi đội của lượt chưa bắt đầu bắt buộc **lý do**, kiểm trùng lại, ghi lịch sử phiếu và nhật ký thao tác. Hủy lượt cũng cần lý do |
| BR-44 | **Thiếu nhân sự**: lượt có số người trong đội ít hơn số người cần thì vẫn lưu được nhưng trả cảnh báo `Thiếu nhân sự: cần N người, mới phân M`, gắn nhãn **Thiếu N người** trên lịch điều phối và chi tiết phiếu, có bộ lọc **Thiếu người** ở danh sách phiếu và ô đếm ở Tổng quan (chỉ tính lượt đã hẹn hoặc đang làm) |
| BR-34 | **Giờ công**: người có tên trong đội check-in khi tới, check-out khi rời; mỗi người một dòng `visit_staff` ghi số phút và tiền giờ công = phút × đơn giá giờ của người đó (làm tròn đồng). Chưa check-out lượt trước thì không check-in nơi khác (`STILL_ON_SITE`). Sửa số phút, phụ cấp cần quyền điều phối và lý do, ghi nhật ký; kỳ lương đã chốt thì khóa. Điều phối được check-in/out thay nhân viên |
| — | Lịch theo ngày, tuần của cơ sở (`/schedule`, tối đa 62 ngày): nhân viên chỉ thấy lượt của mình; điều phối thấy mọi người và danh sách phiếu chưa hẹn |

### 2.5. Checklist, dụng cụ và hóa chất

| Mã | Quy tắc |
|---|---|
| BR-40 | **Checklist**: mỗi loại vệ sinh có checklist mặc định (mỗi dòng một việc, tối đa 60), chép vào phiếu lúc nhận yêu cầu. Trên phiếu: thêm việc, tích xong, bỏ qua (**bắt buộc lý do**), bỏ tích, xóa việc chưa tích. Người được tích: nhân viên có tên trong đội của phiếu, hoặc người có quyền `job.work` / `dispatch.manage`. Nghiệm thu phiếu đã làm (`result = completed`) bị chặn khi còn việc chưa tích (`409 CHECKLIST_OPEN`) |
| BR-41 | **Cấp phát và thu hồi** theo phiếu (`job_supplies`), quyền `part.issue`: mặt hàng kho có loại **hóa chất**, **dụng cụ** hoặc **vật tư bán**; chỉ hóa chất và dụng cụ được cấp cho đội. Cấp không vượt tồn (`OUT_OF_STOCK`), trừ kho, ghi người nhận. Thu hồi: số trả lại về kho; **dụng cụ** báo mất, hỏng phải có lý do (tính giá vốn vào chi phí phiếu); **hóa chất** không báo mất, phần không trả coi như đã dùng và được chốt khi bấm chốt dòng, khi nghiệm thu hoặc khi hủy. Nghiệm thu và hủy bị chặn khi còn dụng cụ ở chỗ đội (`409 TOOLS_OUT`). Màn Kho có tab **Dụng cụ đang ở đội**. Chi phí cấp phát của phiếu = hóa chất đã dùng × giá vốn + dụng cụ mất × giá vốn |
| BR-11 | Vật tư bán cho khách: chỉ xuất cho **dòng đã duyệt**, khi phiếu Chờ vật tư hoặc Đang làm; không vượt số lượng của dòng; tồn kho không âm. Mỗi lần xuất ghi `stock_moves` và chốt giá vốn bình quân vào dòng |
| BR-12 | **Hoàn vật tư thừa** về kho bắt buộc lý do. Hủy phiếu tự hoàn hết vật tư bán đã xuất |
| BR-13 | Giá vốn **bình quân gia quyền** cập nhật mỗi lần nhập kho. Kiểm kê: số đếm thực tế và lý do, ghi điều chỉnh chênh lệch. Giá vốn chỉ chủ cơ sở, quản lý, thủ kho thấy |

### 2.6. Nghiệm thu, làm lại, tiền, tiền thu hộ

| Mã | Quy tắc |
|---|---|
| BR-14 | Đổi nhân viên chính cần quyền `job.assign`; dòng công của người cũ (chưa nghiệm thu) chuyển sang người mới; ghi lịch sử |
| BR-16 | Nghiệm thu chỉ từ Chờ nghiệm thu và khi **không còn lượt đang làm** (phải check-out trước, `409 VISIT_OPEN`), checklist xong (BR-40), dụng cụ đã thu hồi (BR-41): ghi người ký nghiệm thu (bắt buộc), số điện thoại; thu **đúng** số còn phải trả (tối đa 3 cách trả, có VietQR); khách trả trước dư thì hoàn tiền thừa. Lúc nghiệm thu chốt: giảm giá phân bổ, hoa hồng từng dòng công, **hạn làm lại miễn phí** từng dòng, hóa chất đã dùng; các lượt hẹn chưa đến tự hủy. In biên bản nghiệm thu |
| BR-24 | Khi nghiệm thu ghi **khách chấm sao** 1–5 (0 = không chấm); báo cáo tính điểm trung bình |
| BR-42 | **Nghiệm thu chưa đạt**: ở Chờ nghiệm thu, phiếu đã làm (`result = completed`), người có quyền `job.accept` bấm **Khách chưa đạt, làm lại** kèm lý do: phiếu về Đang làm, `rework_count` tăng 1, checklist giữ nguyên, ghi sự kiện `rework`. Phiếu không làm được thì không làm lại. Báo cáo đếm số lần làm lại và tỷ lệ đạt ngay lần đầu |
| BR-18 | Phiếu đã nghiệm thu **không sửa, không hủy**. Điều chỉnh bằng chứng từ liên kết: hoàn tiền (quyền `job.cancel`, lý do), phiếu làm lại hoặc khiếu nại |
| BR-20 | Hủy phiếu cần quyền `job.cancel` và lý do; không được khi đội đang ở chỗ khách (`VISIT_OPEN`), còn giữ tiền thu hộ của phiếu (`COD_HELD`) hoặc còn dụng cụ chưa thu hồi (`TOOLS_OUT`); tự hoàn kho vật tư bán, chốt hóa chất, hoàn tiền đã thu, hủy lịch hẹn |
| BR-22 | Hoa hồng dòng công: phần trăm trên tiền công sau giảm giá, hoặc số tiền cố định; mức riêng của nhân viên ghi đè mức chung. Chốt lúc nghiệm thu |
| BR-33 | **Tiền nhân viên thu hộ**: khoản tiền mặt có `collector_staff_id` (thu tại chỗ khách) **chưa vào két** cho tới khi nộp. Nộp (`/cod/remit`, quyền `cod.remit`) phải đúng tổng số người đó đang giữ, sai thì `409 STALE` để tải lại; tiền vào sổ quỹ của ngày nộp. Chỉ tiền mặt mới ghi thu hộ |

### 2.7. Làm lại miễn phí, khiếu nại, vệ sinh định kỳ

| Mã | Quy tắc |
|---|---|
| BR-19 | Tra phiếu cũ theo hạng mục, số điện thoại, địa chỉ hoặc mã phiếu (chỉ phiếu đã nghiệm thu). **Phiếu làm lại liên kết phiếu gốc** (`warranty_of`), không tính phí khảo sát. Dòng chọn hạng mục còn **hạn làm lại miễn phí** thì giá 0, hết hạn tính như thường |
| BR-43 | **Khiếu nại** (`complaints`, quyền `complaint.manage`): ghi trên phiếu chưa hủy, loại (chưa sạch, hư hỏng mất đồ, đến muộn, thái độ nhân viên, khác) và nội dung khách phản ánh. Xử lý bắt buộc ghi chú, một trong bốn cách: **làm lại miễn phí** (chỉ khi phiếu gốc đã nghiệm thu; tự mở phiếu làm lại nối phiếu gốc, ưu tiên gấp, chống tạo trùng theo khiếu nại), **hoàn tiền** hoặc **bồi thường** (ghi số tiền; chứng từ hoàn tiền lập trên phiếu, bồi thường ghi khoản chi ở Thu chi), **bác bỏ** (không có lỗi). Khiếu nại đã xử lý không xử lý lại. Màn Khiếu nại liệt kê đang mở, đã xử lý; Tổng quan đếm khiếu nại mở |
| BR-35 | **Lịch vệ sinh định kỳ** (`recurring_plans`): khách, địa chỉ, khu vực, loại vệ sinh, hạng mục, loại nơi làm, m², số người, **chu kỳ N tuần hoặc N tháng** (1–52), kỳ tới, dịch vụ mặc định. Lập từ phiếu đã nghiệm thu (mỗi địa chỉ và hạng mục một lịch đang chạy) hoặc lập tay. **Tạo phiếu cho kỳ đến hạn**: gửi kèm kỳ đang thấy (khác thì `STALE`), mỗi kỳ một phiếu, kỳ sau lùi một chu kỳ (cộng tháng giữ ngày cuối tháng: 31/1 + 1 tháng = 28 hoặc 29/2) |

### 2.8. Tiền công (TC)

| Mã | Quy tắc |
|---|---|
| TC-01 | Mỗi dịch vụ có hoa hồng (phần trăm hoặc cố định); đặt mức riêng cho từng nhân viên |
| TC-02 | Hoa hồng lưu cố định trên dòng lúc nghiệm thu; đổi mức sau đó không đổi tiền công cũ |
| TC-04 | Khoản theo kỳ: thưởng, phụ cấp, phạt, tạm ứng; lương cứng tháng theo ngày áp dụng |
| TC-05 | Bảng tiền công theo kỳ: số phiếu nghiệm thu, tiền công làm ra, hoa hồng, **phút công và tiền giờ công** (theo ngày check-out), **phụ cấp**, thưởng, phạt, tạm ứng, lương cứng, còn nhận. Nhân viên xem của mình; xuất Excel |
| TC-06 / BR-23 | Chốt kỳ (chủ cơ sở): sau khi chốt không nghiệm thu, không check-out, không sửa giờ công, phụ cấp, không hoàn tiền, không sửa khoản tiền công vào ngày trong kỳ; mở chốt có ghi nhật ký |
| TC-07 | Đội nhiều người: mỗi người có phút công và tiền giờ công riêng theo đơn giá của mình |
| TC-08 | **Phụ cấp lượt**: lúc check-out mỗi người trong đội được cộng phụ cấp mỗi lượt (Cài đặt: đi lại, ăn trưa); check-out từ giờ ngoài giờ trở đi (giờ cơ sở, 0 = tắt) hoặc sang ngày khác thì cộng thêm **phụ cấp ngoài giờ**. Sửa phụ cấp của từng người cùng lúc sửa giờ công (lý do bắt buộc). Còn nhận = hoa hồng + tiền giờ công + phụ cấp + thưởng + lương cứng − phạt − tạm ứng |

### 2.9. Báo cáo (BR-25, BR-36)

Theo kỳ: phiếu nhận, nghiệm thu, hủy, không làm; doanh thu (công, vật tư, phí khảo sát), giảm giá, giá vốn vật tư, **chi phí hóa chất đã dùng và dụng cụ mất**, lãi gộp, hoàn tiền; theo cách trả; theo ngày; **theo nhân viên** (phiếu, lượt, giờ công, **m² đã làm**, tiền công, hoa hồng, phụ cấp); theo loại vệ sinh, theo khu vực; **diện tích đã làm và năng suất m² mỗi giờ công**; **thời gian phản hồi** (nhận yêu cầu → check-in đầu tiên) trung bình và theo mức ưu tiên; **tỷ lệ đúng hẹn** (check-in không trễ quá 15 phút); **tỷ lệ đạt ngay lần đầu** (một lượt, không làm lại, không phiếu làm lại); **số lần làm lại**, **khiếu nại** (tổng, đang mở, theo loại), **điểm khách chấm trung bình**; **khách định kỳ** (lịch đang chạy, số khách, số phiếu và doanh thu từ lịch định kỳ); **lãi từng phiếu** (doanh thu − giá vốn vật tư − hóa chất, dụng cụ mất − hoa hồng − tiền giờ công − phụ cấp); phiếu làm lại theo hạng mục; vật tư dùng nhiều, dưới tồn tối thiểu; tiền nhân viên đang giữ; thu chi và lãi lỗ. Xuất Excel báo cáo (có sheet khiếu nại, làm lại theo hạng mục), danh sách phiếu, tiền công.

## 3. Kiểm soát chung

| Yêu cầu | Cách làm |
|---|---|
| Phân quyền theo vai trò | Bảng mục 9; máy chủ kiểm lại mọi API (`requirePerm`), giao diện chỉ ẩn nút |
| Chi nhánh | Bản 0.1 một cơ sở. Nhiều chi nhánh là việc sau 0.1 (`03-ke-hoach.md`) |
| Lưu người, thời điểm, lý do sửa, hủy, giảm giá | `job_events` + `audit_log`; lý do bắt buộc khi sửa thông tin, đổi lịch, hủy lịch, sửa giờ công và phụ cấp, giảm giá, hủy, hoàn tiền, hoàn kho, kiểm kê, bỏ qua việc checklist, báo mất dụng cụ, làm lại, xử lý khiếu nại |
| Giao dịch đã chốt điều chỉnh bằng chứng từ liên kết | BR-18, TC-06 |
| Chống gửi trùng | BR-03 |
| Tìm kiếm, lọc, xuất Excel | Danh sách phiếu: mã, tên, số điện thoại, địa chỉ, hạng mục, loại nơi làm; lọc nhóm trạng thái, chưa hẹn lịch, trễ hẹn, thiếu người, khu vực, ưu tiên, nhân viên; Excel ghi giờ theo múi giờ cơ sở |
| Sao lưu | Theo khuôn: tự động hằng ngày và trước khi nâng cấp, tải bản sao lưu, khôi phục |
| Đối soát cuối ca | Tiền nhân viên thu hộ nộp lại cuối ca; dụng cụ đang ở đội thu hồi theo phiếu; sổ quỹ theo ngày, kiểm két; chốt kỳ tiền công |

## 4. Các phân hệ

| Phân hệ | Chức năng |
|---|---|
| Phiếu việc | Danh sách, lọc, tìm, Excel, tra phiếu cũ để làm lại, nhận yêu cầu, chi tiết phiếu (thao tác theo trạng thái, lịch hẹn và giờ công, checklist, dụng cụ và hóa chất mang theo, báo giá, duyệt, xuất/hoàn kho, tiền, ảnh trước sau, khiếu nại, lịch sử) |
| Lịch điều phối | Theo ngày (trục giờ theo nhân viên) và theo tuần; phiếu chưa hẹn bên trái; bấm chỗ trống để hẹn; gợi ý người; nhãn thiếu người; nhân viên xem Lịch của tôi |
| Bảng việc | Cột theo trạng thái đang mở, trễ hẹn tô đỏ |
| Vệ sinh định kỳ | Lịch đến hạn 30 ngày, tất cả; lập, sửa, ngưng; chu kỳ tuần hoặc tháng; tạo phiếu cho kỳ |
| Khiếu nại | Đang mở, đã xử lý; xử lý bằng làm lại, hoàn tiền, bồi thường, bác bỏ |
| Tiền nhân viên thu hộ | Ai đang giữ bao nhiêu, từng khoản, nhận tiền nộp, lịch sử nộp |
| Kho dụng cụ, hóa chất | Danh mục theo loại, tồn, ở chỗ đội, giá bán, giá vốn, nhập kho, kiểm kê, dụng cụ đang ở đội, lịch sử |
| In | Phiếu việc, báo giá, biên bản nghiệm thu (checklist, sao khách chấm, hạn làm lại; khổ 80 / 58 mm) |
| Khách hàng | Tìm, địa chỉ, ghi chú, lịch sử phiếu, tổng chi tiêu |
| Nhân viên | Nhân viên vệ sinh có loại vệ sinh, khu vực, đơn giá giờ công; tài khoản; lương cứng; hoa hồng riêng |
| Thu chi, tiền công, tổng quan | Sổ quỹ (gồm tiền nhân viên nộp), kiểm két; tiền công có giờ công và phụ cấp; báo cáo mục 2.9 |
| Cài đặt | Thông tin cơ sở, phí khảo sát, hạn làm lại mặc định, cọc gợi ý, phụ cấp lượt và ngoài giờ, thời gian di chuyển, thời lượng lượt mặc định, điều khoản in, bảng giá dịch vụ, loại vệ sinh (checklist) và khu vực, VietQR, giao diện, ngôn ngữ, sao lưu |

## 9. Phân quyền

| Quyền | Chủ cơ sở | Quản lý | Tiếp nhận, điều phối | Nhân viên vệ sinh | Thủ kho dụng cụ |
|---|---|---|---|---|---|
| `job.view` xem phiếu, bảng việc, lịch | ✓ | ✓ | ✓ | ✓ (lịch của mình) | ✓ |
| `job.create` nhận yêu cầu, sửa phiếu | ✓ | ✓ | ✓ | | |
| `job.work` khảo sát, báo giá, tiến độ, checklist | ✓ | ✓ | | ✓ | |
| `job.assign` đổi nhân viên chính | ✓ | ✓ | ✓ | | |
| `job.approve` ghi nhận khách duyệt | ✓ | ✓ | ✓ | ✓ | |
| `job.accept` cọc, nghiệm thu, làm lại, thu tiền | ✓ | ✓ | ✓ | ✓ | |
| `job.price` sửa giá, giảm giá, phí khảo sát | ✓ | ✓ | | | |
| `job.cancel` hủy phiếu, hoàn tiền | ✓ | ✓ | | | |
| `dispatch.manage` hẹn lịch, đổi lịch, sửa giờ công, phụ cấp | ✓ | ✓ | ✓ | | |
| `visit.work` check-in, check-out | ✓ | ✓ | ✓ | ✓ (lượt có tên) | |
| `plan.manage` vệ sinh định kỳ | ✓ | ✓ | ✓ | | |
| `complaint.manage` ghi, xử lý khiếu nại | ✓ | ✓ | ✓ | | |
| `cod.remit` nhận tiền nhân viên nộp | ✓ | ✓ | ✓ | | |
| `part.issue` cấp, thu hồi dụng cụ, hóa chất; xuất, hoàn vật tư | ✓ | ✓ | | ✓ | ✓ |
| `stock.manage` mặt hàng, nhập kho, kiểm kê | ✓ | ✓ | | | ✓ |
| `customer.manage` khách hàng | ✓ | ✓ | ✓ | | |
| `cash.manage` thu chi | ✓ | ✓ | | | |
| `report.view`, `payroll.view_all`, `payroll.manage` | ✓ | ✓ | | | |
| `payroll.close`, `catalog.manage`, `settings.manage`, `users.manage` | ✓ | | | | |

Mọi người xem được tiền công của chính mình.

## 10. Dữ liệu

Kiến trúc theo khuôn HOLO: Fastify + `node:sqlite`, tệp `cleaning.db`. Migration chỉ thêm mới (`apps/server/src/db/migrations.ts`).

| Bảng | Nội dung chính |
|---|---|
| `users`, `sessions`, `settings`, `audit_log` | Theo khuôn |
| `services` | Bảng giá dịch vụ: nhóm, cách tính (`unit` giờ / m² / trọn gói), đơn giá, số tối thiểu, hoa hồng, ngày làm lại miễn phí |
| `skills`, `areas` | Loại vệ sinh (kèm `checklist` mặc định), khu vực |
| `staff`, `staff_skills`, `staff_areas`, `staff_service_rates`, `staff_salaries` | Nhân viên (`is_tech`, đơn giá giờ công), loại vệ sinh, khu vực phụ trách, hoa hồng riêng, lương cứng |
| `customers` | Khách hàng, địa chỉ |
| `parts` | Mặt hàng kho: loại (`kind` hóa chất / dụng cụ / vật tư bán), mã, tên, giá bán, tồn (`CHECK >= 0`), giá vốn bình quân, tồn tối thiểu |
| `jobs` | Phiếu: mã, ngày, trạng thái, kết quả, khách, địa chỉ, khu vực, loại vệ sinh, hạng mục, loại nơi làm, m², số người cần, yêu cầu đặc biệt, ưu tiên, giờ khách muốn, lưu ý khi đến, nhân viên chính, lần check-in đầu, phiếu gốc làm lại, lịch định kỳ, kết quả khảo sát, báo giá, phí khảo sát, giảm giá, người ký nghiệm thu, sao khách chấm, số lần làm lại, hủy, `client_key` |
| `job_checklist` | Việc của phiếu: tên, thứ tự, trạng thái (chưa làm / xong / bỏ qua), lý do bỏ qua, người tích, lúc tích |
| `job_supplies` | Cấp phát theo phiếu: mặt hàng, loại, số cấp, đã trả, mất, đã chốt, giá vốn, người nhận, `client_key` |
| `complaints` | Khiếu nại: phiếu, loại, nội dung, ngày, trạng thái, cách xử lý, ghi chú, số tiền, phiếu làm lại, người ghi, người xử lý, `client_key` |
| `visits`, `visit_staff` | Lượt đến: loại, giờ đến, giờ kết thúc, số người cần, trạng thái, check-in, check-out, kết quả, lý do hủy; đội đi, trưởng nhóm, phút công, đơn giá, tiền giờ công, phụ cấp, ngày tính lương |
| `job_lines` | Dòng báo giá: vật tư hoặc công, số lượng, giá, duyệt, lần báo giá, nhân viên, đã xuất, giá vốn, hạn làm lại, giảm giá phân bổ, hoa hồng |
| `stock_moves` | Nhập, xuất bán theo phiếu, hoàn, điều chỉnh, cấp cho đội, thu hồi, báo mất |
| `job_payments` | Cọc, thu, hoàn: cách trả, số tiền, ngày, nhân viên thu hộ, lần nộp |
| `cod_remits` | Lần nhân viên nộp tiền thu hộ |
| `recurring_plans` | Lịch vệ sinh định kỳ: chu kỳ `interval_count` + `interval_unit` (tuần / tháng) |
| `job_events`, `job_photos` | Lịch sử phiếu (BR-07), ảnh trước, trong, sau |
| `cash_entries`, `cash_counts`, `payroll_items`, `payroll_periods` | Thu chi, kiểm két, khoản tiền công (thưởng, phụ cấp, phạt, tạm ứng), kỳ đã chốt |

## 11. Cập nhật tức thời giữa các máy

Máy chủ phát sự kiện qua SSE (`/api/v1/events`) với loại `jobs`, `schedule`, `plans`, `stock`, `catalog`; các màn đang mở (lịch điều phối, danh sách, bảng việc, chi tiết phiếu, kho, khiếu nại) tự tải lại. Sau khi lưu (giờ hẹn, checklist, cấp phát, khiếu nại, làm lại), màn chi tiết thay ngay dữ liệu phiếu bằng bản máy chủ trả về.

## 12. Kiểm thử bắt buộc

- Mỗi quy tắc BR-01 đến BR-44 và TC có ít nhất một test API (fastify inject) mang mã trong tên; giờ hẹn dùng mốc UTC cố định, chạy được ở mọi múi giờ (`TZ=UTC pnpm test`). Nghiệp vụ riêng của ngành vệ sinh ở `tests/cleaning.test.ts` (BR-37, BR-17, BR-40, BR-41, BR-42, BR-43, BR-44, TC-08, BR-36).
- Phân quyền theo bảng mục 9 (`tests/api.test.ts`).
- Tiền khớp từng đồng: phải trả, đã thu, hoàn, hoa hồng, giờ công, phụ cấp, giá vốn bình quân, chi phí hóa chất và dụng cụ mất, tiền thu hộ.
- i18n đủ bản dịch tiếng Anh cho mọi câu `t()` và nhãn trạng thái (`tests/i18n.test.ts`); không còn chữ ngành của khuôn (`tests/i18n-nganh.test.ts`).
