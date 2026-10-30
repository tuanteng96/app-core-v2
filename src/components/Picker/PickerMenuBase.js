import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { toAbsoluteUrl } from "../../constants/assetPath";

function PickerMenuBase({ children, Options, handleUrl }) {
  const [visible, setVisible] = useState(false);

  const renderChild = Array.isArray(children)
    ? children.find((child) => typeof child === "function")
    : typeof children === "function"
      ? children
      : null;
  
  let open = () => {
    setVisible(true);
  };

  let close = () => {
    setVisible(false);
  };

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
                    >{translate("Tiện ích")}</div>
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
                  {Options &&
                    Options.map((item, index) => (
                      <div
                        onClick={() => {
                          close();
                          handleUrl(item);
                        }}
                        className="d--f"
                        style={{ gap: "16px" }}
                        key={index}
                      >
                        <div
                          className="position-relative d--f ai--c jc--c"
                          style={{
                            width: "48px",
                            height: "48px",
                            borderRadius: "0.75rem",
                            overflow: "hidden",
                            flexShrink: 0,
                          }}
                        >
                          <div
                            className="position-absolute w-100 h-100 top-0 left-0"
                            style={{
                              background: "var(--ezs-color)",
                              opacity: "0.2",
                            }}
                          ></div>
                          <img
                            style={{
                              width: "24px",
                            }}
                            className="position-relative"
                            src={toAbsoluteUrl(
                              "/Upload/image/" + item.FileName2,
                            )}
                          />
                        </div>
                        <div className="f--1 d--f fd--c jc--c">
                          <div
                            className="fw-600 mb-1px"
                            style={{
                              fontSize: "15px",
                            }}
                          >
                            {item.Title}
                          </div>
                          <div
                            className="text-truncate desc-p-0"
                            style={{
                              color: "#6a747f",
                            }}
                            dangerouslySetInnerHTML={{
                              __html: item?.Desc,
                            }}
                          ></div>
                        </div>
                        <div
                          className="d--f ai--c jc--c"
                          style={{
                            color: "#d1d5db",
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
                              d="m8.25 4.5 7.5 7.5-7.5 7.5"
                            />
                          </svg>
                        </div>
                      </div>
                    ))}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.getElementById("framework7-root"),
      )}
    </>
  );
}

export default withLanguage(PickerMenuBase);
