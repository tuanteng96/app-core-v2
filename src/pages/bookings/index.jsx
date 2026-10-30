import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import { Link, Navbar, Page } from "framework7-react";
import { useState } from "react";
import { Form, Formik } from "formik";
import BookingTime from "./components/BookingTime";
import BookingStock from "./components/BookingStock";
import BookingPeople from "./components/BookingPeople";
import BookingMembers from "./components/BookingMembers";
import { getStockIDStorage } from "../../constants/user";
import clsx from "clsx";

const Booking = () => {
  let [initialValues, setInitialValues] = useState({
    StockID: (window?.GlobalConfig?.StocksNotBook || "").includes(
      getStockIDStorage(),
    )
      ? ""
      : getStockIDStorage() || "",
    BookDate: new Date(),
    BookTime: null,
    AmountPeople: "1",
    MultipleMembers: [],
  });

  const onSubmit = (values) => {
    console.log(values);
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={onSubmit}
      enableReinitialize={true}
      //validationSchema={pwdSchema}
    >
      {() => {
        return (
          <Form className="h-100">
            <div className="h-100 d--f fd--c">
              <div className="fg--1 overflow-auto">
                <BookingStock />
                <BookingTime />
                <BookingPeople />
                <BookingMembers />
              </div>
              <div className="bg-white p-15px">
                <button
                  type="button"
                  className={clsx(
                    "btn-submit-order btn-submit-order btn-no-click loading2 fw-500 rounded",
                  )}
                  style={{
                    height: "48px",
                  }}
                >
                  <span>{translate("Đặt lịch ngay")}</span>
                  <div className="loading-icon">
                    <div className="loading-icon__item item-1"></div>
                    <div className="loading-icon__item item-2"></div>
                    <div className="loading-icon__item item-3"></div>
                    <div className="loading-icon__item item-4"></div>
                  </div>
                </button>
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {};
  }

  render() {
    return (
      <Page name="booking">
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link onClick={() => this.$f7router.back()}>
                <i className="las la-angle-left"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">{translate("Đặt lịch dịch vụ")}</span>
            </div>
            {/* <div className="page-navbar__noti">
              <BooksIcon />
            </div> */}
          </div>
        </Navbar>
        <Booking />
      </Page>
    );
  }
});
