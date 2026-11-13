import { withLanguage } from "../../i18n/react";
import { getLanguage, translate } from "../../i18n";
import React, { Fragment, useState } from "react";
import { formatPriceVietnamese, checkSale } from "../../constants/format";
import {
  Page,
  Link,
  Toolbar,
  Navbar,
  Row,
  Col,
  Searchbar,
  Subnavbar,
} from "framework7-react";
import { getStockIDStorage, getUser } from "../../constants/user";
import ShopDataService from "./../../service/shop.service";
import ToolBarBottom from "../../components/ToolBarBottom";
import CategoriesList from "./components/CategoriesList/CategoriesList/CategoriesList";
import Skeleton from "react-loading-skeleton";
import PageNoData from "../../components/PageNoData";
import RenderTagsProd from "./components/RenderTagsProd";
import { TruncateLines } from "react-truncate-lines";
import clsx from "clsx";
import { toast } from "react-toastify";
import { toAbsoluteUrl } from "../../constants/assetPath";
import { debounce } from "lodash-es";
import { getCssVar, hexToLightColor } from "../../constants/helpers";
import { CartContext, useCart } from "../../contexts/CartContext";

const ButtonCart = ({ item, f7, f7router }) => {
  const [loading, setLoading] = useState(false);
  const { refetchCountOrder } = useCart();

  const orderSubmit = () => {
    const infoUser = getUser();
    const getStock = getStockIDStorage();
    if (!infoUser) {
      f7router.navigate("/login/");
      return false;
    } else {
      setLoading(true);
      const data = {
        order: {
          ID: 0,
          SenderID: infoUser.ID,
          Tinh: 5,
          Huyen: 37,
          MethodPayID: 1,
        },
        adds: [
          {
            ProdID: item.id,
            Qty: 1,
          },
        ],
        forceStockID: getStock,
      };
      ShopDataService.getUpdateOrder(data)
        .then((response) => {
          const { errors } = response.data.data;
          setLoading(false);
          if (response.data.success) {
            if (errors && errors.length > 0) {
              toast.error(errors.join(", "), {
                position: toast.POSITION.TOP_LEFT,
                autoClose: 1500,
              });
            } else {
              toast.success(
                translate("Thêm mặt hàng vào giỏ hàng thành công !"),
                {
                  position: toast.POSITION.TOP_LEFT,
                  autoClose: 3000,
                },
              );
              refetchCountOrder();
              // f7router.navigate("/pay/");
            }
          }
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  return (
    <div className="d--f jc--c ai--c">
      <div
        className={clsx(
          "cursor-pointer btn-shopping btn-shopping-sm overflow-hidden",
          loading && "loading",
        )}
        style={{
          color: "var(--ezs-color)",
          background: hexToLightColor(getCssVar("--ezs-color"), 85),
        }}
        onClick={orderSubmit}
      >
        {!loading && (
          <svg
            className="position-relative"
            xmlns="http://www.w3.org/2000/svg"
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx={8} cy={21} r={1} />
            <circle cx={19} cy={21} r={1} />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
        )}
      </div>
    </div>
  );
};

class ShopListProductPage extends React.Component {
  constructor() {
    super();
    this.state = {
      itemView: window?.GlobalConfig?.APP?.UIBase ? 16 : 8, // Số item hiển thị trên 1 Page
      arrCateList: [],
      Pi: 1,
      Count: 0,
      titlePage: "",
      showPreloader: false,
      allowInfinite: true,
      parentCateID: "",
      CateID: "",
      CateIDall: 662,
      currentId: 0,
      loading: false,
      keySearch: "",
      HistoryChangeCate: [794],
    };

    this.delayedCallback = debounce(this.inputCallback, 400);
  }

  getDataList = (ID, pi, ps, tag, keys) => {
    var $$ = this.Dom7;
    var container = $$(".page-content");
    container.scrollTop(0, 300);
    //ID Cate
    //Trang hiện tại
    //Số sản phẩm trên trang
    // Tag
    //keys Từ khóa tìm kiếm
    let stockid = getStockIDStorage();
    if (!stockid) {
      stockid = 0;
    }
    ShopDataService.getList(
      ID,
      pi,
      ps,
      tag,
      keys,
      stockid,
      this.state.currentId !== "hot" || this.$f7route.params.cateId !== "hot"
        ? ""
        : "3",
    )
      .then((response) => {
        const { lst, pcount, pi } = response.data.data;
        this.setState({
          arrCateList: lst,
          Pi: pi,
          Count: pcount,
          loading: false,
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };
  getTitleCate = (id) => {
    const CateID = id || this.$f7route.params.cateId;
    ShopDataService.getTitleCate(CateID)
      .then((response) => {
        const category = response.data.data[0];
        const titlePage = getLanguage() === "en" ? category.TitleSEO : category.Title;
        this.setState({
          titlePage: titlePage,
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };
  componentDidMount() {
    this.setState({
      loading: true,
    });
    this.$f7ready((f7) => {
      const parentCateID = this.$f7route.params.parentId;
      const CateID = this.$f7route.params.cateId;
      const itemView = this.state.itemView;
      this.setState({
        parentCateID: parentCateID,
        CateID: CateID,
        currentId: this.$f7route.params.cateId,
      });

      if (CateID === "hot") {
        this.setState({
          titlePage: translate("Hôm nay Sale gì ?"),
          isTag: "hot",
        });
        this.getDataList(CateID, "1", itemView, "hot", "");
      } else {
        this.getDataList(CateID, "1", itemView, "", "");
        this.getTitleCate();
      }
    });
  }
  loadMore = () => {
    const {
      arrCateList,
      Count,
      Pi,
      currentId,
      showPreloader,
      itemView,
      isTag,
      keySearch,
    } = this.state;
    if (Pi >= Count) {
      return false;
    }
    if (showPreloader) return false;
    this.setState({ showPreloader: true });
    const CateID = currentId || this.$f7route.params.cateId;
    let stockid = getStockIDStorage();
    stockid ? stockid : 0;

    const tag = isTag && !keySearch ? isTag : "";
    const keys = keySearch ? keySearch : "";

    ShopDataService.getList(
      CateID,
      Pi + 1,
      itemView,
      tag,
      keys,
      stockid,
      this.$f7route.params.cateId === "hot" ? "3" : "",
    )
      .then(({ data }) => {
        const { lst, pcount, pi } = data.data;
        const arrCateListNew = [...arrCateList, ...lst];
        this.setState({
          arrCateList: arrCateListNew,
          isLoading: false,
          Count: pcount,
          showPreloader: false,
          Pi: pi,
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  loadRefresh(done) {
    setTimeout(() => {
      const CateID = this.state.currentId || this.$f7route.params.cateId;
      const itemView = this.state.itemView;

      if (CateID === "hot") {
        this.setState({
          titlePage: translate("Hôm nay Sale gì ?"),
          isTag: "hot",
        });
        this.getDataList(CateID, "1", itemView, "hot", "");
      } else {
        this.getDataList(CateID, "1", itemView, "", this.state.keySearch);
        this.getTitleCate();
      }
      // this.setState({
      //   allowInfinite: true,
      //   showPreloader: true,
      // });
      done();
    }, 1000);
  }
  inputCallback = (value) => {
    const newCateId = this.state.currentId || 794;
    const key = value;
    const itemView = this.state.itemView;
    this.getDataList(newCateId, "1", itemView, "", key);
    this.setState({
      keySearch: value,
    });
  };
  handleInputSearch = (event) => {
    const key = event.target.value;
    event.persist();
    this.delayedCallback(key);
  };

  hideSearch = () => {
    const CateID = this.state.currentId || this.$f7route.params.cateId;
    const itemView = this.state.itemView;

    if (CateID === "hot") {
      this.getDataList(CateID, "1", itemView, "hot", "");
    } else {
      this.getDataList(CateID, "1", itemView, "", "");
    }
    this.setState({
      showPreloader: false,
      keySearch: "",
    });
  };

  changeCate = (cate, isAddHistory = true) => {
    let newHistoryChangeCate = this.state.HistoryChangeCate;
    if (isAddHistory) {
      // Chỉ push nếu khác ID cuối cùng
      if (newHistoryChangeCate[newHistoryChangeCate.length - 1] !== cate.ID) {
        newHistoryChangeCate.push(cate.ID);
      }
    } else {
      // BACK: bỏ item cuối
      newHistoryChangeCate.pop();
    }

    const itemView = this.state.itemView;
    this.setState({
      currentId: cate.ID,
      loading: true,
      Pi: 1,
      Count: 0,
      showPreloader: false,
      HistoryChangeCate: newHistoryChangeCate,
    });
    this.getDataList(cate.ID, "1", itemView, "", "");
    this.getTitleCate(cate.ID);
  };

  render() {
    const { arrCateList, CateID, currentId, loading, HistoryChangeCate } =
      this.state;

    const infoUser = getUser();

    return (
      <Page
        name="shop-List"
        infinite
        ptr
        infiniteDistance={50}
        infinitePreloader={this.state.showPreloader}
        onInfinite={() => this.loadMore()}
        onPtrRefresh={this.loadRefresh.bind(this)}
      >
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link
                onClick={() => {
                  let newHistoryChangeCate = [...HistoryChangeCate];
                  newHistoryChangeCate.pop(); // bỏ item hiện tại

                  if (newHistoryChangeCate.length > 0) {
                    this.changeCate(
                      {
                        ID: newHistoryChangeCate[
                          newHistoryChangeCate.length - 1
                        ],
                      },
                      false,
                    );
                  } else {
                    this.$f7router.back();
                  }
                }}
              >
                <i className="las la-angle-left"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">{this.state.titlePage}</span>
            </div>
            <div className="page-navbar__noti search d--f">
              <Link
                style={{
                  minWidth: "40px",
                  padding: "0",
                }}
                href={infoUser ? "/pay/" : "/login/"}
                className="w-40px icon-cart-toolbar"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  style={{
                    width: "22px",
                  }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
                  />
                </svg>
                {this.context?.countOrder > 0 ? (
                  <span
                    style={{
                      fontSize: "10px",
                    }}
                    className="count"
                  >
                    {this.context?.countOrder}
                  </span>
                ) : (
                  ""
                )}
              </Link>
              <Link
                style={{
                  minWidth: "38px",
                  width: "38px",
                }}
                searchbarEnable=".searchbar-product"
              >
                <i className="las la-search"></i>
              </Link>
            </div>
          </div>
          <Searchbar
            className="searchbar-product"
            expandable
            customSearch={true}
            disableButton={!this.$theme.aurora}
            placeholder={translate("Bạn cần tìm ?")}
            disableButtonText={translate("Đóng")}
            clearButton={true}
            onChange={this.handleInputSearch}
            onClickClear={() => this.hideSearch()}
            onClickDisable={() => this.hideSearch()}
          ></Searchbar>
          {this.$f7route.query?.subnav === "1" ||
          this.$f7route.params.cateId === "hot" ? (
            ""
          ) : (
            <Subnavbar className="subnavbar-prod">
              <CategoriesList
                id={CateID}
                currentId={currentId}
                changeCate={(cate) => this.changeCate(cate)}
              />
            </Subnavbar>
          )}
        </Navbar>
        <div
          className={clsx(
            "page-render page-render-shop p-0",
            window?.GlobalConfig?.APP?.UIBase ? "bg-white" : "no-bg",
          )}
        >
          <div
            className={clsx(
              "page-shop",
              window?.GlobalConfig?.APP?.UIBase ? "bg-white" : "no-bg p-15px",
            )}
          >
            <div className="page-shop__list">
              <Row>
                {!loading && (
                  <React.Fragment>
                    {arrCateList && arrCateList.length > 0 ? (
                      arrCateList.map((item, index) => (
                        <Fragment key={index}>
                          {window?.GlobalConfig?.APP?.UIBase ? (
                            <Col width="100">
                              <div
                                className="border-bottom d-flex"
                                style={{
                                  gap: "16px",
                                  padding: "16px",
                                }}
                              >
                                <div
                                  className="d--f ai--c jc--c"
                                  style={{
                                    width: "64px",
                                    height: "64px",
                                    background: "#f3f4f6",
                                    border: "1px solid #e5e7eb",
                                    borderRadius: "12px",
                                    color: "#9ca3af",
                                  }}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={28}
                                    height={28}
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="lucide lucide-package text-gray-400 stroke-[1.5]"
                                    aria-hidden="true"
                                  >
                                    <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
                                    <path d="M12 22V12" />
                                    <polyline points="3.29 7 12 12 20.71 7" />
                                    <path d="m7.5 4.27 9 5.15" />
                                  </svg>
                                </div>
                                <div className="page-shop__list-text h-auto ai--fs text-left py-0 f--1">
                                  <h3
                                    className="p-0"
                                    style={{
                                      fontSize: "15px",
                                    }}
                                  >
                                    <TruncateLines
                                      lines={2}
                                      ellipsis={<span>...</span>}
                                    >
                                      {item.title}
                                    </TruncateLines>
                                  </h3>
                                  <div
                                    className={
                                      "page-shop__list-price jc--fs " +
                                      (item.source.IsDisplayPrice !== 0 &&
                                      checkSale(
                                        item.source.SaleBegin,
                                        item.source.SaleEnd,
                                        item.pricesale,
                                      ) === true
                                        ? "sale"
                                        : "")
                                    }
                                  >
                                    {item.source.IsDisplayPrice === 0 ? (
                                      <span className="price">
                                        {translate("Liên hệ")}
                                      </span>
                                    ) : (
                                      <React.Fragment>
                                        <span className="price">
                                          <b>₫</b>
                                          {formatPriceVietnamese(item.price)}
                                        </span>
                                        <span className="price-sale">
                                          <b>₫</b>
                                          {formatPriceVietnamese(
                                            item.pricesale,
                                          )}
                                        </span>
                                      </React.Fragment>
                                    )}
                                  </div>
                                </div>
                                <ButtonCart
                                  item={item}
                                  f7={this.$f7}
                                  f7router={this.$f7router}
                                />
                              </div>
                            </Col>
                          ) : (
                            <Col width="50">
                              <a
                                href={"/shop/detail/" + item.id}
                                className="page-shop__list-item"
                              >
                                <div className="page-shop__list-img">
                                  <img
                                    src={toAbsoluteUrl(
                                      "/Upload/image/" + item.photo,
                                    )}
                                    alt={item.title}
                                  />
                                  <RenderTagsProd
                                    status={item?.source?.Status}
                                  />
                                </div>
                                <div className="page-shop__list-text">
                                  <h3>
                                    <TruncateLines
                                      lines={2}
                                      ellipsis={<span>...</span>}
                                    >
                                      {item.title}
                                    </TruncateLines>
                                  </h3>
                                  <div
                                    className={
                                      "page-shop__list-price " +
                                      (item.source.IsDisplayPrice !== 0 &&
                                      checkSale(
                                        item.source.SaleBegin,
                                        item.source.SaleEnd,
                                        item.pricesale,
                                      ) === true
                                        ? "sale"
                                        : "")
                                    }
                                  >
                                    {item.source.IsDisplayPrice === 0 ? (
                                      <span className="price">
                                        {translate("Liên hệ")}
                                      </span>
                                    ) : (
                                      <React.Fragment>
                                        <span className="price">
                                          <b>₫</b>
                                          {formatPriceVietnamese(item.price)}
                                        </span>
                                        <span className="price-sale">
                                          <b>₫</b>
                                          {formatPriceVietnamese(
                                            item.pricesale,
                                          )}
                                        </span>
                                      </React.Fragment>
                                    )}
                                  </div>
                                </div>
                              </a>
                            </Col>
                          )}
                        </Fragment>
                      ))
                    ) : (
                      <PageNoData text={translate("Không có dữ liêu")} />
                    )}
                  </React.Fragment>
                )}
                {loading &&
                  Array(6)
                    .fill()
                    .map((item, index) => (
                      <Col width="50" key={index}>
                        <a className="page-shop__list-item">
                          <div className="page-shop__list-img">
                            <Skeleton height={165} />
                          </div>
                          <div className="page-shop__list-text">
                            <h3>
                              <Skeleton width={125} />
                            </h3>
                            <div className={"page-shop__list-price sale"}>
                              <span className="price">
                                <Skeleton width={60} />
                              </span>
                              <span className="price-sale">
                                <Skeleton width={60} />
                              </span>
                            </div>
                          </div>
                        </a>
                      </Col>
                    ))}
              </Row>
            </div>
          </div>
        </div>
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
      </Page>
    );
  }
}
export default withLanguage(ShopListProductPage);

ShopListProductPage.contextType = CartContext;
