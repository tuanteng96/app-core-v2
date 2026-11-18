import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import moment from "moment";
import { Page, Link, Navbar, Subnavbar } from "framework7-react";
import PageNoData from "../../components/PageNoData";
import UserService from "../../service/user.service";
import ConfigServiceAPI from "../../service/config.service";
import BookDataService from "../../service/book.service";
import { getStockIDStorage, getUser } from "../../constants/user";
import { PickerViewPoint } from "./components";
import { checkImageProduct } from "../../constants/format";
import Skeleton from "react-loading-skeleton";
import RewardStar from "./components/RewardStar";

function SkeletonPointChange() {
  return (
    <ul
      aria-hidden="true"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gap: "15px",
        padding: "15px",
      }}
    >
      {Array.from({ length: 4 }, (_, index) => (
        <li
          key={index}
          className="bg-white d--f fd--c"
          style={{ borderRadius: "8px" }}
        >
          <div className="pt-10px px-10px">
            <Skeleton
              style={{
                display: "block",
                paddingBottom: "100%",
                height: 0,
                borderRadius: "8px",
              }}
            />
          </div>
          <div style={{ borderTop: "1px dashed #ddd", margin: "15px 0" }} />
          <div className="px-15px pb-15px">
            <Skeleton count={2} height={16} />
            <Skeleton width="55%" height={16} />
            <Skeleton count={2} height={14} />
            <div className="mt-10px">
              <Skeleton height={27} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

const createRewardListState = () => ({
  isLoading: true,
  isFetching: false,
  loaded: false,
  items: [],
  Total: 0,
  filter: { Pi: 1, Ps: 20 },
  showPreloader: false,
});

export default withLanguage(
  class extends React.Component {
    constructor() {
      super();
      this.state = {
        activeTab: "points",
        TotalPoint: 0,
        TotalStars: null,
        starExchangeFilters: null,
        starsLoading: false,
        lists: {
          points: createRewardListState(),
          stars: createRewardListState(),
        },
      };
    }
    componentDidMount() {
      this.getPointsVoucher({
        Pi: 1,
        Ps: 20,
      });
    }

    getTotalStars = async (memberID) => {
      let { data: configs } = await ConfigServiceAPI.getConfigName("doisao");
      let configsStar = configs?.data?.[0]?.Value
        ? JSON.parse(configs?.data?.[0]?.Value)
        : null;
      const period =
        configsStar?.Type === "QUARTER"
          ? "quarter"
          : configsStar?.Type === "YEAR"
            ? "year"
            : "month";
      const now = moment();
      const filters = {
        MemberID: memberID,
        from: now.clone().startOf(period).format("YYYY-MM-DD"),
        to: now.clone().endOf(period).format("YYYY-MM-DD"),
        key: "Đổi sao",
      };

      if (configsStar?.Items?.length > 0) {
        let { data } = await BookDataService.getBooking({
          From: filters.from,
          To: filters.to,
          MemberID: memberID,
          StockID: getStockIDStorage() || 0,
          Status: "THUC_HIEN_XONG",
          UserServiceIDs: "",
          StatusMember: "",
          StatusBook: "",
          StatusAtHome: "",
          Tags: "",
        });
        const { data: StarVoucher } =
          await UserService.getListVoucherExchange(filters);
        const redeemedStars = (StarVoucher?.data ?? []).reduce(
          (total, voucher) => {
            const match = /^Đổi sao\s*\(\s*(\d+(?:\.\d+)?)\s*\)\s*$/.exec(
              voucher?.Desc,
            );
            return total + (match ? Number(match[1]) : 0);
          },
          0,
        );
        const OsList = (data?.osList || []).map(
          (x) => x?.os?.ProdServiceID2 || x?.os?.ProdServiceID,
        );
        const starsByServiceID = new Map(
          configsStar.Items.map((item) => [
            String(item.ServiceID),
            Number(item.Stars) || 0,
          ]),
        );
        const earnedStars = OsList.reduce(
          (total, serviceID) =>
            total + (starsByServiceID.get(String(serviceID)) || 0),
          0,
        );
        return { total: Math.max(0, earnedStars - redeemedStars), filters };
      }

      return { total: 0, filters };
    };

    loadTotalStars = async () => {
      const member = getUser();
      if (!member || this.state.starsLoading) return;
      this.setState({ starsLoading: true });
      try {
        const { total, filters } = await this.getTotalStars(member.ID);
        this.setState({ TotalStars: total, starExchangeFilters: filters });
      } catch (error) {
        console.log(error);
      } finally {
        this.setState({ starsLoading: false });
      }
    };

    tabsToReload = new Set();

    setListState = (tab, changes, callback) => {
      this.setState(
        (state) => ({
          lists: {
            ...state.lists,
            [tab]: {
              ...state.lists[tab],
              ...(typeof changes === "function"
                ? changes(state.lists[tab])
                : changes),
            },
          },
        }),
        callback,
      );
    };

    selectTab = (activeTab) => {
      if (activeTab === this.state.activeTab) return;
      this.setState({ activeTab }, () => {
        if (this.state.lists[activeTab].isFetching) {
          this.tabsToReload.add(activeTab);
          return;
        }
        this.getPointsVoucher({ Pi: 1, Ps: 20 }, null, activeTab);
      });
    };

    getPointsVoucher = async (
      filters,
      callback = null,
      activeTab = this.state.activeTab,
    ) => {
      const list = this.state.lists[activeTab];
      if (list.isFetching) return;
      const member = getUser();
      if (!member) {
        this.setListState(activeTab, {
          isLoading: false,
          showPreloader: false,
        });
        return;
      }
      this.setListState(activeTab, {
        isFetching: true,
        isLoading: !list.loaded,
        showPreloader: list.loaded,
      });

      try {
        if (activeTab === "stars") {
          await this.loadTotalStars();
        } else {
          const { data } = await UserService.getPoints({
            StockID: "",
            DateStart: "",
            DateEnd: "",
            Pi: 1,
            Ps: 10,
            Order: "ID desc",
            MemberID: member.ID,
          });
          this.setState({ TotalPoint: data?.TotalPoint });
        }

        const { data } = await UserService.getPointsVoucher({
          ...filters,
          Type: activeTab === "stars" ? "1" : "",
        });
        this.setListState(activeTab, (current) => {
          const items = [
            ...(filters.Pi === 1 ? [] : current.items),
            ...(data?.items || []),
          ];
          return {
            loaded: true,
            items: [...new Map(items.map((item) => [item.ID, item])).values()],
            filter: filters,
            Total: data?.total,
          };
        });
        callback && callback();
      } catch (error) {
        console.log(error);
      } finally {
        this.setListState(
          activeTab,
          { isLoading: false, isFetching: false, showPreloader: false },
          () => {
            if (this.tabsToReload.delete(activeTab)) {
              this.getPointsVoucher({ Pi: 1, Ps: 20 }, null, activeTab);
            }
          },
        );
      }
    };

    loadRefresh(done) {
      const activeTab = this.state.activeTab;
      this.getPointsVoucher({ Pi: 1, Ps: 20 }, null, activeTab).finally(done);
    }

    loadMore = () => {
      const activeTab = this.state.activeTab;
      const { filter, items, Total, isLoading, isFetching } =
        this.state.lists[activeTab];
      if (isLoading || isFetching || items.length >= Total) return;
      this.getPointsVoucher({ ...filter, Pi: filter.Pi + 1 }, null, activeTab);
    };

    render() {
      const { TotalPoint, TotalStars, starsLoading, activeTab } = this.state;
      const { items, isLoading, showPreloader } = this.state.lists[activeTab];
      const total = activeTab === "stars" ? TotalStars : TotalPoint;
      const totalLoading = isLoading || (activeTab === "stars" && starsLoading);
      const unit = activeTab === "stars" ? <RewardStar /> : translate("điểm");
      return (
        <Page
          className="point-change-page"
          bgColor="xam"
          name="point"
          ptr
          infinite
          infiniteDistance={50}
          infinitePreloader={showPreloader}
          onInfinite={() => this.loadMore()}
          onPtrRefresh={this.loadRefresh.bind(this)}
          noToolbar
        >
          <Navbar>
            <div className="page-navbar">
              <div className="page-navbar__back">
                <Link onClick={() => this.$f7router.back()}>
                  <i className="las la-angle-left"></i>
                </Link>
              </div>
              <div className="page-navbar__title">
                <span className="title">{translate("Tích điểm đổi quà")}</span>
              </div>
            </div>
            <Subnavbar className="sub-nav-bar point-change-page">
              <div
                className="w-100 h-100 d--f"
                role="tablist"
                aria-label={translate("Tích điểm đổi quà")}
              >
                {[
                  { id: "points", label: "Tích điểm đổi quà" },
                  { id: "stars", label: "Tích sao đổi quà" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`reward-tab-${tab.id}`}
                    aria-controls={`reward-panel-${tab.id}`}
                    aria-selected={activeTab === tab.id}
                    tabIndex={activeTab === tab.id ? 0 : -1}
                    className={`w-100 bg-white fw-500 ${activeTab === tab.id ? "text-primary" : "text-muted"}`}
                    style={{
                      border: 0,
                      borderBottom: `2px solid ${activeTab === tab.id ? "currentColor" : "transparent"}`,
                      fontSize: "14px",
                      padding: "0 5px",
                      cursor: "pointer",
                    }}
                    onClick={() => this.selectTab(tab.id)}
                    onKeyDown={(event) => {
                      if (
                        !["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                          event.key,
                        )
                      )
                        return;
                      event.preventDefault();
                      const nextTab =
                        event.key === "Home"
                          ? "points"
                          : event.key === "End"
                            ? "stars"
                            : tab.id === "points"
                              ? "stars"
                              : "points";
                      this.selectTab(nextTab);
                      event.currentTarget.parentNode
                        .querySelector(`#reward-tab-${nextTab}`)
                        .focus();
                    }}
                  >
                    {translate(tab.label)}
                  </button>
                ))}
              </div>
            </Subnavbar>
          </Navbar>
          <div
            role="tabpanel"
            id={`reward-panel-${activeTab}`}
            aria-labelledby={`reward-tab-${activeTab}`}
            tabIndex={0}
            aria-busy={isLoading}
          >
            <div
              className="bg-white d--f jc--sb ai--c p-15px"
              style={{
                fontSize: "15px",
                flexWrap: "wrap",
                gap: "8px",
                position: "sticky",
                top: 0,
                zIndex: 5,
              }}
            >
              <div>
                {translate(
                  activeTab === "stars"
                    ? "Tổng sao tích luỹ"
                    : "Tổng điểm tích luỹ",
                )}{" "}
                <span className="text-primary fw-500" aria-busy={totalLoading}>
                  {totalLoading ? (
                    <Skeleton width={40} />
                  ) : total == null ? (
                    "—"
                  ) : (
                    total
                  )}
                </span>{" "}
                {unit}
              </div>
              {activeTab === "points" && (
                <div>
                  <Link href="/points/" className="text-primary" noLinkClass>
                    {translate("Xem lịch sử")}
                  </Link>
                </div>
              )}
            </div>
            {isLoading && <SkeletonPointChange />}
            {!isLoading && (
              <>
                {items && items.length > 0 && (
                  <ul
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      gap: "15px",
                      padding: "15px",
                    }}
                  >
                    {items.map((item, index) => (
                      <PickerViewPoint
                        key={`${activeTab}-${item.ID}`}
                        data={item}
                        disabled={
                          totalLoading || total == null || item.Point > total
                        }
                        rewardType={activeTab}
                        starExchangeFilters={this.state.starExchangeFilters}
                        refetch={(filters, callback) =>
                          this.getPointsVoucher(filters, callback, activeTab)
                        }
                      >
                        {({ open }) => (
                          <li
                            className="bg-white d--f fd--c"
                            style={{
                              borderRadius: "8px",
                            }}
                            key={index}
                            onClick={open}
                          >
                            <div>
                              <div
                                className="text-center pt-10px px-10px"
                                style={{
                                  fontSize: "15px",
                                }}
                              >
                                <img
                                  style={{
                                    //aspectRatio: "1",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                  }}
                                  src={checkImageProduct(item.Photo)}
                                  alt=""
                                />
                              </div>
                            </div>
                            <div
                              className="position-relative"
                              style={{
                                height: "1px",
                                borderTop: "1px dashed #222",
                                margin: "15px 0",
                              }}
                            >
                              <div
                                style={{
                                  width: "20px",
                                  height: "20px",
                                  borderRadius: "100%",
                                  background: "rgb(240 244 247)",
                                  left: "-10px",
                                  position: "absolute",
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                }}
                              ></div>
                              <div
                                style={{
                                  width: "20px",
                                  height: "20px",
                                  borderRadius: "100%",
                                  background: "rgb(240 244 247)",
                                  right: "-10px",
                                  position: "absolute",
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                }}
                              ></div>
                            </div>
                            <div
                              className="px-15px pb-15px d--f jc--sb fd--c"
                              style={{
                                flexGrow: "1",
                              }}
                            >
                              <div>
                                <div
                                  className="fw-500 mb-3px"
                                  style={{
                                    fontSize: "15px",
                                    display:
                                      "-webkit-box" /* required for WebkitLineClamp to work */,
                                    WebkitLineClamp: 2 /* limits the text to 3 lines */,
                                    WebkitBoxOrient:
                                      "vertical" /* required for WebkitLineClamp */,
                                    overflow:
                                      "hidden" /* hides any overflowing content */,
                                    textOverflow: "ellipsis",
                                    height: "42px",
                                  }}
                                >
                                  {item.Title}
                                </div>
                                <div className="text-danger fw-500 mb-2px">
                                  {item.Point} {unit}
                                </div>
                                <div
                                  className="text-muted"
                                  style={{
                                    display:
                                      "-webkit-box" /* required for WebkitLineClamp to work */,
                                    WebkitLineClamp: 2 /* limits the text to 3 lines */,
                                    WebkitBoxOrient:
                                      "vertical" /* required for WebkitLineClamp */,
                                    overflow:
                                      "hidden" /* hides any overflowing content */,
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {item.Desc}
                                </div>
                              </div>
                              <div
                                //onClick={() => this.handleVcode(item)}
                                className="bg-primary text-center text-white mt-10px py-3px rounded"
                              >
                                {translate("Chi tiết")}
                              </div>
                            </div>
                          </li>
                        )}
                      </PickerViewPoint>
                    ))}
                  </ul>
                )}
                {(!items || items.length === 0) && (
                  <PageNoData text={translate("Không có người giới thiệu !")} />
                )}
              </>
            )}
          </div>
        </Page>
      );
    }
  },
);
