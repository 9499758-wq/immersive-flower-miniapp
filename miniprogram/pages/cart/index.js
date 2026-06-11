Page({
  data: {
    cart: [],
    totalCount: 0,
    totalAmount: 0,
    greenhouse: null,
    market: null,
    payableAmount: 0,
    coinDiscount: 0,
    coinCost: 0,
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const app = getApp();
    const summary = app.getCartSummary();
    this.setData({
      cart: app.getState().cart,
      totalCount: summary.totalCount,
      totalAmount: summary.totalAmount,
      payableAmount: summary.payableAmount,
      coinDiscount: summary.coinDiscount,
      coinCost: summary.coinCost,
      greenhouse: app.getGreenhouseSnapshot(),
      market: app.getMarketSnapshot(),
    });
  },

  changeQty(e) {
    const id = Number(e.currentTarget.dataset.id);
    const delta = Number(e.currentTarget.dataset.delta);
    const item = this.data.cart.find((cartItem) => cartItem.id === id);
    getApp().updateCartQuantity(id, item.quantity + delta);
    this.refresh();
  },

  removeItem(e) {
    getApp().updateCartQuantity(Number(e.currentTarget.dataset.id), 0);
    this.refresh();
  },

  goMarket() {
    wx.switchTab({ url: "/pages/market/index" });
  },

  goOrder() {
    if (!this.data.cart.length) {
      wx.showToast({ title: "购物车为空", icon: "none" });
      return;
    }
    wx.redirectTo({ url: "/pages/order/index" });
  },

  toggleCoinDiscount() {
    getApp().toggleCoinDiscountUsage();
    this.refresh();
  },
});
