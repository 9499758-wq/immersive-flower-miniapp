Page({
  data: {
    dashboard: null,
    memberSnapshot: null,
    careTemplates: [],
    level: null,
    user: null,
    statusTrail: "",
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const app = getApp();
    const state = app.getState();
    const dashboard = app.getAdminDashboard();
    this.setData({
      dashboard,
      memberSnapshot: app.getMemberSnapshot(),
      careTemplates: state.memberCareTemplates,
      level: app.getCurrentMemberLevel(),
      user: state.user,
      statusTrail: dashboard.orderStatuses.join(" / "),
    });
  },

  restockProduct(e) {
    const productId = Number(e.currentTarget.dataset.id);
    const product = getApp().restockProduct(productId, 20);
    if (!product) {
      wx.showToast({ title: "商品不存在", icon: "none" });
      return;
    }
    wx.showToast({ title: "已补货 20 束", icon: "success" });
    this.refresh();
  },

  toggleRecommend(e) {
    const productId = Number(e.currentTarget.dataset.id);
    const product = getApp().toggleProductRecommendation(productId);
    if (!product) {
      wx.showToast({ title: "商品不存在", icon: "none" });
      return;
    }
    wx.showToast({ title: product.recommended === false ? "已暂停推荐" : "已恢复推荐", icon: "success" });
    this.refresh();
  },

  toggleProductActive(e) {
    const productId = Number(e.currentTarget.dataset.id);
    const product = getApp().toggleProductActive(productId);
    if (!product) {
      wx.showToast({ title: "商品不存在", icon: "none" });
      return;
    }
    wx.showToast({ title: product.active === false ? "已下架" : "已上架", icon: "success" });
    this.refresh();
  },

  adjustProductPrice(e) {
    const productId = Number(e.currentTarget.dataset.id);
    const delta = Number(e.currentTarget.dataset.delta);
    const product = getApp().adjustProductPrice(productId, delta);
    if (!product) {
      wx.showToast({ title: "商品不存在", icon: "none" });
      return;
    }
    wx.showToast({ title: `价格 ¥${product.price}`, icon: "success" });
    this.refresh();
  },

  toggleRareEnabled() {
    const result = getApp().toggleRareLotteryEnabled();
    wx.showToast({ title: result.enabled ? "已开启稀有池" : "已关闭稀有池", icon: "success" });
    this.refresh();
  },

  setRareRate(e) {
    const rate = Number(e.currentTarget.dataset.rate);
    getApp().setRareLotteryRate(rate);
    wx.showToast({ title: `概率调到 ${rate}%`, icon: "success" });
    this.refresh();
  },

  toggleRareSeed(e) {
    const seedId = Number(e.currentTarget.dataset.id);
    const result = getApp().toggleRareLotterySeed(seedId);
    if (!result) {
      wx.showToast({ title: "花材不存在", icon: "none" });
      return;
    }
    wx.showToast({ title: "奖池已更新", icon: "success" });
    this.refresh();
  },

  triggerRareTest() {
    const result = getApp().adminTestRareDraw();
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "测试失败", icon: "none" });
      return;
    }
    wx.showToast({ title: result.result.won ? `发放${result.result.seedName}` : "未命中，已补偿", icon: "success" });
    this.refresh();
  },

  advanceOrder(e) {
    const orderId = Number(e.currentTarget.dataset.id);
    const result = getApp().advanceOrderStatus(orderId);
    if (!result) {
      wx.showToast({ title: "订单不存在", icon: "none" });
      return;
    }
    if (result.done) {
      wx.showToast({ title: "已是最终状态", icon: "none" });
      return;
    }
    wx.showToast({ title: "订单已更新", icon: "success" });
    this.refresh();
  },

  triggerCare(e) {
    const actionId = e.currentTarget.dataset.id;
    const result = getApp().triggerMemberCare(actionId);
    if (!result) {
      wx.showToast({ title: "操作失败", icon: "none" });
      return;
    }
    if (result.blocked) {
      wx.showToast({ title: result.message, icon: "none" });
      return;
    }
    wx.showToast({ title: "关怀已发送", icon: "success" });
    this.refresh();
  },

  grantGardenPrize(e) {
    const entryId = Number(e.currentTarget.dataset.id);
    const result = getApp().grantGardenPrize(entryId);
    if (!result) {
      wx.showToast({ title: "作品不存在", icon: "none" });
      return;
    }
    if (result.blocked) {
      wx.showToast({ title: result.message, icon: "none" });
      return;
    }
    if (result.done) {
      wx.showToast({ title: "已发过奖励", icon: "none" });
      return;
    }
    wx.showToast({ title: "真花奖励已生成", icon: "success" });
    this.refresh();
  },

  goMarket() {
    wx.switchTab({ url: "/pages/market/index" });
  },

  goProfile() {
    wx.switchTab({ url: "/pages/profile/index" });
  },
});
