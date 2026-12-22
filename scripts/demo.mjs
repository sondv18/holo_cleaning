// SPDX-License-Identifier: GPL-3.0-or-later
// Tạo dữ liệu mẫu cho máy thử (KHÔNG dùng cho cơ sở thật): tài khoản theo vai trò, nhân viên vệ sinh có loại vệ sinh và khu vực,
// bảng giá theo giờ / m² / trọn gói, kho dụng cụ, hóa chất, phiếu việc ở đủ trạng thái (làm lại, khiếu nại, thiếu người),
// lịch hẹn hôm qua / hôm nay / ngày mai, tiền nhân viên thu hộ, lịch vệ sinh định kỳ. Tên người, địa chỉ, số điện thoại đều là giả. Máy chủ phải đang chạy và chưa thiết lập lần đầu.
//   node scripts/demo.mjs http://127.0.0.1:48340 <file-ghi-tai-khoan>
// Mật khẩu sinh ngẫu nhiên, chỉ ghi vào file chỉ định (không in ra màn hình); CL_DEMO_OWNER_PASSWORD đặt sẵn mật khẩu chủ cơ sở khi thử.
import fs from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';

const [base = 'http://127.0.0.1:48340', outFile] = process.argv.slice(2);
if (!outFile) {
  console.error('Cách dùng: node scripts/demo.mjs <địa chỉ máy chủ> <file ghi tài khoản>');
  process.exit(1);
}
const pw = () => randomBytes(9).toString('base64url');

class Client {
  cookie = '';
  csrf = '';
  async login(username, password) {
    const r = await fetch(`${base}/api/v1/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username, password }) });
    if (!r.ok) throw new Error(`login ${username}: ${r.status} ${await r.text()}`);
    this.cookie = (r.headers.get('set-cookie') ?? '').split(';')[0];
    this.csrf = (await r.json()).csrfToken;
    return this;
  }
  async ok(method, url, body) {
    const r = await fetch(`${base}/api/v1${url}`, {
      method,
      headers: { cookie: this.cookie, 'x-csrf-token': this.csrf, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`${method} ${url} → ${r.status} ${await r.text()}`);
    return r.json();
  }
}

const st = await (await fetch(`${base}/api/v1/setup/status`)).json();
if (st.setup) {
  console.error('Máy chủ đã thiết lập rồi; dữ liệu mẫu chỉ chạy trên thư mục dữ liệu trống.');
  process.exit(1);
}
const acc = { owner: process.env.CL_DEMO_OWNER_PASSWORD || pw(), quanly: pw(), dieuphoi: pw(), nv_an: pw(), nv_binh: pw(), nv_cuong: pw(), thukho: pw() };
const r = await fetch(`${base}/api/v1/setup`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fullName: 'Chủ cơ sở', username: 'owner', password: acc.owner }) });
if (!r.ok) throw new Error(`setup ${r.status} ${await r.text()}`);
fs.writeFileSync(outFile, `Tài khoản dữ liệu mẫu HOLO Cleaning (${base}) - chỉ dùng thử\n` + Object.entries(acc).map(([u, p]) => `${u}\t${p}`).join('\n') + '\n');


const TZ = 'Asia/Ho_Chi_Minh';
const owner = await new Client().login('owner', acc.owner);
await owner.ok('PUT', '/shop', {
  name: 'Vệ Sinh Mẫu 68',
  address: '68 Đường Mẫu, Phường Thử, Hà Nội',
  phone: '0900 000 068',
  timezone: TZ,
  inspectionFee: 100000,
  travelBufferMin: 30,
  visitMinutes: 120,
  laborWarrantyDays: 3,
  depositPercent: 30,
  visitAllowance: 30000,
  overtimeFromHour: 18,
  overtimeAllowance: 50000,
  intakeTerms: 'Khách vui lòng có người ở nhà khi đội đến và cất đồ quý giá. Phí khảo sát chỉ thu khi khách thôi làm sau khảo sát. Trong hạn làm lại ghi trên biên bản, phần chưa đạt được làm lại miễn phí.',
});

// Loại vệ sinh mặc định tạo sẵn lúc thiết lập, mỗi loại có checklist: Vệ sinh nhà ở, sau xây dựng, văn phòng, giặt sofa thảm nệm, lau kính
const skills = Object.fromEntries((await owner.ok('GET', '/skills')).map((s) => [s.name, s.id]));
const area = {};
for (const name of ['Đống Đa', 'Cầu Giấy', 'Thanh Xuân', 'Ba Đình']) area[name] = (await owner.ok('POST', '/areas', { name })).id;

const users = {};
for (const [u, fullName, role] of [
  ['quanly', 'Trần Quản Lý', 'manager'],
  ['dieuphoi', 'Lê Điều Phối', 'dispatcher'],
  ['nv_an', 'Nguyễn Thị An', 'tech'],
  ['nv_binh', 'Phạm Văn Bình', 'tech'],
  ['nv_cuong', 'Đỗ Văn Cường', 'tech'],
  ['thukho', 'Võ Thủ Kho', 'storekeeper'],
])
  users[u] = (await owner.ok('POST', '/users', { username: u, fullName, role, password: acc[u] })).id;
const staff = {
  an: (await owner.ok('POST', '/staff', { name: 'An', phone: '0900000001', userId: users.nv_an, isTech: true, skillIds: [skills['Vệ sinh nhà ở'], skills['Giặt sofa, thảm, nệm']], areaIds: [area['Đống Đa'], area['Ba Đình']], hourlyRate: 40000 })).id,
  binh: (await owner.ok('POST', '/staff', { name: 'Bình', phone: '0900000002', userId: users.nv_binh, isTech: true, skillIds: [skills['Vệ sinh sau xây dựng'], skills['Vệ sinh văn phòng'], skills['Lau kính']], areaIds: [area['Cầu Giấy'], area['Thanh Xuân']], hourlyRate: 45000 })).id,
  cuong: (await owner.ok('POST', '/staff', { name: 'Cường', phone: '0900000003', userId: users.nv_cuong, isTech: true, skillIds: [skills['Vệ sinh nhà ở'], skills['Vệ sinh sau xây dựng']], areaIds: [area['Cầu Giấy'], area['Đống Đa']], hourlyRate: 40000 })).id,
};
await owner.ok('POST', '/staff', { name: 'Điều Phối', userId: users.dieuphoi, isTech: false });

// Bảng giá: trọn gói, theo giờ (tối thiểu 2 giờ), theo m² (tối thiểu 50 m²) (BR-37)
const svc = {};
for (const [k, name, groupName, unit, price, minQty, kind, value, days] of [
  ['tongvs', 'Tổng vệ sinh căn hộ 2 phòng ngủ', 'Nhà ở', 'package', 1500000, 0, 'percent', 20, 3],
  ['theogio', 'Dọn nhà theo giờ', 'Nhà ở', 'hour', 90000, 2, 'percent', 25, 1],
  ['sauxd', 'Vệ sinh sau xây dựng', 'Công trình', 'm2', 18000, 50, 'percent', 15, 7],
  ['vanphong', 'Vệ sinh văn phòng', 'Văn phòng', 'm2', 8000, 100, 'percent', 15, 2],
  ['sofa', 'Giặt sofa (mỗi chỗ ngồi)', 'Giặt', 'package', 120000, 0, 'percent', 25, 3],
  ['kinh', 'Lau kính mặt ngoài', 'Kính', 'hour', 150000, 2, 'fixed', 30000, 3],
])
  svc[k] = (await owner.ok('POST', '/services', { name, groupName, unit, price, minQty, commissionKind: kind, commissionValue: value, warrantyDays: days })).id;

// Kho: hóa chất (cấp theo phiếu, không trả là đã dùng), dụng cụ (phải thu hồi), vật tư bán cho khách (BR-41)
const part = {};
const STOCK = [
  ['san', 'HC-SAN', 'Nước lau sàn đậm đặc 5 lít', 'chemical', 'can', 0, 180000, 12, 4],
  ['dau', 'HC-DAU', 'Tẩy dầu mỡ bếp 1 lít', 'chemical', 'chai', 0, 65000, 20, 6],
  ['kinhhc', 'HC-KINH', 'Nước lau kính 5 lít', 'chemical', 'can', 0, 150000, 3, 4],
  ['hut', 'DC-HUT', 'Máy hút bụi công nghiệp', 'tool', 'cái', 0, 4500000, 3, 1],
  ['cha', 'DC-CHA', 'Máy chà sàn', 'tool', 'cái', 0, 12000000, 1, 1],
  ['thang', 'DC-THANG', 'Thang nhôm 3 mét', 'tool', 'cái', 0, 1200000, 2, 1],
  ['tui', 'VT-TUI', 'Túi rác cuộn lớn', 'material', 'cuộn', 30000, 15000, 50, 10],
];
for (const [k, sku, name, kind, unit, price, , , min] of STOCK) part[k] = (await owner.ok('POST', '/parts', { sku, name, kind, unit, price, minStock: min, warrantyDays: 0 })).id;
const keeper = await new Client().login('thukho', acc.thukho);
for (const [k, , , , , , cost, qty] of STOCK) if (qty) await keeper.ok('POST', '/stock/in', { clientKey: randomUUID(), partId: part[k], qty, unitCost: cost, supplier: 'Nhà cung cấp mẫu' });

const disp = await new Client().login('dieuphoi', acc.dieuphoi);
const an = await new Client().login('nv_an', acc.nv_an);
const binh = await new Client().login('nv_binh', acc.nv_binh);
const cuong = await new Client().login('nv_cuong', acc.nv_cuong);
const MIN = 60_000;
const H = 60 * MIN;
const now = Math.floor(Date.now() / (15 * MIN)) * 15 * MIN;
const dayOf = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(ms));

const job = async (body) => (await disp.ok('POST', '/jobs', { clientKey: randomUUID(), ...body })).job;
const get = (j) => owner.ok('GET', `/jobs/${j.id}`);
const visit = async (j, startAt, minutes, staffIds, kind = 'work', note = '') => (await disp.ok('POST', `/jobs/${j.id}/visits`, { clientKey: randomUUID(), kind, startAt, endAt: startAt + minutes * MIN, staffIds, note })).visit;
const quote = (c, j, from, lines, diagnosis) => c.ok('POST', `/jobs/${j.id}/quote`, { from, diagnosis, lines });
const approveAll = async (j, channel = 'on_site') => {
  const d = await get(j);
  return disp.ok('POST', `/jobs/${j.id}/approve`, { from: 'quoted', approve: d.lines.filter((l) => l.state === 'pending').map((l) => l.id), channel });
};
const issueAll = async (c, j) => {
  const d = await get(j);
  for (const l of d.lines.filter((x) => x.kind === 'part' && x.state === 'approved' && x.issuedQty < x.qty))
    await c.ok('POST', `/jobs/${j.id}/issue`, { clientKey: randomUUID(), lineId: l.id, qty: l.qty - l.issuedQty });
};
/** Cấp dụng cụ, hóa chất cho đội (BR-41). */
const supply = (j, partId, qty, staffId) => keeper.ok('POST', `/jobs/${j.id}/supplies`, { clientKey: randomUUID(), partId, qty, staffId });
/** Thu hồi đủ dụng cụ; hóa chất trả phần thừa rồi chốt dòng. */
const recoverAll = async (j, chemicalLeft = 0) => {
  const d = await get(j);
  for (const s of d.supplies.filter((x) => x.outQty > 0)) {
    if (s.kind === 'tool') await keeper.ok('POST', `/jobs/${j.id}/supplies/${s.id}/return`, { returned: s.outQty });
    else await keeper.ok('POST', `/jobs/${j.id}/supplies/${s.id}/return`, { returned: Math.min(chemicalLeft, s.outQty), close: true });
  }
};
/** Tích checklist (BR-40): n việc đầu, bỏ trống = tất cả. */
const tick = async (c, j, n = Infinity) => {
  const d = await get(j);
  for (const it of d.checklist.filter((x) => x.state === 'todo').slice(0, n)) await c.ok('POST', `/jobs/${j.id}/checklist/${it.id}`, { done: true });
};
const move = (c, j, from, to) => c.ok('POST', `/jobs/${j.id}/status`, { from, to });
/** Check-out xong thì ghi lại số phút thật của lượt (dữ liệu mẫu tạo trong vài giây). */
const checkout = async (c, v, minutes, staffIds, resultNote = '') => {
  await c.ok('POST', `/visits/${v.id}/checkout`, { resultNote });
  for (const s of staffIds) await disp.ok('POST', `/visits/${v.id}/labor`, { staffId: s, minutes, reason: 'Ghi giờ công theo giờ đến, giờ đi thực tế (dữ liệu mẫu)' });
};
/** Làm xong → kiểm tra → chờ nghiệm thu; check-out (BR-16) rồi nghiệm thu, thu tiền, khách chấm sao. */
const finish = async (c, j, signerName, payments, out, rating = 5) => {
  await tick(c, j);
  await move(c, j, 'working', 'checking');
  await move(c, j, 'checking', 'ready');
  await out();
  await recoverAll(j);
  const d = await get(j);
  return disp.ok('POST', `/jobs/${j.id}/accept`, { clientKey: randomUUID(), from: 'ready', payments: payments(d.due), signerName, rating });
};
const cust = (name, phone, address, a) => ({ customerName: name, customerPhone: phone, address, areaId: area[a] });

// 1. Hai hôm trước: Bình và Cường tổng vệ sinh căn hộ 70 m² (chuyển khoản), cấp máy hút bụi và nước lau sàn
const j1 = await job({ ...cust('Anh Mẫu Một', '0900100001', 'Căn 1201 tòa Mẫu, Cầu Giấy', 'Cầu Giấy'), skillId: skills['Vệ sinh nhà ở'], device: 'Tổng vệ sinh căn hộ 2 phòng ngủ', placeType: 'Căn hộ', areaM2: 70, teamSize: 2, issue: 'Có mèo, không dùng hóa chất mùi mạnh', priority: 'high' });
const v1 = await visit(j1, now - 50 * H, 240, [staff.binh, staff.cuong], 'work', 'Mang máy hút bụi công nghiệp');
await supply(j1, part.hut, 1, staff.binh);
await supply(j1, part.san, 1, staff.binh);
await binh.ok('POST', `/visits/${v1.id}/checkin`, {});
await quote(binh, j1, 'surveying', [{ kind: 'labor', serviceId: svc.tongvs, qty: 1 }, { kind: 'part', partId: part.tui, qty: 2 }], 'Căn hộ mới nhận nhà, bụi nhiều ở ban công');
await approveAll(j1);
await issueAll(binh, j1);
await finish(binh, j1, 'Anh Mẫu Một', (due) => [{ method: 'transfer', amount: due }], () => checkout(binh, v1, 230, [staff.binh, staff.cuong], 'Đã làm xong, khách kiểm tra từng phòng'));

// 2. Hai hôm trước: An dọn nhà theo giờ 3 tiếng, khách trả tiền mặt cho An, An đã nộp cuối ca
const j2 = await job({ ...cust('Chị Mẫu Hai', '0900100002', 'Số 22 phố Mẫu, Đống Đa', 'Đống Đa'), skillId: skills['Vệ sinh nhà ở'], device: 'Dọn nhà theo giờ', placeType: 'Nhà phố', areaM2: 60 });
const v2 = await visit(j2, now - 46 * H, 180, [staff.an]);
await an.ok('POST', `/visits/${v2.id}/checkin`, {});
await quote(an, j2, 'surveying', [{ kind: 'labor', serviceId: svc.theogio, qty: 3 }], 'Dọn tầng 1 và tầng 2');
await approveAll(j2);
await finish(an, j2, 'Chị Mẫu Hai', (due) => [{ method: 'cash', amount: due, collectorStaffId: staff.an }], () => checkout(an, v2, 180, [staff.an]), 4);
const held = (await disp.ok('GET', '/cod')).staff.find((s) => s.staffId === staff.an);
if (held) await disp.ok('POST', '/cod/remit', { clientKey: randomUUID(), staffId: staff.an, amount: held.amount, note: 'Nộp cuối ca' });

// 3. Hôm qua: An giặt sofa 3 chỗ, khách trả tiền mặt (An chưa nộp); lập lịch định kỳ 3 tháng; khách báo còn vết ố → khiếu nại, xử lý bằng làm lại
const j3 = await job({ ...cust('Cô Mẫu Ba', '0900100003', 'Số 3 ngách Mẫu, Ba Đình', 'Ba Đình'), skillId: skills['Giặt sofa, thảm, nệm'], device: 'Giặt sofa vải 3 chỗ', placeType: 'Nhà phố' });
const v3 = await visit(j3, now - 26 * H, 120, [staff.an]);
await an.ok('POST', `/visits/${v3.id}/checkin`, {});
await quote(an, j3, 'surveying', [{ kind: 'labor', serviceId: svc.sofa, qty: 3 }], 'Sofa vải, ố nhẹ tay vịn');
await approveAll(j3);
await finish(an, j3, 'Cô Mẫu Ba', (due) => [{ method: 'cash', amount: due, collectorStaffId: staff.an }], () => checkout(an, v3, 110, [staff.an], 'Đã giặt, để khô 6 giờ'), 3);
await disp.ok('POST', '/plans/from-job', { jobId: j3.id, intervalCount: 3, intervalUnit: 'month' });
const k3 = await disp.ok('POST', `/jobs/${j3.id}/complaints`, { clientKey: randomUUID(), kind: 'quality', content: 'Tay vịn bên trái còn vết ố sau khi khô' });
const c3 = k3.complaints.find((c) => c.status === 'open');
if (c3) await disp.ok('POST', `/complaints/${c3.id}/resolve`, { resolution: 'rework', note: 'Hẹn An quay lại xử lý vết ố, không tính tiền' });

// 5. Sáng nay: An khảo sát văn phòng 200 m², đã báo giá, chờ khách duyệt
const j5 = await job({ ...cust('Công ty Mẫu Năm', '0900100005', 'Tầng 5 tòa Mẫu, Đống Đa', 'Đống Đa'), skillId: skills['Vệ sinh văn phòng'], device: 'Vệ sinh văn phòng hằng tuần', placeType: 'Văn phòng', areaM2: 200, teamSize: 2, accessNote: 'Đăng ký với lễ tân tầng 1' });
const v5 = await visit(j5, now - 6 * H, 60, [staff.an], 'survey');
await an.ok('POST', `/visits/${v5.id}/checkin`, {});
await quote(an, j5, 'surveying', [{ kind: 'labor', serviceId: svc.vanphong, qty: 200 }], 'Thảm khu làm việc, 2 phòng họp, bếp nhỏ');
await checkout(an, v5, 50, [staff.an], 'Chờ công ty duyệt báo giá');

// 6. Hôm qua: Cường lau kính, khách nghiệm thu chưa đạt (còn vệt) → làm lại (BR-42), nay chờ nghiệm thu lần hai
const j6 = await job({ ...cust('Ông Mẫu Sáu', '0900100006', 'Số 6 phố Mẫu, Đống Đa', 'Đống Đa'), skillId: skills['Lau kính'], device: 'Lau kính mặt tiền 3 tầng', placeType: 'Nhà phố', teamSize: 1 });
const v6 = await visit(j6, now - 23 * H, 150, [staff.cuong]);
await supply(j6, part.kinhhc, 1, staff.cuong);
await cuong.ok('POST', `/visits/${v6.id}/checkin`, {});
await quote(cuong, j6, 'surveying', [{ kind: 'labor', serviceId: svc.kinh, qty: 2 }], 'Kính tầng 3 cần thang dây');
await approveAll(j6);
await tick(cuong, j6);
await move(cuong, j6, 'working', 'checking');
await move(cuong, j6, 'checking', 'ready');
await checkout(cuong, v6, 140, [staff.cuong], 'Khách xem buổi chiều');
await disp.ok('POST', `/jobs/${j6.id}/rework`, { from: 'ready', reason: 'Kính tầng 2 còn vệt nước' });
await move(cuong, j6, 'working', 'checking');
await move(cuong, j6, 'checking', 'ready');

// 4. Đang làm: vệ sinh sau xây dựng 120 m² cần 3 người, mới phân 2 (thiếu nhân sự, BR-44); đã cấp máy chà sàn, hóa chất; checklist làm dở
const j4 = await job({ ...cust('Anh Mẫu Bốn', '0900100004', 'Số 4 phố Mẫu, Cầu Giấy', 'Cầu Giấy'), skillId: skills['Vệ sinh sau xây dựng'], device: 'Vệ sinh sau sửa nhà tầng 1 và 2', placeType: 'Nhà phố', areaM2: 120, teamSize: 3, accessNote: 'Gửi xe ở nhà bên cạnh' });
const v4 = await visit(j4, now - 3 * H, 300, [staff.binh, staff.cuong], 'work', 'Mang máy chà sàn, thang');
await supply(j4, part.cha, 1, staff.binh);
await supply(j4, part.thang, 1, staff.cuong);
await supply(j4, part.san, 2, staff.binh);
await binh.ok('POST', `/visits/${v4.id}/checkin`, {});
await quote(binh, j4, 'surveying', [{ kind: 'labor', serviceId: svc.sauxd, qty: 120 }], 'Xi măng bám sàn nhiều, kính chưa bóc nilon');
await approveAll(j4);
await tick(binh, j4, 3);

// 7. Trễ hẹn: hẹn An 2 giờ trước, chưa check-in
const j7 = await job({ ...cust('Chị Mẫu Bảy', '0900100007', 'Số 7 ngõ Mẫu, Ba Đình', 'Ba Đình'), skillId: skills['Vệ sinh nhà ở'], device: 'Vệ sinh nhà bếp', placeType: 'Căn hộ', areaM2: 15, issue: 'Máy hút mùi bám dầu nhiều' });
await visit(j7, now - 2 * H, 90, [staff.an]);

// 8. Hẹn chiều nay và ngày mai (đội 2 người)
const j8 = await job({ ...cust('Anh Mẫu Tám', '0900100008', 'Số 8 phố Mẫu, Thanh Xuân', 'Thanh Xuân'), skillId: skills['Lau kính'], device: 'Lau kính văn phòng tầng trệt', placeType: 'Cửa hàng' });
await visit(j8, now + 4 * H, 120, [staff.binh], 'work', 'Mang nước lau kính, cây gạt');
const j9 = await job({ ...cust('Chị Mẫu Chín', '0900100009', 'Căn 909 tòa Mẫu, Cầu Giấy', 'Cầu Giấy'), skillId: skills['Vệ sinh nhà ở'], device: 'Vệ sinh trước khi dọn vào ở', placeType: 'Căn hộ', areaM2: 85, teamSize: 2, estimate: 1800000 });
await visit(j9, now + 24 * H, 240, [staff.an, staff.cuong], 'work', 'Đi 2 người, mang máy hút bụi');

// 9. Chưa hẹn lịch: một phiếu gấp, một phiếu bình thường
await job({ ...cust('Bà Mẫu Mười', '0900100010', 'Số 10 ngõ Mẫu, Ba Đình', 'Ba Đình'), skillId: skills['Vệ sinh nhà ở'], device: 'Dọn nhà sau tiệc', placeType: 'Nhà phố', areaM2: 90, teamSize: 2, priority: 'urgent', requestedAt: now + H });
await job({ ...cust('Anh Mẫu Mười Một', '0900100011', 'Số 11 phố Mẫu, Thanh Xuân', 'Thanh Xuân'), skillId: skills['Giặt sofa, thảm, nệm'], device: 'Giặt nệm 1m8', placeType: 'Căn hộ', requestedAt: now + 26 * H });

// 10. Phiếu hủy
const j12 = await job({ ...cust('Chị Mẫu Mười Hai', '0900100012', 'Số 12 phố Mẫu, Đống Đa', 'Đống Đa'), device: 'Giặt thảm phòng khách', placeType: 'Căn hộ' });
await owner.ok('POST', `/jobs/${j12.id}/cancel`, { from: 'new', reason: 'Khách đổi lịch sang tháng sau', refundMethod: 'cash' });

// 11. Lịch vệ sinh định kỳ: văn phòng hằng tuần đến hạn hôm nay, căn hộ mỗi tháng còn 10 ngày (BR-35)
await disp.ok('POST', '/plans', { ...cust('Văn phòng Mẫu', '0900100013', 'Tầng 2 số 13 đường Mẫu, Ba Đình', 'Ba Đình'), skillId: skills['Vệ sinh văn phòng'], device: 'Vệ sinh văn phòng hằng tuần', placeType: 'Văn phòng', areaM2: 150, teamSize: 2, intervalCount: 1, intervalUnit: 'week', nextDue: dayOf(now), serviceId: svc.vanphong });
await disp.ok('POST', '/plans', { ...cust('Nhà Mẫu Mười Bốn', '0900100014', 'Căn 1404 tòa Mẫu, Cầu Giấy', 'Cầu Giấy'), skillId: skills['Vệ sinh nhà ở'], device: 'Tổng vệ sinh căn hộ', placeType: 'Căn hộ', areaM2: 75, teamSize: 2, intervalCount: 1, intervalUnit: 'month', nextDue: dayOf(now + 10 * 24 * H), serviceId: svc.tongvs });

await owner.ok('POST', '/cash/entries', { kind: 'out', category: 'Xăng xe, gửi xe', amount: 500000, method: 'cash', note: 'Xăng xe đội tuần này' }).catch(() => undefined);
console.log('Đã tạo dữ liệu mẫu: 12 phiếu việc (có làm lại, khiếu nại, thiếu nhân sự), lịch hẹn 3 ngày, 7 mặt hàng kho, 6 dịch vụ, 3 lịch định kỳ, 7 tài khoản. Tài khoản ghi ở file chỉ định.');
