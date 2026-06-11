Page({
  data: {
    exhibition: null,
    selectedHallId: "",
    selectedSeedId: 0,
    actionText: "",
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const exhibition = getApp().getExhibitionSnapshot();
    this.setData({
      exhibition,
      selectedHallId: exhibition.selectedHall.id,
    });
  },

  flash(text) {
    if (this.flashTimer) clearTimeout(this.flashTimer);
    this.setData({ actionText: text });
    this.flashTimer = setTimeout(() => {
      this.setData({ actionText: "" });
    }, 1200);
  },

  selectHall(e) {
    const hallId = e.currentTarget.dataset.id;
    getApp().selectExhibitionHall(hallId);
    this.refresh();
    this.flash("展馆已切换");
  },

  checkin() {
    const result = getApp().checkinExhibition();
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "今日已打卡", icon: "none" });
      this.flash(result && result.message ? result.message : "今日已打卡");
      return;
    }
    this.refresh();
    wx.showToast({ title: "展馆打卡成功", icon: "success" });
    this.flash("展馆热度上升");
  },

  rotateShowcase() {
    const result = getApp().cycleExhibitionShowcase();
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "换展失败", icon: "none" });
      this.flash(result && result.message ? result.message : "换展失败");
      return;
    }
    this.refresh();
    this.flash("展馆已换展");
  },

  toggleSeed(e) {
    const seedId = Number(e.currentTarget.dataset.id);
    const result = getApp().toggleExhibitionSeed(seedId);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "布展失败", icon: "none" });
      this.flash(result && result.message ? result.message : "布展失败");
      return;
    }
    this.refresh();
    this.flash("展台已更新");
  },

  claimSetReward(e) {
    const setId = e.currentTarget.dataset.id;
    const result = getApp().claimExhibitionSetReward(setId);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "暂不可领取", icon: "none" });
      this.flash(result && result.message ? result.message : "暂不可领取");
      return;
    }
    this.refresh();
    wx.showToast({ title: "套系奖励已领取", icon: "success" });
    this.flash("馆藏套系点亮");
  },

  shareExhibition() {
    getApp().shareExhibition();
    this.refresh();
    wx.showShareMenu({ withShareTicket: true });
    wx.showToast({ title: "已进入晒馆模式", icon: "success" });
  },

  goGarden() {
    wx.switchTab({ url: "/pages/garden/index" });
  },

  goSpace() {
    wx.switchTab({ url: "/pages/space/index" });
  },

  onShareAppMessage() {
    getApp().shareExhibition();
    return {
      title: "来看看我的花艺珍藏展馆，进口稀有花材都在这里",
      path: "/pages/exhibition/index",
    };
  },
});
