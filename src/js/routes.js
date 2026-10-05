import HomeIndex from "../pages/home/homeIndex";
import homeGoBeauty from "../pages/home/homeGoBeauty.jsx";
import SlideDetail from "../pages/home/components/BannerSlide/SlideDetail";

//import NewsPage from '../pages/news/news.jsx';
import NewsListPage from "../pages/news/newsList.jsx";
import NewsDetailPage from "../pages/news/newsDetail";

import RulesListPage from "../pages/rules/rulesList.jsx";

import ShopPage from "../pages/shop/shop";
//import ShopCatePage from '../pages/shop/shopCate';
import ShopListProductPage from "../pages/shop/shopListProduct";
import ShopListServicePage from "../pages/shop/shopListService";
import ShopDetailPage from "../pages/shop/shopDetail";
import ShopPayPage from "../pages/shop/shopPay";
import ShopPayInfoPage from "../pages/shop/ShopPayInfo";
import ShopPaySuccessPage from "../pages/shop/shopPaySuccess";

import MapsPage from "../pages/maps/maps";
import MapsPage2 from "../pages/maps/maps2";

import LoginPage from "../pages/user/login";
import LoginV2Page from "../pages/user/loginV2";
import LoginOTPPage from "../pages/user/loginOTP";
import RegistrationPage from "../pages/user/registration";
import ForgotPage from "../pages/user/forgot";
import ForgotChangePage from "../pages/user/forgot-change";
import ForgotSMSPage from "../pages/user/forgot-sms";
import ForgotSMSSendingPage from "../pages/user/forgot-sms-sending";
import NotificationPage from "../pages/user/Notification";
import NotificationDetailPage from "../pages/user/NotificationDetail";
import ProfilePage from "../pages/user/profile";
import PolicyPage from "../pages/user/Policy";
import DetailProfilePage from "../pages/user/DetailProfile";
import CardServicePage from "../pages/user/cardService"; //Thẻ dịch vụ
import SchedulePage from "../pages/user/schedule"; //Đặt lịch
import ScheduleManagePage from "../pages/user/SchedulesManage"; // Quản lí đặt lịch
import VoucherPage from "../pages/user/Voucher"; // Mã giảm giá
import VoucherChangeCodePage from "../pages/user/VoucherChangeCode"; // Mã giảm giá
import WalletPage from "../pages/user/Wallet"; // Ví điện tử
import DiaryPage from "../pages/user/Diary"; // Nhật ký
import RatingListPage from "../pages/user/RatingList";
import BarCodePage from "../pages/user/userBarcode";
import OrderPage from "../pages/user/userOrder";
import EditEmailPage from "../pages/user/editEmail";
import EditPasswordPage from "../pages/user/editPassword";

import BookingsPage from "../pages/bookings"; //Đặt lịch mới

import BrandsPage from "../pages/brands";
import BrandsLoginPage from "../pages/brands/BrandLogin";

//Employee - Nhân viên

import EmployeeServicePage from "../pages/employee/timeKeeping/employeeService";
import EmployeeServiceDetailPage from "../pages/employee/timeKeeping/employeeServiceDetail";
import EmployeeServiceDiaryPage from "../pages/employee/timeKeeping/employeeServiceDiary";
import EmployeeServiceSchedulePage from "../pages/employee/timeKeeping/employeeServiceSchedule";
import EmployeeServiceHistoryPage from "../pages/employee/timeKeeping/employeeServiceHistory";
import EmployeeStatisticalPage from "../pages/employee/statistical/employeeStatistical";
import employeeListImagesPage from "../pages/employee/timeKeeping/employeeListImages";
import employeeAttachments from "../pages/employee/timeKeeping/employeeAttachments";
import ReportKGPage from "../pages/report-kg/ReportKG";

// Thống kê
import ReportPage from "../pages/report/index";
import OverviewReportPage from "../pages/report/OverviewReport.jsx";

import WheelSpinPage from "../pages/user/WheelSpin.jsx";

// Pos bán hàng
import PosPage from "../pages/pos/Pos";

import SearchPage from "../pages/search/index";
import NotFoundPage from "../pages/404.jsx";
import { getUser } from "../constants/user";
import ServiceOriginal from "../pages/shop/ServiceOriginal";
import GiftGamePage from "../pages/user/GiftGame.jsx";
import StocksProvince from "../pages/stocks/StocksProvince.jsx";
import StocksDistrict from "../pages/stocks/StocksDistrict.jsx";
import layoutSuccess from "../pages/user/layoutSuccess.jsx";
import HistoryServicePage from "../pages/user/HistoryService.jsx";
import AffPage from "../pages/user/Aff.jsx";
import PointPage from "../pages/user/Point.jsx";
import PointChangePage from "../pages/user/PointChange.jsx";
import ScheduleClassPage from "../pages/ScheduleClass/index.jsx";
import SheduleClassListPage from "../pages/ScheduleClass/SheduleClassList.jsx";
import SheduleClassListCheckInPage from "../pages/ScheduleClass/SheduleClassListCheckIn.jsx";
import AdminOtpPage from "../pages/admin/AdminOtp.jsx";
import ReportSuckMilkPage from "../pages/report-suck-milk/index.jsx";
import ReportSuckMilkPage2 from "../pages/report-suck-milk/index2.jsx";
import SuckMilkChartPage from "../pages/report-suck-milk/SuckMilkChart.jsx";
import SuckMilkChartPage2 from "../pages/report-suck-milk/SuckMilkChart2.jsx";
import MemberGroupsPage from "../pages/user/MemberGroups.jsx";
import MemberAffiliatePage from "../pages/user/MemberAffiliate.jsx";

function checkAuth(to, from, resolve, reject) {
  var router = this;
  if (getUser()) {
    resolve();
  } else {
    reject();
    router.navigate("/login/");
  }
}

const checkRouterHome = () => {
  const infoUser = getUser();
  const ACC_TYPE = infoUser && infoUser.acc_type;

  let DOMAIN = localStorage.getItem("DOMAIN");
  if (window.DOMAIN_GOBEAUTY && !DOMAIN) {
    return BrandsPage;
  }

  if (window?.GlobalConfig?.APP?.OnlyStaff && !infoUser) {
    return window?.GlobalConfig?.APP?.v2Login ? LoginV2Page : LoginPage;
  }
  if (ACC_TYPE === "M") {
    if (window.DOMAIN_GOBEAUTY) {
      return homeGoBeauty;
    }
    return HomeIndex;
  }

  if (ACC_TYPE === "U") {
    if (infoUser.ID === 1) {
      if (window?.GlobalConfig?.APP?.fwf_report) {
        return OverviewReportPage;
      }
      return ReportPage;
    } else {
      const groupRole = infoUser.GroupTitles;
      if (groupRole.includes("service")) {
        return EmployeeServicePage;
      } else if (groupRole.includes("director")) {
        return EmployeeStatisticalPage;
      } else {
        return EmployeeStatisticalPage;
      }
    }
  }

  return HomeIndex;
};

var routes = [
  {
    path: "/",
    asyncComponent: () => checkRouterHome(),
    options: {
      transition: "f7-flip",
    },
  },
  {
    path: "/brands/",
    asyncComponent: () => BrandsPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/brands-login/",
    asyncComponent: () => BrandsLoginPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/bao-kg/",
    asyncComponent: () => ReportKGPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/lich-su-dich-vu/",
    asyncComponent: () => HistoryServicePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/member-groups/",
    asyncComponent: () => MemberGroupsPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/news/",
    asyncComponent: () => (window.DOMAIN_GOBEAUTY ? homeGoBeauty : HomeIndex),
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/adv/:id",
    asyncComponent: () => SlideDetail,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/news-list/",
    asyncComponent: () => NewsListPage,
  },
  {
    path: "/news-list/:id",
    asyncComponent: () => NewsListPage,
  },
  {
    path: "/news/detail/:postId/",
    asyncComponent: () => NewsDetailPage,
  },
  {
    path: "/rules-list/",
    asyncComponent: () => RulesListPage,
  },
  {
    path: "/shop/",
    asyncComponent: () => ShopPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/pay/",
    component: ShopPayPage,
    beforeEnter: checkAuth,
  },
  {
    path: "/pay-info/",
    asyncComponent: () => ShopPayInfoPage,
  },
  {
    path: "/pay-success/:orderID",
    component: ShopPaySuccessPage,
  },
  {
    path: "/vong-quay/:DepartmentID/:EndDate",
    component: WheelSpinPage,
    beforeEnter: checkAuth,
  },
  {
    path: "/hop-qua-may-man/:DepartmentID/:EndDate",
    component: GiftGamePage,
    beforeEnter: checkAuth,
  },
  {
    path: "/shop/:cateId",
    async(routeTo, routeFrom, resolve, reject) {
      const cateID = routeTo.params.cateId;
      const cateidparams = routeTo.query.cateid;
      if (Number(cateID) === 795 || Number(cateidparams) === 795) {
        resolve({
          component: ShopListServicePage,
        });
      } else {
        resolve({
          component: ShopListProductPage,
        });
      }
    },
  },
  {
    path: "/shop/list/:parentId/:cateId",
    async(routeTo, routeFrom, resolve, reject) {
      const cateParentID = routeTo.params.parentId;
      if (cateParentID === "795") {
        resolve({
          component: ShopListServicePage,
        });
      } else {
        resolve({
          component: ShopListProductPage,
        });
      }
    },
    //component: ShopListPage,
  },
  {
    path: "/shop/selected/:id",
    asyncComponent: () => ServiceOriginal,
  },
  {
    path: "/shop/detail/:cateId",
    asyncComponent: () => ShopDetailPage,
  },
  {
    path: "/admin/send-otp",
    asyncComponent: () => AdminOtpPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/maps/",
    asyncComponent: () =>
      window?.GlobalConfig?.APP?.ByProvince ? MapsPage2 : MapsPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/user/customer-branch",
    asyncComponent: () =>
      window?.GlobalConfig?.APP?.ByProvince ? MapsPage2 : MapsPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/success-noti/",
    asyncComponent: () => layoutSuccess,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/login/",
    asyncComponent: () =>
      window?.GlobalConfig?.APP?.v2Login ? LoginV2Page : LoginPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/login-otp/",
    asyncComponent: () => LoginOTPPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/registration/",
    asyncComponent: () => RegistrationPage,
    options: {
      transition: "f7-cover-v",
    },
  },
  {
    path: "/forgot/",
    asyncComponent: () => ForgotPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/forgot-change/",
    asyncComponent: () => ForgotChangePage,
    options: {
      transition: "f7-cover-v",
    },
  },
  {
    path: "/forgot-sms/",
    asyncComponent: () => ForgotSMSPage,
    options: {
      transition: "f7-cover",
    },
    routes: [
      {
        path: ":phone/",
        asyncComponent: () => ForgotSMSSendingPage,
        options: {
          transition: "f7-cover",
        },
      },
    ],
  },
  {
    path: "/profile/",
    asyncComponent: () => ProfilePage,
    options: {
      transition: "f7-cover",
    },
    beforeEnter: checkAuth,
  },
  {
    path: "/policy/",
    asyncComponent: () => PolicyPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/detail-profile/",
    asyncComponent: () => DetailProfilePage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/edit-email/",
    asyncComponent: () => EditEmailPage,
  },
  {
    path: "/edit-password/",
    asyncComponent: () => EditPasswordPage,
  },
  {
    path: "/cardservice/", // Thẻ dịch vụ
    asyncComponent: () => CardServicePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/user/customer-service", // Thẻ dịch vụ
    asyncComponent: () => CardServicePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/schedule-os/", // Thẻ dịch vụ
    asyncComponent: () => ScheduleClassPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/schedule-os-list/", // Thẻ dịch vụ
    asyncComponent: () => SheduleClassListPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/schedule-os-list-checkin/", // Checkin Os
    asyncComponent: () => SheduleClassListCheckInPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/schedule/", // Thẻ dịch vụ
    asyncComponent: () => SchedulePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/schedule/:ID", // Thẻ dịch vụ
    asyncComponent: () => SchedulePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/manage-schedules/", // Quản lý Thẻ dịch vụ
    asyncComponent: () => ScheduleManagePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/barcode/", // Check In
    asyncComponent: () => BarCodePage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/order/", // Check In
    asyncComponent: () => OrderPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/voucher/", // Mã giảm giá
    asyncComponent: () => VoucherPage,
  },
  {
    path: "/voucher/change-code", // Mã giảm giá
    asyncComponent: () => VoucherChangeCodePage,
  },
  {
    path: "/member-affiliate",
    asyncComponent: () => MemberAffiliatePage,
  },
  {
    path: "/aff/", // Mã giảm giá
    asyncComponent: () => AffPage,
  },
  {
    path: "/points/", // Tích điểm
    asyncComponent: () => PointPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/points-change/", // Đổi điểm
    asyncComponent: () => PointChangePage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/wallet/", // Ví điện tử
    asyncComponent: () => WalletPage,
    beforeEnter: checkAuth,
  },
  {
    path: "/user/customer-wallet-card", // Ví điện tử
    asyncComponent: () => WalletPage,
    beforeEnter: checkAuth,
  },
  {
    path: "/diary/", // Nhật ký
    asyncComponent: () => DiaryPage,
  },
  {
    path: "/rating/", // Đánh giá
    asyncComponent: () => RatingListPage,
  },
  {
    path: "/notification/", // Thông báo Noti
    asyncComponent: () => NotificationPage,
    beforeEnter: checkAuth,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/notification/:id", // Thông báo Noti
    asyncComponent: () => NotificationDetailPage,
    options: {
      transition: "f7-cover",
    },
    beforeEnter: checkAuth,
  },
  {
    path: "/employee/service/", // Nhân viên dịch vụ
    asyncComponent: () => EmployeeServicePage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/service/:id/", // Nhân viên dịch vụ chi tiết
    asyncComponent: () => EmployeeServiceDetailPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/images/:id/", // Hình ảnh dịch vụ
    asyncComponent: () => employeeListImagesPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/attachments/:id/", // Hình ảnh
    asyncComponent: () => employeeAttachments,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/diary/:id/", // Nhân viên nhật ký
    asyncComponent: () => EmployeeServiceDiaryPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/schedule/:orderItem/", // Nhân viên lịch trình
    asyncComponent: () => EmployeeServiceSchedulePage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/history/:orderItem/:memberId", // Nhân viên lịch sử
    asyncComponent: () => EmployeeServiceHistoryPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/employee/statistical/", // Thống kê
    asyncComponent: () => EmployeeStatisticalPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report/", // Báo cáo ngày
    asyncComponent: () => ReportPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report-tq/", // Báo cáo ngày
    asyncComponent: () => OverviewReportPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report-suck-milk/", // Báo cáo hút sữa
    asyncComponent: () => ReportSuckMilkPage,
    options: {
      transition: "f7-cover",
    },
    beforeEnter: checkAuth,
  },
  {
    path: "/report-suck-milk2/", // Báo cáo bú sữa
    asyncComponent: () => ReportSuckMilkPage2,
    options: {
      transition: "f7-cover",
    },
    beforeEnter: checkAuth,
  },
  {
    path: "/report-suck-milk-chart/", // Báo cáo hút sữa
    asyncComponent: () => SuckMilkChartPage,
    options: {
      transition: "f7-cover",
    },
    beforeEnter: checkAuth,
  },
  {
    path: "/report-suck-milk-chart2/", // Báo cáo bú sữa
    asyncComponent: () => SuckMilkChartPage2,
    options: {
      transition: "f7-cover",
    },
    beforeEnter: checkAuth,
  },
  {
    path: "/report/date/", // Báo cáo ngày
    asyncComponent: () => ReportingDatePage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report/customer/", // Khách hàng
    asyncComponent: () => ReportCustomerPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report/sell/", // Bán hàng
    asyncComponent: () => ReportSellPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report/services/", // Dịch vụ
    asyncComponent: () => ReportServicesPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report/cash-book/", // Sổ quỹ
    asyncComponent: () => ReportCashBookPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/report/monthly/", // Thu chi
    asyncComponent: () => ReportMonthlyPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/pos/", // Pos bán hàng
    asyncComponent: () => PosPage,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/search/",
    asyncComponent: () => SearchPage,
  },
  {
    path: "/stock-province/",
    asyncComponent: () => StocksProvince,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "/stock-province/:province_id/",
    asyncComponent: () => StocksDistrict,
    options: {
      transition: "f7-cover",
    },
  },
  {
    path: "(.*)",
    component: NotFoundPage,
  },
];

export default routes;
