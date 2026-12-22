// SPDX-License-Identifier: GPL-3.0-or-later
// Nội dung các tour của HOLO Cleaning. Chỉ là dữ liệu: câu tiếng Việt gốc (dịch ở ../i18n.en.ts) + tên data-tour.
// Thêm tour mới: viết một TourDef, thêm vào TOURS, gắn data-tour="..." vào JSX của màn tương ứng,
// thêm bản dịch tiếng Anh vào ../i18n.en.ts. onboarding.test.ts tự kiểm tra selector có trong mã nguồn.
// Quyền (perms) lấy đúng quyền của menu / nút trong app (packages/shared/src/roles.ts).
import type { ChecklistItemDef, JourneyDef, TourDef } from '../types.ts';

const welcome: TourDef = {
  id: 'welcome',
  title: 'Chào mừng đến HOLO Cleaning',
  screen: 'Tổng quan',
  summary: 'Làm quen menu, các con số của cơ sở và danh sách việc cần làm.',
  routes: ['/dashboard'],
  steps: [
    {
      route: '/dashboard',
      title: 'Chào mừng đến HOLO Cleaning',
      body: 'Hướng dẫn đi lần lượt qua các màn chính theo đường đi của một phiếu việc: nhận yêu cầu, hẹn lịch cho nhân viên vệ sinh, làm tại nhà khách, nghiệm thu, thu tiền. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Phiếu việc, Lịch điều phối, Bảng việc, Vệ sinh định kỳ, Khiếu nại, Kho dụng cụ, hóa chất, Thu chi, Tiền công, Cài đặt. Bạn chỉ thấy các màn mà tài khoản được phép dùng.',
      side: 'right',
    },
    {
      target: 'dash-status',
      optional: true,
      title: 'Phiếu theo từng bước',
      body: 'Số phiếu ở từng bước: mới nhận, đã hẹn lịch, đang khảo sát, chờ khách duyệt, chờ vật tư, đang làm, chờ nghiệm thu. Ô vàng là phiếu chưa hẹn lịch hoặc lượt thiếu người, ô đỏ là phiếu trễ hẹn hoặc khiếu nại đang mở. Bấm một ô để xem danh sách.',
      side: 'bottom',
    },
    {
      target: 'onb-checklist',
      optional: true,
      title: 'Việc cần làm để bắt đầu',
      body: 'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu thật). Bấm một việc để được hướng dẫn từng bước.',
      side: 'bottom',
    },
    {
      target: 'onb-help',
      title: 'Cần trợ giúp?',
      body: 'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.',
      side: 'left',
    },
  ],
};

const shop: TourDef = {
  id: 'shop',
  title: 'Cài đặt cơ sở',
  screen: 'Cài đặt cơ sở',
  summary: 'Thông tin in trên phiếu, phí khảo sát, hạn làm lại, cọc gợi ý, phụ cấp lượt và ngoài giờ.',
  routes: ['/settings'],
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-shop',
      route: '/settings',
      title: 'Thông tin cơ sở',
      body: 'Tên, địa chỉ, số điện thoại, tài khoản nhận chuyển khoản. Các thông tin này in trên phiếu việc, báo giá và biên bản nghiệm thu.',
      side: 'bottom',
    },
    {
      target: 'settings-rules',
      title: 'Quy định dịch vụ',
      body: 'Phí khảo sát (thu khi khách thôi làm), hạn làm lại miễn phí, cọc gợi ý theo % dự kiến, phụ cấp mỗi lượt và ngoài giờ, thời lượng một lượt mặc định và khoảng nghỉ di chuyển giữa hai lượt của cùng nhân viên (dùng để chặn trùng lịch).',
      side: 'top',
    },
    {
      target: 'settings-save',
      title: 'Lưu cài đặt',
      body: 'Bấm "Lưu thay đổi" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.',
      side: 'bottom',
    },
  ],
};

const services: TourDef = {
  id: 'services',
  title: 'Bảng giá công',
  screen: 'Bảng giá công',
  summary: 'Dịch vụ theo giờ, theo m² hoặc trọn gói, số tối thiểu, hoa hồng nhân viên, hạn làm lại.',
  routes: ['/settings'],
  perms: ['catalog.manage'],
  steps: [
    {
      target: 'settings-tabs',
      route: '/settings',
      title: 'Tab Bảng giá công',
      body: 'Bấm tab "Bảng giá công" để lập danh sách dịch vụ: tổng vệ sinh căn hộ, dọn nhà theo giờ, vệ sinh sau xây dựng theo m², giặt sofa…',
      side: 'bottom',
      advanceWhen: { appear: 'services-add' },
    },
    {
      target: 'services-add',
      optional: true,
      title: 'Thêm công việc',
      body: 'Mỗi dịch vụ có cách tính giá (giờ, m², trọn gói), đơn giá, số tối thiểu, hoa hồng nhân viên (theo % hoặc số tiền) và hạn làm lại. Báo giá theo m² tự lấy diện tích của phiếu.',
      side: 'left',
    },
  ],
};

const skills: TourDef = {
  id: 'skills',
  title: 'Loại vệ sinh và khu vực',
  screen: 'Loại vệ sinh, khu vực',
  summary: 'Loại vệ sinh kèm checklist mặc định, khu vực dùng để gợi ý đúng người khi hẹn lịch.',
  routes: ['/settings'],
  perms: ['catalog.manage'],
  steps: [
    {
      target: 'settings-tabs',
      route: '/settings',
      title: 'Tab Loại vệ sinh, khu vực',
      body: 'Bấm tab "Loại vệ sinh, khu vực". Loại vệ sinh là nhóm việc (nhà ở, sau xây dựng, văn phòng, giặt sofa) kèm checklist mặc định; khu vực là quận hoặc tuyến nhân viên phụ trách.',
      side: 'bottom',
      advanceWhen: { appear: 'settings-dispatch' },
    },
    {
      target: 'settings-dispatch',
      optional: true,
      title: 'Gắn cho phiếu và cho nhân viên',
      body: 'Phiếu ghi loại vệ sinh và khu vực của địa chỉ, checklist của loại được chép vào phiếu; hồ sơ nhân viên ghi loại vệ sinh làm được và khu vực phụ trách. Lúc hẹn lịch phần mềm gợi ý người rảnh, đúng loại, đúng khu vực, ít việc trước.',
      side: 'top',
    },
  ],
};

const staff: TourDef = {
  id: 'staff',
  title: 'Nhân viên và nhân viên vệ sinh',
  screen: 'Nhân viên',
  summary: 'Thêm nhân viên vệ sinh với loại vệ sinh, khu vực, đơn giá giờ công; tài khoản đăng nhập theo vai trò.',
  routes: ['/staff'],
  perms: ['users.manage'],
  steps: [
    {
      target: 'staff-add',
      route: '/staff',
      title: 'Thêm nhân viên',
      body: 'Thêm nhân viên vệ sinh kèm loại vệ sinh làm được, khu vực phụ trách và đơn giá giờ công (nếu trả theo giờ). Tạo tài khoản khi người đó cần dùng phần mềm: tiếp nhận điều phối, nhân viên vệ sinh, thủ kho dụng cụ, quản lý.',
      side: 'left',
    },
    {
      target: 'staff-list',
      title: 'Danh sách nhân viên',
      body: 'Người nghỉ việc thì bỏ chọn Đang làm, lịch sử phiếu, lịch hẹn và tiền công vẫn giữ.',
      side: 'top',
    },
  ],
};

const parts: TourDef = {
  id: 'parts',
  title: 'Kho dụng cụ, hóa chất',
  screen: 'Kho dụng cụ, hóa chất',
  summary: 'Hóa chất, dụng cụ, vật tư bán; nhập kho, kiểm kê, dụng cụ đang ở đội, lịch sử xuất nhập.',
  routes: ['/parts'],
  perms: ['stock.manage'],
  steps: [
    {
      target: 'parts-add',
      route: '/parts',
      title: 'Thêm mặt hàng',
      body: 'Chọn loại: hóa chất (nước lau sàn, tẩy dầu mỡ), dụng cụ (máy hút bụi, máy chà sàn, thang) hoặc vật tư bán cho khách. Ghi mã, tên, đơn vị, mức tồn tối thiểu.',
      side: 'left',
    },
    {
      target: 'parts-list',
      title: 'Tồn kho và nhập kho',
      body: 'Các nút cuối mỗi dòng: nhập kho (ghi giá vốn, nhà cung cấp), kiểm kê, lịch sử, sửa. Cột Ở chỗ đội là số đang cấp cho các đội chưa thu về. Mặt hàng sắp hết được báo ở Tổng quan.',
      side: 'top',
    },
    {
      target: 'parts-tabs',
      title: 'Lịch sử xuất nhập',
      body: 'Dụng cụ, hóa chất cấp theo từng phiếu cho đội mang đi; tab Dụng cụ đang ở đội cho biết ai đang giữ gì. Dụng cụ phải thu hồi đủ, hóa chất không trả coi như đã dùng. Mọi lần nhập, cấp, thu hồi, báo mất đều ghi lại.',
      side: 'bottom',
    },
  ],
};

const intake: TourDef = {
  id: 'intake',
  title: 'Nhận yêu cầu',
  screen: 'Nhận yêu cầu',
  summary: 'Ghi khách, địa chỉ, hạng mục, diện tích, số người cần, mức ưu tiên và giờ khách muốn.',
  routes: ['/jobs/new'],
  perms: ['job.create'],
  steps: [
    {
      target: 'intake-customer',
      route: '/jobs/new',
      title: 'Khách và địa chỉ',
      body: 'Gõ số điện thoại: khách cũ tự hiện tên và địa chỉ. Ghi khu vực và lưu ý ra vào (gửi xe, đăng ký với bảo vệ) để nhân viên biết trước.',
      side: 'bottom',
    },
    {
      target: 'intake-device',
      title: 'Hạng mục',
      body: 'Hạng mục vệ sinh (tổng vệ sinh căn hộ, giặt sofa, lau kính), loại nơi làm, diện tích m², số người cần và loại vệ sinh. Diện tích dùng để báo giá theo m²; số người dùng để báo thiếu nhân sự khi hẹn lịch.',
      side: 'bottom',
    },
    {
      target: 'intake-condition',
      title: 'Yêu cầu đặc biệt',
      body: 'Ghi yêu cầu riêng (có vật nuôi, đồ dễ vỡ, không dùng hóa chất mạnh) và ảnh hiện trạng khách gửi nếu có.',
      side: 'top',
    },
    {
      target: 'intake-promise',
      title: 'Ưu tiên, giờ khách muốn, cọc',
      body: 'Chọn mức ưu tiên (gấp lên đầu danh sách), giờ khách muốn đội đến, chi phí dự kiến và tiền cọc; phần mềm gợi ý số cọc theo % đã cài.',
      side: 'top',
    },
    {
      target: 'intake-save',
      title: 'Lưu phiếu',
      body: 'Bấm "Lưu phiếu". Phiếu mới nằm ở mục Chưa hẹn lịch để điều phối phân nhân viên.',
      side: 'bottom',
    },
  ],
};

const dispatch: TourDef = {
  id: 'dispatch',
  title: 'Lịch điều phối',
  screen: 'Lịch điều phối',
  summary: 'Hẹn lịch cho đội theo ngày, tuần; phần mềm chặn trùng lịch, gợi ý đúng người và báo lượt thiếu người.',
  routes: ['/dispatch'],
  perms: ['job.view'],
  steps: [
    {
      target: 'dispatch-board',
      route: '/dispatch',
      title: 'Lịch theo nhân viên vệ sinh',
      body: 'Mỗi hàng là một nhân viên, mỗi ô màu là một lượt đến nhà khách: xanh dương đã hẹn, vàng đang làm, xanh lá đã xong, viền đỏ là trễ hẹn, nhãn Thiếu người là lượt chưa đủ đội. Đổi Ngày / Tuần ở góc trên. Nhân viên chỉ thấy lịch của mình.',
      side: 'top',
    },
    {
      target: 'dispatch-unscheduled',
      optional: true,
      title: 'Phiếu chưa hẹn lịch',
      body: 'Chọn một phiếu rồi bấm vào chỗ trống trên hàng của nhân viên để hẹn đúng giờ đó, hoặc bấm "Hẹn lịch" để chọn cả đội theo gợi ý. Hai lượt của cùng nhân viên phải cách nhau đủ thời gian di chuyển, trùng thì phần mềm báo lỗi.',
      side: 'right',
    },
  ],
};

const board: TourDef = {
  id: 'board',
  title: 'Bảng việc và xử lý phiếu',
  screen: 'Bảng việc',
  summary: 'Theo dõi phiếu theo từng bước, cấp dụng cụ, check-in, checklist, ảnh trước và sau.',
  routes: ['/board'],
  perms: ['job.view'],
  steps: [
    {
      target: 'board-columns',
      route: '/board',
      title: 'Phiếu theo từng bước',
      body: 'Mỗi cột là một bước: mới nhận, đã hẹn lịch, khảo sát, chờ khách duyệt, chờ vật tư, đang làm, kiểm tra, chờ nghiệm thu. Thẻ đỏ là phiếu trễ hẹn. Bấm một thẻ để mở phiếu.',
      side: 'bottom',
    },
    {
      title: 'Xử lý một phiếu việc',
      body: 'Trong phiếu: cấp dụng cụ, hóa chất cho đội; nhân viên check-in khi tới, khảo sát, báo giá, ghi khách đồng ý, làm theo checklist, chụp ảnh trước và sau, rồi chuyển Chờ nghiệm thu. Check-out khi rời đi để tính giờ công và phụ cấp. Mọi lần đổi trạng thái, đổi lịch đều ghi ai làm, lúc nào, lý do.',
    },
  ],
};

const jobs: TourDef = {
  id: 'jobs',
  title: 'Phiếu việc, nghiệm thu và làm lại',
  screen: 'Phiếu việc',
  summary: 'Tìm phiếu, nghiệm thu thu tiền, làm lại khi khách chưa đạt, khiếu nại.',
  routes: ['/jobs'],
  perms: ['job.view'],
  steps: [
    {
      target: 'jobs-filters',
      route: '/jobs',
      title: 'Lọc phiếu',
      body: 'Đang xử lý, Chưa hẹn lịch, Trễ hẹn, Thiếu người, Chờ nghiệm thu, Chờ khách duyệt, Đã nghiệm thu, Đã hủy; lọc thêm theo khu vực và mức ưu tiên.',
      side: 'bottom',
    },
    {
      target: 'jobs-search',
      title: 'Tìm phiếu',
      body: 'Tìm theo mã phiếu, tên khách, số điện thoại, địa chỉ hoặc hạng mục.',
      side: 'bottom',
    },
    {
      target: 'jobs-list',
      title: 'Nghiệm thu, thu tiền',
      body: 'Mở phiếu Chờ nghiệm thu: khách chưa đạt thì bấm "Khách chưa đạt, làm lại"; đạt thì bấm "Nghiệm thu": ghi người ký, khách chấm sao, thu tiền mặt (nhân viên thu hộ), chuyển khoản VietQR hoặc thẻ, in biên bản. Phải tích xong checklist và thu hồi đủ dụng cụ trước.',
      side: 'top',
    },
    {
      target: 'jobs-warranty',
      title: 'Tra phiếu cũ',
      body: 'Khách báo chưa sạch sau nghiệm thu: gõ số điện thoại hoặc địa chỉ để xem hạng mục còn hạn làm lại miễn phí, rồi mở phiếu làm lại nối với phiếu gốc. Khiếu nại ghi ở chi tiết phiếu và xử lý ở màn Khiếu nại.',
      side: 'bottom',
    },
    {
      target: 'jobs-new',
      optional: true,
      title: 'Nhận yêu cầu',
      body: 'Khách gọi điện hoặc nhắn tin: bấm đây để tạo phiếu mới.',
      side: 'left',
    },
  ],
};

const plans: TourDef = {
  id: 'plans',
  title: 'Vệ sinh định kỳ',
  screen: 'Vệ sinh định kỳ',
  summary: 'Khách quen vệ sinh theo chu kỳ N tuần hoặc N tháng; đến hạn thì tạo phiếu việc.',
  routes: ['/plans'],
  perms: ['plan.manage'],
  steps: [
    {
      target: 'plans-list',
      route: '/plans',
      title: 'Lịch đến hạn',
      body: 'Danh sách khách đến hạn vệ sinh trong 30 ngày. Bấm "Tạo phiếu kỳ này" để lập phiếu việc rồi hẹn lịch cho đội; kỳ sau tự lùi một chu kỳ.',
      side: 'top',
    },
    {
      target: 'plans-new',
      title: 'Lập lịch định kỳ',
      body: 'Lập tay ở đây, hoặc ngay trên phiếu đã nghiệm thu bằng nút "Lập lịch định kỳ" để lấy sẵn khách, địa chỉ, hạng mục, diện tích.',
      side: 'left',
    },
  ],
};

const cod: TourDef = {
  id: 'cod',
  title: 'Tiền nhân viên thu hộ',
  screen: 'Tiền nhân viên thu hộ',
  summary: 'Tiền mặt nhân viên thu tại nhà khách, nộp lại cuối ca.',
  routes: ['/cod'],
  perms: ['cod.remit'],
  steps: [
    {
      target: 'cod-held',
      route: '/cod',
      title: 'Nhân viên đang giữ tiền',
      body: 'Mỗi nhân viên một dòng: số tiền mặt đang giữ, từng khoản theo phiếu. Cuối ca nhân viên nộp đủ, bấm "Nhận tiền nộp"; tiền vào sổ quỹ của ngày nộp.',
      side: 'right',
    },
  ],
};

const cash: TourDef = {
  id: 'cash',
  title: 'Thu chi và kiểm két',
  screen: 'Thu chi',
  summary: 'Sổ quỹ tiền mặt, phiếu thu chi khác, kiểm két cuối ngày.',
  routes: ['/cash'],
  perms: ['cash.manage'],
  steps: [
    {
      target: 'cash-book',
      route: '/cash',
      title: 'Sổ quỹ tiền mặt',
      body: 'Tiền mặt thu cọc và nghiệm thu tự vào sổ quỹ; tiền nhân viên thu hộ vào sổ ngày nhân viên nộp. Tồn đầu, thu, chi và tồn cuối của từng ngày.',
      side: 'right',
    },
    {
      target: 'cash-entry',
      title: 'Phiếu thu, phiếu chi',
      body: 'Ghi các khoản khác: tiền thuê kho, xăng xe, mua hóa chất, bồi thường khách.',
      side: 'bottom',
    },
    {
      target: 'cash-count',
      title: 'Kiểm két',
      body: 'Cuối ngày đếm tiền thật trong két, phần mềm báo thừa hoặc thiếu so với sổ.',
      side: 'bottom',
    },
  ],
};

const reports: TourDef = {
  id: 'reports',
  title: 'Báo cáo',
  screen: 'Báo cáo',
  summary: 'Doanh thu, lãi, năng suất m² mỗi giờ, làm lại, khiếu nại, đánh giá, khách định kỳ, xuất Excel.',
  routes: ['/dashboard'],
  perms: ['report.view'],
  steps: [
    {
      target: 'reports-period',
      route: '/dashboard',
      title: 'Chọn khoảng ngày',
      body: 'Báo cáo nằm ở cuối màn Tổng quan: chọn hôm nay, tuần này, tháng này, tháng trước hoặc khoảng tùy ý.',
      side: 'bottom',
    },
    {
      target: 'reports-stats',
      optional: true,
      title: 'Số liệu tổng',
      body: 'Doanh thu, lãi gộp, số phiếu nghiệm thu, thời gian phản hồi, tỷ lệ đúng hẹn và đạt ngay lần đầu, diện tích đã làm và năng suất, đánh giá, làm lại, khiếu nại, khách định kỳ. Bên dưới là theo nhân viên (giờ công, m²), theo loại vệ sinh, khu vực, lãi từng phiếu.',
      side: 'bottom',
    },
    {
      target: 'reports-export',
      title: 'Xuất Excel',
      body: 'Tải báo cáo về máy để gửi kế toán hoặc lưu trữ.',
      side: 'left',
    },
  ],
};

const payroll: TourDef = {
  id: 'payroll',
  title: 'Tiền công nhân viên vệ sinh',
  screen: 'Tiền công',
  summary: 'Hoa hồng theo phiếu, giờ công, phụ cấp, lương cứng, thưởng, phạt, tạm ứng, chốt kỳ.',
  routes: ['/payroll'],
  steps: [
    {
      target: 'payroll-period',
      route: '/payroll',
      title: 'Chọn kỳ',
      body: 'Chọn tháng hoặc khoảng ngày cần xem tiền công.',
      side: 'bottom',
    },
    {
      target: 'payroll-table',
      optional: true,
      title: 'Tiền công từng người',
      body: 'Còn nhận = hoa hồng + tiền giờ công + phụ cấp + thưởng + lương cứng − phạt − tạm ứng. Giờ công tính từ check-in tới check-out của từng lượt, phụ cấp lượt và ngoài giờ tự cộng lúc check-out. Nhân viên vệ sinh chỉ thấy tiền công của mình.',
      side: 'top',
    },
  ],
};

const appearance: TourDef = {
  id: 'appearance',
  title: 'Giao diện và ngôn ngữ',
  summary: 'Tiếng Việt / English, chế độ tối, màu chủ đạo, menu ngang hoặc dọc.',
  routes: ['/settings'],
  steps: [
    {
      target: 'lang-switch',
      route: '/settings',
      title: 'Ngôn ngữ',
      body: 'Đổi giữa tiếng Việt và English. Lưu riêng trên máy này.',
      side: 'bottom',
    },
    {
      target: 'settings-tabs',
      title: 'Giao diện',
      body: 'Tab "Giao diện & ngôn ngữ": chế độ sáng / tối, màu chủ đạo, màu nền menu, menu ngang hoặc dọc, bật tắt hướng dẫn.',
      side: 'bottom',
    },
    {
      target: 'settings-appearance',
      optional: true,
      title: 'Tùy chỉnh giao diện',
      body: 'Đổi xong áp dụng ngay, lưu riêng trên từng máy.',
      side: 'top',
    },
  ],
};

// Chưa có tour "Có gì mới": 0.1.0 là bản đầu tiên. Bản sau thêm TourDef với whatsNewVersion (xem docs/onboarding.md).
export const TOURS: TourDef[] = [welcome, shop, services, skills, staff, parts, intake, dispatch, board, jobs, plans, cod, cash, reports, payroll, appearance];

/**
 * Hành trình đầy đủ theo đường đi của một phiếu việc: cài đặt cơ sở → bảng giá công → loại vệ sinh, khu vực → nhân viên
 * → kho dụng cụ, hóa chất → nhận yêu cầu → lịch điều phối → bảng việc → phiếu việc (nghiệm thu, làm lại) → vệ sinh định kỳ
 * → tiền nhân viên thu hộ → thu chi → báo cáo → tiền công. Màn không có quyền thì tự bỏ qua
 * (nhân viên vệ sinh: Tổng quan → Lịch của tôi → Bảng việc → Phiếu việc → Tiền công).
 */
export const FULL_JOURNEY: JourneyDef = {
  id: 'journey-full',
  title: 'Hướng dẫn đầy đủ',
  summary: 'Đi lần lượt qua các màn chính, từ cài đặt, bảng giá, nhân viên vệ sinh tới nhận yêu cầu, hẹn lịch, làm tại nhà khách, nghiệm thu và xem báo cáo.',
  tourIds: ['welcome', 'shop', 'services', 'skills', 'staff', 'parts', 'intake', 'dispatch', 'board', 'jobs', 'plans', 'cod', 'cash', 'reports', 'payroll'],
  autoStartRoles: ['owner'],
};
export const JOURNEYS: JourneyDef[] = [FULL_JOURNEY];

/** Checklist người mới (chỉ hiện cho chủ cơ sở, xem CHECKLIST_PERM). */
export const CHECKLIST: ChecklistItemDef[] = [
  { id: 'shop-info', title: 'Điền thông tin cơ sở', tourId: 'shop', fact: 'shopInfo' },
  { id: 'services', title: 'Lập bảng giá công', tourId: 'services', fact: 'hasService' },
  { id: 'first-job', title: 'Nhận yêu cầu đầu tiên', tourId: 'intake', fact: 'hasJob' },
  { id: 'first-visit', title: 'Hẹn lịch cho nhân viên vệ sinh', tourId: 'dispatch', fact: 'hasVisit' },
  { id: 'first-done', title: 'Nghiệm thu, thu tiền lần đầu', tourId: 'jobs', fact: 'hasDone' },
  { id: 'payroll', title: 'Xem tiền công nhân viên vệ sinh', tourId: 'payroll', events: ['visit:/payroll'] },
];

/** Quyền cần có để thấy checklist người mới (chủ cơ sở). */
export const CHECKLIST_PERM = 'settings.manage';
