import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React from "react";
import { useFormikContext } from "formik";

const counterButtonStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: "32px",
  height: "32px",
  padding: 0,
  border: "1px solid #e2e8f0",
  borderRadius: "6px",
  backgroundColor: "#fff",
  color: "var(--ezs-color, #2563eb)",
  fontSize: "16px",
  cursor: "pointer",
};

function BookingPeople() {
  const { values, setFieldValue, handleBlur } = useFormikContext();
  const count = Number(values.AmountPeople) || 1;

  const changeCount = (value) => {
    if (Number.isSafeInteger(value) && value >= 1) {
      setFieldValue("AmountPeople", String(value));
    }
  };

  return (
    <div className="page-schedule__location">
      <h5>{translate("Số lượng khách")}</h5>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
          margin: "15px 0",
        }}
      >
        <label htmlFor="booking-people" style={{ fontSize: "14px", color: "#475569" }}>{translate("Số khách đặt lịch")}</label>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            type="button"
            style={{
              ...counterButtonStyle,
              backgroundColor: count <= 1 ? "#f1f5f9" : "#fff",
              color: count <= 1 ? "#94a3b8" : counterButtonStyle.color,
              cursor: count <= 1 ? "not-allowed" : "pointer",
            }}
            aria-label={translate("Giảm số lượng khách")}
            disabled={count <= 1}
            onClick={() => changeCount(count - 1)}
          >
            <i className="las la-minus" aria-hidden="true"></i>
          </button>
          <input
            id="booking-people"
            name="AmountPeople"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            className="text-center font-number fw-600"
            style={{
              boxSizing: "border-box",
              width: "48px",
              height: "32px",
              padding: "0 4px",
              border: "1px solid #e2e8f0",
              borderRadius: "6px",
              backgroundColor: "#f8fafc",
              color: "#0f172a",
              fontSize: "14px",
              lineHeight: "normal",
              textAlign: "center",
              appearance: "textfield",
              MozAppearance: "textfield",
            }}
            value={values.AmountPeople}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "") {
                setFieldValue("AmountPeople", "");
              } else if (/^\d+$/.test(value)) {
                changeCount(Number(value));
              }
            }}
            onBlur={(event) => {
              changeCount(count);
              handleBlur(event);
            }}
          />
          <button
            type="button"
            style={counterButtonStyle}
            aria-label={translate("Tăng số lượng khách")}
            onClick={() => changeCount(count + 1)}
          >
            <i className="las la-plus" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
export default withLanguage(BookingPeople);
