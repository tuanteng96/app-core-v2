import { withLanguage } from "../../../i18n/react";
import { translateMessage, translate } from "../../../i18n";
import React, { useState } from "react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import NumberFormat from "react-number-format";
import {
  getStockIDStorage,
  setStockIDStorage,
  setStockNameStorage,
  setUserLoginStorage,
  setUserStorage,
} from "../../../constants/user";
import clsx from "clsx";
import { useMutation } from "react-query";
import UserService from "../../../service/user.service";
import { SEND_TOKEN_FIREBASE } from "../../../constants/prom21";
import { setSubscribe } from "../../../constants/subscribe";
import { toast } from "react-toastify";
import PickerVerify from "./PickerVerify";
import PickerPolicy from "./PickerPolicy";
import DeviceHelpers from "../../../constants/DeviceHelpers";
import { emitCartRefetch } from "../../../contexts/CartContext";

const phoneRegExp = /((09|03|07|08|05)+([0-9]{8})\b)/g;

const regSchema = Yup.object().shape({
  fullname: Yup.string()
    .min(4, () => translate("Họ tên phải có ít nhất 4 kí tự."))
    .required(() => translate("Vui lòng nhập họ tên.")),
  password: Yup.string()
    .min(4, () => translate("Mật khẩu phải có ít nhất 4 kí tự."))
    .required(() => translate("Vui lòng nhập mật khẩu.")),
  phone: Yup.string()
    .required(() => translate("Vui lòng nhập số điện thoại."))
    .matches(phoneRegExp, () => translate("Số điện thoại không hợp lệ.")),
  gender: Yup.string().test(
    "custom-condition",
    () => translate("Vui lòng chọn giới tính."),
    function (value) {
      const { gender } = this.parent;
      // Có thể dùng biến ngoài scope tại đây nếu cần
      if (window.GlobalConfig.APP?.isGenderRequired && !value) return false;
      return true;
    }
  ),
  isPolicy: Yup.boolean().test(
    "policy-required",
    () => translate("Vui lòng đồng ý chính sách."),
    function (value) {
      if (!window?.GlobalConfig?.APP?.isPolicy) return true; // không bật -> khỏi validate
      return value === true; // bật -> phải true
    }
  ),
});

function FormRegistration({ f7, f7router, openSelectStock }) {
  const [initialValues] = useState({
    fullname: "",
    password: "",
    phone: "",
    gender: "",
    isPolicy: true,
  });

  const loginMutation = useMutation({
    mutationFn: (body) =>
      UserService.login(body.username, body.password, body.deviceid),
  });

  const sendOTPMutation = useMutation({
    mutationFn: (body) => UserService.sendStringee(body),
  });

  const firebaseMutation = useMutation({
    mutationFn: (body) => UserService.authSendTokenFirebase(body),
  });

  const existPhoneMutation = useMutation({
    mutationFn: async (body) => {
      let { data } = await UserService.existPhone(body.phone);
      return data?.data;
    },
  });

  const regMutation = useMutation({
    mutationFn: (body) =>
      UserService.register(
        body.fullname,
        body.password,
        body.phone,
        body.stockid,
        body.gender || -1
      ),
  });

  const onSubmit = (values, { open, ...formikProps }) => {
    const CrStocks = getStockIDStorage();
    if (!CrStocks) {
      openSelectStock();
    } else {
      if (window?.GlobalConfig?.SMSOTP) {
        f7.dialog.preloader(translate("Đang gửi OTP ..."));
        existPhoneMutation.mutate(
          { phone: values.phone },
          {
            onSuccess: (rs) => {
              if (!rs || rs.length === 0) {
                let TranOTP = {
                  TranOTP: {
                    IsNoti: false,
                    IsZALOZNS: false,
                    IsSMS: false,
                  },
                  Phone: values.phone,
                };

                if (
                  !window?.GlobalConfig?.SMSOTP_TYPE ||
                  window?.GlobalConfig?.SMSOTP_TYPE.toUpperCase() === "SMS"
                ) {
                  TranOTP.TranOTP.IsSMS = true;
                } else if (
                  window?.GlobalConfig?.SMSOTP_TYPE.toUpperCase() === "ZALO"
                ) {
                  TranOTP.TranOTP.IsZALOZNS = true;
                }

                sendOTPMutation.mutate(TranOTP, {
                  onSuccess: ({ data }) => {
                    f7.dialog.close();
                    if (data?.error) {
                      toast.error(data.error);
                    } else {
                      new Promise((resolve, reject) => {
                        open({ Phone: values.phone, resolve });
                      }).then((result) => {
                        f7.preloader.show();
                        regMutation.mutate(
                          { ...values, stockid: CrStocks },
                          {
                            onSuccess: ({ data }) => {
                              if (data.errors) {
                                toast.error(data.error, {
                                  position: toast.POSITION.TOP_LEFT,
                                  autoClose: 3000,
                                });
                                f7.preloader.hide();
                              } else {
                                toast.success(translate("Đăng ký thành công."), {
                                  position: toast.POSITION.TOP_LEFT,
                                  autoClose: 500,
                                  onClose: () => {
                                    onLogin({
                                      username: values.phone,
                                      password: values.password,
                                    });
                                  },
                                });
                              }
                            },
                          }
                        );
                      });
                    }
                  },
                });
              } else {
                f7.dialog.close();
                formikProps.setFieldError(
                  "phone",
                  translate("Số điện thoại đã được sử dụng.")
                );
              }
            },
          }
        );
      } else {
        f7.preloader.show();
        regMutation.mutate(
          { ...values, stockid: CrStocks },
          {
            onSettled: ({ data }) => {
              if (data.error) {
                toast.error(data.error, {
                  position: toast.POSITION.TOP_LEFT,
                  autoClose: 3000,
                });
                f7.preloader.hide();
              } else {
                toast.success(translate("Đăng ký thành công."), {
                  position: toast.POSITION.TOP_LEFT,
                  autoClose: 500,
                  onClose: () => {
                    onLogin({
                      username: values.phone,
                      password: values.password,
                    });
                  },
                });
              }
            },
          }
        );
      }
    }
  };

  const onLogin = (values) => {
    f7.preloader.show();
    DeviceHelpers.get({
      success: ({ deviceId }) => {
        loginMutation.mutate(
          { ...values, deviceid: deviceId },
          {
            onSettled: ({ data }) => {
              if (data.error || data?.Status === -1) {
                toast.error(
                  data?.Status === -1
                    ? translate("Tài khoản của bạn đã bị vô hiệu hoá.")
                    : translate("Tài khoản & mật khẩu không chính xác."),
                  {
                    position: toast.POSITION.TOP_LEFT,
                    autoClose: 3000,
                  }
                );
                f7.dialog.close();
              } else {
                setUserStorage(data.token, data);
                emitCartRefetch();
                setUserLoginStorage(values.username, values.password);
                data?.ByStockID && setStockIDStorage(data.ByStockID);
                data?.StockName && setStockNameStorage(data.StockName);
                SEND_TOKEN_FIREBASE().then(async ({ error, Token }) => {
                  if (!error && Token) {
                    firebaseMutation.mutate(
                      {
                        Token: Token,
                        ID: data.ID,
                        Type: data.acc_type,
                      },
                      {
                        onSettled: () => {
                          f7.preloader.hide();
                          f7router.navigate("/", {
                            animate: true,
                            transition: "f7-flip",
                          });
                        },
                      }
                    );
                  } else {
                    setSubscribe(data, () => {
                      firebaseMutation.mutate(
                        {
                          Token: f7?.device?.os || "BROWSER_NOT_SPECIFIED",
                          ID: data.ID,
                          Type: data.acc_type,
                        },
                        {
                          onSettled: () => {
                            f7.preloader.hide();
                            f7router.navigate("/", {
                              animate: true,
                              transition: "f7-flip",
                            });
                          },
                        }
                      );
                    });
                  }
                });

                localStorage.setItem("_Subscribe", true);
                window.Subscribe && window.Subscribe();
              }
            },
          }
        );
      },
    });
  };
  return (
    <PickerVerify f7={f7}>
      {({ open }) => (
        <Formik
          initialValues={initialValues}
          onSubmit={(values, formikProps) =>
            onSubmit(values, { ...formikProps, open })
          }
          enableReinitialize={true}
          validationSchema={regSchema}
        >
          {(formikProps) => {
            const {
              values,
              touched,
              errors,
              handleChange,
              handleBlur,
              setFieldValue,
            } = formikProps;

            return (
              <Form>
                <div className="title">{translate("Tạo tài khoản mới")}</div>
                <div className="page-login__form-item">
                  <div>
                    <input
                      type="text"
                      name="fullname"
                      autoComplete="off"
                      value={values.fullname}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder={translate("Họ và tên")}
                      className={clsx(
                        "input-customs",
                        errors.fullname &&
                          touched.fullname &&
                          "is-invalid solid-invalid"
                      )}
                    />
                  </div>
                  {errors.fullname && touched.fullname && (
                    <div className="text-danger font-size-min mt-3px">
                      {translateMessage(errors.fullname)}
                    </div>
                  )}
                </div>
                <div className="page-login__form-item">
                  <div>
                    <NumberFormat
                      autoComplete="off"
                      name="phone"
                      className={clsx(
                        "input-customs",
                        errors.phone &&
                          touched.phone &&
                          "is-invalid solid-invalid"
                      )}
                      value={values.phone}
                      thousandSeparator={false}
                      placeholder={translate("Số điện thoại")}
                      onValueChange={(val) => {
                        setFieldValue("phone", val.value);
                      }}
                      allowLeadingZeros
                    />
                  </div>
                  {errors.phone && touched.phone && (
                    <div className="text-danger font-size-min mt-3px">
                      {translateMessage(errors.phone)}
                    </div>
                  )}
                </div>
                {window.GlobalConfig?.APP?.isGender ? (
                  <div className="page-login__form-item">
                    <div>
                      <select
                        className={clsx(
                          "input-customs",
                          errors.gender &&
                            touched.gender &&
                            "is-invalid solid-invalid"
                        )}
                        name="gender"
                        value={values.gender}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder={translate("Giới tính")}
                      >
                        <option value="" disabled selected>{translate("Chọn giới tính")}</option>
                        <option value="0">{translate("Nữ ♀")}</option>
                        <option value="1">{translate("Nam ♂")}</option>
                      </select>
                    </div>
                    {errors.gender && touched.gender && (
                      <div className="text-danger font-size-min mt-3px">
                        {translateMessage(errors.gender)}
                      </div>
                    )}
                  </div>
                ) : (
                  <></>
                )}

                <div className="page-login__form-item">
                  <div>
                    <input
                      type="password"
                      name="password"
                      autoComplete="off"
                      placeholder={translate("Mật khẩu")}
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={clsx(
                        "input-customs",
                        errors.password &&
                          touched.password &&
                          "is-invalid solid-invalid"
                      )}
                    />
                  </div>
                  {errors.password && touched.password && (
                    <div className="text-danger font-size-min mt-3px">
                      {translateMessage(errors.password)}
                    </div>
                  )}
                </div>

                {window.GlobalConfig.APP?.isPolicy && (
                  <PickerPolicy
                    accepted={values.isPolicy}
                    onAgree={(val) => setFieldValue("isPolicy", val)}
                  >
                    {({ open }) => (
                      <div
                        className="page-login__form-item d--f"
                        style={{
                          gap: "8px",
                        }}
                        onClick={() =>
                          setFieldValue("isPolicy", !values.isPolicy)
                        }
                      >
                        <div
                          className="d--f ai--c jc--c"
                          style={{
                            width: "14px",
                            height: "14px",
                            borderRadius: "3px",
                            border:
                              errors.isPolicy && touched.isPolicy
                                ? "1.5px solid #F64E60"
                                : values.isPolicy
                                ? "1.5px solid var(--ezs-color)"
                                : "1.5px solid #ececec",
                            color: "var(--ezs-color)",
                          }}
                        >
                          {values.isPolicy && "✓"}
                        </div>
                        <div
                          style={{
                            color: "#2d2d2d",
                          }}
                        >{translate("Tôi đồng ý với các")}<span
                            className="text-primary px-4px fw-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              open();
                            }}
                          >{translate("điều khoản sử dụng")}</span>
                        </div>
                      </div>
                    )}
                  </PickerPolicy>
                )}

                <div className="page-login__form-item">
                  <button type="submit" className="btn-login btn-me">
                    <span>{translate("Đăng ký")}</span>
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>
      )}
    </PickerVerify>
  );
}

export default withLanguage(FormRegistration);
