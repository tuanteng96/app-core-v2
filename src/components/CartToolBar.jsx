import { withLanguage } from "../i18n/react";
import { translate } from "../i18n";
import React from "react";
import { Link } from "framework7-react";
import { getUser } from "../constants/user";
import { GrCart } from "react-icons/gr";
import { CartContext } from "../contexts/CartContext";

class CartToolBar extends React.Component {
  handleCart = () => {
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
      _this.$f7.views.main.router.navigate("/pay/");
    }
  };

  render() {
    const { countOrder } = this.context;
    if (countOrder < 1) return "";
    return (
      <Link
        noLinkClass
        className="icon-cart-toolbar"
        onClick={() => this.handleCart()}
      >
        <GrCart />
        {countOrder > 0 ? <span className="count">{countOrder}</span> : ""}
      </Link>
    );
  }
}
export default withLanguage(CartToolBar);

CartToolBar.contextType = CartContext;
