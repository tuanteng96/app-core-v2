import React, { forwardRef, useImperativeHandle, useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { toAbsoluteUrl } from "../../constants/assetPath";
import moment from "moment";
import { formatPriceVietnamese } from "../../constants/format";

const PickerAlertCode = forwardRef(function PickerAlertCode(
  { children, Options, handleUrl },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const [content, setContent] = useState(null);

  const renderChild = Array.isArray(children)
    ? children.find((child) => typeof child === "function")
    : typeof children === "function"
      ? children
      : null;

  let open = (v) => {
    setContent(v);
    setVisible(true);
  };

  let close = () => {
    setVisible(false);
  };

  useImperativeHandle(ref, () => ({
    open,
    close,
  }));

  return (
    <>
      {renderChild ? renderChild({ open, close }) : null}
      {createPortal(
        <AnimatePresence initial={false}>
          {visible && (
            <div
              className="position-fixed w-100 h-100 top-0 left-0 d--f fd--c jc--e"
              style={{
                zIndex: 5001,
              }}
            >
              <motion.div
                key={visible}
                className="position-absolute w-100 h-100"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={close}
                style={{
                  background: "rgb(0 0 0 / 0.4)",
                  backdropFilter: "blur(4px)",
                }}
              ></motion.div>
              <motion.div
                className="position-relative d--f fd--c bg-white"
                initial={{ opacity: 0, translateY: "100%" }}
                animate={{ opacity: 1, translateY: "0%" }}
                exit={{ opacity: 0, translateY: "100%" }}
                style={{
                  boxShadow: "0 -10px 40px rgba(0,0,0,0.15)",
                  borderTopLeftRadius: "32px",
                  borderTopRightRadius: "32px",
                  paddingBottom: "var(--f7-safe-area-bottom)",
                }}
              >
                <div>
                  <div className="pt-15px pb-8px d--f jc--c">
                    <div
                      onClick={close}
                      className="w-48px h-6px"
                      style={{
                        background: "#e5e7eb",
                        borderRadius: "9999px",
                      }}
                    ></div>
                  </div>
                  <div
                    className="d--f jc--sb ai--c"
                    style={{
                      padding: "12px 24px",
                    }}
                  >
                    <div
                      className="fw-600"
                      style={{
                        fontSize: "18px",
                      }}
                    >
                      Mã của bạn
                    </div>
                    <div
                      onClick={close}
                      className="d--f ai--c jc--c"
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "100%",
                        background: "#f3f4f6",
                        color: "#6b7280",
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="w-20px"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18 18 6M6 6l12 12"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                <div
                  className="d--f fd--c"
                  style={{
                    padding: "12px 24px 24px 24px",
                    gap: "20px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: 600,
                      color: "#f54242",
                    }}
                  >
                    {content?.Vcode}
                  </div>
                  <div
                    style={{
                      fontSize: "15px",
                      lineHeight: "25px",
                      fontStyle: "italic",
                    }}
                  >
                    <div>
                      Hạn sử dụng:{" "}
                      {content?.Code?.EndDate
                        ? moment(content?.Code?.EndDate).format(
                            "HH:mm DD/MM/YYYY",
                          )
                        : "Không giới hạn"}
                    </div>
                    <div>
                      Giá trị :{" "}
                      {content?.Code?.ValueType === 2 ? (
                        <>
                          Đồng giá{" "}
                          {formatPriceVietnamese(content?.Code?.Discount)} VND
                        </>
                      ) : (
                        <>
                          Giảm tối đa{" "}
                          {content?.Code?.Discount > 100
                            ? `${formatPriceVietnamese(
                                content?.Code?.Discount,
                              )} VND`
                            : `${content?.Code?.Discount}%`}
                        </>
                      )}
                    </div>
                    {content?.Code?.Desc && (
                      <div>Nội dung: {content?.Code?.Desc}</div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.getElementById("framework7-root"),
      )}
    </>
  );
});

export default PickerAlertCode;
