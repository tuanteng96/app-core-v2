import { withLanguage } from "../../../../i18n/react";
import { translate } from "../../../../i18n";
import { Col, Row } from "framework7-react";
import React from "react";
import Skeleton from "react-loading-skeleton";

class SkeletonDetail extends React.Component {
  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {}

  render() {
    return (
      <React.Fragment>
        <ul>
          <li>
            <span className="w-100">{translate("Dịch vụ")}</span>
            <span className="w-100">
              <Skeleton height={18} count={2} />
            </span>
          </li>
          <li>
            <span>{translate("Khách hàng")}</span>
            <span>
              <Skeleton width={80} height={18} />
            </span>
          </li>
          <li>
            <span>{translate("Địa chỉ")}</span>
            <span>
              <Skeleton width={90} height={18} />
            </span>
          </li>
          <li>
            <span>{translate("Công nợ")}</span>
            <span>
              <Skeleton width={60} height={18} />
            </span>
          </li>

          <li>
            <span className="w-100">{translate("Ghi chú")}</span>
            <span className="w-100">
              <Skeleton count={1} />
            </span>
          </li>
          <li>
            <span>{translate("Số điện thoại")}</span>
            <span>
              <Skeleton width={80} height={18} />
            </span>
          </li>
          <li>
            <span>{translate("Thời gian")}</span>
            <span>
              <Skeleton width={60} height={18} />
            </span>
          </li>
          <li>
            <span>{translate("Số phút")}</span>
            <span>
              <Skeleton width={30} height={18} />{translate("p /Ca")}</span>
          </li>
          <li>
            <span>{translate("Điểm")}</span>
            <span>
              <Skeleton count={1} height={18} />
            </span>
          </li>
          <li>
            <span className="w-100">{translate("Nhân viên thực hiện")}</span>
            <span className="w-100">
              <Skeleton width={90} height={18} />
            </span>
          </li>
          <li>
            <span className="w-100">{translate("Phụ phí")}</span>
            <span className="w-100">
              <Skeleton count={1} height={18} />
            </span>
          </li>
        </ul>
      </React.Fragment>
    );
  }
}
export default withLanguage(SkeletonDetail);
