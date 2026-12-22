// SPDX-License-Identifier: GPL-3.0-or-later
// Khiếu nại của khách (BR-43): danh sách đang mở và đã xử lý trên mọi phiếu. Ghi khiếu nại ở chi tiết phiếu;
// xử lý ở đây hoặc ở phiếu: làm lại (tự mở phiếu làm lại), hoàn tiền, bồi thường hoặc bác bỏ có lý do.
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquareWarning } from 'lucide-react';
import type { ComplaintDto } from '@cleaning/shared';
import { api } from '../lib/api.ts';
import { t } from '../lib/i18n.ts';
import { useApp } from '../lib/store.ts';
import { Button, Card, Empty, Loading, PageHeader } from '../components/ui.tsx';
import { ComplaintList, ResolveDialog } from '../components/CleaningPanels.tsx';

type St = 'open' | 'resolved' | 'all';
const ST_LABELS: Record<St, string> = { open: 'Đang mở', resolved: 'Đã xử lý', all: 'Tất cả' };

export default function Complaints() {
  const can = useApp((s) => s.can);
  const qc = useQueryClient();
  const [st, setSt] = useState<St>('open');
  const [solve, setSolve] = useState<ComplaintDto | null>(null);
  const q = useQuery({ queryKey: ['complaints', st], queryFn: () => api.get<ComplaintDto[]>(`/complaints?status=${st}`) });
  return (
    <div className="space-y-4">
      <PageHeader title={t('Khiếu nại')} subtitle={t('Ghi khiếu nại ở chi tiết phiếu việc; xử lý bằng làm lại, hoàn tiền, bồi thường hoặc bác bỏ có lý do.')} />
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ST_LABELS) as St[]).map((k) => (
          <Button key={k} size="sm" variant={st === k ? 'primary' : 'outline'} onClick={() => setSt(k)}>
            {t(ST_LABELS[k])}
          </Button>
        ))}
      </div>
      <Card>
        {q.isLoading ? (
          <Loading />
        ) : !q.data?.length ? (
          <Empty icon={<MessageSquareWarning size={28} />} title={t('Không có khiếu nại')} />
        ) : (
          <ComplaintList list={q.data} showJob onSolve={can('complaint.manage') ? setSolve : undefined} />
        )}
      </Card>
      {solve && (
        <ResolveDialog
          c={solve}
          canRework
          onClose={() => setSolve(null)}
          onDone={() => {
            void qc.invalidateQueries({ queryKey: ['complaints'] });
            void qc.invalidateQueries({ queryKey: ['job', solve.jobId] });
          }}
        />
      )}
    </div>
  );
}
