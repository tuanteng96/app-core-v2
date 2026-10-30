import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from 'react'
import { AsyncPaginate } from 'react-select-async-paginate'
import moreApi from "../../service/more.service";


function AsyncSelectStaffs({ onChange, value, ...props }) {
  const getAllStaffs = async (search, loadedOptions, { page }) => {
    const newPost = {
      Key: search,
      Pi: 1,
      Ps: 10
    }
    const { data } = await moreApi.getAllStaff(newPost)
    const { PCount, Items } = data.result
    const newData =
      Items && Items.length > 0
        ? Items.map(item => ({
            ...item,
            label: item.Title,
            value: item.Id
          }))
        : []
    return {
      options: newData,
      hasMore: page < PCount,
      additional: {
        page: page + 1
      }
    }
  }

  return (
    <AsyncPaginate noOptionsMessage={() => translate("Không có dữ liệu")} loadingMessage={() => translate("Đang tải...")}
      {...props}
      className="select-control"
      classNamePrefix="select"
      isClearable={true}
      loadOptions={getAllStaffs}
      placeholder={translate("Chọn nhân viên")}
      value={value}
      onChange={onChange}
      additional={{
        page: 1
      }}
    />
  )
}

export default withLanguage(AsyncSelectStaffs);
