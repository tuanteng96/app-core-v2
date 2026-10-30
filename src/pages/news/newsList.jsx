import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import ReactHtmlParser from "react-html-parser";
import NewsDataService from "../../service/news.service";
import { Page, Link, Navbar, Toolbar, Subnavbar } from "framework7-react";
import ToolBarBottom from "../../components/ToolBarBottom";
import NotificationIcon from "../../components/NotificationIcon";
import SkeletonNews from "../news/SkeletonNews";
import { toAbsoluteUrl } from "../../constants/assetPath";
import clsx from "clsx";

function findNodeHasChildren(arr, targetId) {
  for (const item of arr) {
    // Nếu match ID
    if (item.ID === targetId) {
      return item.Children?.length ? item : [];
    }

    // Nếu có children → đệ quy xuống
    if (item.Children?.length) {
      const found = findNodeHasChildren(item.Children, targetId);
      if (found && found.length !== 0) return found;
    }
  }

  return [];
}

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      arrNews: [],
      cates: [],
      activeId: Number(this.$f7route?.params?.id || "835"),
      isLoading: true,
      showPreloader: false,
      showCate: true,
    };
  }

  componentDidMount() {
    this.getInfoCate();
    this.getList();
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.activeId !== this.state.activeId) {
      this.setState({ isLoading: true }, () => {
        this.getList(null, false);
      });
    }
  }

  getList = async (callback, loadCates = true) => {
    let Id = Number(this.state.activeId || this.$f7route?.params?.id || "835");

    let { data } = await NewsDataService.getNewsIdCate(Id);
    let newCates = [];
    let showCate = true;
    if (loadCates) {
      let { data: cates } = await NewsDataService.categories({
        pi: 1,
        ps: 50,
        filter: {
          ApplicationKey: "article",
        },
      });
      if (cates?.list && cates?.list?.length > 0) {
        newCates = findNodeHasChildren(cates?.list, Id);
        let Childrens = newCates?.Children
          ? newCates?.Children.filter((x) => x.IsPublic)
          : [];
        if (!Childrens || Childrens.length <= 1) {
          showCate = false;
        }
        newCates = [{ ID: Id, Title: translate("Tất cả") }].concat(Childrens || []);
      }
    } else {
      newCates = this.state.cates || [];
    }

    this.setState({
      arrNews: data?.data || [],
      cates: newCates,
      isLoading: false,
      showCate,
    });

    callback && callback();
  };

  getInfoCate = () => {
    NewsDataService.getInfoCate(this.$f7route?.params?.id || "835")
      .then(({ data }) => {
        this.setState({ NewTitle: data.data });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  loadRefresh(done) {
    this.getList(() => {
      done();
    });
  }

  render() {
    const { isLoading, NewTitle, arrNews, cates, activeId, showCate } =
      this.state;
    return (
      <Page
        name="news-list"
        ptr
        infiniteDistance={50}
        infinitePreloader={this.state.showPreloader}
        onPtrRefresh={this.loadRefresh.bind(this)}
        className={clsx("news-list", showCate && "subnavbars")}
      >
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link onClick={() => this.$f7router.back()}>
                <i className="las la-angle-left"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">{NewTitle && NewTitle[0].Title}</span>
            </div>
            <div className="page-navbar__noti">
              <NotificationIcon />
            </div>
          </div>
          {showCate && (
            <Subnavbar className="subnavbar-prod">
              <div className="list-cate">
                {cates &&
                  cates.map((item, index) => (
                    <Link
                      className={`${activeId === Number(item.ID) && "active"}`}
                      onClick={() => this.setState({ activeId: item?.ID })}
                      key={index}
                    >
                      {item?.Title}
                    </Link>
                  ))}
              </div>
            </Subnavbar>
          )}
        </Navbar>
        <div className="page-wrapper">
          <div className="page-render">
            <div className="page-news__list page-news__all">
              {!isLoading && (
                <>
                  {arrNews && arrNews.length > 0 && (
                    <div className="page-news__list-ul">
                      {arrNews &&
                        arrNews.map((item, index) => {
                          return (
                            <Link
                              href={"/news/detail/" + item.id + "/"}
                              className="page-news__list-item"
                              key={item.id}
                            >
                              <div className="images">
                                <img
                                  src={toAbsoluteUrl(
                                    "/upload/image/" + item.source.Thumbnail,
                                  )}
                                  alt={item.source.Title}
                                />
                              </div>
                              <div className="text">
                                <h6>{item.source.Title}</h6>
                                <div className="desc">
                                  {ReactHtmlParser(item.source.Desc)}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                    </div>
                  )}
                  {(!arrNews || arrNews.length === 0) && (
                    <div>{translate("Chưa có bài viết nào.")}</div>
                  )}
                </>
              )}
              {isLoading && <SkeletonNews />}
            </div>
          </div>
        </div>
        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
      </Page>
    );
  }
});
