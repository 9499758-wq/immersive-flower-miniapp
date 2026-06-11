Page({
  data: {
    keyword: "",
    categories: ["全部", "热卖真花", "日常复购", "花园补给", "兑换优选", "节日限定", "进口稀有", "花器周边"],
    activeCategory: "全部",
    products: [],
    filteredProducts: [],
    totalCount: 0,
    greenhouse: null,
    dailyMarketCommission: null,
    market: null,
  },

  onShow() {
    const app = getApp();
    const products = app.getMarketProducts();
    const greenhouse = app.getGreenhouseSnapshot();
    const market = app.getMarketSnapshot();
    this.setData({
      products,
      totalCount: app.getCartSummary().totalCount,
      greenhouse,
      market,
      dailyMarketCommission: greenhouse.commissions.find((item) => item.id === "daily-market") || null,
    });
    this.filterProducts();
  },

  inputKeyword(e) {
    this.setData({ keyword: e.detail.value });
    this.filterProducts();
  },

  chooseCategory(e) {
    this.setData({ activeCategory: e.currentTarget.dataset.category });
    this.filterProducts();
  },

  filterProducts() {
    const keyword = this.data.keyword.trim();
    const activeCategory = this.data.activeCategory;
    const filteredProducts = this.data.products.filter((product) => {
      const matchCategory = activeCategory === "全部" || product.category === activeCategory;
      const matchKeyword = !keyword || product.name.includes(keyword) || product.tags.join("").includes(keyword);
      return matchCategory && matchKeyword;
    });
    this.setData({ filteredProducts });
  },

  goProduct(e) {
    wx.navigateTo({ url: `/pages/product/index?id=${e.currentTarget.dataset.id}` });
  },

  addProduct(e) {
    const product = this.data.products.find((item) => item.id === Number(e.currentTarget.dataset.id));
    const result = getApp().addToCart(product);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "加购失败", icon: "none" });
      return;
    }
    const greenhouse = getApp().getGreenhouseSnapshot();
    this.setData({
      totalCount: getApp().getCartSummary().totalCount,
      greenhouse,
      market: getApp().getMarketSnapshot(),
      dailyMarketCommission: greenhouse.commissions.find((item) => item.id === "daily-market") || null,
    });
    wx.showToast({ title: "已补给温室活力", icon: "success" });
  },

  sellFlower(e) {
    const seedId = Number(e.currentTarget.dataset.id);
    const result = getApp().sellHarvestToMarket(seedId, 1);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "卖出失败", icon: "none" });
      return;
    }
    const greenhouse = getApp().getGreenhouseSnapshot();
    this.setData({
      greenhouse,
      market: result.snapshot,
    });
    wx.showToast({ title: `花晶币 +${result.coinGain}`, icon: "success" });
  },

  toggleCoinDiscount() {
    getApp().toggleCoinDiscountUsage();
    this.setData({ market: getApp().getMarketSnapshot() });
  },

  goCart() {
    wx.navigateTo({ url: "/pages/cart/index" });
  },
});
