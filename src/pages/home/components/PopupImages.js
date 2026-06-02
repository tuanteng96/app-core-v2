import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import NewsDataService from "../../../service/news.service";
import { getUser } from "../../../constants/user";
import userService from "../../../service/user.service";
import { toAbsoluteUrl } from "../../../constants/assetPath";
import httpCommon from "../../../service/http-common";

window.PopUpVQMM = localStorage.getItem("_vqmm") || true;

function PopupImages({ f7 }) {
  const [data, setData] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const infoUser = getUser();
    if (window.DOMAIN_GOBEAUTY && !infoUser) {
      return;
    }
    checkVQMM();
  }, []);

  const checkVQMM = () => {
    return NewsDataService.getBannerName("APP.POPUP").then(async ({ data }) => {
      if (window?.GlobalConfig?.vong_quay_may_man) {
        let PrizeJson = await httpCommon.get(
          `/brand/minigame/assets/json/prize.json?` + new Date().getTime(),
        );

        if (data && data.data && data.data.length > 0) {
          if (
            getUser() &&
            (PrizeJson?.data?.unlimitedTurns
              ? !PrizeJson?.data?.unlimitedTurns
              : window.PopUpVQMM)
          ) {
            let { ID } = getUser();
            let res = data.data[0];
            userService
              .checkAuthenVQMM({
                Title: res?.Title || "",
                MemberID: ID || "",
              })
              .then(({ data }) => {
                setData(res);
                if (!data?.contact) {
                  setData(res);
                  setVisible(
                    f7.views.main.router?.currentRoute?.path?.includes(
                      "/vong-quay/",
                    ) ||
                      f7.views.main.router?.currentRoute?.path?.includes(
                        "/hop-qua-may-man/",
                      )
                      ? false
                      : true,
                  );
                } else {
                  localStorage.setItem("_vqmm", false);
                }
              });
          } else {
            setData(data.data[0]);
            setVisible(
              f7.views.main.router?.currentRoute?.path?.includes(
                "/vong-quay/",
              ) ||
                f7.views.main.router?.currentRoute?.path?.includes(
                  "/hop-qua-may-man/",
                )
                ? false
                : true,
            );
            localStorage.removeItem("_vqmm");
          }
        }
      } else {
        if (data && data.data && data.data.length > 0) {
          setData(data.data[0]);
          setVisible(
            f7.views.main.router?.currentRoute?.path?.includes("/vong-quay/")
              ? false
              : true,
          );
          localStorage.removeItem("_vqmm");
        }
      }
    });
  };

  window.refetchVQMM = checkVQMM;

  const onClose = () => {
    setVisible(false);
    // window.hasPopup = true;
  };

  window.ClosePopupImages = onClose;

  const handleUrl = (item) => {
    if (!item) {
      onClose();
    } else {
      f7.views.main.router.navigate(item.Link);
      onClose();
    }
  };

  if (!visible || window.hasPopup) return <></>;

  return createPortal(
    <div
      className="d--f ai--c jc--c"
      style={{
        position: "fixed",
        width: "100%",
        height: "100%",
        zIndex: "10000",
        top: 0,
        left: 0,
      }}
    >
      <div className="actions-backdrop backdrop-in" onClick={onClose}></div>
      <div
        style={{
          position: "relative",
          zIndex: "120000",
          maxWidth: "75%",
        }}
        onClick={() => handleUrl(data)}
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          style={{
            cursor: "pointer",
            userSelect: "none",
            lineHeight: 40,
            height: 30,
            width: 30,
            display: "flex",
            WebkitBoxAlign: "center",
            alignItems: "center",
            WebkitBoxPack: "center",
            justifyContent: "center",
            position: "absolute",
            boxSizing: "border-box",
            background: "rgb(239, 239, 239)",
            top: "-10px",
            right: "-10px",
            borderRadius: 20,
            border: "3px solid rgb(239, 239, 239)",
          }}
        >
          <svg
            viewBox="0 0 16 16"
            stroke="#EE4D2D"
            style={{
              width: "16px",
              height: "16px",
              stroke: "rgba(0, 0, 0, 0.5)",
              strokeWidth: "2px",
            }}
          >
            <path strokeLinecap="round" d="M1.1,1.1L15.2,15.2" />
            <path strokeLinecap="round" d="M15,1L0.9,15.1" />
          </svg>
        </div>
        <img
          className="w-100"
          src={toAbsoluteUrl("/Upload/image/" + data.FileName)}
          alt={data.Title}
        />
      </div>
    </div>,
    document.getElementById("framework7-root"),
  );
}

export default PopupImages;
