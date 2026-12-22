// SPDX-License-Identifier: GPL-3.0-or-later
// Phần riêng của dịch vụ vệ sinh (docs/02-dac-ta.md mục 2.10): checklist công việc (BR-40), cấp phát và thu hồi
// dụng cụ, hóa chất theo phiếu (BR-41), khiếu nại sau nghiệm thu (BR-43). Làm lại khi nghiệm thu (BR-42) ở jobs.ts.
import type { z } from 'zod';
import {
  COMPLAINT_RESOLUTION_LABELS,
  roleCan,
  supplyCost,
  supplyOut,
  type ChecklistAddInput,
  type ChecklistItemDto,
  type ChecklistTickInput,
  type ComplaintDto,
  type ComplaintInput,
  type ComplaintResolveInput,
  type JobDto,
  type PartKind,
  type SupplyDto,
  type SupplyIssueInput,
  type SupplyReturnInput,
} from '@cleaning/shared';
import type { Actor, AppContext } from '../core/context.ts';
import type { Row } from '../db/database.ts';
import { badRequest, conflict, forbidden, notFound } from '../core/errors.ts';
import { uuidv7 } from '../core/ids.ts';
import { requirePerm } from './perm.ts';
import { shopDay } from './shop.ts';
import { assertNotFinal, createJob, event, jobDto, load, techStaff } from './jobs.ts';

// ---------- checklist (BR-40)
/** Chép checklist mặc định của loại vệ sinh (mỗi dòng một việc) vào phiếu mới. */
export function seedChecklist(ctx: AppContext, jobId: string, skillId: string): void {
  const sk = ctx.db.get<Row>('SELECT checklist FROM skills WHERE id = ?', skillId);
  const items = String(sk?.checklist ?? '')
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 60);
  const now = ctx.now();
  items.forEach((name, k) => ctx.db.run('INSERT INTO job_checklist(id, job_id, name, sort, created_at) VALUES (?,?,?,?,?)', uuidv7(), jobId, name.slice(0, 160), k, now));
}

export function checklistOf(ctx: AppContext, jobId: string, users: Map<string, string>): ChecklistItemDto[] {
  return ctx.db.all<Row>('SELECT * FROM job_checklist WHERE job_id = ? ORDER BY sort, created_at', jobId).map((c) => ({
    id: c.id,
    name: c.name,
    state: c.state,
    skipReason: c.skip_reason,
    by: c.done_by ? (users.get(c.done_by) ?? null) : null,
    at: c.done_at ?? null,
  }));
}

/** Người làm được checklist: có quyền làm việc, hoặc có tên trong đội của một lượt của phiếu. */
function assertCanWork(ctx: AppContext, actor: Actor, jobId: string): void {
  if (roleCan(actor.role, 'job.work') || roleCan(actor.role, 'dispatch.manage')) return;
  const inTeam = ctx.db.get(
    'SELECT 1 FROM visits v JOIN visit_staff vs ON vs.visit_id = v.id JOIN staff s ON s.id = vs.staff_id WHERE v.job_id = ? AND s.user_id = ? LIMIT 1',
    jobId,
    actor.userId,
  );
  if (!inTeam) throw forbidden('Bạn không có quyền cập nhật checklist của phiếu này');
}

export function addChecklistItem(ctx: AppContext, actor: Actor, jobId: string, i: z.infer<typeof ChecklistAddInput>): JobDto {
  requirePerm(actor, 'job.view');
  const job = load(ctx, jobId);
  assertNotFinal(job);
  assertCanWork(ctx, actor, jobId);
  ctx.db.tx(() => {
    const n = ctx.db.get<Row>('SELECT COUNT(*) AS n, COALESCE(MAX(sort), -1) AS mx FROM job_checklist WHERE job_id = ?', jobId)!;
    if ((n.n as number) >= 60) throw badRequest('Checklist tối đa 60 việc');
    ctx.db.run('INSERT INTO job_checklist(id, job_id, name, sort, created_at) VALUES (?,?,?,?,?)', uuidv7(), jobId, i.name, (n.mx as number) + 1, ctx.now());
    event(ctx, actor, jobId, 'checklist', null, null, `Thêm việc: ${i.name}`);
  });
  ctx.notify('jobs');
  return jobDto(ctx, jobId);
}

/** Tích xong, bỏ tích, hoặc bỏ qua có lý do. */
export function tickChecklist(ctx: AppContext, actor: Actor, jobId: string, itemId: string, i: z.infer<typeof ChecklistTickInput>): JobDto {
  requirePerm(actor, 'job.view');
  const job = load(ctx, jobId);
  assertNotFinal(job);
  assertCanWork(ctx, actor, jobId);
  const it = ctx.db.get<Row>('SELECT * FROM job_checklist WHERE id = ? AND job_id = ?', itemId, jobId);
  if (!it) throw notFound('Việc trong checklist');
  const skip = !i.done && !!i.skipReason;
  const state = i.done ? 'done' : skip ? 'skipped' : 'todo';
  ctx.db.tx(() => {
    ctx.db.run(
      'UPDATE job_checklist SET state = ?, skip_reason = ?, done_by = ?, done_at = ? WHERE id = ?',
      state,
      skip ? i.skipReason : '',
      state === 'todo' ? null : actor.userId,
      state === 'todo' ? null : ctx.now(),
      itemId,
    );
    const label = state === 'done' ? 'Xong' : state === 'skipped' ? 'Bỏ qua' : 'Bỏ tích';
    event(ctx, actor, jobId, 'checklist', null, null, `${label}: ${it.name}${skip ? ` (${i.skipReason})` : ''}`);
  });
  ctx.notify('jobs');
  return jobDto(ctx, jobId);
}

export function deleteChecklistItem(ctx: AppContext, actor: Actor, jobId: string, itemId: string): JobDto {
  requirePerm(actor, 'job.work');
  const job = load(ctx, jobId);
  assertNotFinal(job);
  const it = ctx.db.get<Row>('SELECT * FROM job_checklist WHERE id = ? AND job_id = ?', itemId, jobId);
  if (!it) throw notFound('Việc trong checklist');
  if (it.state !== 'todo') throw badRequest('Việc đã tích thì bỏ tích trước khi xóa');
  ctx.db.tx(() => {
    ctx.db.run('DELETE FROM job_checklist WHERE id = ?', itemId);
    event(ctx, actor, jobId, 'checklist', null, null, `Xóa việc: ${it.name}`);
  });
  ctx.notify('jobs');
  return jobDto(ctx, jobId);
}

// ---------- cấp phát, thu hồi dụng cụ, hóa chất (BR-41)
function supplyRow(r: Row): SupplyDto {
  const base = { kind: r.kind as PartKind, qty: r.qty as number, returnedQty: r.returned_qty as number, lostQty: r.lost_qty as number, closed: !!r.closed, unitCost: r.unit_cost as number };
  return {
    id: r.id,
    partId: r.part_id,
    name: r.part_name,
    unit: r.part_unit,
    ...base,
    outQty: supplyOut(base),
    cost: supplyCost(base),
    staffId: r.staff_id ?? null,
    staffName: r.staff_name ?? '',
    at: r.created_at,
  };
}
const SUPPLY_SQL = `SELECT s.*, p.name AS part_name, p.unit AS part_unit, st.name AS staff_name FROM job_supplies s JOIN parts p ON p.id = s.part_id LEFT JOIN staff st ON st.id = s.staff_id`;

export function suppliesOf(ctx: AppContext, jobId: string): SupplyDto[] {
  return ctx.db.all<Row>(`${SUPPLY_SQL} WHERE s.job_id = ? ORDER BY s.created_at`, jobId).map(supplyRow);
}

/** Dụng cụ cấp cho phiếu phải trả đủ hoặc báo mất trước khi nghiệm thu / hủy. */
export function assertToolsBack(ctx: AppContext, jobId: string): void {
  const r = ctx.db.get<Row>(
    "SELECT p.name, s.qty - s.returned_qty - s.lost_qty AS n FROM job_supplies s JOIN parts p ON p.id = s.part_id WHERE s.job_id = ? AND s.kind = 'tool' AND s.qty > s.returned_qty + s.lost_qty LIMIT 1",
    jobId,
  );
  if (r) throw conflict('TOOLS_OUT', `Chưa thu hồi dụng cụ: ${r.name} (${r.n})`);
}

/** Hóa chất, vật tư tiêu hao chưa trả coi như đã dùng hết: chốt dòng (giá vốn tính vào phiếu). */
export function closeChemicals(ctx: AppContext, jobId: string, actor: Actor): void {
  const open = ctx.db.all<Row>("SELECT id FROM job_supplies WHERE job_id = ? AND kind <> 'tool' AND closed = 0", jobId);
  if (!open.length) return;
  ctx.db.run("UPDATE job_supplies SET closed = 1, updated_at = ? WHERE job_id = ? AND kind <> 'tool' AND closed = 0", ctx.now(), jobId);
  event(ctx, actor, jobId, 'supply', null, null, 'Chốt hóa chất đã dùng');
}

export function issueSupply(ctx: AppContext, actor: Actor, jobId: string, i: z.infer<typeof SupplyIssueInput>): JobDto {
  requirePerm(actor, 'part.issue');
  if (ctx.db.get('SELECT 1 FROM job_supplies WHERE client_key = ?', i.clientKey)) return jobDto(ctx, jobId);
  ctx.db.tx(() => {
    const job = load(ctx, jobId);
    assertNotFinal(job);
    const p = ctx.db.get<Row>('SELECT * FROM parts WHERE id = ?', i.partId);
    if (!p) throw notFound('Dụng cụ, hóa chất');
    if (!p.active) throw badRequest(`${p.name} đã ngừng dùng`);
    if ((p.stock as number) < i.qty) throw conflict('OUT_OF_STOCK', `Không đủ tồn kho ${p.name}: còn ${p.stock}`);
    const staffId = i.staffId ?? (job.tech_staff_id as string | null) ?? null;
    if (staffId) techStaff(ctx, staffId);
    const now = ctx.now();
    const id = uuidv7();
    ctx.db.run('UPDATE parts SET stock = stock - ?, updated_at = ? WHERE id = ?', i.qty, now, p.id);
    ctx.db.run(
      'INSERT INTO job_supplies(id, job_id, part_id, kind, qty, unit_cost, staff_id, client_key, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
      id,
      jobId,
      p.id,
      p.kind,
      i.qty,
      p.cost,
      staffId,
      i.clientKey,
      actor.userId,
      now,
      now,
    );
    ctx.db.run(
      "INSERT INTO stock_moves(id, part_id, kind, qty, unit_cost, job_id, supply_id, note, created_by, created_at) VALUES (?,?,'supply',?,?,?,?,?,?,?)",
      uuidv7(),
      p.id,
      -i.qty,
      p.cost,
      jobId,
      id,
      'Cấp cho đội',
      actor.userId,
      now,
    );
    event(ctx, actor, jobId, 'supply', null, null, `Cấp ${i.qty} ${p.unit} ${p.name}`, { partId: p.id, qty: i.qty });
  });
  ctx.notify('jobs', 'stock');
  return jobDto(ctx, jobId);
}

/** Trả lại kho, báo mất (dụng cụ), hoặc chốt hóa chất đã dùng. Báo mất cần lý do; giá vốn phần mất tính vào phiếu. */
export function returnSupply(ctx: AppContext, actor: Actor, jobId: string, supplyId: string, i: z.infer<typeof SupplyReturnInput>): JobDto {
  requirePerm(actor, 'part.issue');
  if (!i.returned && !i.lost && !i.close) throw badRequest('Nhập số trả lại hoặc số mất');
  if (i.lost && !i.reason) throw badRequest('Nhập lý do mất, hỏng');
  ctx.db.tx(() => {
    const job = load(ctx, jobId);
    if (job.status === 'cancelled') throw conflict('CANCELLED', 'Phiếu đã hủy');
    const s = ctx.db.get<Row>(`${SUPPLY_SQL} WHERE s.id = ? AND s.job_id = ?`, supplyId, jobId);
    if (!s) throw notFound('Dòng cấp phát');
    const d = supplyRow(s);
    if (d.kind !== 'tool' && i.lost) throw badRequest('Hóa chất không báo mất; phần không trả coi như đã dùng');
    if (d.kind === 'tool' && i.close) throw badRequest('Dụng cụ phải trả lại hoặc báo mất');
    if (d.closed) throw conflict('STALE', 'Dòng này đã chốt');
    if (i.returned + i.lost > d.outQty) throw badRequest(`Chỉ còn ${d.outQty} ở chỗ đội`);
    // Phiếu đã nghiệm thu: chỉ còn thu hồi dụng cụ (không chốt lại hóa chất)
    if (job.status === 'done' && d.kind !== 'tool') throw conflict('DONE', 'Phiếu đã nghiệm thu, hóa chất đã chốt');
    const now = ctx.now();
    ctx.db.run(
      'UPDATE job_supplies SET returned_qty = returned_qty + ?, lost_qty = lost_qty + ?, closed = ?, updated_at = ? WHERE id = ?',
      i.returned,
      i.lost,
      i.close ? 1 : 0,
      now,
      supplyId,
    );
    if (i.returned) {
      ctx.db.run('UPDATE parts SET stock = stock + ?, updated_at = ? WHERE id = ?', i.returned, now, d.partId);
      ctx.db.run(
        "INSERT INTO stock_moves(id, part_id, kind, qty, unit_cost, job_id, supply_id, note, created_by, created_at) VALUES (?,?,'recover',?,?,?,?,?,?,?)",
        uuidv7(),
        d.partId,
        i.returned,
        d.unitCost,
        jobId,
        supplyId,
        i.reason || 'Thu hồi sau việc',
        actor.userId,
        now,
      );
    }
    if (i.lost)
      ctx.db.run(
        "INSERT INTO stock_moves(id, part_id, kind, qty, unit_cost, job_id, supply_id, note, created_by, created_at) VALUES (?,?,'lost',?,?,?,?,?,?,?)",
        uuidv7(),
        d.partId,
        0,
        d.unitCost,
        jobId,
        supplyId,
        `Mất, hỏng ${i.lost}: ${i.reason}`,
        actor.userId,
        now,
      );
    const parts = [i.returned ? `trả ${i.returned}` : '', i.lost ? `mất ${i.lost}` : '', i.close ? 'chốt đã dùng' : ''].filter(Boolean).join(', ');
    event(ctx, actor, jobId, 'supply', null, null, `${d.name}: ${parts}${i.reason ? ` (${i.reason})` : ''}`, { supplyId, returned: i.returned, lost: i.lost });
    ctx.audit(actor, 'supply.return', 'job', jobId, { supplyId, ...i });
  });
  ctx.notify('jobs', 'stock');
  return jobDto(ctx, jobId);
}

/** Dụng cụ đang ở chỗ đội theo từng phiếu (màn kho, tổng quan). */
export function toolsOut(ctx: AppContext): { jobId: string; jobCode: string; name: string; qty: number; staffName: string; at: number }[] {
  return ctx.db
    .all<Row>(
      `SELECT s.job_id, j.code, p.name, s.qty - s.returned_qty - s.lost_qty AS n, st.name AS staff_name, s.created_at FROM job_supplies s
       JOIN parts p ON p.id = s.part_id JOIN jobs j ON j.id = s.job_id LEFT JOIN staff st ON st.id = s.staff_id
       WHERE s.kind = 'tool' AND s.qty > s.returned_qty + s.lost_qty ORDER BY s.created_at LIMIT 200`,
    )
    .map((r) => ({ jobId: r.job_id, jobCode: r.code, name: r.name, qty: r.n, staffName: r.staff_name ?? '', at: r.created_at }));
}

// ---------- khiếu nại (BR-43)
export function complaintsOf(ctx: AppContext, f: { jobId?: string; status?: 'open' | 'resolved' | 'all' }): ComplaintDto[] {
  const where: string[] = [];
  const params: string[] = [];
  if (f.jobId) {
    where.push('k.job_id = ?');
    params.push(f.jobId);
  }
  if (f.status && f.status !== 'all') {
    where.push('k.status = ?');
    params.push(f.status);
  }
  return ctx.db
    .all<Row>(
      `SELECT k.*, j.code AS job_code, c.name AS c_name, r.code AS rework_code, u1.full_name AS by_name, u2.full_name AS resolved_name
       FROM complaints k JOIN jobs j ON j.id = k.job_id JOIN customers c ON c.id = j.customer_id LEFT JOIN jobs r ON r.id = k.rework_job_id
       LEFT JOIN users u1 ON u1.id = k.created_by LEFT JOIN users u2 ON u2.id = k.resolved_by
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY k.status = 'resolved', k.created_at DESC LIMIT 300`,
      ...params,
    )
    .map((k) => ({
      id: k.id,
      jobId: k.job_id,
      jobCode: k.job_code,
      customerName: k.c_name,
      kind: k.kind,
      content: k.content,
      status: k.status,
      resolution: k.resolution ?? null,
      resolutionNote: k.resolution_note,
      amount: k.amount,
      reworkJobId: k.rework_job_id ?? null,
      reworkJobCode: k.rework_code ?? null,
      by: k.by_name ?? null,
      at: k.created_at,
      resolvedBy: k.resolved_name ?? null,
      resolvedAt: k.resolved_at ?? null,
    }));
}

export function listComplaints(ctx: AppContext, actor: Actor, status: 'open' | 'resolved' | 'all'): ComplaintDto[] {
  requirePerm(actor, 'job.view');
  return complaintsOf(ctx, { status });
}

/** Ghi khiếu nại cho phiếu đã nghiệm thu (hoặc đang làm). */
export function addComplaint(ctx: AppContext, actor: Actor, jobId: string, i: z.infer<typeof ComplaintInput>): JobDto {
  requirePerm(actor, 'complaint.manage');
  if (ctx.db.get('SELECT 1 FROM complaints WHERE client_key = ?', i.clientKey)) return jobDto(ctx, jobId);
  ctx.db.tx(() => {
    const job = load(ctx, jobId);
    if (job.status === 'cancelled') throw conflict('CANCELLED', 'Phiếu đã hủy');
    const now = ctx.now();
    ctx.db.run(
      'INSERT INTO complaints(id, job_id, kind, content, day, client_key, created_by, created_at) VALUES (?,?,?,?,?,?,?,?)',
      uuidv7(),
      jobId,
      i.kind,
      i.content,
      shopDay(ctx, now),
      i.clientKey,
      actor.userId,
      now,
    );
    event(ctx, actor, jobId, 'complaint', null, null, i.content, { kind: i.kind });
    ctx.audit(actor, 'complaint.create', 'job', jobId, i);
  });
  ctx.notify('jobs');
  return jobDto(ctx, jobId);
}

/**
 * Xử lý khiếu nại: làm lại miễn phí (tự mở phiếu làm lại nối phiếu gốc, BR-19), hoàn tiền / bồi thường (ghi số tiền;
 * chứng từ hoàn tiền lập trên phiếu, bồi thường ghi ở Thu chi), hoặc kết luận không có lỗi. Bắt buộc ghi cách xử lý.
 */
export function resolveComplaint(ctx: AppContext, actor: Actor, complaintId: string, i: z.infer<typeof ComplaintResolveInput>): ComplaintDto {
  requirePerm(actor, 'complaint.manage');
  const k = ctx.db.get<Row>('SELECT * FROM complaints WHERE id = ?', complaintId);
  if (!k) throw notFound('Khiếu nại');
  if (k.status !== 'open') throw conflict('STALE', 'Khiếu nại đã xử lý');
  ctx.db.tx(() => {
    let reworkJobId: string | null = null;
    if (i.resolution === 'rework') {
      const orig = load(ctx, k.job_id as string);
      if (orig.status !== 'done') throw badRequest('Phiếu chưa nghiệm thu: yêu cầu làm lại ngay trên phiếu');
      const r = createJob(ctx, actor, {
        clientKey: `cmp:${complaintId}`,
        customerId: orig.customer_id as string,
        customerName: '',
        customerPhone: '',
        address: orig.address as string,
        areaId: (orig.area_id as string | null) ?? null,
        skillId: (orig.skill_id as string | null) ?? null,
        device: orig.device as string,
        placeType: orig.place_type as string,
        areaM2: orig.area_m2 as number,
        teamSize: orig.team_size as number,
        issue: `Làm lại theo khiếu nại: ${k.content}`,
        priority: 'high',
        requestedAt: null,
        accessNote: orig.access_note as string,
        intakeNote: '',
        estimate: 0,
        techStaffId: null,
        warrantyOf: orig.id as string,
        planId: null,
        deposit: null,
      });
      reworkJobId = r.job.id;
    }
    const now = ctx.now();
    ctx.db.run(
      "UPDATE complaints SET status = 'resolved', resolution = ?, resolution_note = ?, amount = ?, rework_job_id = ?, resolved_by = ?, resolved_at = ? WHERE id = ?",
      i.resolution,
      i.note,
      i.resolution === 'refund' || i.resolution === 'compensate' ? i.amount : 0,
      reworkJobId,
      actor.userId,
      now,
      complaintId,
    );
    event(ctx, actor, k.job_id as string, 'complaint', null, null, `${COMPLAINT_RESOLUTION_LABELS[i.resolution]}: ${i.note}`, { complaintId, reworkJobId });
    ctx.audit(actor, 'complaint.resolve', 'job', k.job_id as string, { complaintId, ...i, reworkJobId });
  });
  ctx.notify('jobs');
  return complaintsOf(ctx, { jobId: k.job_id as string }).find((x) => x.id === complaintId)!;
}
