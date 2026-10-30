import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React, { useRef } from 'react'
import AsyncSelect from 'react-select/async'
import moreApi from "../../service/more.service";

function AsyncSelectGroupsCustomer({ value, onChange }) {
  const typingTimeoutRef = useRef(null)
  const getAllGroups = (inputValue, callback) => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
    typingTimeoutRef.current = setTimeout(() => {
      moreApi
        .getAllGroupCustomer({
          _key: inputValue
        })
        .then(({ data }) => {
          const newData =
            data &&
            data.result &&
            data.result.map(item => ({
              ...item,
              label: item.Title,
              value: item.Id
            }))
          callback(newData)
        })
        .catch(err => console.log(err))
    }, 500)
  }

  return (
    <AsyncSelect noOptionsMessage={() => translate("Không có dữ liệu")} loadingMessage={() => translate("Đang tải...")}
      className="select-control"
      classNamePrefix="select"
      cacheOptions
      loadOptions={(inputValue, callback) => getAllGroups(inputValue, callback)}
      defaultOptions
      placeholder={translate("Chọn nhóm khách hàng")}
      value={value}
      onChange={onChange}
      isClearable={true}
    />
  )
}

export default withLanguage(AsyncSelectGroupsCustomer);
