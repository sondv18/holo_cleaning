// SPDX-License-Identifier: GPL-3.0-or-later
// Nhận yêu cầu (BR-01 đến BR-05): khách, địa chỉ làm việc, khu vực, hạng mục, loại nơi làm, diện tích, loại vệ sinh,
// số người cần, yêu cầu đặc biệt, mức ưu tiên, giờ khách mong đến, ảnh, cọc (BR-17).
// Lưu xong thì sang chi tiết phiếu để hẹn lịch, phân nhân viên.
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Camera, ShieldCheck } from 'lucide-react';
import {
  PAY_METHOD_LABELS,
  PAY_METHODS,
  PRIORITIES,
  PRIORITY_LABELS,
  type CustomerDto,
  type JobCreateResultDto,
  type JobDto,
  type NamedDto,
  type PayMethod,
  type Priority,
  type ShopDto,
} from '@cleaning/shared';
import { api } from '../lib/api.ts';
import { t } from '../lib/i18n.ts';
import { fmtVnd } from '../lib/format.ts';
import { toast, useApp } from '../lib/store.ts';
import { useAct } from '../lib/act.ts';
import { newKey } from '../lib/live.ts';
import { printJob } from '../lib/print.ts';
import { shrinkImage } from '../lib/image.ts';
import { Button, Card, DateTimeInput, Field, Input, PageHeader, Select, Textarea } from '../components/ui.tsx';

// Gợi ý bấm nhanh; chỉ gọi t() lúc vẽ để đổi ngôn ngữ là đổi theo
const devices = () => [
  t('Tổng vệ sinh căn hộ'),
  t('Dọn nhà theo giờ'),
  t('Vệ sinh sau xây dựng'),
  t('Vệ sinh văn phòng'),
  t('Giặt sofa'),
  t('Giặt thảm'),
  t('Giặt nệm'),
  t('Lau kính'),
  t('Vệ sinh nhà bếp'),
  t('Vệ sinh trước khi dọn vào ở'),
];
const places = () => [t('Căn hộ'), t('Nhà phố'), t('Biệt thự'), t('Văn phòng'), t('Cửa hàng'), t('Nhà xưởng')];

export default function JobNew() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const warrantyOf = sp.get('warrantyOf');
  const can = useApp((s) => s.can);
  const shop = useQuery({ queryKey: ['shop'], queryFn: () => api.get<ShopDto>('/shop') });
  const areas = useQuery({ queryKey: ['areas'], queryFn: () => api.get<NamedDto[]>('/areas') });
  const skills = useQuery({ queryKey: ['skills'], queryFn: () => api.get<NamedDto[]>('/skills') });
  const orig = useQuery({ queryKey: ['job', warrantyOf], queryFn: () => api.get<JobDto>(`/jobs/${warrantyOf}`), enabled: !!warrantyOf });
  const [key] = useState(newKey);
  const [f, setF] = useState({
    customerId: null as string | null,
    customerName: '',
    customerPhone: '',
    address: '',
    areaId: '',
    skillId: '',
    device: '',
    placeType: '',
    areaM2: 0,
    teamSize: 1,
    issue: '',
    priority: 'normal' as Priority,
    requestedAt: null as number | null,
    accessNote: '',
    intakeNote: '',
    estimate: 0,
  });
  const [deposit, setDeposit] = useState<{ method: PayMethod; amount: number }>({ method: 'transfer', amount: 0 });
  const [photos, setPhotos] = useState<string[]>([]);
  const [print, setPrint] = useState<boolean | null>(null);
  const { busy, run } = useAct([['jobs'], ['job-counts'], ['customers'], ['schedule']]);
  const found = useQuery({
    queryKey: ['customers', f.customerPhone],
    queryFn: () => api.get<CustomerDto[]>(`/customers?q=${encodeURIComponent(f.customerPhone)}`),
    enabled: !warrantyOf && can('customer.manage') && f.customerPhone.replace(/\D/g, '').length >= 4 && !f.customerId,
  });
  const o = orig.data;
  if (o && !f.device)
    setF({ ...f, customerId: o.customerId, customerName: o.customerName, customerPhone: o.customerPhone, address: o.address, areaId: o.areaId ?? '', skillId: o.skillId ?? '', device: o.device, placeType: o.placeType, areaM2: o.areaM2, teamSize: o.teamSize });
  const autoPrint = print ?? shop.data?.autoPrint ?? false;
  const save = async () => {
    const r = await run('save', () =>
      api.post<JobCreateResultDto>('/jobs', {
        clientKey: key,
        ...f,
        areaId: f.areaId || null,
        skillId: f.skillId || null,
        warrantyOf,
        deposit: deposit.amount > 0 ? deposit : null,
      }),
    );
    if (!r) return;
    for (const w of r.warnings) toast(w, 'info');
    for (const p of photos) await api.post(`/jobs/${r.job.id}/photos`, { kind: 'before', dataUrl: p }).catch(() => toast(t('Một ảnh chưa lưu được, thêm lại ở chi tiết phiếu'), 'error'));
    toast(t('Đã nhận yêu cầu {code}', { code: r.job.code }));
    if (autoPrint) void printJob(r.job.id, 'receipt');
    nav(`/jobs/${r.job.id}`, { replace: true });
  };
  const addPhotos = async (files: FileList | null) => {
    const out: string[] = [];
    for (const file of [...(files ?? [])].slice(0, 8 - photos.length)) out.push(await shrinkImage(file));
    setPhotos([...photos, ...out]);
  };
  const S = (k: 'customerName' | 'customerPhone' | 'address' | 'device' | 'placeType' | 'issue' | 'accessNote' | 'intakeNote') => ({
    value: f[k],
    onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value, ...(k === 'customerPhone' || k === 'customerName' ? { customerId: null } : {}) }),
  });
  const ready = f.address.trim() && f.device.trim() && (f.customerName.trim() || f.customerPhone.trim());
  // BR-17: gợi ý tiền cọc theo phần trăm giá dự kiến (Cài đặt)
  const depositHint = shop.data && shop.data.depositPercent > 0 && f.estimate > 0 ? Math.round((f.estimate * shop.data.depositPercent) / 100 / 1000) * 1000 : 0;
  return (
    <div className="space-y-4">
      <PageHeader
        title={warrantyOf ? t('Nhận yêu cầu làm lại') : t('Nhận yêu cầu')}
        subtitle={o ? t('Làm lại cho phiếu {code}', { code: o.code }) : t('Ghi đủ địa chỉ, hạng mục, diện tích để báo giá đúng và phân đủ người, đúng khu vực.')}
        actions={
          <>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={autoPrint} onChange={(e) => setPrint(e.target.checked)} /> {t('In phiếu việc')}
            </label>
            <Button data-tour="intake-save" onClick={() => void save()} loading={busy === 'save'} disabled={!ready}>
              {t('Lưu phiếu')}
            </Button>
          </>
        }
      />
      {o && (
        <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 py-2 text-sm text-violet-800">
          <ShieldCheck size={16} />
          {o.lines
            .filter((l) => l.state === 'approved')
            .map((l) => `${l.name}: ${l.warrantyUntil && l.warrantyUntil >= Date.now() ? t('còn hạn đến {day}', { day: new Date(l.warrantyUntil).toLocaleDateString() }) : t('hết hạn')}`)
            .join(' · ') || t('Phiếu gốc không có hạng mục cam kết làm lại')}
        </div>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <div data-tour="intake-customer">
          <Card title={t('Khách hàng, địa chỉ')}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t('Số điện thoại')}>
                <Input {...S('customerPhone')} inputMode="tel" autoFocus={!warrantyOf} disabled={!!warrantyOf} />
              </Field>
              <Field label={t('Tên khách')}>
                <Input {...S('customerName')} disabled={!!warrantyOf} />
              </Field>
            </div>
            {found.data && found.data.length > 0 && (
              <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
                {found.data.slice(0, 4).map((c) => (
                  <li key={c.id}>
                    <button
                      className="flex w-full gap-2 px-3 py-1.5 text-left hover:bg-slate-50"
                      onClick={() => setF({ ...f, customerId: c.id, customerName: c.name, customerPhone: c.phone, address: f.address || c.address })}
                    >
                      <span className="flex-1 font-medium">{c.name || t('(chưa có tên)')}</span>
                      <span className="truncate text-slate-500">{[c.phone, c.address].filter(Boolean).join(' · ')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {f.customerId && !warrantyOf && <p className="mt-2 text-xs text-emerald-700">{t('Khách cũ: phiếu gắn vào hồ sơ có sẵn.')}</p>}
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_12rem]">
              <Field label={t('Địa chỉ làm việc')}>
                <Input {...S('address')} placeholder={t('Số nhà, ngõ, đường, phường')} />
              </Field>
              <Field label={t('Khu vực')}>
                <Select value={f.areaId} onChange={(e) => setF({ ...f, areaId: e.target.value })}>
                  <option value="">{t('Chưa chọn')}</option>
                  {(areas.data ?? []).filter((a) => a.active).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field className="mt-3" label={t('Lưu ý khi đến')}>
              <Input {...S('accessNote')} placeholder={t('Gửi xe, gọi trước, chìa khóa, giờ khách có nhà…')} />
            </Field>
          </Card>
        </div>

        <div data-tour="intake-device">
          <Card title={t('Hạng mục vệ sinh')}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t('Hạng mục vệ sinh')} className="sm:col-span-2">
                <Input {...S('device')} list="cl-devices" placeholder={t('Tổng vệ sinh căn hộ 2 phòng ngủ, giặt sofa 3 chỗ…')} />
                <datalist id="cl-devices">
                  {devices().map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </Field>
              <Field label={t('Loại nơi làm')}>
                <Input {...S('placeType')} list="cl-places" />
                <datalist id="cl-places">
                  {places().map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </Field>
              <Field label={t('Diện tích (m²)')} hint={t('Dùng để báo giá theo m² và tính năng suất')}>
                <Input type="number" min={0} value={f.areaM2 || ''} onChange={(e) => setF({ ...f, areaM2: Math.max(0, Math.round(Number(e.target.value) || 0)) })} />
              </Field>
              <Field label={t('Số người cần')} hint={t('Phân ít hơn thì lịch báo thiếu nhân sự')}>
                <Input type="number" min={1} max={10} value={f.teamSize} onChange={(e) => setF({ ...f, teamSize: Math.min(10, Math.max(1, Math.round(Number(e.target.value) || 1))) })} />
              </Field>
              <Field label={t('Loại vệ sinh')} hint={t('Phiếu nhận checklist mặc định của loại này')}>
                <Select value={f.skillId} onChange={(e) => setF({ ...f, skillId: e.target.value })}>
                  <option value="">{t('Chưa chọn')}</option>
                  {(skills.data ?? []).filter((a) => a.active).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </Card>
        </div>

        <div data-tour="intake-condition">
          <Card title={t('Yêu cầu đặc biệt, ảnh hiện trạng')}>
            <div className="space-y-3">
              <Field label={t('Yêu cầu đặc biệt')}>
                <Textarea rows={3} {...S('issue')} placeholder={t('Có vật nuôi, đồ dễ vỡ, không dùng hóa chất mạnh, mang máy hút bụi công nghiệp…')} />
              </Field>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{t('Ảnh khách gửi, ảnh hiện trạng')}</span>
                  {photos.length < 8 && (
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold hover:bg-slate-50">
                      <Camera size={14} /> {t('Chụp, chọn ảnh')}
                      <input type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={(e) => void addPhotos(e.target.files)} />
                    </label>
                  )}
                </div>
                {photos.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {photos.map((p, k) => (
                      <button key={k} className="aspect-square overflow-hidden rounded-lg border border-slate-200" onClick={() => setPhotos(photos.filter((_, i) => i !== k))} title={t('Bấm để bỏ ảnh')}>
                        <img src={p} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div data-tour="intake-promise">
          <Card title={t('Ưu tiên, giờ mong muốn, cọc')}>
            <div className="space-y-3">
              <Field label={t('Mức ưu tiên')}>
                <div className="flex flex-wrap gap-2">
                  {PRIORITIES.map((p) => (
                    <Button key={p} size="sm" variant={f.priority === p ? 'primary' : 'outline'} onClick={() => setF({ ...f, priority: p })}>
                      {t(PRIORITY_LABELS[p])}
                    </Button>
                  ))}
                </div>
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t('Khách muốn nhân viên đến lúc')} hint={t('Lịch hẹn thật đặt ở chi tiết phiếu, có kiểm tra trùng lịch')}>
                  <DateTimeInput value={f.requestedAt} onChange={(v) => setF({ ...f, requestedAt: v })} defaultTime="09:00" />
                </Field>
                <Field label={t('Dự kiến chi phí (đồng)')}>
                  <Input type="number" min={0} step={10000} value={f.estimate || ''} onChange={(e) => setF({ ...f, estimate: Math.max(0, Number(e.target.value) || 0) })} />
                </Field>
                {can('job.accept') && (
                  <Field label={t('Đặt cọc')} hint={depositHint ? t('Gợi ý cọc {a}', { a: fmtVnd(depositHint) }) : undefined}>
                    <div className="flex gap-2">
                      <Input type="number" min={0} step={10000} value={deposit.amount || ''} onChange={(e) => setDeposit({ ...deposit, amount: Math.max(0, Number(e.target.value) || 0) })} />
                      <Select className="w-36" value={deposit.method} onChange={(e) => setDeposit({ ...deposit, method: e.target.value as PayMethod })}>
                        {PAY_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {t(PAY_METHOD_LABELS[m])}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </Field>
                )}
              </div>
              <Field label={t('Ghi chú nội bộ')}>
                <Input {...S('intakeNote')} />
              </Field>
              {!warrantyOf && shop.data && shop.data.inspectionFee > 0 && (
                <p className="text-xs text-slate-500">{t('Báo khách: nếu khảo sát xong không làm, phí khảo sát là {fee}.', { fee: fmtVnd(shop.data.inspectionFee) })}</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

