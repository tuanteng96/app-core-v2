import React from "react";
import { translate } from "../i18n";

export default function ReviewStaffGift({ quantity, onChange }) {
  const config = window.GlobalConfig?.Admin;
  if (!config?.Tang_qua_nhan_vien) return null;

  const configuredQuantities = config.Tang_qua_nhan_vien_sl;
  if (typeof configuredQuantities !== "string") return null;

  const quantities = Array.from(new Set(
    configuredQuantities
      .split(",")
      .map(Number)
      .filter((value) => Number.isSafeInteger(value) && value > 0)
  ));
  if (quantities.length === 0) return null;

  const title = translate("Tặng quà nhân viên");

  return (
    <div className="review-staff-gift" role="group" aria-label={title}>
      <div className="review-staff-gift__title">{title}</div>
      <div className="review-staff-gift__options">
        {quantities.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={quantity === option}
            onClick={() => onChange(quantity === option ? null : option)}
          >
            <i className="las la-gift" aria-hidden="true" />
            {option} gift
          </button>
        ))}
      </div>
    </div>
  );
}
