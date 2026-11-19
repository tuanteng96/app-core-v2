import { withLanguage } from "../../i18n/react";
import { getLanguage, translate } from "../../i18n";
import React from "react";
import { Page, Navbar } from "framework7-react";
import PageNoData from "../../components/PageNoData";
import UserService from "../../service/user.service";
import { getUser } from "../../constants/user";
import moment from "moment";
import RewardStar from "./components/RewardStar";
import { getStarExchangeConfig, getStarExchangeHistory } from "./starExchange";

export default withLanguage(
  class extends React.Component {
    constructor() {
      super();
      this.state = {
        isLoading: true,
        items: [],
        TotalPoint: 0,
        filter: {
          StockID: "",
          DateStart: "",
          DateEnd: "",
          Pi: 1,
          Ps: 10,
          Order: "ID desc",
          MemberID: "",
        },
        showPreloader: false,
      };
    }
    componentDidMount() {
      if (this.isStarHistory) {
        this.getStarHistory();
        return;
      }
      const member = getUser();
      if (!member) return false;
      const memberid = member.ID;
      let newFilter = {
        StockID: "",
        DateStart: "",
        DateEnd: "",
        Pi: 1,
        Ps: 10,
        Order: "ID desc",
        MemberID: memberid,
      };
      this.getPoints(newFilter);
    }

    get isStarHistory() {
      return this.$f7route?.query?.Sao === "1";
    }

    getStarHistory = async () => {
      this.setState({ isLoading: true, starHistoryError: false });
      try {
        const member = getUser();
        if (!member) return;
        const starExchange =
          this.props.starExchange || (await getStarExchangeConfig(member.ID));
        const { history } = await getStarExchangeHistory(starExchange);
        this.setState({ items: history });
      } catch (error) {
        console.log(error);
        this.setState({ starHistoryError: true });
      } finally {
        this.setState({ isLoading: false });
      }
    };

    getPoints = (filters) => {
      UserService.getPoints({ ...filters, Sao: "0" })
        .then(({ data }) => {
          let newItems = [...this.state.items, ...(data?.lst || [])];
          this.setState({
            isLoading: false,
            items: [
              ...new Map(newItems.map((item) => [item["ID"], item])).values(),
            ],
            filter: filters,
            Total: data?.Total,
            showPreloader: false,
            TotalPoint: data?.TotalPoint,
          });
        })
        .catch((er) => console.log(er));
    };

    loadRefresh(done) {
      if (this.isStarHistory) {
        this.getStarHistory().finally(done);
        return;
      }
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

    loadMore = () => {
      let { filter, items, Total, showPreloader } = this.state;
      if (showPreloader) return false;
      if (items.length >= Total) return false;
      let newFilters = {
        ...filter,
        Pi: filter.Pi + 1,
      };
      this.setState({
        showPreloader: true,
      });
      this.getPoints(newFilters);
    };

    render() {
      const { items, isLoading, showPreloader, starHistoryError } = this.state;
      const isStarHistory = this.isStarHistory;
      const starFormat = isStarHistory
        ? new Intl.NumberFormat(getLanguage(), { maximumFractionDigits: 8 })
        : null;
      return (
        <Page
          bgColor="white"
          name="point"
          ptr
          infinite={!isStarHistory}
          infiniteDistance={50}
          infinitePreloader={showPreloader}
          onInfinite={() => this.loadMore()}
          onPtrRefresh={this.loadRefresh.bind(this)}
          noToolbar
        >
          <Navbar>
            <div className="page-navbar">
              <div className="page-navbar__back">
                <a
                  href="#"
                  className="link back"
                  aria-label={translate("Quay lại")}
                >
                  <i className="las la-angle-left" aria-hidden="true"></i>
                </a>
              </div>
              <div className="page-navbar__title">
                <span className="title">
                  {translate(
                    isStarHistory ? "Lịch sử đổi sao" : "Lịch sử đổi điểm",
                  )}
                </span>
              </div>
            </div>
          </Navbar>
          {isStarHistory && isLoading && (
            <div className="p-15px text-center" role="status">
              {translate("Đang tải")}…
            </div>
          )}
          <div aria-busy={isLoading}>
            {starHistoryError && (
              <div className="p-15px text-center">
                <div role="alert">{translate("Xảy ra lỗi. Vui lòng thử lại")}</div>
                <button
                  type="button"
                  className="button mt-10px"
                  onClick={this.getStarHistory}
                >
                  {translate("Thử lại")}
                </button>
              </div>
            )}
            {!isLoading && !starHistoryError && (
              <>
                {items && items.length > 0 && (
                  <>
                    {items.map((item) => (
                      <div
                        className="d--f ai--c p-15px border-bottom"
                        key={
                          isStarHistory ? `${item.type}-${item.id}` : item.ID
                        }
                      >
                        <div
                          style={{
                            flex: 1,
                            minWidth: 0,
                          }}
                        >
                          <div className="d--f jc--sb mb-5px">
                            <div
                              style={{
                                fontSize: "15px",
                                fontWeight: "500",
                              }}
                            >
                              {isStarHistory
                                ? item.date
                                  ? moment(item.date).format("DD/MM/YYYY")
                                  : "—"
                                : moment(item.CreateDate).format("DD/MM/YYYY")}
                              <span className="px-5px">-</span>#
                              {isStarHistory ? (item.id ?? "—") : item.ID}
                            </div>
                            <div
                              style={{
                                fontSize: "15px",
                                fontWeight: "500",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {isStarHistory ? (
                                <>
                                  <span
                                    className={
                                      item.stars == null
                                        ? undefined
                                        : item.stars < 0 ||
                                            Object.is(item.stars, -0)
                                          ? "text-color-red"
                                          : "text-success"
                                    }
                                  >
                                    {item.stars == null
                                      ? "—"
                                      : starFormat.format(item.stars)}
                                  </span>{" "}
                                  <RewardStar />
                                </>
                              ) : (
                                <>
                                  {translate("Điểm : ")}
                                  <span
                                    className={
                                      item.Point == null
                                        ? undefined
                                        : item.Point < 0
                                          ? "text-color-red"
                                          : "text-success"
                                    }
                                  >
                                    {item.Point}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          {isStarHistory ? (
                            <div
                              style={{
                                color: "#636363",
                                fontSize: "15px",
                                overflowWrap: "break-word",
                              }}
                              translate="no"
                            >
                              {item.detail || "—"}
                            </div>
                          ) : (
                            <div style={{ color: "#636363", fontSize: "15px" }}>
                              {item.RefOrderID > 0 &&
                                item.Point > 0 &&
                                translate(
                                  "Tích điểm đơn hàng : #{{value0}} - {{value1}}",
                                  { value0: item.RefOrderID, value1: item.Title },
                                )}
                              {item.RefOrderID > 0 &&
                                item.Point < 0 &&
                                translate(
                                  "Khấu trừ tích điểm đơn hàng : #{{value0}} - {{value1}}",
                                  { value0: item.RefOrderID, value1: item.Title },
                                )}
                              {!item.RefOrderID && item.Desc}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
                {(!items || items.length === 0) && (
                  <PageNoData
                    text={translate(
                      isStarHistory
                        ? "Không có dữ liệu"
                        : "Không có người giới thiệu !",
                    )}
                  />
                )}
              </>
            )}
          </div>
          {/* <Toolbar tabbar position="bottom">
          <Link
            noLinkClass
            href="/points-change/"
            className="text-center w-100 text-primary fw-500"
            style={{
              fontSize: "15px",
            }}
          >
            Quy đổi tích điểm
          </Link>
        </Toolbar> */}
        </Page>
      );
    }
  },
);
