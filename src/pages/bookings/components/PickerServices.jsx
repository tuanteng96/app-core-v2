import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { useQuery } from "react-query";
import bookService from "../../../service/book.service";
import { getUser } from "../../../constants/user";
import { validateBooking } from "./validateBooking";
import moment from "moment";

function PickerServices({ children, onChange, value, values }) {
  const [visible, setVisible] = useState(false);
  const bookingDateTime =
    values?.BookDate && values?.BookTime
      ? moment(
          `${moment(values.BookDate).format("YYYY-MM-DD")} ${values.BookTime}`,
          "YYYY-MM-DD HH:mm",
          true,
        )
      : null;
  const bookDate = bookingDateTime?.isValid()
    ? bookingDateTime.format("YYYY-MM-DD HH:mm:ss")
    : "";

  let { data, isLoading } = useQuery({
    queryKey: [
      "ListServices",
      { visible, StockID: values?.StockID, BookDate: bookDate },
    ],
    queryFn: async () => {
      const { data } = await bookService.getCardService({
        Ps: 1000,
        Pi: 1,
        Key: "",
        MemberID: getUser()?.ID || "",
        StockID: values?.StockID,
        Key: "",
      });

      let BedsTypes = await validateBooking({
        Booking: {
          BookDate: bookDate,
          StockID: values?.StockID,
        },
      });

      let rs = data?.lst ? [...data?.lst] : [];

      if (BedsTypes?.result?.Beds && BedsTypes?.result?.Beds.length > 0) {
        rs = rs
          .map((item) => {
            let newItem = { ...item, label: item.Title, value: item.ID };

            if (item.Rels) {
              newItem.Beds = BedsTypes?.result?.Beds.filter((x) =>
                item.Rels.split(",").includes(x.Title),
              );
            }

            return newItem;
          })
          .filter((x) => x.Beds && x.Beds.length > 0);
      }

      return rs;
    },
    enabled: visible,
  });

  const onHide = () => setVisible(false);

  return (
    <>
      {children({
        open: () => setVisible(true),
      })}
      {createPortal(
        <AnimatePresence exitBeforeEnter>
          {visible && (
            <>
              <motion.div
                className="position-fixed w-100 h-100 top-0 left-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                style={{
                  zIndex: 10000,
                  background: "rgb(0 0 0 / 55%)",
                }}
                onClick={onHide}
              >
                <i
                  className="las la-times position-absolute text-white"
                  style={{
                    fontSize: "35px",
                    bottom: "62%",
                    right: "15px",
                    opacity: ".8",
                  }}
                ></i>
              </motion.div>
              <motion.div
                className="position-fixed w-100 bottom-0 left-0 bg-white"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                style={{
                  zIndex: 10001,
                  height: "60%",
                  borderRadius: "5px 5px 0 0",
                  overflow: "hidden",
                  background: "#fff",
                }}
              >
                <div
                  className="d-flex h-100"
                  style={{
                    flexDirection: "column",
                  }}
                >
                  <div
                    className="p-15px text-uppercase fw-600"
                    style={{
                      borderBottom: "3px solid #F3F6F9",
                    }}
                  >{translate("Dịch vụ thực hiện")}</div>
                  <div
                    style={{
                      flexGrow: "1",
                      overflow: "auto",
                    }}
                  >
                    {isLoading && <div className="p-15px">{translate("Đang tải ...")}</div>}
                    {!isLoading && (
                      <>
                        {data &&
                          data.map((item, index) => (
                            <div
                              key={index}
                              style={{
                                padding: "12px 15px",
                                borderBottom: "1px dashed #f1f1f1",
                                color:
                                  item.value === value && "var(--ezs-color)",
                                position: "relative",
                              }}
                              onClick={() => {
                                onChange(item);
                                onHide();
                              }}
                            >
                              <div>
                                <div className="fw-500">{item.label}</div>
                                {item.Beds && item.Beds.length > 0 && (
                                  <div className="fw-300 text-muted mt-2px">
                                    {item.Beds.map(
                                      (bed) =>
                                        translate("{{value0}} (Còn {{value1}})", { value0: bed.Title, value1: bed.Available }),
                                    ).join(", ")}
                                  </div>
                                )}
                              </div>
                              {item.value === value && (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  strokeWidth="1.5"
                                  stroke="currentColor"
                                  style={{
                                    position: "absolute",
                                    width: "24px",
                                    right: "15px",
                                    top: "50%",
                                    transform: "translateY(-50%)",
                                  }}
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m4.5 12.75 6 6 9-13.5"
                                  />
                                </svg>
                              )}
                            </div>
                          ))}
                        {(!data || data.length === 0) && (
                          <div className="p-15px">{translate("Không có dịch vụ đặt lịch ?")}</div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.getElementById("framework7-root"),
      )}
    </>
  );
}

export default withLanguage(PickerServices);
