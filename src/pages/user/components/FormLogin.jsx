import { withLanguage } from "../../../i18n/react";
import { translateMessage, translate } from "../../../i18n";
import React, { useState } from "react";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { Link } from "framework7-react";
import {
  delete_cookie,
  getUserLoginStorage,
  setStockIDStorage,
  setStockNameStorage,
  setUserLoginStorage,
  setUserStorage,
} from "../../../constants/user";
import clsx from "clsx";
import { useMutation } from "react-query";
import UserService from "../../../service/user.service";
import {
  OPEN_QRCODE,
  SEND_TOKEN_FIREBASE,
  SMS_PHONE,
} from "../../../constants/prom21";
import { setSubscribe } from "../../../constants/subscribe";
import { toast } from "react-toastify";
import { ref, set } from "firebase/database";
import { database } from "../../../firebase/firebase";
import DeviceHelpers from "../../../constants/DeviceHelpers";
import { checkDevices, iOS } from "../../../constants/helpers";
import { emitCartRefetch } from "../../../contexts/CartContext";

const loginSchema = Yup.object().shape({
  username: Yup.string()
    .min(4, () => translate("Tài khoản phải có ít nhất 4 kí tự."))
    .required(() => translate("Vui lòng nhập tài khoản hoặc số điện thoại.")),
  password: Yup.string().required(() => translate("Vui lòng nhập mật khẩu.")),
});

function FormLogin({ f7, f7router }) {
  const [initialValues] = useState({
    username: getUserLoginStorage().username,
    password: getUserLoginStorage().password,
  });

  const loginMutation = useMutation({
    mutationFn: (body) =>
      UserService.login(body.username, body.password, body.deviceid),
  });

  const loginQRMutation = useMutation({
    mutationFn: (body) => UserService.QRCodeLogin(body.QRToken, body.deviceid),
  });

  const firebaseMutation = useMutation({
    mutationFn: (body) => UserService.authSendTokenFirebase(body),
  });

  const onSubmit = (values, { setErrors, setFieldValue }) => {
    f7.preloader.show();
    DeviceHelpers.get({
      success: ({ deviceId }) => {
        loginMutation.mutate(
          { ...values, deviceid: deviceId },
          {
            onSettled: ({ data }) => {
              if (data.error || data?.Status === -1) {
                if (data.error === "Thiết bị chưa được cấp phép") {
                  f7.preloader.hide();
                  f7.dialog.alert(
                    translate(
                      "Tài khoản của bạn đang đăng nhập tại thiết bị khác.",
                    ),
                  );
                } else {
                  setErrors({
                    username:
                      data?.Status === -1
                        ? translate("Tài khoản của bạn đã bị vô hiệu hoá.")
                        : translate("Tài khoản & mật khẩu không chính xác."),
                  });
                  delete_cookie("PWD");
                  setFieldValue("password", "", false);
                  f7.preloader.hide();
                }
              } else {
                if (
                  data.ID !== 1 &&
                  window?.GlobalConfig?.APP?.OutUser &&
                  data?.acc_type === "U"
                ) {
                  setErrors({
                    username: translate("Đăng nhập lỗi."),
                  });
                  delete_cookie("PWD");
                  setFieldValue("password", "", false);
                  f7.preloader.hide();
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
                        },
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
                          },
                        );
                      });
                    }
                  });
                  localStorage.setItem("_Subscribe", true);
                  window.Subscribe && window.Subscribe();
                }
              }
            },
          },
        );
      },
    });
  };

  const onLoginQR = () => {
    OPEN_QRCODE().then((value) => {
      f7.dialog.preloader(translate("Đang xử lý ..."));

      let QRValue = value?.data || "";
      let QRSplit = QRValue.split('"');

      if (iOS() && QRValue.includes("Optional")) {
        QRValue = QRSplit[1];
      }

      const QRToken = QRValue.split("&")[0];
      const QRStocks = QRValue.split("&")[1];

      DeviceHelpers.get({
        success: ({ deviceId }) => {
          loginQRMutation.mutate(
            { QRToken, deviceid: deviceId },
            {
              onSettled: ({ data }) => {
                if (data.error || data?.Status === -1) {
                  if (data.error === "Thiết bị chưa được cấp phép") {
                    f7.dialog.close();
                    f7.dialog.alert(
                      translate(
                        "Tài khoản của bạn đang đăng nhập tại thiết bị khác.",
                      ),
                    );
                  } else {
                    toast.error(
                      data?.Status === -1
                        ? translate("Tài khoản của bạn đã bị vô hiệu hoá.")
                        : translate("Mã QR Code không hợp lệ hoặc đã hết hạn."),
                      {
                        position: toast.POSITION.TOP_LEFT,
                        autoClose: 3000,
                      },
                    );
                    f7.dialog.close();
                  }
                } else {
                  setUserStorage(data.token, data);
                  emitCartRefetch();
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
                            set(
                              ref(database, `/qrcode/${QRStocks}/${QRToken}`),
                              null,
                            ).then(() => {
                              if (data?.acc_type === "M") {
                                setUserLoginStorage(data?.MobilePhone, null);
                              }
                              f7.dialog.close();
                              f7router.navigate("/", {
                                animate: true,
                                transition: "f7-flip",
                              });
                            });
                          },
                        },
                      );
                    } else {
                      setSubscribe(data, () => {
                        set(
                          ref(database, `/qrcode/${QRStocks}/${QRToken}`),
                          null,
                        ).then(() => {
                          f7.dialog.close();
                          f7router.navigate("/", {
                            animate: true,
                            transition: "f7-flip",
                          });
                        });
                      });
                    }
                  });
                  localStorage.setItem("_Subscribe", true);
                  window.Subscribe && window.Subscribe();
                }
              },
            },
          );
        },
      });
    });
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values, formikProps) =>
        onSubmit(values, { ...formikProps, open })
      }
      enableReinitialize={true}
      validationSchema={loginSchema}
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
            <div className="title">{translate("Đăng nhập tài khoản")}</div>
            <div className="page-login__form-item">
              <div className="position-relative">
                <input
                  className={clsx(
                    "input-customs",
                    errors.username &&
                      touched.username &&
                      "is-invalid solid-invalid",
                  )}
                  type="text"
                  value={values.username}
                  name="username"
                  autoComplete="off"
                  placeholder={translate("Tên tài khoản hoặc Số điện thoại")}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {values.username && (
                  <div
                    className="clear-value"
                    onClick={() => {
                      delete_cookie("USN");
                      delete_cookie("PWD");
                      setFieldValue("username", "", false);
                    }}
                  >
                    <i className="las la-times"></i>
                  </div>
                )}
              </div>
              {errors.username && touched.username && (
                <div className="text-danger font-size-min mt-3px">
                  {translateMessage(errors.username)}
                </div>
              )}
            </div>
            <div className="page-login__form-item">
              <div className="position-relative">
                <input
                  className={clsx(
                    "input-customs",
                    errors.password &&
                      touched.password &&
                      "is-invalid solid-invalid",
                  )}
                  type="password"
                  value={values.password}
                  name="password"
                  autoComplete="off"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder={translate("Mật khẩu")}
                />
                {values.password && (
                  <div
                    className="clear-value"
                    onClick={() => {
                      delete_cookie("PWD");
                      setFieldValue("password", "", false);
                    }}
                  >
                    <i className="las la-times"></i>
                  </div>
                )}
              </div>
              {errors.password && touched.password && (
                <div className="text-danger font-size-min mt-3px">
                  {translateMessage(errors.password)}
                </div>
              )}
            </div>
            <div className="page-login__form-item">
              <button
                type="submit"
                className={clsx(
                  "btn-login btn-me",
                  loginMutation.isLoading && "loading",
                )}
              >
                <span>{translate("Đăng nhập")}</span>
              </button>
              {!window?.GlobalConfig?.APP?.OnlyStaff && (
                <>
                  <div className="or">
                    <button
                      className="btn-qr"
                      type="button"
                      onClick={onLoginQR}
                    >
                      <i className="las la-qrcode"></i>
                    </button>
                  </div>
                </>
              )}
              {(window?.GlobalConfig?.SMSOTP ||
                !window?.GlobalConfig?.APP?.OnlyStaff) && (
                <div
                  className={clsx(
                    "d--f jc--sb mt-25px",
                    window?.GlobalConfig?.SMSOTP &&
                      !window?.GlobalConfig?.APP?.OnlyStaff
                      ? "jc--sb"
                      : "jc--c",
                  )}
                >
                  {!window?.GlobalConfig?.APP?.OnlyStaff && (
                    <div>
                      {window?.GlobalConfig?.APP?.ForgotSMS ? (
                        <Link href="/forgot-sms/">
                          {translate("Quên mật khẩu?")}
                        </Link>
                      ) : (
                        <Link href="/forgot/">
                          {translate("Quên mật khẩu?")}
                        </Link>
                      )}
                    </div>
                  )}
                  {window?.GlobalConfig?.SMSOTP &&
                    !window?.GlobalConfig?.SMSOTP_HIDE_LOGIN && (
                      <div>
                        <Link href="/login-otp/">
                          {translate("Đăng nhập bằng OTP")}
                        </Link>
                      </div>
                    )}
                </div>
              )}
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}

export default withLanguage(FormLogin);
