import { f7 } from "framework7-react";
import { getUser } from "../../constants/user";
import { translate } from "../../i18n";
import userService from "../../service/user.service";

export async function bookClass(router = f7.views.main.router) {
  const user = getUser();
  if (!user) {
    router.navigate("/login/");
    return;
  }

  const preloader = f7.dialog.preloader(translate("Vui lòng đợi ..."));
  let canBook;
  try {
    const { data } = await userService.getSheduleOsMin({
      MemberIDs: [user.ID],
      ProdIDs: [],
      Date: null,
      SkipStatus: 1,
    });
    canBook = data?.lst?.some((item) => item.ClassList?.length > 0);
  } catch {
    preloader.close();
    f7.dialog.alert(translate("Xảy ra lỗi. Vui lòng thử lại"));
    return;
  }
  preloader.close();

  if (canBook) {
    router.navigate("/schedule-os/");
  } else {
    f7.dialog.alert(translate("Bạn chưa có thẻ liệu trình để tham gia lớp."));
  }
}
