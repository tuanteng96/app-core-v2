import { withLanguage } from "../../i18n/react";
import { getLanguage, subscribeLanguage, translate } from "../../i18n";
import React from "react";
import { Page, Link, Toolbar, Navbar } from "framework7-react";
import AdvDataService from "../../service/adv.service";
import NotificationIcon from "../../components/NotificationIcon";
import ToolBarBottom from "../../components/ToolBarBottom";
import SelectStock from "../../components/SelectStock";
import ProductItemCategory from "./components/Product/ProductItemCategory";
import SkeletonItemCategory from "./components/Product/SkeletonItemCategory";
import CartToolBar from "../../components/CartToolBar";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.menuRequestId = 0;
    this.state = {
      arrCateAdv: [],
      isLoading: true,
      isOpenStock: false,
      showPreloader: false,
      isUI: window?.GlobalConfig?.APP?.Prod?.AppMuaHang || 0,
    };
  }

  componentDidMount() {
    this.unsubscribeLanguage = subscribeLanguage(this.getMenuShop);
    this.getMenuShop();
  }

  componentWillUnmount() {
    this.unsubscribeLanguage();
    this.menuRequestId++;
  }

  getMenuShop = () => {
    const requestId = ++this.menuRequestId;
    this.setState({ isLoading: true, arrCateAdv: [] });
    AdvDataService.getMenuShop(getLanguage() === "en" ? "APP.MUAHANG_EN" : "APP.MUAHANG")
      .then((response) => {
        if (requestId !== this.menuRequestId) return;
        const arrCateAdv = response.data.data;
        this.setState({
          arrCateAdv: arrCateAdv,
          isLoading: false,
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  openStock = () => {
    this.setState({
      isOpenStock: !this.state.isOpenStock,
    });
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
    }, 600);
  }

  render() {
    const { arrCateAdv, isLoading, isUI } = this.state;
    return (
      <Page
        name="shop"
        ptr
        infiniteDistance={50}
        infinitePreloader={this.state.showPreloader}
        onPtrRefresh={this.loadRefresh.bind(this)}
      >
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              {!window?.GlobalConfig?.APP?.khong_thay_doi_cs && (
                <Link onClick={() => this.openStock()}>
                  <i className="las la-map-marked-alt"></i>
                </Link>
              )}
            </div>
            <div className="page-navbar__title">
              <span className="title">{translate("Mua hàng")}</span>
            </div>
            {window?.GlobalConfig?.APP?.UIBase ? (
              <div className="page-navbar__cart">
                <CartToolBar />
              </div>
            ) : (
              <div className="page-navbar__noti noti">
                <NotificationIcon />
              </div>
            )}
          </div>
        </Navbar>
        <div className="page-render p-0">
          <div className="page-shop">
            <div className="page-shop__category">
              {!isLoading && (
                <ul>
                  {arrCateAdv &&
                    arrCateAdv.map((item, index) => (
                      <ProductItemCategory
                        key={index}
                        item={item}
                        isUI={isUI}
                        OpenStock={this.openStock}
                      />
                    ))}
                </ul>
              )}
              {isLoading && <SkeletonItemCategory />}
            </div>
          </div>
        </div>
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
        <SelectStock isOpenStock={this.state.isOpenStock} />
      </Page>
    );
  }
});
