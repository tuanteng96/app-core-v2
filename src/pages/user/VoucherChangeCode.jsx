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
import "moment/locale/vi";
import clsx from "clsx";
import { toAbsoluteUrl } from "../../constants/assetPath";
import PickerAlertCode from "../../components/Picker/PickerAlertCode";
moment.locale("vi");

export default class extends React.Component {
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
    f7.dialog.preloader("Đang thực hiện ...");
    UserService.recheckVoucher(this.state.code).then((rs) => {
      if (rs?.data?.MemberID > 0 && rs?.data?.VoucherMeta?.Perc > 0) {
        UserService.getVoucherReCheck({
          Code: this.state.code,
          MemberID: rs?.data?.MemberID,
          CrMemberID: getUser()?.ID,
        }).then((lst) => {
          f7.dialog.close();
          this.setState({
            code: "",
          });
          this.pickerAlertCodeRef.current?.open({
            Code: rs?.data,
            Vcode: lst?.data?.vcard,
          });
        });
      } else {
        f7.dialog.close();
        toast.error("Mã không hợp lệ.");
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
              <span className="title">Đổi mã quà tặng</span>
            </div>
          </div>
        </Navbar>

        <div className="page-render p-0 page-voucher">
          <div className="p-15px">
            <div className="mb-12px">
              <input
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  height: "48px",
                  padding: "0 15px",
                  outline: "none",
                  border: 0,
                  fontSize: "15px",
                  borderRadius: "5px",
                }}
                placeholder="Nhập mã ..."
                value={this.state.code}
                onChange={(e) => {
                  this.setState({
                    code: e.target.value,
                  });
                }}
              />
            </div>
            <button
              onClick={this.onRecheck}
              style={{
                borderRadius: "25px",
              }}
              className="btn-login btn-me btn-no-image"
              type="button"
            >
              Thực hiện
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
}
