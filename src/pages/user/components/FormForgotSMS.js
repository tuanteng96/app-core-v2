import { withLanguage } from "../../../i18n/react";
import { translateMessage, translate } from "../../../i18n";
import React, { useState } from "react";
import PickerVerify from "./PickerVerify";
import { Form, Formik } from "formik";
import clsx from "clsx";
import * as Yup from "yup";
import UserService from "../../../service/user.service";
import { useMutation } from "react-query";
import { toast } from "react-toastify";

const forgotSchema = Yup.object().shape({
  phone: Yup.string().required(() =>
    translate("Vui lòng nhập Số điện thoại hoặc Email."),
  ),
});

const convertError = (error) => {
  if (error === "EMAIL_WRONG") {
    return translate("Email hoặc số điện thoại không hợp lệ.");
  }
  if (error === "EMAIL_NOT_REG") {
    return translate("Email hoặc số điện thoại chưa đăng ký.");
  }
  if (error === "FORGET_METHOD_OVER_SECTION") {
    return translate("Vượt quá số lượng đổi mật khẩu trong ngày.");
  }
  if (error === "PHONE_NOT_REG") {
    return translate("Số điện thoại chưa được đăng ký.");
  }
  return error;
};

const validateEmail = (email) => {
  return String(email)
    .toLowerCase()
    .match(
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
    );
};

function FormForgotSMS({ f7, f7router }) {
  const [initialValues] = useState({ phone: "" });

  const forgetMutation = useMutation({
    mutationFn: async (body) => {
      let { data } = await UserService.authForget(body);
      return data;
    },
  });

  const sendOTPMutation = useMutation({
    mutationFn: (body) => UserService.sendStringee(body),
  });

  const existPhoneMutation = useMutation({
    mutationFn: async (body) => {
      let { data } = await UserService.existPhone(body.phone);
      return data?.data;
    },
  });

  const onSubmit = (values, { open, setFieldError }) => {
    if (validateEmail(values.phone)) {
      var bodyFormData = new FormData();
      bodyFormData.append("input", values.phone);
      bodyFormData.append("loading", true);
      bodyFormData.append("mess", "");
      bodyFormData.append("error", "");
      bodyFormData.append("currentPhoneNumber", "");
      forgetMutation.mutate(bodyFormData, {
        onSettled: (data) => {
          if (data.error) {
            setFieldError("phone", convertError(data.error));
          } else {
            f7router.navigate("/forgot-change/");
          }
        },
      });
    } else {
      f7.dialog.preloader(translate("Đang gửi OTP ..."));
      existPhoneMutation.mutate(
        { phone: values.phone },
        {
          onSuccess: (rs) => {
            if (rs && rs.length > 0) {
              let CrMember = rs.find((item) => item.suffix === values.phone);
              if (!CrMember) {
                f7.dialog.close();
                setFieldError(
                  "phone",
                  translate("Số điện thoại chưa được đăng ký."),
                );
                return;
              }
              const MemberID = CrMember?.id;
              let TranOTP = {
                TranOTP: {
                  MemberID,
                  IsNoti: false,
                  IsZALOZNS: false,
                  IsSMS: false,
                },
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
                  if (data?.error) {
                    toast.error(
                      "Chưa thể gửi mã OTP. Vui lòng thử lại sau ít phút." ||
                        data.error,
                    );
                    f7.dialog.close();
                    if (window?.GlobalConfig?.SMSOTP_HIDE_LOGIN) {
                      new Promise((resolve, reject) => {
                        open({
                          Phone: values.phone,
                          MemberID: MemberID,
                          resolve,
                        });
                      }).then(({ login, code }) => {
                        if (login && code) {
                          f7router.navigate(
                            `/forgot-change/?phone=${values.phone}&code=${code}`,
                          );
                        }
                      });
                    }
                  } else {
                    new Promise((resolve, reject) => {
                      f7.dialog.close();

                      open({
                        Phone: values.phone,
                        MemberID: MemberID,
                        resolve,
                      });
                    }).then(({ login, code }) => {
                      if (login && code) {
                        f7router.navigate(
                          `/forgot-change/?phone=${values.phone}&code=${code}`,
                        );
                      }
                    });
                  }
                },
              });
            } else {
              f7.dialog.close();
              setFieldError(
                "phone",
                translate("Số điện thoại chưa được đăng ký."),
              );
            }
          },
        },
      );
    }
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
          validationSchema={forgotSchema}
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
              <Form
                style={{
                  padding: "0 20px",
                }}
              >
                <div className="page-login__form-item">
                  <div className="position-relative">
                    <input
                      autoComplete="off"
                      name="phone"
                      className={clsx(
                        "input-customs",
                        errors.phone &&
                          touched.phone &&
                          "is-invalid solid-invalid",
                      )}
                      value={values.phone}
                      placeholder={translate("Số điện thoại hoặc Email")}
                      onChange={handleChange}
                      onBlur={handleChange}
                    />
                    {values.phone && (
                      <div
                        className="clear-value"
                        onClick={() => {
                          setFieldValue("phone", "", false);
                        }}
                      >
                        <i className="las la-times"></i>
                      </div>
                    )}
                  </div>
                  {errors.phone && touched.phone && (
                    <div className="text-danger font-size-min mt-3px text-left">
                      {translateMessage(errors.phone)}
                    </div>
                  )}
                </div>
                <div className="page-login__form-item">
                  <button
                    type="submit"
                    className={clsx(
                      "btn-login btn-me",
                      forgetMutation.isLoading && "loading",
                    )}
                  >
                    <span>{translate("Nhận mã")}</span>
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

export default withLanguage(FormForgotSMS);
