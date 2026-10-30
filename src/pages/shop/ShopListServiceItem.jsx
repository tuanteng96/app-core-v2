import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import clsx from "clsx";
import { Link } from "framework7-react";
import React, { useState } from "react";
import { checkSale, formatPriceVietnamese } from "../../constants/format";
import { getStockIDStorage, getUser } from "../../constants/user";
import ShopDataService from "../../service/shop.service";
import { toast } from "react-toastify";
import { TruncateLines } from "react-truncate-lines";
import { useCart } from "../../contexts/CartContext";

const ButtonCart = ({ item, f7, f7router }) => {
  const [loading, setLoading] = useState(false);
  const { refetchCountOrder } = useCart();

  const orderSubmit = () => {
    const infoUser = getUser();
    const getStock = getStockIDStorage();
    if (!infoUser) {
      f7router.navigate("/login/");
      return false;
    } else {
      setLoading(true);
      const data = {
        order: {
          ID: 0,
          SenderID: infoUser.ID,
          Tinh: 5,
          Huyen: 37,
          MethodPayID: 1,
        },
        adds: [
          {
            ProdID: item.ID,
            Qty: 1,
          },
        ],
        forceStockID: getStock,
      };
      ShopDataService.getUpdateOrder(data)
        .then((response) => {
          const { errors } = response.data.data;
          setLoading(false);
          if (response.data.success) {
            if (errors && errors.length > 0) {
              toast.error(errors.join(", "), {
                position: toast.POSITION.TOP_LEFT,
                autoClose: 1500,
              });
            } else {
              toast.success(translate("Thêm mặt hàng vào giỏ hàng thành công !"), {
                position: toast.POSITION.TOP_LEFT,
                autoClose: 3000,
              });
              refetchCountOrder();
              // f7router.navigate("/pay/");
            }
          }
        })
        .catch((e) => {
          console.log(e);
        });
    }
  };

  return (
    <div className="w-55px d--f jc--fe ai--c">
      <div
        className={clsx(
          "cursor-pointer btn-shopping btn-shopping-sm",
          loading && "loading",
        )}
        style={{
          background: "#f1f5f9",
          color: "#475569",
        }}
        onClick={orderSubmit}
      >
        {!loading && (
          <svg
            className="position-relative"
            xmlns="http://www.w3.org/2000/svg"
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx={8} cy={21} r={1} />
            <circle cx={19} cy={21} r={1} />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
        )}
      </div>
    </div>
  );
};

function ShopListServiceItem({ item, CateId, f7router, lines }) {
  const [itemShow, setItemShow] = useState(3);

  const isPublic = (o) => {
    if (o.IsPublic > 0) {
      return true;
    }
    return o.IsOptPublic;
  };
  return (
    <div className={clsx("service-about__list pt-12px")}>
      <ul>
        {item?.items &&
          item.items.length > 0 &&
          item.items
            .filter((item) => isPublic(item))
            .reverse()
            .slice(0, itemShow)
            .map((subitem) => (
              <li key={subitem.ID}>
                {window?.GlobalConfig?.APP?.UIBase ? (
                  <div className="d-flex px-15px pb-15px">
                    <div className="f--1">
                      <div className="title max-w-100 mb-3px">
                        {lines ? (
                          <TruncateLines lines={1} ellipsis={<span>...</span>}>
                            {subitem.Title}
                          </TruncateLines>
                        ) : (
                          subitem.Title
                        )}
                      </div>
                      <div
                        className={
                          "price max-w-100 ai--fs fd--r " +
                          (subitem.IsDisplayPrice !== 0 &&
                          checkSale(
                            subitem.SaleBegin,
                            subitem.SaleEnd,
                            subitem.PriceSale,
                          ) === true
                            ? "sale"
                            : "")
                        }
                      >
                        {subitem.IsDisplayPrice === 0 ? (
                          <>
                            {window?.GlobalConfig?.APP?.ContactPrice ? (
                              <span className="price-to">{translate("Liên hệ")}</span>
                            ) : (
                              <></>
                            )}
                          </>
                        ) : (
                          <React.Fragment>
                            <span className="price-to">
                              {formatPriceVietnamese(subitem.PriceProduct)}
                              <b>{translate("đ")}</b>
                            </span>
                            <span className="price-sale pl-8px">
                              {formatPriceVietnamese(subitem.PriceSale)}
                              <b>{translate("đ")}</b>
                            </span>
                          </React.Fragment>
                        )}
                      </div>
                    </div>
                    <ButtonCart item={subitem} f7router={f7router} />
                  </div>
                ) : (
                  <Link
                    href={
                      "/shop/detail/" +
                      subitem.ID +
                      "/?original=" +
                      item.root.ID +
                      "&CateId=" +
                      item.root.Cates[0].ID
                    }
                  >
                    <div className="title">{subitem.Title}</div>
                    <div
                      className={
                        "price " +
                        (subitem.IsDisplayPrice !== 0 &&
                        checkSale(
                          subitem.SaleBegin,
                          subitem.SaleEnd,
                          subitem.PriceSale,
                        ) === true
                          ? "sale"
                          : "")
                      }
                    >
                      {subitem.IsDisplayPrice === 0 ? (
                        <>
                          {window?.GlobalConfig?.APP?.ContactPrice ? (
                            <span className="price-to">{translate("Liên hệ")}</span>
                          ) : (
                            <></>
                          )}
                        </>
                      ) : (
                        // <span className="price-to">Liên hệ</span>
                        <React.Fragment>
                          <span className="price-to">
                            {formatPriceVietnamese(subitem.PriceProduct)}
                            <b>{translate("đ")}</b>
                          </span>
                          <span className="price-sale">
                            {formatPriceVietnamese(subitem.PriceSale)}
                            <b>{translate("đ")}</b>
                          </span>
                        </React.Fragment>
                      )}
                    </div>
                  </Link>
                )}
              </li>
            ))}
      </ul>
      {item?.items.length > 3 && itemShow < item.items.length && (
        <button
          className="btn-more-service"
          onClick={() => setItemShow(itemShow + 5)}
        >{translate("Xem thêm ")}<i className="las la-angle-down"></i>
        </button>
      )}
    </div>
  );
}

export default withLanguage(ShopListServiceItem);
