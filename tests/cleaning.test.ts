// SPDX-License-Identifier: GPL-3.0-or-later
// Phần riêng của dịch vụ vệ sinh: báo giá theo giờ / m² / gói (BR-37), checklist (BR-40), cấp phát và thu hồi dụng cụ,
// hóa chất (BR-41), làm lại khi nghiệm thu (BR-42), khiếu nại (BR-43), thiếu nhân sự (BR-44), phụ cấp lượt (TC-08).
// Giờ dùng mốc UTC cố định (helpers-cl.ts), chạy được ở mọi múi giờ.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DAY, HOUR, MIN, T0, accept, approveAll, code, issueAll, key, makeWorld, newJob, ok, quoteStd, status, tickAll, toReady, visit, type World } from './helpers-cl.ts';

let w: World;
beforeEach(async () => {
  w = await makeWorld();
});
afterEach(async () => {
  await w.t.app.close();
});
const AT14 = T0 + 5 * HOUR;

describe('báo giá dịch vụ vệ sinh', () => {
  it('BR-37 báo giá theo m² nhân diện tích, theo giờ nhân số giờ, trọn gói; dưới mức tối thiểu thì tính tối thiểu', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    const q = await ok(
      w.owner.req('POST', `/jobs/${j.id}/quote`, {
        from: 'new',
        lines: [
          { kind: 'labor', serviceId: w.svc.theom2, qty: 70 },
          { kind: 'labor', serviceId: w.svc.laukinh, qty: 3 },
          { kind: 'labor', serviceId: w.svc.tongvs, qty: 1 },
        ],
      }),
    );
    expect(q.lines.map((l: any) => [l.qty, l.amount])).toEqual([
      [70, 1050000],
      [3, 300000],
      [1, 200000],
    ]);
    expect(q.pendingAmount).toBe(1550000);
    // 12 m² < tối thiểu 30 m² của dịch vụ: tính 30 m²
    const q2 = await ok(w.owner.req('POST', `/jobs/${j.id}/quote`, { from: 'quoted', lines: [{ kind: 'labor', serviceId: w.svc.theom2, qty: 12 }] }));
    expect(q2.lines[0]).toMatchObject({ qty: 30, amount: 450000 });
    const svc = (await w.owner.ok('GET', '/services')).find((s: any) => s.id === w.svc.theom2);
    expect(svc).toMatchObject({ unit: 'm2', minQty: 30 });
  });

  it('BR-17 cọc khi nhận yêu cầu cần quyền thu tiền; hủy phiếu hoàn lại cọc', async () => {
    expect(await code(newJob(w, w.techAn, { deposit: { method: 'cash', amount: 300000 } }))).toBe(403);
    const j = (await ok(newJob(w, w.disp, { deposit: { method: 'transfer', amount: 300000 } }))).job;
    expect(j.payments[0]).toMatchObject({ kind: 'deposit', amount: 300000 });
    const c = await ok(w.owner.req('POST', `/jobs/${j.id}/cancel`, { reason: 'Khách hoãn', refundMethod: 'transfer' }));
    expect(c.payments.at(-1)).toMatchObject({ kind: 'refund', amount: 300000 });
  });
});

describe('checklist công việc', () => {
  it('BR-40 phiếu nhận checklist mặc định của loại vệ sinh; tích, bỏ qua có lý do, thêm việc; nghiệm thu khi còn việc chưa tích thì chặn', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    expect(j.checklist.map((c: any) => [c.name, c.state])).toEqual([
      ['Hút bụi', 'todo'],
      ['Lau sàn', 'todo'],
      ['Vệ sinh nhà tắm', 'todo'],
    ]);
    // loại vệ sinh không có checklist thì phiếu không có
    expect((await ok(newJob(w, w.disp, { skillId: w.skill.kinh, address: '3 Phố Huế' }))).job.checklist).toEqual([]);
    const add = await ok(w.techAn.req('POST', `/jobs/${j.id}/checklist`, { name: 'Lau cửa kính ban công' }));
    expect(add.checklist.at(-1)).toMatchObject({ name: 'Lau cửa kính ban công', state: 'todo' });
    expect(add.events.at(-1)).toMatchObject({ kind: 'checklist' });
    // thủ kho không làm checklist
    expect(await code(w.keeper.req('POST', `/jobs/${j.id}/checklist/${j.checklist[0].id}`, { done: true }))).toBe(403);
    await ok(quoteStd(w, w.owner, j.id));
    await ok(approveAll(w, w.disp, j.id));
    await issueAll(w, w.techAn, j.id);
    await ok(status(w.techAn, j.id, 'working', 'checking'));
    await ok(status(w.techAn, j.id, 'checking', 'ready'));
    const r = await accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }]);
    expect(r.statusCode).toBe(409);
    expect(r.json().code).toBe('CHECKLIST_OPEN');
    const cur = await w.owner.ok('GET', `/jobs/${j.id}`);
    const t1 = await ok(w.techAn.req('POST', `/jobs/${j.id}/checklist/${cur.checklist[0].id}`, { done: true }));
    expect(t1.checklist[0]).toMatchObject({ state: 'done', by: 'thoan' });
    const sk = await ok(w.techAn.req('POST', `/jobs/${j.id}/checklist/${cur.checklist[2].id}`, { done: false, skipReason: 'Khách tự dọn nhà tắm' }));
    expect(sk.checklist[2]).toMatchObject({ state: 'skipped', skipReason: 'Khách tự dọn nhà tắm' });
    await tickAll(w, j.id);
    const d = await ok(accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }]));
    expect(d.status).toBe('done');
    // phiếu đã nghiệm thu thì không sửa checklist
    expect(await code(w.owner.req('POST', `/jobs/${j.id}/checklist`, { name: 'x' }))).toBe(409);
  });

  it('BR-40 phiếu không làm được thì nghiệm thu không cần checklist; xóa việc chưa tích', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    const del = await ok(w.owner.req('DELETE', `/jobs/${j.id}/checklist/${j.checklist[0].id}`));
    expect(del.checklist.length).toBe(2);
    const q = await ok(quoteStd(w, w.owner, j.id));
    await ok(w.disp.req('POST', `/jobs/${j.id}/approve`, { from: 'quoted', decline: q.lines.map((l: any) => l.id) }));
    const d = await ok(accept(w.disp, j.id, [{ method: 'cash', amount: 50000 }]));
    expect(d).toMatchObject({ status: 'done', result: 'not_done' });
  });
});

describe('dụng cụ, hóa chất', () => {
  it('BR-41 cấp dụng cụ và hóa chất cho đội trừ kho; trả lại cộng kho; dụng cụ phải thu hồi đủ trước khi nghiệm thu', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    await ok(w.owner.req('POST', `/jobs/${j.id}/assign`, { techStaffId: w.staff.An }));
    expect(await code(w.disp.req('POST', `/jobs/${j.id}/supplies`, { clientKey: key(), partId: w.part.maylau, qty: 1 }))).toBe(403);
    const k = key();
    await ok(w.keeper.req('POST', `/jobs/${j.id}/supplies`, { clientKey: k, partId: w.part.maylau, qty: 1 }));
    // gửi lại cùng khóa không cấp hai lần
    await ok(w.keeper.req('POST', `/jobs/${j.id}/supplies`, { clientKey: k, partId: w.part.maylau, qty: 1 }));
    const s = await ok(w.keeper.req('POST', `/jobs/${j.id}/supplies`, { clientKey: key(), partId: w.part.hoachat, qty: 3 }));
    expect(s.supplies.map((x: any) => [x.name, x.kind, x.qty, x.outQty, x.staffName])).toEqual([
      ['Máy chà sàn', 'tool', 1, 1, 'An'],
      ['Nước lau sàn đậm đặc', 'chemical', 3, 3, 'An'],
    ]);
    expect(await code(w.keeper.req('POST', `/jobs/${j.id}/supplies`, { clientKey: key(), partId: w.part.maylau, qty: 5 }))).toBe(409);
    let parts = await w.owner.ok('GET', '/parts');
    expect(parts.find((p: any) => p.id === w.part.maylau)).toMatchObject({ stock: 1, out: 1 });
    expect(parts.find((p: any) => p.id === w.part.hoachat)).toMatchObject({ stock: 7, out: 3 });
    await toReady(w, j.id);
    const r = await accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }]);
    expect(r.statusCode).toBe(409);
    expect(r.json().code).toBe('TOOLS_OUT');
    const [tool, chem] = s.supplies;
    // hóa chất: trả 1 chai thừa; không được báo mất
    expect(await code(w.techAn.req('POST', `/jobs/${j.id}/supplies/${chem.id}/return`, { lost: 1, reason: 'Đổ' }))).toBe(422);
    await ok(w.techAn.req('POST', `/jobs/${j.id}/supplies/${chem.id}/return`, { returned: 1 }));
    expect(await code(w.techAn.req('POST', `/jobs/${j.id}/supplies/${tool.id}/return`, { returned: 2 }))).toBe(422);
    await ok(w.techAn.req('POST', `/jobs/${j.id}/supplies/${tool.id}/return`, { returned: 1 }));
    const d = await ok(accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }]));
    // hóa chất còn lại (2 chai) chốt là đã dùng khi nghiệm thu, giá vốn vào phiếu
    expect(d.supplies[1]).toMatchObject({ returnedQty: 1, closed: true, outQty: 0, cost: 160000 });
    expect(d.suppliesCost).toBe(160000);
    parts = await w.owner.ok('GET', '/parts');
    expect(parts.find((p: any) => p.id === w.part.maylau)).toMatchObject({ stock: 2, out: 0 });
    expect(parts.find((p: any) => p.id === w.part.hoachat)).toMatchObject({ stock: 8, out: 0 });
    const r2 = await w.owner.ok('GET', `/reports?from=${DAY}&to=${DAY}`);
    expect(r2.suppliesCost).toBe(160000);
    expect(r2.jobProfit[0]).toMatchObject({ partsCost: 1000000 + 160000 });
  });

  it('BR-41 dụng cụ mất, hỏng: bắt buộc lý do, giá vốn tính vào phiếu, không cộng kho; hủy phiếu cũng phải thu hồi dụng cụ', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    const s = await ok(w.keeper.req('POST', `/jobs/${j.id}/supplies`, { clientKey: key(), partId: w.part.maylau, qty: 1 }));
    const tool = s.supplies[0];
    const c = await w.owner.req('POST', `/jobs/${j.id}/cancel`, { reason: 'Khách hủy' });
    expect(c.json().code).toBe('TOOLS_OUT');
    expect(await code(w.techAn.req('POST', `/jobs/${j.id}/supplies/${tool.id}/return`, { lost: 1 }))).toBe(422);
    const x = await ok(w.techAn.req('POST', `/jobs/${j.id}/supplies/${tool.id}/return`, { lost: 1, reason: 'Rơi hỏng mô tơ' }));
    expect(x.supplies[0]).toMatchObject({ lostQty: 1, outQty: 0, cost: 5000000 });
    expect(x.events.at(-1).note).toContain('Rơi hỏng mô tơ');
    expect((await w.owner.ok('GET', '/parts')).find((p: any) => p.id === w.part.maylau).stock).toBe(1);
    expect((await w.keeper.ok('GET', `/stock/moves?part=${w.part.maylau}`)).map((m: any) => m.kind)).toEqual(['lost', 'supply', 'in']);
    await ok(w.owner.req('POST', `/jobs/${j.id}/cancel`, { reason: 'Khách hủy' }));
  });
});

describe('làm lại, khiếu nại', () => {
  it('BR-42 khách chưa đạt khi nghiệm thu: ghi điểm chưa đạt, phiếu về Đang làm, đếm số lần làm lại', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    await toReady(w, j.id);
    expect(await code(w.disp.req('POST', `/jobs/${j.id}/rework`, { from: 'ready', reason: '' }))).toBe(422);
    expect(await code(w.keeper.req('POST', `/jobs/${j.id}/rework`, { from: 'ready', reason: 'Sàn còn vệt' }))).toBe(403);
    const r = await ok(w.disp.req('POST', `/jobs/${j.id}/rework`, { from: 'ready', reason: 'Sàn bếp còn vệt dầu' }));
    expect(r).toMatchObject({ status: 'working', reworkCount: 1, result: null });
    expect(r.events.at(-1)).toMatchObject({ kind: 'rework', fromStatus: 'ready', toStatus: 'working', note: 'Sàn bếp còn vệt dầu' });
    expect(await code(w.disp.req('POST', `/jobs/${j.id}/rework`, { from: 'ready', reason: 'x' }))).toBe(409);
    await ok(status(w.techAn, j.id, 'working', 'checking'));
    await ok(status(w.techAn, j.id, 'checking', 'ready'));
    await ok(accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }], { rating: 4 }));
    const rep = await w.owner.ok('GET', `/reports?from=${DAY}&to=${DAY}`);
    expect(rep).toMatchObject({ reworks: 1, avgRating: 4 });
  });

  it('BR-43 khiếu nại sau nghiệm thu: ghi nhận, xử lý bắt buộc ghi cách xử lý; làm lại miễn phí tự mở phiếu làm lại nối phiếu gốc', async () => {
    const j = (await ok(newJob(w, w.disp))).job;
    await toReady(w, j.id);
    await ok(accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }]));
    expect(await code(w.techAn.req('POST', `/jobs/${j.id}/complaints`, { clientKey: key(), kind: 'quality', content: 'x' }))).toBe(403);
    const k = key();
    const a = await ok(w.disp.req('POST', `/jobs/${j.id}/complaints`, { clientKey: k, kind: 'quality', content: 'Cửa kính phòng ngủ còn bụi' }));
    await ok(w.disp.req('POST', `/jobs/${j.id}/complaints`, { clientKey: k, kind: 'quality', content: 'Cửa kính phòng ngủ còn bụi' }));
    expect(a.complaints.length).toBe(1);
    expect((await w.owner.ok('GET', '/jobs/counts')).complaints).toBe(1);
    const c = a.complaints[0];
    expect(await code(w.disp.req('POST', `/complaints/${c.id}/resolve`, { resolution: 'rework', note: '' }))).toBe(422);
    const res = await ok(w.disp.req('POST', `/complaints/${c.id}/resolve`, { resolution: 'rework', note: 'Hẹn đội quay lại lau kính' }));
    expect(res).toMatchObject({ status: 'resolved', resolution: 'rework' });
    expect(res.reworkJobCode).toMatch(/^VS-/);
    const rj = await w.owner.ok('GET', `/jobs/${res.reworkJobId}`);
    expect(rj).toMatchObject({ warrantyOf: j.id, isWarranty: true, priority: 'high', inspectionFee: 0, areaM2: 70 });
    expect(await code(w.disp.req('POST', `/complaints/${c.id}/resolve`, { resolution: 'dismiss', note: 'x' }))).toBe(409);
    const b = await ok(w.disp.req('POST', `/jobs/${j.id}/complaints`, { clientKey: key(), kind: 'damage', content: 'Vỡ lọ hoa' }));
    const comp = await ok(w.owner.req('POST', `/complaints/${b.complaints[0].id}/resolve`, { resolution: 'compensate', note: 'Bồi thường lọ hoa', amount: 300000 }));
    expect(comp.amount).toBe(300000);
    expect((await w.owner.ok('GET', '/complaints?status=all')).length).toBe(2);
    expect((await w.owner.ok('GET', '/complaints')).length).toBe(0);
    const rep = await w.owner.ok('GET', `/reports?from=${DAY}&to=${DAY}`);
    expect(rep).toMatchObject({ complaints: 2, complaintsOpen: 0 });
    expect(rep.complaintsByKind).toEqual(expect.arrayContaining([{ kind: 'quality', count: 1 }, { kind: 'damage', count: 1 }]));
  });
});

describe('phân đội, giờ công, phụ cấp', () => {
  it('BR-44 đội ít hơn số người cần: cảnh báo thiếu nhân sự, lịch đánh dấu thiếu, có bộ lọc riêng', async () => {
    const j = (await ok(newJob(w, w.disp, { teamSize: 3 }))).job;
    const r = await ok(visit(w.disp, j.id, AT14, 120, [w.staff.An]));
    expect(r.warnings.join(' ')).toContain('Thiếu nhân sự');
    expect(r.visit).toMatchObject({ needStaff: 3, short: 2 });
    expect((await w.disp.ok('GET', '/jobs?filter=short')).map((x: any) => x.id)).toEqual([j.id]);
    expect((await w.owner.ok('GET', '/jobs/counts')).short).toBe(1);
    const u = await ok(w.disp.req('PUT', `/visits/${r.visit.id}`, { startAt: AT14, endAt: AT14 + 2 * HOUR, staffIds: [w.staff.An, w.staff.Binh, w.staff.Cuong], reason: 'Thêm người' }));
    expect(u.warnings).not.toContain(expect.stringContaining('Thiếu'));
    expect(u.visit.short).toBe(0);
    expect((await w.disp.ok('GET', '/jobs?filter=short')).length).toBe(0);
    // số người cần riêng cho một lượt
    const v2 = await ok(visit(w.disp, j.id, AT14 + 3 * HOUR, 60, [w.staff.An], { needStaff: 1, kind: 'work' }));
    expect(v2.visit).toMatchObject({ needStaff: 1, short: 0 });
  });

  it('BR-44 lượt đang làm vẫn thiếu người thì vẫn nằm trong bộ lọc thiếu người', async () => {
    const j = (await ok(newJob(w, w.disp, { teamSize: 2 }))).job;
    const v = (await ok(visit(w.disp, j.id, AT14, 120, [w.staff.An]))).visit;
    w.clock.now = AT14;
    await ok(w.techAn.req('POST', `/visits/${v.id}/checkin`, {}));
    expect((await w.disp.ok('GET', '/jobs?filter=short')).map((x: any) => x.id)).toEqual([j.id]);
    expect((await w.owner.ok('GET', '/jobs/counts')).short).toBe(1);
  });

  it('TC-08 phụ cấp mỗi lượt và phụ cấp ngoài giờ chốt lúc check-out, sửa có lý do, vào bảng tiền công và lãi từng việc', async () => {
    await ok(w.owner.req('PUT', '/shop', { name: 'Vệ Sinh Thử', timezone: 'Asia/Ho_Chi_Minh', inspectionFee: 50000, travelBufferMin: 30, visitAllowance: 30000, overtimeFromHour: 18, overtimeAllowance: 50000 }));
    const j = (await ok(newJob(w, w.disp))).job;
    const v = (await ok(visit(w.disp, j.id, AT14, 120, [w.staff.An, w.staff.Binh]))).visit; // 14:00 giờ VN
    w.clock.now = AT14;
    await ok(w.techAn.req('POST', `/visits/${v.id}/checkin`, {}));
    w.clock.now = AT14 + 60 * MIN; // 15:00: trong giờ
    const co = await ok(w.techAn.req('POST', `/visits/${v.id}/checkout`, {}));
    expect(co.staff.map((s: any) => [s.name, s.allowance])).toEqual([
      ['An', 30000],
      ['Bình', 30000],
    ]);
    const v2 = (await ok(visit(w.disp, j.id, T0 + 9 * HOUR, 120, [w.staff.An], { kind: 'work' }))).visit; // 18:00 giờ VN
    w.clock.now = T0 + 9 * HOUR;
    await ok(w.techAn.req('POST', `/visits/${v2.id}/checkin`, {}));
    w.clock.now = T0 + 10 * HOUR + 30 * MIN; // 19:30: ngoài giờ
    const co2 = await ok(w.techAn.req('POST', `/visits/${v2.id}/checkout`, {}));
    expect(co2.staff[0]).toMatchObject({ minutes: 90, allowance: 80000 });
    expect(await code(w.techAn.req('POST', `/visits/${v.id}/labor`, { staffId: w.staff.Binh, minutes: 60, allowance: 0, reason: 'x' }))).toBe(403);
    const e = await ok(w.disp.req('POST', `/visits/${v.id}/labor`, { staffId: w.staff.Binh, minutes: 60, allowance: 0, reason: 'Bình tự đi xe công ty' }));
    expect(e.staff.find((s: any) => s.name === 'Bình').allowance).toBe(0);
    await ok(w.owner.req('POST', '/payroll/items', { staffId: w.staff.An, day: DAY, kind: 'allowance', amount: 20000, note: 'Phụ cấp điện thoại' }));
    const p = await w.owner.ok('GET', `/payroll?from=${DAY}&to=${DAY}`);
    const an = p.rows.find((r: any) => r.name === 'An');
    expect(an).toMatchObject({ laborMinutes: 150, hourlyPay: 150000, allowance: 130000, net: 280000 });
    expect(p.total.allowance).toBe(130000);
    const rep = await w.owner.ok('GET', `/reports?from=${DAY}&to=${DAY}`);
    expect(rep.allowanceCost).toBe(130000);
  });

  it('BR-36 năng suất m² mỗi giờ công, chia diện tích cho những người làm', async () => {
    const j = (await ok(newJob(w, w.disp, { areaM2: 90 }))).job;
    const v = (await ok(visit(w.disp, j.id, AT14, 180, [w.staff.An, w.staff.Binh]))).visit;
    w.clock.now = AT14;
    await ok(w.techAn.req('POST', `/visits/${v.id}/checkin`, {}));
    w.clock.now = AT14 + 90 * MIN;
    await ok(w.techAn.req('POST', `/visits/${v.id}/checkout`, {}));
    await toReady(w, j.id, 'surveying');
    await ok(accept(w.disp, j.id, [{ method: 'transfer', amount: 1700000 }]));
    const rep = await w.owner.ok('GET', `/reports?from=${DAY}&to=${DAY}`);
    // 90 m² / (2 người × 1,5 giờ) = 30 m² mỗi giờ công
    expect(rep).toMatchObject({ m2Done: 90, m2PerHour: 30 });
    expect(rep.byTech.find((x: any) => x.name === 'An')).toMatchObject({ m2: 45 });
  });
});
