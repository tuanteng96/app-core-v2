import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import { Page, Link, Toolbar, Navbar } from "framework7-react";
import PageNoData from "../../components/PageNoData";
import UserService from "../../service/user.service";
import { getUser } from "../../constants/user";
import moment from "moment";
import { checkAvt } from "../../constants/format";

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

    getPoints = (filters) => {
      UserService.getPoints(
        { ...filters, Sao: this.isStarHistory ? "1" : "0" },
      )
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
      const { items, isLoading, showPreloader } = this.state;
      const isStarHistory = this.isStarHistory;
      return (
        <Page
          bgColor="white"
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
                <span className="title">
                  {translate(
                    isStarHistory ? "Lịch sử đổi sao" : "Lịch sử đổi điểm",
                  )}
                </span>
              </div>
            </div>
          </Navbar>
          <div>
            {!isLoading && (
              <>
                {items && items.length > 0 && (
                  <>
                    {items.map((item, index) => (
                      <div
                        className="d--f ai--c p-15px border-bottom"
                        key={index}
                      >
                        <div
                          style={{
                            flex: 1,
                          }}
                        >
                          <div className="d--f jc--sb mb-5px">
                            <div
                              style={{
                                fontSize: "15px",
                                fontWeight: "500",
                              }}
                            >
                              {moment(item.CreateDate).format("DD/MM/YYYY")}
                              <span className="px-5px">-</span>#{item.ID}
                            </div>
                            <div
                              style={{
                                fontSize: "15px",
                                fontWeight: "500",
                              }}
                            >
                              {isStarHistory ? (
                                <>
                                  {item.Point} {translate("sao")}
                                </>
                              ) : (
                                <>
                                  {translate("Điểm : ")}
                                  {item.Point}
                                </>
                              )}
                            </div>
                          </div>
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
                        </div>
                      </div>
                    ))}
                  </>
                )}
                {(!items || items.length === 0) && (
                  <PageNoData text={translate("Không có người giới thiệu !")} />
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
