import React, { useEffect, useState } from "react";
import { Sheet } from "framework7-react";
import { FaCheck, FaTimes } from "react-icons/fa";
import { changeLanguage, getLanguage, translate } from "../i18n";
import { withLanguage } from "../i18n/react";
import LanguageFlag from "./LanguageFlag";

let nextSheetId = 0;

function LanguageSheet({ opened, onClose }) {
  const [draftLanguage, setDraftLanguage] = useState(getLanguage);
  const [groupName] = useState(() => `language-${++nextSheetId}`);

  useEffect(() => {
    if (opened) setDraftLanguage(getLanguage());
  }, [opened]);

  return (
    <Sheet
      className="profile-language-sheet"
      style={{ height: "auto" }}
      opened={opened}
      onSheetClosed={onClose}
      backdrop
      closeOnEscape
    >
      <div className="profile-language-sheet__header">
        <div>{translate("Ngôn ngữ")}</div>
        <button
          type="button"
          className="profile-language-sheet__close"
          aria-label={translate("Đóng")}
          onClick={onClose}
        >
          <FaTimes aria-hidden="true" />
        </button>
      </div>
      <div role="radiogroup" aria-label={translate("Ngôn ngữ")}>
        {[
          { value: "vi", label: "Tiếng Việt" },
          { value: "en", label: "English" },
        ].map((option) => (
          <label className="profile-language-sheet__option" key={option.value}>
            <input
              type="radio"
              name={groupName}
              value={option.value}
              checked={draftLanguage === option.value}
              onChange={() => setDraftLanguage(option.value)}
            />
            <span className="profile-language-sheet__row">
              <LanguageFlag language={option.value} className="profile-language-sheet__flag" />
              <span className="profile-language-sheet__name">{option.label}</span>
              <span className="profile-language-sheet__check" aria-hidden="true">
                <FaCheck />
              </span>
            </span>
          </label>
        ))}
      </div>
      <button
        type="button"
        className="profile-language-sheet__save"
        onClick={async () => {
          if (draftLanguage !== getLanguage()) await changeLanguage(draftLanguage);
          onClose();
        }}
      >{translate("Lưu")}</button>
    </Sheet>
  );
}

export default withLanguage(LanguageSheet);
