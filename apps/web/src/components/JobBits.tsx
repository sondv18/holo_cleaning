// SPDX-License-Identifier: GPL-3.0-or-later
// Mảnh giao diện dùng chung cho phiếu việc: nhãn trạng thái, mức ưu tiên, hạng mục, lượt đến.
import { JOB_STATUS_COLORS, JOB_STATUS_LABELS, PRIORITY_COLORS, PRIORITY_LABELS, VISIT_KIND_LABELS, VISIT_STATUS_LABELS, type JobStatus, type Priority, type VisitDto } from '@cleaning/shared';
import { t } from '../lib/i18n.ts';
import { Badge } from './ui.tsx';

export function StatusBadge({ status, result }: { status: JobStatus; result?: 'completed' | 'not_done' | null }) {
  return (
    <Badge color={JOB_STATUS_COLORS[status]}>
      {t(JOB_STATUS_LABELS[status])}
      {result === 'not_done' && status !== 'cancelled' ? ` · ${t('Không làm')}` : ''}
    </Badge>
  );
}

/** Mức ưu tiên: Bình thường không hiện nhãn cho đỡ rối. */
export function PriorityBadge({ priority, always }: { priority: Priority; always?: boolean }) {
  if (priority === 'normal' && !always) return null;
  return <Badge color={PRIORITY_COLORS[priority]}>{t(PRIORITY_LABELS[priority])}</Badge>;
}

/** Hạng mục · loại nơi làm · diện tích. */
export const deviceName = (j: { device: string; placeType?: string; areaM2?: number }) => [j.device, j.placeType, j.areaM2 ? `${j.areaM2} m²` : ''].filter(Boolean).join(' · ');

const VISIT_COLORS: Record<VisitDto['status'], string> = { planned: 'blue', in_progress: 'amber', done: 'green', cancelled: 'slate' };
export function VisitBadge({ v }: { v: Pick<VisitDto, 'status' | 'kind' | 'late'> }) {
  return (
    <Badge color={v.late ? 'red' : VISIT_COLORS[v.status]}>
      {t(VISIT_KIND_LABELS[v.kind])} · {v.late ? t('Trễ hẹn') : t(VISIT_STATUS_LABELS[v.status])}
    </Badge>
  );
}

/** Giờ ngắn HH:MM theo giờ máy. */
export const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
