import { withLanguage } from "../../i18n/react";
import { getLanguage, translate } from "../../i18n";
import React, { Fragment, useState } from "react";
import {
  Page,
  Link,
  Navbar,
  Toolbar,
  Tabs,
  Tab,
  Row,
  Col,
  Subnavbar,
  Sheet,
  Button,
  f7,
} from "framework7-react";
import UserService from "../../service/user.service";
import { getUser } from "../../constants/user";
import {
  formatDateSv,
  checkDateDiff,
  formatPriceVietnamese,
} from "../../constants/format";
import OutVoucher from "../../assets/images/outvoucher.svg";
import NotificationIcon from "../../components/NotificationIcon";
import ToolBarBottom from "../../components/ToolBarBottom";
import Skeleton from "react-loading-skeleton";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { toast } from "react-toastify";

import moment from "moment";
import clsx from "clsx";
import { toAbsoluteUrl } from "../../constants/assetPath";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";

function copyText(text) {
  // Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }

  // Fallback cho iOS / Android WebView
  return new Promise((resolve, reject) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;

    textarea.style.position = "fixed";
    textarea.style.left = "-999999px";
    textarea.style.top = "-999999px";

    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    try {
      document.execCommand("copy");
      resolve();
    } catch (e) {
      reject(e);
    } finally {
      document.body.removeChild(textarea);
    }
  });
}

const containerStyle = {
  position: "relative",
  display: "flex",
  justifyContent: "center",
  padding: "1.25rem 1rem", // py-5 px-4
  fontSize: "1.25rem", // text-xl
  fontWeight: 600, // font-semibold
  textAlign: "center",
};

const iconContainerLeft = {
  position: "absolute",
  top: 0,
  left: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "3rem", // w-12
  height: "100%", // h-full
  cursor: "pointer",
};

const iconContainerRight = {
  ...iconContainerLeft,
  left: "auto",
  right: 0,
};

const svgStyle = {
  width: "1.5rem", // w-6
  height: "1.5rem",
};

function PickerView({ children, data }) {
  let [visible, setVisible] = useState(false);

  return (
    <>
      {children({
        open: () => setVisible(true),
      })}
      {createPortal(
        <AnimatePresence>
          {visible && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: "fixed",
                  inset: 0,
                  background: "#000",
                  zIndex: 10000,
                }}
                onClick={() => setVisible(false)}
              />
              <motion.div
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%", opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                style={{
                  position: "fixed",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "#fff",
                  borderTopLeftRadius: "20px",
                  borderTopRightRadius: "20px",
                  zIndex: 10001,
                }}
              >
                <div
                  className="position-relative bg-white"
                  style={{
                    borderTopRightRadius: "20px",
                    borderTopLeftRadius: "20px",
                  }}
                >
                  <div style={containerStyle}>{translate("Chính sách & Điều khoản")}</div>
                  <div
                    className="px-15px"
                    style={{
                      maxHeight: "65vh",
                      overflow: "auto",
                    }}
                  >
                    {data}
                  </div>
                  <div className="p-15px" style={{ gap: "12px" }}>
                    <div
                      style={{
                        background: "#e3e3e3",
                        height: "48px",
                        borderRadius: "24px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "600",
                      }}
                      onClick={() => setVisible(false)}
                    >{translate("Đóng")}</div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.getElementById("framework7-root"),
      )}
    </>
  );
}

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      loading: false,
      Items: [],
      MyCodes: [],
    };
  }
  componentDidMount() {
    this.getVoucherAff();
  }
  getVoucherAff = (callback) => {
    const infoUser = getUser();
    if (!infoUser) return false;
    const memberid = infoUser.ID;

    this.setState({ loading: true });
    UserService.getVoucherAff({
      From: moment().format("YYYY-MM-DD"),
      To: null,
      MemberID: memberid,
    })
      .then(({ data }) => {
        if (data) {
          let MyCodes = data
            ? data.filter((x) => Number(x.MemberID) === memberid)
            : [];

          const myTitles = new Set(MyCodes.map((x) => x.Title));

          let Items = data
            ? data
                .filter((x) => Number(x.MemberID) === -1)
                .filter((x) => !myTitles.has(x.Code))
            : [];

          this.setState({
            Items,
            MyCodes,
            loading: false,
          });
        } else {
          this.setState({ loading: false });
        }

        callback && callback();
      })
      .catch((e) => {
        this.setState({ loading: false });
        console.log(e);
      });
  };

  onRegisterCode = async (rowData) => {
    f7.dialog.confirm(
      translate("Bạn có chắc chắn muốn đăng ký mã này không ?"),
      translate("Xác nhận đăng ký"),
      async () => {
        f7.dialog.preloader(translate("Đang đăng ký mã..."));

        const infoUser = getUser();
        if (!infoUser) return false;
        const memberid = infoUser.ID;

        let rs = await UserService.addDupVoucher({
          MemberID: memberid,
          ID: rowData?.ID,
          Title: rowData?.Code,
        });

        if (rs?.data?.to) {
          this.getVoucherAff(() => {
            f7.dialog.close();
            toast.success(translate("Đăng ký mã thành công!"));

            f7.dialog
              .create({
                title: translate("Mã chia sẻ: {{value0}}", { value0: rs?.data?.to?.Code }),
                buttons: [
                  {
                    text: "Copy",
                    onClick: async () => {
                      try {
                        await copyText(rs?.data?.to?.Code);

                        toast.success(translate("Đã Copy!"), {
                          position: toast.POSITION.TOP_LEFT,
                          autoClose: 1000,
                        });
                      } catch (e) {
                        toast.error(translate("Không thể copy mã."));
                      }
                    },
                  },
                  {
                    text: translate("Đóng"),
                  },
                ],
              })
              .open();
          });
        } else {
          f7.dialog.close();
          toast.error(rs?.data?.error || translate("Đăng ký mã thất bại!"));
        }
      },
    );
  };

  loadMore(done) {
    const self = this;
    setTimeout(() => {
      self.getVoucherAff();
      done();
    }, 1000);
  }

  render() {
    let { loading, Items, MyCodes } = this.state;

    return (
      <Page name="voucher" ptr onPtrRefresh={this.loadMore.bind(this)}>
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link onClick={() => this.$f7router.back()}>
                <i className="las la-angle-left"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">{translate("Chương trình AFFILIATE")}</span>
            </div>
          </div>
        </Navbar>

        <div
          className="page-render page-voucher"
          style={{ background: "#f8fafc" }}
        >
          {window?.GlobalConfig?.APP?.[getLanguage() === "en" ? "quy_dinh_aff_en" : "quy_dinh_aff"] && (
            <PickerView data={window?.GlobalConfig?.APP?.[getLanguage() === "en" ? "quy_dinh_aff_en" : "quy_dinh_aff"]}>
              {({ open }) => (
                <div className="text-center text-primary fw-600 mb-20px mt-8px text-underline" onClick={open}>{translate("Chính sách & Điều khoản chương trình")}</div>
              )}
            </PickerView>
          )}

          <div
            style={{
              backgroundColor: "rgb(238 242 255 / 0.7)",
              padding: "1rem",
              textAlign: "center",
              border: "1px solid rgb(224 231 255 / 0.5)",
              borderRadius: "1rem",
              lineHeight: "23px",
              fontWeight: 500,
            }}
          >{translate("Để tham gia, bạn hãy đăng ký mã voucher để bắt đầu chia sẻ")}</div>

          {Items && Items.length > 0 && (
            <div
              className="mt-15px"
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 24,
                padding: 14,
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingLeft: 4,
                  paddingRight: 4,
                  paddingBottom: 4,
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#94a3b8",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >{translate("Danh sách mã đề xuất")}</span>
                <span
                  style={{
                    fontSize: 10,
                    color: "#4f46e5",
                    fontWeight: 600,
                    backgroundColor: "#eef2ff",
                    padding: "2px 8px",
                    borderRadius: 9999,
                  }}
                >{translate("Có sẵn ")}{Items?.length}{translate(" mã")}</span>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {Items.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      position: "relative",
                      backgroundColor: "rgba(248,250,252,0.5)",
                      border: "1px solid #f1f5f9",
                      borderRadius: 16,
                      padding: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      overflow: "hidden",
                      transition: "all 300ms",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: 4,
                        backgroundColor: "#6366f1",
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        paddingLeft: 6,
                        zIndex: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          backgroundColor: "#eef2ff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#4f46e5",
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={24}
                          height={24}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          data-lucide="percent"
                          aria-hidden="true"
                          style={{ width: 20, height: 20 }}
                        >
                          <line x1={19} x2={5} y1={5} y2={19} />
                          <circle cx="6.5" cy="6.5" r="2.5" />
                          <circle cx="17.5" cy="17.5" r="2.5" />
                        </svg>
                      </div>
                      <div>
                        <h5
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: "#1e293b",
                            margin: 0,
                          }}
                        >{translate("Người sử dụng:")}{" "}
                          {item?.ValueType === 2 ? translate("Đồng giá") : translate("Giảm tối đa")}{" "}
                          {item?.Discount > 100
                            ? formatPriceVietnamese(item?.Discount)
                            : `${item?.Discount}%`}
                        </h5>
                        <p
                          style={{
                            fontSize: 11,
                            color: "#64748b",
                            margin: "2px 0 0 0",
                          }}
                        >{translate("Hoa hồng nhận:")}{" "}
                          <strong style={{ color: "#1e293b", fontWeight: 600 }}>
                            {item?.VoucherMeta?.Perc < 0
                              ? translate("Tích điểm")
                              : `${item?.VoucherMeta?.Perc > 100 ? formatPriceVietnamese(item?.VoucherMeta?.Perc) : `${item?.VoucherMeta?.Perc}%`}`}
                          </strong>
                        </p>
                        <Button
                          sheetOpen={`.demo-sheet2-${item.ID}`}
                          style={{
                            fontSize: 10,
                            color: "#059669",
                            fontWeight: 600,
                            marginTop: 2,
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            background: "transparent",
                            border: 0,
                            padding: 0,
                            cursor: "pointer",
                            justifyContent: "start",
                          }}
                        >{translate("Chi tiết")}{" "}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={24}
                            height={24}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            data-lucide="chevron-right"
                            aria-hidden="true"
                            style={{ width: 12, height: 12 }}
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </Button>

                        <Sheet
                          className={`sheet-swipe-product sheet-swipe-voucher sheet-swipe-service demo-sheet2-${item.ID}`}
                          style={{
                            height: "auto",
                            "--f7-sheet-bg-color": "#fff",
                          }}
                          swipeToClose
                          swipeToStep
                          backdrop
                        >
                          <div className="sheet-modal-swipe-step">
                            <div className="sheet-modal-swipe__close"></div>
                            <div className="sheet-swipe-product__content sheet-swipe-service__content">
                              <div className="sheet-pay-head sheet-service-header">
                                <div className="title">
                                  <b>{item.Code}</b>
                                </div>
                              </div>
                              <div className="sheet-service-lst">
                                <div className="sheet-service-lst__item">
                                  <div className="item-sub">
                                    <div className="item-sub__box">
                                      <h5>{translate("Bắt đầu - Kết thúc")}</h5>
                                      <div className="price">
                                        {item?.EndDate === null
                                          ? translate("Không giới hạn")
                                          : `${moment(item?.BeginDate).format(
                                              "HH:mm DD/MM/YYYY",
                                            )} - ${moment(item?.EndDate).format(
                                              "HH:mm DD/MM/YYYY",
                                            )}`}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="item-sub">
                                    <div className="item-sub__box">
                                      <h5>
                                        {item?.ValueType === 2
                                          ? translate("Đồng giá")
                                          : translate("Giá trị giảm giá")}
                                      </h5>
                                      <div className="price">
                                        {item?.ValueType === 2 ? (
                                          <>
                                            {formatPriceVietnamese(
                                              item.Discount,
                                            )}{" "}
                                            VND
                                          </>
                                        ) : (
                                          <>
                                            {item?.Discount > 100
                                              ? `${formatPriceVietnamese(
                                                  item?.Discount,
                                                )} VND`
                                              : `${item?.Discount}%`}
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="item-sub">
                                    <div className="item-sub__box">
                                      <h5>{translate("Số lần sử dụng tối đa")}</h5>
                                      <div className="price">
                                        {item?.MemberUseMax === -1
                                          ? translate("Không giới hạn")
                                          : item?.MemberUseMax}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="item-sub">
                                    <div className="item-sub__box">
                                      <h5>{translate("Giới hạn SL trên mỗi SP-DV / Giới hạn SL SP-DV trên cả đơn hàng")}</h5>
                                      <div className="price">
                                        {item?.OrderItemQtyMax ||
                                          translate("Không giới hạn")}
                                        <span style={{ padding: "0 3px" }}>
                                          /
                                        </span>
                                        {item?.OrderQtyMax || translate("Không giới hạn")}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="item-sub">
                                    <div className="item-sub__box">
                                      <h5>{translate("Điều kiện áp dụng")}</h5>
                                      <div className="price cates">
                                        {item.Apply === "NG"
                                          ? translate("Không áp dụng kèm chương trình ưu đãi.")
                                          : translate("Áp dụng kèm chương trình ưu đãi.")}
                                        {item.ForCatesText && (
                                          <div>{translate("Nhóm :")}{" "}
                                            <span>{item.ForCatesText}</span>
                                          </div>
                                        )}
                                        {item.ForProdsText && (
                                          <div>{translate("Sản phẩm lẻ :")}{" "}
                                            <span>{item.ForProdsText}</span>
                                          </div>
                                        )}

                                        {item.MemberGroup?.Title && (
                                          <div>{translate("Nhóm khách hàng :")}{" "}
                                            <span>
                                              {item.MemberGroup?.Title}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {item.VoucherMeta?.Perc !== 0 && (
                                    <div className="item-sub">
                                      <div className="item-sub__box">
                                        <h5>{translate("Hoa hồng giới thiệu")}</h5>
                                        <div className="price">
                                          {item.VoucherMeta?.Perc < 0 ? (
                                            <>{translate("Tích điểm")}</>
                                          ) : (
                                            <>
                                              {item.VoucherMeta?.Perc > 100
                                                ? `${formatPriceVietnamese(
                                                    item.VoucherMeta?.Perc,
                                                  )}`
                                                : `${item.VoucherMeta?.Perc}%`}
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                  {item?.Desc && (
                                    <div className="item-sub">
                                      <div className="item-sub__box">
                                        <h5>{translate("Mô tả")}</h5>
                                        <div
                                          className="price"
                                          dangerouslySetInnerHTML={{
                                            __html: item?.Desc.replaceAll(
                                              "\n",
                                              "<br />",
                                            ),
                                          }}
                                        ></div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </Sheet>
                      </div>
                    </div>
                    <div style={{ zIndex: 10, flexShrink: 0 }}>
                      <button
                        style={{
                          backgroundColor: "#4f46e5",
                          color: "#ffffff",
                          fontWeight: 700,
                          fontSize: 10,
                          padding: "10px 14px",
                          borderRadius: 12,
                          border: 0,
                          transition: "all 150ms",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          this.onRegisterCode(item);
                        }}
                      >{translate("ĐĂNG KÝ MÃ")}</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {MyCodes && MyCodes.length > 0 && (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  margin: "24px 0",
                }}
              >
                <div
                  style={{
                    flexGrow: 1,
                    borderTop: "1px solid rgb(226 232 240)",
                  }}
                />
                <span
                  style={{
                    padding: "0 14px",
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: "rgb(148 163 184)",
                    textTransform: "uppercase",
                  }}
                >{translate("MÃ CHIA SẺ CỦA BẠN")}</span>
                <div
                  style={{
                    flexGrow: 1,
                    borderTop: "1px solid rgb(226 232 240)",
                  }}
                />
              </div>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 15 }}
              >
                {MyCodes.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      position: "relative",
                      background: "#fff",
                      border: "1px solid rgb(226 232 240)",
                      borderRadius: 16,
                      padding: 16,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                      overflow: "hidden",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: 6,
                        background: "rgb(245 158 11)",
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        paddingLeft: 8,
                        zIndex: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          background: "rgb(255 251 235)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1px solid rgb(254 243 199)",
                          color: "rgb(217 119 6)",
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          style={{ width: 22, height: 22 }}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                          <path d="M13 5v2" />
                          <path d="M13 17v2" />
                          <path d="M13 11v2" />
                        </svg>
                      </div>
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <h5
                            style={{
                              margin: 0,
                              fontSize: 16,
                              fontWeight: 800,
                              color: "rgb(15 23 42)",
                              letterSpacing: "0.025em",
                            }}
                          >
                            {item?.Code}
                          </h5>
                          <span
                            style={{
                              fontSize: 9,
                              fontWeight: 700,
                              color: "rgb(180 83 9)",
                              background: "rgb(254 243 199)",
                              padding: "2px 6px",
                              borderRadius: 4,
                            }}
                          >
                            {item?.ValueType === 2 ? translate("Đồng giá") : translate("Giảm tối đa")}{" "}
                            {item?.Discount > 100
                              ? formatPriceVietnamese(item?.Discount)
                              : `${item?.Discount}%`}
                          </span>
                        </div>
                        <p
                          style={{
                            margin: "2px 0 0",
                            fontSize: 11,
                            color: "rgb(100 116 139)",
                          }}
                        >{translate("Hoa hồng giới thiệu:")}{item.VoucherMeta?.Perc < 0 ? (
                            <>{translate("Tích điểm")}</>
                          ) : (
                            <>
                              {item.VoucherMeta?.Perc > 100
                                ? `${formatPriceVietnamese(
                                    item.VoucherMeta?.Perc,
                                  )}`
                                : `${item.VoucherMeta?.Perc}%`}
                            </>
                          )}
                        </p>
                        <Button
                          style={{
                            marginTop: 4,
                            padding: 0,
                            border: 0,
                            background: "transparent",
                            fontSize: 10,
                            color: "rgb(5 150 105)",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            cursor: "pointer",
                            justifyContent: "start",
                          }}
                          sheetOpen={`.demo-sheet2-${item.ID}`}
                        >{translate("Chi tiết mã ưu đãi")}<svg
                            xmlns="http://www.w3.org/2000/svg"
                            style={{ width: 14, height: 14 }}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </Button>
                      </div>
                    </div>
                    <div style={{ zIndex: 10 }}>
                      <CopyToClipboard
                        text={item?.Code}
                        onCopy={() => {
                          toast.success(translate("Đã Copy !"), {
                            position: toast.POSITION.TOP_LEFT,
                            autoClose: 1000,
                          });
                        }}
                      >
                        <button
                          style={{
                            background: "rgb(15 23 42)",
                            color: "#fff",
                            fontWeight: 700,
                            fontSize: 12,
                            padding: "10px 16px",
                            borderRadius: 12,
                            border: 0,
                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            cursor: "pointer",
                          }}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            style={{ width: 14, height: 14 }}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect
                              width={14}
                              height={14}
                              x={8}
                              y={8}
                              rx={2}
                              ry={2}
                            />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                          <span>COPY</span>
                        </button>
                      </CopyToClipboard>
                    </div>

                    <Sheet
                      className={`sheet-swipe-product sheet-swipe-voucher sheet-swipe-service demo-sheet2-${item.ID}`}
                      style={{
                        height: "auto",
                        "--f7-sheet-bg-color": "#fff",
                      }}
                      swipeToClose
                      swipeToStep
                      backdrop
                    >
                      <div className="sheet-modal-swipe-step">
                        <div className="sheet-modal-swipe__close"></div>
                        <div className="sheet-swipe-product__content sheet-swipe-service__content">
                          <div className="sheet-pay-head sheet-service-header">
                            <div className="title">
                              <b>{item.Code}</b>
                            </div>
                          </div>
                          <div className="sheet-service-lst">
                            <div className="sheet-service-lst__item">
                              <div className="item-sub">
                                <div className="item-sub__box">
                                  <h5>{translate("Bắt đầu - Kết thúc")}</h5>
                                  <div className="price">
                                    {item?.EndDate === null
                                      ? translate("Không giới hạn")
                                      : `${moment(item?.BeginDate).format(
                                          "HH:mm DD/MM/YYYY",
                                        )} - ${moment(item?.EndDate).format(
                                          "HH:mm DD/MM/YYYY",
                                        )}`}
                                  </div>
                                </div>
                              </div>
                              <div className="item-sub">
                                <div className="item-sub__box">
                                  <h5>
                                    {item?.ValueType === 2
                                      ? translate("Đồng giá")
                                      : translate("Giá trị giảm giá")}
                                  </h5>
                                  <div className="price">
                                    {item?.ValueType === 2 ? (
                                      <>
                                        {formatPriceVietnamese(item.Discount)}{" "}
                                        VND
                                      </>
                                    ) : (
                                      <>
                                        {item?.Discount > 100
                                          ? `${formatPriceVietnamese(
                                              item?.Discount,
                                            )} VND`
                                          : `${item?.Discount}%`}
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="item-sub">
                                <div className="item-sub__box">
                                  <h5>{translate("Số lần sử dụng tối đa")}</h5>
                                  <div className="price">
                                    {item?.MemberUseMax === -1
                                      ? translate("Không giới hạn")
                                      : item?.MemberUseMax}
                                  </div>
                                </div>
                              </div>
                              <div className="item-sub">
                                <div className="item-sub__box">
                                  <h5>{translate("Giới hạn SL trên mỗi SP-DV / Giới hạn SL SP-DV trên cả đơn hàng")}</h5>
                                  <div className="price">
                                    {item?.OrderItemQtyMax || translate("Không giới hạn")}
                                    <span style={{ padding: "0 3px" }}>/</span>
                                    {item?.OrderQtyMax || translate("Không giới hạn")}
                                  </div>
                                </div>
                              </div>

                              <div className="item-sub">
                                <div className="item-sub__box">
                                  <h5>{translate("Điều kiện áp dụng")}</h5>
                                  <div className="price cates">
                                    {item.Apply === "NG"
                                      ? translate("Không áp dụng kèm chương trình ưu đãi.")
                                      : translate("Áp dụng kèm chương trình ưu đãi.")}
                                    {item.ForCatesText && (
                                      <div>{translate("Nhóm : ")}<span>{item.ForCatesText}</span>
                                      </div>
                                    )}
                                    {item.ForProdsText && (
                                      <div>{translate("Sản phẩm lẻ :")}{" "}
                                        <span>{item.ForProdsText}</span>
                                      </div>
                                    )}

                                    {item.MemberGroup?.Title && (
                                      <div>{translate("Nhóm khách hàng :")}{" "}
                                        <span>{item.MemberGroup?.Title}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {item.VoucherMeta?.Perc !== 0 && (
                                <div className="item-sub">
                                  <div className="item-sub__box">
                                    <h5>{translate("Hoa hồng giới thiệu")}</h5>
                                    <div className="price">
                                      {item.VoucherMeta?.Perc < 0 ? (
                                        <>{translate("Tích điểm")}</>
                                      ) : (
                                        <>
                                          {item.VoucherMeta?.Perc > 100
                                            ? `${formatPriceVietnamese(
                                                item.VoucherMeta?.Perc,
                                              )}`
                                            : `${item.VoucherMeta?.Perc}%`}
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                              {item?.Desc && (
                                <div className="item-sub">
                                  <div className="item-sub__box">
                                    <h5>{translate("Mô tả")}</h5>
                                    <div
                                      className="price"
                                      dangerouslySetInnerHTML={{
                                        __html: item?.Desc.replaceAll(
                                          "\n",
                                          "<br />",
                                        ),
                                      }}
                                    ></div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Sheet>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
      </Page>
    );
  }
});
