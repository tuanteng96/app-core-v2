const assert = require("node:assert/strict");
const path = require("node:path");
const vm = require("node:vm");
const babel = require("@babel/core");
const moment = require("moment");
require("moment/locale/vi");

moment.now = () => new Date(2026, 10, 10, 12).valueOf();
const booking = { TimeOpen: { hour: 6, minute: 0 }, TimeClose: { hour: 18, minute: 0 }, TimeNext: 30 };
const window = { GlobalConfig: { APP: { Booking: booking } } };
window.top = window;
const context = {
  exports: {}, window, console,
  require: name => {
    if (name === "react" || name === "moment" || name.startsWith("@babel/runtime/")) return require(name);
    if (name.endsWith("/i18n/react")) return { withLanguage: component => component };
    if (name.endsWith("/constants/format")) return {
      isTimeValid: (_, date, time) => time !== "00:30",
    };
    return {};
  },
};
vm.runInNewContext(babel.transformFileSync(
  path.join(__dirname, "../src/components/schedule/ScheduleSpa.jsx"),
  {
    babelrc: false,
    configFile: false,
    presets: [["@babel/preset-env", { targets: { node: "current" }, modules: "commonjs" }], "@babel/preset-react"],
  },
).code, context);
const component = new context.exports.default();
component.props = { DateTimeBook: { stock: 1, date: "16/11/2026" } };
component.setState = update => Object.assign(component.state, update);
const slots = index => Array.from(component.state.ListChoose[index].children, slot => moment(slot.Time).format("HH:mm"));
const generate = async (KeySEO, locks = []) => {
  component.state.arrStock = [{ ID: 1, KeySEO }];
  await component.getListChoose("16/11/2026", locks);
  for (const day of component.state.ListChoose) {
    assert(day.children.every(slot => moment(slot.Time).isSame(day.day, "day")));
    const timestamps = Array.from(day.children, slot => slot.Time.valueOf());
    assert.equal(new Set(timestamps).size, timestamps.length);
    assert.deepEqual(timestamps, [...timestamps].sort((a, b) => a - b));
  }
};

(async () => {
  const overnight = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(day => `{${day};08:00;02:00;30}`).join("");
  for (const locale of ["vi", "en"]) {
    moment.locale(locale);
    await generate(overnight);
    for (let i = 0; i < 3; i++) {
      assert.equal(slots(i).length, 37);
      assert.deepEqual(slots(i).slice(0, 6), ["00:00", "00:30", "01:00", "01:30", "02:00", "08:00"]);
      assert.equal(slots(i).slice(-1)[0], "23:30");
    }
    assert(component.state.ListChoose[0].children.find(slot => moment(slot.Time).format("HH:mm") === "08:00").Disable);
    await generate("{CN;22:00;01:00;30}{T2;09:00;18:00;30}");
    assert.deepEqual(slots(2).slice(0, 4), ["00:00", "00:30", "01:00", "09:00"]);
    assert.equal(slots(2).slice(-1)[0], "18:00");
  }

  window.GlobalConfig.APP.ScheduledMinutes = 60;
  await generate(overnight);
  assert.deepEqual(slots(1).slice(0, 4), ["00:00", "00:30", "01:00", "08:00"]);
  assert.equal(slots(1).slice(-1)[0], "23:30");
  window.GlobalConfig.APP.ScheduledMinutes = 0;
  await generate(overnight, [{ StockID: 1, ListDisable: [{}] }]);
  assert(component.state.ListChoose[1].children.find(slot => moment(slot.Time).format("HH:mm") === "00:30").Disable);
  await generate("[08:00;18:00]");
  assert.equal(slots(1)[0], "08:00");
  assert.equal(slots(1).slice(-1)[0], "18:00");
  await generate("[08:00;00:00]");
  assert.deepEqual(slots(1).slice(0, 2), ["00:00", "08:00"]);
  await generate("");
  assert.equal(slots(1)[0], "06:00");
  assert.equal(slots(1).slice(-1)[0], "18:00");
  assert.deepEqual(booking.TimeOpen, { hour: 6, minute: 0 });
  assert.deepEqual(booking.TimeClose, { hour: 18, minute: 0 });
  console.log("PASS: overnight hours stay on their calendar day; weekday/week boundary, locales, cutoff, disabled times and default hours.");
})().catch(error => { console.error(error); process.exitCode = 1; });
