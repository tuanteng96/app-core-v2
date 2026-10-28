# Prompt xây dựng lại app bằng React Native JavaScript

Prompt được viết từ code trong `app-core-v2`. Phạm vi: chỉ chuyển các màn có nội dung và luồng nghiệp vụ thực tế; bỏ màn khung, route không có implementation và file thử nghiệm/bản sao không sử dụng. Đây là đặc tả xây dựng app mới, không phải xác nhận backend hiện tại đã được kiểm thử.

Sao chép toàn bộ nội dung từ “Bắt đầu prompt” đến “Kết thúc prompt” vào công cụ AI lập trình. Nếu công cụ có quyền đọc repository gốc, yêu cầu đối chiếu trực tiếp các file được dẫn bên dưới.

---

## Bắt đầu prompt

Bạn là kỹ sư React Native có kinh nghiệm xây dựng ứng dụng spa, làm đẹp và chăm sóc khách hàng. Hãy xây dựng ứng dụng Android/iOS bằng **React Native + JavaScript**, dựa trên ứng dụng React + Framework7 trong repository `app-core-v2`.

Mục tiêu là tái hiện các chức năng đang có nội dung thực tế, cách tổ chức thông tin và nghiệp vụ của app gốc bằng giao diện native. Hãy thực hiện code chạy được, không chỉ đưa kế hoạch hoặc tạo các màn minh họa tĩnh.

### 1. Quy tắc phạm vi bắt buộc

- Chỉ làm màn có nội dung và chức năng thực tế trong code gốc. Một màn hiển thị dữ liệu chỉ đọc, chính sách, biểu đồ hoặc nhúng nội dung web vẫn được tính là có nội dung.
- **Bỏ POS** trong `src/pages/pos/Pos.jsx`: hiện chỉ hiển thị tiêu đề và chữ “Bán hàng”. Không xây POS mới, không tạo tab POS.
- **Bỏ màn đặt lịch mới** trong `src/pages/bookings/index.jsx`: hàm submit chỉ `console.log`, nút đặt lịch chưa nối thao tác gửi. Không hoàn thiện màn này trong phạm vi dự án.
- Dùng **luồng đặt lịch đang hoạt động** trong `src/pages/user/schedule.jsx` và `src/components/schedule/` làm nguồn chính.
- Không tạo các màn báo cáo chỉ được nhắc trong route nhưng không có component được định nghĩa/import, ví dụ nhóm `/report/date/`, `/report/customer/`, `/report/sell/`, `/report/services/`, `/report/cash-book/`, `/report/monthly/` trong bản code được cung cấp.
- Không lấy `dynamic-route.jsx`, file `copy`, file thử nghiệm, import/comment cũ hoặc file không được gọi làm yêu cầu chức năng.
- Màn báo cáo tổng quan/chi tiết có nội dung thông qua iframe: chuyển lớp nhúng sang WebView, không tự phát minh dashboard native hoặc chỉ số ngoài code.
- Một màn có giao diện và dữ liệu thực tế nhưng có lỗi cũ vẫn thuộc phạm vi; sửa lỗi cần thiết để luồng tương đương chạy được. Phân biệt rõ trường hợp này với màn chỉ có khung.
- Không tự thêm chat, AI tư vấn, mạng xã hội, quản lý kho, cổng thanh toán, tài khoản bác sĩ hay chức năng khác không có trong nguồn.
- Khi có repository gốc, lập bảng kiểm ngắn `màn nguồn → màn native → chức năng → API → giữ/bỏ và lý do` trước khi triển khai. Không suy ra chức năng chỉ từ tên file hoặc tên route.

### 2. Công nghệ và tổ chức code

- Toàn bộ code ứng dụng dùng `.js` và `.jsx`, không TypeScript.
- Dùng React Native với Expo development build làm mặc định. Kiểm tra phiên bản và tính tương thích từ tài liệu chính thức tại thời điểm triển khai; không sao chép phiên bản React 16/Framework7 của app cũ.
- Dùng React Navigation cho native stack và bottom tabs. Navigation phụ thuộc trạng thái đăng nhập, loại tài khoản và quyền.
- Dùng **TanStack Query (React Query), package `@tanstack/react-query`**, quản lý dữ liệu server, cache, phân trang, refetch và mutation. Không dùng package `react-query` v3 của app cũ cho app mới. Dùng Context + hooks cho session, thương hiệu/cơ sở và state dùng chung nhỏ; tránh thêm state library nếu không cần.
- Dùng **NativeWind + Tailwind CSS** làm cách viết style chính qua `className` trên component React Native. Chọn phiên bản ổn định tương thích với Expo/React Native và cài peer dependencies đúng hướng dẫn của phiên bản đó. Cấu hình Metro/Babel và file CSS đầu vào theo tài liệu tương ứng; không trộn hướng dẫn giữa các major version.
- Một HTTP client dùng chung. Có thể dùng Axios hoặc fetch, nhưng phải hỗ trợ đúng từng kiểu body của backend cũ: JSON, form-urlencoded, multipart.
- Token lưu trong secure storage; cấu hình cơ sở, thương hiệu và dữ liệu demo không nhạy cảm có thể lưu AsyncStorage. Không lưu mật khẩu.
- Form có validation. Tái sử dụng Formik/Yup nếu phù hợp, không cài nhiều bộ form cùng lúc.
- Dùng native components: View, Text, Pressable, TextInput, Image, FlatList, SectionList, Modal, ActivityIndicator… NativeWind xử lý style thông thường; chỉ dùng `style`/StyleSheet cho giá trị động, animation hoặc trường hợp thư viện cần. Không dùng DOM, SCSS, Framework7, Material UI web hoặc react-dom; CSS đầu vào của NativeWind chỉ phục vụ quá trình biên dịch style native.
- Chỉ dùng WebView cho các nội dung vốn phụ thuộc ứng dụng web bên ngoài. Bài viết HTML có thể dùng trình render HTML phù hợp React Native.
- Thư viện camera, ảnh, thông báo, ngày giờ, QR/barcode và biểu đồ phải tương thích với phiên bản React Native/Expo được chọn; chỉ cài khi tính năng sử dụng.

Cấu trúc gợi ý, có thể gộp file khi đơn giản hơn:

```text
App.js
src/
  navigation/
  screens/{auth,home,shop,booking,account,staff,reports,brands}/
  components/
  services/
  contexts/
  hooks/
  theme/
  utils/
  config/
  mocks/
assets/
```

Không xây monorepo, backend mới hay hệ thống plugin tổng quát cho việc chuyển đổi này.

### 2.1. Code đơn giản và dễ hiểu — yêu cầu bắt buộc

- Ưu tiên cách viết trực tiếp, quen thuộc để lập trình viên React Native có thể đọc và sửa nhanh. Đơn giản về cấu trúc nhưng vẫn đầy đủ nghiệp vụ, validation, phân quyền và xử lý lỗi.
- Dùng functional components và hooks. Tên component PascalCase; biến/hàm camelCase, thể hiện rõ ý nghĩa như `selectedStockId`, `isSubmitting`, `handleCancelBooking`; tránh tên viết tắt khó hiểu.
- Không nén nhiều thao tác vào một dòng, không dùng ternary lồng nhau. Dùng guard clause, biến trung gian và `if` rõ ràng cho điều kiện nghiệp vụ phức tạp.
- Giữ state ở nơi gần nhất sử dụng. Không đưa mọi state vào Context, không lưu bản sao dữ liệu query trong state nếu không có nhu cầu chỉnh sửa độc lập; tính giá trị suy ra trực tiếp khi đơn giản.
- Screen phụ trách bố cục và tương tác; service phụ trách request/response; hook dùng khi thực sự giúp tái sử dụng hoặc làm luồng dễ đọc. Không ép mỗi hàm thành một file hoặc mỗi query thành một hook riêng.
- Chỉ tách component/helper khi được dùng lại hoặc một khối đã đủ lớn, có trách nhiệm rõ ràng. Không tạo generic repository, base service, factory, wrapper cho mọi thư viện hoặc abstraction chỉ có một implementation.
- Không thêm `useMemo`, `useCallback`, `React.memo` cho mọi chỗ; chỉ dùng khi có lý do hiệu năng hoặc yêu cầu ổn định tham chiếu cụ thể.
- Dùng thư viện để giải quyết phần việc phổ biến khi nó giúp giảm code và tăng độ tin cậy. Không tự viết query cache, router, secure storage hoặc form engine. Không cài dependency chỉ cho một phép xử lý đơn giản đã có trong JavaScript.
- Mỗi nhu cầu chỉ chọn một giải pháp chính: một HTTP client, một bộ form/validation, một hệ thống icon và NativeWind cho style. Không cài nhiều thư viện trùng chức năng.
- Với TanStack Query: dùng query cho đọc dữ liệu, mutation cho ghi; query key thể hiện đúng phạm vi dữ liệu, invalidate/refetch sau mutation. Không tự fetch trong `useEffect` khi query đã quản lý cùng dữ liệu. Tích hợp trạng thái focus/kết nối theo lifecycle React Native nếu cần, không dùng event trình duyệt.
- Với NativeWind: tái sử dụng token màu/spacing trong theme; tên class đầy đủ để compiler nhận diện. Giá trị màu từ cấu hình thương hiệu hoặc kích thước động dùng cơ chế runtime được phiên bản chọn hỗ trợ hoặc `style`; không ghép chuỗi kiểu `bg-${color}-500`.
- Comment ngắn giải thích lý do hoặc quy tắc nghiệp vụ khó thấy; không comment lại điều hiển nhiên và không để code cũ bị comment trong sản phẩm bàn giao.

### 2.2. Format và thư viện hỗ trợ

- Cấu hình **Prettier + ESLint** tương thích với Expo/React Native; thống nhất toàn dự án: indent 2 spaces, single quotes, semicolons, trailing commas và độ dài dòng khoảng 100 ký tự. Không minify code nguồn.
- JSX nhiều props viết xuống dòng theo formatter; nhóm import rõ ràng: thư viện, module nội bộ, assets. Dùng plugin sắp xếp class Tailwind nếu tương thích với NativeWind được chọn.
- Có scripts `lint`, `format`, `format:check` và lệnh test phù hợp; trước bàn giao chạy lint và format check, sửa lỗi thay vì tắt rule toàn cục để vượt kiểm tra.
- Bộ thư viện nền tảng: React Navigation, `@tanstack/react-query`, NativeWind/Tailwind, một HTTP client, secure storage, AsyncStorage và một bộ form/validation khi cần. Ưu tiên Formik + Yup nếu việc tái sử dụng nghiệp vụ nguồn giúp code ngắn hơn.
- Bổ sung thư viện native cho safe area, gesture/animation theo peer dependencies của stack; camera/image picker, thông báo, WebView, HTML, ngày giờ, QR/barcode và biểu đồ chỉ khi module có nội dung thực tế cần dùng.
- Không cài toàn bộ dependency của app web cũ. Ghi ngắn gọn trong README mỗi thư viện chính dùng để giải quyết nhu cầu nào; lockfile phải được bàn giao.

### 3. Người dùng và phân quyền

Nguồn đối chiếu: `src/js/routes.js`, `src/constants/checkRole.js`, `src/auth/`, `src/components/ToolBarBottom.jsx` và dữ liệu quyền trong user.

- Khách chưa đăng nhập: xem các nội dung công khai mà app gốc cho phép, như trang chủ, danh mục, chi tiết, tin tức và cơ sở. Hành động yêu cầu tài khoản sẽ dẫn tới đăng nhập.
- Khách hàng: `acc_type = "M"`; truy cập hồ sơ, đặt lịch, thẻ dịch vụ, ví, voucher, điểm, đơn hàng và nội dung dành cho khách.
- Tài khoản nội bộ: `acc_type = "U"`; xác định nhân viên/quản lý theo `GroupTitles`, `acc_group`, `rightTree`, quyền cơ sở và các trường backend trả về.
- Code gốc có trường hợp `ID === 1` dùng cho quản trị. Chỉ giữ cách ánh xạ này trong adapter tương thích nếu backend yêu cầu; không coi ID đó là cơ chế bảo mật độc lập.
- Nhóm `service` vào luồng thực hiện dịch vụ; nhóm `director` và tài khoản nội bộ phù hợp vào thống kê; quản trị vào báo cáo theo cấu hình.
- Guard ở cấp navigator và thao tác. Backend vẫn phải kiểm tra quyền; ẩn nút không thay thế phân quyền server.
- Chỉ hiển thị tab/menu có màn thật, người dùng có quyền và cấu hình cho phép. Không để menu dẫn vào màn khung đã loại bỏ.

### 4. Cấu hình thương hiệu và cơ sở

Nguồn: `src/pages/brands/`, `src/constants/config.js`, `src/components/SelectStock.jsx`, nhóm `stocks/`, `maps/` và các chỗ đọc `window.GlobalConfig`.

- Hỗ trợ chế độ một thương hiệu hoặc nhiều thương hiệu như app gốc.
- Ở chế độ nhiều thương hiệu, có màn nhập tên miền hoặc quét QR để chọn thương hiệu, kiểm tra thông tin rồi tải cấu hình.
- Tên app, logo, màu chủ đạo, banner, API base URL và tính năng hiển thị đến từ cấu hình.
- Chọn cơ sở, lưu lựa chọn, hiển thị tên cơ sở ở header; lọc tỉnh/quận khi cấu hình gốc cho phép.
- Đổi cơ sở phải cập nhật dữ liệu liên quan: danh mục, dịch vụ, giá, lịch, nhân viên và báo cáo. Không trộn dữ liệu giữa các cơ sở.
- Query key có định danh thương hiệu, cơ sở và tài khoản khi liên quan; hủy request/callback cũ trước khi đổi thương hiệu hoặc session.
- Chuyển `window.GlobalConfig`, `window.SERVER`, localStorage và biến global thành config/state rõ ràng.
- Giữ ý nghĩa các cấu hình hiện hữu như `OnlyStaff`, `ByProvince`, `DeviceCheck`, `StocksNotBook`, giờ đặt lịch, chọn nhân viên, nhiều khách, ẩn đơn hàng và các module chuyên biệt. Không bật tất cả tính năng cho mọi thương hiệu.
- Kiểm tra tên miền/URL; không gửi token của thương hiệu A sang tên miền của thương hiệu B hoặc QR chưa được xác thực.

### 5. Xác thực và hồ sơ

Nguồn: các màn `login`, `loginV2`, `loginOTP`, `registration`, `forgot*`, `DetailProfile`, `editEmail`, `editPassword`, `profile` và `src/pages/user/components/`.

- Đăng nhập bằng tài khoản/số điện thoại và mật khẩu theo backend gốc; hiển thị lỗi cụ thể.
- Đăng nhập OTP, gửi mã, xác minh, trạng thái gửi lại và lỗi theo provider/cấu hình thực tế. Không tự đặt số chữ số hoặc thời hạn OTP nếu hợp đồng API chưa xác định.
- Đăng ký với họ tên, điện thoại, mật khẩu, cơ sở và trường giới tính khi luồng gốc dùng; xác nhận điều khoản theo nội dung có sẵn.
- Quên mật khẩu qua điện thoại/email, xác minh và đặt mật khẩu mới. Nếu thương hiệu ẩn OTP và yêu cầu liên hệ hỗ trợ, giữ đúng nhánh đó.
- QR đăng nhập nếu code/cấu hình đang sử dụng; tách QR chọn thương hiệu với QR đăng nhập.
- Khôi phục session lúc khởi động, gọi API xác minh tài khoản, nhận token mới nếu backend trả `token_renew`.
- Xử lý token hết hạn, tài khoản bị khóa/xóa và kiểm tra thiết bị khi bật `DeviceCheck`.
- Với session hết hạn: xóa dữ liệu riêng của user, reset navigation và giỏ hàng, unsubscribe realtime và push registration phù hợp; không để user sau thấy cache của user trước.
- Hồ sơ: thông tin thành viên, sửa các trường được backend hỗ trợ, email, ngày sinh, đổi mật khẩu, đăng xuất, xóa tài khoản theo chức năng gốc.
- Nếu `RequirePwd` được bật, yêu cầu đặt lại mật khẩu theo luồng đang có; không lưu mật khẩu mới ở máy.
- Giữ trang điều khoản/chính sách/nội quy có nội dung trong nguồn.

### 6. Trang chủ, nội dung và tìm kiếm

Nguồn: `src/pages/home/`, `src/pages/news/`, `src/pages/search/`, `src/components/quickAction/`.

- Header có thương hiệu/cơ sở, tìm kiếm, thông báo, tài khoản và giỏ hàng khi phù hợp.
- Banner/slide, chi tiết banner và form liên hệ/đăng ký gắn banner nếu thành phần gốc có xử lý thực tế.
- Lối tắt các chức năng có nội dung: đặt lịch, thẻ, ưu đãi, ví… dựa trên cấu hình.
- Danh mục/dịch vụ nổi bật, sản phẩm, tin tức, đánh giá và bộ sưu tập ảnh theo những section đang được sử dụng trong cấu hình nguồn.
- Bản trang chủ Go Beauty là biến thể từ cùng cấu hình; tái sử dụng component, không tạo nhiều bản home trùng logic.
- Tin tức: danh sách, nhóm bài, phân trang, chi tiết gồm ảnh và nội dung HTML.
- Album: mở ảnh, xem ảnh lớn và chuyển ảnh bằng native gallery khi cần.
- Tìm kiếm theo hành vi gốc; có debounce khi thích hợp, xóa từ khóa, trạng thái không tìm thấy và phân trang.

### 7. Cửa hàng, giỏ hàng và đơn hàng

Nguồn: `src/pages/shop/`, `src/service/shop.service.js`, `src/contexts/CartContext.jsx`, `src/pages/user/userOrder.jsx`.

- Danh mục sản phẩm và dịch vụ riêng, có danh mục con, tìm kiếm, lọc/tag theo dữ liệu nguồn.
- Chi tiết sản phẩm/dịch vụ: ảnh, tên, mô tả, giá và các lựa chọn/combo nếu API và UI gốc có.
- Thêm vào giỏ, sửa số lượng, xóa dòng; số lượng phải hợp lệ và theo giới hạn backend.
- Giỏ hàng lấy từ đơn nháp backend. Badge giỏ hiện tại đếm **số dòng hàng**, không phải tổng số lượng; giữ quy ước này trừ khi nguồn thực tế quy định khác.
- Voucher: danh sách mã, nhập mã, precheck, áp dụng/gỡ, hiển thị điều kiện và lỗi.
- Ví: nhập số tiền muốn dùng, kiểm tra không âm, không vượt số dư và khoản phải trả; server quyết định số tiền thực tế.
- Thể hiện tạm tính, giảm giá, số tiền đã dùng từ ví và còn phải trả theo dữ liệu backend, tránh tự đoán công thức nghiệp vụ.
- Giữ hai bước checkout gốc: `THANH_TOAN` rồi xác nhận thông tin giao hàng/ghi chú và `GUI_DON_HANG` với trạng thái `user_sent`.
- Chỉ chuyển thành công khi server xác nhận. Đặt hàng thành công không đồng nghĩa đã thu đủ tiền.
- Màn kết quả hiển thị mã đơn và thông tin thanh toán sẵn có; lịch sử đơn hiển thị dữ liệu/trạng thái thực tế.
- Không tự thêm Stripe, VNPay, MoMo hoặc chứng nhận thanh toán thành công nếu nguồn không có tích hợp tương ứng.
- Chặn gửi lặp, xử lý trường hợp request timeout mà server có thể đã xử lý; không tự retry thao tác tài chính.

### 8. Đặt lịch dịch vụ — sử dụng luồng đang hoạt động

Nguồn chính: `src/pages/user/schedule.jsx`, `src/components/schedule/`, `src/pages/user/SchedulesManage.jsx` và `src/service/book.service.js`.

- Chọn cơ sở hợp lệ; loại các cơ sở trong `StocksNotBook` bằng so sánh ID chính xác, tránh so chuỗi con.
- Chọn Hôm nay, Ngày mai hoặc Ngày khác; hiển thị ngày và các khung giờ.
- Tạo khung giờ theo `Booking.TimeOpen`, `Booking.TimeClose`, `Booking.TimeNext`, thời gian cần đặt trước `ScheduledMinutes` và cấu hình nghiệp vụ liên quan.
- Không cho chọn giờ quá khứ, giờ cấm theo cơ sở/ngày và giờ hết khả năng tiếp nhận theo cách kiểm tra hiện hữu.
- Nếu chưa tải được cấu hình ảnh hưởng tính hợp lệ, hiển thị lỗi/thử lại và không cho xác nhận như thể tất cả giờ đều trống.
- Chọn một/nhiều dịch vụ, sử dụng thông tin thẻ liệu trình nếu có, phân biệt dịch vụ có thẻ và không thẻ theo dữ liệu nguồn.
- Chọn nhân viên, số người, thông tin từng người, ghi chú và tại nhà `AtHome` chỉ khi cấu hình gốc bật và có thành phần xử lý thực tế.
- Đổi cơ sở/ngày/dịch vụ phải kiểm tra lại các lựa chọn phụ thuộc; xóa khung giờ hoặc nhân viên không còn hợp lệ.
- Payload tương thích gồm `booking`, `MemberID`, `RootIdS`, `BookDate`, `Desc`, `StockID`, `AtHome`, `UserServiceIDs`, `InfoMore.Member`, `InfoMore.Roots`; `InfoMore.Clients` khi bật đặt nhiều người.
- Khi đổi lịch, đối chiếu chính xác cách nguồn gửi `deletes` và `prevDeletes`; không xóa lịch cũ trước bằng request riêng rồi mới tạo lịch mới.
- Thành công: màn xác nhận với cơ sở, ngày giờ, dịch vụ và nhân viên khi có.
- Quản lý lịch: danh sách sắp tới/lịch sử theo dữ liệu gốc, xem thông tin, đổi/hủy khi trạng thái và quyền cho phép.
- Ánh xạ trạng thái theo dữ liệu: `CHUA_XAC_NHAN`, `XAC_NHAN`, `KHACH_DEN`, `KHACH_KHONG_DEN`, `TU_CHOI`, và trạng thái thực hiện dịch vụ. Không gộp tất cả thành “đã đặt”.
- Có helper `src/pages/bookings/components/validateBooking.js` trong nhóm màn mới. Chỉ tham khảo khi luồng hoạt động thực sự gọi nó hoặc cần hiểu dữ liệu; không lấy helper này làm lý do đưa màn mới vào phạm vi.
- Không tuyên bố kiểm tra còn giường tại một thời điểm là đã đảm bảo không trùng trên toàn bộ thời lượng. Giữ kiểm tra server nếu có; ghi rõ giới hạn khi backend chưa cung cấp xác nhận năng lực/đặt chỗ nguyên tử.

### 9. Thẻ dịch vụ và quyền lợi thành viên

Nguồn: `cardService`, `HistoryService`, `Wallet`, `Voucher`, `VoucherChangeCode`, `Point`, `PointChange`, `MemberGroups`, `Aff`, `MemberAffiliate`, `Diary`, `RatingList`, `userBarcode`.

- Thẻ dịch vụ/liệu trình: thông tin gói, tổng/đã dùng/còn lại, hạn và trạng thái theo dữ liệu nguồn; từ thẻ mở đặt lịch khi được hỗ trợ.
- Lịch sử dịch vụ và nhật ký: các lần thực hiện, thông tin ghi chú/ảnh mà user có quyền xem.
- Ví gồm số dư/lịch sử và thẻ tiền với chi tiết tương ứng. Không tự thêm nạp/rút/chuyển tiền nếu không có luồng nguồn.
- Voucher: thông tin mã, hạn, điều kiện, trạng thái sử dụng và thao tác đổi/chia sẻ/mã hóa mã đúng những gì implementation gốc hỗ trợ.
- Điểm: tổng điểm, lịch sử, danh sách quà/voucher đổi điểm, xác nhận đổi, kiểm tra đủ điểm và cập nhật dữ liệu sau thành công.
- Hạng/nhóm thành viên: quyền lợi, nhóm hiện tại, tiến độ lên hạng nếu nguồn và cấu hình cung cấp.
- Affiliate/giới thiệu: các danh sách, mã giới thiệu, điều kiện, số liệu và thao tác có implementation trong `Aff.jsx`/`MemberAffiliate.jsx`. Không tự xây hệ thống hoa hồng mới.
- Barcode/QR thành viên: hiển thị giá trị API để dùng tại cơ sở; không suy ra thuật toán check-in mới.
- Đánh giá: danh sách dịch vụ chưa đánh giá/đã đánh giá, số sao và nội dung theo form gốc, gửi và cập nhật danh sách.

### 10. Thông báo và tính năng thiết bị

Nguồn: `Notification`, `NotificationDetail`, `NotificationIcon`, `src/js/event-notification.js`, `src/constants/prom21.js`, `src/components/app.jsx`.

- Danh sách thông báo phân trang, đánh dấu đã đọc, xóa theo API, badge chưa đọc và màn chi tiết.
- Giữ các hành động thật trong thông báo như xác nhận lịch hoặc form đăng ký nếu nội dung nguồn có.
- Chạm push điều hướng tới đúng nội dung; hỗ trợ app đang chạy/nền/khởi động mới. Khi chưa đăng nhập, lưu đích và mở sau khi xác thực, đồng thời kiểm tra quyền.
- Thay bridge `window.app21.prom` bằng native API cho camera, chọn ảnh, quét QR, gọi điện, SMS, mở liên kết và badge.
- Xin quyền khi người dùng dùng tính năng; có trạng thái bị từ chối và hướng dẫn mở Settings khi phù hợp.
- Không mặc định Expo push token tương thích với endpoint nhận Firebase token của backend cũ. Xác minh backend gửi qua FCM/APNs hay Expo Push Service rồi chọn registration tương ứng.
- Remote push cần development build và cấu hình platform; ghi rõ bước cần credentials và kiểm thử thiết bị thật.
- Firebase realtime chỉ chuyển những listener đang được sử dụng thực tế; phải unsubscribe khi đổi tài khoản, thương hiệu hoặc unmount.
- Không mang reCAPTCHA DOM/Firebase web phone flow sang native nguyên trạng; giữ nhánh OTP backend có sẵn hoặc dùng native provider phù hợp khi cấu hình yêu cầu.

### 11. Nhân viên và quản lý

Nguồn: `src/pages/employee/timeKeeping/`, `src/pages/employee/statistical/`, `src/service/staff.service.js` và các component lịch sử nhân viên được gọi.

- Danh sách dịch vụ/công việc theo ngày, cơ sở và bộ lọc hiện hữu; xem chi tiết khách hàng/liệu trình theo quyền.
- Các thông tin lịch thực hiện, lịch sử, nhật ký và ghi chú đúng cấu trúc đang có.
- Thao tác thực hiện/hoàn tất dịch vụ, phụ phí và ghi nhận thông tin theo API nguồn; giữ validation/xác nhận cho thay đổi quan trọng.
- Chụp/chọn ảnh, upload multipart, xem gallery/đính kèm, sửa mô tả và xóa khi được phép.
- Thống kê theo tháng, lương, doanh số, dịch vụ, KPI/hoa hồng chỉ với trường và section đã có implementation; không tự tạo công thức tiền lương.
- Có loading, error/retry, không dữ liệu và trạng thái đang lưu. Sau mutation refresh các danh sách liên quan.
- Quyền xem khách, ảnh, lương và cơ sở phải được kiểm tra theo session/backend.

### 12. Các module chuyên biệt đã có nội dung

Các nhóm dưới đây có code nghiệp vụ thực tế, không phải màn khung. Chuyển khi cấu hình thương hiệu gốc sử dụng; có thể tắt bằng feature flag như app gốc, nhưng không thay bằng màn “sắp ra mắt”.

- **Lịch lớp/buổi tập**: `src/pages/ScheduleClass/` — chọn thẻ/dịch vụ, cơ sở, ngày, lớp/huấn luyện viên theo form hiện hữu; tạo/sửa/hủy đăng ký, danh sách và check-in theo các màn có thao tác thực tế. Giữ giới hạn theo dữ liệu API; không tự xây LMS.
- **Theo dõi cân nặng**: `src/pages/report-kg/` — danh sách ghi nhận theo ngày, thêm/sửa/xóa số kg, validation số hợp lệ.
- **Theo dõi hút/bú sữa**: `src/pages/report-suck-milk/` — ngày giờ, lượng bên trái/phải, ghi chú, danh sách, thêm/sửa/xóa và biểu đồ theo hai luồng có sẵn. Đơn vị/nhãn theo UI nguồn; không tự thêm chẩn đoán sức khỏe.
- **Minigame**: `WheelSpin`, `GiftGame` và component được gọi — chiến dịch, điều kiện tham gia, kết quả/quà từ backend và lịch sử/hiển thị thực tế trong code. Chuyển giao diện/hiệu ứng cần thiết sang native; không tự quyết định giải thưởng ở client khi backend là nguồn kết quả.
- **Gửi OTP quản trị**: `src/pages/admin/AdminOtp.jsx` — tra cứu/chọn đối tượng và thao tác gửi theo API thực tế, chỉ mở cho quyền tương ứng.

### 13. Báo cáo nhúng và danh sách cơ sở

- `src/pages/report/index.jsx` và `OverviewReport.jsx` có nội dung thông qua `IframeReport`/`IframeReportOverview`; chuyển thành WebView chứa đúng URL mà từng component gốc sử dụng.
- Giữ chọn cơ sở, loading, lỗi tải, thử lại và session theo quyền. Giữ nội dung báo cáo từ ứng dụng ngoài; không dựng bộ báo cáo mới từ tên route.
- Đối chiếu message bridge thực tế giữa ứng dụng báo cáo và app. Native WebView không có cùng API postMessage với iframe trình duyệt: phải kiểm tra/điều chỉnh hai đầu hoặc adapter cần thiết, không mặc định hoạt động.
- Chỉ gửi session đến origin tin cậy, validate message, không đưa token vào URL nếu server không bắt buộc. Không ghi token trong log hoặc thông báo lỗi.
- Nếu thiếu code ứng dụng báo cáo hoặc hợp đồng bridge, ghi rõ phụ thuộc ngoài và cách kiểm tra; không trình bày báo cáo giả như đã kết nối.
- Cơ sở: danh sách theo tỉnh/quận nếu bật, địa chỉ, điện thoại, hình ảnh/bản đồ và mở chỉ đường theo những dữ liệu nguồn cung cấp.

### 14. Tích hợp API cũ

Đọc trực tiếp `src/service/` và nơi gọi trước khi map request/response. Danh sách sau là các điểm tích hợp đã thấy, không phải hợp đồng đầy đủ của backend:

| Nhóm | Điểm tích hợp tham chiếu |
|---|---|
| Session | `/app/index.aspx?cmd=authen`, `cmd=reg`, `cmd=chgpwd`, `cmd=deleteAccount` |
| OTP | `/api/v3/TranOTP@Send`, `/api/v3/TranOTP@Verify` |
| Quên mật khẩu | `/api/v3/authen?cmd=forget`, `cmd=reset` |
| Cơ sở | `/api/v3/web?cmd=getStock`, `cmd=setStock` |
| Cấu hình | `/api/v3/config?cmd=getnames&names=...` |
| Danh mục/sản phẩm | `/app/index.aspx?cmd=cate_parentid`, `cmd=search_prods`, `cmd=prodid` |
| Dịch vụ | `/api/v3/app2?get=sv`, `/api/v3/prod?cmd=getid`, `cmd=roots` |
| Giỏ hàng/checkout | `/api/v3/orderclient?cmd=get`, body chứa lệnh nghiệp vụ |
| Voucher | `/api/v3/VoucherClient?cmd=precheck`, nhóm `/api/v3/voucherApp@...` |
| Đặt lịch | `/api/v3/mbook?cmd=getroot`, `cmd=booking`, `cmd=getbook`, `cmd=getbookid` |
| Lịch và roster | `/api/v3/MBookApp?cmd=getbooks`, `/api/v4/roster@get`, `/api/v5/Auth@Roots` |
| Xác nhận lịch | `/api/v3/MemberBookClient@AppConfirm` |
| Điểm/đổi quà | `/api/v3/MemberPoint27@Get`, `/api/v4/gift@get`, `/api/v4/gift@swap` |
| Ví/thẻ tiền | `/services/preview.aspx?cmd=list_money`, `/api/v3/moneycard?cmd=get`, `cmd=detail` |
| Thông báo | `/api/v3/noti2`, `/api/v3/noticlient?cmd=detail`, `/api/v3/apptoken?cmd=call` |
| Nhân viên | Các cmd `member_sevice`, `get_staff_service`, `service_fee`, `staff_done_service`, `service_note`, `booklist` trong `staff.service.js` |
| Upload/ảnh | `/api/v3/file?cmd=upload`, nhóm `/api/v3/OrderService...` |
| Lương | `/api/v3/usersalary?cmd=salary` |
| Lớp | `/api/v3/OSC@ClassList`, `@ClassMemberList`, `@ClassMemberEDIT`, `@ClassMemberDelete`, nhóm `/api/v3/OS25@...` |
| Cân nặng | `/api/v3/membernote@get`, `@edit`, `@delete` |
| Hút/bú sữa | `/api/v4/MemberCustome@get`, `@edit`, `@delete` |

Yêu cầu tích hợp:

- Base URL theo môi trường/thương hiệu; không mặc định production `cserbeauty.com` để thử mutation.
- Giữ tên trường, chữ hoa/thường và query/body theo nguồn. Những tên có vẻ sai chính tả như `member_sevice` có thể là hợp đồng cũ, không tự sửa endpoint.
- Normalize response trong service adapter: nguồn có cả `data.data`, `data.items`, `success`, `error` và `errors`. HTTP 200 không luôn nghĩa nghiệp vụ thành công.
- Xử lý lỗi mạng, timeout, 401/403 và lỗi nghiệp vụ. Trả lỗi đọc được cho user, không lộ dữ liệu nhạy cảm.
- Chỉ gắn Bearer header với endpoint hỗ trợ; nếu legacy bắt buộc token/query hoặc credentials GET, cô lập trong adapter và ghi rõ giới hạn. Không tự đổi server contract rồi cho rằng backend đã hỗ trợ.
- Không tái sử dụng Content-Type form-urlencoded cho mọi request JSON/multipart. Không set multipart boundary thủ công.
- Dữ liệu thời gian dùng timezone cơ sở, mặc định Asia/Ho_Chi_Minh; hiển thị `DD/MM/YYYY`, `HH:mm`, serialize đúng định dạng server.
- Tiền VND dùng giá trị số nguyên khi nghiệp vụ cho phép, định dạng locale vi-VN; không parse ngược chuỗi đã định dạng để tính tiền.

### 15. Demo khi chưa có backend

- Có chế độ mock tách biệt rõ với chế độ API thật; không tự fallback sang dữ liệu giả khi production gặp lỗi.
- Chỉ mock các màn đã được giữ trong phạm vi; không tạo lại POS hoặc màn đặt lịch mới bị loại.
- Seed dữ liệu tiếng Việt nhất quán: thương hiệu/cơ sở, khách, nhân viên, quản lý, sản phẩm, dịch vụ, thẻ, lịch, voucher, ví, điểm, đơn và thông báo.
- Trong demo, các thao tác đặt/đổi/hủy lịch, cập nhật giỏ, gửi đơn, đổi điểm, đánh giá và sửa nhật ký thực sự cập nhật state/storage rồi phản ánh ở danh sách liên quan.
- Có dữ liệu cho trạng thái thành công, rỗng và lỗi. Gắn nhãn demo, không hiển thị “SMS đã gửi” hay “đã thanh toán thật” khi chỉ mô phỏng.
- Với WebView báo cáo thiếu server demo, hiển thị trạng thái phụ thuộc ngoài và cấu hình URL, không tạo báo cáo giả.
- Có tài khoản demo theo vai trò, nhưng chỉ khả dụng trong mock mode và không được đóng gói thành đường tắt quản trị production.

### 16. Giao diện

- Ngôn ngữ tiếng Việt, bố cục ưu tiên điện thoại, safe area và bàn phím đúng iOS/Android.
- Giữ cấu trúc thông tin của màn có nội dung; chuyển tương tác web thành tương tác native, không bọc cả app cũ bằng WebView.
- Theme theo thương hiệu. Tham chiếu nguồn: nền `#f1f5f8`, card trắng, chữ phụ xám, giá `#d0011b`, màu chính từ cấu hình `--ezs-color`.
- Spacing nhất quán, padding màn khoảng 16, card bo góc, nút chính rõ ràng; font hỗ trợ tiếng Việt và cơ chế tăng cỡ chữ hệ thống.
- Tab khách hàng dựa trên menu thật: trang chủ, cửa hàng, đặt lịch và tài khoản; thông báo có thể ở header/tab theo cấu hình. Tab nhân viên/quản lý theo quyền và màn có nội dung.
- Danh sách dài dùng FlatList/SectionList, tránh lồng scroll cùng chiều không cần thiết.
- Pull to refresh, load more có guard, deduplicate theo ID, giữ filter khi quay lại.
- Mọi màn lấy dữ liệu phải có loading, empty, error/retry; mọi thao tác lưu có pending/disabled và lỗi có thể sửa.
- Component chung tối thiểu: AppHeader, PrimaryButton, FormField, SearchField, EmptyState, ErrorState, LoadingState, StatusBadge, ProductCard, ServiceCard, BookingCard và picker/modal dùng nhiều lần.
- Label accessibility cho nút icon, vùng chạm đủ rộng, không chỉ dùng màu để truyền đạt trạng thái.

### 17. Kiểm chứng và điều kiện hoàn thành

- Build/khởi chạy Android và iOS theo điều kiện môi trường. Nêu chính xác platform đã chạy và platform chưa chạy; không khẳng định đã kiểm thử thiết bị khi chỉ đọc code.
- Kiểm tra luồng guest → đăng nhập → đặt lịch → quản lý lịch; giỏ → voucher/ví → checkout → lịch sử đơn; điểm → đổi quà; nhân viên → chi tiết → hoàn tất/ảnh.
- Kiểm tra đổi cơ sở/brand, logout và login user khác không lẫn cache hoặc token.
- Kiểm tra giờ cấm, giờ quá khứ, đổi ngày/cơ sở, gửi lặp, lỗi HTTP 200 có `error`, token hết hạn, ví không đủ và điểm không đủ.
- Viết test có ý nghĩa cho mapping lỗi/trạng thái, kiểm tra thời gian đặt lịch và dữ liệu tiền/checkout; không viết test chỉ để xác nhận component tồn tại.
- Kiểm tra menu không còn POS, màn đặt lịch mới hoặc route báo cáo không có implementation.
- Với module theo thương hiệu, kiểm tra bật/tắt không để navigation lỗi. Các màn nội dung thật phải được thực hiện khi module được bật.
- Với push, OTP, WebView báo cáo và upload: ghi rõ credentials/URL/server contract cần có, phần đã kiểm thử thật và phần mới kiểm thử mock.
- Không để nút có vẻ hoạt động nhưng chỉ log hoặc toast thành công mà không gọi service/cập nhật demo.
- Code nguồn phải được format thống nhất, lint đạt và không còn thư viện trùng chức năng, abstraction thừa hoặc các block code nén khó đọc.

### 18. Cách làm và bàn giao

1. Đọc nguồn và lập bảng màn giữ/bỏ, đặc biệt tuân thủ quyết định bỏ màn khung.
2. Tạo app mới ở thư mục riêng; không ghi đè repository gốc.
3. Làm config/theme, session, navigation và service adapter trước; sau đó hoàn tất từng luồng theo thứ tự phụ thuộc.
4. Ưu tiên xác thực, trang chủ, shop/checkout, đặt lịch hiện có và tài khoản; tiếp tục nhân viên, báo cáo nhúng và các module nội dung theo cấu hình. Chia giai đoạn để thực hiện nhưng không tự thu hẹp phạm vi màn đã được chấp nhận.
5. Khi thiếu thông tin API, đối chiếu service và caller; nếu vẫn thiếu, ghi giả định/phụ thuộc, triển khai mock rõ ràng. Không tự gọi mutation lên production và không phát minh endpoint.
6. Bàn giao code, README chạy/build, `.env.example` không chứa bí mật, cấu hình mock/real, tài khoản demo, bảng màn nguồn → native, endpoint mapping và kết quả kiểm tra.
7. Phân biệt rõ: đã chạy thật, đã chạy mock, cần dịch vụ ngoài. Không gọi ứng dụng là đã tích hợp hoàn chỉnh nếu các phụ thuộc thật chưa được xác nhận.

Hãy bắt đầu bằng việc đọc repository và xác định các màn có nội dung, sau đó trực tiếp triển khai app. Hỏi lại chỉ khi thiếu thông tin thực sự chặn công việc; những lựa chọn kỹ thuật thông thường hãy tự quyết định theo hướng đơn giản, dễ bảo trì.

## Kết thúc prompt

---

Tham chiếu kỹ thuật chính thức đã đối chiếu khi soạn prompt:

- React Navigation, authentication flow: https://reactnavigation.org/docs/auth-flow/
- Expo, thiết lập push và development build: https://docs.expo.dev/push-notifications/push-notifications-setup/
- Expo, native notification token và API thông báo: https://docs.expo.dev/versions/latest/sdk/notifications/
- NativeWind, cài đặt Tailwind cho React Native: https://www.nativewind.dev/docs/getting-started/installation
- TanStack Query, package hiện tại: https://tanstack.com/query/latest/docs/framework/react/installation
- TanStack Query, tích hợp React Native: https://tanstack.com/query/latest/docs/framework/react/react-native

Các URL này dùng để kiểm tra hướng triển khai native; nghiệp vụ và danh sách màn dựa trên code repository, không dựa trên tài liệu bên ngoài.
