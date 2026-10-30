import i18next from "i18next";
import moment from "moment";
import "moment/locale/vi";
import vi from "./vi.json";
import en from "./en.json";

const normalizeLanguage = (value) => {
  const language = typeof value === "string" ? value.toLowerCase() : "";
  return language === "vn" || language === "vi" ? "vi" : language === "en" ? "en" : null;
};

export const getLanguage = () =>
  normalizeLanguage(localStorage.getItem("language")) ||
  normalizeLanguage(window?.GlobalConfig?.APP?.activeLanguage) ||
  "vi";

// Resources are bundled so translations are ready before page modules initialize.
i18next.init({
  lng: getLanguage(),
  fallbackLng: "vi",
  supportedLngs: ["vi", "en"],
  resources: { vi: { translation: vi }, en: { translation: en } },
  initImmediate: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
});

export const translate = (key, options) => i18next.t(key, options);

const messageKeys = Object.keys(en).reduce((keys, key) => {
  keys[en[key]] = key;
  return keys;
}, Object.create(null));

// Formik can retain an already evaluated validation message in its state.
export const translateMessage = (message) => {
  if (typeof message !== "string") return message;
  return translate(Object.prototype.hasOwnProperty.call(vi, message) ? message : messageKeys[message] || message);
};

export const subscribeLanguage = (listener) => {
  i18next.on("languageChanged", listener);
  return () => i18next.off("languageChanged", listener);
};

const applyLanguage = (language) => {
  document.documentElement.lang = language;
  moment.locale(language);
};

applyLanguage(getLanguage());

// GlobalConfig can arrive after the JavaScript bundle or change with the branch.
export const syncLanguageFromConfig = () => {
  const language = getLanguage();
  if (i18next.language === language) return;
  applyLanguage(language);
  return i18next.changeLanguage(language);
};

window.addEventListener("app:config-ready", syncLanguageFromConfig);

export const changeLanguage = async (language) => {
  if (!["vi", "en"].includes(language)) return;
  localStorage.setItem("language", language);
  applyLanguage(language);
  await i18next.changeLanguage(language);
};

// Keep the device preference when signing out or switching branches.
export const clearSessionStorage = () => {
  const language = localStorage.getItem("language");
  localStorage.clear();
  if (language) localStorage.setItem("language", language);
};
