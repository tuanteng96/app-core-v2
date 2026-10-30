import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React from "react";

import moment from "moment";
import { useState } from "react";
import { useEffect } from "react";
import { PhotoBrowser } from "framework7-react";
import { useRef } from "react";
import { toAbsoluteUrl } from "../../../constants/assetPath";


function EmployeeImage({ img }) {
  const [photos, setPhotos] = useState([]);
  const standaloneDark = useRef();

  useEffect(() => {
    if (img) {
      setPhotos([
        {
          url: toAbsoluteUrl("/Upload/image/" + img?.Src),
          caption: translate("Dịch vụ ") + img?.Title,
        },
      ]);
    }
  }, [img]);

  return (
    <div
      className="img-item-lst_o"
      onClick={() => {
        standaloneDark.current.open();
      }}
    >
      <div
        className="bg-img"
        style={{
          background: `url(${toAbsoluteUrl("/Upload/image/" + img?.Src)})`,
        }}
      ></div>
      <PhotoBrowser
        photos={photos}
        theme="light"
        type="popup"
        popupCloseLinkText={translate("Đóng")}
        navbarOfText="/"
        ref={standaloneDark}
        expositionHideCaptions={true}
      />
    </div>
  );
}

export default withLanguage(EmployeeImage);
