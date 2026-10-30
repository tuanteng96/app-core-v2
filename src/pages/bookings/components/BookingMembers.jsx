import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React, { useEffect, useRef } from "react";
import { useFormikContext } from "formik";
import { useQuery, useQueryClient } from "react-query";
import Select from "react-select";
import { AsyncPaginate } from "react-select-async-paginate";
import BookDataService from "../../../service/book.service";
import { getUser } from "../../../constants/user";
import PickerServices from "./PickerServices";

const selectProps = {
  classNamePrefix: "select",
  blurInputOnSelect: true,
  menuPosition: "fixed",
  styles: { menuPortal: (base) => ({ ...base, zIndex: 10002 }) },
};

function BookingMembers() {
  const { values, setValues, setFieldValue } = useFormikContext();
  const queryClient = useQueryClient();
  const enabled = Boolean(window?.GlobalConfig?.Admin?.isMultipleMembersBook);
  const showStaff = window?.GlobalConfig?.Admin?.dat_lich_nhan_vien === 1;
  const stockID = values.StockID;
  const memberID = getUser()?.ID || 0;
  const previousStock = useRef(stockID);
  const amount = Number(values.AmountPeople);
  const count = Number.isSafeInteger(amount) && amount > 0 ? amount : 1;
  const members = values.MultipleMembers || [];

  useEffect(() => {
    const stockChanged = String(previousStock.current) !== String(stockID);
    previousStock.current = stockID;
    if (!enabled) return;
    if (!stockChanged && members.length === count) return;

    setValues((current) => ({
      ...current,
      MultipleMembers: Array.from({ length: count }, (_, index) => ({
        GroupTitle: `Khách ${index + 1}`,
        Index: index,
        Room: stockChanged
          ? null
          : (current.MultipleMembers?.[index]?.Room ?? null),
        RootIdS: stockChanged
          ? null
          : (current.MultipleMembers?.[index]?.RootIdS ?? null),
        UserServiceIDs: stockChanged
          ? []
          : current.MultipleMembers?.[index]?.UserServiceIDs || [],
      })),
    }));
  }, [enabled, count, stockID, members.length, setValues]);

  const staff = useQuery({
    queryKey: ["bookings", "staff", stockID],
    enabled: enabled && showStaff && Boolean(stockID),
    queryFn: async () => {
      const { data } = await BookDataService.getListStaff(stockID);
      return (data?.data || []).map((item) => ({
        ...item,
        label: item.text,
        value: item.id,
      }));
    },
  });

  const loadServices = async (search, loaded, additional) => {
    const page = additional?.page || 1;
    const data = await queryClient.fetchQuery(
      ["bookings", "services", stockID, memberID, search, page],
      async () => {
        const response = await BookDataService.getCardService({
          MemberID: memberID,
          StockID: stockID,
          Key: encodeURIComponent(search),
          Pi: page,
          Ps: 20,
        });
        return response.data;
      },
    );
    const options = (data?.lst || []).map((service) => ({
      ...service,
      label: service.Title,
      value: service.ID,
    }));
    return {
      options,
      hasMore:
        options.length > 0 &&
        loaded.length + options.length < Number(data?.total || 0),
      additional: { page: page + 1 },
    };
  };

  const selectService = (index, service) => {
    const selectedService = service
      ? {
          ...service,
          label: service.label || service.Title,
          value: service.value ?? service.ID,
        }
      : null;
    setValues((current) => ({
      ...current,
      MultipleMembers: current.MultipleMembers.map((member, memberIndex) => {
        if (memberIndex !== index) return member;
        const sameService =
          selectedService &&
          String(member.RootIdS?.value) === String(selectedService.value);
        return {
          ...member,
          RootIdS: selectedService,
          Room: sameService ? member.Room : null,
          UserServiceIDs: sameService ? member.UserServiceIDs : [],
        };
      }),
    }));
  };

  const removeMember = (index) => {
    setValues((current) => {
      if (current.MultipleMembers.length <= 1) return current;
      const remaining = current.MultipleMembers.filter(
        (_, memberIndex) => memberIndex !== index,
      ).map((member, memberIndex) => ({
        ...member,
        GroupTitle: `Khách ${memberIndex + 1}`,
        Index: memberIndex,
      }));
      return {
        ...current,
        AmountPeople: String(remaining.length),
        MultipleMembers: remaining,
      };
    });
  };

  if (!enabled) return null;

  return (
    <div className="page-schedule__location" style={{ paddingBottom: "15px" }}>
      <h5>{translate("Dịch vụ theo khách")}</h5>
      {!stockID && (
        <div className="text-muted font-size-xs mt-10px">{translate("Vui lòng chọn cơ sở trước khi chọn dịch vụ.")}</div>
      )}
      {showStaff && staff.isError && (
        <div className="mt-10px">
          <div className="text-danger font-size-xs">{translate("Không thể tải danh sách nhân viên.")}</div>
          <button
            type="button"
            className="button"
            onClick={() => staff.refetch()}
          >{translate("Thử lại")}</button>
        </div>
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          marginTop: "15px",
        }}
      >
        {members.map((member, index) => (
          <div
            key={member.Index}
            style={{
              border: "1px solid #e2e8f0",
              borderLeft: "3px solid var(--ezs-color, #f8888c)",
              borderRadius: "8px",
              padding: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                borderBottom: "1px solid #f1f5f9",
                paddingBottom: "10px",
                marginBottom: "12px",
              }}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "#0f172a",
                  color: "#fff",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                K{index + 1}
              </span>
              <span className="fw-600">{translate("Khách {{number}}", { number: index + 1 })}</span>
              <button
                type="button"
                aria-label={translate("Xóa {{value0}}", { value0: translate("Khách {{number}}", { number: index + 1 }) })}
                disabled={members.length <= 1}
                onClick={() => removeMember(index)}
                style={{
                  marginLeft: "auto",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: 0,
                  borderRadius: "6px",
                  background: "#fff1f2",
                  color: "#f43f5e",
                  width: "28px",
                  height: "28px",
                  flexShrink: 0,
                  fontSize: "17px",
                  opacity: members.length <= 1 ? 0.4 : 1,
                  cursor: members.length <= 1 ? "not-allowed" : "pointer",
                }}
              >
                <i className="las la-trash" aria-hidden="true"></i>
              </button>
            </div>
            <label
              htmlFor={`booking-services-${index}`}
              className="d-block font-size-xs fw-500 mb-5px"
            >{translate("Dịch vụ")}</label>
            <AsyncPaginate
              {...selectProps}
              key={`${stockID}-${memberID}`}
              inputId={`booking-services-${index}`}
              menuPortalTarget={document.body}
              isClearable
              isDisabled={!stockID}
              placeholder={translate("Chọn dịch vụ")}
              value={member.RootIdS}
              loadOptions={loadServices}
              additional={{ page: 1 }}
              debounceTimeout={300}
              reloadOnErrorTimeout={3000}
              onChange={(service) => selectService(index, service)}
              loadingMessage={() => translate("Đang tải dịch vụ...")}
              noOptionsMessage={() => translate("Không có dịch vụ.")}
            />
            <PickerServices
              values={values}
              value={member?.RootIdS}
              onChange={(service) => selectService(index, service)}
            >
              {({ open }) => (
                <div onClick={open}>
                  {member?.RootIdS?.label || translate("Chọn dịch vụ")}
                </div>
              )}
            </PickerServices>

            {showStaff && (
              <div className="mt-6px">
                <Select loadingMessage={() => translate("Đang tải...")}
                  {...selectProps}
                  menuPortalTarget={document.body}
                  isMulti
                  isClearable
                  isLoading={staff.isLoading}
                  isDisabled={!stockID || staff.isLoading || staff.isError}
                  options={staff.data || []}
                  placeholder={translate("Chọn nhân viên")}
                  value={member.UserServiceIDs || []}
                  onChange={(selected) =>
                    setFieldValue(
                      `MultipleMembers[${index}].UserServiceIDs`,
                      selected || [],
                    )
                  }
                  noOptionsMessage={() => translate("Không có nhân viên.")}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
export default withLanguage(BookingMembers);
