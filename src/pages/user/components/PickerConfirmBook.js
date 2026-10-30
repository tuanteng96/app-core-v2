import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import clsx from "clsx";
import { FieldArray, Form, Formik } from "formik";
import { Col, Row, Sheet } from "framework7-react";
import React, { useEffect, useRef } from "react";
import { useState } from "react";
import { BiCheckDouble } from "react-icons/bi";
import { TiCalendarOutline, TiHeart, TiLocation, TiTime } from "react-icons/ti";
import Select, { components } from "react-select";

function PickerConfirmBook({
  sheetOpened,
  onSheetClosed,
  DateTimeBook,
  selectedService,
  setParentState,
  StaffSelected,
  options,
  CustomOption,
  submitBooks,
  isLoading,
  serviceNote,
  handleNote,
  AmountPeople,
  MultipleMembersPrev,
}) {
  let [MultipleMembers, setMultipleMembers] = useState([]);
  let [isAdvanced, setIsAdvanced] = useState(false);
  const previousSheetOpened = useRef(false);

  useEffect(() => {
    const justOpened = sheetOpened && !previousSheetOpened.current;
    previousSheetOpened.current = sheetOpened;

    if (!sheetOpened) return;

    if (window?.GlobalConfig?.Admin?.isMultipleMembersBook) {
      if (
        justOpened &&
        Array.isArray(MultipleMembersPrev) &&
        MultipleMembersPrev.length > 0
      ) {
        const membersByIndex = new Map();

        MultipleMembersPrev.forEach((item) => {
          const index = Number(item.Index);

          if (!membersByIndex.has(index)) {
            membersByIndex.set(index, {
              GroupTitle: "Khách " + (index + 1),
              Index: index,
              Items: [],
            });
          }

          membersByIndex.get(index).Items.push({ ...item, Index: index });
        });

        setMultipleMembers(
          Array.from(membersByIndex.values()).sort((a, b) => a.Index - b.Index),
        );
      } else {
        let newMultipleMembers = [];
        const amountPeople = Number(AmountPeople?.value || 0);
        const services = Array.isArray(selectedService) ? selectedService : [];

        newMultipleMembers = Array.from(
          { length: amountPeople },
          (_, index) => {
            return {
              GroupTitle: "Khách " + (index + 1),
              Index: index,
              Items: services
                ? services.map((sv) => ({
                    Index: index,
                    RootIdS: sv
                      ? {
                          ...sv,
                          label: sv.Title,
                          value: sv.ID,
                        }
                      : null,
                    UserServiceIDs: null,
                    Room: null,
                  }))
                : [],
            };
          },
        );

        setMultipleMembers(newMultipleMembers);
      }
    }
  }, [sheetOpened, AmountPeople]);

  useEffect(() => {
    if (sheetOpened && Number(AmountPeople?.value) > 1) {
      setIsAdvanced(true);
    } else {
      setIsAdvanced(false);
    }
  }, [sheetOpened]);

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  return (
    <Sheet
      className="sheet-swipe-product sheet-swipe-service"
      style={{ height: "auto", "--f7-sheet-bg-color": "#fff" }}
      opened={sheetOpened}
      onSheetClosed={onSheetClosed}
      //swipeToClose
      //swipeToStep
      backdrop
    >
      <Formik
        initialValues={{ MultipleMembers }}
        onSubmit={() => {}}
        enableReinitialize={true}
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
              <div className="sheet-modal-swipe__close"></div>
              <div className="sheet-swipe-product__content sheet-swipe-service__content">
                <div className="sheet-pay-head sheet-service-header">{translate("Xác nhận đặt lịch")}</div>
                <div className="sheet-pay-body sheet-service-body">
                  <div
                    style={{
                      maxHeight: "72vh",
                      overflow: "auto",
                    }}
                  >
                    <div className="sheet-service-body__content">
                      <div className="location">
                        <div className="icon">
                          <TiLocation />{translate(" Cơ sở")}<span>{DateTimeBook && DateTimeBook.nameStock}</span>
                        </div>
                      </div>
                      <div className="time">
                        <Row>
                          <Col width="50">
                            <div className="time-box">
                              <div className="icon">
                                <TiCalendarOutline />{translate("Ngày")}</div>
                              <div className="text">
                                {DateTimeBook && DateTimeBook.date}
                              </div>
                            </div>
                          </Col>
                          <Col width="50">
                            <div className="time-box">
                              <div className="icon">
                                <TiTime />{translate("Giờ")}</div>
                              <div className="text">
                                {DateTimeBook && DateTimeBook.time}
                              </div>
                            </div>
                          </Col>
                        </Row>
                      </div>
                      <div className="service">
                        <div className="icon">
                          <TiHeart />{translate("Dịch vụ đã chọn")}</div>
                        {selectedService &&
                          selectedService.map((item, index) => (
                            <div className="text" key={index}>
                              {index + 1}. {item.Title}
                              <BiCheckDouble />
                            </div>
                          ))}
                      </div>
                    </div>
                    {window.GlobalConfig?.APP?.Booking?.AtHome && (
                      <div className="sheet-service-body__athome">
                        <div>
                          <i className="las la-home"></i>{translate(" Sử dụng dịch vụ tại nhà")}</div>
                        <label>
                          <input
                            type="checkbox"
                            onChange={(evt) => {
                              const isChecked = evt.target.checked;
                              setParentState((prevState) => ({
                                ...prevState,
                                DateTimeBook: {
                                  ...prevState.DateTimeBook,
                                  AtHome: isChecked,
                                },
                              }));
                            }}
                            checked={DateTimeBook.AtHome}
                          />
                          <span />
                        </label>
                      </div>
                    )}

                    {window.GlobalConfig?.APP?.SL_khach && (
                      <div className="sheet-service-body__content">
                        <div className="fw-500 mb-5px font-size-xs">{translate("Số lượng khách")}</div>
                        <Select loadingMessage={() => translate("Đang tải...")}
                          //isSearchable
                          isOptionDisabled={(option) => option.isDisabled}
                          isClearable={false}
                          classNamePrefix="select"
                          options={Array(10)
                            .fill()
                            .map((_, x) => ({
                              label: x + 1 + translate(" khách"),
                              value: x + 1,
                              isDisabled: DateTimeBook?.maxPeople?.unlimited
                                ? !DateTimeBook?.maxPeople?.unlimited
                                : x + 1 > DateTimeBook?.maxPeople?.RemainBook,
                            }))}
                          placeholder={translate("Chọn số khách")}
                          value={AmountPeople}
                          onChange={(value) => {
                            setParentState({ AmountPeople: value });
                            if (
                              window?.GlobalConfig?.Admin?.isMultipleMembersBook
                            ) {
                              if (value?.value > 1) {
                                setIsAdvanced(true);
                              } else {
                                setIsAdvanced(false);
                              }
                            }
                          }}
                          blurInputOnSelect={true}
                          noOptionsMessage={() => translate("Không có dữ liệu.")}
                          // menuPortalTarget={document.body}
                          // menuPosition="fixed"
                          // styles={{
                          //   menuPortal: (base) => ({
                          //     ...base,
                          //     zIndex: 9999999,
                          //   }),
                          // }}
                          autoFocus={false}
                          openMenuOnFocus={!isMobile}
                          focusInputOnMenuOpen={!isMobile}
                        />
                      </div>
                    )}

                    {window.GlobalConfig?.Admin?.dat_lich_nhan_vien === 1 && (
                      <div
                        className={clsx(
                          "sheet-service-body__content",
                          isAdvanced && "pb-0 border-0",
                        )}
                      >
                        <div
                          className={clsx(
                            "d--f ai--c jc--sb",
                            !isAdvanced && "mb-5px",
                          )}
                        >
                          <div className="fw-500 font-size-xs">{translate("Nhân viên thực hiện")}</div>
                          {/* {window?.GlobalConfig?.Admin
                            ?.isMultipleMembersBook && (
                            <div
                              onClick={() => setIsAdvanced(!isAdvanced)}
                              className="text-primary fw-500 text-underline"
                            >
                              {isAdvanced
                                ? "Cài đặt cơ bản"
                                : "Cài đặt nâng cao"}
                            </div>
                          )} */}
                        </div>
                        {!isAdvanced && (
                          <Select loadingMessage={() => translate("Đang tải...")}
                            //isSearchable
                            isClearable
                            classNamePrefix="select"
                            options={options}
                            isOptionDisabled={(option) => option.isDisabled}
                            placeholder={translate("Chọn nhân viên")}
                            value={StaffSelected}
                            onChange={(value) =>
                              setParentState({ StaffSelected: value })
                            }
                            components={{ Option: CustomOption }}
                            blurInputOnSelect={true}
                            noOptionsMessage={() => translate("Không có nhân viên.")}
                            // menuPortalTarget={document.body}
                            // menuPosition="fixed"
                            // styles={{
                            //   menuPortal: (base) => ({
                            //     ...base,
                            //     zIndex: 9999999,
                            //   }),
                            // }}
                          />
                        )}
                      </div>
                    )}

                    {isAdvanced && (
                      <FieldArray
                        name="MultipleMembers"
                        render={(arrayHelpers) => (
                          <div
                            className="sheet-service-body__content"
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "12px",
                            }}
                          >
                            {values?.MultipleMembers &&
                              values.MultipleMembers.map((members, index) => (
                                <div
                                  style={{
                                    border: "1px solid rgb(226 232 240 / 0.8)",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
                                    borderLeft: "3px solid #f8888c",
                                  }}
                                  key={index}
                                >
                                  <div
                                    className="d--f ai--c"
                                    style={{
                                      gap: "12px",
                                      borderBottom: "1px solid #f1f5f9",
                                      paddingBottom: 12,
                                      marginBottom: 12,
                                    }}
                                  >
                                    <div
                                      style={{
                                        width: 28,
                                        height: 28,
                                        boxShadow:
                                          "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
                                        borderRadius: "50%",
                                        background: "#0f172a",
                                        color: "#fff",
                                        fontWeight: 700,
                                        fontSize: 11,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                      }}
                                    >
                                      K{index + 1}
                                    </div>
                                    <div className="fw-600 text-uppercase">
                                      {translate("Khách {{number}}", { number: index + 1 })}
                                    </div>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "12px",
                                    }}
                                  >
                                    {members.Items &&
                                      members.Items.map((member, i) => (
                                        <div key={i}>
                                          <div className="d--f jc--sb ai--e">
                                            <div
                                              className="d--f ai--c ai--e fw-500"
                                              style={{
                                                gap: "5px",
                                                lineHeight: "18px",
                                              }}
                                            >
                                              <svg
                                                style={{
                                                  color: "#f59e0b",
                                                  width: "0.875rem",
                                                }}
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path d="M13 2L3 14h7v8l10-12h-7V2z" />
                                              </svg>

                                              {member?.RootIdS?.label}
                                            </div>
                                            {members.Items?.length > 1 && (
                                              <div
                                                onClick={() => {
                                                  const nextItems =
                                                    members.Items.filter(
                                                      (_, itemIndex) =>
                                                        itemIndex !== i,
                                                    );
                                                  setFieldValue(
                                                    `MultipleMembers[${index}].Items`,
                                                    nextItems,
                                                  );
                                                }}
                                                className="d--f jc--c"
                                                style={{
                                                  alignItems: "center",
                                                  color: "#f43f5e",
                                                  background: "#fff1f2",
                                                  borderRadius: "0.5rem",
                                                  width: 28,
                                                  height: 28,
                                                }}
                                              >
                                                <svg
                                                  style={{
                                                    width: "17px",
                                                  }}
                                                  fill="none"
                                                  stroke="currentColor"
                                                  viewBox="0 0 24 24"
                                                >
                                                  <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                  />
                                                </svg>
                                              </div>
                                            )}
                                          </div>
                                          {window.GlobalConfig?.Admin
                                            ?.dat_lich_nhan_vien === 1 && (
                                            <div className="mt-6px">
                                              <Select loadingMessage={() => translate("Đang tải...")}
                                                //isSearchable
                                                isClearable
                                                classNamePrefix="select"
                                                options={options}
                                                // isOptionDisabled={(option) =>
                                                //   option.isDisabled
                                                // }
                                                isMulti
                                                placeholder={translate("Chọn nhân viên")}
                                                value={member.UserServiceIDs}
                                                onChange={(value) =>
                                                  setFieldValue(
                                                    `MultipleMembers[${index}].Items[${i}].UserServiceIDs`,
                                                    value,
                                                  )
                                                }
                                                components={{
                                                  Option: CustomOption,
                                                }}
                                                blurInputOnSelect={true}
                                                noOptionsMessage={() =>
                                                  translate("Không có nhân viên.")
                                                }
                                                // menuPortalTarget={document.body}
                                                // menuPosition="fixed"
                                                // styles={{
                                                //   menuPortal: (base) => ({
                                                //     ...base,
                                                //     zIndex: 9999999,
                                                //   }),
                                                // }}
                                              />
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      />
                    )}
                    <div className="sheet-service-body__note">
                      <textarea
                        onChange={handleNote}
                        placeholder={translate("Cho chúng tôi biết lưu ý thêm của bạn")}
                        value={serviceNote}
                      ></textarea>
                    </div>
                  </div>
                  <div className="sheet-pay-body__btn">
                    <button
                      className={
                        "page-btn-order btn-submit-order " +
                        (isLoading ? "loading" : "")
                      }
                      onClick={() => {
                        let { MultipleMembers } = values;
                        if (
                          window?.GlobalConfig?.Admin?.isMultipleMembersBook
                        ) {
                          let Clients = MultipleMembers.flatMap(
                            (x) => x?.Items || [],
                          ).map((x) => ({
                            Index: x.Index,
                            RootIdS: x.RootIdS
                              ? {
                                  label: x?.RootIdS?.label,
                                  value: x?.RootIdS?.value,
                                }
                              : null,
                            UserServiceIDs: isAdvanced
                              ? x.UserServiceIDs
                                ? x.UserServiceIDs.map((k) => ({
                                    label: k.label,
                                    value: k.value,
                                  }))
                                : []
                              : StaffSelected
                                ? [
                                    {
                                      label: StaffSelected.label,
                                      value: StaffSelected.value,
                                    },
                                  ]
                                : [],
                            Room: "",
                          }));

                          const userServiceIDs = [
                            ...new Map(
                              Clients.flatMap(
                                (item) => item.UserServiceIDs,
                              ).map((item) => [item.value, item]),
                            ).values(),
                          ];

                          setParentState(
                            (prevState) => ({
                              ...prevState,
                              DateTimeBook: {
                                ...prevState.DateTimeBook,
                                Clients,
                                StaffSelected: userServiceIDs,
                              },
                            }),
                            (updatedParentState) => {
                              submitBooks && submitBooks();
                            },
                          );
                        } else {
                          submitBooks && submitBooks();
                        }
                      }}
                    >
                      <span>{translate("Đặt Lịch")}</span>
                      <div className="loading-icon">
                        <div className="loading-icon__item item-1"></div>
                        <div className="loading-icon__item item-2"></div>
                        <div className="loading-icon__item item-3"></div>
                        <div className="loading-icon__item item-4"></div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </Form>
          );
        }}
      </Formik>
    </Sheet>
  );
}

export default withLanguage(PickerConfirmBook);
