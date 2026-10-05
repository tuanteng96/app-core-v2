import React from "react";
import { Page, Navbar, Link } from "framework7-react";
import PolicyContent from "./components/PolicyContent";

export default function Policy({ f7router }) {
  return (
    <Page name="policy" bgColor="white" noToolbar>
      <Navbar>
        <div className="page-navbar">
          <div className="page-navbar__back">
            <Link onClick={() => f7router.back()} aria-label="Quay lại">
              <i className="las la-angle-left" aria-hidden="true"></i>
            </Link>
          </div>
          <div className="page-navbar__title">
            <span className="title">Điều khoản sử dụng</span>
          </div>
          <div className="page-navbar__noti"></div>
        </div>
      </Navbar>
      <div className="p-20px" style={{ lineHeight: 1.6, overflowWrap: "break-word" }}>
        <PolicyContent />
      </div>
    </Page>
  );
}
