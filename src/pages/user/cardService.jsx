import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import {
  Page,
  Link,
  Navbar,
  Toolbar,
  Tabs,
  Tab,
  Subnavbar,
} from "framework7-react";
import { getUser, getPassword } from "../../constants/user";
import UserService from "../../service/user.service";
import ToolBarBottom from "../../components/ToolBarBottom";
import ItemCardService from "../../components/ItemCardService";
import NotificationIcon from "../../components/NotificationIcon";
import SelectStock from "../../components/SelectStock";
import PageNoData from "../../components/PageNoData";
import SkeletonCardService from "./CardService/SkeletonCardService";
import { arrSortDateTime } from "../../constants/format";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      isOpenStock: false,
      countSv: 0, // Số lương thẻ
      cardSv: [], // Thẻ dịch vụ
      insuranceSV: [], // Thẻ bảo hành
      excessiveSv: [], // Thẻ hết hạn,
      showPreloader: false,
      loading: false,
    };
  }

  componentDidMount() {
    const infoUser = getUser();
    if (!infoUser?.ID) return;
    const infoUsername = infoUser.MobilePhone;
    const infoMemberID = infoUser.ID;
    const infoPassword = getPassword();

    this.getTagService(infoUsername, infoPassword, infoMemberID);
  }

  getTagService = (username, password, memberid) => {
    this.setState({
      loading: true,
    });
    UserService.getListTagService(memberid, 1)
      .then(({ data }) => {
        if (!data?.error) {
          this.setState({
            countSv: data.length || 0,
            cardSv: data
              ? data
                  .filter((item) => item.TabIndex === 0)
                  .map((item) => {
                    let obj = {
                      ...item,
                      Services: item.Services
                        ? item.Services.map((sv) => {
                            let newSv = { ...sv };
                            if (newSv?.SalaryJSON) {
                              let SalaryJSON = JSON.parse(newSv.SalaryJSON);
                              if (
                                SalaryJSON?.salaryList &&
                                SalaryJSON?.salaryList.length > 0
                              ) {
                                newSv.Staffs = SalaryJSON?.salaryList.map(
                                  (k) => ({
                                    ...k,
                                    Avatar: "",
                                    FullName: k?.UserFullName,
                                  }),
                                );
                              }
                            }
                            return newSv;
                          })
                        : [],
                    };

                    return obj;
                  })
              : [],
            insuranceSV: data
              ? data
                  .filter((item) => item.TabIndex === 1)
                  .map((item) => {
                    let obj = {
                      ...item,
                      Services: item.Services
                        ? item.Services.map((sv) => {
                            let newSv = { ...sv };
                            if (newSv?.SalaryJSON) {
                              let SalaryJSON = JSON.parse(newSv.SalaryJSON);
                              if (
                                SalaryJSON?.salaryList &&
                                SalaryJSON?.salaryList.length > 0
                              ) {
                                newSv.Staffs = SalaryJSON?.salaryList.map(
                                  (k) => ({
                                    ...k,
                                    Avatar: "",
                                    FullName: k?.UserFullName,
                                  }),
                                );
                              }
                            }
                            return newSv;
                          })
                        : [],
                    };

                    return obj;
                  })
              : [],
            excessiveSv: data
              ? data
                  .filter((item) => item.TabIndex === 2)
                  .map((item) => {
                    let obj = {
                      ...item,
                      Services: item.Services
                        ? item.Services.map((sv) => {
                            let newSv = { ...sv };
                            if (newSv?.SalaryJSON) {
                              let SalaryJSON = JSON.parse(newSv.SalaryJSON);
                              if (
                                SalaryJSON?.salaryList &&
                                SalaryJSON?.salaryList.length > 0
                              ) {
                                newSv.Staffs = SalaryJSON?.salaryList.map(
                                  (k) => ({
                                    ...k,
                                    Avatar: "",
                                    FullName: k?.UserFullName,
                                  }),
                                );
                              }
                            }
                            return newSv;
                          })
                        : [],
                    };

                    return obj;
                  })
              : [],
            loading: false,
          });
        } else {
          this.setState({
            countSv: 0,
            cardSv: [],
            insuranceSV: [],
            excessiveSv: [],
            loading: false,
          });
        }
      })
      .catch((e) => console.log(e));
  };

  openStock = () => {
    this.setState({
      isOpenStock: !this.state.isOpenStock,
    });
  };

  loadRefresh(done) {
    const infoUser = getUser();
    if (!infoUser?.ID) {
      this.setState({
        countSv: 0,
        cardSv: [],
        insuranceSV: [],
        excessiveSv: [],
        loading: false,
        showPreloader: false,
      });
      done();
      return;
    }
    const infoUsername = infoUser.MobilePhone;
    const infoMemberID = infoUser.ID;
    const infoPassword = getPassword();
    setTimeout(() => {
      this.getTagService(infoUsername, infoPassword, infoMemberID);
      this.setState({
        showPreloader: true,
      });
      done();
    }, 600);
  }

  formatCard = (arr) => {
    let newArr = arr.map((x) => {
      let obj = {
        ...x,
        ServicesNew: x.Services.filter((x) => x.Status === "done").sort(
          (a, b) => new Date(b.BookDate) - new Date(a.BookDate),
        ),
      };
      return {
        ...obj,
        BookDate:
          obj.ServicesNew && obj.ServicesNew.length > 0
            ? obj.ServicesNew[0].BookDate
            : null,
      };
    });
    newArr = newArr.sort((a, b) => new Date(b.BookDate) - new Date(a.BookDate));
    return newArr;
  };

  render() {
    const { isOpenStock, countSv, cardSv, insuranceSV, excessiveSv, loading } =
      this.state;
    return (
      <Page
        name="tagservice"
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
              <span className="title">{translate("Thẻ dịch vụ (")}{countSv})</span>
            </div>
            <div className="page-navbar__noti">
              <NotificationIcon />
            </div>
          </div>
          <Subnavbar className="cardservice-tab-head">
            <div className="cardservice-title">
              <Link noLinkClass tabLink="#cardSv" tabLinkActive>{translate("Thẻ dịch vụ")}</Link>
              <Link noLinkClass tabLink="#insuranceSV">{translate("Thẻ bảo hành")}</Link>
              <Link noLinkClass tabLink="#excessiveSv">{translate("Hết hạn/Đã SD")}</Link>
            </div>
          </Subnavbar>
        </Navbar>
        <div className="page-render p-0">
          <Tabs>
            <Tab id="cardSv" tabActive>
              <div className="cardservice-item">
                {loading &&
                  Array(2)
                    .fill()
                    .map((item, index) => <SkeletonCardService key={index} />)}
                {!loading && (
                  <React.Fragment>
                    {cardSv && cardSv.length > 0 ? (
                      cardSv.map((item, index) => (
                        <ItemCardService key={index} item={item} />
                      ))
                    ) : (
                      <PageNoData />
                    )}
                  </React.Fragment>
                )}
              </div>
            </Tab>
            <Tab id="insuranceSV">
              <div className="cardservice-item">
                {loading &&
                  Array(2)
                    .fill()
                    .map((item, index) => <SkeletonCardService key={index} />)}
                {!loading && (
                  <React.Fragment>
                    {insuranceSV && insuranceSV.length > 0 ? (
                      this.formatCard(insuranceSV).map((item, index) => (
                        <ItemCardService key={index} item={item} />
                      ))
                    ) : (
                      <PageNoData data={translate("Không có thẻ bảo hành")} />
                    )}
                  </React.Fragment>
                )}
              </div>
            </Tab>
            <Tab id="excessiveSv">
              <div className="cardservice-item">
                {loading &&
                  Array(2)
                    .fill()
                    .map((item, index) => <SkeletonCardService key={index} />)}
                {!loading && (
                  <React.Fragment>
                    {excessiveSv && excessiveSv.length > 0 ? (
                      this.formatCard(excessiveSv).map((item, index) => (
                        <ItemCardService key={index} item={item} />
                      ))
                    ) : (
                      <PageNoData data={translate("Không có thẻ hết hạn")} />
                    )}
                  </React.Fragment>
                )}
              </div>
            </Tab>
          </Tabs>
        </div>
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
        <SelectStock isOpenStock={isOpenStock} />
      </Page>
    );
  }
});
