import http from "../service/http-common";

class AdvDataService {
  getMenuShop(name = "APP.MUAHANG") {
    return http.get(`/app/index.aspx?cmd=adv&pos=${name}`);
  }
  getDetailAdv(id) {
    return http.get(`/api/v3/adv?cmd=getid&id=${id}`);
  }
}

export default new AdvDataService();
