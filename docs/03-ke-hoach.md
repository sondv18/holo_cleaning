# 03 · Kế hoạch xây dựng — HOLO Cleaning

Nguyên tắc:
- **Dựng từ khuôn HOLO**: sao chép **HOLO Maintenance** (`D:/ai_code/holo_maintenance`: phiếu việc nhiều trạng thái, điều phối đội đi tại nơi của khách, chống trùng lịch, check-in / check-out, giờ công, kho, tiền thu hộ, định kỳ, tiền công, thu chi), giữ đăng nhập, phân quyền, i18n, giao diện sáng / tối và màu, tour hướng dẫn, launcher Windows, bộ cài, Docker, CI, sao lưu; đổi ngành sang **dịch vụ vệ sinh**, thêm bảng giá theo giờ / m² / trọn gói, checklist, cấp và thu hồi dụng cụ, hóa chất, làm lại, khiếu nại, phụ cấp, thiếu người.
- **Mỗi giai đoạn kết thúc bằng một bản dùng được.**
- Quy tắc nghiệp vụ lấy theo mã trong `02-dac-ta.md`; test đặt tên theo mã (ví dụ `BR-41 dụng cụ chưa thu hồi thì chặn nghiệm thu`).
- Giấy phép và miễn trừ bắt buộc theo khuôn: `MIEN-TRU-TRACH-NHIEM.md`, `DIEU-KHOAN-BO-SUNG.md`, `SECURITY.md`, ô đồng ý ở màn Thiết lập lần đầu.
- **Phần điều phối dùng chung với HOLO Moving**: lượt đến (`visits`), đội đi (`visit_staff`), chống trùng lịch có thời gian di chuyển, gợi ý nhân viên, check-in / check-out, giờ công, tiền thu hộ. Mã nằm gọn trong `packages/shared/src/dispatch.ts`, `apps/server/src/app/dispatch.ts`, `apps/web/src/pages/Dispatch.tsx`, `apps/web/src/components/Visits.tsx`, test `tests/dispatch.test.ts`. Phần riêng của ngành vệ sinh nằm ở `apps/server/src/app/quality.ts`, `apps/web/src/components/CleaningPanels.tsx`, test `tests/cleaning.test.ts`.

## Tên

| | Giá trị |
|---|---|
| Tên hiển thị | HOLO Cleaning |
| Tên kỹ thuật (exe, thư mục dữ liệu, registry, mutex) | `CleaningHoloAI` |
| Repo | GitHub `sondv18/holo_cleaning` (thư mục máy `D:/ai_code/holo_cleaning`) |
| Thư mục dữ liệu Windows | `%LOCALAPPDATA%\CleaningHoloAI\data` (tệp `cleaning.db`) |
| Tiền tố biến môi trường | `CL_` (`CL_DATA_DIR`, `CL_WEB_DIR`, `CL_PORT`, `CL_MODE`, `CL_ALLOW_LAN`, `CL_PUBLIC_HOSTS`, `CL_SECRET`…) |
| Khóa localStorage | `cl.` (`cl.lang`, `cl.mode`, `cl.accent`, `cl.menu`, `cl.nav`); hướng dẫn `holo.onb.v1:cleaning:*` |
| Gói | `@cleaning/shared`, `@cleaning/web`, `@cleaning/server` |
| Cổng mặc định | 48340 |
| Cookie phiên | `clsid` (`SESSION_COOKIE` trong `apps/server/src/http/app.ts`). Cookie không phân biệt cổng: mỗi bản sao **phải đổi tên cookie**, nếu trùng thì các phần mềm HOLO chạy cùng 127.0.0.1 sẽ đăng xuất lẫn nhau |
| Mã phiếu | `VS-yyMMdd-NNN` |
| Ảnh Docker | `ghcr.io/sondv18/holo_cleaning` |
| Màu mặc định | xanh dương (`blue`) |

> Đã phát hành thì **không đổi tên kỹ thuật** (thư mục dữ liệu, exe, registry): máy đã cài sẽ mất dữ liệu. Chỉ đổi tên hiển thị.

## Giai đoạn 0 — Dựng khung (xong)

- Sao chép holo_maintenance (bỏ `node_modules`, `release`, `.git`, dữ liệu) → đổi tên theo bảng trên, phiên bản 0.1.0, bỏ ghi chú phát hành cũ, thay biểu tượng (favicon, màn đăng nhập, `launcher/assets/app.ico`).
- Vai trò owner / manager / dispatcher (tiếp nhận, điều phối) / tech (nhân viên vệ sinh) / storekeeper (thủ kho dụng cụ) và bảng quyền mục 9 của `02-dac-ta.md` (thêm `complaint.manage`).

**Xong khi:** typecheck, lint, test, build qua; đăng nhập được.

## Giai đoạn 1 — Lõi dịch vụ vệ sinh → bản 0.1.0 (xong)

| STT | Màn hình / phần | Quy tắc |
|---|---|---|
| 1 | Nhận yêu cầu (`/jobs/new`): khách, địa chỉ, khu vực, hạng mục, loại nơi làm, m², số người cần, loại vệ sinh, yêu cầu đặc biệt, ảnh, ưu tiên, giờ khách muốn, cọc gợi ý | BR-01 → BR-05, BR-17 |
| 2 | Danh sách phiếu (`/jobs`): nhóm trạng thái, chưa hẹn lịch, trễ hẹn, thiếu người, khu vực, ưu tiên, nhân viên, tìm, Excel, tra phiếu cũ để làm lại | BR-15, BR-19, BR-44 |
| 3 | Lịch điều phối (`/dispatch`): ngày / tuần, phiếu chưa hẹn, bấm chỗ trống để hẹn, gợi ý nhân viên, chống trùng lịch, nhãn thiếu người | BR-30 → BR-32, BR-44 |
| 4 | Chi tiết phiếu (`/jobs/:id`): lịch hẹn và giờ công, checklist, dụng cụ và hóa chất mang theo, báo giá, khách duyệt, xuất / hoàn vật tư bán, cọc, nghiệm thu có chấm sao, làm lại, khiếu nại, hủy, ảnh, lịch sử | BR-06 → BR-14, BR-16 → BR-24, BR-34, BR-40 → BR-43 |
| 5 | Bảng giá dịch vụ theo giờ / m² / trọn gói, số tối thiểu (`/catalog`) | BR-37 |
| 6 | Tiền nhân viên thu hộ (`/cod`) | BR-33 |
| 7 | Vệ sinh định kỳ theo tuần / tháng (`/plans`) | BR-35 |
| 8 | Khiếu nại (`/complaints`) | BR-43 |
| 9 | Bảng việc, kho dụng cụ và hóa chất (tab dụng cụ đang ở đội), in phiếu việc / báo giá / biên bản nghiệm thu | BR-11 → BR-13, BR-41 |
| 10 | Tổng quan và báo cáo (m² và năng suất, đạt ngay lần đầu, làm lại, khiếu nại, điểm khách chấm, khách định kỳ, chi phí hóa chất, lãi từng phiếu), Excel | BR-25, BR-36 |
| 11 | Tiền công có giờ công và phụ cấp, chốt kỳ | TC-01 → TC-08, BR-23 |
| 12 | Khách hàng, nhân viên (loại vệ sinh, khu vực, đơn giá giờ), thu chi, cài đặt (phụ cấp, cọc gợi ý, thời gian di chuyển, loại vệ sinh và checklist, khu vực) | |
| 13 | Tiếng Anh đầy đủ, tour hướng dẫn, dữ liệu mẫu `scripts/demo.mjs` | |

**Xong khi:** typecheck, lint, `TZ=UTC pnpm test`, build qua; chạy thử trên trình duyệt ở cổng 48340 với dữ liệu mẫu (sáng / tối, tiếng Anh).

## Giai đoạn 2 — sau 0.1

- App điện thoại cho nhân viên (PWA): lịch của tôi, check-in kèm vị trí, tích checklist và chụp ảnh ngoại tuyến, khách ký nghiệm thu trên màn hình.
- Bản đồ và tuyến đi trong ngày; ước lượng thời gian di chuyển theo khoảng cách thay cho một số phút cố định.
- Nhắn tin (SMS / Zalo OA) báo khách: đã hẹn lịch, đội đang tới, báo giá; khách duyệt báo giá và chấm sao bằng đường dẫn. Nhắc khách trước kỳ định kỳ.
- Hợp đồng vệ sinh trọn gói theo năm (nhiều địa điểm, nhiều kỳ, thanh toán theo hợp đồng).
- Định mức hóa chất theo m² và cảnh báo dùng vượt định mức.
- Nhiều chi nhánh; kho theo xe của từng đội; nhà cung cấp, công nợ nhập hàng.
- Bộ cài Windows và ảnh Docker bản 0.1 (CI khi tạo repo).

## Chạy khi phát triển

```bash
export PATH="/d/ai_code/pos_local/.tools/node:$PATH"
pnpm install
pnpm dev                       # máy chủ + giao diện
pnpm typecheck && pnpm lint && TZ=UTC pnpm test && pnpm build
# Chạy bản đã build với dữ liệu mẫu (thư mục dữ liệu trống):
CL_DATA_DIR=/tmp/cl CL_WEB_DIR=apps/web/dist node apps/server/dist/main.cjs
# CL_DEMO_OWNER_PASSWORD đặt mật khẩu chủ cơ sở; các tài khoản khác ghi vào file, không in ra màn hình
node scripts/demo.mjs http://127.0.0.1:48340 /tmp/cl/tai-khoan-mau.txt
```
