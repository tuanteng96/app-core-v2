import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from 'react'
import { AsyncPaginate } from 'react-select-async-paginate'
import moreApi from '../../service/more.service'

function AsyncSelectDistrics({ onChange, value, ProvincesID, ...props }) {
  const getAllProvinces = async (search, loadedOptions, { page }) => {
    const newPost = {
      Key: search,
      Ps: 10,
      ProvincesID: ProvincesID
    }
    const { data } = await moreApi.getAllDistricts(newPost)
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
      key={ProvincesID}
      className="select-control"
      classNamePrefix="select"
      isClearable={true}
      loadOptions={getAllProvinces}
      placeholder={translate("Chọn quận huyện")}
      value={value}
      onChange={onChange}
      additional={{
        page: 1
      }}
      isDisabled={!ProvincesID}
    />
  )
}

export default withLanguage(AsyncSelectDistrics);
