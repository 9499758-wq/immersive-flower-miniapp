Page({
  data: {
    product: null,
    unavailable: false,
    unavailableText: "",
    supplyImage: "",
    totalCount: 0,
    greenhouse: null,
    market: null,
  },

  onLoad(options) {
    const product = getApp().getState().products.find((item) => item.id === Number(options.id));
    const unavailable = !product || product.active === false || (Number(product.stock) || 0) <= 0;
    this.setData({
      product,
      unavailable,
      unavailableText: !product ? "商品不存在" : product.active === false ? "管理员已下架" : (Number(product.stock) || 0) <= 0 ? "暂时缺货" : "",
      supplyImage: this.getSupplyImage(),
      totalCount: getApp().getCartSummary().totalCount,
      greenhouse: getApp().getGreenhouseSnapshot(),
      market: getApp().getMarketSnapshot(),
    });
    getApp().completeFlowerTask("view-product");
  },

  getSupplyImage() {
    return "/images/pixel/greenhouse-pixel.png";
  },

  addToCart() {
    if (this.data.unavailable) {
      wx.showToast({ title: this.data.unavailableText || "暂不可购买", icon: "none" });
      return false;
    }
    const result = getApp().addToCart(this.data.product);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "加购失败", icon: "none" });
      return false;
    }
    this.setData({
      totalCount: getApp().getCartSummary().totalCount,
      greenhouse: getApp().getGreenhouseSnapshot(),
      market: getApp().getMarketSnapshot(),
    });
    wx.showToast({ title: "已补给温室活力", icon: "success" });
    return true;
  },

  buyNow() {
    if (this.addToCart()) {
      wx.navigateTo({ url: "/pages/cart/index" });
    }
  },

  goCart() {
    wx.navigateTo({ url: "/pages/cart/index" });
  },
});
