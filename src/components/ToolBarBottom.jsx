import { withLanguage } from "../i18n/react";
import { getLanguage, subscribeLanguage, translate } from "../i18n";
import React from "react";
import { f7, f7ready, Link, List, ListItem, Popover } from "framework7-react";
import { getRightTree, getStockIDStorage, getUser } from "../constants/user";
import iconBook from "../assets/images/bookicon.png";
import { checkRole } from "../constants/checkRole";
import PrivateNav from "../auth/PrivateNav";
import { CheckPrivateNav } from "../constants/checkRouterHome";
import AdvDataService from "../service/adv.service";
import BookDataService from "../service/book.service";
import { PopupConfirm } from "../pages/home/components/PopupConfirm";
import { toast } from "react-toastify";
import PrivateNavReport from "../auth/PrivateNavReport";
import userService from "../service/user.service";
import { PickerMenuBase } from "./Picker";
import { bookClass } from "../pages/ScheduleClass/bookClass";

class ToolBarCustom extends React.Component {
  constructor() {
    super();
    this.menuRequestId = 0;
    this.isUnmounted = false;
    this.mainView = null;
    this.handleRouteChange = null;
    this.state = {
      currentUrl: "",
      infoUser: getUser(),
      arrCateAdv: [],
      isLoading: true,
      currenRouter: "",
    };
  }
  handleUserUpdated = () => this.forceUpdate();

  componentDidMount() {
    window.addEventListener("user:updated", this.handleUserUpdated);
    var $$ = this.Dom7;
    const TYPE = checkRole();
    if (TYPE && TYPE === "ADMIN") {
      $$(".js-toolbar-bottom").find("a").eq(1).addClass("js-active");
    }
    if (window?.GlobalConfig?.APP?.UIBase) {
      this.unsubscribeLanguage = subscribeLanguage(this.getMenuShop);
      this.getMenuShop();
    }

    f7ready((f7) => {
      this.mainView = f7.views.main;
      this.handleRouteChange = (newRoute) => {
        let Info = getUser();
        this.safeSetState({
          currenRouter:
            Info && Info?.acc_type === "M" && newRoute.url === "/"
              ? "/report/"
              : newRoute.url,
        });
      };
      this.mainView.on("routeChange", this.handleRouteChange);
    });
  }

  componentWillUnmount() {
    window.removeEventListener("user:updated", this.handleUserUpdated);
    this.unsubscribeLanguage?.();
    this.menuRequestId++;
    this.isUnmounted = true;
    if (this.mainView && this.handleRouteChange) {
      this.mainView.off("routeChange", this.handleRouteChange);
    }
  }

  componentDidUpdate(prevProps, prevState) {
    var href = this.$f7.views.main.router.url;
    var $$ = this.Dom7;
    const TYPE = checkRole();

    $$(".js-toolbar-link").removeClass("js-active");
    if (prevState.currentUrl !== href) {
      $$(".js-toolbar-link").each(function () {
        const _this = $$(this);
        const hrefLink = _this.attr("href");
        if (href === "/") {
          if (!TYPE || TYPE === "M") {
            $$(".js-toolbar-bottom").find("a").eq(0).addClass("js-active");
            $$(".page-current .js-toolbar-bottom")
              .find("a")
              .eq(0)
              .addClass("js-active");
          }
          if (TYPE === "STAFF") {
            $$(".js-toolbar-bottom").find("a").eq(0).addClass("js-active");
          }
          if (TYPE === "ADMIN") {
            $$(".js-toolbar-bottom").find("a").eq(1).addClass("js-active");
          }
        }
        if (
          hrefLink === href ||
          href
            .split("/")
            .filter((o) => o)
            .some((x) =>
              hrefLink
                .split("/")
                .filter((k) => k)
                .includes(x),
            )
        ) {
          _this.addClass("js-active");
        }
      });
    }
  }

  getMenuShop = () => {
    const requestId = ++this.menuRequestId;
    this.safeSetState({ isLoading: true, arrCateAdv: [] });
    AdvDataService.getMenuShop(
      getLanguage() === "en" ? "APP.MUAHANG_EN" : "APP.MUAHANG",
    )
      .then((response) => {
        if (requestId !== this.menuRequestId) return;
        const arrCateAdv = response.data.data;
        this.safeSetState({
          arrCateAdv: arrCateAdv,
          isLoading: false,
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  safeSetState = (nextState, callback) => {
    if (this.isUnmounted) return;
    this.setState(nextState, callback);
  };

  getHasTool = () => {
    const rightTree = getRightTree();

    let hasRightTool = false;

    if (rightTree?.groups) {
      rightTree?.groups.every((rt) => {
        if (
          rt.rights &&
          rt.rights.findIndex((x) => x.name === "adminTools") > -1
        ) {
          let index = rt.rights.findIndex((x) => x.name === "adminTools");
          if (index > -1) {
            let adminTools_byStockIndex =
              rt.rights[index].subs &&
              rt.rights[index].subs.findIndex(
                (o) => o.name_and_group === "adminTools_byStock_adminTools",
              );
            if (adminTools_byStockIndex > -1) {
              let { IsAllStock, stocksList, hasRight } =
                rt.rights[index].subs[adminTools_byStockIndex];
              if (hasRight) {
                hasRightTool = hasRight;
              }
              if (!IsAllStock) {
                let idx =
                  stocksList &&
                  stocksList.findIndex(
                    (k) =>
                      k.ID === Number(localStorage.getItem("CurrentStockID")),
                  );

                if (idx > -1) {
                  hasRightTool = true;
                } else {
                  hasRightTool = false;
                }
              }
              return;
            }
          }
        }
        return true;
      });
    }

    return hasRightTool;
  };

  getHasPos = () => {
    const rightTree = getRightTree();

    let hasRightTool = false;

    if (rightTree?.groups) {
      rightTree?.groups.every((rt) => {
        if (
          rt.rights &&
          rt.rights.findIndex((x) => x.name === "pos_mng") > -1
        ) {
          let index = rt.rights.findIndex((x) => x.name === "pos_mng");

          if (index > -1) {
            let adminTools_byStockIndex =
              rt.rights[index].subs &&
              rt.rights[index].subs.findIndex(
                (o) => o.name_and_group === "pos_mng_pos_mng",
              );

            if (adminTools_byStockIndex > -1) {
              let { IsAllStock, stocksList, hasRight } =
                rt.rights[index].subs[adminTools_byStockIndex];
              if (hasRight) {
                hasRightTool = hasRight;
              }
              if (!IsAllStock) {
                let idx =
                  stocksList &&
                  stocksList.findIndex(
                    (k) =>
                      k.ID === Number(localStorage.getItem("CurrentStockID")),
                  );

                if (idx > -1) {
                  hasRightTool = true;
                } else {
                  hasRightTool = false;
                }
              }
              return;
            }
          }
        }
        return true;
      });
    }

    return hasRightTool;
  };
  
  getHasOtp = () => {
    
    let Groups = getUser()?.Info?.Groups || [];
    return Groups.some((x) => x?.Title?.toUpperCase() === "OTP KHÁCH HÀNG");
  };

  checkTotal = () => {
    const TYPE = checkRole();

    let add = 0;

    if (
      ((this.getHasTool() && this.getHasPos()) || this.getHasOtp()) &&
      window?.GlobalConfig?.Admin?.otp_kh
    ) {
      add = add + 1;
    }

    if (TYPE === "ADMIN") {
      return 3 + add;
    }
    if (TYPE === "STAFF") {
      const arrType = [
        CheckPrivateNav(["service"]),
        [1],
        CheckPrivateNav(["director"]),
        [1],
      ];
      // if(window?.GlobalConfig?.APP?.fwf_report) {
      //   arrType.push([1])
      // }
      return arrType.filter((item) => item).length + add;
    }
    return 5 + add;
  };

  handleUrl = (item) => {
    const userCurent = getUser();
    if (item.Link && item.Link.includes("/schedule/")) {
      const url = `${item.Link}&note=${encodeURIComponent(item.Title)}`;
      this.$f7.views.main.router.navigate(userCurent ? url : "/login/");
    } else if (item.Link && item.Link.includes("/pupup-contact/")) {
      this.safeSetState({
        show: true,
        initialValues: item,
      });
    } else {
      this.$f7.views.main.router.navigate(item.Link);
    }
  };

  onHide = () => {
    this.safeSetState({
      show: false,
      initialValues: null,
    });
  };

  onSubmit = (values) => {
    let StockID = getStockIDStorage();
    if (!StockID) {
      toast.error(translate("Vui lòng chọn cơ sở !"), {
        position: toast.POSITION.TOP_CENTER,
        autoClose: 1000,
      });
    } else {
      this.safeSetState({
        btnLoading: true,
      });
      var p = {
        contact: {
          Fullname: values.Fullname,
          Phone1: values.Phone,
          Address: "",
          Email: "",
          Content: values.Content,
        },
      };
      BookDataService.bookContact(p)
        .then(({ data }) => {
          toast.success(translate("Đăng ký chương trình ưu đãi thành công !"), {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 1000,
          });
          this.safeSetState({
            btnLoading: false,
            show: false,
            initialValues: null,
          });
        })
        .catch((error) => console.log(error));
    }
  };

  onBookClass = () => bookClass();

  onCheckInClass = () => {
    f7.dialog.preloader(translate("Vui lòng đợi ..."));
    const infoUser = getUser();
    let memberid = infoUser?.ID || 0;
    userService
      .getSheduleOsMin({
        MemberIDs: [memberid],
        ProdIDs: [],
        Date: null,
        SkipStatus: 1,
      })
      .then(({ data }) => {
        f7.dialog.close();
        let Os = data?.lst
          ? data.lst.filter((x) => x.ClassList && x.ClassList.length > 0)
          : [];
        if (Os && Os.length > 0) {
          f7.views.main.router.navigate("/schedule-os-list-checkin/");
        } else {
          f7.dialog.alert(translate("Bạn chưa có thẻ liệu trình."));
        }
      });
  };

  menuToolbar = () => {
    const TYPE = checkRole();
    const { initialValues, show, btnLoading } = this.state;

    switch (TYPE) {
      case "STAFF":
        return (
          <React.Fragment>
            <PrivateNav
              className="page-toolbar-bottom__link js-toolbar-link"
              icon="las la-hand-holding-heart"
              text={translate("Dịch vụ")}
              roles={["service"]}
              href="/"
            />
            <PrivateNav
              className="page-toolbar-bottom__link js-toolbar-link"
              icon="las la-piggy-bank"
              text={translate("Thống kê")}
              roles={"all"}
              href="/employee/statistical/"
            />
            {((this.getHasTool() && this.getHasPos()) || this.getHasOtp()) &&
              window?.GlobalConfig?.Admin?.otp_kh && (
                <PrivateNav
                  className="page-toolbar-bottom__link js-toolbar-link"
                  icon="las la-comment-dots"
                  text={translate("Gửi mã OTP")}
                  roles={"all"}
                  href="/admin/send-otp/"
                />
              )}

            <PrivateNavReport
              roles="all"
              currenRouter={this.state.currenRouter}
            />

            {window?.GlobalConfig?.APP?.Staff?.RulesTitle && (
              <Link
                noLinkClass
                href="/rules-list/"
                className={`page-toolbar-bottom__link js-toolbar-link ${TYPE}`}
              >
                <i className="las la-certificate"></i>
                <span>{translate("Nội quy")}</span>
              </Link>
            )}
            <PrivateNav
              className="page-toolbar-bottom__link js-toolbar-link"
              icon="las la-user-circle"
              text={translate("Tài khoản")}
              roles="all"
              href="/detail-profile/"
            />
          </React.Fragment>
        );
      case "ADMIN":
        return (
          <React.Fragment>
            <PrivateNav
              className="page-toolbar-bottom__link js-toolbar-link"
              icon="las la-piggy-bank"
              text={translate("Thống kê")}
              roles={[]}
              href="/employee/statistical/"
            />
            {this.getHasTool() &&
              this.getHasPos() &&
              window?.GlobalConfig?.Admin?.otp_kh && (
                <PrivateNav
                  className="page-toolbar-bottom__link js-toolbar-link"
                  icon="las la-comment-dots"
                  text={translate("Gửi mã OTP")}
                  roles={"all"}
                  href="/admin/send-otp/"
                />
              )}
            <PrivateNavReport currenRouter={this.state.currenRouter} />
            {window?.GlobalConfig?.APP?.Staff?.RulesTitle && (
              <Link
                noLinkClass
                href="/rules-list/"
                className={`page-toolbar-bottom__link js-toolbar-link ${TYPE}`}
              >
                <i className="las la-certificate"></i>
                <span>{translate("Nội quy")}</span>
              </Link>
            )}
            <Link
              noLinkClass
              href="/detail-profile/"
              className={`page-toolbar-bottom__link js-toolbar-link ${TYPE}`}
            >
              <i className="las la-user-circle"></i>
              <span>{translate("Tài khoản")}</span>
            </Link>
          </React.Fragment>
        );
      case "M":
        return (
          <React.Fragment>
            <Link
              noLinkClass
              href="/news/"
              className="page-toolbar-bottom__link js-toolbar-link"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                style={{
                  fill: "none",
                  width: "24px",
                }}
                className="svg-toolbar"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                />
              </svg>
              <div className="label-toolbar">{translate("Trang chủ")}</div>
            </Link>
            {window?.GlobalConfig?.APP?.isSell ? (
              <>
                <Link
                  noLinkClass
                  href="/voucher/"
                  className="page-toolbar-bottom__link js-toolbar-link voucher"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="svg-toolbar"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z"
                    />
                  </svg>

                  <div className="label-toolbar">Voucher</div>
                </Link>
              </>
            ) : (
              <>
                {window?.GlobalConfig?.APP?.UIBase ? (
                  <>
                    <PickerMenuBase
                      Options={this.state.arrCateAdv || []}
                      handleUrl={this.handleUrl}
                    >
                      {({ open }) => (
                        <Link
                          onClick={open}
                          noLinkClass
                          className="page-toolbar-bottom__link js-toolbar-link"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="svg-toolbar"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                            />
                          </svg>
                          <div className="label-toolbar">
                            {translate("Mua hàng")}
                          </div>
                        </Link>
                      )}
                    </PickerMenuBase>

                    <PopupConfirm
                      initialValue={initialValues}
                      show={show}
                      onHide={() => this.onHide()}
                      onSubmit={(values) => this.onSubmit(values)}
                      btnLoading={btnLoading}
                    />
                  </>
                ) : (
                  <Link
                    noLinkClass
                    href="/shop/"
                    className="page-toolbar-bottom__link js-toolbar-link"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                      className="svg-toolbar"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                      />
                    </svg>
                    <div className="label-toolbar">{translate("Mua hàng")}</div>
                  </Link>
                )}
              </>
            )}
            {window?.GlobalConfig?.APP?.isSell ? (
              <>
                <Link
                  noLinkClass
                  href="/shop/"
                  className="page-toolbar-bottom__link active"
                >
                  <div className="page-toolbar-bottom__link-inner">
                    <i className="las la-shopping-basket"></i>
                  </div>
                  <div
                    className="svg-toolbar"
                    style={{
                      height: "24px",
                    }}
                  ></div>
                  <div className="label-toolbar">{translate("Mua hàng")}</div>
                </Link>
              </>
            ) : (
              <>
                {!window?.GlobalConfig?.Admin?.lop_hoc_pt ? (
                  <Link
                    noLinkClass
                    href="/schedule/"
                    className="page-toolbar-bottom__link active"
                  >
                    <div className="page-toolbar-bottom__link-inner">
                      <img src={iconBook} alt={translate("Đặt lịch")} />
                    </div>
                    <div
                      className="svg-toolbar"
                      style={{
                        height: "24px",
                      }}
                    ></div>
                    <div
                      className="label-toolbar"
                      title={translate("Đặt lịch")}
                    >
                      {translate("Đặt lịch", { context: "navigation" })}
                    </div>
                  </Link>
                ) : (
                  <>
                    {window?.GlobalConfig?.Admin?.lop_hoc_pt_only &&
                    !window?.GlobalConfig?.Admin?.lop_hoc_pt_only_checkin ? (
                      <Link
                        noLinkClass
                        onClick={() => this.onBookClass()}
                        className="page-toolbar-bottom__link active"
                      >
                        <div className="page-toolbar-bottom__link-inner">
                          <img src={iconBook} alt={translate("Đặt lịch")} />
                        </div>
                        <div
                          className="svg-toolbar"
                          style={{
                            height: "24px",
                          }}
                        ></div>
                        <div
                          className="label-toolbar"
                          title={translate("Đặt lịch")}
                        >
                          {translate("Đặt lịch", { context: "navigation" })}
                        </div>
                      </Link>
                    ) : (
                      <>
                        <Link
                          popoverOpen=".popover-book"
                          noLinkClass
                          className="page-toolbar-bottom__link active"
                        >
                          <div className="page-toolbar-bottom__link-inner">
                            <img src={iconBook} alt={translate("Đặt lịch")} />
                          </div>
                        </Link>
                        <Popover
                          className="popover-book"
                          style={{
                            width: "200px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              padding: "5px 0",
                              textAlign: "center",
                            }}
                          >
                            {!window?.GlobalConfig?.Admin?.lop_hoc_pt_only && (
                              <Link
                                noLinkClass
                                popoverClose
                                href="/schedule/"
                                style={{
                                  borderBottom: "1px solid #e8e8e8",
                                  padding: "12px 16px",
                                  color: "#000",
                                  fontSize: "15px",
                                }}
                              >
                                {translate("Đặt lịch dịch vụ")}
                              </Link>
                            )}

                            <Link
                              onClick={() => this.onBookClass()}
                              noLinkClass
                              popoverClose
                              style={{
                                padding: "12px 16px",
                                color: "#000",
                                fontSize: "15px",
                              }}
                            >
                              {translate("Đặt lịch theo lớp")}
                            </Link>

                            {window?.GlobalConfig?.Admin
                              ?.lop_hoc_pt_only_checkin && (
                              <Link
                                onClick={() => this.onCheckInClass()}
                                noLinkClass
                                popoverClose
                                style={{
                                  padding: "12px 16px",
                                  color: "#000",
                                  fontSize: "15px",
                                  borderTop: "1px solid #e8e8e8",
                                }}
                              >
                                Check In
                              </Link>
                            )}
                          </div>
                        </Popover>
                      </>
                    )}
                  </>
                )}
              </>
            )}
            {window?.GlobalConfig?.APP?.isSell ? (
              <Link
                noLinkClass
                href="/maps/"
                className="page-toolbar-bottom__link js-toolbar-link"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  className="svg-toolbar"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z"
                  />
                </svg>
                <div className="label-toolbar">{translate("Liên hệ")}</div>
              </Link>
            ) : (
              <>
                {window.DOMAIN_GOBEAUTY ? (
                  <Link
                    noLinkClass
                    href={
                      window?.GlobalConfig?.Admin?.lop_hoc_pt_only
                        ? /schedule-os-list/
                        : "/manage-schedules/"
                    }
                    className="page-toolbar-bottom__link js-toolbar-link"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                      className="svg-toolbar"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6.75 2.994v2.25m10.5-2.25v2.25m-14.252 13.5V7.491a2.25 2.25 0 0 1 2.25-2.25h13.5a2.25 2.25 0 0 1 2.25 2.25v11.251m-18 0a2.25 2.25 0 0 0 2.25 2.25h13.5a2.25 2.25 0 0 0 2.25-2.25m-18 0v-7.5a2.25 2.25 0 0 1 2.25-2.25h13.5a2.25 2.25 0 0 1 2.25 2.25v7.5m-6.75-6h2.25m-9 2.25h4.5m.002-2.25h.005v.006H12v-.006Zm-.001 4.5h.006v.006h-.006v-.005Zm-2.25.001h.005v.006H9.75v-.006Zm-2.25 0h.005v.005h-.006v-.005Zm6.75-2.247h.005v.005h-.005v-.005Zm0 2.247h.006v.006h-.006v-.006Zm2.25-2.248h.006V15H16.5v-.005Z"
                      />
                    </svg>

                    <div className="label-toolbar">{translate("Lịch hẹn")}</div>
                  </Link>
                ) : (
                  <Link
                    noLinkClass
                    href="/cardservice/"
                    className="page-toolbar-bottom__link js-toolbar-link"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                      className="svg-toolbar"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z"
                      />
                    </svg>

                    <div
                      className="label-toolbar"
                      title={translate("Thẻ liệu trình")}
                    >
                      {translate("Thẻ liệu trình", { context: "navigation" })}
                    </div>
                  </Link>
                )}
              </>
            )}

            <Link
              noLinkClass
              href="/profile/"
              className="page-toolbar-bottom__link js-toolbar-link"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="svg-toolbar"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
              <div className="label-toolbar">{translate("Tài khoản")}</div>
            </Link>
          </React.Fragment>
        );
      default:
        return (
          <React.Fragment>
            <Link
              noLinkClass
              href="/news/"
              className="page-toolbar-bottom__link js-toolbar-link"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                style={{
                  fill: "none",
                  width: "24px",
                }}
                className="svg-toolbar"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                />
              </svg>
              <div className="label-toolbar">{translate("Trang chủ")}</div>
            </Link>
            {window?.GlobalConfig?.APP?.isSell ? (
              <>
                <Link
                  noLinkClass
                  href="/login/"
                  className="page-toolbar-bottom__link js-toolbar-link"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="svg-toolbar"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 0 1 0 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 0 1 0-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375Z"
                    />
                  </svg>

                  <div className="label-toolbar">Voucher</div>
                </Link>
              </>
            ) : (
              <>
                {window?.GlobalConfig?.APP?.UIBase ? (
                  <>
                    <PickerMenuBase
                      Options={this.state.arrCateAdv || []}
                      handleUrl={this.handleUrl}
                    >
                      {({ open }) => (
                        <Link
                          noLinkClass
                          onClick={open}
                          className="page-toolbar-bottom__link js-toolbar-link"
                        >
                          {/* <i className="las la-shopping-cart"></i> */}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="svg-toolbar"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                            />
                          </svg>
                          <div className="label-toolbar">
                            {translate("Mua hàng")}
                          </div>
                        </Link>
                      )}
                    </PickerMenuBase>
                    <PopupConfirm
                      initialValue={initialValues}
                      show={show}
                      onHide={() => this.onHide()}
                      onSubmit={(values) => this.onSubmit(values)}
                      btnLoading={btnLoading}
                    />
                  </>
                ) : (
                  <Link
                    noLinkClass
                    href="/shop/"
                    className="page-toolbar-bottom__link js-toolbar-link"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                      className="svg-toolbar"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                      />
                    </svg>
                    <div className="label-toolbar">{translate("Mua hàng")}</div>
                  </Link>
                )}
              </>
            )}
            {window?.GlobalConfig?.APP?.isSell ? (
              <>
                <Link
                  noLinkClass
                  href="/shop/"
                  className="page-toolbar-bottom__link active"
                >
                  <div className="page-toolbar-bottom__link-inner">
                    <i className="las la-shopping-basket"></i>
                  </div>
                  <div
                    className="svg-toolbar"
                    style={{
                      height: "24px",
                    }}
                  ></div>
                  <div className="label-toolbar">{translate("Mua hàng")}</div>
                </Link>
              </>
            ) : (
              <>
                {!window?.GlobalConfig?.Admin?.lop_hoc_pt ? (
                  <Link
                    noLinkClass
                    href="/login/"
                    className="page-toolbar-bottom__link active"
                  >
                    <div className="page-toolbar-bottom__link-inner">
                      <img src={iconBook} alt={translate("Đặt lịch")} />
                    </div>
                    <div
                      className="svg-toolbar"
                      style={{
                        height: "24px",
                      }}
                    ></div>
                    <div
                      className="label-toolbar"
                      title={translate("Đặt lịch")}
                    >
                      {translate("Đặt lịch", { context: "navigation" })}
                    </div>
                  </Link>
                ) : (
                  <>
                    {window?.GlobalConfig?.Admin?.lop_hoc_pt_only &&
                    !window?.GlobalConfig?.Admin?.lop_hoc_pt_only_checkin ? (
                      <Link
                        noLinkClass
                        href="/login/"
                        className="page-toolbar-bottom__link active"
                      >
                        <div className="page-toolbar-bottom__link-inner">
                          <img src={iconBook} alt={translate("Đặt lịch")} />
                        </div>
                        <div
                          className="svg-toolbar"
                          style={{
                            height: "24px",
                          }}
                        ></div>
                        <div
                          className="label-toolbar"
                          title={translate("Đặt lịch")}
                        >
                          {translate("Đặt lịch", { context: "navigation" })}
                        </div>
                      </Link>
                    ) : (
                      <>
                        <Link
                          popoverOpen=".popover-book"
                          noLinkClass
                          className="page-toolbar-bottom__link active"
                        >
                          <div className="page-toolbar-bottom__link-inner">
                            <img src={iconBook} alt={translate("Đặt lịch")} />
                          </div>
                          <div
                            className="svg-toolbar"
                            style={{
                              height: "24px",
                            }}
                          ></div>
                          <div
                            className="label-toolbar"
                            title={translate("Đặt lịch")}
                          >
                            {translate("Đặt lịch", { context: "navigation" })}
                          </div>
                        </Link>
                        <Popover
                          className="popover-book"
                          style={{
                            width: "200px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              padding: "5px 0",
                              textAlign: "center",
                            }}
                          >
                            {!window?.GlobalConfig?.Admin?.lop_hoc_pt_only && (
                              <Link
                                noLinkClass
                                popoverClose
                                href="/schedule/"
                                style={{
                                  borderBottom: "1px solid #e8e8e8",
                                  padding: "12px 16px",
                                  color: "#000",
                                  fontSize: "15px",
                                }}
                              >
                                {translate("Đặt lịch dịch vụ")}
                              </Link>
                            )}
                            <Link
                              noLinkClass
                              popoverClose
                              href="/login/"
                              style={{
                                padding: "12px 16px",
                                color: "#000",
                                fontSize: "15px",
                              }}
                            >
                              {translate("Đặt lịch theo lớp")}
                            </Link>
                            {window?.GlobalConfig?.Admin
                              ?.lop_hoc_pt_only_checkin && (
                              <Link
                                noLinkClass
                                popoverClose
                                href="/login/"
                                style={{
                                  padding: "12px 16px",
                                  color: "#000",
                                  fontSize: "15px",
                                  borderTop: "1px solid #e8e8e8",
                                }}
                              >
                                Check In
                              </Link>
                            )}
                          </div>
                        </Popover>
                      </>
                    )}
                  </>
                )}
              </>
            )}

            <Link
              noLinkClass
              href="/maps/"
              className="page-toolbar-bottom__link js-toolbar-link"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="svg-toolbar"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z"
                />
              </svg>
              <div className="label-toolbar">{translate("Liên hệ")}</div>
            </Link>
            <Link
              noLinkClass
              href="/login/"
              className="page-toolbar-bottom__link js-toolbar-link"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="svg-toolbar"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
              <div className="label-toolbar">{translate("Tài khoản")}</div>
            </Link>
            {/* <div className="page-toolbar-indicator">
              <div className="page-toolbar-indicator__left"></div>
              <div className="page-toolbar-indicator__right"></div>
            </div> */}
          </React.Fragment>
        );
    }
  };

  render() {
    return (
      <div className="page-toolbar">
        <div
          className={`page-toolbar-bottom js-toolbar-bottom total-${this.checkTotal()}`}
          id="js-toolbar-bottom"
        >
          {this.menuToolbar()}
        </div>
      </div>
    );
  }
}
export default withLanguage(ToolBarCustom);
