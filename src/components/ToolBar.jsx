import { withLanguage } from "../i18n/react";
import { translate } from "../i18n";
import React from "react";
import {
    Link,
    Toolbar,
} from "framework7-react";

class ToolBar extends React.Component {
    constructor() {
        super();
    }

    render() {
        return (
            <div className="page-toolbar">
                <ul className="page-toolbar__list toolbar-item-4">
                    <li>
                        <Link href="/news/">
                            <i className="las la-newspaper"></i>
                            <span>{translate("Ưu đãi")}</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/shop/">
                            <i className="las la-shopping-cart"></i>
                            <span>{translate("Mua hàng")}</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/maps/">
                            <i className="las la-map-marked-alt"></i>
                            <span>{translate("Liên hệ")}</span>
                        </Link>
                    </li>
                    <li>
                        <Link href="/users/">
                            <i className="las la-user-circle"></i>
                            <span>{translate("Tài khoản")}</span>
                        </Link>
                    </li>
                </ul>
            </div>
        )
    }
}
export default withLanguage(ToolBar);