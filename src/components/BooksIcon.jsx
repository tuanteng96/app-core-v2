import { withLanguage } from "../i18n/react";
import { translate } from "../i18n";
import React from "react";
import { Link } from "framework7-react";
import { IoCalendarOutline } from "react-icons/io5";
import { getUser } from "../constants/user";

class BooksIcon extends React.Component {
  constructor() {
    super();
    this.state = {
      countCart: 0,
    };
  }
  componentDidMount() {
  }
  handleNoti = () => {
    const _this = this;
    const infoUser = getUser();
    if (!infoUser) {
      _this.$f7.dialog.confirm(
        translate("Bạn vui lòng đăng nhập tài khoản để sử dụng chức năng ngày."),
        () => {
          _this.$f7.views.main.router.navigate("/login/");
        }
      );
    } else {
      _this.$f7.views.main.router.navigate("/manage-schedules/");
    }
  };
  render() {
    const { countCart } = this.state;
    return (
      <Link noLinkClass onClick={() => this.handleNoti()}>
        <IoCalendarOutline />
        {countCart > 0 ? <span className="count">{countCart}</span> : ""}
      </Link>
    );
  }
}
export default withLanguage(BooksIcon);
