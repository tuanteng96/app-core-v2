import { getLanguage } from "../../i18n";

export const getMapDescription = (item) =>
  getLanguage() === "en" ? item?.Thumbnail2 : item?.Desc;

export const getMapTitle = (item) => {
  const title = item?.Title;
  if (getLanguage() !== "en" || typeof title !== "string") return title;
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
};
