import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { useState } from "react";
import { Link, Navbar, Page, f7 } from "framework7-react";
import axios from "axios";
import httpCommon from "../../service/http-common";
import {
  OPEN_QRCODE,
  SEND_TOKEN_FIREBASE,
  SET_BACKGROUND,
} from "../../constants/prom21";
import { toast } from "react-toastify";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { toAbsoluteUrl } from "../../constants/assetPath";
import { iOS } from "../../constants/helpers";
import DeviceHelpers from "../../constants/DeviceHelpers";
import { setSubscribe } from "../../constants/subscribe";
import { ref, set } from "firebase/database";
import { database } from "../../firebase/firebase";
import {
  setStockIDStorage,
  setStockNameStorage,
  setUserLoginStorage,
  setUserStorage,
} from "../../constants/user";
import userService from "../../service/user.service";

let configs = window?.GlobalConfig?.APP?.isMultiConfig || null;

const brandSchema = Yup.object().shape({
  Domain: Yup.string()
    .matches(
      /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
      () => translate("Tên miền không hợp lệ"),
    )
    .required(() => translate("Vui lòng nhập mật tên miền.")),
});

const FormSubmit = ({ onSubmit }) => {
  const [inititalValues, setInititalValues] = useState({
    Domain: "",
    Username: "",
    Password: "",
  });
  return (
    <Formik
      initialValues={inititalValues}
      onSubmit={onSubmit}
      enableReinitialize={true}
      validationSchema={brandSchema}
    >
      {(formikProps) => {
        const {
          values,
          touched,
          errors,
          handleChange,
          handleBlur,
          setFieldValue,
          submitForm,
        } = formikProps;

        return (
          <Form
            className="d--f fd--c"
            style={{
              background: "#FAF7F2",
              padding: "24px",
              gap: "24px",
            }}
          >
            <div>
              <div className="mb-5px fw-500">{translate("Tên miền chi nhánh")}</div>
              <div className="position-relative">
                <div
                  className="position-absolute top-0 left-0 d--f ai--c jc--c h-100"
                  style={{
                    width: "48px",
                    color: "#fda4af",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                </div>
                <input
                  style={{
                    boxShadow: "0 2px 10px rgb(0,0,0,0.02)",
                    color: "#44403c",
                    height: "52px",
                    borderRadius: "0.75rem",
                    fontSize: "15px",
                    padding: "0 16px 0 48px",
                  }}
                  className="bg-white w-100 input-brand fw-500"
                  type="text"
                  placeholder={translate("vd: spa.tienmien.com")}
                  value={values.Domain}
                  name="Domain"
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </div>
            </div>
            <div>
              <div className="mb-5px fw-500">{translate("Tên tài khoản")}</div>
              <div className="position-relative">
                <div
                  className="position-absolute top-0 left-0 d--f ai--c jc--c h-100"
                  style={{
                    width: "48px",
                    color: "#fda4af",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx={12} cy={7} r={4} />
                  </svg>
                </div>
                <input
                  value={values.Username}
                  style={{
                    boxShadow: "0 2px 10px rgb(0,0,0,0.02)",
                    color: "#44403c",
                    height: "52px",
                    borderRadius: "0.75rem",
                    fontSize: "15px",
                    padding: "0 16px 0 48px",
                  }}
                  className="bg-white w-100 input-brand fw-500"
                  type="text"
                  placeholder={translate("Số điện thoại hoặc tài khoản")}
                  name="Username"
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </div>
            </div>
            <div>
              <div className="mb-5px fw-500">{translate("Mật khẩu")}</div>
              <div className="position-relative">
                <div
                  className="position-absolute top-0 left-0 d--f ai--c jc--c h-100"
                  style={{
                    width: "48px",
                    color: "#fda4af",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width={18} height={11} x={3} y={11} rx={2} ry={2} />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <input
                  value={values.Password}
                  style={{
                    boxShadow: "0 2px 10px rgb(0,0,0,0.02)",
                    color: "#44403c",
                    height: "52px",
                    borderRadius: "0.75rem",
                    fontSize: "15px",
                    padding: "0 16px 0 48px",
                  }}
                  className="bg-white w-100 input-brand fw-500"
                  type="password"
                  placeholder={translate("Nhập mật khẩu")}
                  name="Password"
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
              </div>
            </div>
            <div>
              <button
                disabled={
                  !values.Domain || !values.Password || !values.Username
                }
                className="text-white text-uppercase fw-600"
                style={{
                  height: "56px",
                  boxShadow: "0 4px 6px -1px #fecdd3, 0 2px 4px -2px #fecdd3",
                  borderRadius: "0.75rem",
                  background: "#fb7185",
                  border: "none",
                  fontSize: "15px",
                  opacity:
                    !values.Domain || !values.Password || !values.Username
                      ? ".4"
                      : "1",
                }}
                type="submit"
              >{translate("Đăng nhập")}</button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

class Report extends React.Component {
  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {}

  onSubmit = (values, { resetForm, setFieldError }) => {
    f7.dialog.preloader(translate("Đang thực hiện ..."));

    let Domain =
      "https://" +
      values.Domain.replaceAll("https://", "").replaceAll("http://", "");
    axios
      .get(Domain + "/brand/global/Global.json")
      .then(({ data }) => {
        DeviceHelpers.get({
          success: ({ deviceId }) => {
            axios
              .get(
                `${Domain}/app/index.aspx?cmd=authen&USN=${values.Username}&PWD=${encodeURIComponent(
                  values.Password,
                )}&deviceid=${deviceId}&v=${
                  window?.GlobalConfig?.APP?.DeviceCheck ? "2" : ""
                }`,
              )
              .then((rs) => {
                if (rs?.data?.error) {
                  toast.error(translate("Tài khoản hoặc mật khẩu không hợp lệ."));
                  f7.dialog.close();
                } else {
                  // Set New Brands
                  if (data && data.APP && data.APP.Css) {
                    for (const key in data.APP.Css) {
                      document.documentElement.style.setProperty(
                        key,
                        data.APP.Css[key],
                      );
                    }
                  }
                  SET_BACKGROUND(data?.APP?.Css["--ezs-color"] + ";0");

                  if (data.APP.FontSize && data.APP.FontSize.length > 0) {
                    for (let key of data.APP.FontSize) {
                      document.documentElement.style.setProperty(
                        key.name,
                        key.size,
                      );
                    }
                  }

                  window.GlobalConfig = data;
                  window.dispatchEvent(new Event("app:config-ready"));

                  window.SERVER = Domain;

                  httpCommon.defaults.baseURL = Domain;

                  localStorage.setItem("DOMAIN", Domain);
                  localStorage.setItem("GlobalConfig", JSON.stringify(data));

                  resetForm();

                  // Set Login
                  const userData = rs?.data;
                  const token = userData.token;
                  setUserStorage(token, userData);
                  
                  SEND_TOKEN_FIREBASE().then(async (response) => {
                    
                    await new Promise(async (resolve, reject) => {
                      if (!response.error && response.Token) {
                        
                        await userService.authSendTokenFirebase({
                          Token: response.Token,
                          ID: userData.ID,
                          Type: userData.acc_type,
                        });
                        resolve();
                      } else {
                        console.log("Vào 2", userData)
                        setSubscribe(userData, async () => {
                          await userService.authSendTokenFirebase({
                            Token: f7?.device?.os || "BROWSER_NOT_SPECIFIED",
                            ID: userData.ID,
                            Type: userData.acc_type,
                          });
                        });
                        resolve();
                      }
                    });
                    
                    userData?.ByStockID &&
                      setStockIDStorage(userData.ByStockID);
                    userData?.StockName &&
                      setStockNameStorage(userData.StockName);
                    setUserLoginStorage(values.Username, values.Password);

                    localStorage.setItem("_Subscribe", true);
                    window.Subscribe && window.Subscribe();

                    setTimeout(() => {
                      f7.dialog.close();
                      f7.views.main.router.navigate("/", {
                        animate: true,
                        transition: "f7-flip",
                      });
                    }, 300);
                  }).catch((e) => {
                    console.log("SEND_TOKEN_FIREBASE", e)
                  });
                }
              });
          },
        });
      })
      .catch(() => {
        f7.dialog.close();
        setFieldError("Domain", translate("Tên miền không hợp lệ."));
      });
  };

  render() {
    return (
      <Page name="CHOOSE_GOBEAUTY_LOGIN" noNavbar noToolbar>
        <div
          className="h-100"
          style={{
            background: "#FAF7F2",
          }}
        >
          <div
            className="d--f jc--sb"
            style={{
              height: "var(--f7-navbar-height)",
            }}
          >
            <Link
              noLinkClass
              className="d--f ai--c jc--c"
              style={{
                width: "48px",
                color: "#000",
              }}
              back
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
                  d="M15.75 19.5 8.25 12l7.5-7.5"
                />
              </svg>
            </Link>
            <div
              className="d--f ai--c fw-600"
              style={{
                fontSize: "16px",
              }}
            >{translate("Đăng nhập")}</div>
            <div
              style={{
                width: "48px",
              }}
            ></div>
          </div>
          <FormSubmit onSubmit={this.onSubmit} />
        </div>
      </Page>
    );
  }
}
export default withLanguage(Report);
