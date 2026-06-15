import React from "react";
import { getUser } from "../constants/user";
import ShopDataService from "../service/shop.service";

const CART_REFETCH_EVENT = "cart:refetch";
const CART_RESET_EVENT = "cart:reset";

const CartContext = React.createContext({
  countOrder: 0,
  isLoading: false,
  refetchCountOrder: async () => 0,
  setCountOrder: () => {},
});

class CartProvider extends React.Component {
  constructor(props) {
    super(props);

    this._mounted = false;
    this.state = {
      countOrder: 0,
      isLoading: false,
    };
  }

  componentDidMount() {
    this._mounted = true;
    document.addEventListener(CART_REFETCH_EVENT, this.handleRefetchEvent);
    document.addEventListener(CART_RESET_EVENT, this.handleResetEvent);
    this.refetchCountOrder();
  }

  componentWillUnmount() {
    document.removeEventListener(CART_REFETCH_EVENT, this.handleRefetchEvent);
    document.removeEventListener(CART_RESET_EVENT, this.handleResetEvent);
    this._mounted = false;
  }

  handleRefetchEvent = () => {
    this.refetchCountOrder();
  };

  handleResetEvent = () => {
    if (!this._mounted) return;

    this.setState({
      countOrder: 0,
      isLoading: false,
    });
  };

  setCountOrder = (countOrder) => {
    if (!this._mounted) return;

    this.setState({
      countOrder,
    });
  };

  refetchCountOrder = async () => {
    const infoUser = getUser();

    if (!infoUser) {
      this.setCountOrder(0);
      return 0;
    }

    if (this._mounted) {
      this.setState({
        isLoading: true,
      });
    }

    try {
      const response = await ShopDataService.getUpdateOrder({
        order: {
          ID: 0,
          SenderID: infoUser.ID,
          VCode: null,
        },
        addProps: "ProdTitle",
      });

      const items = response?.data?.data?.items || [];
      const countOrder = Array.isArray(items) ? items.length : 0;

      if (this._mounted) {
        this.setState({
          countOrder,
          isLoading: false,
        });
      }

      return countOrder;
    } catch (error) {
      console.log(error);

      if (this._mounted) {
        this.setState({
          isLoading: false,
        });
      }

      return 0;
    }
  };

  render() {
    const { children } = this.props;
    const { countOrder, isLoading } = this.state;

    return (
      <CartContext.Provider
        value={{
          countOrder,
          isLoading,
          refetchCountOrder: this.refetchCountOrder,
          setCountOrder: this.setCountOrder,
        }}
      >
        {children}
      </CartContext.Provider>
    );
  }
}

const useCart = () => React.useContext(CartContext);

const emitCartRefetch = () => {
  document.dispatchEvent(new CustomEvent(CART_REFETCH_EVENT));
};

const emitCartReset = () => {
  document.dispatchEvent(new CustomEvent(CART_RESET_EVENT));
};

export { CartContext, CartProvider, useCart, emitCartRefetch, emitCartReset };
