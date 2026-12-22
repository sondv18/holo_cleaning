// SPDX-License-Identifier: GPL-3.0-or-later
// Dữ liệu dựng sẵn cho test nghiệp vụ: cơ sở vệ sinh, tài khoản theo vai trò, nhân viên có loại vệ sinh / khu vực, dịch vụ, vật tư, hóa chất, dụng cụ.
import { randomUUID } from 'node:crypto';
import { Client, makeApp, setupOwner, type TestApp } from './helpers.ts';

export const DAY = '2026-12-15';
export const HOUR = 3_600_000;
export const MIN = 60_000;
export const DAY_MS = 86_400_000;
/** 09:00 ngày 15/12/2026 giờ Việt Nam. */
export const T0 = Date.UTC(2026, 11, 15, 2, 0, 0);
export const key = () => randomUUID();

export interface World {
  t: TestApp;
  owner: Client;
  disp: Client;
  techAn: Client;
  techBinh: Client;
  keeper: Client;
  staff: Record<'An' | 'Binh' | 'Cuong', string>;
  skill: Record<'nha' | 'kinh', string>;
  area: Record<'DongDa' | 'CauGiay', string>;
  svc: Record<'tongvs' | 'laukinh' | 'theom2', string>;
  part: Record<'nano' | 'chongtham' | 'hoachat' | 'maylau', string>;
  clock: { now: number };
}

export async function makeWorld(): Promise<World> {
  const clock = { now: T0 };
  const t = await makeApp();
  (t.ctx.opts as { now?: () => number }).now = () => clock.now++;
  const owner = await setupOwner(t.app);
  await owner.ok('PUT', '/shop', { name: 'Vệ Sinh Thử', timezone: 'Asia/Ho_Chi_Minh', inspectionFee: 50000, travelBufferMin: 30 });
  const users: Record<string, string> = {};
  for (const [u, role] of [
    ['dieuphoi', 'dispatcher'],
    ['thoan', 'tech'],
    ['thobinh', 'tech'],
    ['thukho', 'storekeeper'],
  ] as const)
    users[u] = (await owner.ok('POST', '/users', { username: u, fullName: u, role, password: 'matkhau123' })).id;
  const skill = {
    nha: (await owner.ok('POST', '/skills', { name: 'Vệ sinh nhà (thử)', checklist: 'Hút bụi\nLau sàn\nVệ sinh nhà tắm' })).id,
    kinh: (await owner.ok('POST', '/skills', { name: 'Lau kính (thử)' })).id,
  };
  const area = { DongDa: (await owner.ok('POST', '/areas', { name: 'Đống Đa' })).id, CauGiay: (await owner.ok('POST', '/areas', { name: 'Cầu Giấy' })).id };
  const staff = {
    An: (await owner.ok('POST', '/staff', { name: 'An', userId: users.thoan, skillIds: [skill.nha], areaIds: [area.DongDa], hourlyRate: 60000 })).id,
    Binh: (await owner.ok('POST', '/staff', { name: 'Bình', userId: users.thobinh, skillIds: [skill.kinh], areaIds: [area.CauGiay], hourlyRate: 40000 })).id,
    Cuong: (await owner.ok('POST', '/staff', { name: 'Cường', skillIds: [skill.nha], areaIds: [area.CauGiay] })).id,
  };
  const svc = {
    tongvs: (await owner.ok('POST', '/services', { name: 'Tổng vệ sinh trọn gói', unit: 'package', price: 200000, commissionKind: 'percent', commissionValue: 30, warrantyDays: 30 })).id,
    laukinh: (await owner.ok('POST', '/services', { name: 'Lau kính theo giờ', unit: 'hour', price: 100000, commissionKind: 'fixed', commissionValue: 20000, warrantyDays: 0 })).id,
    theom2: (await owner.ok('POST', '/services', { name: 'Vệ sinh sau xây dựng theo m²', unit: 'm2', minQty: 30, price: 15000, commissionKind: 'percent', commissionValue: 10, warrantyDays: 3 })).id,
  };
  const part = {
    nano: (await owner.ok('POST', '/parts', { kind: 'material', sku: 'NANO-KINH', name: 'Phủ nano chống bám kính', price: 1500000, minStock: 1, warrantyDays: 90 })).id,
    chongtham: (await owner.ok('POST', '/parts', { kind: 'material', sku: 'CHONG-THAM', name: 'Dung dịch chống thấm', price: 500000, minStock: 2, warrantyDays: 180 })).id,
    hoachat: (await owner.ok('POST', '/parts', { kind: 'chemical', sku: 'HC-SAN', name: 'Nước lau sàn đậm đặc', unit: 'chai', price: 0, minStock: 2 })).id,
    maylau: (await owner.ok('POST', '/parts', { kind: 'tool', sku: 'MAY-CHA', name: 'Máy chà sàn', unit: 'máy', price: 0 })).id,
  };
  await owner.ok('POST', '/stock/in', { clientKey: key(), partId: part.nano, qty: 3, unitCost: 1000000 });
  await owner.ok('POST', '/stock/in', { clientKey: key(), partId: part.hoachat, qty: 10, unitCost: 80000 });
  await owner.ok('POST', '/stock/in', { clientKey: key(), partId: part.maylau, qty: 2, unitCost: 5000000 });
  const login = async (u: string) => {
    const c = new Client(t.app);
    await c.login(u, 'matkhau123');
    return c;
  };
  return { t, owner, disp: await login('dieuphoi'), techAn: await login('thoan'), techBinh: await login('thobinh'), keeper: await login('thukho'), staff, skill, area, svc, part, clock };
}

export const ok = async (p: Promise<{ statusCode: number; body: string; json: () => any }>) => {
  const r = await p;
  if (r.statusCode >= 300) throw new Error(`${r.statusCode} ${r.body}`);
  return r.json();
};
export const code = async (p: Promise<{ statusCode: number }>) => (await p).statusCode;

export const newJob = (w: World, c: Client, body: Record<string, unknown> = {}) =>
  c.req('POST', '/jobs', {
    clientKey: key(),
    customerName: 'Chị Lan',
    customerPhone: '0901 234 567',
    address: '12 ngõ 5 Láng Hạ',
    areaId: w.area.DongDa,
    skillId: w.skill.nha,
    device: 'Tổng vệ sinh căn hộ 2 phòng ngủ',
    placeType: 'Căn hộ',
    areaM2: 70,
    issue: 'Có mèo, tránh hóa chất mạnh',
    ...body,
  });

/** Báo giá chuẩn: phủ nano (vật tư bán) + tổng vệ sinh trọn gói của An. */
export const quoteStd = (w: World, c: Client, id: string, from = 'new', extra: Record<string, unknown> = {}) =>
  c.req('POST', `/jobs/${id}/quote`, {
    from,
    diagnosis: 'Căn hộ bụi nhiều, kính bám cặn',
    lines: [
      { kind: 'part', partId: w.part.nano, qty: 1 },
      { kind: 'labor', serviceId: w.svc.tongvs, qty: 1 },
    ],
    ...extra,
  });
export const approveAll = async (w: World, c: Client, id: string) => {
  const j = await w.owner.ok('GET', `/jobs/${id}`);
  const pending = j.lines.filter((l: any) => l.state === 'pending').map((l: any) => l.id);
  return c.req('POST', `/jobs/${id}/approve`, { from: 'quoted', approve: pending, channel: 'phone' });
};
export const issueAll = async (w: World, c: Client, id: string) => {
  const j = await w.owner.ok('GET', `/jobs/${id}`);
  for (const l of j.lines.filter((x: any) => x.kind === 'part' && x.state === 'approved' && x.issuedQty < x.qty))
    await ok(c.req('POST', `/jobs/${id}/issue`, { clientKey: key(), lineId: l.id, qty: l.qty - l.issuedQty }));
};
export const status = (c: Client, id: string, from: string, to: string, body: Record<string, unknown> = {}) => c.req('POST', `/jobs/${id}/status`, { from, to, ...body });
/** Tích hết checklist của phiếu (BR-40). */
export const tickAll = async (w: World, id: string) => {
  const j = await w.owner.ok('GET', `/jobs/${id}`);
  for (const c of j.checklist.filter((x: any) => x.state === 'todo')) await ok(w.owner.req('POST', `/jobs/${id}/checklist/${c.id}`, { done: true }));
};
/** Đi trọn từ báo giá tới Chờ nghiệm thu. */
export const toReady = async (w: World, id: string, from = 'new') => {
  await ok(quoteStd(w, w.owner, id, from));
  await ok(approveAll(w, w.disp, id));
  await issueAll(w, w.techAn, id);
  await tickAll(w, id);
  await ok(status(w.techAn, id, 'working', 'checking'));
  await ok(status(w.techAn, id, 'checking', 'ready'));
};
export const accept = (c: Client, id: string, payments: { method: string; amount: number; collectorStaffId?: string }[], extra: Record<string, unknown> = {}) =>
  c.req('POST', `/jobs/${id}/accept`, { clientKey: key(), from: 'ready', payments, signerName: 'Chị Lan', ...extra });
/** Hẹn một lượt đến. */
export const visit = (c: Client, jobId: string, startAt: number, minutes: number, staffIds: string[], extra: Record<string, unknown> = {}) =>
  c.req('POST', `/jobs/${jobId}/visits`, { clientKey: key(), kind: 'survey', startAt, endAt: startAt + minutes * MIN, staffIds, ...extra });
