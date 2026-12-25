import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { Suspense } from "react";
import bgHeaderTop from "../../assets/images/bg-header-home.png";
import { Page, Link, Toolbar, f7, Sheet, Button } from "framework7-react";
import UserService from "../../service/user.service";
import IconSearch from "../../assets/images/icon-search.png";
import { toast } from "react-toastify";
import { FaRegUser, FaMapMarkerAlt, FaChevronDown } from "react-icons/fa";
// const ModalReviews = React.lazy(() => import("../../components/ModalReviews"));
// const SelectStock = React.lazy(() => import("../../components/SelectStock"));
import ModalReviews from "../../components/ModalReviews";
import SelectStock from "../../components/SelectStock";
import CartToolBar from "../../components/CartToolBar";
import ToolBarBottom from "../../components/ToolBarBottom";
import NotificationIcon from "../../components/NotificationIcon";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import {
  getUser,
  setStockIDStorage,
  getStockIDStorage,
  setStockNameStorage,
  getStockNameStorage,
  removeStockNameStorage,
  setUserLoginStorage,
  setUserStorage,
} from "../../constants/user";
import ListService from "./components/Service/ListService";
import QuickAction from "../../components/quickAction";
import ModalChangePWD from "../../components/ModalChangePWD";
import ServiceHot from "./components/ServiceHot/ServiceHot";
import PopupImages from "./components/PopupImages";
import CardImageGallery from "./components/BannerSlide/CardImageGallery";
import SlideListNail from "./components/BannerSlide/SlideListNail";
import ServiceHot2Nail from "./components/ServiceHot/ServiceHot2Nail";
import SlideListNail2 from "./components/BannerSlide/SlideListNail2";
import { getCssVar, hexToLightColor } from "../../constants/helpers";
import { formatPriceVietnamese } from "../../constants/format";
import moment from "moment";
import GoTreatmentCard from "./components/GoBeauty/TreatmentCard";
import ServiceHot2 from "./components/ServiceHot/ServiceHot2";
import GoBannersTop from "./components/GoBeauty/GoBannersTop";
import GoNews from "./components/GoBeauty/GoNews";
import GoVoucher from "./components/GoBeauty/GoVoucher";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      arrNews: [],
      isOpenStock: false,
      width: window.innerWidth,
      showPreloader: false,
      isReload: 0,
      opened: false,
      User: getUser(),
      nearestBooking: null,
    };
  }

  componentDidMount() {
    const stockName = getStockNameStorage();
    const userCurent = getUser();
    if (userCurent && userCurent.RequirePwd && userCurent.acc_type === "M") {
      this.setState({
        opened: true,
      });
    }
    this.setState({
      stockName: stockName,
    });

    this.getTopMemberBook();

    this.getUser();
  }

  getUser = () => {
    UserService.getInfo(getUser()?.token, "", true).then(({ data }) => {
      this.setState({
        User: data,
      });
      if (data?.token) setUserStorage(data.token, data);
    });
  };

  getTopMemberBook = () => {
    UserService.getTopMemberBook().then(({ data }) => {
      const nearest = data?.lst
        ? data?.lst.reduce((closest, current) => {
            if (!closest) return current;

            const currentDiff = Math.abs(
              moment(current.BookDate).diff(moment()),
            );

            const closestDiff = Math.abs(
              moment(closest.BookDate).diff(moment()),
            );

            return currentDiff < closestDiff ? current : closest;
          }, null)
        : null;
      this.setState({
        nearestBooking: nearest,
      });
    });
  };

  onPageBeforeIn = () => {
    const getStock = getStockIDStorage();

    UserService.getStock()
      .then((response) => {
        let indexStock = 0;
        const arrStock = response.data.data.all;

        const countStock = arrStock.length;
        const CurrentStockID = response.data.data.CurrentStockID;
        if (getStock) {
          indexStock = arrStock.findIndex(
            (item) => item.ID === parseInt(getStock),
          );
        }
        const indexCurrentStock = arrStock.findIndex(
          (item) => item.ID === parseInt(CurrentStockID),
        );

        if (countStock === 2) {
          const StockID = arrStock.slice(-1)[0].ID;
          const TitleStockID = arrStock.slice(-1)[0].Title;
          setStockIDStorage(StockID);
          setStockNameStorage(TitleStockID);
          this.setState({
            isReload: this.state.isReload + 1,
            stockName: TitleStockID,
          });
        }
        setTimeout(() => {
          if (indexCurrentStock <= 0 && indexStock <= 0 && countStock > 2) {
            removeStockNameStorage();

            this.setState({
              isOpenStock: false, // Tự động mở chọn cơ sở nếu không có cơ sở nào được chọn
              stockName: null,
            });
          }
        }, 500);
      })
      .catch((e) => console.log(e));
  };

  handleStock = () => {
    this.setState({
      isOpenStock: !this.state.isOpenStock,
    });
  };

  nameStock = (name) => {
    this.setState({
      stockName: name,
    });
  };

  onChangePWD = (values) => {
    const self = this;
    const userCurent = getUser();
    self.$f7.preloader.show();
    //const crpwd = getUserLoginStorage().password || "1234";
    var bodyData = new FormData();
    bodyData.append("pwd", values.password); // New Password
    bodyData.append("repwd", values.re_password); // Nhập lại mật khẩu mới
    //bodyData.append("crpwd", crpwd); // Mật khẩu hiện tai
    bodyData.append("remove_repwd", true);

    UserService.updatePassword(bodyData)
      .then(({ data }) => {
        setTimeout(() => {
          self.$f7.preloader.hide();
          if (data.error) {
            toast.error(data.error, {
              position: toast.POSITION.TOP_LEFT,
              autoClose: 2000,
            });
          } else {
            toast.success(translate("Cập nhật mật khẩu mới công !"), {
              position: toast.POSITION.TOP_CENTER,
              autoClose: 1000,
            });
            setUserLoginStorage(null, values.password);
            this.setState({
              opened: false,
            });
            setUserStorage(data?.data?.token, {
              ...userCurent,
              token: data?.data?.token,
              RequirePwd: false,
            });
          }
        }, 300);
      })
      .catch((err) => console.log(err));
  };

  checkMember = (memberInfo) => {
    if (!memberInfo) return "";
    if (memberInfo.acc_type === "M") {
      return memberInfo.acc_group > 0
        ? memberInfo.MemberGroups[0].Title
        : translate("Thành viên");
    }
    if (memberInfo.ID === 1) {
      return "ADMIN";
    }
    if (memberInfo.acc_type === "U" && memberInfo.GroupTitles.length > 0) {
      return memberInfo.GroupTitles.join(", ");
    }
  };

  loadRefresh(done) {
    setTimeout(() => {
      this.$f7.views.main.router.navigate(this.$f7.views.main.router.url, {
        reloadCurrent: true,
      });
      this.setState({
        showPreloader: true,
      });
      done();
    }, 1000);
  }

  render() {
    const { isOpenStock, stockName, isReload, opened, User, nearestBooking } =
      this.state;

    return (
      <Page
        noNavbar
        name="homeBeauty"
        onPageBeforeIn={() => this.onPageBeforeIn()}
        ptr
        infiniteDistance={50}
        infinitePreloader={this.state.showPreloader}
        onPtrRefresh={this.loadRefresh.bind(this)}
        noSwipeback
      >
        <Sheet
          opened={opened}
          style={{ height: "auto", "--f7-sheet-bg-color": "#fff" }}
          backdrop
          closeByBackdropClick={false}
        >
          <ModalChangePWD onChangePWD={this.onChangePWD} />
        </Sheet>

        <div
          className="home-page__header"
          style={{
            background: "transparent",
            margin: "0",
          }}
        >
          <div
            className="top"
            style={{
              background: "#d3d3d3",
              clipPath: "ellipse(90% 100% at 50% 0%)",
              height: "175px",
            }}
          >
            <div className="top-content">
              <div
                className="location"
                onClick={() =>
                  !window?.GlobalConfig?.APP?.khong_thay_doi_cs &&
                  this.handleStock()
                }
              >
                <FaMapMarkerAlt />
                <div className="location-name">
                  {stockName && stockName ? stockName : translate("Bạn đang ở ?")}
                </div>
                {!window?.GlobalConfig?.APP?.khong_thay_doi_cs && (
                  <div className="down">
                    <FaChevronDown />
                  </div>
                )}
              </div>
              <div className="menu">
                <CartToolBar />
                <NotificationIcon />
                <LanguageSwitcher />
              </div>
            </div>
          </div>
          <div
            className="body"
            style={{
              marginTop: "-115px",
            }}
          >
            <div
              className="position-relative p-20px text-white"
              style={{
                boxShadow:
                  "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
                borderRadius: "1.5rem",
                backgroundImage: `linear-gradient(to right, var(--ezs-color), ${hexToLightColor(
                  getCssVar("--ezs-color"),
                  50,
                )})`,
                overflow: "hidden",
              }}
            >
              <div className="fw-500 mb-2px">{translate("Chào mừng trở lại,")}</div>
              <div
                className="fw-600"
                style={{
                  fontSize: "25px",
                }}
              >
                {User?.FullName}
              </div>
              <div
                className="d--f ai--c mt-15px"
                style={{
                  gap: "0.75rem",
                }}
              >
                <div
                  className="d--f ai--c fw-600"
                  style={{
                    backdropFilter: "blur(15px)",
                    background: "rgb(255 255 255 / 0.2)",
                    borderRadius: "9999px",
                    gap: "0.25rem",
                    padding: "4px 12px",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={12}
                    height={12}
                    viewBox="0 0 24 24"
                    fill="white"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-star"
                    aria-hidden="true"
                  >
                    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                  </svg>
                  {this.checkMember(User)}
                </div>
                <div>| {User?.Present?.points || 0}{translate(" điểm tích lũy")}</div>
              </div>

              <div
                style={{
                  position: "absolute",
                  color: "rgb(255 255 255 / 0.1)",
                  transform: "rotate(12deg)",
                  right: "-10px",
                  bottom: "-10px",
                  overflow: "hidden",
                  pointerEvents: "none",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={128}
                  height={128}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                  <path d="M20 3v4" />
                  <path d="M22 5h-4" />
                  <path d="M4 17v2" />
                  <path d="M5 18H3" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div
          className="d--f fd--c"
          style={{
            gap: "24px",
            padding: "20px 0 30px",
          }}
        >
          <div className="px-15px">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "12px",
              }}
            >
              <div
                className="bg-white d--f jc--c ai--c fd--c text-center"
                style={{
                  boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                  borderRadius: "16px",
                  border: "1px solid #fff1f2",
                  padding: "12px 5px",
                }}
              >
                <Link
                  noLinkClass
                  className="mb-12px d--f ai--c jc--c"
                  style={{
                    width: "38px",
                    height: "38px",
                    background: "#ffe4e6",
                    color: "#f43f5e",
                    borderRadius: "100%",
                  }}
                  href="/wallet/"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-credit-card text-rose-500"
                    aria-hidden="true"
                  >
                    <rect width={20} height={14} x={2} y={5} rx={2} />
                    <line x1={2} x2={22} y1={10} y2={10} />
                  </svg>
                </Link>
                <div
                  className="text-uppercase fw-600"
                  style={{
                    fontSize: "10px",
                    color: "#6b7280",
                  }}
                  href="/wallet/"
                >{translate("Số dư ví")}</div>
                <div
                  className="mt-2px fw-600"
                  style={{
                    color: "#e11d48",
                  }}
                >
                  {formatPriceVietnamese(User?.Present?.nap_vi)}
                </div>
              </div>
              <Link
                noLinkClass
                className="bg-white d--f jc--c ai--c fd--c text-center"
                style={{
                  boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                  borderRadius: "16px",
                  border: "1px solid #fff1f2",
                  padding: "12px 5px",
                }}
                href="/wallet/?tab=card"
              >
                <div
                  className="mb-12px d--f ai--c jc--c"
                  style={{
                    width: "38px",
                    height: "38px",
                    background: "#d1fae5",
                    color: "#10b981",
                    borderRadius: "100%",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-wallet text-emerald-500"
                    aria-hidden="true"
                  >
                    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
                    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
                  </svg>
                </div>
                <div
                  className="text-uppercase fw-600"
                  style={{
                    fontSize: "10px",
                    color: "#6b7280",
                  }}
                >{translate("Thẻ tiền")}</div>
                <div
                  className="mt-2px fw-600"
                  style={{
                    color: "#059669",
                  }}
                >
                  {formatPriceVietnamese(User?.Present?.the_tien_kha_dung)}
                </div>
              </Link>
              <Link
                noLinkClass
                className="bg-white d--f jc--c ai--c fd--c text-center"
                style={{
                  boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                  borderRadius: "16px",
                  border: "1px solid #fff1f2",
                  padding: "12px 5px",
                }}
                href={
                  window?.GlobalConfig?.Admin?.lop_hoc_pt_only
                    ? "/schedule-os-list/"
                    : "/manage-schedules/"
                }
              >
                <div
                  className="mb-12px d--f ai--c jc--c"
                  style={{
                    width: "38px",
                    height: "38px",
                    background: "#ffedd5",
                    color: "#f97316",
                    borderRadius: "100%",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-clock text-orange-500"
                    aria-hidden="true"
                  >
                    <circle cx={12} cy={12} r={10} />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div
                  className="text-uppercase fw-600"
                  style={{
                    fontSize: "10px",
                    color: "#6b7280",
                  }}
                >{translate("Lịch hẹn")}</div>
                <div
                  className="mt-2px fw-600"
                  style={{
                    color: "#ea580c",
                  }}
                >
                  {nearestBooking?.BookDate
                    ? moment(nearestBooking?.BookDate).format("DD/MM")
                    : "N/A"}
                </div>
              </Link>
            </div>
          </div>

          <GoTreatmentCard />

          <GoBannersTop
            id="APP.SALE"
            f7router={this.$f7router}
            f7={this.$f7}
            OpenStock={this.handleStock}
          />

          <GoNews f7={this.$f7} />

          <GoVoucher f7={this.$f7} />
        </div>

        <PopupImages f7={this.$f7} />

        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>

        <SelectStock
          isOpenStock={isOpenStock}
          nameStock={(name) => this.nameStock(name)}
          isReload={isReload}
        />
        <ModalReviews />
        <QuickAction />
      </Page>
    );
  }
});
