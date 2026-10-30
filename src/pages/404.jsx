import { withLanguage } from "../i18n/react";
import { translate } from "../i18n";
import React from 'react';
import { Page, Navbar, Block } from 'framework7-react';

export default withLanguage(() => (
  <Page>
    <Navbar title={translate("Không tìm thấy.")} backLink={translate("Quay lại")} />
    <Block strong>
      <p>{translate("Rất tiếc")}</p>
      <p>{translate("Không tìm thấy nội dung yêu cầu.")}</p>
    </Block>
  </Page>
));
