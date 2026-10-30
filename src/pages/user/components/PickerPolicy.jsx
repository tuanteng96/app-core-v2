import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import PolicyContent from "./PolicyContent";

const PickerPolicy = ({ children, onAgree, accepted }) => {
  const [visible, setVisible] = useState(false);
  const [agreed, setAgreed] = useState(!!accepted);

  useEffect(() => {
    setAgreed(!!accepted);
  }, [accepted, visible]);

  const onToggleAgree = (checked) => {
    setAgreed(checked);
    onAgree?.(checked);
    if (checked) {
      setTimeout(() => setVisible(false), 200);
    }
  };

  const close = () => {
    setVisible(false);
  };

  return (
    <>
      {children({
        open: () => setVisible(true),
        close: close,
      })}
      {createPortal(
        <AnimatePresence exitBeforeEnter>
          {visible && (
            <>
              <motion.div
                className="position-fixed w-100 bottom-0 left-0 h-100"
                style={{
                  background: "rgb(0 0 0 / 34%)",
                  zIndex: "10000",
                }}
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 0.25, ease: "easeOut" },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.2, ease: "easeIn" },
                }}
                onClick={() => setVisible(false)}
              ></motion.div>
              <motion.div
                className="position-fixed w-100 bottom-0 left-0 bg-white"
                initial={{ opacity: 0, y: 40 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: 40,
                  transition: { duration: 0.2, ease: "easeIn" },
                }}
                style={{
                  zIndex: 10001,
                  height: "80%",
                  background: "#fff",
                  borderRadius: "20px 20px 0 0",
                }}
              >
                <div
                  className="d--f h-100"
                  style={{
                    flexDirection: "column",
                  }}
                >
                  <div
                    className="px-20px py-20px"
                    style={{ flexGrow: 1, overflow: "auto" }}
                  >
                    <PolicyContent />
                  </div>
                  {onAgree && (
                    <div className="p-20px pt-0">
                      <div
                        className="page-login__form-item d--f"
                        style={{
                          gap: "8px",
                        }}
                        onClick={() => onToggleAgree(!agreed)}
                      >
                        <div
                          className="d--f ai--c jc--c"
                          style={{
                            width: "14px",
                            height: "14px",
                            borderRadius: "3px",
                            border: agreed
                              ? "1.5px solid var(--ezs-color)"
                              : "1.5px solid #ececec",
                            color: "var(--ezs-color)",
                          }}
                        >
                          {agreed && "✓"}
                        </div>
                        <div
                          className="fw-500"
                          style={{
                            color: "#2d2d2d",
                            fontSize: "15px",
                            lineHeight: "19px",
                          }}
                        >{translate("Tôi đã đọc và đồng ý với các điều khoản và điều kiện")}</div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.getElementById("framework7-root"),
      )}
    </>
  );
};

export default withLanguage(PickerPolicy);
