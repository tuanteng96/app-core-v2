import { withLanguage } from "../../../../i18n/react";
import { translate } from "../../../../i18n";
import { useState, useEffect } from "react";
import { Link } from "framework7-react";
import React, { Fragment } from "react";
import NewsDataService from "../../../../service/news.service";
import Slider from "react-slick";

import { getStockIDStorage, getUser } from "../../../../constants/user";

import BookDataService from "../../../../service/book.service";
import { toast } from "react-toastify";
import { PopupConfirm } from "../PopupConfirm";
import { toAbsoluteUrl } from "../../../../constants/assetPath";

class GoBannersTop extends React.Component {
  constructor() {
    super();
    this.state = {
      width: window.innerWidth,
      isLoading: true,
      arrService: [],
      show: false,
      initialValues: null,
      btnLoading: false,
    };
  }
  componentDidMount() {
    this.getServiceHot();
  }
  handStyle = () => {
    const _width = this.state.width - 0;
    return Object.assign({
      width: _width,
    });
  };

  getServiceHot = async () => {
    let arrService = [];

    let minigame = await NewsDataService.getNewsNameCate("Minigame");

    if (minigame && minigame?.data?.data?.length > 0) {
      let [games] = minigame?.data?.data;

      if (
        (games?.source?.CateTitle === "Minigame" ||
          games?.source?.CateTitle2 === "Minigame") &&
        games?.source?.IsPublic
      ) {
        let split = games.text.split(";");
        arrService.push({
          ...games,
          isMiniGame: true,
          Title: split[0],
          Desc: split.length > 1 ? split[1] : "",
        });
      }
    }
    let response = await NewsDataService.getBannerName(this.props.id);
    arrService = [...arrService, ...(response?.data?.data || [])];

    this.setState({
      arrService: arrService,
      isLoading: false,
    });
  };
  handleUrl = (item) => {
    const userCurent = getUser();
    if (item.Link && item.Link.includes("/schedule/")) {
      const url = `${item.Link}&note=${encodeURIComponent(item.Title)}`;
      this.props.f7router.navigate(userCurent ? url : "/login/");
    } else if (item.Link && item.Link.includes("/pupup-contact/")) {
      this.setState({
        show: true,
        initialValues: item,
      });
    } else {
      this.props.f7router.navigate(item.Link);
    }
  };
  onHide = () => {
    this.setState({
      show: false,
      initialValues: null,
    });
  };
  onSubmit = (values) => {
    let StockID = getStockIDStorage();
    if (!StockID) {
      this.props.OpenStock();
    } else {
      this.setState({
        btnLoading: true,
      });
      var p = {
        contact: {
          Fullname: values.Fullname,
          Phone1: values.Phone,
          Address: "",
          Email: "",
          Content: values.Content,
        },
      };
      BookDataService.bookContact(p)
        .then(({ data }) => {
          toast.success(translate("Đăng ký chương trình ưu đãi thành công !"), {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 1000,
          });
          this.setState({
            btnLoading: false,
            show: false,
            initialValues: null,
          });
        })
        .catch((error) => console.log(error));
    }
  };

  getColor = (index, arr) => {
    if (
      window.GlobalConfig?.APP?.ColorRandom &&
      window.GlobalConfig?.APP?.ColorRandom.length > 0 &&
      arr
    ) {
      const { ColorRandom } = window.GlobalConfig?.APP;
      let newColorRandom = [];
      if (arr.length > ColorRandom.length) {
        const addCount = Math.floor(arr.length / ColorRandom.length);
        const surplus = arr.length % ColorRandom.length;
        for (let i = 1; i <= addCount; i++) {
          newColorRandom = [...newColorRandom, ...ColorRandom];
        }

        if (surplus > 0) {
          newColorRandom = [
            ...newColorRandom,
            ...ColorRandom.slice(0, surplus),
          ];
        }
      } else {
        newColorRandom = [...ColorRandom];
      }
      return newColorRandom[index];
    }
    return "transparent";
  };

  getRandomImage = () => {
    const { IconsRandom } = window.GlobalConfig?.APP;
    let newBgRandom = IconsRandom || [];
    return toAbsoluteUrl(
      newBgRandom[Math.floor(Math.random() * newBgRandom.length)],
    );
  };

  stripHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };

  render() {
    const { arrService, isLoading, initialValues, show, btnLoading } =
      this.state;
    const settingsNews = {
      dots: false,
      arrows: false,
      infinite: true,
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 5000,
    };
    return (
      <>
        {arrService && arrService.length > 0 && (
          <div className="px-15px">
            <Slider {...settingsNews}>
              {arrService &&
                arrService.slice(0, 6).map((item, index) => {
                  if (item.isMiniGame) {
                    return (
                      <div
                        key={index}
                        style={{
                          ...this.handStyle(),
                        }}
                      >
                        <Link
                          noLinkClass
                          className="d--f ai--c"
                          style={{
                            background: "#fff1f2",
                            border: "1px dashed #fecdd3",
                            padding: "16px",
                            borderRadius: "1rem",
                            gap: "1rem",
                          }}
                          href={this.stripHtml(item.source.Desc)}
                        >
                          <div
                            className="text-white d--f jc--c ai--c fd--c text-uppercase fw-500 bz-bb"
                            style={{
                              width: "70px",
                              borderRadius: "0.75rem",
                              background: "#f43f5e",
                              flexShrink: 1,
                            }}
                          >
                            <img
                              className="w-100 h-100 object-cover rounded-lg"
                              src={
                                item.source.Status === "1"
                                  ? toAbsoluteUrl(
                                      `/app2021/images/vongquay.gif`,
                                    )
                                  : toAbsoluteUrl(`/app2021/images/hopqua.gif`)
                              }
                              alt=""
                            />
                          </div>
                          <div className="f--1">
                            <div
                              className="fw-700"
                              style={{
                                color: "#9f1239",
                                fontSize: "16px",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {item?.text?.split(";")?.[0] || ""}
                            </div>
                            <div
                              className="content_"
                              style={{
                                color: "#db2e54",
                                marginTop: "2px",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                              dangerouslySetInnerHTML={{
                                __html: item?.text?.split(";")?.[1] || "",
                              }}
                            ></div>
                          </div>
                        </Link>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={index}
                      style={this.handStyle()}
                      onClick={() => this.handleUrl(item)}
                    >
                      <div
                        className="d--f ai--c"
                        style={{
                          background: "#fff1f2",
                          border: "1px dashed #fecdd3",
                          padding: "16px",
                          borderRadius: "1rem",
                          gap: "1rem",
                        }}
                      >
                        <div
                          className="text-white d--f jc--c ai--c fd--c px-10px py-12px text-uppercase fw-500 bz-bb"
                          style={{
                            width: "70px",
                            borderRadius: "0.75rem",
                            background: "#f43f5e",
                            flexShrink: 1,
                          }}
                        >
                          <img
                            className="w-100 h-100 object-cover rounded-lg"
                            src={
                              item.FileName
                                ? toAbsoluteUrl(
                                    `/Upload/image/${item.FileName}`,
                                  )
                                : this.getRandomImage()
                            }
                            alt=""
                          />
                        </div>
                        <div className="f--1">
                          <div
                            className="fw-700"
                            style={{
                              color: "#9f1239",
                              fontSize: "16px",
                            }}
                          >
                            {item.Title}
                          </div>
                          <div
                            className="content_"
                            style={{
                              color: "#db2e54",
                              marginTop: "2px",
                            }}
                            dangerouslySetInnerHTML={{
                              __html: item.Desc,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </Slider>
          </div>
        )}
        <PopupConfirm
          initialValue={initialValues}
          show={show}
          onHide={() => this.onHide()}
          onSubmit={(values) => this.onSubmit(values)}
          btnLoading={btnLoading}
        />
      </>
    );
  }
}
export default withLanguage(GoBannersTop);
