import { withLanguage } from "../../../../i18n/react";
import { translate } from "../../../../i18n";
import React from "react";
import { useQuery } from "react-query";
import userService from "../../../../service/user.service";
import NewsDataService from "../../../../service/news.service";
import { Link } from "framework7-react";
import moment from "moment";
import { toAbsoluteUrl } from "../../../../constants/assetPath";
import ReactHtmlParser from "react-html-parser";
import { getUser } from "../../../../constants/user";
import Slider from "react-slick";
import {
  checkDateDiff,
  formatPriceVietnamese,
} from "../../../../constants/format";
import { toast } from "react-toastify";
import CopyToClipboard from "react-copy-to-clipboard";

function GoVoucher({ f7 }) {
  let { data, isLoading } = useQuery({
    queryKey: ["GoVoucher"],
    queryFn: async () => {
      let { data } = await userService.getVoucher(getUser()?.ID);

      return {
        VoucherAll: data?.data?.danh_sach || [],
        contactMiniGame: data?.data?.contactMiniGame
          ? data?.data?.contactMiniGame.filter((x) => x.Status !== 3)
          : [],
      };
    },
  });

  if (!isLoading && (!data?.VoucherAll || data?.VoucherAll.length === 0)) {
    return <></>;
  }

  const handStyle = () => {
    let _width = window.innerWidth - 30;
    if (data?.VoucherAll && data?.VoucherAll.length > 1) {
      _width = window.innerWidth - 100;
    }
    return Object.assign({
      width: _width,
    });
  };

  const settingsNews = {
    className: "slider variable-width",
    dots: false,
    arrows: false,
    infinite: true,
    slidesToShow: 1,
    centerPadding: "20px",
    variableWidth: true,
    autoplay: false,
    autoplaySpeed: 5000,
  };

  return (
    <div className="px-15px">
      <div className="d--f jc--sb mb-12px">
        <div className="text-uppercase fw-700">{translate("Kho voucher")}</div>
        <Link
          href="/voucher/"
          className="fw-500"
          style={{
            color: "var(--ezs-color)",
          }}
          noLinkClass
        >{translate("Xem tất cả")}</Link>
      </div>
      <div className="page-news__list-ul">
        <Slider {...settingsNews}>
          {data?.VoucherAll?.map((item, index) => (
            <div
              style={{
                ...handStyle(),
              }}
              key={index}
            >
              <div
                className="bg-white d--f"
                style={{
                  background: "#fff",
                  borderRadius: "0.75rem",
                  overflow: "hidden",
                  boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                }}
              >
                <div
                  className="position-relative d--f ai--c jc--c"
                  style={{
                    width: "0.75rem",
                    borderRight: "1px dashed #e5e7eb",
                    background: "#fb7185",
                  }}
                >
                  <div
                    className="position-absolute bg-white"
                    style={{
                      top: "-0.375rem",
                      right: "-0.375rem",
                      width: "0.75rem",
                      height: "0.75rem",
                      borderRadius: "9999px",
                    }}
                  ></div>
                  <div
                    className="position-absolute bg-white"
                    style={{
                      bottom: "-0.375rem",
                      right: "-0.375rem",
                      width: "0.75rem",
                      height: "0.75rem",
                      borderRadius: "9999px",
                    }}
                  ></div>
                </div>
                <div className="f--1 p-12px">
                  <div
                    className="fw-700 d--f"
                    style={{
                      color: "var(--ezs-color)",
                      fontSize: "16px",
                      gap: "5px",
                    }}
                  >
                    {item?.Voucher?.Title &&
                    item?.Voucher?.Title.toUpperCase().indexOf(translate("ĐỔI QUÀ")) >
                      -1 ? (
                      <span>{translate("Đổi Quà")}</span>
                    ) : (
                      <span>{translate("Mã")}</span>
                    )}
                    <span>{item.ma}</span>
                  </div>
                  <div className="mt-2px">
                    {item?.Voucher?.ValueType === 2 ? (
                      <>{translate("Đồng giá ")}{formatPriceVietnamese(item.gia_tri.Tien)} VND
                      </>
                    ) : (
                      <>{translate("Giảm tối đa")}{" "}
                        {item?.Voucher?.Discount > 100
                          ? `${formatPriceVietnamese(
                              item?.Voucher?.Discount,
                            )} VND`
                          : `${item?.Voucher?.Discount}%`}
                      </>
                    )}
                  </div>
                  <div
                    className="d--f jc--sb ai--c mt-10px"
                    style={{
                      gap: "16px",
                    }}
                  >
                    <div
                      className="f--1 fw-500"
                      style={{
                        color: "#9ca3af",
                        fontSize: "13px",
                      }}
                    >{translate("HSD :")}{" "}
                      {item.ngay === null ? (
                        translate("Không giới hạn")
                      ) : (
                        <>{translate("Còn")}{" "}
                          <b>
                            {checkDateDiff(item.ngay.To) === 0
                              ? "1"
                              : checkDateDiff(item.ngay.To)}
                          </b>{" "}{translate("ngày")}</>
                      )}
                    </div>
                    <div>
                      <CopyToClipboard
                        text={item.ma}
                        onCopy={() => {
                          toast.success(translate("Copy mã thành công !"), {
                            position: toast.POSITION.TOP_LEFT,
                            autoClose: 1000,
                          });
                        }}
                      >
                        <button
                          className="text-white fw-600"
                          style={{
                            boxShadow:
                              "0 4px 6px -1px #fecdd3, 0 2px 4px -2px #fecdd3",
                            background: "#f43f5e",
                            borderRadius: "0.5rem",
                            border: "none",
                            padding: "0.475rem 0.75rem",
                          }}
                          type="button"
                        >{translate("Dùng ngay")}</button>
                      </CopyToClipboard>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
}

export default withLanguage(GoVoucher);
