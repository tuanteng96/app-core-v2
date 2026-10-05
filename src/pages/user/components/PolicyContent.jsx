import React from "react";
import { useQuery } from "react-query";
import NewsDataService from "../../../service/news.service";
import { fixedContentDomain } from "../../../constants/helpers";

export default function PolicyContent() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["Policy"],
    queryFn: async () => {
      const { data } =
        await NewsDataService.getNewsNameCate("Điều khoản sử dụng");
      let rs = [];

      if (data?.data && data?.data.length > 0) {
        const maxOrder = Math.max(
          ...data?.data.map((item) => item.source.Order),
        );
        rs = data?.data?.filter((item) => item.source.Order === maxOrder);
      }

      return rs;
    },
  });

  if (isError && !data) {
    return (
      <div role="alert">
        Không thể tải điều khoản sử dụng. Vui lòng thử lại sau.
      </div>
    );
  }

  if (!isLoading && data?.length === 0) {
    return <div>Chưa có nội dung điều khoản sử dụng.</div>;
  }

  return (
    <>
      {isLoading && "Đang tải ..."}
      {data &&
        data.map((item, index) => (
          <div key={index}>
            <div className="mb-20px">
              <div className="fw-600" style={{ fontSize: "18px" }}>
                {item.text}
              </div>
            </div>
            <div className="policy-content">
              <div
                dangerouslySetInnerHTML={{
                  __html: fixedContentDomain(item?.source?.Desc),
                }}
              ></div>
              <div
                dangerouslySetInnerHTML={{
                  __html: fixedContentDomain(item?.source?.Content),
                }}
              ></div>
            </div>
          </div>
        ))}
    </>
  );
}
