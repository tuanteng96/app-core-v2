import { translate } from "../i18n";
import { SERVER_APP } from "./config";

export const iOS = () => {
  return (
    [
      "iPad Simulator",
      "iPhone Simulator",
      "iPod Simulator",
      "iPad",
      "iPhone",
      "iPod",
    ].indexOf(navigator.platform) !== -1
  );
};

export const getMobileOperatingSystem = () => {
  var userAgent = navigator.userAgent || navigator.vendor || window.opera;

  // Windows Phone must come first because its UA also contains "Android"
  if (/windows phone/i.test(userAgent)) {
    return "Windows Phone";
  }

  if (/android/i.test(userAgent)) {
    return "Android";
  }

  // iOS detection from: http://stackoverflow.com/a/9039885/177710
  if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
    return "iOS";
  }

  return "unknown";
};

export const uuid = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const validURL = (str) => {
  var pattern = new RegExp(
    "^(https?:\\/\\/)?" + // protocol
      "((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|" + // domain name
      "((\\d{1,3}\\.){3}\\d{1,3}))" + // OR ip (v4) address
      "(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*" + // port and path
      "(\\?[;&a-z\\d%_.~+=-]*)?" + // query string
      "(\\#[-a-z\\d_]*)?$",
    "i"
  ); // fragment locator
  return !!pattern.test(str);
};

export const checkSLDisabled = (prodid) => {
  const result = {
    Disabled: false,
    Text: "",
  };
  const SL = window?.GlobalConfig?.APP?.Prod?.SL;
  if (!SL || !prodid) return result;
  let index = SL.split(",").findIndex((x) => Number(x) === Number(prodid));
  if (index > -1) {
    result.Disabled = true;
    result.Text = translate("(*) Chỉ áp dụng mua 1 SP/DV.");
  }
  return result;
};

export const checkDevices = ({ Auth, deviceId }) =>
  new Promise((resolve, reject) => {
    //Auth.DeviceIDs
    if (window?.GlobalConfig?.APP?.DeviceCheck) {
      if (Auth.DeviceIDs && Auth.DeviceIDs === deviceId) {
        resolve("");
      } else {
        reject(translate("Tài khoản của bạn đang đăng nhập tại thiết bị khác."));
      }
    } else {
      resolve("");
    }
  });

export const getRandomItemByPercentage = (items, percentages) => {
  const eligibleIndexes = percentages
    .map((value, index) => ({ value, index }))
    .filter((entry) => entry.value > 0);

  if (eligibleIndexes.length === 0) {
    return items.length - 1;
  }

  const total = eligibleIndexes.reduce((sum, entry) => sum + entry.value, 0);
  const randomValue = Math.random() * total;

  let runningSum = 0;
  for (let i = 0; i < eligibleIndexes.length; i++) {
    runningSum += eligibleIndexes[i].value;
    if (randomValue < runningSum) {
      return eligibleIndexes[i].index;
    }
  }

  return eligibleIndexes[eligibleIndexes.length - 1].index;
};

export const fixedContentDomain = (content) => {
  if (!content) return "";

  const server = window.SERVER || SERVER_APP;

  // 1. Fix src="/..." → src="SERVER/..."
  let result = content.replace(/src=\"\//g, `src="${server}/`);

  // 2. Tìm tất cả iframe
  result = result.replace(
    /<iframe([^>]*)src=["']([^"']+)["']([^>]*)><\/iframe>/gi,
    (match, beforeSrc, src, afterSrc) => {
      let updated = match;

      // Regex tìm YouTube videoId
      const ytRegex =
        /(?:youtube\.com\/embed\/|youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/;
      const m = src.match(ytRegex);

      if (m && m[1]) {
        const videoId = m[1];
        const newSrc = `${server}/app2021/player.html?videoId=${videoId}`;
        updated = match.replace(src, newSrc);

        // Thêm allowfullscreen nếu chưa có
        if (!/allowfullscreen/i.test(updated)) {
          updated = updated.replace(
            "<iframe",
            `<iframe allowfullscreen="allowfullscreen"`
          );
        }
      }

      // Thêm style max-width:100% mà vẫn giữ width và height gốc
      const styleMatch = updated.match(/style=["']([^"']*)["']/i);
      if (styleMatch) {
        // Nếu đã có style, thêm max-width:100% nếu chưa có
        let newStyle = styleMatch[1];
        if (!/max-width/i.test(newStyle)) {
          newStyle += "; max-width:100%";
        }
        updated = updated.replace(styleMatch[0], `style="${newStyle}"`);
      } else {
        // Nếu chưa có style, thêm max-width:100% mà không thay width/height
        updated = updated.replace("<iframe", `<iframe style="max-width:100%;"`);
      }

      return updated;
    }
  );

  return result;
};


export const getCssVar = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export const hexToLightColor = (hex, percent = 85) => {
  hex = hex.replace("#", "");

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const lightR = Math.round(r + (255 - r) * (percent / 100));
  const lightG = Math.round(g + (255 - g) * (percent / 100));
  const lightB = Math.round(b + (255 - b) * (percent / 100));

  return `rgb(${lightR}, ${lightG}, ${lightB})`;
};

