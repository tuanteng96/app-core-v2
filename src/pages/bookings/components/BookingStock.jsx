import React, { useState } from "react";
import {
  Actions,
  ActionsButton,
  ActionsGroup,
  Col,
  Row,
} from "framework7-react";
import { useFormikContext } from "formik";
import { useQuery } from "react-query";
import Select from "react-select";
import UserService from "../../../service/user.service";
import IconLocation from "../../../assets/images/location1.svg";
import SkeletonStock from "../../../components/schedule/SkeletonStock";
import StocksProvincesFilter from "../../../components/StocksProvincesFilter";

export default function BookingStock() {
  const { values, setValues } = useFormikContext();
  const [isOpen, setIsOpen] = useState(false);
  const hideStock = window?.GlobalConfig?.APP?.khong_thay_doi_css;
  const byProvince = window?.GlobalConfig?.APP?.ByProvince;
  const stocksNotBook = window?.GlobalConfig?.StocksNotBook || "";
  const { data: stocks = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["bookings", "stocks", stocksNotBook],
    queryFn: async () => {
      const { data } = await UserService.getStock();
      return (data?.data?.all || [])
        .filter((stock) => stock.ID !== 778 && !stocksNotBook.includes(stock.ID))
        .map((stock) => ({ ...stock, label: stock.Title, value: stock.ID }));
    },
    enabled: !hideStock,
  });
  const selectedStock = stocks.find((stock) => Number(stock.ID) === Number(values.StockID));

  const selectStock = (stock) => {
    setValues((current) => ({
      ...current,
      StockID: stock.ID,
      BookTime: Number(current.StockID) === Number(stock.ID) ? current.BookTime : null,
    }));
    setIsOpen(false);
  };

  if (hideStock) return null;

  return (
    <div className="page-schedule__location">
      <h5>Chọn cơ sở đặt lịch</h5>
      <div className="page-schedule__location-list">
        <Row>
          {isLoading && <SkeletonStock />}
          {isError && (
            <Col width="100">
              <div className="text-danger mb-8px">Không thể tải danh sách cơ sở.</div>
              <button type="button" className="button mb-8px" onClick={() => refetch()}>
                Thử lại
              </button>
            </Col>
          )}
          {!isLoading && !isError && stocks.length === 0 && (
            <Col width="100" className="text-muted mb-8px">
              Chưa có cơ sở nhận đặt lịch.
            </Col>
          )}
          {!isLoading && !isError && stocks.length > 0 && (
            <>
              {byProvince ? (
                <Col width="100">
                  <div className="mb-8px">
                    {selectedStock ? (
                      <div>
                        Bạn đang đặt lịch tại
                        <span className="pl-6px text-app2 fw-600">{selectedStock.Title}</span>
                      </div>
                    ) : "Bạn chưa chọn cơ sở đặt lịch."}
                    <button
                      type="button"
                      className="text-primary mt-2px text-underline border-0 bg-transparent p-0"
                      onClick={() => setIsOpen(true)}
                    >
                      {selectedStock ? "Thay đổi cơ sở ?" : "Chọn cơ sở ?"}
                    </button>
                  </div>
                  <StocksProvincesFilter
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                    Stocks={stocks}
                    StockActive={values.StockID ? Number(values.StockID) : null}
                    onChange={selectStock}
                  />
                </Col>
              ) : stocks.length <= 4 ? (
                stocks.map((stock) => (
                  <Col width={stocks.length > 1 ? "50" : "100"} key={stock.ID}>
                    <div className="location">
                      <div className="location-item">
                        <input
                          id={`booking-location-${stock.ID}`}
                          type="radio"
                          name="StockID"
                          value={stock.ID}
                          checked={Number(values.StockID) === Number(stock.ID)}
                          onChange={() => selectStock(stock)}
                        />
                        <label htmlFor={`booking-location-${stock.ID}`}>{stock.Title}</label>
                        <div className="icon">
                          <img src={IconLocation} alt="Location" />
                        </div>
                      </div>
                    </div>
                  </Col>
                ))
              ) : (
                <Col width="100">
                  <button
                    type="button"
                    className="w-100 border-0 bg-transparent p-0 mb-10px"
                    aria-label="Chọn cơ sở"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(true)}
                  >
                    <Select
                      isDisabled
                      options={stocks}
                      value={selectedStock || null}
                      className="select-control"
                      classNamePrefix="select"
                      placeholder="Chọn cơ sở"
                    />
                  </button>
                  <Actions
                    className="action-stock"
                    opened={isOpen}
                    onActionsClosed={() => setIsOpen(false)}
                  >
                    <ActionsGroup>
                      <div className="action-stock__list">
                        {stocks.map((stock) => (
                          <div
                            key={stock.ID}
                            className={`action-stock__list-name ${Number(values.StockID) === Number(stock.ID) ? "currentStock" : ""}`}
                          >
                            <input
                              id={`booking-stock-${stock.ID}`}
                              type="radio"
                              name="StockID"
                              value={stock.ID}
                              checked={Number(values.StockID) === Number(stock.ID)}
                              onChange={() => selectStock(stock)}
                            />
                            <label htmlFor={`booking-stock-${stock.ID}`}>
                              {stock.Title} <i className="las la-check"></i>
                            </label>
                          </div>
                        ))}
                      </div>
                    </ActionsGroup>
                    <ActionsGroup>
                      <ActionsButton color="red" onClick={() => setIsOpen(false)}>Đóng</ActionsButton>
                    </ActionsGroup>
                  </Actions>
                </Col>
              )}
            </>
          )}
        </Row>
      </div>
    </div>
  );
}
