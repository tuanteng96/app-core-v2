import { getLanguage } from "../i18n";

export const translateHelpers = {
  translateApiText: ({ key = "", type = 0 }) => {
    const language = getLanguage();
    if (type === 0 && typeof key === "string") {
      const [vi, en] = key.split(";").map((text) => text.trim());
      return language === "en" ? en || vi : vi || en || "";
    }
    return key;
  },
};
