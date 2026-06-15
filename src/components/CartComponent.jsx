import React from "react";
import { Link } from "framework7-react";
import Skeleton from "react-loading-skeleton";
import { CartContext } from "../contexts/CartContext";
export default class CartComponent extends React.Component {
  render() {
    const { countOrder, isLoading } = this.context;

    if (countOrder > 0) {
      return (
        <Link className="icon-cart-component" noLinkClass href="/pay/">
          <i className="las la-shopping-cart"></i>
          <span className="count">
            {isLoading ? (
              <Skeleton circle={true} height={15} width={15} />
            ) : (
              countOrder
            )}
          </span>
        </Link>
      );
    } else {
      return "";
    }
  }
}

CartComponent.contextType = CartContext;
