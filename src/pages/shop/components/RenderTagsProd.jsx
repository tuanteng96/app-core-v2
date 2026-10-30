import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React from "react";
import { toAbsoluteUrl } from "../../../constants/assetPath";

function RenderTagsProd({ status }) {
  if (!status || !window.GlobalConfig?.APP?.Prod?.ShowTags) return "";
  return (
    <>
      {status.includes("1") && <div className="ribbon-new">{translate("Mới")}</div>}
      {status.includes("2") && (
        <div className="ribbon-hot">
          <img src={toAbsoluteUrl(`/app2021/images/hot-icon.gif`)} alt="" />
        </div>
      )}
      {status.includes("3") && <div className="ribbon-sale">{translate("Khuyến mãi")}</div>}
    </>
  );
}

export default withLanguage(RenderTagsProd);
