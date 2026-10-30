import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { forwardRef, useImperativeHandle, useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { toAbsoluteUrl } from "../../constants/assetPath";
import moment from "moment";
import { formatPriceVietnamese } from "../../constants/format";
import { toast } from "react-toastify";
import { CopyToClipboard } from "react-copy-to-clipboard";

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
                    >{translate("Mã của bạn")}</div>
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
                  className="fd--c"
                  style={{
                    padding: "12px 24px 24px 24px",
                    gap: "20px",
                    display: "inline-flex",
                  }}
                >
                  <CopyToClipboard
                    text={content?.Vcode}
                    onCopy={() => {
                      toast.success(translate("Đã Copy !"), {
                        position: toast.POSITION.TOP_LEFT,
                        autoClose: 1000,
                      });
                    }}
                  >
                    <div
                      style={{
                        fontSize: "20px",
                        fontWeight: 600,
                        color: "#f54242",
                        gap: "10px",
                      }}
                      className="d--f ai--c"
                    >
                      {content?.Vcode}
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                          style={{
                            width: "20px",
                            height: "20px",
                          }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5A3.375 3.375 0 0 0 6.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0 0 15 2.25h-1.5a2.251 2.251 0 0 0-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 0 0-9-9Z"
                          />
                        </svg>
                      </div>
                    </div>
                  </CopyToClipboard>
                  <div
                    style={{
                      fontSize: "15px",
                      lineHeight: "25px",
                      fontStyle: "italic",
                    }}
                  >
                    <div>{translate("Hạn sử dụng:")}{" "}
                      {content?.Code?.EndDate
                        ? moment(content?.Code?.EndDate).format(
                            "HH:mm DD/MM/YYYY",
                          )
                        : translate("Không giới hạn")}
                    </div>
                    <div>{translate("Giá trị :")}{" "}
                      {content?.Code?.ValueType === 2 ? (
                        <>{translate("Đồng giá")}{" "}
                          {formatPriceVietnamese(content?.Code?.Discount)} VND
                        </>
                      ) : (
                        <>{translate("Giảm tối đa")}{" "}
                          {content?.Code?.Discount > 100
                            ? `${formatPriceVietnamese(
                                content?.Code?.Discount,
                              )} VND`
                            : `${content?.Code?.Discount}%`}
                        </>
                      )}
                    </div>
                    {content?.Code?.Desc && (
                      <div>{translate("Nội dung: ")}{content?.Code?.Desc}</div>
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

export default withLanguage(PickerAlertCode);
