# HOLO Cleaning

Phần mềm quản lý dịch vụ **vệ sinh tại nơi của khách** (nhà ở, căn hộ, văn phòng, công trình sau xây dựng, giặt sofa thảm nệm): **báo giá theo giờ, theo m² hoặc trọn gói**, cọc, **lịch điều phối** đội vệ sinh đủ người, **chống trùng lịch**, cấp và thu hồi **dụng cụ, hóa chất** theo phiếu, check-in / check-out tính **giờ công và phụ cấp**, **checklist** công việc, ảnh trước sau, **nghiệm thu** (chưa đạt thì làm lại), **khiếu nại**, **khách định kỳ**, tiền nhân viên thu hộ, tiền công, thu chi, báo cáo. Chạy trên máy Windows không cần mạng (điện thoại, máy tính bảng vào qua Wi-Fi) hoặc trên VPS gắn tên miền để nhân viên mở lịch trên điện thoại.

Giấy phép: GPL-3.0-or-later. Cùng khuôn với HOLO POS và HOLO Content.

## Cách dùng

```
Nhận yêu cầu → Hẹn lịch, phân đội đủ người → Cấp dụng cụ, hóa chất → Check-in: Khảo sát → Báo giá → Khách duyệt
  → Đang làm (checklist, ảnh trước sau) → Kiểm tra → Chờ nghiệm thu → Check-out, thu hồi dụng cụ
  → Nghiệm thu (chưa đạt thì làm lại), thu tiền → Khiếu nại, làm lại miễn phí, vệ sinh định kỳ
```

Quy tắc nghiệp vụ: [docs/02-dac-ta.md](docs/02-dac-ta.md). Kế hoạch các giai đoạn: [docs/03-ke-hoach.md](docs/03-ke-hoach.md).

## Trạng thái

Bản 0.1.0: nhận yêu cầu (địa chỉ, khu vực, lưu ý khi đến, hạng mục vệ sinh, loại nơi làm, diện tích m², số người cần, loại vệ sinh, yêu cầu đặc biệt, ảnh, ưu tiên, giờ khách muốn, cọc có gợi ý theo phần trăm), bảng giá theo giờ / m² / trọn gói có số tối thiểu, lịch điều phối theo ngày và tuần, gợi ý nhân viên rảnh / đúng loại vệ sinh / đúng khu vực, chống trùng lịch có thời gian di chuyển, cảnh báo thiếu người, đổi lịch có lý do, đội nhiều người, check-in / check-out, giờ công, phụ cấp lượt và ngoài giờ, trễ hẹn, checklist theo loại vệ sinh (tích, bỏ qua có lý do, chặn nghiệm thu khi chưa xong), cấp và thu hồi dụng cụ, hóa chất theo phiếu (báo mất có lý do, chặn nghiệm thu khi chưa thu hồi), báo giá và khách duyệt từng hạng mục, phát sinh, phí khảo sát khi không làm, giá vốn bình quân, nghiệm thu có biên bản và khách chấm sao, khách chưa đạt thì làm lại, khiếu nại (làm lại miễn phí, hoàn tiền, bồi thường, bác bỏ), phiếu làm lại liên kết phiếu gốc, lịch vệ sinh định kỳ theo tuần hoặc tháng, tiền nhân viên thu hộ và nộp cuối ca, tiền công (hoa hồng, giờ công, phụ cấp, lương cứng, thưởng, phạt, tạm ứng, chốt kỳ), khách hàng, thu chi, báo cáo (m² đã làm và năng suất, tỷ lệ đạt ngay lần đầu, số lần làm lại, khiếu nại, điểm khách chấm, khách định kỳ, lãi từng phiếu) và Excel, 5 vai trò, sáng/tối, tiếng Việt/English, tour hướng dẫn.

## Chạy khi phát triển

Cần Node 26 và pnpm 10.

```bash
pnpm install
pnpm dev          # máy chủ :48340 (tsx watch) + giao diện Vite :5180
pnpm typecheck && pnpm lint && TZ=UTC pnpm test
pnpm build        # apps/web/dist + apps/server/dist/main.cjs
```

Chạy bản đã build:

```bash
CL_WEB_DIR=apps/web/dist node apps/server/dist/main.cjs
```

Mở trình duyệt tại địa chỉ máy chủ in ra, tạo tài khoản chủ cơ sở. Dữ liệu mẫu để thử (thư mục dữ liệu trống): `node scripts/demo.mjs http://127.0.0.1:48340 <file ghi tài khoản>` (mật khẩu sinh ngẫu nhiên, ghi vào file, không in ra màn hình; `CL_DEMO_OWNER_PASSWORD` đặt sẵn mật khẩu chủ cơ sở).

## Cài trên VPS

```bash
curl -fsSL https://raw.githubusercontent.com/sondv18/holo_cleaning/main/deploy/install.sh -o install.sh
sudo bash install.sh
```

Docker + Caddy (HTTPS tự động), sao lưu hằng ngày. Chi tiết: [docs/04-cai-dat-vps.md](docs/04-cai-dat-vps.md).

## Biến môi trường

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `CL_DATA_DIR` | Thư mục dữ liệu (`cleaning.db`, `secret.key`, log) | `%LOCALAPPDATA%\CleaningHoloAI\data` hoặc `~/.local/share/CleaningHoloAI/data` |
| `CL_PORT` | Cổng | 48340 (chế độ máy tự tìm cổng trống) |
| `CL_WEB_DIR` | Thư mục giao diện đã build | — |
| `CL_SECRET` | Chuỗi bí mật để mã hóa thông tin nhạy cảm (nên đặt trên VPS); nếu trống tự sinh `secret.key` | — |
| `CL_MODE` | `desktop` hoặc `server` (VPS) | desktop |
| `CL_PUBLIC_HOSTS` | Tên miền được phép (chế độ server) | — |
| `CL_SETUP_TOKEN` | Mã bắt buộc khi tạo tài khoản chủ trên VPS | sinh ngẫu nhiên, in ra log và file `setup-token.txt` |
| `CL_HOST`, `CL_ALLOW_LAN` | Địa chỉ lắng nghe (server); cho máy khác trong LAN truy cập (desktop) | 127.0.0.1 ở desktop, 0.0.0.0 ở server |
| `CL_SECURE_COOKIE`, `CL_TRUST_PROXY` | Cookie chỉ qua HTTPS; IP proxy tin cậy (sau Caddy/Nginx) | 1; loopback,uniquelocal |
| `CL_BACKUP_DIR`, `CL_BACKUP_KEEP` | Thư mục sao lưu hằng ngày; số bản giữ lại | `<dữ liệu>/backups`; 14 |

## Cấu trúc

```
apps/server     Fastify 5 + node:sqlite, API /api/v1
apps/web        React 19 + Vite + Tailwind 4 + TanStack Query
packages/shared Kiểu dữ liệu, Zod, vai trò/quyền, bản dịch
tests           Test API bằng vitest
docs            Mô tả, đặc tả, kế hoạch
```

Tài liệu chi tiết: [docs/README.md](docs/README.md).

## Miễn trừ trách nhiệm, điều khoản bổ sung, bảo mật

HOLO Cleaning được cung cấp **nguyên trạng, không có bảo hành**. Tác giả chỉ chịu trách nhiệm về bản phát hành chính thức tại kho mã này; **bản do người khác sửa đổi, đóng gói lại hoặc tải từ nguồn khác thuộc trách nhiệm của người sửa đổi, phân phối**, kể cả lỗi bảo mật do họ gây ra.

- [MIEN-TRU-TRACH-NHIEM.md](MIEN-TRU-TRACH-NHIEM.md): miễn trừ trách nhiệm (tiếng Việt, có tóm tắt tiếng Anh).
- [DIEU-KHOAN-BO-SUNG.md](DIEU-KHOAN-BO-SUNG.md): điều khoản bổ sung theo Điều 7 GPL-3 (bản sửa đổi phải ghi rõ, không dùng tên và thương hiệu HOLO, bồi hoàn).
- [SECURITY.md](SECURITY.md): cơ chế bảo mật và cách báo lỗ hổng (báo riêng, không mở issue công khai).

The additional terms under GPLv3 section 7 in `DIEU-KHOAN-BO-SUNG.md` apply to this program and all modified versions.
