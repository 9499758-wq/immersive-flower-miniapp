Page({
  data: {
    user: null,
    level: null,
    nextLevel: null,
    memberLevels: [],
    memberSnapshot: null,
    memberCareTemplates: [],
    memberOps: null,
    displayGarden: null,
    exhibition: null,
    coupons: [],
    exchangeCoupons: [],
    pendingRealCoupons: 0,
    orders: [],
    garden: null,
    greenhouse: null,
    market: null,
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const state = getApp().getState();
    const level = state.memberLevels.find((item) => item.level === state.user.memberLevel);
    const nextLevel = state.memberLevels.find((item) => item.level === state.user.memberLevel + 1);
    this.setData({
      user: state.user,
      level,
      nextLevel,
      memberLevels: state.memberLevels,
      memberSnapshot: getApp().getMemberSnapshot(),
      memberCareTemplates: state.memberCareTemplates,
      memberOps: state.memberOps,
      displayGarden: getApp().getDisplayGardenSnapshot(),
      exhibition: getApp().getExhibitionSnapshot(),
      coupons: state.coupons,
      exchangeCoupons: state.exchangeCoupons,
      pendingRealCoupons: state.exchangeCoupons.filter((item) => item.status === "待寄送").length,
      orders: state.orders,
      garden: getApp().getGardenSnapshot(),
      greenhouse: getApp().getGreenhouseSnapshot(),
      market: getApp().getMarketSnapshot(),
    });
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
    wx.showToast({ title: "已执行", icon: "success" });
    this.refresh();
  },

  goCart() {
    wx.navigateTo({ url: "/pages/cart/index" });
  },

  goAdmin() {
    wx.navigateTo({ url: "/pages/admin/index" });
  },

  goGarden() {
    wx.switchTab({ url: "/pages/garden/index" });
  },

  goSpace() {
    wx.switchTab({ url: "/pages/space/index" });
  },

  goExhibition() {
    wx.navigateTo({ url: "/pages/exhibition/index" });
  },
});
