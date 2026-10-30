import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { Fragment } from "react";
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
import PickerAlertCode from "../../components/Picker/PickerAlertCode";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.pickerAlertCodeRef = React.createRef();
    this.state = {
      vouchers: [],
      code: "",
      loading: false,
      copied: false,
    };
  }
  componentDidMount() {}

  onRecheck = () => {
    f7.dialog.preloader(translate("Đang thực hiện ..."));
    UserService.recheckVoucher(this.state.code).then((rs) => {
      let isExpired = false;

      if (rs?.data?.voucher?.EndDate) {
        isExpired = moment().isAfter(moment(rs?.data?.voucher?.EndDate));
      }

      if (
        rs?.data?.voucher?.MemberID > 0 &&
        rs?.data?.voucher?.VoucherMeta?.Perc !== 0 &&
        !isExpired
      ) {
        if (
          Number(rs?.data?.voucher?.MemberID) === -1 ||
          Number(rs?.data?.voucher?.MemberID) === getUser()?.ID
        ) {
          f7.dialog.close();
          toast.error(translate("Mã quà tặng không hợp lệ."));
          return;
        }
        UserService.getVoucherReCheck({
          Code: this.state.code,
          MemberID: rs?.data?.voucher?.MemberID,
          CrMemberID: getUser()?.ID,
        }).then((lst) => {
          f7.dialog.close();
          this.setState({
            code: "",
          });
          this.pickerAlertCodeRef.current?.open({
            Code: rs?.data?.voucher,
            Vcode: lst?.data?.vcard,
          });
        });
      } else {
        f7.dialog.close();
        toast.error(translate("Mã không hợp lệ hoặc đã hết hạn."));
      }
    });
  };

  render() {
    const { VoucherAll, loading, copied, contactMiniGame } = this.state;

    return (
      <Page name="voucher" ptr>
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link onClick={() => this.$f7router.back()}>
                <i className="las la-angle-left"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">{translate("Đổi mã quà tặng")}</span>
            </div>
          </div>
        </Navbar>

        <div className="page-render p-0 page-voucher">
          <div
            className="p-20px"
            style={{
              boxSizing: "border-box",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <div
              style={{
                backgroundColor: "#FFF2F4",
                border: "1px solid #FFE3E6",
                borderRadius: "24px",
                padding: "1.5rem",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "4rem",
                  height: "4rem",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(255,93,117,0.08)",
                  marginBottom: "1rem",
                }}
              >
                <svg
                  viewBox="0 0 100 100"
                  style={{ width: "2.5rem", height: "2.5rem" }}
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="25"
                    y="42"
                    width="50"
                    height="42"
                    rx="6"
                    fill="#F9C334"
                  />
                  <rect
                    x="21"
                    y="32"
                    width="58"
                    height="12"
                    rx="3"
                    fill="#FED85E"
                  />
                  <rect x="46" y="32" width="8" height="52" fill="#E13A3E" />
                  <rect x="21" y="36" width="58" height="4" fill="#E13A3E" />
                  <path
                    d="M50 32C42 22 34 24 36 29C38 34 46 32 50 32Z"
                    fill="#F44336"
                  />
                  <path
                    d="M50 32C58 22 66 24 64 29C62 34 54 32 50 32Z"
                    fill="#F44336"
                  />
                  <circle cx="50" cy="32" r="4.5" fill="#C62828" />
                </svg>
              </div>

              <h2
                style={{
                  color: "#E25151",
                  fontWeight: 800,
                  fontSize: "16px",
                  letterSpacing: "0.025em",
                  textTransform: "uppercase",
                  margin: "0 0 0.5rem 0",
                }}
              >{translate("KÍCH HOẠT KHO BÁU QUÀ TẶNG")}</h2>

              <p
                style={{
                  color: "#7D8590",
                  fontSize: "12px",
                  lineHeight: 1.625,
                  maxWidth: "270px",
                  fontWeight: 500,
                  margin: 0,
                }}
              >{translate("Nhập mã giới thiệu của bạn ngay để rinh ngay quà khủng!")}</p>
            </div>

            {}
            <div style={{ position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  top: "-9px",
                  left: "1.25rem",
                  zIndex: 10,
                  backgroundColor: "#FC6B7B",
                  color: "white",
                  fontSize: "9px",
                  fontWeight: 800,
                  padding: "0.125rem 0.625rem",
                  borderRadius: "6px",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >{translate("Mã quà tặng")}</div>

              <div
                style={{
                  backgroundColor: "white",
                  border: "1px solid #ECEFF3",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.01)",
                  position: "relative",
                  paddingTop: "10px",
                  borderRadius: "18px",
                }}
              >
                <span
                  style={{
                    fontSize: "1.125rem",
                    userSelect: "none",
                    lineHeight: 1,
                    position: "absolute",
                    left: "20px",
                    top: "24px",
                  }}
                >
                  🪄
                </span>

                <input
                  value={this.state.code}
                  onChange={(e) => {
                    this.setState({
                      code: e.target.value,
                    });
                  }}
                  type="text"
                  className="custom-input"
                  placeholder={translate("VUI LÒNG NHẬP MÃ VÀO ĐÂY...")}
                  style={{
                    width: "100%",
                    backgroundColor: "transparent",
                    outline: "none",
                    border: "none",
                    color: "#1e293b",
                    fontWeight: 700,
                    letterSpacing: "0.025em",
                    fontSize: "15px",
                    textTransform: "uppercase",
                    height: "50px",
                    padding: "15px 15px 15px 55px",
                  }}
                  autoComplete="off"
                />
              </div>
            </div>
            <button
              type="button"
              className="custom-btn"
              style={{
                width: "100%",
                padding: "1rem 0",
                borderRadius: "18px",
                color: "white",
                fontWeight: 800,
                fontSize: "14px",
                letterSpacing: "0.05em",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                boxShadow: "0 6px 20px rgba(254,87,112,0.25)",
                background:
                  "linear-gradient(to right, #FE5770, #FF7F4B, #FCB812)",
                transition: "transform 0.15s ease",
                border: "none",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
              onClick={this.onRecheck}
            >
              <span style={{ fontSize: "11px" }}>✨</span>
              <span>{translate("KHÁM PHÁ QUÀ TẶNG")}</span>
              <span style={{ fontSize: "11px" }}>✨</span>
            </button>
          </div>
        </div>
        <PickerAlertCode ref={this.pickerAlertCodeRef} />
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
      </Page>
    );
  }
});
