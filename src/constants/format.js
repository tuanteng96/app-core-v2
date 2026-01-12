import moment from "moment";
import "moment/locale/vi";
import { toAbsoluteUrl } from "./assetPath";
moment.locale("vi");

//Format VNĐ
export const formatPriceVietnamese = (price) => {
  if (!price || price === 0) {
    return "0";
  } else {
    return price.toFixed(0).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1.");
  }
};

export const formatPricePositive = (price) => {
  if (!price || price === 0) {
    return "0";
  } else {
    return Math.abs(price)
      .toFixed(0)
      .replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1.");
  }
};

//format date service
export const formatDateSv = (date) => {
  if (date === null) return false;
  const dateSv = date.split("T")[0];
  const dateTo = dateSv.split("-");
  return dateTo[2] + "/" + dateTo[1] + "/" + dateTo[0];
};
export const formatDateNotYYYY = (date) => {
  if (date === null) return false;
  const dateSv = date.split("T")[0];
  const dateTo = dateSv.split("-");
  return dateTo[2] + "-" + dateTo[1];
};
export const formatDateBirday = (date) => {
  if (date === null || date === undefined) return false;
  const dateSv = date.split("T")[0];
  const dateTo = dateSv.split("-");
  return dateTo[2] + "." + dateTo[1] + "." + dateTo[0];
};
export const formatDateUTC = (date) => {
  var date = new Date(date),
    mnth = ("0" + (date.getMonth() + 1)).slice(-2),
    day = ("0" + date.getDate()).slice(-2);
  return [day, mnth, date.getFullYear()].join("/");
};

// Check Sale
export const checkSale = (SaleBegin, SaleEnd, PriceSale) => {
  if (!SaleBegin || !SaleEnd) return false;
  var SaleBegins = SaleBegin.slice(0, 10);
  var SaleEnds = SaleEnd.slice(0, 10);
  var todaydate = new Date();
  var day = todaydate.getDate();
  var month = todaydate.getMonth() + 1;
  var year = todaydate.getFullYear();
  var datetoday = year + "-" + month + "-" + day;

  if (
    Date.parse(todaydate) < Date.parse(SaleEnd) &&
    Date.parse(SaleBegin) <= Date.parse(todaydate) &&
    PriceSale > 0
  ) {
    return true;
  } else {
    return false;
  }
};

// So sánh ngày giờ

export const isFromBiggerThanTo = (dtmfrom, dtmto) => {
  return new Date(dtmfrom).getTime() > new Date(dtmto).getTime();
};

//Tính phần trăm sale Product
export const percentagesSale = (Price, PriceSale) => {
  return 100 - (PriceSale / Price) * 100;
};
//Check avatar Null
export const checkImageProduct = (src) => {
  if (src === "null.gif" || src === "") {
    return toAbsoluteUrl("/app2021/images/no-product.png");
  } else {
    return toAbsoluteUrl("/Upload/image/" + src);
  }
};
//Check avatar Null
export const checkAvt = (src) => {
  if (src === "null.gif" || src === "" || src === undefined) {
    return toAbsoluteUrl("/app2021/images/avatar-null.png");
  } else {
    return toAbsoluteUrl("/Upload/image/" + src);
  }
};
export const checkAvt2 = (src) => {
  if (src === "null.gif" || src === "") {
    return toAbsoluteUrl("/app2021/images/avatar-null2.png");
  } else {
    return toAbsoluteUrl("/Upload/image/" + src);
  }
};

// Get date max book
export const maxBookDate = (services) => {
  var max = "";
  services &&
    services.map((x) => {
      if (x.BookDate && x.BookDate > max) max = x.BookDate;
    });
  if (max) {
    return moment(max).fromNow();
  }
  return max;
};

export const getDateFacebook = (date) => {
  return moment(date).startOf("day").fromNow();
};

// validateEmail
export const validateEmail = (email) => {
  var re =
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(email);
};

// Kiểm tra số ngày tới
export const checkDateDiff = (dateEnd) => {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const firstDate = new Date();
  const secondDate = new Date(dateEnd);
  const diffDays = Math.round(Math.abs((firstDate - secondDate) / oneDay));
  return diffDays;
};

export const groupbyTIME = (arr, name = "BookDate") => {
  return arr.sort(function (left, right) {
    return moment.utc(left[name]).diff(moment.utc(right[name]));
  });
};

//Group item theo ngày
export const groupbyDDHHMM = (arr, name = "BookDate") => {
  const newArr = [];
  if (!arr) return false;
  arr.map((item) => {
    const dayFull = item[name];
    const d = dayFull.split("T")[0];
    var g = null;
    newArr.every((_g) => {
      if (_g.day == d) g = _g;
      return g == null;
    });
    if (g == null) {
      g = {
        day: d,
        dayFull: dayFull,
        items: [],
      };
      newArr.push(g);
    }
    g.items.push(item);
  });
  return newArr
    .map((item) => ({
      ...item,
      items: item.items.sort(function (left, right) {
        return moment.utc(right[name]).diff(moment.utc(left[name]));
      }),
    }))
    .sort(function (left, right) {
      return moment.utc(right.dayFull).diff(moment.utc(left.dayFull));
    });
};

export const arrSortDateTime = (arr, name = "BookDate") => {
  if (!arr) return [];
  return arr.sort(function (left, right) {
    return moment.utc(right[name]).diff(moment.utc(left[name]));
  });
};

export const groupbyDDHHMM2 = (arr, key) => {
  const newArr = [];
  if (!arr) return false;
  arr.map((item) => {
    const dayFull = item.BookDate;
    const d = moment(dayFull).format("YYYY-DD-MM");
    var g = null;
    newArr.every((_g) => {
      if (_g.day == d) g = _g;
      return g == null;
    });
    if (g == null) {
      g = {
        day: d,
        dayFull: dayFull,
        items: [],
      };
      newArr.push(g);
    }
    g.items.push(item);
  });
  return newArr;
};

export const getTimeToCreate = (date) => {
  if (!date) return false;
  const time = date.split(" ")[1];
  return time;
};
export const getDateToCreate = (date) => {
  if (!date) return false;
  const dates = date.split(" ")[0];
  return dates;
};

export const convertGoogleEmbedToPlaceUrl = (embedUrl) => {
  if (!embedUrl || typeof embedUrl !== 'string') return null;

  const decodeSafe = (s) => {
    try {
      return decodeURIComponent(s.replace(/\+/g, ' '));
    } catch (e) {
      return s;
    }
  };

  try {
    // cố lấy token pb
    let pb = '';
    try {
      const u = new URL(embedUrl);
      pb = u.searchParams.get('pb') || '';
      if (!pb && u.pathname.includes('/embed/')) {
        pb = u.pathname.split('/embed/')[1] || '';
      }
    } catch (e) {
      const idx = embedUrl.indexOf('/embed?pb=');
      pb = idx > -1 ? embedUrl.slice(idx + '/embed?pb='.length) : embedUrl;
    }

    if (!pb) return null;

    // match common tokens
    const latMatch = pb.match(/!3d([+-]?\d+(\.\d+)?)/);
    const lngMatch = pb.match(/!2d([+-]?\d+(\.\d+)?)/);
    const placeIdMatch = pb.match(/!1s([^!]+)/); // token !1s...
    const nameMatch = pb.match(/!2s([^!]+)/); // token !2s...

    const lat = latMatch ? latMatch[1] : null;
    const lng = lngMatch ? lngMatch[1] : null;
    const rawPlaceId = placeIdMatch ? placeIdMatch[1] : null;
    const rawName = nameMatch ? nameMatch[1] : null;

    const placeId = rawPlaceId ? decodeSafe(rawPlaceId) : null;
    const name = rawName ? decodeSafe(rawName) : null;

    // build links
    const links = {};

    if (placeId && lat && lng) {
      // query_place_id approach (encode placeId)
      links.search_with_place_id = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lat + ',' + lng)}&query_place_id=${encodeURIComponent(placeId)}`;
    }

    if (name && lat && lng) {
      // /place/<name>/@lat,lng
      // encode name as path segment (replace spaces by + to be nicer)
      const namePath = encodeURIComponent(name.trim().replace(/\s+/g, '+'));
      links.place_with_name = `https://www.google.com/maps/place/${namePath}/@${lat},${lng},17z`;
    }

    if (name) {
      // search by name + coords (good fallback)
      const q = encodeURIComponent(`${name} ${lat || ''} ${lng || ''}`.trim());
      links.search_with_name_coords = `https://www.google.com/maps/search/?api=1&query=${q}`;
    }

    if (lat && lng) {
      links.coords_q = `https://www.google.com/maps?q=${lat},${lng}`;
    }

    return {
      lat,
      lng,
      name,
      placeId,
      links
    };
  } catch (err) {
    console.error('convertEmbedToMultipleLinks error', err);
    return null;
  }
};

export const isTimeValid = (ListDisable, date, time) => {
  const day = ListDisable.find((d) => d.Date === date);
  if (!day || !day.TimeClose || day.TimeClose.length === 0) {
    return true; // không có cấu hình disable → hợp lệ
  }

  // đổi HH:mm → phút trong ngày
  const toMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  const current = toMinutes(time);

  return !day.TimeClose.some(({ Start, End }) => {
    const start = toMinutes(Start);
    const end = toMinutes(End);
    return current >= start && current <= end;
  });
}

