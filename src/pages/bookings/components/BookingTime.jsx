import { withLanguage } from "../../../i18n/react";
import { translate } from "../../../i18n";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useFormikContext } from "formik";
import { useQuery } from "react-query";
import { clsx } from "clsx";
import Carousel from "nuka-carousel";
import DatePicker from "react-mobile-datepicker";
import moment from "moment";
import ConfigServiceAPI from "../../../service/config.service";
import { isTimeValid } from "../../../constants/format";

const dateConfig = {
  date: { get caption() { return translate("Ngày"); }, format: "D", step: 1 },
  month: { get caption() { return translate("Tháng"); }, format: "M", step: 1 },
  year: { get caption() { return translate("Năm"); }, format: "YYYY", step: 1 },
};

function BookingTime() {
  const { values, setValues } = useFormikContext();
  const [isOpen, setIsOpen] = useState(false);
  const [carouselPosition, setCarouselPosition] = useState(null);
  const {
    data: forbiddenTimes = [],
    isLoading: isLoadingForbiddenTimes,
    isError: isForbiddenTimesError,
    isSuccess: isForbiddenTimesReady,
    refetch: refetchForbiddenTimes,
  } = useQuery({
    queryKey: ["bookings", "giocam"],
    queryFn: async () => {
      const { data } = await ConfigServiceAPI.getConfigName("giocam");
      const value = data?.data?.[0]?.Value;
      if (!value) return [];
      const config = JSON.parse(value);
      if (!Array.isArray(config)) throw new Error(translate("Cấu hình giờ cấm không hợp lệ"));
      return config;
    },
  });
  const disabledTimes = forbiddenTimes.find(
    (stock) => Number(stock.StockID) === Number(values.StockID),
  )?.ListDisable || [];
  const today = moment().startOf("day");
  const tomorrow = today.clone().add(1, "day");
  const minOtherDate = today.clone().add(2, "days");
  const selectedDate = moment(values.BookDate);
  const isOtherDate =
    !selectedDate.isSame(today, "day") && !selectedDate.isSame(tomorrow, "day");
  const bookingConfig = window?.GlobalConfig?.APP?.Booking || {};
  const scheduledMinutes =
    Number(window?.GlobalConfig?.APP?.ScheduledMinutes) || 0;
  const timeNext = Number(bookingConfig.TimeNext);
  const interval = Number.isFinite(timeNext) && timeNext > 0 ? timeNext : 30;
  const start = selectedDate
    .clone()
    .startOf("day")
    .set(bookingConfig.TimeOpen || { hour: 6, minute: 0 });
  const end = selectedDate
    .clone()
    .startOf("day")
    .set(bookingConfig.TimeClose || { hour: 18, minute: 0 })
    .subtract(scheduledMinutes, "minutes");
  const earliest = moment().add(scheduledMinutes, "minutes");
  const times = [];

  for (
    let time = start.clone();
    time.isSameOrBefore(end);
    time.add(interval, "minutes")
  ) {
    times.push({
      value: time.format("HH:mm"),
      disabled:
        !isForbiddenTimesReady ||
        earliest.diff(time, "minutes") > 0 ||
        !isTimeValid(disabledTimes, time.format("DD/MM/YYYY"), time.format("HH:mm")),
    });
  }

  const groups = times.reduce((result, time, index) => {
    const groupIndex = Math.floor(index / 4);
    if (!result[groupIndex]) result[groupIndex] = [];
    result[groupIndex].push(time);
    return result;
  }, []);
  const selectedIndex = times.findIndex(
    (time) => time.value === values.BookTime,
  );
  const selectedTimeInvalid = isForbiddenTimesReady && Boolean(values.BookTime) &&
    (selectedIndex === -1 || times[selectedIndex].disabled);

  useEffect(() => {
    if (selectedTimeInvalid) {
      setValues((current) => ({ ...current, BookTime: null }));
    }
  }, [selectedTimeInvalid, values.BookTime, setValues]);

  const firstAvailableIndex = times.findIndex((time) => !time.disabled);
  const initialSlideIndex = Math.floor(
    Math.max(0, selectedIndex >= 0 ? selectedIndex : firstAvailableIndex) / 4,
  );
  const dateKey = selectedDate.format("YYYY-MM-DD");
  const lastSlideIndex = Math.max(0, groups.length - 4);
  const slideIndex = Math.min(
    lastSlideIndex,
    carouselPosition?.date === dateKey
      ? carouselPosition.index
      : initialSlideIndex,
  );

  const selectTime = (time, groupIndex, timeIndex) => {
    if (time.disabled) return;
    const lastVisibleGroup = Math.min(slideIndex + 3, groups.length - 1);
    const isLastVisibleTime =
      groupIndex === lastVisibleGroup &&
      timeIndex === groups[groupIndex].length - 1;

    setCarouselPosition({
      date: dateKey,
      index: isLastVisibleTime
        ? Math.min(slideIndex + 4, lastSlideIndex)
        : slideIndex,
    });
    setValues((current) => ({ ...current, BookTime: time.value }));
  };

  const selectDate = (date) => {
    setValues((current) => ({
      ...current,
      BookDate: moment(date).startOf("day").toDate(),
      BookTime: null,
    }));
    setIsOpen(false);
    setCarouselPosition(null);
  };

  return (
    <div className="page-schedule__time">
      <h5>{translate("Chọn thời gian")}</h5>
      <div className="page-schedule__date mb-15px">
        <div
          style={{
            gap: "8px",
            display: "grid",
            gridTemplateColumns: "repeat(3,minmax(0,1fr))",
          }}
        >
          {[today, tomorrow].map((day, index) => (
            <div key={index}>
              <button
                type="button"
                className="date-day w-100 border-0 bg-transparent p-0"
                aria-pressed={selectedDate.isSame(day, "day")}
                onClick={() => selectDate(day)}
                style={{
                  fontSize: "12px",
                }}
              >
                <span
                  style={{
                    padding: "9px 0",
                  }}
                  className={clsx(selectedDate.isSame(day, "day") && "active")}
                >
                  {index === 0 ? translate("Hôm nay") : translate("Ngày mai")} {day.format("DD/MM")}
                </span>
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              className="date-day w-100 border-0 bg-transparent p-0"
              aria-pressed={isOtherDate}
              onClick={() => setIsOpen(true)}
              style={{
                fontSize: "12px",
              }}
            >
              <span
                style={{
                  padding: "9px 0",
                }}
                className={clsx(isOtherDate && "active")}
              >
                {isOtherDate ? selectedDate.format("DD/MM/YYYY") : translate("Ngày khác")}
              </span>
            </button>
          </div>
        </div>
        {isOpen &&
          createPortal(
            <div
              style={{
                position: "fixed",
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                zIndex: 10001,
              }}
              onClick={(event) => {
                if (event.target === event.currentTarget) setIsOpen(false);
              }}
              onTouchMove={(event) => {
                if (event.target === event.currentTarget)
                  event.preventDefault();
              }}
            >
              <DatePicker
                isPopup={false}
                theme="ios"
                cancelText={translate("Đóng")}
                confirmText={translate("Chọn")}
                headerFormat={translate("Ngày DD/MM/YYYY")}
                showCaption={true}
                dateConfig={dateConfig}
                value={moment.max(selectedDate, minOtherDate).toDate()}
                min={minOtherDate.toDate()}
                onSelect={selectDate}
                onCancel={() => setIsOpen(false)}
              />
            </div>,
            document.body,
          )}
      </div>
      <div className="page-schedule__time-list mt-0">
        {isLoadingForbiddenTimes && (
          <div className="text-muted font-size-xs mb-10px">{translate("Đang tải khung giờ...")}</div>
        )}
        {isForbiddenTimesError && (
          <div className="mb-10px">
            <div className="text-danger font-size-xs">{translate("Không thể tải cấu hình giờ đặt lịch.")}</div>
            <button type="button" className="button" onClick={() => refetchForbiddenTimes()}>{translate("Thử lại")}</button>
          </div>
        )}
        {groups.length > 0 && (
          <Carousel
            key={dateKey}
            wrapAround={false}
            speed={500}
            slidesToShow={4}
            slidesToScroll={4}
            cellSpacing={10}
            slideIndex={slideIndex}
            beforeSlide={(_, nextIndex) =>
              setCarouselPosition({ date: dateKey, index: nextIndex })
            }
            renderBottomCenterControls={() => false}
            renderCenterLeftControls={null}
            renderCenterRightControls={({ nextDisabled, nextSlide }) => (
              <div
                className={clsx("support-scroll", nextDisabled && "d-none")}
                onClick={nextSlide}
              >
                <div className="support-scroll__text">{translate("Chọn khung giờ khác")}</div>
                <div className="support-scroll__icon">
                  <div className="arrow">
                    <i className="las la-arrow-right"></i>
                  </div>
                </div>
              </div>
            )}
          >
            {groups.map((group, index) => (
              <div key={index}>
                {group.map((time, timeIndex) => (
                  <div
                    className="font-number mb-10px date-time-radio position-relative"
                    key={time.value}
                  >
                    <button
                      type="button"
                      disabled={time.disabled}
                      aria-pressed={values.BookTime === time.value}
                      className={clsx(
                        "w-100 font-size-xs h-40px border rounded-sm d-flex align-items-center justify-content-center fw-600 time",
                        time.disabled && "disabled bg-stripes",
                        values.BookTime === time.value
                          ? "bg-ezs text-white"
                          : "bg-white",
                      )}
                      onClick={() => selectTime(time, index, timeIndex)}
                    >
                      {time.value}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </Carousel>
        )}
        {/* {isForbiddenTimesReady && firstAvailableIndex === -1 && (
          <div className="text-muted font-size-xs">
            Không còn khung giờ trống. Vui lòng chọn ngày khác.
          </div>
        )} */}
      </div>
    </div>
  );
}
export default withLanguage(BookingTime);
