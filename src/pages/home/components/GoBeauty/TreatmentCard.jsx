import { withLanguage } from "../../../../i18n/react";
import { translate } from "../../../../i18n";
import React from "react";
import { useQuery } from "react-query";
import userService from "../../../../service/user.service";
import { Link } from "framework7-react";
import moment from "moment";

function GoTreatmentCard(props) {
  let { data, isLoading } = useQuery({
    queryKey: ["GoTreatmentCard"],
    queryFn: async () => {
      let { data } = await userService.getTopOrderService();
      return data?.lst || [];
    },
  });

  if (!isLoading && (!data || data.length === 0)) {
    return <></>;
  }
  return (
    <div className="px-15px">
      <div className="d--f jc--sb mb-12px">
        <div className="text-uppercase fw-700">{translate("Liệu trình của bạn")}</div>
        <Link
          href="/cardservice/"
          className="fw-500"
          style={{
            color: "var(--ezs-color)",
          }}
          noLinkClass
        >{translate("Xem tất cả")}</Link>
      </div>
      <div
        className="d--f fd--c"
        style={{
          gap: "12px",
        }}
      >
        {data &&
          data.map((item, index) => (
            <div
              key={index}
              className="d--f ai--c bg-white px-15px py-12px"
              style={{
                boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                borderRadius: "12px",
                border: "1px solid #fff1f2",
                gap: "12px",
              }}
            >
              <div className="f--1">
                <div className="mb-3px">
                  <div className="fw-600">{item?.OrderTitle}</div>
                  {item?.IsWarrant > 0 && (
                    <div
                      className="fw-500"
                      style={{
                        color: "#f97317",
                      }}
                    >{translate("(Bảo hành)")}</div>
                  )}
                </div>
                <div
                  style={{
                    color: "#9ca3af",
                    fontSize: "13px",
                  }}
                >
                  {item?.LastDone ? (
                    <>{translate("Lần cuối: ")}{moment(item?.LastDone).format("DD/MM/YYYY")}</>
                  ) : (
                    <>{translate("Chưa sử dụng")}</>
                  )}
                </div>
              </div>
              <div
                style={{
                  width: "80px",
                }}
              >
                <div
                  className="text-right mb-5px"
                  style={{
                    color: "#9ca3af",
                    fontSize: "12px",
                  }}
                >
                  <b
                    style={{
                      fontSize: "18px",
                      color: "var(--ezs-color)",
                    }}
                  >
                    {item.Done}
                  </b>
                  /{item.Total}{translate(" buổi")}</div>
                <div
                  className="w-100 position-relative overflow-hidden"
                  style={{
                    height: "6px",
                    background: "#f3f4f6",
                    borderRadius: "9999px",
                  }}
                >
                  <div
                    className="top-0 left-0"
                    style={{
                      position: "absolute",
                      width: `${(item.Done / item.Total) * 100}%`,
                      height: "100%",
                      background: "var(--ezs-color)",
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default withLanguage(GoTreatmentCard);
