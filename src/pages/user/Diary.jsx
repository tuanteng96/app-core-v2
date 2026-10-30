import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { createRef } from "react";
import { Page, Link, Navbar, Toolbar } from "framework7-react";
import { getUser, getPassword } from "../../constants/user";
import { groupbyDDHHMM } from "../../constants/format";
import PageNoData from "../../components/PageNoData";
import UserService from "../../service/user.service";
import ToolBarBottom from "../../components/ToolBarBottom";
import ReactHtmlParser from "react-html-parser";
import NotificationIcon from "../../components/NotificationIcon";
import moment from "moment";
import { SERVER_APP } from "../../constants/config";
import { OPEN_LINK } from "../../constants/prom21";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      arrDiary: [],
    };
    this.myRef = createRef();
  }
  componentDidMount() {
    this.getDiary();
  }

  handlePhotoClick = (event) => {
    const image = event.target.closest("img");
    if (!image || !this.myRef.current?.contains(image)) return;

    const images = Array.from(this.myRef.current.querySelectorAll("img")).map(
      (item) => ({ src: item.src, thumbSrc: item.src }),
    );
    const index = Array.from(this.myRef.current.querySelectorAll("img")).indexOf(image);
    if (index < 0) return;

    Fancybox.show(images, {
      Carousel: {
        Toolbar: {
          items: {
            downloadImage: {
              tpl: '<button class="f-button"><svg tabindex="-1" width="24" height="24" viewBox="0 0 24 24"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2M7 11l5 5 5-5M12 4v12"></path></svg></button>',
              click: (carouselInstance) => {
                const current = images[carouselInstance.getPageIndex()];
                const url =
                  current?.src || current?.downloadSrc || current?.thumbSrc || "";
                if (url) OPEN_LINK(url);
              },
            },
          },
          display: {
            left: ["counter"],
            middle: ["zoomIn", "zoomOut", "rotateCCW", "rotateCW"],
            right: ["downloadImage", "close"],
          },
        },
      },
      startIndex: index,
    });
  };

  getDiary = () => {
    const infoUser = getUser();
    if (!infoUser) return false;
    const member = infoUser?.MobilePhone;
    const password = getPassword();
    UserService.getDiary(member, password).then((response) => {
      const arrDiary = response.data;
      this.setState({
        arrDiary: groupbyDDHHMM(arrDiary, "CreateDate"),
      });
    });
  };
  getStuff = (date) => {
    return moment(date).format("dddd");
  };
  getDate = (date) => {
    return moment(date).format("ll");
  };
  getTime = (date) => {
    return moment(date).format("LT");
  };

  loadMore(done) {
    const self = this;
    setTimeout(() => {
      self.getDiary();
      done();
    }, 1000);
  }

  render() {
    const { arrDiary } = this.state;
    return (
      <Page
        ptr
        onPtrRefresh={this.loadMore.bind(this)}
        name="diary"
        className="diary"
      >
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link onClick={() => this.$f7router.back()}>
                <i className="las la-angle-left"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">{translate("Nhật ký")}</span>
            </div>
            <div className="page-navbar__noti">
              <NotificationIcon />
            </div>
          </div>
        </Navbar>
        <div className="diary-box">
          <div
            className="diary-box__list"
            ref={this.myRef}
            onClick={this.handlePhotoClick}
          >
            {arrDiary && arrDiary.length > 0 ? (
              arrDiary.map((item, index) => (
                <div className="diary-box__list-item" key={index}>
                  <h4>
                    <span>{this.getStuff(item.dayFull)}</span>
                    <span>{this.getDate(item.dayFull)}</span>
                  </h4>
                  <ul>
                    {item.items.map((sub, i) => (
                      <li key={i}>
                        <div className="icon">
                          <span></span>
                        </div>
                        <div className="time">
                          {this.getTime(sub.CreateDate)}
                        </div>
                        <div className="text">
                          {ReactHtmlParser(
                            sub.Content.replaceAll(
                              "/Upload/image/",
                              (window.SERVER || SERVER_APP) + "/Upload/image/",
                            ),
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <PageNoData text={translate("Bạn chưa có nhật ký !")} />
            )}
          </div>
        </div>
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
      </Page>
    );
  }
});
