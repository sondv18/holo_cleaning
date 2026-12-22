// SPDX-License-Identifier: GPL-3.0-or-later
// Schema dữ liệu vào (Zod) và kiểu dữ liệu trả về (DTO) dùng chung cho server và giao diện.
import { z } from 'zod';
import type { Permission, SystemRole } from './roles.ts';

const str = (max: number) => z.string().trim().max(max);

export interface ApiErrorDto {
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
}

// ---------- xác thực
export const SetupInput = z.object({
  fullName: str(100).min(1),
  username: str(60).min(3).regex(/^[a-zA-Z0-9._@-]+$/, 'Tên đăng nhập chỉ gồm chữ không dấu, số và . _ @ -'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(200),
  setupToken: z.string().max(200).optional(),
});
export const LoginInput = z.object({ username: str(60).min(1), password: z.string().min(1).max(200) });
export const ChangePasswordInput = z.object({ current: z.string().min(1), next: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(200) });

export interface MeDto {
  id: string;
  username: string;
  fullName: string;
  role: SystemRole;
  /** Quyền của vai trò, để giao diện ẩn/hiện chức năng (máy chủ vẫn kiểm lại). */
  permissions: Permission[];
  csrfToken: string;
}

// ---------- người dùng
export const UserInput = z.object({
  username: SetupInput.shape.username,
  fullName: str(100).min(1),
  role: z.enum(['manager', 'dispatcher', 'tech', 'storekeeper']),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(200).optional(),
  active: z.boolean().default(true),
});
export interface UserDto {
  id: string;
  username: string;
  fullName: string;
  role: SystemRole;
  active: boolean;
  lastLoginAt: number | null;
  createdAt: number;
}

// ---------- thông tin cơ sở
export const ShopInput = z.object({
  name: str(120).min(1, 'Nhập tên cơ sở'),
  address: str(300).default(''),
  phone: str(30).default(''),
  /** Múi giờ tính ngày của phiếu và lịch; trống = múi giờ của máy chạy phần mềm. */
  timezone: str(60).default(''),
  /** Tài khoản nhận chuyển khoản (hiện mã VietQR trên phiếu). */
  bankBin: str(6).default(''),
  bankAccountNo: str(19).default(''),
  bankAccountName: str(60).default(''),
  /** Khổ giấy in phiếu (máy in nhiệt) và có tự in sau khi nhận yêu cầu không. */
  paperWidth: z.enum(['80', '58']).default('80'),
  autoPrint: z.boolean().default(false),
  /** Lời cảm ơn cuối phiếu in. */
  receiptFooter: str(200).default(''),
  /** Phí khảo sát tại nơi làm khi khách không làm (BR-10), đồng. */
  inspectionFee: z.number().int().min(0).max(100_000_000).default(0),
  /** Thời gian di chuyển tối thiểu giữa hai lượt của cùng một nhân viên, phút (BR-31). */
  travelBufferMin: z.number().int().min(0).max(240).default(30),
  /** Độ dài mặc định một lượt đến, phút (gợi ý khi hẹn lịch). */
  visitMinutes: z.number().int().min(15).max(720).default(90),
  /** Số ngày cam kết làm lại miễn phí mặc định cho dòng công (BR-19). */
  laborWarrantyDays: z.number().int().min(0).max(3650).default(3),
  /** Phụ cấp mỗi lượt cho mỗi nhân viên (đi lại, ăn trưa), đồng (TC-08). */
  visitAllowance: z.number().int().min(0).max(10_000_000).default(0),
  /** Phụ cấp ngoài giờ mỗi lượt khi check-out từ giờ này trở đi (giờ cơ sở, 0 = tắt) (TC-08). */
  overtimeFromHour: z.number().int().min(0).max(23).default(0),
  overtimeAllowance: z.number().int().min(0).max(10_000_000).default(0),
  /** Tiền cọc gợi ý khi nhận yêu cầu, phần trăm báo giá dự kiến (0 = không gợi ý) (BR-17). */
  depositPercent: z.number().int().min(0).max(100).default(0),
  /** Điều khoản in trên phiếu việc / biên bản nghiệm thu (cam kết làm lại, đồ dễ vỡ, tài sản có giá trị…). */
  intakeTerms: str(1000).default(''),
});
export type ShopDto = z.infer<typeof ShopInput>;
