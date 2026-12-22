// SPDX-License-Identifier: GPL-3.0-or-later
// Nghiệp vụ dịch vụ vệ sinh tại nhà khách, văn phòng: bảng giá (theo giờ, theo m², trọn gói), nhân viên, dụng cụ, hóa chất,
// PHIẾU VIỆC nhiều trạng thái (docs/02-dac-ta.md). Điều phối lịch và giờ công ở dispatch.ts.
// Tiền là số nguyên đồng, thời gian là mili-giây UTC.
import { z } from 'zod';

const str = (max: number) => z.string().trim().max(max);
const money = z.number().int().min(0).max(1_000_000_000);
const id = z.string().min(1).max(64);
const optId = z
  .string()
  .max(64)
  .nullish()
  .transform((v) => v || null);
const clientKey = z.string().min(8).max(64);
const optTime = z
  .number()
  .int()
  .min(0)
  .nullish()
  .transform((v) => v || null);

// ---------- công (bảng giá công) và hoa hồng nhân viên
export const COMMISSION_KINDS = ['percent', 'fixed'] as const;
export type CommissionKind = (typeof COMMISSION_KINDS)[number];

// Cách tính giá một dịch vụ: theo giờ (số lượng = số giờ), theo m² (số lượng = diện tích), trọn gói (số lượng = số gói) (BR-37)
export const PRICE_UNITS = ['hour', 'm2', 'package'] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];
export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = { hour: 'Theo giờ', m2: 'Theo m²', package: 'Trọn gói' };
export const PRICE_UNIT_SHORT: Record<PriceUnit, string> = { hour: 'giờ', m2: 'm²', package: 'gói' };

export const ServiceInput = z.object({
  name: str(120).min(1, 'Nhập tên công việc'),
  groupName: str(60).default(''),
  /** Đơn giá cho một đơn vị (một giờ, một m², một gói). */
  price: money,
  unit: z.enum(PRICE_UNITS).default('package'),
  /** Số lượng tối thiểu tính tiền (ví dụ tối thiểu 3 giờ, 30 m²); 0 = không có. */
  minQty: z.number().int().min(0).max(100000).default(0),
  /** Hoa hồng cho nhân viên: phần trăm (0–100) trên tiền công sau giảm giá, hoặc số tiền cố định mỗi lần làm (BR-22). */
  commissionKind: z.enum(COMMISSION_KINDS).default('percent'),
  commissionValue: money.default(0),
  /** Cam kết làm lại miễn phí trong bao nhiêu ngày sau nghiệm thu (0 = không cam kết). */
  warrantyDays: z.number().int().min(0).max(3650).default(3),
  sort: z.number().int().min(0).max(100000).default(0),
  active: z.boolean().default(true),
});
export interface ServiceDto extends z.infer<typeof ServiceInput> {
  id: string;
}

// ---------- loại vệ sinh, khu vực (dùng để điều phối nhân viên vệ sinh, BR-30)
export const NamedInput = z.object({
  name: str(80).min(1, 'Nhập tên'),
  sort: z.number().int().min(0).max(100000).default(0),
  active: z.boolean().default(true),
});
export interface NamedDto extends z.infer<typeof NamedInput> {
  id: string;
  /** Chỉ loại vệ sinh: checklist mặc định, mỗi dòng một việc (BR-40). */
  checklist?: string;
}
/** Loại vệ sinh (bảng skills) có checklist mặc định chép vào phiếu khi nhận yêu cầu (BR-40). */
export const SkillInput = NamedInput.extend({ checklist: str(3000).default('') });

// ---------- nhân viên
export const StaffInput = z.object({
  name: str(80).min(1, 'Nhập tên nhân viên'),
  phone: str(30).default(''),
  /** Tài khoản đăng nhập của chính nhân viên (không bắt buộc): để nhân viên thấy lịch, việc, tiền công của mình. */
  userId: optId,
  sort: z.number().int().min(0).max(100000).default(0),
  active: z.boolean().default(true),
  /** Nhân viên vệ sinh: được phân lịch, có dòng công. Không phải nhân viên: chỉ để tính lương cứng. */
  isTech: z.boolean().default(true),
  /** Loại vệ sinh (id) và khu vực phụ trách (id) để gợi ý điều phối. */
  skillIds: z.array(id).max(50).default([]),
  areaIds: z.array(id).max(100).default([]),
  /** Đơn giá giờ công, đồng/giờ (0 = không tính tiền theo giờ) (TC-07). */
  hourlyRate: money.default(0),
});
export interface StaffDto extends z.infer<typeof StaffInput> {
  id: string;
}

// ---------- dụng cụ, hóa chất, vật tư (kho)
/** Dụng cụ phải thu hồi đủ sau mỗi việc; hóa chất và vật tư tiêu hao trả lại phần thừa (BR-41). */
export const PART_KINDS = ['chemical', 'tool', 'material'] as const;
export type PartKind = (typeof PART_KINDS)[number];
export const PART_KIND_LABELS: Record<PartKind, string> = { chemical: 'Hóa chất', tool: 'Dụng cụ', material: 'Vật tư tiêu hao' };
export const PartInput = z.object({
  kind: z.enum(PART_KINDS).default('chemical'),
  sku: str(40).default(''),
  name: str(160).min(1, 'Nhập tên vật tư'),
  unit: str(20).default('cái'),
  /** Giá bán cho khách (trên báo giá). */
  price: money,
  minStock: z.number().int().min(0).max(1_000_000).default(0),
  /** Cam kết theo vật tư bán cho khách, ngày (thường 0). */
  warrantyDays: z.number().int().min(0).max(3650).default(0),
  active: z.boolean().default(true),
});
export interface PartDto extends z.infer<typeof PartInput> {
  id: string;
  stock: number;
  /** Giá vốn bình quân hiện tại (BR-13). */
  cost: number;
  /** Đã duyệt trên phiếu đang mở mà chưa xuất (đang chờ vật tư). */
  reserved: number;
  /** Đang cấp cho đội ở các phiếu, chưa thu hồi (BR-41). */
  out: number;
}
export const StockInInput = z.object({
  clientKey,
  partId: id,
  qty: z.number().int().min(1).max(100000),
  unitCost: money,
  supplier: str(120).default(''),
  note: str(300).default(''),
});
export const StockAdjustInput = z.object({
  partId: id,
  /** Số lượng thực tế sau kiểm kê. */
  counted: z.number().int().min(0).max(1_000_000),
  reason: str(300).min(1, 'Nhập lý do điều chỉnh'),
});
export type StockMoveKind = 'in' | 'issue' | 'return' | 'adjust' | 'supply' | 'recover' | 'lost';
export interface StockMoveDto {
  id: string;
  partId: string;
  partName: string;
  kind: StockMoveKind;
  qty: number;
  unitCost: number;
  jobId: string | null;
  jobCode: string | null;
  note: string;
  by: string | null;
  at: number;
}

// ---------- phiếu việc
export const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type Priority = (typeof PRIORITIES)[number];
export const PRIORITY_LABELS: Record<Priority, string> = { low: 'Không gấp', normal: 'Bình thường', high: 'Gấp', urgent: 'Khẩn cấp' };
export const PRIORITY_COLORS: Record<Priority, string> = { low: 'slate', normal: 'blue', high: 'amber', urgent: 'red' };

export const JOB_STATUSES = ['new', 'scheduled', 'surveying', 'quoted', 'waiting_parts', 'working', 'checking', 'ready', 'done', 'cancelled'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  new: 'Mới nhận',
  scheduled: 'Đã hẹn lịch',
  surveying: 'Đang khảo sát',
  quoted: 'Chờ khách duyệt',
  waiting_parts: 'Chờ vật tư, hẹn lại',
  working: 'Đang làm',
  checking: 'Kiểm tra',
  ready: 'Chờ nghiệm thu',
  done: 'Đã nghiệm thu',
  cancelled: 'Đã hủy',
};
export const JOB_STATUS_COLORS: Record<JobStatus, string> = {
  new: 'slate',
  scheduled: 'sky',
  surveying: 'blue',
  quoted: 'amber',
  waiting_parts: 'violet',
  working: 'blue',
  checking: 'teal',
  ready: 'emerald',
  done: 'slate',
  cancelled: 'red',
};
/** Phiếu chưa xong (chưa nghiệm thu, chưa hủy). */
export const OPEN_STATUSES: JobStatus[] = ['new', 'scheduled', 'surveying', 'quoted', 'waiting_parts', 'working', 'checking', 'ready'];
export const isFinal = (s: JobStatus) => s === 'done' || s === 'cancelled';

/**
 * Chuyển trạng thái bằng tay (BR-06). Các bước khác đi qua thao tác riêng:
 * hẹn lịch → scheduled; nhân viên đến nơi (check-in) → surveying; báo giá → quoted; khách duyệt → waiting_parts/working,
 * từ chối hết → ready (không sửa); nghiệm thu → done; hủy → cancelled.
 */
export const JOB_FLOW: Record<JobStatus, JobStatus[]> = {
  new: [],
  scheduled: ['surveying'],
  surveying: ['ready'],
  quoted: [],
  waiting_parts: ['working', 'ready'],
  working: ['checking', 'waiting_parts', 'ready'],
  checking: ['ready', 'working'],
  ready: ['working'],
  done: [],
  cancelled: [],
};
/** Báo giá (lần đầu hoặc phát sinh) được lập ở các trạng thái này (báo giá qua điện thoại khi chưa khảo sát cũng được). */
export const QUOTABLE: JobStatus[] = ['new', 'scheduled', 'surveying', 'quoted', 'waiting_parts', 'working', 'checking'];

export const PAY_METHODS = ['cash', 'transfer', 'card'] as const;
export type PayMethod = (typeof PAY_METHODS)[number];
export const PAY_METHOD_LABELS: Record<PayMethod, string> = { cash: 'Tiền mặt', transfer: 'Chuyển khoản', card: 'Thẻ' };

export const APPROVAL_CHANNELS = ['on_site', 'phone', 'message'] as const;
export type ApprovalChannel = (typeof APPROVAL_CHANNELS)[number];
export const APPROVAL_CHANNEL_LABELS: Record<ApprovalChannel, string> = { on_site: 'Tại nhà khách', phone: 'Gọi điện', message: 'Tin nhắn' };

const phone = str(20)
  .default('')
  .transform((v) => v.replace(/[^\d+]/g, ''));

export const JobCreateInput = z.object({
  /** Chống tạo trùng khi bấm hai lần hoặc mạng gửi lại (BR-03). */
  clientKey,
  /** Khách cũ (id) hoặc khách mới (tên, số điện thoại) (BR-01). */
  customerId: optId,
  customerName: str(80).default(''),
  customerPhone: phone,
  /** Địa chỉ làm việc (nhà khách) và khu vực để điều phối (BR-01, BR-30). */
  address: str(300).min(1, 'Nhập địa chỉ làm việc'),
  areaId: optId,
  /** Loại vệ sinh cần (skillId): vệ sinh căn hộ, sau xây dựng, giặt sofa, kính… */
  skillId: optId,
  /** Hạng mục vệ sinh: tổng vệ sinh căn hộ 2 phòng ngủ, vệ sinh sau xây dựng, giặt sofa… */
  device: str(160).min(1, 'Nhập hạng mục vệ sinh'),
  /** Loại nơi làm: căn hộ, nhà phố, văn phòng, nhà xưởng… */
  placeType: str(60).default(''),
  /** Diện tích cần làm, m² (0 = chưa rõ); dùng để báo giá theo m² và tính năng suất (BR-01, BR-36). */
  areaM2: z.number().int().min(0).max(1_000_000).default(0),
  /** Số người cần cho một lượt; đội ít hơn thì báo thiếu nhân sự (BR-44). */
  teamSize: z.number().int().min(1).max(10).default(1),
  /** Yêu cầu đặc biệt: vật nuôi, đồ dễ vỡ, không dùng hóa chất mạnh… */
  issue: str(1000).default(''),
  priority: z.enum(PRIORITIES).default('normal'),
  /** Giờ khách mong nhân viên đến (gợi ý cho lịch hẹn đầu tiên). */
  requestedAt: optTime,
  /** Lối vào, gửi xe, giờ có người ở nhà… */
  accessNote: str(500).default(''),
  intakeNote: str(500).default(''),
  /** Chi phí dự kiến báo miệng lúc nhận (chưa phải báo giá). */
  estimate: money.default(0),
  techStaffId: optId,
  /** Phiếu làm lại: id phiếu gốc đã nghiệm thu (BR-19). */
  warrantyOf: optId,
  /** Phiếu tạo từ lịch vệ sinh định kỳ (BR-35). */
  planId: optId,
  /** Cọc lúc nhận yêu cầu (không bắt buộc). */
  deposit: z.object({ method: z.enum(PAY_METHODS), amount: money }).nullish(),
});
export const JobEditInput = JobCreateInput.omit({ clientKey: true, deposit: true, warrantyOf: true, techStaffId: true, planId: true }).extend({
  reason: str(300).min(1, 'Nhập lý do sửa phiếu'),
});
export const JobStatusInput = z.object({
  /** Trạng thái người dùng đang thấy: khác trạng thái thật thì báo xung đột (BR-06). */
  from: z.enum(JOB_STATUSES),
  to: z.enum(JOB_STATUSES),
  /** Chuyển sang Chờ nghiệm thu vì không làm được / khách thôi làm (BR-10). */
  notDone: z.boolean().default(false),
  note: str(500).default(''),
});

export const LINE_KINDS = ['part', 'labor'] as const;
export type LineKind = (typeof LINE_KINDS)[number];
export type LineState = 'pending' | 'approved' | 'declined';

export const QuoteLineInput = z.object({
  kind: z.enum(LINE_KINDS),
  partId: optId,
  serviceId: optId,
  /** Tên tự nhập (khi không chọn từ danh mục, chỉ dòng công). */
  name: str(160).default(''),
  /** Số lượng theo đơn vị: số giờ, số m², số gói, số món. */
  qty: z.number().int().min(1).max(100000).default(1),
  /** Giá bán; bỏ trống = giá danh mục. Khác danh mục cần quyền sửa giá (BR-08). */
  price: money.optional(),
  /** Nhân viên làm dòng công; bỏ trống = nhân viên chính của phiếu. */
  staffId: optId,
  warrantyDays: z.number().int().min(0).max(3650).optional(),
  /** Dòng trên phiếu gốc được bảo hành (chỉ phiếu làm lại) (BR-19). */
  warrantyLineId: optId,
});
export const QuoteInput = z.object({
  from: z.enum(JOB_STATUSES),
  diagnosis: str(1000).default(''),
  /** Các dòng CHỜ DUYỆT mới (thay toàn bộ dòng chờ duyệt cũ). Dòng đã duyệt giữ nguyên (BR-08). */
  lines: z.array(QuoteLineInput).max(40),
  /** Bỏ trống = giữ nguyên giá trị đang có trên phiếu. */
  inspectionFee: money.optional(),
  discount: money.optional(),
  discountReason: str(300).optional(),
});
export const ApproveInput = z.object({
  from: z.literal('quoted'),
  approve: z.array(id).max(60).default([]),
  decline: z.array(id).max(60).default([]),
  channel: z.enum(APPROVAL_CHANNELS).default('on_site'),
  note: str(300).default(''),
});
export const AssignInput = z.object({ techStaffId: id, note: str(300).default('') });
export const IssuePartInput = z.object({ clientKey, lineId: id, qty: z.number().int().min(1).max(999) });
export const ReturnPartInput = z.object({ lineId: id, qty: z.number().int().min(1).max(999), reason: str(300).min(1, 'Nhập lý do hoàn kho') });
const pay = z.object({
  method: z.enum(PAY_METHODS),
  amount: money,
  /** nhân viên thu tiền mặt tại nhà khách (thu hộ, COD): tiền vào quỹ khi nhân viên nộp lại (BR-33). */
  collectorStaffId: optId,
});
export const PaymentInput = pay.extend({ clientKey, amount: money.min(1, 'Nhập số tiền'), note: str(300).default('') });
export const RefundInput = z.object({ clientKey, method: z.enum(PAY_METHODS), amount: money.min(1, 'Nhập số tiền'), reason: str(300).min(1, 'Nhập lý do hoàn tiền') });
export const AcceptInput = z.object({
  clientKey,
  from: z.literal('ready'),
  /** Thu nốt khi nghiệm thu; tổng phải bằng số còn phải trả (BR-16). */
  payments: z.array(pay).max(3).default([]),
  /** Khách trả trước nhiều hơn số phải trả: hoàn lại bằng hình thức này. */
  refundMethod: z.enum(PAY_METHODS).default('cash'),
  /** Người nghiệm thu, ký biên bản phía khách. */
  signerName: str(80).min(1, 'Nhập tên người nghiệm thu'),
  signerPhone: str(20).default(''),
  /** Khách đánh giá chất lượng 1–5 sao, 0 = không đánh giá (BR-24). */
  rating: z.number().int().min(0).max(5).default(0),
  note: str(300).default(''),
});
export const JobCancelInput = z.object({
  reason: str(300).min(1, 'Nhập lý do hủy phiếu'),
  /** Phiếu đã thu tiền: hoàn lại bằng hình thức này (BR-17). */
  refundMethod: z.enum(PAY_METHODS).default('cash'),
});
/** Khách chưa đạt khi nghiệm thu: yêu cầu làm lại, phiếu về Đang làm (BR-42). */
export const ReworkInput = z.object({ from: z.literal('ready'), reason: str(300).min(1, 'Nhập điểm khách chưa đạt') });
export const NoteInput = z.object({ note: str(1000).min(1, 'Nhập ghi chú') });
export const PHOTO_KINDS = ['before', 'work', 'after'] as const;
export type PhotoKind = (typeof PHOTO_KINDS)[number];
export const PHOTO_KIND_LABELS: Record<PhotoKind, string> = { before: 'Trước khi làm', work: 'Trong khi làm', after: 'Sau khi làm' };
export const PhotoInput = z.object({
  kind: z.enum(PHOTO_KINDS).default('before'),
  /** data:image/jpeg;base64,… đã thu nhỏ ở trình duyệt (BR-05). */
  dataUrl: z.string().max(2_200_000),
  caption: str(120).default(''),
});

export const JOB_FILTERS = ['open', 'mine', 'unscheduled', 'late', 'short', 'ready', 'quoted', 'done', 'cancelled', 'all'] as const;
export type JobFilter = (typeof JOB_FILTERS)[number];
export const JobListQuery = z.object({
  q: str(80).default(''),
  filter: z.enum(JOB_FILTERS).default('open'),
  status: z.enum(JOB_STATUSES).optional(),
  tech: z.string().max(64).optional(),
  area: z.string().max(64).optional(),
  priority: z.enum(PRIORITIES).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(200),
});

export interface JobLineDto {
  id: string;
  kind: LineKind;
  partId: string | null;
  serviceId: string | null;
  name: string;
  qty: number;
  price: number;
  amount: number;
  state: LineState;
  round: number;
  staffId: string | null;
  staffName: string;
  issuedQty: number;
  /** Giá vốn vật tư đã xuất (tổng). */
  cost: number;
  warrantyDays: number;
  warrantyUntil: number | null;
  /** Dòng miễn phí do còn bảo hành phiếu gốc. */
  underWarranty: boolean;
  warrantyLineId: string | null;
  commission: number;
  decidedAt: number | null;
}
export interface JobPaymentDto {
  id: string;
  kind: 'deposit' | 'payment' | 'refund';
  method: PayMethod;
  amount: number;
  note: string;
  day: string;
  by: string | null;
  at: number;
  /** nhân viên thu tại nhà khách (nếu có) và lúc đã nộp lại quỹ. */
  collectorStaffId: string | null;
  collectorName: string;
  remittedAt: number | null;
}
export type JobEventKind =
  | 'create'
  | 'status'
  | 'quote'
  | 'approve'
  | 'assign'
  | 'visit'
  | 'checkin'
  | 'checkout'
  | 'issue'
  | 'return'
  | 'payment'
  | 'refund'
  | 'accept'
  | 'cancel'
  | 'edit'
  | 'note'
  | 'photo'
  | 'warranty'
  | 'rework'
  | 'checklist'
  | 'supply'
  | 'complaint';
export interface JobEventDto {
  id: string;
  kind: JobEventKind;
  fromStatus: JobStatus | null;
  toStatus: JobStatus | null;
  note: string;
  by: string | null;
  at: number;
}
/** Số phiếu theo trạng thái, cộng số phiếu trễ hẹn, chưa có lịch, thiếu nhân sự, khiếu nại đang mở. */
export type StatusCounts = Record<JobStatus, number> & { late: number; unscheduled: number; short: number; complaints: number };

export interface JobListItemDto {
  id: string;
  code: string;
  status: JobStatus;
  result: 'completed' | 'not_done' | null;
  customerName: string;
  customerPhone: string;
  address: string;
  areaId: string | null;
  areaName: string;
  skillId: string | null;
  skillName: string;
  device: string;
  placeType: string;
  areaM2: number;
  teamSize: number;
  issue: string;
  priority: Priority;
  techStaffId: string | null;
  techName: string;
  requestedAt: number | null;
  /** Lịch hẹn sắp tới (hoặc đang làm) của phiếu. */
  nextVisitAt: number | null;
  /** Trễ hẹn: đã qua giờ hẹn mà nhân viên chưa check-in (BR-15). */
  late: boolean;
  due: number;
  paid: number;
  isWarranty: boolean;
  planId: string | null;
  createdAt: number;
  statusAt: number;
  doneAt: number | null;
}
export interface JobDto extends JobListItemDto {
  day: string;
  customerId: string;
  accessNote: string;
  intakeNote: string;
  estimate: number;
  warrantyOf: string | null;
  warrantyOfCode: string | null;
  diagnosis: string;
  inspectionFee: number;
  discount: number;
  discountReason: string;
  quoteRound: number;
  approvedAmount: number;
  pendingAmount: number;
  balance: number;
  partsCost: number;
  rating: number;
  /** Số lần khách yêu cầu làm lại khi nghiệm thu (BR-42). */
  reworkCount: number;
  /** Giá vốn hóa chất đã dùng và dụng cụ mất của phiếu (BR-41). */
  suppliesCost: number;
  checklist: ChecklistItemDto[];
  supplies: SupplyDto[];
  complaints: ComplaintDto[];
  signerName: string;
  signerPhone: string;
  cancelReason: string | null;
  createdBy: string | null;
  /** Phút từ lúc nhận yêu cầu tới lần check-in đầu tiên (thời gian phản hồi) (BR-36). */
  responseMinutes: number | null;
  /** Tổng phút công đã ghi trên các lượt đến (mọi nhân viên). */
  laborMinutes: number;
  lines: JobLineDto[];
  payments: JobPaymentDto[];
  events: JobEventDto[];
  photos: { id: string; kind: PhotoKind; caption: string; at: number }[];
  /** Phiếu làm lại đã mở từ phiếu này. */
  warrantyJobs: { id: string; code: string; status: JobStatus }[];
}
export interface JobCreateResultDto {
  job: JobDto;
  /** Cảnh báo không chặn: thiết bị đang có phiếu mở, phiếu gốc hết bảo hành… */
  warnings: string[];
}
export interface WarrantyLookupDto {
  jobs: (JobListItemDto & { lines: { id: string; name: string; warrantyUntil: number | null; active: boolean }[] })[];
}

/** Tiền của phiếu (BR-10, BR-16): khách chỉ trả các dòng đã duyệt; không duyệt dòng nào thì trả phí khảo sát. */
export function jobDue(approvedAmount: number, discount: number, inspectionFee: number): number {
  return approvedAmount > 0 ? Math.max(0, approvedAmount - discount) : inspectionFee;
}

/** Ngày yyyy-mm-dd theo múi giờ (không phụ thuộc múi giờ của máy). */
export function dayOf(ms: number, timeZone?: string): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: timeZone || undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms));
  const get = (k: string) => p.find((x) => x.type === k)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Ngày giờ (yyyy-mm-dd hh:mm, 24 giờ) theo múi giờ cho trước; không có thì theo giờ máy. */
export function dateTimeOf(ms: number, timeZone?: string): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: timeZone || undefined, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms));
  const get = (k: string) => p.find((x) => x.type === k)!.value;
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
}

/** Hoa hồng một dòng công (BR-22): phần trăm trên tiền sau giảm giá, hoặc cố định theo số lần làm. */
export function lineCommission(kind: CommissionKind, value: number, amountAfterDiscount: number, qty: number): number {
  return kind === 'percent' ? Math.round((amountAfterDiscount * Math.min(value, 100)) / 100) : value * qty;
}

/** Chia giảm giá cho các dòng theo tỷ lệ tiền, tổng khớp từng đồng. */
export function splitDiscount(amounts: number[], discount: number): number[] {
  const total = amounts.reduce((a, b) => a + b, 0);
  if (!total || !discount) return amounts.map(() => 0);
  const parts = amounts.map((a) => Math.floor((a * discount) / total));
  let rest = discount - parts.reduce((a, b) => a + b, 0);
  const order = amounts.map((a, i) => [a, i] as const).sort((x, y) => y[0] - x[0]);
  for (let k = 0; rest > 0; k = (k + 1) % order.length, rest--) {
    const i = order[k]![1];
    parts[i] = parts[i]! + 1;
  }
  return parts;
}

/** Giá vốn bình quân gia quyền sau khi nhập thêm (BR-13), làm tròn đồng. */
export function movingAverageCost(stock: number, cost: number, inQty: number, inCost: number): number {
  const base = Math.max(stock, 0);
  if (base + inQty <= 0) return inCost;
  return Math.round((base * cost + inQty * inCost) / (base + inQty));
}

// ---------- checklist công việc (BR-40)
export const ChecklistAddInput = z.object({ name: str(160).min(1, 'Nhập việc cần làm') });
export const ChecklistTickInput = z.object({
  done: z.boolean(),
  /** Bỏ qua việc này (khách không cần, không làm được): bắt buộc lý do. */
  skipReason: str(300).default(''),
});
export interface ChecklistItemDto {
  id: string;
  name: string;
  state: 'todo' | 'done' | 'skipped';
  skipReason: string;
  by: string | null;
  at: number | null;
}

// ---------- cấp phát, thu hồi dụng cụ, hóa chất theo phiếu (BR-41)
export const SupplyIssueInput = z.object({
  clientKey,
  partId: id,
  qty: z.number().int().min(1).max(10000),
  /** Người nhận (trưởng nhóm); bỏ trống = nhân viên chính của phiếu. */
  staffId: optId,
});
export const SupplyReturnInput = z.object({
  /** Trả lại kho (dụng cụ, hóa chất còn thừa). */
  returned: z.number().int().min(0).max(10000).default(0),
  /** Báo mất, hỏng (chỉ dụng cụ): tính vào chi phí phiếu, bắt buộc lý do. Hóa chất không trả = đã dùng hết. */
  lost: z.number().int().min(0).max(10000).default(0),
  /** Hóa chất: phần không trả coi như đã dùng, chốt hết dòng. */
  close: z.boolean().default(false),
  reason: str(300).default(''),
});
export interface SupplyDto {
  id: string;
  partId: string;
  name: string;
  kind: PartKind;
  unit: string;
  qty: number;
  returnedQty: number;
  lostQty: number;
  /** Hóa chất đã chốt dùng hết phần không trả. */
  closed: boolean;
  /** Còn ở chỗ đội (chưa trả, chưa báo mất, chưa chốt). */
  outQty: number;
  unitCost: number;
  /** Giá vốn tính vào phiếu: hóa chất dùng + dụng cụ mất. */
  cost: number;
  staffId: string | null;
  staffName: string;
  at: number;
}
/** Số còn ở chỗ đội của một dòng cấp phát. */
export function supplyOut(s: { kind: PartKind; qty: number; returnedQty: number; lostQty: number; closed: boolean }): number {
  if (s.kind !== 'tool' && s.closed) return 0;
  return Math.max(0, s.qty - s.returnedQty - s.lostQty);
}
/** Giá vốn tính vào phiếu (BR-41): dụng cụ chỉ tính phần mất; hóa chất, vật tư tính phần đã dùng (không trả). */
export function supplyCost(s: { kind: PartKind; qty: number; returnedQty: number; lostQty: number; closed: boolean; unitCost: number }): number {
  if (s.kind === 'tool') return s.lostQty * s.unitCost;
  return Math.max(0, s.qty - s.returnedQty) * s.unitCost;
}

// ---------- khiếu nại (BR-43)
export const COMPLAINT_KINDS = ['quality', 'damage', 'late', 'staff', 'other'] as const;
export type ComplaintKind = (typeof COMPLAINT_KINDS)[number];
export const COMPLAINT_KIND_LABELS: Record<ComplaintKind, string> = {
  quality: 'Chưa sạch, chất lượng',
  damage: 'Hư hỏng, mất đồ',
  late: 'Trễ hẹn',
  staff: 'Thái độ nhân viên',
  other: 'Khác',
};
export const COMPLAINT_RESOLUTIONS = ['rework', 'refund', 'compensate', 'dismiss'] as const;
export type ComplaintResolution = (typeof COMPLAINT_RESOLUTIONS)[number];
export const COMPLAINT_RESOLUTION_LABELS: Record<ComplaintResolution, string> = {
  rework: 'Làm lại miễn phí',
  refund: 'Hoàn tiền',
  compensate: 'Bồi thường',
  dismiss: 'Bác bỏ, không có lỗi',
};
export const ComplaintInput = z.object({ clientKey, kind: z.enum(COMPLAINT_KINDS), content: str(1000).min(1, 'Nhập nội dung khiếu nại') });
export const ComplaintResolveInput = z.object({
  resolution: z.enum(COMPLAINT_RESOLUTIONS),
  note: str(500).min(1, 'Nhập cách xử lý'),
  /** Làm lại: id phiếu làm lại đã mở; hoàn tiền / bồi thường: số tiền đã chi (ghi nhận). */
  reworkJobId: optId,
  amount: money.default(0),
});
export interface ComplaintDto {
  id: string;
  jobId: string;
  jobCode: string;
  customerName: string;
  kind: ComplaintKind;
  content: string;
  status: 'open' | 'resolved';
  resolution: ComplaintResolution | null;
  resolutionNote: string;
  amount: number;
  reworkJobId: string | null;
  reworkJobCode: string | null;
  by: string | null;
  at: number;
  resolvedBy: string | null;
  resolvedAt: number | null;
}
