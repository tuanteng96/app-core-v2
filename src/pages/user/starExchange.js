import moment from "moment";
import ConfigServiceAPI from "../../service/config.service";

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

export function getRedeemedStars(desc) {
  return /^Đổi sao\s*\(\s*(\d+(?:\.\d+)?)\s*\)\s*$/.exec(desc)?.[1];
}
