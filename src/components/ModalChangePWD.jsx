import { withLanguage } from "../i18n/react";
import { translateMessage, translate } from "../i18n";
import React from "react";
import { Button, Sheet } from "framework7-react";
import { Form, Formik } from "formik";
import * as Yup from "yup";

const pwdSchema = Yup.object().shape({
  password: Yup.string()
    .min(4, () => translate("Mật khẩu phải có ít nhất 4 kí tự."))
    .required(() => translate("Vui lòng nhập mật khẩu mới.")),
  re_password: Yup.string()
    .required(() => translate("Vui lòng nhập lại mật khẩu mới."))
    .oneOf([Yup.ref("password"), null], () => translate("Mật khẩu không trùng khớp.")),
});

class ModalChangePWD extends React.Component {
  constructor() {
    super();
    this.state = {};
  }
  componentDidMount() {}

  render() {
    const { onChangePWD } = this.props;
    return (
      <Formik
        initialValues={{
          password: "",
          re_password: "",
        }}
        onSubmit={onChangePWD}
        enableReinitialize={true}
        validationSchema={pwdSchema}
      >
        {(formikProps) => {
          const { values, touched, errors, handleChange, handleBlur } =
            formikProps;

          return (
            <Form>
              <div className="p-15px">
                <div className="text-danger font-size-xs line-height-sm">{translate("Bạn cần thay đổi mật khẩu mặc định để đảm bảo thông tin cá nhân được bảo mật.")}</div>
                <div className="mt-12px">
                  <label className="font-size-xs mb-2px d-block">{translate("Mật khẩu mới")}</label>
                  <input
                    name="password"
                    className={`input-customs w-100 h-40px px-10px rounded-sm ${
                      errors.password && touched.password
                        ? "is-invalid solid-invalid"
                        : ""
                    }`}
                    value={values.password}
                    type="password"
                    placeholder={translate("Nhập mật khẩu mới")}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  <div className="text-danger font-size-min mt-3px">
                    {translateMessage(errors.password && touched.password && errors.password)}
                  </div>
                </div>
                <div className="mt-12px">
                  <label className="font-size-xs mb-2px d-block">{translate("Nhập lại khẩu mới")}</label>
                  <input
                    name="re_password"
                    className={`input-customs w-100 h-40px px-10px rounded-sm ${
                      errors.re_password && touched.re_password
                        ? "is-invalid solid-invalid"
                        : ""
                    }`}
                    type="password"
                    placeholder={translate("Nhập lại mật khẩu mới")}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.re_password}
                  />
                  <div className="text-danger font-size-min mt-3px">
                    {translateMessage(errors.re_password &&
                      touched.re_password &&
                      errors.re_password)}
                  </div>
                </div>
                <div className="mt-12px">
                  <Button
                    fill
                    className="h-40px d--f ai--c jc--c rounded-sm bg-ezs"
                    type="submit"
                  >{translate("Thay đổi mật khẩu")}</Button>
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>
    );
  }
}
export default withLanguage(ModalChangePWD);
