import React from "react";
import { Link } from "framework7-react";
import Slider from "react-slick";
import ReactHtmlParser from "react-html-parser";
import SkeletonNews from "../news/SkeletonNews";
import NewsDataService from "../../../../service/news.service";
import { toAbsoluteUrl } from "../../../../constants/assetPath";
import { getLanguage, subscribeLanguage } from "../../../../i18n";

export default class NewsList extends React.Component {
  constructor() {
    super();
    this.requestId = 0;
    this.state = {
      width: window.innerWidth,
      isLoading: true,
      NewTitle: null,
    };
  }
  componentDidMount() {
    this.unsubscribeLanguage = subscribeLanguage(this.loadNews);
    this.loadNews();
  }

  componentWillUnmount() {
    this.unsubscribeLanguage();
    this.requestId++;
  }
  handStyle = () => {
    const _width = this.state.width - 120;
    return Object.assign({
      width: _width,
    });
  };

  loadNews = () => {
    const categoryId = window.GlobalConfig?.APP?.language?.[getLanguage()]?.tintuc_cateid || "835";
    const requestId = ++this.requestId;
    this.setState({ isLoading: true, arrNews: null, NewTitle: null });
    Promise.all([
      NewsDataService.getNewsIdCate(categoryId),
      NewsDataService.getInfoCate(categoryId),
    ])
      .then(([news, category]) => {
        if (requestId !== this.requestId) return;
        this.setState({
          arrNews: news.data.data,
          NewTitle: category.data.data,
          isLoading: false,
        });
      })
      .catch((e) => {
        if (requestId !== this.requestId) return;
        this.setState({ isLoading: false });
        console.log(e);
      });
  };

  render() {
    const { arrNews, isLoading, NewTitle } = this.state;
    const settingsNews = {
      className: "slider variable-width",
      dots: false,
      arrows: false,
      infinite: true,
      slidesToShow: 1,
      centerPadding: "20px",
      variableWidth: true,
    };
    if(!arrNews || arrNews.length === 0) return <></>
    return (
      <div className="home-page__news">
        <div className="page-news__list">
          <div className="page-news__list-head">
            <h5>
              <Link
                href={`/news-list/${
                  NewTitle && NewTitle.length > 0 && NewTitle[0].ID
                }`}
              >
                {NewTitle && NewTitle.length > 0 && NewTitle[0].Title}{" "}
                <i className="las la-angle-right"></i>
              </Link>
            </h5>
          </div>
          <div className="page-news__list-ul">
            {!isLoading && (
              <Slider {...settingsNews}>
                {arrNews &&
                  arrNews.map((item, index) => {
                    if (index > 6) return null;
                    return (
                      <Link
                        href={"/news/detail/" + item.id + "/"}
                        className="page-news__list-item"
                        key={item.id}
                        style={this.handStyle()}
                      >
                        <div className="images">
                          <img
                            src={toAbsoluteUrl(
                              "/upload/image/" + item.source.Thumbnail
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
              </Slider>
            )}
            {isLoading && <SkeletonNews />}
          </div>
        </div>
      </div>
    );
  }
}
