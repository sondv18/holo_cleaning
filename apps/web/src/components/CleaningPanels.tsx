// SPDX-License-Identifier: GPL-3.0-or-later
// Thẻ riêng của dịch vụ vệ sinh trên chi tiết phiếu: checklist công việc (BR-40), cấp phát và thu hồi dụng cụ, hóa chất (BR-41),
// khiếu nại (BR-43). Mỗi thao tác lưu xong thay ngay dữ liệu phiếu bằng bản máy chủ trả về.
import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Check, ListChecks, MessageSquareWarning, PackageMinus, PackagePlus, SkipForward, Trash2, Undo2 } from 'lucide-react';
import {
  COMPLAINT_KIND_LABELS,
  COMPLAINT_KINDS,
  COMPLAINT_RESOLUTION_LABELS,
  COMPLAINT_RESOLUTIONS,
  PART_KIND_LABELS,
  isFinal,
  type ComplaintDto,
  type ComplaintKind,
  type ComplaintResolution,
  type JobDto,
  type PartDto,
  type StaffDto,
  type SupplyDto,
} from '@cleaning/shared';
import { api } from '../lib/api.ts';
import { t } from '../lib/i18n.ts';
import { fmtDateTime, fmtVnd } from '../lib/format.ts';
import { useApp } from '../lib/store.ts';
import { useAct } from '../lib/act.ts';
import { newKey } from '../lib/live.ts';
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea, cx } from './ui.tsx';

type OnChange = (r: JobDto | undefined) => void;

// ---------- checklist (BR-40)
export function ChecklistCard({ job: j, onChange }: { job: JobDto; onChange: OnChange }) {
  const can = useApp((s) => s.can);
  const { busy, run } = useAct([['jobs']]);
  const [name, setName] = useState('');
  const [skip, setSkip] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const open = !isFinal(j.status);
  const editable = open && (can('job.work') || can('visit.work'));
  const done = j.checklist.filter((c) => c.state !== 'todo').length;
  const tick = async (itemId: string, body: { done: boolean; skipReason?: string }) =>
    onChange(await run(`c${itemId}`, () => api.post<JobDto>(`/jobs/${j.id}/checklist/${itemId}`, body)));
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <ListChecks size={16} /> {t('Checklist công việc')}
        </span>
      }
      actions={j.checklist.length > 0 && <span className="text-xs font-semibold text-slate-500 tabular">{t('{done}/{total} việc', { done, total: j.checklist.length })}</span>}
    >
      {j.checklist.length === 0 && <p className="text-sm text-slate-500">{t('Chưa có checklist. Đặt checklist mặc định cho từng loại vệ sinh ở Cài đặt, hoặc thêm việc ngay tại đây.')}</p>}
      <ul className="divide-y divide-slate-100">
        {j.checklist.map((c) => (
          <li key={c.id} className="flex items-start gap-2 py-1.5 text-sm">
            <button
              type="button"
              disabled={!editable || busy === `c${c.id}`}
              onClick={() => void tick(c.id, { done: c.state !== 'done' })}
              className={cx(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                c.state === 'done' ? 'border-emerald-600 bg-emerald-600 text-white' : c.state === 'skipped' ? 'border-slate-300 bg-slate-100 text-slate-500' : 'border-slate-300',
              )}
              aria-label={c.name}
            >
              {c.state === 'done' && <Check size={13} />}
              {c.state === 'skipped' && <SkipForward size={11} />}
            </button>
            <span className="min-w-0 flex-1">
              <span className={cx(c.state === 'skipped' && 'text-slate-400 line-through')}>{c.name}</span>
              {c.state === 'skipped' && <span className="block text-xs text-slate-500">{t('Bỏ qua: {r}', { r: c.skipReason })}</span>}
              {c.state !== 'todo' && c.by && <span className="block text-xs text-slate-400">{`${c.by} · ${fmtDateTime(c.at)}`}</span>}
            </span>
            {editable && c.state === 'todo' && (
              <>
                <button type="button" className="text-xs text-slate-500 hover:text-slate-800" onClick={() => setSkip(c.id)}>
                  {t('Bỏ qua')}
                </button>
                {can('job.work') && (
                  <button
                    type="button"
                    className="text-slate-400 hover:text-red-600"
                    title={t('Xóa')}
                    onClick={async () => onChange(await run(`d${c.id}`, () => api.del<JobDto>(`/jobs/${j.id}/checklist/${c.id}`)))}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </>
            )}
            {editable && c.state === 'skipped' && (
              <button type="button" className="text-slate-400 hover:text-slate-800" title={t('Bỏ tích')} onClick={() => void tick(c.id, { done: false })}>
                <Undo2 size={14} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {editable && (
        <div className="mt-2 flex gap-2">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Thêm việc cần làm')} className="h-9" />
          <Button
            size="sm"
            variant="outline"
            disabled={!name.trim()}
            loading={busy === 'add'}
            onClick={async () => {
              const r = await run('add', () => api.post<JobDto>(`/jobs/${j.id}/checklist`, { name }));
              if (r) {
                onChange(r);
                setName('');
              }
            }}
          >
            {t('Thêm')}
          </Button>
        </div>
      )}
      {skip && (
        <Modal
          open
          onClose={() => setSkip(null)}
          title={t('Bỏ qua việc này')}
          footer={
            <>
              <Button variant="outline" onClick={() => setSkip(null)}>
                {t('Đóng')}
              </Button>
              <Button
                disabled={!reason.trim()}
                loading={busy === `c${skip}`}
                onClick={async () => {
                  await tick(skip, { done: false, skipReason: reason });
                  setSkip(null);
                  setReason('');
                }}
              >
                {t('Bỏ qua')}
              </Button>
            </>
          }
        >
          <Field label={t('Lý do bỏ qua')} hint={t('Ví dụ: khách không cần, khu vực đang thi công')}>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} autoFocus />
          </Field>
        </Modal>
      )}
    </Card>
  );
}

// ---------- dụng cụ, hóa chất (BR-41)
export function SuppliesCard({ job: j, onChange }: { job: JobDto; onChange: OnChange }) {
  const can = useApp((s) => s.can);
  const [issue, setIssue] = useState(false);
  const [ret, setRet] = useState<SupplyDto | null>(null);
  const out = j.supplies.filter((s) => s.outQty > 0 && s.kind === 'tool').length;
  const canIssue = can('part.issue') && !isFinal(j.status);
  if (!j.supplies.length && !canIssue) return null;
  return (
    <Card
      title={t('Dụng cụ, hóa chất mang theo')}
      actions={
        canIssue && (
          <Button size="sm" variant="outline" onClick={() => setIssue(true)}>
            <PackageMinus size={14} /> {t('Cấp cho đội')}
          </Button>
        )
      }
    >
      {j.supplies.length === 0 ? (
        <p className="text-sm text-slate-500">{t('Cấp dụng cụ, hóa chất cho đội trước khi đi; dụng cụ phải thu hồi đủ trước khi nghiệm thu.')}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500">
              <th className="py-1 pr-2">{t('Tên')}</th>
              <th className="py-1 pr-2 text-right">{t('Cấp')}</th>
              <th className="py-1 pr-2 text-right">{t('Đã trả lại')}</th>
              <th className="py-1 pr-2 text-right">{t('Còn ở đội')}</th>
              <th className="py-1" />
            </tr>
          </thead>
          <tbody>
            {j.supplies.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 align-top">
                <td className="py-1.5 pr-2">
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-slate-500">
                    {t(PART_KIND_LABELS[s.kind])}
                    {s.staffName && ` · ${s.staffName}`}
                    {s.lostQty > 0 && ` · ${t('Mất, hỏng {n}', { n: s.lostQty })}`}
                    {s.closed && ` · ${t('Đã chốt dùng')}`}
                    {s.cost > 0 && ` · ${fmtVnd(s.cost)}`}
                  </div>
                </td>
                <td className="py-1.5 pr-2 text-right">
                  {s.qty} {s.unit}
                </td>
                <td className="py-1.5 pr-2 text-right">{s.returnedQty}</td>
                <td className={cx('py-1.5 pr-2 text-right font-semibold', s.outQty > 0 && s.kind === 'tool' ? 'text-amber-700' : '')}>{s.outQty}</td>
                <td className="py-1.5 text-right">
                  {can('part.issue') && s.outQty > 0 && j.status !== 'cancelled' && (
                    <Button size="sm" variant="ghost" onClick={() => setRet(s)}>
                      <PackagePlus size={14} /> {t('Thu hồi')}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {out > 0 && <p className="mt-2 text-xs text-amber-700">{t('Còn {n} dụng cụ chưa thu hồi: nghiệm thu, hủy phiếu sẽ bị chặn.', { n: out })}</p>}
      {issue && <IssueDialog job={j} onClose={() => setIssue(false)} onDone={onChange} />}
      {ret && <ReturnDialog job={j} s={ret} onClose={() => setRet(null)} onDone={onChange} />}
    </Card>
  );
}

function IssueDialog({ job: j, onClose, onDone }: { job: JobDto; onClose: () => void; onDone: OnChange }) {
  const parts = useQuery({ queryKey: ['parts'], queryFn: () => api.get<PartDto[]>('/parts') });
  const staff = useQuery({ queryKey: ['staff'], queryFn: () => api.get<StaffDto[]>('/staff') });
  const [partId, setPart] = useState('');
  const [qty, setQty] = useState(1);
  const [staffId, setStaff] = useState(j.techStaffId ?? '');
  const [key, setKey] = useState(newKey);
  const { busy, run } = useAct([['parts'], ['jobs']]);
  const list = (parts.data ?? []).filter((p) => p.active && p.kind !== 'material');
  const p = list.find((x) => x.id === partId);
  return (
    <Modal
      open
      onClose={onClose}
      title={t('Cấp dụng cụ, hóa chất cho đội')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('Đóng')}
          </Button>
          <Button
            disabled={!p || qty < 1 || qty > (p?.stock ?? 0)}
            loading={busy === 'i'}
            onClick={async () => {
              const r = await run('i', () => api.post<JobDto>(`/jobs/${j.id}/supplies`, { clientKey: key, partId, qty, staffId: staffId || null }), t('Đã cấp'));
              if (r) {
                onDone(r);
                setPart('');
                setQty(1);
                setKey(newKey());
              }
            }}
          >
            {t('Cấp')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label={t('Dụng cụ, hóa chất')}>
          <Select value={partId} onChange={(e) => setPart(e.target.value)}>
            <option value="">{t('Chọn')}</option>
            {list.map((x) => (
              <option key={x.id} value={x.id} disabled={x.stock <= 0}>
                {`${x.name} · ${t(PART_KIND_LABELS[x.kind])} · ${t('tồn {n}', { n: x.stock })}`}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Số lượng')} hint={p ? p.unit : undefined}>
            <Input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Math.round(Number(e.target.value) || 1)))} />
          </Field>
          <Field label={t('Người nhận')}>
            <Select value={staffId} onChange={(e) => setStaff(e.target.value)}>
              <option value="">{t('Nhân viên chính')}</option>
              {(staff.data ?? [])
                .filter((s) => s.isTech && s.active)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          </Field>
        </div>
        <p className="text-xs text-slate-500">{t('Dụng cụ phải trả lại hoặc báo mất; hóa chất không trả coi như đã dùng và tính vào chi phí việc khi nghiệm thu.')}</p>
      </div>
    </Modal>
  );
}

function ReturnDialog({ job: j, s, onClose, onDone }: { job: JobDto; s: SupplyDto; onClose: () => void; onDone: OnChange }) {
  const tool = s.kind === 'tool';
  const [returned, setReturned] = useState(s.outQty);
  const [lost, setLost] = useState(0);
  const [close, setClose] = useState(false);
  const [reason, setReason] = useState('');
  const { busy, run } = useAct([['parts'], ['jobs']]);
  const bad = returned + lost > s.outQty || (!returned && !lost && !close) || (lost > 0 && !reason.trim());
  return (
    <Modal
      open
      onClose={onClose}
      title={t('Thu hồi {name}', { name: s.name })}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('Đóng')}
          </Button>
          <Button
            disabled={bad}
            loading={busy === 'r'}
            onClick={async () => {
              const r = await run('r', () => api.post<JobDto>(`/jobs/${j.id}/supplies/${s.id}/return`, { returned, lost, close, reason }), t('Đã lưu'));
              if (r) {
                onDone(r);
                onClose();
              }
            }}
          >
            {t('Lưu')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">{t('Còn ở chỗ đội: {n} {u}', { n: s.outQty, u: s.unit })}</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Trả lại kho')}>
            <Input type="number" min={0} max={s.outQty} value={returned} onChange={(e) => setReturned(Math.max(0, Math.round(Number(e.target.value) || 0)))} />
          </Field>
          {tool && (
            <Field label={t('Mất, hỏng')}>
              <Input type="number" min={0} max={s.outQty} value={lost} onChange={(e) => setLost(Math.max(0, Math.round(Number(e.target.value) || 0)))} />
            </Field>
          )}
        </div>
        {!tool && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={close} onChange={(e) => setClose(e.target.checked)} /> {t('Phần còn lại đã dùng hết (chốt dòng)')}
          </label>
        )}
        <Field label={tool && lost > 0 ? t('Lý do mất, hỏng') : t('Ghi chú')}>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

// ---------- khiếu nại (BR-43)
export function ComplaintsCard({ job: j, onChange }: { job: JobDto; onChange: OnChange }) {
  const can = useApp((s) => s.can);
  const [add, setAdd] = useState(false);
  const [solve, setSolve] = useState<ComplaintDto | null>(null);
  const manage = can('complaint.manage');
  if (!j.complaints.length && !(manage && j.status === 'done')) return null;
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <MessageSquareWarning size={16} /> {t('Khiếu nại')}
        </span>
      }
      actions={
        manage &&
        j.status !== 'cancelled' && (
          <Button size="sm" variant="outline" onClick={() => setAdd(true)}>
            {t('Ghi khiếu nại')}
          </Button>
        )
      }
    >
      {j.complaints.length === 0 ? (
        <p className="text-sm text-slate-500">{t('Chưa có khiếu nại.')}</p>
      ) : (
        <ComplaintList list={j.complaints} onSolve={manage ? setSolve : undefined} />
      )}
      {add && <ComplaintDialog job={j} onClose={() => setAdd(false)} onDone={onChange} />}
      {solve && (
        <ResolveDialog
          c={solve}
          onClose={() => setSolve(null)}
          onDone={async () => onChange(await api.get<JobDto>(`/jobs/${j.id}`))}
          canRework={j.status === 'done'}
        />
      )}
    </Card>
  );
}

export function ComplaintList({ list, onSolve, showJob }: { list: ComplaintDto[]; onSolve?: (c: ComplaintDto) => void; showJob?: boolean }) {
  return (
    <ul className="divide-y divide-slate-100 text-sm">
      {list.map((c) => (
        <li key={c.id} className="flex flex-wrap items-start gap-2 py-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={c.status === 'open' ? 'red' : 'slate'}>{c.status === 'open' ? t('Đang mở') : t('Đã xử lý')}</Badge>
              <b className="font-semibold">{t(COMPLAINT_KIND_LABELS[c.kind])}</b>
              {showJob && (
                <Link to={`/jobs/${c.jobId}`} className="text-brand-700 hover:underline">
                  {c.jobCode}
                </Link>
              )}
              {showJob && <span className="text-slate-500">{c.customerName}</span>}
            </div>
            <p className="mt-0.5">{c.content}</p>
            <p className="text-xs text-slate-400">{[c.by, fmtDateTime(c.at)].filter(Boolean).join(' · ')}</p>
            {c.status === 'resolved' && c.resolution && (
              <p className="mt-1 text-xs text-slate-600">
                {t(COMPLAINT_RESOLUTION_LABELS[c.resolution])}
                {c.amount > 0 && ` ${fmtVnd(c.amount)}`}: {c.resolutionNote}
                {c.reworkJobId && (
                  <>
                    {' · '}
                    <Link to={`/jobs/${c.reworkJobId}`} className="text-brand-700 underline">
                      {c.reworkJobCode}
                    </Link>
                  </>
                )}
              </p>
            )}
          </div>
          {onSolve && c.status === 'open' && (
            <Button size="sm" onClick={() => onSolve(c)}>
              {t('Xử lý')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

function ComplaintDialog({ job: j, onClose, onDone }: { job: JobDto; onClose: () => void; onDone: OnChange }) {
  const [kind, setKind] = useState<ComplaintKind>('quality');
  const [content, setContent] = useState('');
  const [key] = useState(newKey);
  const { busy, run } = useAct([['jobs'], ['job-counts'], ['complaints']]);
  return (
    <Modal
      open
      onClose={onClose}
      title={t('Ghi khiếu nại {code}', { code: j.code })}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('Đóng')}
          </Button>
          <Button
            disabled={!content.trim()}
            loading={busy === 'k'}
            onClick={async () => {
              const r = await run('k', () => api.post<JobDto>(`/jobs/${j.id}/complaints`, { clientKey: key, kind, content }), t('Đã ghi khiếu nại'));
              if (r) {
                onDone(r);
                onClose();
              }
            }}
          >
            {t('Lưu')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label={t('Loại khiếu nại')}>
          <Select value={kind} onChange={(e) => setKind(e.target.value as ComplaintKind)}>
            {COMPLAINT_KINDS.map((k) => (
              <option key={k} value={k}>
                {t(COMPLAINT_KIND_LABELS[k])}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t('Nội dung khách phản ánh')}>
          <Textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

export function ResolveDialog({ c, onClose, onDone, canRework }: { c: ComplaintDto; onClose: () => void; onDone: () => void | Promise<void>; canRework: boolean }) {
  const [resolution, setRes] = useState<ComplaintResolution>(canRework ? 'rework' : 'dismiss');
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState(0);
  const { busy, run } = useAct([['jobs'], ['job-counts'], ['complaints']]);
  const money = resolution === 'refund' || resolution === 'compensate';
  return (
    <Modal
      open
      onClose={onClose}
      title={t('Xử lý khiếu nại {code}', { code: c.jobCode })}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('Đóng')}
          </Button>
          <Button
            disabled={!note.trim()}
            loading={busy === 's'}
            onClick={async () => {
              const r = await run('s', () => api.post<ComplaintDto>(`/complaints/${c.id}/resolve`, { resolution, note, amount: money ? amount : 0 }), t('Đã xử lý khiếu nại'));
              if (r) {
                await onDone();
                onClose();
              }
            }}
          >
            {t('Lưu')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600">{c.content}</p>
        <Field label={t('Cách xử lý')}>
          <div className="flex flex-wrap gap-2">
            {COMPLAINT_RESOLUTIONS.filter((r) => r !== 'rework' || canRework).map((r) => (
              <Button key={r} size="sm" variant={resolution === r ? 'primary' : 'outline'} onClick={() => setRes(r)}>
                {t(COMPLAINT_RESOLUTION_LABELS[r])}
              </Button>
            ))}
          </div>
        </Field>
        {resolution === 'rework' && <p className="text-xs text-slate-500">{t('Tự mở phiếu làm lại nối với phiếu gốc, ưu tiên gấp, không tính phí khảo sát; hẹn lịch ở phiếu mới.')}</p>}
        {money && (
          <Field label={t('Số tiền')} hint={resolution === 'refund' ? t('Lập chứng từ hoàn tiền trên phiếu gốc') : t('Ghi khoản chi Bồi thường khách ở Thu chi')}>
            <Input type="number" min={0} step={10000} value={amount || ''} onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))} />
          </Field>
        )}
        <Field label={t('Ghi chú xử lý')}>
          <Input value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
