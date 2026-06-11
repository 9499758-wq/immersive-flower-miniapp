Page({
  data: {
    cart: [],
    totalAmount: 0,
    address: "上海市 浦东新区 花园路 88 号",
    shippingTime: "明天 10:00-12:00",
    projectedSeedReward: "",
    projectedEnergyReward: 0,
    payableAmount: 0,
    coinDiscount: 0,
    coinCost: 0,
    market: null,
  },

  onShow() {
    const app = getApp();
    const summary = app.getCartSummary();
    const totalAmount = summary.totalAmount;
    const seed = app.getOrderRewardSeed(summary.payableAmount);
    this.setData({
      cart: app.getState().cart,
      totalAmount,
      payableAmount: summary.payableAmount,
      coinDiscount: summary.coinDiscount,
      coinCost: summary.coinCost,
      market: app.getMarketSnapshot(),
      projectedSeedReward: seed ? seed.name : "",
      projectedEnergyReward: Math.min(8, Math.ceil(summary.payableAmount / 80)),
    });
  },

  submitOrder() {
    const order = getApp().createOrder();
    if (!order) {
      wx.showToast({ title: "没有可提交商品", icon: "none" });
      return;
    }
    if (order.blocked) {
      wx.showToast({ title: order.message, icon: "none" });
      return;
    }
    wx.showModal({
      title: "订单已生成",
      content: `模拟订单 ${order.orderSn} 已创建。温室活力已恢复，真实花订单奖励种子已入袋${order.coinDiscount ? `，并抵扣了 ¥${order.coinDiscount}` : ""}。`,
      showCancel: false,
      success: () => {
        wx.switchTab({ url: "/pages/profile/index" });
      },
    });
  },

  toggleCoinDiscount() {
    getApp().toggleCoinDiscountUsage();
    this.onShow();
  },
});
