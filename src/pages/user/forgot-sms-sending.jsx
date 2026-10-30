import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import { f7, Link, Page } from "framework7-react";
import userService from "../../service/user.service";
import { toast } from "react-toastify";
import { getCssVar, hexToLightColor, iOS } from "../../constants/helpers";
import { SERVER_APP } from "../../constants/config";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { SMS_PHONE } from "../../constants/prom21";

export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {}

  handleChangeInput = (event) => {};

  handleSubmit = (event) => {
    f7.dialog.preloader(translate("Đang thực hiện..."));
    SMS_PHONE(
      JSON.stringify({
        phone: "0779262853",
        text: `Matkhau${window.DOMAIN.replace("https://", "").replace(".", "-")}`,
        callback: "CloseF7",
      }),
    );

    setTimeout(() => {
      f7.dialog.close();
      this.$f7router.back();
    }, 300);
  };

  formatPhone = (phone = "") =>
    phone.replace(/\D/g, "").replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3");

  formatCode = (str = "") => str.replace(/^([^\d]+)(\d+)$/, "$1 $2");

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
            <div
              className="px-20px bz-bb pt-40px d--f fd--c"
              style={{ gap: "30px" }}
            >
              <div
                className="position-relative d--f ai--c jc--c"
                style={{ gap: "12px" }}
              >
                <div
                  className="text-uppercase fw-700"
                  style={{ fontSize: "13px" }}
                >{translate("Sử dụng SIM")}</div>
                <div
                  className="position-relative d--f fw-700"
                  style={{
                    gap: "0.375rem",
                    background: "rgb(243 244 246 / 0.7)",
                    borderRadius: "9999px",
                    padding: "0.25rem 0.75rem",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    style={{ width: "18px", color: "#6b7280" }}
                  >
                    <path d="M10.5 18.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z" />
                    <path
                      fillRule="evenodd"
                      d="M8.625.75A3.375 3.375 0 0 0 5.25 4.125v15.75a3.375 3.375 0 0 0 3.375 3.375h6.75a3.375 3.375 0 0 0 3.375-3.375V4.125A3.375 3.375 0 0 0 15.375.75h-6.75ZM7.5 4.125C7.5 3.504 8.004 3 8.625 3H9.75v.375c0 .621.504 1.125 1.125 1.125h2.25c.621 0 1.125-.504 1.125-1.125V3h1.125c.621 0 1.125.504 1.125 1.125v15.75c0 .621-.504 1.125-1.125 1.125h-6.75A1.125 1.125 0 0 1 7.5 19.875V4.125Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {this.formatPhone(this.$f7route.params.phone)}
                </div>
              </div>
              <div>
                <div
                  className="text-uppercase fw-700 mb-10px text-center"
                  style={{ fontSize: "13px", color: "#94a3b8" }}
                >{translate("Soạn tin nhắn")}</div>
                <div className="position-relative input-sms-code">
                  <input
                    disabled
                    value={`Matkhau${window.DOMAIN.replace("https://", "").replace(".", "_")}`}
                    type="text"
                    className="w-100 fw-700"
                    style={{
                      height: "70px",
                      borderRadius: "0.75rem",
                      border: "1px solid #a7f3d0",
                      background: "rgb(236 253 245 / 0.2)",
                      padding: "0 16px",
                      fontSize: "18px",
                      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                      color: "#059669",
                    }}
                  />
                  <CopyToClipboard
                    text={`Matkhau${window.DOMAIN.replace("https://", "").replace(".", "_")}`}
                    onCopy={() => {
                      toast.success(translate("Đã Copy !"), {
                        position: toast.POSITION.TOP_LEFT,
                        autoClose: 1000,
                      });
                    }}
                  >
                    <div
                      className="top-0 right-0"
                      style={{
                        position: "absolute",
                        height: "100%",
                        width: "65px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#1f8854",
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        style={{ width: "24px" }}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"
                        />
                      </svg>
                    </div>
                  </CopyToClipboard>
                </div>
              </div>
              <div>
                <div
                  className="text-uppercase fw-700 mb-10px text-center d--f ai--c jc--c"
                  style={{ fontSize: "13px", color: "#94a3b8", gap: "10px" }}
                >{translate("Gửi đến số")}<CopyToClipboard
                    text={"0779262853"}
                    onCopy={() => {
                      toast.success(translate("Đã Copy !"), {
                        position: toast.POSITION.TOP_LEFT,
                        autoClose: 1000,
                      });
                    }}
                  >
                    <div
                      style={{
                        background: "rgba(243, 244, 246, 0.7)",
                        borderRadius: "9999px",
                        height: "30px",
                        width: "30px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        style={{ width: "18px" }}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"
                        />
                      </svg>
                    </div>
                  </CopyToClipboard>
                </div>

                <div
                  className="position-relative d--f ai--c jc--c"
                  style={{ gap: "5px" }}
                >
                  {"0779262853".split("").map((item, index) => (
                    <div
                      key={index}
                      className="d--f ai--c jc--c fw-700"
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "0.75rem",
                        border: "1px solid #e2e8f0",
                        background: "#f8fafc",
                        fontSize: "15px",
                        boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "rgb(239 246 255 / 0.7)",
                  border: "1px solid #dbeafe",
                  padding: "1rem",
                  borderRadius: "1rem",
                  gap: "0.75rem",
                  display: "flex",
                }}
              >
                <div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    data-lucide="info"
                    aria-hidden="true"
                    style={{ color: "#3b82f6" }}
                  >
                    <circle cx={12} cy={12} r={10} />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <div className="fw-500" style={{ color: "#4b5563" }}>{translate("Sau khi nhắn tin thành công, bạn có thể thực hiện đăng nhập lại tài khoản với mật khẩu:")}<div
                    style={{
                      color: "rgb(59, 130, 246)",
                      fontWeight: "bold",
                      display: "inline-flex",
                      alignItems: "center",
                      border: "1px solid rgb(191 219 254 / 60%)",
                      background: "#fff",
                      borderRadius: "0.5rem",
                      gap: "0.375rem",
                      marginLeft: "0.25rem",
                      padding: "0.125rem 0.5rem",
                    }}
                  >
                    1234
                    <CopyToClipboard
                      text={"1234"}
                      onCopy={() => {
                        toast.success(translate("Đã Copy !"), {
                          position: toast.POSITION.TOP_LEFT,
                          autoClose: 1000,
                        });
                      }}
                    >
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                          style={{ width: "18px" }}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"
                          />
                        </svg>
                      </div>
                    </CopyToClipboard>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="p-20px">
            <button
              type="button"
              style={{
                height: "60px",
                background: "var(--ezs-color)",
                borderRadius: "0.75rem",
                border: "none",
                fontSize: "16px",
                gap: "12px",
              }}
              className="w-100 fw-700 text-uppercase d--f ai--c jc--c text-white"
              onClick={this.handleSubmit}
            >{translate("Gửi ngay")}<svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{ width: "22px", transform: "rotate(-45deg)" }}
              >
                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
              </svg>
            </button>
            <div className="mt-20px d--f ai--c jc--c">
              <div
                className="fw-600"
                style={{
                  color: "#94a3b8",
                }}
                onClick={() => {
                  this.$f7router.back();
                }}
              >{translate("Thay đổi số điện thoại")}</div>
            </div>
          </div>
        </div>
      </Page>
    );
  }
});
