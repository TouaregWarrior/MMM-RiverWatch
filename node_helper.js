const NodeHelper = require("node_helper");
const {report} = require("./river");
module.exports = NodeHelper.create({
  async socketNotificationReceived(type, payload) {
    if (type !== "RW_GET" || !payload?.config) return;
    const {id,config} = payload;
    const data = await report(config).catch(() => ({error:"River data unavailable"}));
    this.sendSocketNotification("RW_REPORT",{id,data});
  }
});
