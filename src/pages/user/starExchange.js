import moment from "moment";
import ConfigServiceAPI from "../../service/config.service";
import BookDataService from "../../service/book.service";
import UserService from "../../service/user.service";

export async function getStarExchangeConfig(memberID) {
  const { data } = await ConfigServiceAPI.getConfigName("doisao");
  const value = data?.data?.[0]?.Value;
  const config = value ? JSON.parse(value) : null;
  const period =
    config?.Type === "QUARTER"
      ? "quarter"
      : config?.Type === "YEAR"
        ? "year"
        : "month";
  const now = moment();

  return {
    config,
    filters: {
      MemberID: memberID,
      from: now.clone().startOf(period).format("YYYY-MM-DD"),
      to: now.clone().endOf(period).format("YYYY-MM-DD"),
      key: "Đổi sao",
    },
  };
}

export async function getStarExchangeHistory({ config, filters }) {
  const [services, exchanges] = await Promise.all([
    config?.Items?.length
      ? BookDataService.getBooking({
          From: filters.from,
          To: filters.to,
          MemberID: filters.MemberID,
          StockID: "",
          Status: "THUC_HIEN_XONG",
        })
      : null,
    UserService.getListVoucherExchange(filters),
  ]);

  const starsByService = new Map(
    (config?.Items ?? []).map(({ ServiceID, Stars }) => [
      String(ServiceID),
      Number(Stars) || 0,
    ]),
  );
  const bookings = (services?.data?.osList ?? []).flatMap((booking) => {
    const os = booking?.os;
    if (!os) return [];

    return [
      {
        type: "booking",
        id: os.ID,
        date: os.BookDate,
        stars:
          starsByService.get(String(os.ProdServiceID2 || os.ProdServiceID)) ??
          0,
        detail: os.Title,
      },
    ];
  });
  const vouchers = (exchanges.data?.data ?? []).map((voucher) => {
    const match = /^\s*Đổi sao\s*\(\s*(\d+(?:\.\d+)?)\s*\)\s*$/.exec(
      voucher?.Desc,
    );
    return {
      type: "exchange",
      id: voucher?.ID,
      date: voucher?.CreateDate,
      stars: match ? -Number(match[1]) : null,
      detail: voucher?.Code,
    };
  });
  const history = [...bookings, ...vouchers].sort(
    (left, right) =>
      (Date.parse(right.date) || 0) - (Date.parse(left.date) || 0),
  );
  const earned = bookings.reduce((sum, entry) => sum + entry.stars, 0);
  const redeemed = vouchers.reduce((sum, entry) => sum - (entry.stars ?? 0), 0);

  return { total: Math.max(0, earned - redeemed), history };
}
