// SPDX-License-Identifier: GPL-3.0-or-later
// Bản dịch tiếng Anh của module Hướng dẫn. Khóa = câu tiếng Việt gốc (như packages/shared/src/i18n/en).
// Để riêng trong module để chép sang app HOLO khác chỉ cần chép cả thư mục onboarding/
const en: Record<string, string> = {
  // Giao diện chung
  'Hướng dẫn': 'Guide',
  'Hướng dẫn màn này': 'Guide for this screen',
  'Có gì mới': "What's new",
  'Tiếp': 'Next',
  'Trước': 'Back',
  'Xong': 'Done',
  'Đóng': 'Close',
  'Bước {current}/{total}': 'Step {current}/{total}',
  'Xem': 'Start',
  'Xem lại': 'Replay',
  'Đã xem': 'Viewed',
  'Có cập nhật': 'Updated',
  'Mới': 'New',
  'Tất cả hướng dẫn': 'All guides',
  'Hướng dẫn từng bước': 'Step-by-step guides',
  'Bấm "Xem" để được chỉ từng bước ngay trên màn hình. Chỉ liệt kê các màn tài khoản của bạn được dùng.':
    'Click "Start" for an on-screen walkthrough. Only screens your account can use are listed.',
  'Hiện lại hướng dẫn cho người mới': 'Show beginner guides again',
  'Đã bật lại hướng dẫn cho người mới.': 'Beginner guides are back on.',
  'Bật hướng dẫn và mẹo trên màn hình': 'Show on-screen guides and tips',
  'Tắt thì không tự hiện hướng dẫn, ẩn nút ❓ và danh sách việc cần làm. Lưu riêng trên máy này cho tài khoản của bạn.':
    'When off, guides no longer start on their own and the ❓ button and to-do list are hidden. Saved on this device for your account.',
  'Hướng dẫn đang tắt. Bật lại để dùng nút ❓ và danh sách việc cần làm.': 'Guides are turned off. Turn them on to use the ❓ button and the to-do list.',
  'Hướng dẫn đã bị tắt khi đóng gói phần mềm.': 'Guides were disabled when this build was made.',
  'Hướng dẫn nhanh (văn bản)': 'Quick guide (text)',
  'Bản hướng dẫn dạng chữ hiện có bằng tiếng Việt.': 'The text guide is currently available in Vietnamese only.',
  'Không mở được hướng dẫn trên màn này.': 'Could not open the guide on this screen.',
  'Màn này chưa có hướng dẫn từng bước. Xem tất cả hướng dẫn?': 'This screen has no walkthrough yet. See all guides?',
  // Checklist
  'Việc cần làm để bắt đầu': 'Getting started',
  'Bấm một việc để được hướng dẫn từng bước.': 'Click a task for a step-by-step walkthrough.',
  '{done}/{total} việc': '{done}/{total} tasks',
  'Thu gọn': 'Collapse',
  'Mở rộng': 'Expand',
  'Ẩn': 'Hide',
  'Hiện danh sách việc cần làm': 'Show the to-do list',
  'Đã ẩn danh sách việc cần làm. Mở lại ở trang Hướng dẫn.': 'To-do list hidden. Reopen it from the Guide page.',
  'Tuyệt vời! Bạn đã hoàn thành các bước bắt đầu.': 'Great! You have finished getting started.',
  'Điền thông tin cơ sở': 'Fill in business details',
  'Lập bảng giá công': 'Set up labor prices',
  'Nhận yêu cầu đầu tiên': 'Log your first service request',
  'Hẹn lịch cho nhân viên vệ sinh': 'Book a visit for a cleaner',
  'Nghiệm thu, thu tiền lần đầu': 'Complete your first sign-off and payment',
  'Xem tiền công nhân viên vệ sinh': 'View cleaner pay',
  // Tour: Chào mừng
  'Chào mừng đến HOLO Cleaning': 'Welcome to HOLO Cleaning',
  'Làm quen menu, các con số của cơ sở và danh sách việc cần làm.': 'Get to know the menu, your key numbers and the to-do list.',
  'Hướng dẫn đi lần lượt qua các màn chính theo đường đi của một phiếu việc: nhận yêu cầu, hẹn lịch cho nhân viên vệ sinh, làm tại nhà khách, nghiệm thu, thu tiền. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.':
    'The guide follows a work order through the main screens: log the request, book cleaners, clean at the customer\'s place, sign-off, payment. Click "Next" to continue or "Skip" to stop; reopen and continue anytime from the Guide page.',
  'Menu chính': 'Main menu',
  'Phiếu việc, Lịch điều phối, Bảng việc, Vệ sinh định kỳ, Khiếu nại, Kho dụng cụ, hóa chất, Thu chi, Tiền công, Cài đặt. Bạn chỉ thấy các màn mà tài khoản được phép dùng.':
    'Work orders, Dispatch schedule, Board, Recurring cleaning, Complaints, Tools and chemicals, Cash, Pay, Settings. You only see the screens your account may use.',
  'Phiếu theo từng bước': 'Work orders by step',
  'Số phiếu ở từng bước: mới nhận, đã hẹn lịch, đang khảo sát, chờ khách duyệt, chờ vật tư, đang làm, chờ nghiệm thu. Ô vàng là phiếu chưa hẹn lịch hoặc lượt thiếu người, ô đỏ là phiếu trễ hẹn hoặc khiếu nại đang mở. Bấm một ô để xem danh sách.':
    'Work orders at each step: new, scheduled, surveying, awaiting approval, waiting for supplies, in progress, awaiting sign-off. Yellow boxes count orders without a visit or short-staffed visits; red boxes count late visits or open complaints. Click a box to see the list.',
  'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu thật). Bấm một việc để được hướng dẫn từng bước.':
    'Six tasks that tick themselves off as you complete them (based on your real data). Click a task for a step-by-step walkthrough.',
  'Cần trợ giúp?': 'Need help?',
  'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.':
    'The ❓ button in the corner runs the guide from the current screen to the end, or just this screen. The Guide page in the menu replays everything or continues where you stopped.',
  // Tour: Cài đặt cơ sở
  'Cài đặt cơ sở': 'Business settings',
  'Thông tin in trên phiếu, phí khảo sát, hạn làm lại, cọc gợi ý, phụ cấp lượt và ngoài giờ.': 'Details printed on documents, survey fee, redo period, suggested deposit, visit and overtime allowances.',
  'Thông tin cơ sở': 'Business details',
  'Tên, địa chỉ, số điện thoại, tài khoản nhận chuyển khoản. Các thông tin này in trên phiếu việc, báo giá và biên bản nghiệm thu.':
    'Name, address, phone, bank account for transfers. They are printed on work orders, quotes and sign-off reports.',
  'Quy định dịch vụ': 'Service rules',
  'Phí khảo sát (thu khi khách thôi làm), hạn làm lại miễn phí, cọc gợi ý theo % dự kiến, phụ cấp mỗi lượt và ngoài giờ, thời lượng một lượt mặc định và khoảng nghỉ di chuyển giữa hai lượt của cùng nhân viên (dùng để chặn trùng lịch).':
    'Survey fee (charged when the customer cancels), free redo period, suggested deposit as % of the estimate, per-visit and overtime allowances, default visit length and the travel buffer between two visits of the same cleaner (used to block double booking).',
  'Lưu cài đặt': 'Save settings',
  'Bấm "Lưu thay đổi" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.':
    'Click "Save changes" after editing. This to-do item ticks itself off once a phone number or address is set.',
  // Tour: Bảng giá công
  'Bảng giá công': 'Labor price list',
  'Dịch vụ theo giờ, theo m² hoặc trọn gói, số tối thiểu, hoa hồng nhân viên, hạn làm lại.': 'Services priced per hour, per m² or as a package, minimum quantity, staff commission, redo period.',
  'Tab Bảng giá công': 'Labor price list tab',
  'Bấm tab "Bảng giá công" để lập danh sách dịch vụ: tổng vệ sinh căn hộ, dọn nhà theo giờ, vệ sinh sau xây dựng theo m², giặt sofa…':
    'Click the "Labor price list" tab to list your services: apartment deep cleaning, hourly house cleaning, post-construction cleaning per m², sofa washing…',
  'Thêm công việc': 'Add a job',
  'Mỗi dịch vụ có cách tính giá (giờ, m², trọn gói), đơn giá, số tối thiểu, hoa hồng nhân viên (theo % hoặc số tiền) và hạn làm lại. Báo giá theo m² tự lấy diện tích của phiếu.':
    'Each service has a pricing unit (hour, m², package), unit price, minimum, staff commission (percent or fixed) and redo period. Per-m² quotes take the area from the order.',
  // Tour: Loại vệ sinh, khu vực
  'Loại vệ sinh và khu vực': 'Cleaning types and areas',
  'Loại vệ sinh, khu vực': 'Cleaning types, areas',
  'Loại vệ sinh kèm checklist mặc định, khu vực dùng để gợi ý đúng người khi hẹn lịch.': 'Cleaning types with a default checklist, and areas used to suggest the right people when booking.',
  'Tab Loại vệ sinh, khu vực': 'Cleaning types, areas tab',
  'Bấm tab "Loại vệ sinh, khu vực". Loại vệ sinh là nhóm việc (nhà ở, sau xây dựng, văn phòng, giặt sofa) kèm checklist mặc định; khu vực là quận hoặc tuyến nhân viên phụ trách.':
    'Click the "Cleaning types, areas" tab. A cleaning type is a kind of work (homes, post-construction, offices, sofa washing) with a default checklist; an area is a district or route a cleaner covers.',
  'Gắn cho phiếu và cho nhân viên': 'Tag work orders and cleaners',
  'Phiếu ghi loại vệ sinh và khu vực của địa chỉ, checklist của loại được chép vào phiếu; hồ sơ nhân viên ghi loại vệ sinh làm được và khu vực phụ trách. Lúc hẹn lịch phần mềm gợi ý người rảnh, đúng loại, đúng khu vực, ít việc trước.':
    'Orders carry the cleaning type and area, and the type\'s checklist is copied to the order; staff profiles list the types they do and the areas they cover. When booking, free people of the right type and area with fewer visits are suggested first.',
  // Tour: Nhân viên
  'Nhân viên và nhân viên vệ sinh': 'Staff and cleaners',
  'Nhân viên': 'Staff',
  'Thêm nhân viên vệ sinh với loại vệ sinh, khu vực, đơn giá giờ công; tài khoản đăng nhập theo vai trò.': 'Add cleaners with cleaning types, areas and hourly rate; sign-in accounts by role.',
  'Thêm nhân viên': 'Add staff',
  'Thêm nhân viên vệ sinh kèm loại vệ sinh làm được, khu vực phụ trách và đơn giá giờ công (nếu trả theo giờ). Tạo tài khoản khi người đó cần dùng phần mềm: tiếp nhận điều phối, nhân viên vệ sinh, thủ kho dụng cụ, quản lý.':
    'Add cleaners with the cleaning types they do, covered areas and hourly rate (if paid by the hour). Create an account when they need the app: intake and dispatch, cleaner, tool storekeeper, manager.',
  'Danh sách nhân viên': 'Staff list',
  'Người nghỉ việc thì bỏ chọn Đang làm, lịch sử phiếu, lịch hẹn và tiền công vẫn giữ.': 'When someone leaves, untick Active; their work orders, visits and pay history are kept.',
  // Tour: Kho dụng cụ, hóa chất
  'Kho dụng cụ, hóa chất': 'Tools and chemicals',
  'Hóa chất, dụng cụ, vật tư bán; nhập kho, kiểm kê, dụng cụ đang ở đội, lịch sử xuất nhập.': 'Chemicals, tools, sale materials; receive stock, stock counts, tools out with teams, movement history.',
  'Thêm mặt hàng': 'Add item',
  'Chọn loại: hóa chất (nước lau sàn, tẩy dầu mỡ), dụng cụ (máy hút bụi, máy chà sàn, thang) hoặc vật tư bán cho khách. Ghi mã, tên, đơn vị, mức tồn tối thiểu.':
    'Pick a kind: chemical (floor cleaner, degreaser), tool (vacuum, floor scrubber, ladder) or sale material. Enter code, name, unit and minimum stock.',
  'Tồn kho và nhập kho': 'Stock and receiving',
  'Các nút cuối mỗi dòng: nhập kho (ghi giá vốn, nhà cung cấp), kiểm kê, lịch sử, sửa. Cột Ở chỗ đội là số đang cấp cho các đội chưa thu về. Mặt hàng sắp hết được báo ở Tổng quan.':
    'Buttons at the end of each row: receive stock (cost and supplier), stock count, history, edit. The With teams column shows what is issued and not yet recovered. Low stock is flagged on the Dashboard.',
  'Lịch sử xuất nhập': 'Movement history',
  'Dụng cụ, hóa chất cấp theo từng phiếu cho đội mang đi; tab Dụng cụ đang ở đội cho biết ai đang giữ gì. Dụng cụ phải thu hồi đủ, hóa chất không trả coi như đã dùng. Mọi lần nhập, cấp, thu hồi, báo mất đều ghi lại.':
    'Tools and chemicals are issued per order for the team to take; the Tools with teams tab shows who holds what. Tools must be fully recovered, unreturned chemicals count as used. Every receipt, issue, recovery and loss is logged.',
  // Tour: Nhận yêu cầu
  'Nhận yêu cầu': 'New request',
  'Ghi khách, địa chỉ, hạng mục, diện tích, số người cần, mức ưu tiên và giờ khách muốn.': 'Record the customer, address, cleaning item, area, staff needed, priority and preferred time.',
  'Khách và địa chỉ': 'Customer and address',
  'Gõ số điện thoại: khách cũ tự hiện tên và địa chỉ. Ghi khu vực và lưu ý ra vào (gửi xe, đăng ký với bảo vệ) để nhân viên biết trước.':
    'Type the phone number: returning customers show their name and address. Add the area and access notes (parking, building security) so the team knows ahead.',
  'Hạng mục': 'Cleaning item',
  'Hạng mục vệ sinh (tổng vệ sinh căn hộ, giặt sofa, lau kính), loại nơi làm, diện tích m², số người cần và loại vệ sinh. Diện tích dùng để báo giá theo m²; số người dùng để báo thiếu nhân sự khi hẹn lịch.':
    'Cleaning item (apartment deep clean, sofa wash, windows), place type, area in m², staff needed and cleaning type. The area drives per-m² quotes; staff needed flags short-staffed visits.',
  'Yêu cầu đặc biệt': 'Special requests',
  'Ghi yêu cầu riêng (có vật nuôi, đồ dễ vỡ, không dùng hóa chất mạnh) và ảnh hiện trạng khách gửi nếu có.': 'Note special requests (pets, fragile items, no harsh chemicals) and any current-state photos the customer sent.',
  'Ưu tiên, giờ khách muốn, cọc': 'Priority, preferred time, deposit',
  'Chọn mức ưu tiên (gấp lên đầu danh sách), giờ khách muốn đội đến, chi phí dự kiến và tiền cọc; phần mềm gợi ý số cọc theo % đã cài.':
    'Choose the priority (urgent goes to the top), when the customer wants the team, the estimate and the deposit; a deposit is suggested from the configured percentage.',
  'Lưu phiếu': 'Save the work order',
  'Bấm "Lưu phiếu". Phiếu mới nằm ở mục Chưa hẹn lịch để điều phối phân nhân viên.': 'Click "Save". New orders wait under Not scheduled for dispatch to assign a cleaner.',
  // Tour: Lịch điều phối
  'Lịch điều phối': 'Dispatch schedule',
  'Hẹn lịch cho đội theo ngày, tuần; phần mềm chặn trùng lịch, gợi ý đúng người và báo lượt thiếu người.': 'Book teams by day or week; double-booking is blocked, the right people are suggested and short-staffed visits are flagged.',
  'Lịch theo nhân viên vệ sinh': 'Schedule by cleaner',
  'Mỗi hàng là một nhân viên, mỗi ô màu là một lượt đến nhà khách: xanh dương đã hẹn, vàng đang làm, xanh lá đã xong, viền đỏ là trễ hẹn, nhãn Thiếu người là lượt chưa đủ đội. Đổi Ngày / Tuần ở góc trên. Nhân viên chỉ thấy lịch của mình.':
    'Each row is a cleaner and each colored block is a visit: blue booked, yellow in progress, green done, red border late, a Short label means the team is incomplete. Switch Day / Week at the top. Cleaners only see their own schedule.',
  'Phiếu chưa hẹn lịch': 'Unscheduled work orders',
  'Chọn một phiếu rồi bấm vào chỗ trống trên hàng của nhân viên để hẹn đúng giờ đó, hoặc bấm "Hẹn lịch" để chọn cả đội theo gợi ý. Hai lượt của cùng nhân viên phải cách nhau đủ thời gian di chuyển, trùng thì phần mềm báo lỗi.':
    'Pick an order, then click a free spot on a cleaner\'s row to book that time, or click "Book visit" to pick the whole team from suggestions. Two visits of the same cleaner need enough travel time between them; overlaps are rejected.',
  // Tour: Bảng việc
  'Bảng việc và xử lý phiếu': 'Board and handling a work order',
  'Bảng việc': 'Board',
  'Theo dõi phiếu theo từng bước, cấp dụng cụ, check-in, checklist, ảnh trước và sau.': 'Follow orders step by step: issue tools, check in, checklist, before and after photos.',
  'Mỗi cột là một bước: mới nhận, đã hẹn lịch, khảo sát, chờ khách duyệt, chờ vật tư, đang làm, kiểm tra, chờ nghiệm thu. Thẻ đỏ là phiếu trễ hẹn. Bấm một thẻ để mở phiếu.':
    'Each column is a step: new, scheduled, survey, awaiting approval, waiting for materials, in progress, checking, awaiting sign-off. Red cards are late. Click a card to open the order.',
  'Xử lý một phiếu việc': 'Handling a work order',
  'Trong phiếu: cấp dụng cụ, hóa chất cho đội; nhân viên check-in khi tới, khảo sát, báo giá, ghi khách đồng ý, làm theo checklist, chụp ảnh trước và sau, rồi chuyển Chờ nghiệm thu. Check-out khi rời đi để tính giờ công và phụ cấp. Mọi lần đổi trạng thái, đổi lịch đều ghi ai làm, lúc nào, lý do.':
    'In the order: issue tools and chemicals to the team; cleaners check in on arrival, survey, quote, record the customer\'s approval, work through the checklist, take before and after photos, then move it to Awaiting sign-off. Check out when leaving to log labor time and allowances. Every status or schedule change records who, when and why.',
  // Tour: Phiếu việc
  'Phiếu việc, nghiệm thu và làm lại': 'Work orders, sign-off and redo',
  'Phiếu việc': 'Work orders',
  'Tìm phiếu, nghiệm thu thu tiền, làm lại khi khách chưa đạt, khiếu nại.': 'Find orders, sign off and collect payment, redo when the customer is not satisfied, complaints.',
  'Lọc phiếu': 'Filter orders',
  'Đang xử lý, Chưa hẹn lịch, Trễ hẹn, Thiếu người, Chờ nghiệm thu, Chờ khách duyệt, Đã nghiệm thu, Đã hủy; lọc thêm theo khu vực và mức ưu tiên.':
    'In progress, Unscheduled, Late, Short-staffed, Awaiting sign-off, Awaiting approval, Signed off, Cancelled; also filter by area and priority.',
  'Tìm phiếu': 'Search orders',
  'Tìm theo mã phiếu, tên khách, số điện thoại, địa chỉ hoặc hạng mục.': 'Search by order code, customer name, phone, address or cleaning item.',
  'Nghiệm thu, thu tiền': 'Sign-off and payment',
  'Mở phiếu Chờ nghiệm thu: khách chưa đạt thì bấm "Khách chưa đạt, làm lại"; đạt thì bấm "Nghiệm thu": ghi người ký, khách chấm sao, thu tiền mặt (nhân viên thu hộ), chuyển khoản VietQR hoặc thẻ, in biên bản. Phải tích xong checklist và thu hồi đủ dụng cụ trước.':
    'Open an order Awaiting sign-off: if the customer is not satisfied click "Not satisfied, redo"; otherwise click "Sign off": record who signed and the star rating, take cash (collected by the cleaner), VietQR transfer or card, print the report. The checklist must be complete and all tools recovered first.',
  'Tra phiếu cũ': 'Find past order',
  'Khách báo chưa sạch sau nghiệm thu: gõ số điện thoại hoặc địa chỉ để xem hạng mục còn hạn làm lại miễn phí, rồi mở phiếu làm lại nối với phiếu gốc. Khiếu nại ghi ở chi tiết phiếu và xử lý ở màn Khiếu nại.':
    'Customer reports an issue after sign-off: type the phone or address to see items still within the free redo period, then open a redo order linked to the original. Log complaints on the order and handle them on the Complaints screen.',
  'Khách gọi điện hoặc nhắn tin: bấm đây để tạo phiếu mới.': 'Customer calls or messages: click here to create a new order.',
  // Tour: Vệ sinh định kỳ
  'Vệ sinh định kỳ': 'Recurring cleaning',
  'Khách quen vệ sinh theo chu kỳ N tuần hoặc N tháng; đến hạn thì tạo phiếu việc.': 'Regular customers cleaned every N weeks or months; when due, create a work order.',
  'Lịch đến hạn': 'Due plans',
  'Danh sách khách đến hạn vệ sinh trong 30 ngày. Bấm "Tạo phiếu kỳ này" để lập phiếu việc rồi hẹn lịch cho đội; kỳ sau tự lùi một chu kỳ.':
    'Customers due for cleaning within 30 days. Click "Create order for this round" to make a work order and book a team; the next due date moves forward one cycle.',
  'Lập lịch định kỳ': 'New recurring plan',
  'Lập tay ở đây, hoặc ngay trên phiếu đã nghiệm thu bằng nút "Lập lịch định kỳ" để lấy sẵn khách, địa chỉ, hạng mục, diện tích.':
    'Create one here, or from a signed-off order with the "New recurring plan" button to copy the customer, address, item and area.',
  // Tour: Tiền nhân viên thu hộ
  'Tiền nhân viên thu hộ': 'Cleaner cash',
  'Tiền mặt nhân viên thu tại nhà khách, nộp lại cuối ca.': 'Cash cleaners collect on site and hand in at end of shift.',
  'Nhân viên đang giữ tiền': 'Cash held by cleaners',
  'Mỗi nhân viên một dòng: số tiền mặt đang giữ, từng khoản theo phiếu. Cuối ca nhân viên nộp đủ, bấm "Nhận tiền nộp"; tiền vào sổ quỹ của ngày nộp.':
    'One row per cleaner: cash held and each payment by order. At the end of the shift the cleaner hands in the full amount; click "Receive cash" and it enters the cash book on that day.',
  // Tour: Thu chi
  'Thu chi và kiểm két': 'Cash book and till count',
  'Thu chi': 'Cash',
  'Sổ quỹ tiền mặt, phiếu thu chi khác, kiểm két cuối ngày.': 'Cash book, other receipts and expenses, end-of-day till count.',
  'Sổ quỹ tiền mặt': 'Cash book',
  'Tiền mặt thu cọc và nghiệm thu tự vào sổ quỹ; tiền nhân viên thu hộ vào sổ ngày nhân viên nộp. Tồn đầu, thu, chi và tồn cuối của từng ngày.':
    'Cash deposits and sign-off payments go into the cash book automatically; cleaner-collected cash enters on the day it is handed in. Opening, in, out and closing balance per day.',
  'Phiếu thu, phiếu chi': 'Receipts and expenses',
  'Ghi các khoản khác: tiền thuê kho, xăng xe, mua hóa chất, bồi thường khách.': 'Record other items: storage rent, fuel, chemical purchases, customer compensation.',
  'Kiểm két': 'Till count',
  'Cuối ngày đếm tiền thật trong két, phần mềm báo thừa hoặc thiếu so với sổ.': 'At the end of the day count the real cash; the app shows any surplus or shortfall against the book.',
  // Tour: Báo cáo
  'Báo cáo': 'Reports',
  'Doanh thu, lãi, năng suất m² mỗi giờ, làm lại, khiếu nại, đánh giá, khách định kỳ, xuất Excel.': 'Revenue, profit, m² per labor hour, redo, complaints, ratings, recurring customers, Excel export.',
  'Chọn khoảng ngày': 'Choose a date range',
  'Báo cáo nằm ở cuối màn Tổng quan: chọn hôm nay, tuần này, tháng này, tháng trước hoặc khoảng tùy ý.': 'Reports are at the bottom of the Overview: choose today, this week, this month, last month or a custom range.',
  'Số liệu tổng': 'Key figures',
  'Doanh thu, lãi gộp, số phiếu nghiệm thu, thời gian phản hồi, tỷ lệ đúng hẹn và đạt ngay lần đầu, diện tích đã làm và năng suất, đánh giá, làm lại, khiếu nại, khách định kỳ. Bên dưới là theo nhân viên (giờ công, m²), theo loại vệ sinh, khu vực, lãi từng phiếu.':
    'Revenue, gross profit, orders signed off, response time, on-time and first-time-pass rates, area cleaned and productivity, ratings, redo, complaints, recurring customers. Below: by cleaner (hours, m²), by cleaning type, by area, profit per order.',
  'Xuất Excel': 'Export to Excel',
  'Tải báo cáo về máy để gửi kế toán hoặc lưu trữ.': 'Download the report for your accountant or records.',
  // Tour: Tiền công
  'Tiền công nhân viên vệ sinh': 'Cleaner pay',
  'Tiền công': 'Pay',
  'Hoa hồng theo phiếu, giờ công, phụ cấp, lương cứng, thưởng, phạt, tạm ứng, chốt kỳ.': 'Commission per order, labor hours, allowances, base salary, bonuses, penalties, advances, period close.',
  'Chọn kỳ': 'Choose a period',
  'Chọn tháng hoặc khoảng ngày cần xem tiền công.': 'Choose the month or date range to view pay.',
  'Tiền công từng người': 'Pay per person',
  'Còn nhận = hoa hồng + tiền giờ công + phụ cấp + thưởng + lương cứng − phạt − tạm ứng. Giờ công tính từ check-in tới check-out của từng lượt, phụ cấp lượt và ngoài giờ tự cộng lúc check-out. Nhân viên vệ sinh chỉ thấy tiền công của mình.':
    'Net pay = commission + hourly pay + allowances + bonus + base salary − penalties − advances. Labor time runs from check-in to check-out of each visit; visit and overtime allowances are added at check-out. Cleaners only see their own pay.',
  // Tour: Giao diện
  'Giao diện và ngôn ngữ': 'Appearance and language',
  'Tiếng Việt / English, chế độ tối, màu chủ đạo, menu ngang hoặc dọc.': 'Vietnamese / English, dark mode, accent color, top or side menu.',
  'Ngôn ngữ': 'Language',
  'Đổi giữa tiếng Việt và English. Lưu riêng trên máy này.': 'Switch between Vietnamese and English. Saved on this device.',
  'Giao diện': 'Appearance',
  'Tab "Giao diện & ngôn ngữ": chế độ sáng / tối, màu chủ đạo, màu nền menu, menu ngang hoặc dọc, bật tắt hướng dẫn.':
    'The "Appearance & language" tab: light / dark mode, accent color, menu background, top or side menu, guides on or off.',
  'Tùy chỉnh giao diện': 'Customize the look',
  'Đổi xong áp dụng ngay, lưu riêng trên từng máy.': 'Changes apply at once and are saved per device.',
  // Hành trình
  'Hướng dẫn đầy đủ': 'Complete walkthrough',
  'Đi lần lượt qua các màn chính, từ cài đặt, bảng giá, nhân viên vệ sinh tới nhận yêu cầu, hẹn lịch, làm tại nhà khách, nghiệm thu và xem báo cáo.':
    'Goes through the main screens in order, from settings, prices and cleaners to logging requests, booking visits, on-site cleaning, sign-off and reports.',
  'Tổng quan': 'Overview',
  'Tiếp: {screen} →': 'Next: {screen} →',
  'Màn {screen}/{screens} · Bước {current}/{total}': 'Screen {screen}/{screens} · Step {current}/{total}',
  'Bỏ qua': 'Skip',
  'Dừng hướng dẫn': 'Stop the guide',
  'Xem toàn bộ từ đầu': 'Start from the beginning',
  'Tiếp tục từ chỗ dừng': 'Continue where you left off',
  'Đang dừng ở: {screen}': 'Stopped at: {screen}',
  'Từ màn này đến hết': 'From this screen to the end',
  'Chỉ màn này': 'This screen only',
  'Hướng dẫn theo từng màn': 'Guides by screen',
  'Xem lại một màn riêng lẻ.': 'Replay a single screen.',
  'Chạy liền mạch qua {n} màn; màn tài khoản của bạn không dùng sẽ tự bỏ qua.': 'Runs through {n} screens in one go; screens your account cannot use are skipped.',
};

export default en;
