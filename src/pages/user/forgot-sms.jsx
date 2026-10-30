import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import { f7, Link, Page } from "framework7-react";
import userService from "../../service/user.service";
import { toast } from "react-toastify";
import { getCssVar, hexToLightColor, iOS } from "../../constants/helpers";
import { SERVER_APP } from "../../constants/config";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      Phone: "",
    };
  }

  componentDidMount() {}

  handleChangeInput = (event) => {
    this.setState({ Phone: event.target.value });
  };

  handleSubmit = (event) => {
    f7.views.main.router.navigate(`/forgot-sms/${this.state.Phone}/`);
    this.setState({ Phone: "" });
  };

  render() {
    return (
      <Page noNavbar noToolbar name="forgot" className="bg-white">
        <div className="h-100 d--f fd--c jc--sb">
          <div>
            <div
              style={{
                background: "var(--ezs-color)",
                clipPath: "ellipse(90% 100% at 50% 0%)",
                height: "60px",
              }}
            >
              <div style={{ height: "var(--f7-navbar-height)" }}>
                <Link
                  style={{ width: "48px" }}
                  back
                  noLinkClass
                  className="text-white h-100 d--f ai--c jc--c"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    style={{ width: "22px" }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 19.5 8.25 12l7.5-7.5"
                    />
                  </svg>
                </Link>
              </div>
            </div>
            <div className="px-20px bz-bb pt-40px">
              <div className="position-relative mb-20px">
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    boxShadow:
                      "0 10px 15px -3px rgb(99 102 241 / 0.2), 0 4px 6px -4px rgb(99 102 241 / 0.2)",
                    background: `linear-gradient(to top right, var(--ezs-color) , ${hexToLightColor(getCssVar("--ezs-color"), 50)}`,
                    borderRadius: "1rem",
                  }}
                  className="d--f ai--c jc--c text-white absolute"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-25px"
                  >
                    <path
                      fillRule="evenodd"
                      d="M15.75 1.5a6.75 6.75 0 0 0-6.651 7.906c.067.39-.032.717-.221.906l-6.5 6.499a3 3 0 0 0-.878 2.121v2.818c0 .414.336.75.75.75H6a.75.75 0 0 0 .75-.75v-1.5h1.5A.75.75 0 0 0 9 19.5V18h1.5a.75.75 0 0 0 .53-.22l2.658-2.658c.19-.189.517-.288.906-.22A6.75 6.75 0 1 0 15.75 1.5Zm0 3a.75.75 0 0 0 0 1.5A2.25 2.25 0 0 1 18 8.25a.75.75 0 0 0 1.5 0 3.75 3.75 0 0 0-3.75-3.75Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <div
                className="fw-600 mb-5px"
                style={{
                  fontSize: "1.8rem",
                  letterSpacing: "-0.025em",
                }}
              >{translate("Quên mật khẩu")}</div>
              <div style={{ color: "#64748b" }} className="mb-30px">{translate("Hãy nhập số điện thoại đăng ký tài khoản của bạn để khôi phục mật khẩu dễ dàng.")}</div>
              <div>
                <div
                  className="text-uppercase fw-700 mb-5px"
                  style={{ fontSize: "13px", color: "#94a3b8" }}
                >{translate("Số điện thoại đăng ký")}</div>
                <div className="position-relative input-sms-code">
                  <input
                    type="text"
                    placeholder={translate("Nhập số điện thoại")}
                    className="w-100 fw-700"
                    style={{
                      height: "60px",
                      borderRadius: "0.75rem",
                      border: "1px solid #e2e8f0",
                      background: "#f8fafc",
                      padding: "0 16px 0 55px",
                      fontSize: "18px",
                      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                    }}
                    value={this.state.Phone}
                    onChange={this.handleChangeInput}
                  />
                  <div
                    className="top-0 left-0"
                    style={{
                      position: "absolute",
                      height: "100%",
                      width: "55px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#94a3b8",
                      pointerEvents: "none",
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      style={{ width: "20px" }}
                    >
                      <path
                        fillRule="evenodd"
                        d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="p-20px">
            <button
              disabled={!this.state.Phone}
              type="button"
              style={{
                height: "54px",
                background: "var(--ezs-color)",
                borderRadius: "0.75rem",
                border: "none",
                fontSize: "16px",
                gap: "12px",
                opacity: !this.state.Phone ? 0.5 : 1,
              }}
              className="w-100 fw-700 text-uppercase d--f ai--c jc--c text-white"
              onClick={this.handleSubmit}
            >{translate("Tiếp tục")}<svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{ width: "18px" }}
              >
                <path
                  fillRule="evenodd"
                  d="M12.97 3.97a.75.75 0 0 1 1.06 0l7.5 7.5a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 1 1-1.06-1.06l6.22-6.22H3a.75.75 0 0 1 0-1.5h16.19l-6.22-6.22a.75.75 0 0 1 0-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </Page>
    );
  }
});
