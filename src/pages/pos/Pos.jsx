import { withLanguage } from "../../i18n/react";
import { translate } from "../../i18n";
import React from "react";
import {
  Link,
  ListInput,
  ListItem,
  Navbar,
  Page,
  Sheet,
  Toolbar,
} from "framework7-react";
import ToolBarBottom from "../../components/ToolBarBottom";
import PageNoData from "../../components/PageNoData";
import moment from "moment";
export default withLanguage(class extends React.Component {
  constructor() {
    super();
    this.state = {
      List: []
    };
  }

  componentDidMount() {
    this.setState({
      List: [1]
    })
  }

  render() {
    return (
      <Page name="pos">
        <Navbar>
          <div className="page-navbar">
            <div className="page-navbar__back">
              <Link>
                <i className="las la-bars font-size-xl"></i>
              </Link>
            </div>
            <div className="page-navbar__title">
              <span className="title">Pos</span>
            </div>
            <div className="page-navbar__filter">
              {/* <NotificationIcon /> */}
              <Link>
                <i className="las la-filter font-size-xl"></i>
              </Link>
            </div>
          </div>
        </Navbar>
        <div className="page-render">{translate("Bán hàng")}{/* <PageNoData text="Đang cập nhật ..." /> */}
        </div>

        <Toolbar tabbar position="bottom">
          <ToolBarBottom />
        </Toolbar>
      </Page>
    );
  }
});
