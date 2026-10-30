import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React from "react";
import SkeletonCardScheduling from "./SkeletonCardScheduling";
import PageNoData from "../../../components/PageNoData";
import moment from "moment";
import { Col, Row } from "framework7-react";
import clsx from "clsx";

class CardSchedulingComponent extends React.Component {
  constructor() {
    super();
    this.state = {};
  }

  componentDidMount() {}

  getStatus = (Status) => {
    if (Status === "XAC_NHAN") {
      return {
        Bg: "#e1f0ff",
        Color: "#3699ff",
        Text: translate("Xác nhận"),
      };
    }
    if (Status === "CHUA_XAC_NHAN") {
      return {
        Bg: "#ffedd5",
        Color: "#ea580c",
        Text: translate("Chưa xác nhận"),
      };
    }
    if (Status === "KHACH_KHONG_DEN") {
      return {
        Bg: "#FFE2E5",
        Color: "#f64e60",
        Text: translate("Khách không đến"),
      };
    }
    if (Status === "KHACH_DEN") {
      return {
        Bg: "#d1fae5",
        Color: "#059669",
        Text: translate("Khách đến"),
      };
    }
    if (Status === "TU_CHOI") {
      return {
        Bg: "#FFE2E5",
        Color: "#f64e60",
        Text: translate("Khách huỷ lịch"),
      };
    }
    if (Status === "doing") {
      return {
        Bg: "#ffedd5",
        Color: "#ea580c",
        Text: translate("Đang thực hiện"),
      };
    }
    if (Status === "done") {
      return {
        Bg: "#d1fae5",
        Color: "#059669",
        Text: translate("Hoàn thành"),
      };
    }
    return {
      Color: "warning",
      Text: translate("Chưa xác định"),
    };
  };

  render() {
    const { listBooking, listExpected, loading, onDelete, f7, isBook } =
      this.props;
    return (
      <div
        className="chedule-manage__lst d--f fd--c"
        style={{
          gap: "15px",
          padding: "16px 16px 24px 16px",
        }}
      >
        {loading && <SkeletonCardScheduling />}
        {!loading && (
          <>
            {isBook && (
              <>
                {listBooking && listBooking.length > 0 ? (
                  listBooking
                    .flatMap((x) => x.items || [])
                    .map((item, index) => (
                      <div
                        className="bg-white p-15px"
                        style={{
                          borderRadius: "1rem",
                          overflow: "hidden",
                          borderLeft: `4px solid ${this.getStatus(item?.Status).Color}`,
                        }}
                        key={index}
                      >
                        <div
                          className="text-uppercase fw-700 mb-10px"
                          style={{
                            background: this.getStatus(item?.Status).Bg,
                            borderRadius: "9999px",
                            padding: "0.25rem 0.5rem 0.1rem 0.5rem",
                            fontSize: "10px",
                            color: this.getStatus(item?.Status).Color,
                            display: "inline-block",
                          }}
                        >
                          {this.getStatus(item?.Status).Text}
                        </div>
                        <div
                          className="fw-700"
                          style={{
                            fontSize: "16px",
                          }}
                        >
                          {item.RootTitles || translate("Chưa có dịch vụ")}
                        </div>
                        <div
                          className="mt-6px d--f"
                          style={{
                            color: "#6b7280",
                            gap: "16px",
                          }}
                        >
                          <div
                            className="d--f ai--c"
                            style={{
                              gap: "5px",
                            }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M8 2v4" />
                              <path d="M16 2v4" />
                              <rect width={18} height={18} x={3} y={4} rx={2} />
                              <path d="M3 10h18" />
                            </svg>

                            {moment(item.BookDate).format("DD/MM/YYYY")}
                          </div>
                          <div
                            className="d--f ai--c"
                            style={{
                              gap: "5px",
                            }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <circle cx={12} cy={12} r={10} />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>

                            {moment(item.BookDate).format("HH:mm")}
                          </div>
                        </div>
                        <div
                          className="mt-8px"
                          style={{
                            color: "#6b7280",
                            fontStyle: "italic",
                          }}
                        >
                          {[
                            item?.UserServices && item?.UserServices.length > 0
                              ? item?.UserServices.map((x) => x.FullName).join(
                                  "",
                                )
                              : "",
                            item?.Stock?.Title,
                          ]
                            .filter((x) => x)
                            .join(" | ")}
                        </div>
                        {(item?.Status === "XAC_NHAN" ||
                          item?.Status === "CHUA_XAC_NHAN") && (
                          <div
                            className="mt-15px d--f"
                            style={{
                              gap: "12px",
                            }}
                          >
                            <button
                              style={{
                                border: "none",
                                height: "34px",
                                borderRadius: "5px",
                              }}
                              onClick={() =>
                                f7.navigate(`/schedule/${item.ID}?userid=${item?.UserID || ''}`)
                              }
                              className="bg-primary text-white fw-600"
                            >{translate("Thay đổi lịch")}</button>
                            <button
                              style={{
                                border: "none",
                                height: "34px",
                                borderRadius: "5px",
                              }}
                              onClick={() => onDelete(item)}
                              className="bg-danger text-white fw-600"
                            >{translate("Hủy Lịch")}</button>
                          </div>
                        )}
                      </div>
                    ))
                ) : (
                  <PageNoData text={translate("Bạn chưa có lịch dịch vụ nào ?")} />
                )}
              </>
            )}
            {!isBook && (
              <>
                {listExpected && listExpected.length > 0 ? (
                  listExpected
                    .flatMap((x) => x.items || [])
                    .map((item, index) => (
                      <div
                        className="bg-white p-15px"
                        style={{
                          borderRadius: "1rem",
                          overflow: "hidden",
                          borderLeft: `4px solid ${this.getStatus(item?.Status).Color}`,
                        }}
                        key={index}
                      >
                        <div
                          className="text-uppercase fw-700 mb-10px"
                          style={{
                            background: this.getStatus(item?.Status).Bg,
                            borderRadius: "9999px",
                            padding: "0.25rem 0.5rem 0.1rem 0.5rem",
                            fontSize: "10px",
                            color: this.getStatus(item?.Status).Color,
                            display: "inline-block",
                          }}
                        >
                          {this.getStatus(item?.Status).Text}
                        </div>
                        <div
                          className="fw-700"
                          style={{
                            fontSize: "16px",
                          }}
                        >
                          {item.RootTitles || translate("Chưa có dịch vụ")}
                        </div>
                        <div
                          className="mt-6px d--f"
                          style={{
                            color: "#6b7280",
                            gap: "16px",
                          }}
                        >
                          <div
                            className="d--f ai--c"
                            style={{
                              gap: "5px",
                            }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M8 2v4" />
                              <path d="M16 2v4" />
                              <rect width={18} height={18} x={3} y={4} rx={2} />
                              <path d="M3 10h18" />
                            </svg>

                            {moment(item.BookDate).format("DD/MM/YYYY")}
                          </div>
                          <div
                            className="d--f ai--c"
                            style={{
                              gap: "5px",
                            }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={14}
                              height={14}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <circle cx={12} cy={12} r={10} />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>

                            {moment(item.BookDate).format("HH:mm")}
                          </div>
                        </div>
                        <div
                          className="mt-8px"
                          style={{
                            color: "#6b7280",
                            fontStyle: "italic",
                          }}
                        >
                          {[
                            item?.UserServices && item?.UserServices.length > 0
                              ? item?.UserServices.map((x) => x.FullName).join(
                                  "",
                                )
                              : "",
                            item?.Stock?.Title,
                          ]
                            .filter((x) => x)
                            .join(" | ")}
                        </div>
                      </div>
                      // <div className="item" key={index}>
                      //   <div className="item-date">
                      //     Ngày {moment(item.dayFull).format("LL")}
                      //   </div>
                      //   <div className="item-lst">
                      //     {item.items &&
                      //       item.items.map((subitem, subIndex) => (
                      //         <div className="item-lst__box" key={subIndex}>
                      //           <div className="time-wrap">
                      //             <div className="service-book">
                      //               <div className="service-book__info">
                      //                 <div className="title">
                      //                   {subitem.RootTitles ||
                      //                     "Chưa có dịch vụ"}
                      //                 </div>
                      //               </div>
                      //             </div>
                      //             <div className="service-time">
                      //               <Row>
                      //                 <Col width="33">
                      //                   <div className="service-time__item">
                      //                     <div>Ngày đặt lịch</div>
                      //                     <div>
                      //                       {moment(subitem.BookDate).format(
                      //                         "DD/MM/YYYY",
                      //                       )}
                      //                     </div>
                      //                   </div>
                      //                 </Col>
                      //                 <Col width="33">
                      //                   <div className="service-time__item">
                      //                     <div>Thời gian</div>
                      //                     <div>
                      //                       {moment(subitem.BookDate).format(
                      //                         "HH:mm",
                      //                       )}
                      //                     </div>
                      //                   </div>
                      //                 </Col>
                      //                 <Col width="33">
                      //                   <div className="service-time__item">
                      //                     <div>Thực hiện tại</div>
                      //                     <div>
                      //                       {subitem.AtHome
                      //                         ? "Nhà"
                      //                         : subitem.Stock.Title}
                      //                     </div>
                      //                   </div>
                      //                 </Col>
                      //               </Row>
                      //             </div>
                      //             {/* <div
                      //             className="stock"
                      //             style={{
                      //               justifyContent: "space-between",
                      //             }}
                      //           >
                      //             <div
                      //               className={clsx(
                      //                 "text-" +
                      //                   this.getStatus(subitem?.Status).Color
                      //               )}
                      //             >
                      //               {this.getStatus(subitem?.Status).Text}
                      //             </div>
                      //             <div>
                      //               <button
                      //                 onClick={() =>
                      //                   f7.navigate(`/schedule/${subitem.ID}`)
                      //                 }
                      //                 className="btn-close btn-edit"
                      //               >
                      //                 Thay đổi lịch
                      //               </button>
                      //               <button
                      //                 onClick={() => onDelete(subitem)}
                      //                 className="btn-close"
                      //               >
                      //                 Hủy Lịch
                      //               </button>
                      //             </div>
                      //           </div> */}
                      //           </div>
                      //         </div>
                      //       ))}
                      //   </div>
                      // </div>
                    ))
                ) : (
                  <PageNoData text={translate("Bạn chưa có lịch dịch vụ nào ?")} />
                )}
              </>
            )}
          </>
        )}
      </div>
    );
  }
}
export default withLanguage(CardSchedulingComponent);
