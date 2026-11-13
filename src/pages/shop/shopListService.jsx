import { withLanguage } from "../../i18n/react";
import { translate, getLanguage } from "../../i18n";
import React, { Fragment } from "react";
import { SERVER_APP } from "./../../constants/config";
import { formatPriceVietnamese, checkSale } from "../../constants/format";
import { getStockIDStorage, getUser } from "../../constants/user";
import {
  Page,
  Link,
  Toolbar,
  Navbar,
  Button,
  Searchbar,
  Subnavbar,
  f7,
} from "framework7-react";
import ShopDataService from "./../../service/shop.service";
import ReactHtmlParser from "react-html-parser";
import ToolBarBottom from "../../components/ToolBarBottom";
import SkeletonListService from "./components/Skeleton/SkeletonListService";
import CategoriesList from "./components/CategoriesList/CategoriesList/CategoriesList";
import ShopListServiceItem from "./shopListServiceItem";
import NoProduct from "../../assets/images/no-product.png";
import clsx from "clsx";
import axios from "axios";
import PickerDetail from "./components/PickerDetail";
import { toAbsoluteUrl } from "../../constants/assetPath";
import { debounce } from "lodash-es";
import { getCssVar, hexToLightColor } from "../../constants/helpers";
import { CartContext, useCart } from "../../contexts/CartContext";

const CancelToken = axios.CancelToken;
let cancel;

class ShopListServicePage extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      Pi: 1,
      Count: 0,
      sheetOpened: false,
      titlePage: "",
      arrService: [],
      arrSearch: [],
      isSearch: false,
      isLoading: false,
      CateID: "",
      currentId: 0,
      keySearch: "",
      idOpen: null,
      showPreloader: false,
      HistoryChangeCate: [795],
    };

    this.delayedCallback = debounce(this.inputCallback, 400);
  }
  getService = (id) => {
    if (cancel !== undefined) cancel();
    var $$ = this.Dom7;
    var container = $$(".page-content");
    container.scrollTop(0, 300);
    const { Pi } = this.state;
    const CateID = id || this.$f7route.params.cateId;
    let stockid = getStockIDStorage();
    stockid ? stockid : 0;
    this.setState({
      isLoading: true,
    });
    ShopDataService.getServiceParentCancel(
      CateID,
      stockid,
      Pi,
      window?.GlobalConfig?.APP?.UIBase ? 6 : 4,
      1,
      "",
      {
        cancelToken: new CancelToken((c) => (cancel = c)),
      },
    )
      .then(({ data }) => {
        const { lst, pcount, pi } = data;
        this.setState({
          arrService: lst,
          isLoading: false,
          Count: pcount,
          Pi: pi,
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
        const titlePage =
          getLanguage() === "en" ? category.TitleSEO : category.Title;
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
      CateID:
        (this.$f7route.query && this.$f7route.query.cateid) ||
        this.$f7route.params.cateId,
      currentId: this.$f7route.params.cateId,
    });

    this.timer = setTimeout(() => {
      if (this.$f7route.query && this.$f7route.query.ids) {
        this.setState((prevState) => ({ idOpen: this.$f7route.query.ids }));
      }
    }, 300);

    this.$f7ready((f7) => {
      this.getTitleCate();
      this.getService();
    });
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  inputCallback = (value) => {
    const { CateID, currentId } = this.state;
    const key = value;
    let stockid = getStockIDStorage();
    if (!stockid) {
      stockid = 0;
    }
    ShopDataService.getSearchService(key, currentId || CateID, stockid)
      .then((response) => {
        const arrSearch = response.data.data.lst;
        this.setState({
          arrSearch: arrSearch,
          isSearch: true,
          keySearch: key,
        });
      })
      .catch((e) => console.log(e));
  };

  handleInputSearch = (event) => {
    const key = event.target.value;
    event.persist();
    this.delayedCallback(key);
  };

  hideSearch = () => {
    this.setState({
      arrSearch: [],
      isSearch: false,
      keySearch: "",
    });
  };

  loadRefresh(done) {
    const self = this;
    const { CateID, currentId, keySearch, isSearch } = this.state;
    setTimeout(() => {
      this.setState({ idOpen: "", Pi: 1 });
      if (isSearch) {
        self.delayedCallback(keySearch);
      } else {
        self.getService(currentId || CateID);
      }
      done();
    }, 1000);
  }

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

    this.setState({
      loading: true,
      currentId: cate.ID,
      idOpen: "",
      Pi: 1,
      Count: 0,
      HistoryChangeCate: newHistoryChangeCate,
    });
    this.getService(cate.ID);
    this.getTitleCate(cate.ID);
  };

  loadMoreAsync = () => {
    const { arrService, Count, Pi, currentId, showPreloader, isSearch } =
      this.state;
    if (isSearch) return;
    if (Pi >= Count) {
      return false;
    }
    if (showPreloader) return false;
    this.setState({ showPreloader: true });
    const CateID = currentId || this.$f7route.params.cateId;
    let stockid = getStockIDStorage();
    stockid ? stockid : 0;

    ShopDataService.getServiceParent(
      CateID,
      stockid,
      Pi + 1,
      window?.GlobalConfig?.APP?.UIBase ? 6 : 4,
      1,
    )
      .then(({ data }) => {
        const { lst, pcount, pi } = data;
        const arrServiceNew = [...arrService, ...lst];
        this.setState({
          arrService: arrServiceNew,
          isLoading: false,
          Count: pcount,
          showPreloader: false,
          Pi: pi,
        });
      })
      .catch((e) => console.log(e));
  };

  render() {
    const {
      arrService,
      arrSearch,
      isSearch,
      isLoading,
      CateID,
      currentId,
      idOpen,
      showPreloader,
      HistoryChangeCate,
    } = this.state;

    const userInfo = getUser();

    return (
      <Page
        name="shop-List"
        onPageBeforeOut={this.onPageBeforeOut.bind(this)}
        onPageBeforeRemove={this.onPageBeforeRemove.bind(this)}
        ptr
        infinite
        infiniteDistance={50}
        infinitePreloader={showPreloader}
        onPtrRefresh={this.loadRefresh.bind(this)}
        onInfinite={() => this.loadMoreAsync()}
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
                href={userInfo ? "/pay/" : "/login/"}
                className="w-40px icon-cart-toolbar"
                style={{
                  minWidth: "40px",
                  padding: "0",
                }}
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
                    className="count"
                    style={{
                      fontSize: "10px",
                    }}
                  >
                    {this.context?.countOrder}
                  </span>
                ) : (
                  ""
                )}
              </Link>
              <Link
                searchbarEnable=".searchbar-product"
                style={{
                  minWidth: "38px",
                  width: "38px",
                }}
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
            placeholder={translate("Dịch vụ cần tìm ?")}
            disableButtonText={translate("Đóng")}
            clearButton={true}
            onChange={this.handleInputSearch}
            onClickClear={() => this.hideSearch()}
            onClickDisable={() => this.hideSearch()}
          ></Searchbar>
          <Subnavbar className="subnavbar-prod">
            <CategoriesList
              id={CateID}
              currentId={currentId}
              changeCate={(cate) => this.changeCate(cate)}
            />
          </Subnavbar>
        </Navbar>
        <div className="page-render p-0">
          {!isSearch && (
            <div className="page-shop page-shop-scroll p-15px">
              <div className="page-shop__service">
                {isLoading && <SkeletonListService />}
                {!isLoading && (
                  <div className="page-shop__service-list">
                    {arrService &&
                      arrService.map((item, index) => (
                        <Fragment key={index}>
                          {window?.GlobalConfig?.APP?.UIBase ? (
                            <PickerDetail item={item}>
                              {({ open }) => (
                                <div
                                  className="page-shop__service-item service-about"
                                  style={{
                                    borderRadius: "12px",
                                  }}
                                >
                                  <div
                                    className={clsx("d--f p-15px")}
                                    style={{
                                      gap: "15px",
                                    }}
                                    onClick={() => open()}
                                  >
                                    <div
                                      className="d--f jc--c ai--c"
                                      style={{
                                        color: "var(--ezs-color)",
                                        background: hexToLightColor(
                                          getCssVar("--ezs-color"),
                                          85,
                                        ),
                                        width: "35px",
                                        height: "35px",
                                        borderRadius: "100%",
                                      }}
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width={16}
                                        height={16}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="lucide lucide-sparkles"
                                        aria-hidden="true"
                                      >
                                        <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                                        <path d="M20 3v4" />
                                        <path d="M22 5h-4" />
                                        <path d="M4 17v2" />
                                        <path d="M5 18H3" />
                                      </svg>
                                    </div>
                                    <div
                                      className="f--1 fw-600 d--f ai--c"
                                      style={{
                                        color: "var(--ezs-color)",
                                        textTransform: "uppercase",
                                        fontSize: "15px",
                                      }}
                                    >
                                      {item.root.Title}
                                    </div>
                                    <div>
                                      <div
                                        className="text-white d--f ai--c px-12px fw-600"
                                        style={{
                                          background: "var(--ezs-color)",
                                          height: "30px",
                                          whiteSpace: "nowrap",
                                          borderRadius: "4px",
                                          textTransform: "uppercase",
                                          fontSize: "12px",
                                        }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          f7.views.main.router.navigate(
                                            userInfo
                                              ? `/schedule/?SelectedTitle=${item.root.Title}&SelectedId=${item.root.ID}`
                                              : "/login/",
                                          );
                                        }}
                                      >
                                        {translate("Đặt lịch")}
                                      </div>
                                    </div>
                                  </div>
                                  {window.GlobalConfig.APP.Prod
                                    .IsDetailOriginal &&
                                  (item.root.Desc !== "" ||
                                    item.root.Detail) ? (
                                    <div
                                      className="service-about__content"
                                      style={{
                                        borderBottom: "1px solid #ebedf2",
                                      }}
                                    >
                                      {item.root.Desc && (
                                        <div className="pb-15px">
                                          <div
                                            className="service-about__content-text no-before"
                                            style={{
                                              height: "45px",
                                              padding: "0 15px",
                                              fontStyle: "italic",
                                              color: "#475569",
                                            }}
                                          >
                                            {ReactHtmlParser(item.root.Desc)}
                                          </div>
                                        </div>
                                      )}
                                      {/* <PickerDetail item={item}>
                                    {({ open }) => (
                                      <Button
                                        fill
                                        className="show-more"
                                        onClick={open}
                                      >
                                        Chi tiết{" "}
                                        <i className="las la-angle-right"></i>
                                      </Button>
                                    )}
                                  </PickerDetail> */}
                                    </div>
                                  ) : (
                                    ""
                                  )}
                                  <ShopListServiceItem
                                    item={item}
                                    f7router={this.$f7router}
                                  />
                                </div>
                              )}
                            </PickerDetail>
                          ) : (
                            <div className="page-shop__service-item">
                              <div className="page-shop__service-item service-about">
                                <div
                                  className={clsx(
                                    "service-about__img",
                                    window?.GlobalConfig?.APP?.UIBase &&
                                      "d-none",
                                  )}
                                >
                                  <img
                                    onClick={() =>
                                      this.setState({ idOpen: item.root.ID })
                                    }
                                    src={toAbsoluteUrl(
                                      "/Upload/image/" + item.root.Thumbnail,
                                    )}
                                    alt={item.root.Title}
                                    onError={(e) => {
                                      e.target.src = NoProduct;
                                    }}
                                  />
                                  <Link
                                    href={
                                      userInfo
                                        ? `/schedule/?SelectedTitle=${item.root.Title}&SelectedId=${item.root.ID}`
                                        : "/login/"
                                    }
                                    className="_btn"
                                  >
                                    {translate("Đặt lịch ngay")}
                                  </Link>
                                </div>
                                <div
                                  className={clsx(
                                    "service-about__title",
                                    window?.GlobalConfig?.APP?.UIBase &&
                                      "pb-20px pr-80px",
                                  )}
                                  onClick={() =>
                                    this.setState({ idOpen: item.root.ID })
                                  }
                                >
                                  {item.root.Title}
                                  {window?.GlobalConfig?.APP?.UIBase ? (
                                    <Link
                                      href={
                                        userInfo
                                          ? `/schedule/?SelectedTitle=${item.root.Title}&SelectedId=${item.root.ID}`
                                          : "/login/"
                                      }
                                      className="_btn"
                                    >
                                      {translate("Đặt lịch")}
                                    </Link>
                                  ) : (
                                    ""
                                  )}
                                </div>
                                {window.GlobalConfig.APP.Prod
                                  .IsDetailOriginal &&
                                (item.root.Desc !== "" || item.root.Detail) ? (
                                  <div className="service-about__content">
                                    {item.root.Desc && (
                                      <div className="service-about__content-text">
                                        {ReactHtmlParser(item.root.Desc)}
                                      </div>
                                    )}
                                    <PickerDetail item={item}>
                                      {({ open }) => (
                                        <Button
                                          fill
                                          className="show-more"
                                          onClick={open}
                                        >
                                          {translate("Chi tiết")}{" "}
                                          <i className="las la-angle-right"></i>
                                        </Button>
                                      )}
                                    </PickerDetail>
                                    {/* <Sheet
                                    opened={Number(idOpen) === item.root.ID}
                                    className={`demo-sheet-${item.root.ID} sheet-detail`}
                                    style={{
                                      height: "auto",
                                      "--f7-sheet-bg-color": "#fff",
                                    }}
                                    //swipeToClose
                                    onSheetClosed={() => {
                                      this.setState({ idOpen: "" });
                                    }}
                                    backdrop
                                  >
                                    <Button
                                      sheetClose={`.demo-sheet-${item.root.ID}`}
                                      className="show-more"
                                    >
                                      <i className="las la-times"></i>
                                    </Button>
                                    <PageContent>
                                      <div className="page-shop__service-detail">
                                        <div className="title">
                                          <h4>{item.root.Title}</h4>
                                        </div>
                                        <div className="content">
                                          {ReactHtmlParser(item.root.Desc)}
                                          {ReactHtmlParser(
                                            this.fixedContentDomain(
                                              item.root.Detail
                                            )
                                          )}
                                        </div>
                                      </div>
                                    </PageContent>
                                  </Sheet> */}
                                  </div>
                                ) : (
                                  ""
                                )}
                                <ShopListServiceItem
                                  item={item}
                                  f7router={this.$f7router}
                                />
                              </div>
                            </div>
                          )}
                        </Fragment>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}
          {isSearch && (
            <div className="page-shop p-15px">
              <div className="page-shop__service">
                <div className="page-shop__service-list">
                  <div className="page-shop__service-item">
                    <div className="page-shop__service-item service-about">
                      <div className="service-about__list">
                        <ul>
                          {arrSearch &&
                            arrSearch.map((item) => (
                              <li key={item.id}>
                                <Link
                                  href={
                                    "/shop/detail/" + item.id + "?Type=Service"
                                  }
                                >
                                  <div className="title">{item.title}</div>
                                  <div
                                    className={
                                      "price " +
                                      (item.source.IsDisplayPrice !== 0 &&
                                      checkSale(
                                        item.source.SaleBegin,
                                        item.source.SaleEnd,
                                        item.source.PriceSale,
                                      ) === true
                                        ? "sale"
                                        : "")
                                    }
                                  >
                                    {item.source.IsDisplayPrice === 0 ? (
                                      <>
                                        {window?.GlobalConfig?.APP
                                          ?.ContactPrice ? (
                                          <span className="price-to">
                                            {translate("Liên hệ")}
                                          </span>
                                        ) : (
                                          <></>
                                        )}
                                      </>
                                    ) : (
                                      // <span className="price-to">Liên hệ</span>
                                      <React.Fragment>
                                        <span className="price-to">
                                          {formatPriceVietnamese(
                                            item.source.PriceProduct,
                                          )}
                                          <b>{translate("đ")}</b>
                                        </span>
                                        <span className="price-sale">
                                          {formatPriceVietnamese(
                                            item.source.PriceSale,
                                          )}
                                          <b>{translate("đ")}</b>
                                        </span>
                                      </React.Fragment>
                                    )}
                                  </div>
                                </Link>
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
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

  onPageBeforeOut() {
    const self = this;
    // Close opened sheets on page out
    self.$f7.sheet.close();
  }
  onPageBeforeRemove() {
    const self = this;
    // Destroy sheet modal when page removed
    if (self.sheet) self.sheet.destroy();
  }
}
export default withLanguage(ShopListServicePage);

ShopListServicePage.contextType = CartContext;
