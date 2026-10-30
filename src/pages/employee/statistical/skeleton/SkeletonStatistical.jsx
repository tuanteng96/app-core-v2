import { withLanguage } from "../../../../i18n/react";
import { translate } from "../../../../i18n";
import React from "react";
import Skeleton from "react-loading-skeleton";

class SkeletonStatistical extends React.Component {
  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {}

  render() {
    return (
      <React.Fragment>
        <div className="page-render p-0">
          <div className="employee-statistical">
            <div className="employee-statistical__item">
              <div className="title">{translate("Chưa trả lương")}</div>
              <div className="tfooter">
                <div className="tr">
                  <div className="td">{translate("Dự kiến")}</div>
                  <div className="td">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
              </div>
            </div>
            <div className="employee-statistical__item">
              <div className="title">{translate("Lương cơ bản")}</div>
              <div className="head">
                <div className="tr">
                  <div className="td w-1">{translate("STT")}</div>
                  <div className="td w-2">{translate("Hạng mục")}</div>
                  <div className="td w-3">{translate("Giá trị")}</div>
                </div>
              </div>
              <div className="tbody">
                <div className="tr">
                  <div className="td w-1">1</div>
                  <div className="td w-2">{translate("Lương cơ bản")}</div>
                  <div className="td w-3">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
                <div className="tr">
                  <div className="td w-1">2</div>
                  <div className="td w-2">{translate("Ngày công yêu cầu")}</div>
                  <div className="td w-3">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
                <div className="tr">
                  <div className="td w-1">3</div>
                  <div className="td w-2">{translate("Phụ cấp")}</div>
                  <div className="td w-3">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
              </div>
            </div>
            <div className="employee-statistical__item">
              <div className="title">{translate("Trừ tiền")}</div>
              <div className="head">
                <div className="tr">
                  <div className="td w-1">{translate("STT")}</div>
                  <div className="td w-2">{translate("Hạng mục")}</div>
                  <div className="td w-3">{translate("Giá trị")}</div>
                </div>
              </div>
              <div className="tbody">
                <div className="tr">
                  <div className="td w-1">1</div>
                  <div className="td w-2">{translate("Ngày nghỉ")}</div>
                  <div className="td w-3">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
                <div className="tr">
                  <div className="td w-1">2</div>
                  <div className="td w-2">{translate("Phạt")}</div>
                  <div className="td w-3">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
              </div>
              <div className="tfooter">
                <div className="tr">
                  <div className="td">{translate("Tổng phạt")}</div>
                  <div className="td">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
              </div>
            </div>
            <div className="employee-statistical__item">
              <div className="title">{translate("Lương dịch vụ")}</div>
              <div className="head">
                <div className="tr">
                  <div className="td w-1">{translate("STT")}</div>
                  <div className="td w-2">{translate("Hạng mục")}</div>
                  <div className="td w-3">{translate("Giá trị")}</div>
                </div>
              </div>
              <div className="tbody">
                {Array(5)
                  .fill()
                  .map((item, index) => (
                    <div className="tr" key={index}>
                      <div className="td w-1">{index + 1}</div>
                      <div className="td w-2">
                        <Skeleton count={2} height={20} />
                      </div>
                      <div className="td w-3">
                        <Skeleton height={20} width={70} />
                      </div>
                    </div>
                  ))}
              </div>
              <div className="tfooter">
                <div className="tr">
                  <div className="td">{translate("Tổng ")}</div>
                  <div className="td">
                    <Skeleton height={20} width={70} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  }
}
export default withLanguage(SkeletonStatistical);
