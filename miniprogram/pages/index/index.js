const flowerQuotes = [
  "把一束花放进日常，日常就会慢慢发亮。",
  "今天先浇水，再去见想见的人。",
  "花会记得你回来的次数，温室也会。",
  "一朵花开得慢，不代表它没有在努力。",
  "给枯一点的心情补点水，也算认真生活。",
  "今天收获的花，明天可以摆成新的图案。",
  "稀有花不一定今天出现，但打卡的人总会遇见。",
  "把喜欢种下去，时间会替你开花。",
  "花园不是一次完成的，是每天回来一点点长大的。",
  "先照顾好这一格土，再慢慢照顾好整座花园。",
  "有些好运藏在晨露里，要打开花园才看得到。",
  "今天也别空着地块，未来的花从一颗种子开始。",
  "成熟的花可以换真花，也可以换一个继续玩的理由。",
  "别急着清空库存，漂亮作品往往来自随手一摆。",
  "花晶币会花掉，收藏图鉴会留下。",
  "今天的虫要今天捉，明天的花才不会委屈。",
  "朋友的花园也需要照看，顺路偷一朵也算故事。",
  "越稀有的花，越喜欢被认真等待。",
  "把花摆成爱心、花径或月亮，都是给朋友圈的暗号。",
  "真花会寄到家，虚拟花园会把人带回来。",
  "一盆花换土以后，会像重新拥有一个春天。",
  "今日的照料值，就是明日的开花概率。",
  "开园不是签到，是给自己留一个温柔入口。",
  "如果今天只做一件事，就让一朵花活得更好。",
];

Page({
  data: {
    weatherLabel: "晴朗 28°C · 夏至将近",
    flowerQuotes,
    flowerQuoteIndex: 0,
    flowerQuote: flowerQuotes[0],
    flowerQuoteProgress: 0,
    products: [],
    totalCount: 0,
    guideStep: "home",
    rewardClaimed: false,
    garden: null,
    greenhouse: null,
    displayGarden: null,
    exhibition: null,
    leaderboard: [],
    exchangeCenter: [],
    readyCommissions: 0,
    rareLottery: null,
    rareResult: null,
    dailySeedGift: null,
    market: null,
  },

  quoteTimer: null,

  onShow() {
    const app = getApp();
    const state = app.getState();
    const garden = app.getGardenSnapshot();
    const greenhouse = app.getGreenhouseSnapshot();
    const displayGarden = app.getDisplayGardenSnapshot();
    const exhibition = app.getExhibitionSnapshot();
    const exchangeCenter = app.getExchangeCenter();
    const market = app.getMarketSnapshot();
    const readyCommissions = greenhouse.commissions.filter((item) => item.done && !item.claimed).length;
    const rareLottery = greenhouse.rareLottery;
    const quoteIndex = app.pickStableIndex(flowerQuotes.length, "home-flower-quote");
    this.setData({
      flowerQuoteIndex: quoteIndex,
      flowerQuote: flowerQuotes[quoteIndex],
      flowerQuoteProgress: quoteIndex + 1,
      products: app.getMarketProducts().slice(0, 4),
      totalCount: app.getCartSummary().totalCount,
      guideStep: state.guide.step,
      rewardClaimed: state.guide.rewardClaimed,
      garden,
      greenhouse,
      displayGarden,
      exhibition,
      leaderboard: displayGarden.leaderboard.slice(0, 3),
      exchangeCenter,
      readyCommissions,
      rareLottery,
      rareResult: rareLottery.lastResult && rareLottery.lastResult.date === rareLottery.today ? rareLottery.lastResult : null,
      dailySeedGift: greenhouse.dailySeedGift,
      market,
    });
    this.startFlowerQuoteLoop();
  },

  onHide() {
    this.stopFlowerQuoteLoop();
  },

  onUnload() {
    this.stopFlowerQuoteLoop();
  },

  startFlowerQuoteLoop() {
    this.stopFlowerQuoteLoop();
    this.quoteTimer = setInterval(() => {
      this.nextFlowerQuote();
    }, 5200);
  },

  stopFlowerQuoteLoop() {
    if (this.quoteTimer) {
      clearInterval(this.quoteTimer);
      this.quoteTimer = null;
    }
  },

  nextFlowerQuote() {
    const nextIndex = (this.data.flowerQuoteIndex + 1) % flowerQuotes.length;
    this.setData({
      flowerQuoteIndex: nextIndex,
      flowerQuote: flowerQuotes[nextIndex],
      flowerQuoteProgress: nextIndex + 1,
    });
  },

  goSpace() {
    wx.switchTab({ url: "/pages/space/index" });
  },

  goMarket() {
    wx.switchTab({ url: "/pages/market/index" });
  },

  goGarden() {
    wx.switchTab({ url: "/pages/garden/index" });
  },

  goCart() {
    wx.navigateTo({ url: "/pages/cart/index" });
  },

  goProfile() {
    wx.switchTab({ url: "/pages/profile/index" });
  },

  goRarePool() {
    wx.switchTab({ url: "/pages/garden/index" });
  },

  goExhibition() {
    wx.navigateTo({ url: "/pages/exhibition/index" });
  },

  addProduct(e) {
    const productId = Number(e.currentTarget.dataset.id);
    const product = getApp().getMarketProducts().find((item) => item.id === productId);
    const result = getApp().addToCart(product);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "加购失败", icon: "none" });
      return;
    }
    this.setData({ totalCount: getApp().getCartSummary().totalCount });
    wx.showToast({ title: "已加入购物车", icon: "success" });
  },
});
