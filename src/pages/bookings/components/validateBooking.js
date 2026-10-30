import { translate } from "../../../i18n";
import moment from "moment";
import BookDataService from "../../../service/book.service";
import ConfigServiceAPI from "../../../service/config.service";

const normalizeRels = (rels) => {
  if (!rels) return [];

  const values = Array.isArray(rels) ? rels : String(rels).split(",");

  return [
    ...new Set(
      values
        .map((item) => String(item?.value ?? item?.Title ?? item).trim())
        .filter(Boolean),
    ),
  ];
};

const getRoomLabel = (room) => {
  if (!room) return "";
  if (typeof room === "string") return room.trim();

  return String(room.label ?? room.Title ?? room.value ?? "").trim();
};

const getRootServiceID = (rootIdS) => {
  if (!rootIdS) return null;

  if (typeof rootIdS === "number" || typeof rootIdS === "string") {
    return Number(rootIdS) || null;
  }

  return rootIdS.value ?? rootIdS.ID ?? rootIdS.id ?? null;
};

const enrichClient = (client, rootsMinutes = []) => {
  const serviceID = getRootServiceID(client?.RootIdS);

  const root = rootsMinutes.find(
    (item) => Number(item.ID) === Number(serviceID),
  );

  const rootIdS =
    client?.RootIdS && typeof client.RootIdS === "object" ? client.RootIdS : {};

  const rels = normalizeRels(root?.Rels ?? rootIdS.Rels);

  return {
    ...client,
    RootIdS: {
      ...rootIdS,
      ID: root?.ID ?? rootIdS.ID ?? serviceID,
      value: root?.ID ?? rootIdS.value ?? serviceID,
      Rels: rels.join(","),
      ServiceMinutes:
        Number(root?.ServiceMinutes) || Number(rootIdS.ServiceMinutes) || 0,
    },
  };
};

const enrichBookings = (bookings = [], rootsMinutes = []) => {
  return bookings.map((booking) => ({
    ...booking,
    InfoMore: {
      ...booking.InfoMore,
      Clients: Array.isArray(booking?.InfoMore?.Clients)
        ? booking.InfoMore.Clients.map((client) =>
            enrichClient(client, rootsMinutes),
          )
        : [],
    },
  }));
};

/**
 * Tách từng dịch vụ thành một khoảng thời gian sử dụng giường.
 * Các dịch vụ có cùng Index được thực hiện nối tiếp nhau.
 */
const bookingToIntervals = (bookings = []) => {
  return bookings.flatMap((booking) => {
    const clients = booking?.InfoMore?.Clients;

    if (!Array.isArray(clients) || !booking?.BookDate) {
      return [];
    }

    const minutesByIndex = {};

    return clients
      .map((client) => {
        const index = client.Index ?? 0;
        const addedMinutes = minutesByIndex[index] || 0;
        const serviceMinutes = Number(client?.RootIdS?.ServiceMinutes || 0);

        minutesByIndex[index] = addedMinutes + serviceMinutes;

        if (serviceMinutes <= 0) return null;

        const rels = normalizeRels(client?.RootIdS?.Rels);
        const selectedRoom = getRoomLabel(client?.Room);

        const room = selectedRoom || (rels.length === 1 ? rels[0] : "");

        if (!room) return null;

        const start = moment(booking.BookDate).add(addedMinutes, "minutes");

        const end = start.clone().add(serviceMinutes, "minutes");

        if (!start.isValid() || !end.isValid()) {
          return null;
        }

        return {
          Room: room,
          start,
          end,
        };
      })
      .filter(Boolean);
  });
};

const parseBedTypeStocks = (configs) => {
  const config = configs?.data?.data?.find(
    (item) => item.Name === "room_nang_Cao",
  );

  if (!config?.ValueText) return [];

  const value = JSON.parse(config.ValueText);

  return Array.isArray(value?.Stocks) ? value.Stocks : [];
};

const createOsBookings = (osList = []) => {
  return osList.map((item) => ({
    ...item,
    InfoMore: {
      ...item.InfoMore,
      Clients: [
        {
          Index: 0,

          Room: item.Room ?? item.room ?? item?.os?.Room ?? null,

          RootIdS: item?.os
            ? {
                ...item.os,
                ID: item.ProdServiceID2 || item.ProdServiceID,
                value: item.ProdServiceID2 || item.ProdServiceID,
              }
            : null,
        },
      ],
    },
  }));
};

const createBedResult = (bedTypes = [], intervals = [], bookDate) => {
  const targetTime = moment(bookDate);

  const beds = bedTypes.map((bedType) => {
    const title = String(bedType.Title ?? "").trim();
    const total = Number(bedType.Qty || 0);

    const used = intervals.filter(
      (interval) =>
        interval.Room === title &&
        targetTime.isSameOrAfter(interval.start) &&
        targetTime.isBefore(interval.end),
    ).length;

    return {
      Title: title,
      Total: total,
      Used: used,
      Available: Math.max(total - used, 0),
    };
  });

  return {
    Beds: beds,

    Total: {
      Total: beds.reduce((sum, bed) => sum + bed.Total, 0),

      Used: beds.reduce((sum, bed) => sum + bed.Used, 0),

      Available: beds.reduce((sum, bed) => sum + bed.Available, 0),
    },
  };
};

export async function validateBooking(params) {
  try {
    const booking =
      typeof params?.Booking === "string"
        ? JSON.parse(params.Booking)
        : params?.Booking;

    const bookDate = booking?.BookDate;
    const stockID = booking?.StockID;

    if (!bookDate) {
      throw new Error(translate("Booking chưa có ngày đặt lịch."));
    }

    if (!stockID) {
      throw new Error(translate("Booking chưa chọn cơ sở."));
    }

    const [rosterResponse, bookingResponse, rootsMinutesResponse, configs] =
      await Promise.all([
        BookDataService.getRoster({
          pi: 1,
          ps: 500,

          filter: {
            Status: "",

            Mon: moment(bookDate).format("YYYY-MM"),

            StockID: stockID,
          },
        }),
        BookDataService.getBooking({
          From: moment(bookDate).format("YYYY-MM-DD"),
          To: moment(bookDate).format("YYYY-MM-DD"),
          StockID: stockID,

          Status: "XAC_NHAN,DANG_THUC_HIEN,THUC_HIEN_XONG,CHUA_XAC_NHAN",

          isMultipleMembersBook: "0",
        }),

        BookDataService.getRootsMinutes(),

        ConfigServiceAPI.getConfigName("room_nang_Cao"),
      ]);

    const rosters = rosterResponse?.data?.items || [];

    const books = Array.isArray(bookingResponse?.data?.books)
      ? bookingResponse?.data?.books
      : [];

    const uniqueBooks = [
      ...new Map(books.map((item) => [item.ID, item])).values(),
    ];

    const rootsMinutes = Array.isArray(rootsMinutesResponse?.data)
      ? rootsMinutesResponse?.data
      : [];

    const osBookings = createOsBookings(bookingResponse?.data?.osList || []);

    const allBookings = enrichBookings(
      uniqueBooks.concat(osBookings),
      rootsMinutes,
    );

    /*
     * Danh sách nhân viên online tại BookDate.
     */
    let UsersOnline = [];

    if (rosters.length > 0) {
      const currentRoster = rosters?.[0]?.Data?.Users || [];

      const bookingDateString = moment(bookDate).format("YYYY-MM-DD");

      UsersOnline = currentRoster.filter((user) =>
        user.Dates?.some(
          (dateItem) =>
            dateItem.Date === bookingDateString &&
            dateItem.WorkShiftType?.some(({ TimeFrom, TimeTo }) => {
              const from = moment(
                `${dateItem.Date} ${TimeFrom}`,
                "YYYY-MM-DD HH:mm",
              );

              let to = moment(`${dateItem.Date} ${TimeTo}`, "YYYY-MM-DD HH:mm");

              if (to.isSameOrBefore(from)) {
                to = to.add(1, "day");
              }

              return moment(bookDate).isBetween(from, to, undefined, "[]");
            }),
        ),
      );
    }

    const stockConfig = parseBedTypeStocks(configs).find(
      (item) => Number(item.StockID) === Number(stockID),
    );

    if (!stockConfig) {
      throw new Error(translate("Cơ sở chưa được cấu hình số lượng giường."));
    }

    const intervals = bookingToIntervals(allBookings);

    return {
      valid: true,
      message: "",
      UsersOnline,
      result: createBedResult(stockConfig.BedTypes || [], intervals, bookDate),
      data: params,
    };
  } catch (error) {
    const message = error?.message || translate("Có lỗi xảy ra khi thống kê giường.");

    console.error("validateBooking error:", error);

    return {
      valid: false,
      message,

      result: {
        Beds: [],

        Total: {
          Total: 0,
          Used: 0,
          Available: 0,
        },
      },

      data: params,
    };
  }
}
