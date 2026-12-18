import React from "react";
import IconBlackClose from "../assets/images/close-black.png";
import { translate } from "../i18n";

function giftOptions() {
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
  return quantities;
}

export default function ReviewStaffGift({ quantity, onChange, flowers = false }) {
  const quantities = flowers ? [5, 10, 15, 20] : giftOptions();
  if (!quantities?.length) return null;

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
            {flowers ? (
              <>
                <span aria-hidden="true">🌸 </span>
                {option} {translate("bông hoa")}
              </>
            ) : (
              <>
                <i className="las la-gift" aria-hidden="true" />
                {option} gift
              </>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FlowerGiftForm({ service, onClose, onSend }) {
  const [quantity, setQuantity] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const messageLabel = translate("Nhắn cho Fox (không bắt buộc)");
  const privacyNotice = translate("Chia sẻ đánh giá của bạn. Đánh giá của bạn sẽ được giữ dưới chế độ ẩn danh.");

  const sendGift = async () => {
    setSending(true);
    try {
      await onSend({
        StaffID: quantity,
        RateNote: message.trim(),
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="sheet-reviews-service__box flower-gift">
      <div className="top">
        <button type="button" className="close" onClick={onClose}>
          <img src={IconBlackClose} alt={translate("Đóng")} />
        </button>
        <div className="title">{translate("Món quà nhỏ dành cho nhân viên Foxie")}</div>
      </div>
      <div className="content">
        <div className="content-box">
          <div className="content-box__user text-center px-15px">
            {translate("Dịch vụ ")}{service}
          </div>
          <ReviewStaffGift flowers quantity={quantity} onChange={setQuantity} />
          <div className="flower-message">
            <textarea
              aria-label={messageLabel}
              placeholder={messageLabel}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </div>
          <div className="flower-notice">{privacyNotice}</div>
        </div>
      </div>
      <div className="content-box__btn pt-15px">
        <button
          type="button"
          className="btn-reviews"
          disabled={!quantity || sending}
          onClick={sendGift}
        >
          {sending ? translate("Đang thực hiện ...") : translate("Gửi quà")}
        </button>
      </div>
    </div>
  );
}
