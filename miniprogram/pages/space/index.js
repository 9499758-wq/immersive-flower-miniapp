Page({
  data: {
    totalCount: 0,
    garden: null,
    greenhouse: null,
    displayGarden: null,
    inventory: [],
    placements: [],
    leaderboard: [],
    savedWorks: [],
    patterns: [],
    selectedSeedId: 0,
    selectedSeed: null,
    shareMode: false,
    actionText: "",
    cursorIndex: 0,
    stageRect: null,
  },

  onShow() {
    this.refresh();
    getApp().completeFlowerTask("visit-garden");
    this.measureStage();
  },

  onReady() {
    this.measureStage();
  },

  refresh() {
    const app = getApp();
    const displayGarden = app.getDisplayGardenSnapshot();
    const selectedSeed = displayGarden.inventory.find((item) => item.seedId === this.data.selectedSeedId && item.canPlace)
      || displayGarden.inventory.find((item) => item.canPlace)
      || null;
    this.setData({
      totalCount: app.getCartSummary().totalCount,
      garden: app.getGardenSnapshot(),
      greenhouse: app.getGreenhouseSnapshot(),
      displayGarden,
      inventory: displayGarden.inventory,
      placements: displayGarden.placements,
      leaderboard: displayGarden.leaderboard,
      savedWorks: displayGarden.savedWorks,
      patterns: displayGarden.patterns,
      selectedSeedId: selectedSeed ? selectedSeed.seedId : 0,
      selectedSeed,
    });
    this.measureStage();
  },

  measureStage() {
    wx.createSelectorQuery()
      .select(".garden-stage")
      .boundingClientRect((rect) => {
        if (rect && rect.width && rect.height) {
          this.setData({ stageRect: rect });
        }
      })
      .exec();
  },

  chooseInventory(e) {
    const seedId = Number(e.currentTarget.dataset.id);
    const selectedSeed = this.data.inventory.find((item) => item.seedId === seedId);
    if (!selectedSeed || !selectedSeed.canPlace) {
      wx.showToast({ title: "库存不足，先去花田收获", icon: "none" });
      this.flash("库存不足");
      return;
    }
    this.setData({ selectedSeedId: seedId, selectedSeed });
    this.flash(`已选择${selectedSeed.name}`);
  },

  placeAtCell(e) {
    const cell = this.data.displayGarden.cells[Number(e.currentTarget.dataset.index)] || {};
    this.placeFlower(cell.x, cell.y);
  },

  placeAtStage(e) {
    if (this.data.shareMode) return;
    const rect = this.data.stageRect;
    const touch = e.changedTouches && e.changedTouches[0];
    const x = touch ? touch.clientX : e.detail && e.detail.x;
    const y = touch ? touch.clientY : e.detail && e.detail.y;
    if (!rect || x === undefined || y === undefined) return;
    const percentX = Math.max(4, Math.min(96, ((x - rect.left) / rect.width) * 100));
    const percentY = Math.max(8, Math.min(92, ((y - rect.top) / rect.height) * 100));
    const point = this.snapToCell(percentX, percentY);
    this.placeFlower(point.x, point.y);
  },

  snapToCell(x, y) {
    const cells = (this.data.displayGarden && this.data.displayGarden.cells) || [];
    if (!cells.length) return { x, y };
    return cells.reduce((best, cell) => {
      const score = Math.pow((Number(cell.x) || 0) - x, 2) + Math.pow((Number(cell.y) || 0) - y, 2);
      return score < best.score ? { x: cell.x, y: cell.y, score } : best;
    }, { x, y, score: Infinity });
  },

  quickPlace() {
    const cells = this.data.displayGarden.cells || [];
    if (!cells.length) return;
    const cell = cells[this.data.cursorIndex % cells.length];
    this.setData({ cursorIndex: this.data.cursorIndex + 5 });
    this.placeFlower(cell.x, cell.y);
  },

  placeFlower(x, y) {
    if (!this.data.selectedSeed) {
      wx.showToast({ title: "先选一朵库存花", icon: "none" });
      this.flash("先选库存花");
      return;
    }
    const result = getApp().placeDisplayFlower(this.data.selectedSeed.seedId, x, y);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "摆放失败", icon: "none" });
      this.flash(result && result.message ? result.message : "摆放失败");
      return;
    }
    this.refresh();
    this.flash(`${result.seed.name} 已摆进花园`);
  },

  removePlaced(e) {
    const uid = Number(e.currentTarget.dataset.uid);
    const result = getApp().removeDisplayFlower(uid);
    if (!result) return;
    this.refresh();
    this.flash("已收回库存");
  },

  clearGarden() {
    getApp().clearDisplayGarden();
    this.refresh();
    this.flash("花园已清空");
  },

  applyPattern(e) {
    const patternId = e.currentTarget.dataset.id;
    const result = getApp().applyGardenPattern(patternId);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "模板生成失败", icon: "none" });
      this.flash(result && result.message ? result.message : "模板生成失败");
      return;
    }
    this.refresh();
    wx.showToast({ title: "图案已生成", icon: "success" });
    this.flash(`${result.pattern.name} 已铺好`);
  },

  saveWork() {
    const result = getApp().saveDisplayGardenWork();
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "保存失败", icon: "none" });
      this.flash(result && result.message ? result.message : "保存失败");
      return;
    }
    this.refresh();
    wx.showToast({ title: "作品已保存", icon: "success" });
    this.flash("作品已保存");
  },

  submitWork() {
    const result = getApp().submitDisplayGardenWork();
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "参赛失败", icon: "none" });
      this.flash(result && result.message ? result.message : "参赛失败");
      return;
    }
    this.refresh();
    wx.showModal({
      title: "已进入排行榜",
      content: "作品已开放投票。后续 Top3 可配置真花奖励，适合做朋友圈裂变活动。",
      showCancel: false,
    });
  },

  voteEntry(e) {
    const entryId = Number(e.currentTarget.dataset.id);
    const result = getApp().voteGardenEntry(entryId);
    if (!result) {
      wx.showToast({ title: "投票失败", icon: "none" });
      return;
    }
    this.refresh();
    wx.showToast({ title: "已投票", icon: "success" });
  },

  toggleShareMode() {
    this.setData({ shareMode: !this.data.shareMode });
    this.flash(this.data.shareMode ? "截图模式已开启" : "截图模式已关闭");
  },

  shareGarden() {
    getApp().shareDisplayGarden();
    this.refresh();
    this.setData({ shareMode: true });
    wx.showShareMenu({ withShareTicket: true });
    wx.showToast({ title: "已进入晒图模式", icon: "success" });
  },

  goGarden() {
    wx.switchTab({ url: "/pages/garden/index" });
  },

  goMarket() {
    wx.switchTab({ url: "/pages/market/index" });
  },

  goExhibition() {
    wx.navigateTo({ url: "/pages/exhibition/index" });
  },

  goCart() {
    wx.navigateTo({ url: "/pages/cart/index" });
  },

  flash(text) {
    if (this.flashTimer) clearTimeout(this.flashTimer);
    this.setData({ actionText: text });
    this.flashTimer = setTimeout(() => {
      this.setData({ actionText: "" });
    }, 1200);
  },

  onShareAppMessage() {
    getApp().shareDisplayGarden();
    return {
      title: "来给我的花园作品投一票，Top3 有机会送真花",
      path: "/pages/space/index",
    };
  },
});
