import React, { useState } from "react";
import { FaCaretDown } from "react-icons/fa";
import { getLanguage, translate } from "../i18n";
import { withLanguage } from "../i18n/react";
import LanguageSheet from "./LanguageSheet";
import LanguageFlag from "./LanguageFlag";

function LanguageSwitcher() {
  const [opened, setOpened] = useState(false);
  if (!window?.GlobalConfig?.APP?.isMultiLanguageEnabled) return null;

  const language = getLanguage();
  return (
    <>
      <button
        type="button"
        className="home-language-switcher"
        aria-label={translate("Ngôn ngữ")}
        aria-haspopup="dialog"
        aria-expanded={opened}
        onClick={() => setOpened(true)}
      >
        <LanguageFlag language={language} className="home-language-switcher__flag" />
        <span>{language === "en" ? "EN" : "VI"}</span>
        <FaCaretDown className="home-language-switcher__arrow" aria-hidden="true" />
      </button>
      <LanguageSheet opened={opened} onClose={() => setOpened(false)} />
    </>
  );
}

export default withLanguage(LanguageSwitcher);
