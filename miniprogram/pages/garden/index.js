Page({
  data: {
    user: null,
    seed: null,
    flower: null,
    progress: 0,
    stage: 1,
    stageName: "种子阶段",
    remainingDays: 0,
    tasks: [],
    coupons: [],
    items: [],
    careItems: [],
    plots: [],
    selectedPlot: null,
    selectedSeed: null,
    selectedProgress: 0,
    matureCount: 0,
    activeCount: 0,
    plotSeeds: [],
    selectedTool: "",
    greenhouse: null,
    exchangeCenter: [],
    rewardCatalog: [],
    rewardDrops: [],
    rareLottery: null,
    adventure: null,
    visitors: null,
    seasonBook: null,
    market: null,
    social: null,
    automationTools: [],
    careShop: [],
    energyProgress: 0,
    seedCount: 0,
    activeSection: "field",
    sectionTabs: [
      { id: "field", name: "照料", badge: "" },
      { id: "daily", name: "今日", badge: "" },
      { id: "social", name: "好友", badge: "" },
      { id: "economy", name: "换真花", badge: "" },
      { id: "progress", name: "图鉴", badge: "" },
    ],
    todayActions: [],
    economyLoop: [],
    careRound: null,
    rewardOverlayVisible: false,
    rewardOverlay: null,
    actionFlashVisible: false,
    actionFlashText: "",
    actionFlashTone: "seed",
  },

  onShow() {
    this.refresh();
  },

  onUnload() {
    if (this.flashTimer) {
      clearTimeout(this.flashTimer);
    }
    if (this.rewardTimer) {
      clearTimeout(this.rewardTimer);
    }
  },

  refresh() {
    const app = getApp();
    if (app.prepareGardenDailyState) {
      app.prepareGardenDailyState();
    } else {
      app.resetDailyFlowerTasksIfNeeded();
      app.resetDailyGreenhouseCommissionsIfNeeded();
    }
    const state = app.getState();
    const progressInfo = app.getFlowerProgress();
    const garden = app.getGardenSnapshot();
    const greenhouse = app.getGreenhouseSnapshot();
    const social = app.getFriendGardenSnapshot();
    const adventure = app.getAdventureSnapshot();
    const visitors = app.getVisitorOrdersSnapshot();
    const seasonBook = app.getSeasonBookSnapshot();
    const selectedPlotId = garden.selectedPlot ? garden.selectedPlot.id : 0;
    const items = [
      { type: "water", name: "浇水壶", effect: "地块 +10", quantity: state.user.items.water, icon: "/images/pixel/tool-water.png" },
      { type: "fertilizer", name: "肥料", effect: "地块 +20", quantity: state.user.items.fertilizer, icon: "/images/pixel/tool-fertilizer.png" },
      { type: "sunshine", name: "阳光", effect: "主花 +5", quantity: state.user.items.sunshine, icon: "/images/pixel/tool-sunshine.png" },
    ];
    const careItems = [
      { type: "handCatch", name: "手抓虫", effect: "免费 -22", quantity: "手动", qtyText: "手动", tone: "bug" },
      { type: "bugSpray", name: "除虫剂", effect: "虫害 -48", quantity: state.user.items.bugSpray, qtyText: `x${state.user.items.bugSpray}`, tone: "bug" },
      { type: "soil", name: "换土", effect: "土壤 +52", quantity: state.user.items.soil, qtyText: `x${state.user.items.soil}`, tone: "soil" },
      { type: "pot", name: "换盆", effect: "健康 +15", quantity: state.user.items.pot, qtyText: `x${state.user.items.pot}`, tone: "pot" },
    ];
    const automationTools = (greenhouse.automationTools || []).map((tool) => ({
      ...tool,
      actionClass: tool.canBuy ? "" : "task-done",
    }));
    const careShop = (greenhouse.careShop || []).map((item) => ({
      ...item,
      actionClass: item.canBuy ? "" : "task-done",
    }));
    const plotSeeds = garden.playableSeeds.map((seed) => ({
      ...seed,
      sprite: `/images/pixel/flower-${seed.icon}-5.png`,
      rarityClass: `rarity-${seed.rarity}`,
      animationClass: seed.animationClass,
      stockText: seed.quantity > 0 ? `x${seed.quantity}` : seed.lockedText || "待获取",
      plantText: seed.canPlant ? "播种" : seed.lockedText || "缺种子",
    }));
    const exchangeCenter = app.getExchangeCenter().map((coupon) => ({
      ...coupon,
      seedName: coupon.seed ? coupon.seed.name : "鲜花",
      productName: coupon.product ? coupon.product.name : "",
      seedSprite: coupon.seed ? `/images/pixel/flower-${coupon.seed.icon}-5.png` : "/images/pixel/reward-coupon.png",
      toneClass: coupon.canRedeemRealFlower ? "exchange-real" : "exchange-coupon",
    }));
    const rewardCatalog = greenhouse.redemptionRewards.map((reward) => {
      const seed = state.flowerSeeds.find((item) => item.id === reward.seedId);
      return {
        ...reward,
        seedName: seed ? seed.name : "花种",
        sprite: seed ? `/images/pixel/flower-${seed.icon}-5.png` : "/images/pixel/reward-coupon.png",
      };
    });
    const seedCount = plotSeeds.reduce((sum, item) => sum + item.quantity, 0);
    const energyProgress = Math.min(100, Math.round((greenhouse.energy / Math.max(1, greenhouse.maxEnergy)) * 100));
    const todayActions = this.buildTodayActions({
      garden,
      greenhouse,
      adventure,
      visitors,
      rareLottery: greenhouse.rareLottery,
      market: greenhouse.economy,
      exchangeCenter,
      progress: progressInfo.progress,
    });
    const economyLoop = this.buildEconomyLoop({
      garden,
      greenhouse,
      market: greenhouse.economy,
      seedCount,
      exchangeCenter,
    });
    const careRound = this.buildCareRound({
      selectedPlot: garden.selectedPlot,
      selectedSeed: garden.selectedSeed,
      greenhouse,
      market: greenhouse.economy,
      seedCount,
    });
    const sectionTabs = this.buildSectionTabs({
      garden,
      adventure,
      visitors,
      social,
      rareLottery: greenhouse.rareLottery,
      exchangeCenter,
      seasonBook,
      greenhouse,
    });
    this.setData({
      user: state.user,
      seed: progressInfo.seed,
      flower: progressInfo.currentFlower,
      progress: progressInfo.progress,
      stage: progressInfo.stage,
      stageName: this.getStageName(progressInfo.stage),
      remainingDays: progressInfo.remainingDays,
      tasks: progressInfo.currentFlower.tasks,
      coupons: state.exchangeCoupons,
      items,
      plots: garden.plots.map((plot) => ({
        ...plot,
        className: `${plot.statusClass || ""} ${plot.stageClass || ""} ${plot.rarityClass || ""} ${plot.imported ? "plot-imported" : ""} ${plot.thirsty ? "plot-thirsty" : ""} ${plot.hungry ? "plot-hungry" : ""} ${plot.hasPest ? "plot-pest" : ""} ${plot.soilWeak ? "plot-soil-weak" : ""} ${plot.status === "mature" ? "plot-mature" : ""} ${plot.warnings && plot.warnings.length ? "plot-warning" : ""} ${plot.id === selectedPlotId ? "plot-selected" : ""}`,
      })),
      selectedPlot: garden.selectedPlot,
      selectedSeed: garden.selectedSeed,
      selectedProgress: garden.selectedProgress,
      matureCount: garden.matureCount,
      activeCount: garden.activeCount,
      plotSeeds,
      selectedTool: "",
      greenhouse,
      market: greenhouse.economy,
      social,
      exchangeCenter,
      rewardCatalog,
      rewardDrops: greenhouse.rewardDrops,
      rareLottery: greenhouse.rareLottery,
      adventure,
      visitors,
      seasonBook,
      energyProgress,
      seedCount,
      careItems,
      automationTools,
      careShop,
      todayActions,
      economyLoop,
      careRound,
      sectionTabs,
    });
  },

  getStageName(stage) {
    return ["种子阶段", "发芽阶段", "长叶阶段", "花苞阶段", "开花阶段"][stage - 1] || "种子阶段";
  },

  buildTodayActions(payload) {
    const { garden, greenhouse, adventure, visitors, rareLottery, market, exchangeCenter, progress } = payload;
    const urgentPlot = garden.plots.find((plot) => plot.status === "dead" || plot.status === "withered" || (plot.warnings && plot.warnings.length));
    const maturePlot = garden.plots.find((plot) => plot.status === "mature");
    const emptyPlot = garden.plots.find((plot) => plot.status === "empty");
    const readyVisitor = visitors && visitors.orders.find((order) => order.canFulfill && !order.fulfilled);
    const claimableCoupon = exchangeCenter.find((item) => item.canRedeemRealFlower || item.canUpgradePurchase);
    const actions = [];

    if (greenhouse && greenhouse.dailySeedGift && greenhouse.dailySeedGift.canClaimToday) {
      actions.push({
        id: "daily-seed",
        title: "今日种子袋未领",
        desc: "每天开园必得种子，稀有花种只看打卡运气",
        cta: "领种子",
        tone: "seed",
        target: "daily",
      });
    }
    if (urgentPlot) {
      actions.push({
        id: "urgent",
        title: urgentPlot.status === "dead" ? "清理枯死地块" : "抢救发蔫花",
        desc: `${urgentPlot.seed ? urgentPlot.seed.name : "花田"} · ${urgentPlot.warningText || urgentPlot.moodText}`,
        cta: urgentPlot.status === "dead" ? "去清理" : "去照料",
        tone: "danger",
        target: "field",
        plotId: urgentPlot.id,
      });
    }
    if (maturePlot) {
      actions.push({
        id: "harvest",
        title: "有花成熟了",
        desc: `${maturePlot.seed ? maturePlot.seed.name : "成熟花"} 可收获花券和展示库存`,
        cta: "去收花",
        tone: "real",
        target: "field",
        plotId: maturePlot.id,
      });
    }
    if (readyVisitor) {
      actions.push({
        id: "visitor",
        title: "访客订单可交付",
        desc: `${readyVisitor.profile.visitorName} 等着收花 · +${readyVisitor.rewardCoins} 花晶币`,
        cta: "交订单",
        tone: "coin",
        target: "daily",
        orderId: readyVisitor.id,
      });
    }
    if (adventure && adventure.actionPoints > 0) {
      const nextNode = adventure.nodes.find((node) => node.canExplore);
      actions.push({
        id: "adventure",
        title: "花灵还可探险",
        desc: nextNode ? `${nextNode.route.name} 可能带回 ${nextNode.reward.title}` : `剩余 ${adventure.actionPoints} 点行动力`,
        cta: "去探险",
        tone: "adventure",
        target: "daily",
        nodeId: nextNode ? nextNode.id : "",
      });
    }
    if (rareLottery && rareLottery.canDrawToday) {
      actions.push({
        id: "rare",
        title: "今日稀有花材未抽",
        desc: `${rareLottery.effectiveRate}% 概率，保底累计 ${rareLottery.streakMisses} 天`,
        cta: "抽进口花",
        tone: "imported",
        target: "daily",
      });
    }
    if (emptyPlot && actions.length < 5) {
      actions.push({
        id: "empty",
        title: "还有空地闲着",
        desc: "补一颗种子，明天才有更多花可卖、可摆、可换真花",
        cta: "去播种",
        tone: "seed",
        target: "field",
        plotId: emptyPlot.id,
      });
    }
    if (claimableCoupon && actions.length < 5) {
      actions.push({
        id: "coupon",
        title: "花券可变真花",
        desc: `${claimableCoupon.name} · 可寄真花或转加购`,
        cta: "去兑换",
        tone: "real",
        target: "economy",
      });
    }
    if (market && actions.length < 5) {
      actions.push({
        id: "market",
        title: "花晶币可抵扣",
        desc: market.discountPreview ? market.discountPreview.summaryText : "卖花攒币，再去买真实鲜花",
        cta: "去市集",
        tone: "coin",
        target: "economy",
      });
    }
    if (!actions.length) {
      actions.push({
        id: "growth",
        title: "主花继续成长",
        desc: `当前成长 ${progress}%，做任务和买真花都能加速`,
        cta: "做任务",
        tone: "reward",
        target: "progress",
      });
    }
    return actions.slice(0, 5);
  },

  buildSectionTabs(payload) {
    const { garden, adventure, visitors, social, rareLottery, exchangeCenter, seasonBook, greenhouse } = payload;
    const dailyBadge = [
      adventure && adventure.actionPoints ? adventure.actionPoints : 0,
      visitors ? visitors.orders.filter((order) => order.canFulfill && !order.fulfilled).length : 0,
      rareLottery && rareLottery.canDrawToday ? 1 : 0,
      greenhouse && greenhouse.dailySeedGift && greenhouse.dailySeedGift.canClaimToday ? 1 : 0,
      seasonBook ? seasonBook.readyCount : 0,
    ].reduce((sum, value) => sum + value, 0);
    const socialBadge = social ? (social.pendingRevengeCount || 0) + Math.max(0, social.dailyHelpLimit - social.dailyHelpCount) : 0;
    const exchangeBadge = exchangeCenter.filter((item) => item.canRedeemRealFlower || item.canUpgradePurchase).length;
    const progressBadge = greenhouse.commissions.filter((item) => item.done && !item.claimed).length + (seasonBook ? seasonBook.readyCount : 0);
    return [
      { id: "field", name: "照料", badge: garden.matureCount ? String(garden.matureCount) : "" },
      { id: "daily", name: "今日", badge: dailyBadge ? String(dailyBadge) : "" },
      { id: "social", name: "好友", badge: socialBadge ? String(socialBadge) : "" },
      { id: "economy", name: "换真花", badge: exchangeBadge ? String(exchangeBadge) : "" },
      { id: "progress", name: "图鉴", badge: progressBadge ? String(progressBadge) : "" },
    ];
  },

  buildEconomyLoop(payload) {
    const { garden, greenhouse, market, seedCount, exchangeCenter } = payload;
    const sellableCount = market && market.inventory
      ? market.inventory.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0)
      : 0;
    const nextUnlock = greenhouse.nextPlotUnlock;
    const dailyGift = greenhouse.dailySeedGift || {};
    return [
      {
        id: "seed",
        title: "领种",
        value: dailyGift.canClaimToday ? "可领" : "已领",
        desc: `背包 ${seedCount} 颗，稀有看打卡概率`,
        target: "daily",
        tone: "seed",
      },
      {
        id: "plot",
        title: "种地",
        value: `${greenhouse.unlockedPlotCount}/${greenhouse.totalPlotCount}`,
        desc: nextUnlock ? `下一块：${nextUnlock.actionText}` : "地块已全开",
        target: "field",
        tone: "field",
      },
      {
        id: "sell",
        title: "卖花",
        value: sellableCount ? `${sellableCount}朵` : "待收",
        desc: "收获花卖成花晶币",
        target: "economy",
        tone: "coin",
      },
      {
        id: "tools",
        title: "买工具",
        value: String(greenhouse.flowerCoins),
        desc: "不充值，币买除虫和自动工具",
        target: "field",
        tone: "tool",
      },
      {
        id: "real",
        title: "换真花",
        value: exchangeCenter.length ? `${exchangeCenter.length}券` : "下单",
        desc: market && market.discountPreview ? market.discountPreview.summaryText : "真花订单承接奖励",
        target: "economy",
        tone: "real",
      },
    ].map((item, index) => ({
      ...item,
      stepText: `0${index + 1}`,
    }));
  },

  buildCareRound(payload) {
    const { selectedPlot, selectedSeed, greenhouse, market, seedCount } = payload;
    if (!selectedPlot) return null;
    const steps = [
      {
        name: "水",
        value: selectedPlot.seedId ? selectedPlot.waterLevel || 0 : 0,
        done: selectedPlot.seedId ? (selectedPlot.waterLevel || 0) >= 45 : false,
      },
      {
        name: "肥",
        value: selectedPlot.seedId ? selectedPlot.nutritionLevel || 0 : 0,
        done: selectedPlot.seedId ? (selectedPlot.nutritionLevel || 0) >= 35 : false,
      },
      {
        name: "虫",
        value: selectedPlot.seedId ? Math.max(0, 100 - (selectedPlot.pestLevel || 0)) : 0,
        done: selectedPlot.seedId ? (selectedPlot.pestLevel || 0) < 45 : false,
      },
      {
        name: "土",
        value: selectedPlot.seedId ? selectedPlot.soilQuality || 0 : 0,
        done: selectedPlot.seedId ? (selectedPlot.soilQuality || 0) >= 45 : false,
      },
    ];
    if (selectedPlot.locked) {
      return {
        tone: "locked",
        title: "先解锁这块地",
        desc: `${selectedPlot.unlockText}。花晶币只能靠卖花、串门、偷花、邀请和任务获得。`,
        rewardText: selectedPlot.canUnlock ? "现在可开垦" : selectedPlot.unlockBlockedText,
        steps,
      };
    }
    if (selectedPlot.status === "empty") {
      return {
        tone: "seed",
        title: "空地别闲着",
        desc: "每天领种子，但开局只有 2 块地，先种低等级花攒第一轮库存。",
        rewardText: `背包还有 ${seedCount || 0} 颗种子`,
        steps,
      };
    }
    if (selectedPlot.dead) {
      return {
        tone: "danger",
        title: "地块已经枯死",
        desc: "长期缺水或虫害太高会枯死，先清理再重新播种。",
        rewardText: "清理后马上补种",
        steps,
      };
    }
    if (selectedPlot.status === "mature") {
      return {
        tone: "real",
        title: "马上收花",
        desc: `${selectedPlot.displayName} 已成熟，可进展示库存、兑换券和虚拟花市。`,
        rewardText: selectedSeed ? `真花价值 ¥${selectedSeed.exchangeValue}` : "可兑换奖励",
        steps,
      };
    }
    const warnings = selectedPlot.warnings && selectedPlot.warnings.length ? selectedPlot.warnings.join("、") : "状态稳定";
    const nextCare = selectedPlot.hasPest
      ? "先手抓虫或用除虫剂"
      : selectedPlot.thirsty
        ? "先浇水"
        : selectedPlot.hungry
          ? "先施肥"
          : selectedPlot.soilWeak
            ? "先换土"
            : "继续保持照料节奏";
    return {
      tone: selectedPlot.warnings && selectedPlot.warnings.length ? "danger" : "field",
      title: `今日回合：${nextCare}`,
      desc: `${warnings}。不浇水会发蔫，虫害不处理会掉健康，缺肥会长得慢。`,
      rewardText: market && market.discountPreview ? `长成后可卖币，${market.discountPreview.summaryText}` : `活力 ${greenhouse.energy}/${greenhouse.maxEnergy}`,
      steps,
    };
  },

  switchSection(e) {
    this.setData({ activeSection: e.currentTarget.dataset.id });
  },

  jumpLoopStep(e) {
    const target = e.currentTarget.dataset.target;
    if (!target) return;
    this.setData({ activeSection: target });
  },

  runTodayAction(e) {
    const id = e.currentTarget.dataset.id;
    const action = this.data.todayActions.find((item) => item.id === id);
    if (!action) return;
    if (action.target) {
      this.setData({ activeSection: action.target });
    }
    if (action.plotId) {
      getApp().selectPlot(Number(action.plotId));
      this.refresh();
    }
    if (action.id === "visitor" && action.orderId) {
      this.fulfillVisitorOrder({ currentTarget: { dataset: { id: action.orderId } } });
      return;
    }
    if (action.id === "adventure" && action.nodeId) {
      this.exploreAdventure({ currentTarget: { dataset: { id: action.nodeId } } });
      return;
    }
    if (action.id === "rare") {
      this.drawRareFlower();
      return;
    }
    if (action.id === "daily-seed") {
      this.claimDailySeedGift();
      return;
    }
    if (action.id === "market") {
      this.goMarket();
    }
  },

  showRewardOverlay(payload) {
    if (this.rewardTimer) {
      clearTimeout(this.rewardTimer);
    }
    this.setData({
      rewardOverlayVisible: true,
      rewardOverlay: {
        tone: payload.tone || "reward",
        title: payload.title || "奖励入袋",
        desc: payload.desc || "",
        sprite: payload.sprite || "/images/pixel/reward-coupon.png",
        primary: payload.primary || "",
        secondary: payload.secondary || "继续养花",
        nextText: payload.nextText || "奖励可以继续推动花田、花园展示和真花兑换。",
        action: payload.action || "",
      },
    });
    this.rewardTimer = setTimeout(() => {
      this.setData({ rewardOverlayVisible: false });
    }, 2600);
  },

  closeRewardOverlay() {
    if (this.rewardTimer) {
      clearTimeout(this.rewardTimer);
    }
    this.setData({ rewardOverlayVisible: false });
  },

  handleRewardPrimary() {
    const overlay = this.data.rewardOverlay || {};
    this.closeRewardOverlay();
    if (overlay.action === "market") {
      this.goMarket();
    } else if (overlay.action === "cart") {
      this.goCart();
    } else if (overlay.action === "exchange") {
      this.setData({ activeSection: "economy" });
    } else if (overlay.action === "daily") {
      this.setData({ activeSection: "daily" });
    } else if (overlay.action === "field") {
      this.setData({ activeSection: "field" });
    } else if (overlay.action === "social") {
      this.setData({ activeSection: "social" });
    } else if (overlay.action === "progress") {
      this.setData({ activeSection: "progress" });
    } else if (overlay.action === "space") {
      this.goSpace();
    }
  },

  flashAction(text, tone = "seed") {
    if (this.flashTimer) {
      clearTimeout(this.flashTimer);
    }
    this.setData({
      actionFlashVisible: true,
      actionFlashText: text,
      actionFlashTone: tone,
    });
    this.flashTimer = setTimeout(() => {
      this.setData({ actionFlashVisible: false });
    }, 1100);
  },

  claimDailySeedGift() {
    const result = getApp().claimDailySeedGift();
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "领取失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    const gift = result.result || {};
    this.refresh();
    this.flashAction(gift.summaryText ? `种子袋：${gift.summaryText}` : "今日种子袋已领", gift.rareHit ? "rare" : "seed");
    this.showRewardOverlay({
      tone: gift.rareHit ? "rare" : "seed",
      title: result.already ? "今日种子已领" : "每日种子袋",
      desc: gift.message || "今天的种子已经放进背包。",
      sprite: gift.seeds && gift.seeds[0] ? gift.seeds[0].sprite : "/images/pixel/reward-coupon.png",
      primary: "去播种",
      action: "field",
      nextText: "地块有限，种子会越来越多，扩地要靠卖花和社交赚花晶币。",
    });
  },

  unlockPlot() {
    const plot = this.data.selectedPlot;
    if (!plot) return;
    const result = getApp().unlockPlot(plot.id);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "暂不能解锁";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`${result.unlock.unlockTitle} 已解锁`, "reward");
    this.showRewardOverlay({
      tone: "reward",
      title: "新地块开垦",
      desc: `${result.unlock.unlockTitle} 已解锁。继续卖花、串门、邀请好友攒币，才能买更多地。`,
      sprite: "/images/pixel/plot-wet.png",
      primary: "马上播种",
      action: "field",
    });
  },

  buyAutomationTool(e) {
    const toolId = e.currentTarget.dataset.id;
    const result = getApp().buyAutomationTool(toolId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "暂不能购买";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`${result.tool.name} 已安装`, "reward");
    this.showRewardOverlay({
      tone: "reward",
      title: "自动工具已安装",
      desc: `${result.tool.name} 明天首次开园会自动照料最危险的地块。`,
      sprite: "/images/pixel/reward-coupon.png",
      primary: "继续养花",
      action: "field",
    });
  },

  buyCareItem(e) {
    const type = e.currentTarget.dataset.type;
    const result = getApp().buyCareItem(type);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "暂不能购买";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`${result.item.name} 已入袋`, "coin");
    this.showRewardOverlay({
      tone: "coin",
      title: "道具入袋",
      desc: `${result.item.name} 已购买。花晶币只能靠卖花、串门、偷花和邀请获得。`,
      sprite: "/images/pixel/reward-coupon.png",
      primary: "继续照料",
      action: "field",
    });
  },

  selectPlot(e) {
    getApp().selectPlot(Number(e.currentTarget.dataset.id));
    this.refresh();
    this.flashAction("地块已选中", "seed");
  },

  plantSeed(e) {
    const seedId = Number(e.currentTarget.dataset.id);
    const seed = this.data.plotSeeds.find((item) => item.id === seedId);
    if (!this.data.selectedPlot || this.data.selectedPlot.status !== "empty") {
      wx.showToast({ title: "先选一块空地", icon: "none" });
      this.flashAction("需要空地", "blocked");
      return;
    }
    if (!seed || !seed.canPlant) {
      const message = seed ? seed.plantText : "种子不足";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    const result = getApp().plantSeed(this.data.selectedPlot.id, seedId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "播种失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`种下${result.seed.name}`, result.seed.rarity);
    this.showRewardOverlay({
      tone: result.seed.rarity,
      title: `种下${result.seed.name}`,
      desc: "保持浇水、施肥和捉虫，成熟后可收获花券和展示库存。",
      sprite: `/images/pixel/flower-${result.seed.icon}-1.png`,
      primary: "继续照料",
      action: "field",
    });
  },

  usePlotTool(e) {
    const type = e.currentTarget.dataset.type;
    const plot = this.data.selectedPlot;
    if (type === "sunshine") {
      this.useItem({ currentTarget: { dataset: { type } } });
      return;
    }
    if (!plot) {
      wx.showToast({ title: "先选地块", icon: "none" });
      this.flashAction("先选地块", "blocked");
      return;
    }
    if (plot.status !== "growing") {
      wx.showToast({ title: "这块地现在不能使用", icon: "none" });
      this.flashAction("地块状态不对", "blocked");
      return;
    }
    const result = type === "water"
      ? getApp().waterPlot(plot.id)
      : getApp().fertilizePlot(plot.id);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "道具不足或状态不对";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`${type === "water" ? "浇水" : "施肥"} +${result.gained}`, type);
    this.showRewardOverlay({
      tone: type,
      title: type === "water" ? "水分补满" : "营养补给",
      desc: `地块成长 +${result.gained}，今日照料进度继续推进。`,
      sprite: type === "water" ? "/images/pixel/tool-water.png" : "/images/pixel/tool-fertilizer.png",
      primary: "看今日任务",
      action: "daily",
    });
  },

  useCareAction(e) {
    const type = e.currentTarget.dataset.type;
    const plot = this.data.selectedPlot;
    if (!plot || !plot.seedId) {
      wx.showToast({ title: "先选有花的地块", icon: "none" });
      this.flashAction("先选有花的地块", "blocked");
      return;
    }
    let result = null;
    if (type === "handCatch") {
      result = getApp().handCatchPests(plot.id);
    } else if (type === "bugSpray") {
      result = getApp().catchPests(plot.id);
    } else if (type === "soil") {
      result = getApp().changeSoil(plot.id);
    } else if (type === "pot") {
      result = getApp().repotPlot(plot.id);
    }
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "照料失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(type === "handCatch" ? "手动抓虫完成" : type === "bugSpray" ? "虫害清掉了" : type === "soil" ? "土壤翻新" : "花盆升级", "reward");
    this.showRewardOverlay({
      tone: "care",
      title: type === "handCatch" ? "手动抓虫完成" : type === "bugSpray" ? "除虫完成" : type === "soil" ? "换土完成" : "换盆完成",
      desc: type === "handCatch" ? "不用花晶币也能补救，但每天回来手动照料才划算。" : "健康状态已刷新，花会长得更稳。",
      sprite: "/images/pixel/reward-coupon.png",
      primary: "继续照料",
    });
  },

  clearDeadPlot() {
    const plot = this.data.selectedPlot;
    if (!plot) return;
    const result = getApp().clearDeadPlot(plot.id);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "无法清理";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction("枯死地块已清空", "reward");
    this.showRewardOverlay({
      tone: "care",
      title: "地块已清理",
      desc: "空地已经腾出来，马上补一颗种子才不会断循环。",
      sprite: "/images/pixel/plot-empty.png",
      primary: "去播种",
    });
  },

  sellFlower(e) {
    const seedId = Number(e.currentTarget.dataset.id);
    const result = getApp().sellHarvestToMarket(seedId, 1);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "卖出失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`花晶币 +${result.coinGain}`, "reward");
    this.showRewardOverlay({
      tone: "coin",
      title: `${result.seed.name}卖出`,
      desc: `花晶币 +${result.coinGain}，可在真花订单里抵扣。`,
      sprite: `/images/pixel/flower-${result.seed.icon}-5.png`,
      primary: "去买真花",
      action: "market",
      nextText: "卖花得币，买真花再掉种子，循环就跑起来了。",
    });
  },

  exploreAdventure(e) {
    const nodeId = e.currentTarget.dataset.id;
    const result = getApp().exploreAdventureNode(nodeId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "探险失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`带回${result.reward.title}`, result.reward.tone || "reward");
    this.showRewardOverlay({
      tone: result.reward.tone || "adventure",
      title: "探险归来",
      desc: `带回 ${result.reward.title}，积分和花晶币也已入账。`,
      sprite: result.reward.sprite,
      primary: "继续探险",
      action: "daily",
      nextText: "每天行动力有限，探索完路线才有开箱感。",
    });
  },

  fulfillVisitorOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    const result = getApp().fulfillVisitorOrder(orderId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "交付失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`访客成交 · 花晶币 +${result.order.rewardCoins}`, "coin");
    this.showRewardOverlay({
      tone: "coin",
      title: "访客订单成交",
      desc: `花晶币 +${result.order.rewardCoins}，积分 +${result.order.rewardPoints}。`,
      sprite: "/images/pixel/reward-coupon.png",
      primary: "去真花市集",
      action: "market",
      nextText: "交单消耗库存，花晶币抵扣真花，购买后继续掉种子。",
    });
  },

  claimSeasonMilestone(e) {
    const milestoneId = e.currentTarget.dataset.id;
    const result = getApp().claimSeasonMilestone(milestoneId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "暂不能领取";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`${result.milestone.title} 奖励入袋`, "reward");
    this.showRewardOverlay({
      tone: "reward",
      title: result.milestone.title,
      desc: `赛季奖励已入袋：积分 +${result.milestone.rewardPoints}，花晶币 +${result.milestone.rewardCoins}。`,
      sprite: "/images/pixel/reward-coupon.png",
      primary: "继续收集",
      action: "progress",
    });
  },

  helpFriend(e) {
    const friendId = e.currentTarget.dataset.id;
    const action = e.currentTarget.dataset.action;
    const result = getApp().helpFriendGarden(friendId, action);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "互助失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(action === "water" ? "帮好友浇水成功" : "帮好友除虫成功", "social");
    this.showRewardOverlay({
      tone: "social",
      title: action === "water" ? "帮好友浇水" : "帮好友除虫",
      desc: "亲密度、社交分、积分和花晶币都已增加。",
      sprite: action === "water" ? "/images/pixel/tool-water.png" : "/images/pixel/reward-coupon.png",
      primary: "继续串门",
      action: "social",
    });
  },

  stealFriendFlower(e) {
    const friendId = e.currentTarget.dataset.id;
    const seedId = Number(e.currentTarget.dataset.seed || 0);
    const result = getApp().stealFriendFlower(friendId, seedId || undefined);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "偷花失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`偷到${result.seed.name} · 花晶币 +${result.coinGain}`, "steal");
    this.showRewardOverlay({
      tone: "steal",
      title: `偷到${result.seed.name}`,
      desc: `已放进我的花园库存，花晶币 +${result.coinGain}。`,
      sprite: `/images/pixel/flower-${result.seed.icon}-5.png`,
      primary: "去摆花",
      action: "space",
      nextText: "偷来的花也能摆图案、冲排行榜、再卖成花晶币。",
    });
  },

  activateGardenGuard() {
    const result = getApp().activateGardenGuard();
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "布防失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction("防偷网已布防", "social");
    this.showRewardOverlay({
      tone: "social",
      title: "防偷网已布防",
      desc: "今天好友来偷花时会先被拦截。",
      sprite: "/images/pixel/reward-coupon.png",
      primary: "看好友",
      action: "social",
    });
  },

  revengeFriendSteal(e) {
    const recordId = e.currentTarget.dataset.id;
    const result = getApp().revengeFriendSteal(recordId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "反击失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`抢回${result.seed.name} · 花晶币 +${result.coinGain}`, "steal");
    this.showRewardOverlay({
      tone: "steal",
      title: `反击抢回${result.seed.name}`,
      desc: `花材回到库存，花晶币 +${result.coinGain}。`,
      sprite: `/images/pixel/flower-${result.seed.icon}-5.png`,
      primary: "继续反击",
      action: "social",
    });
  },

  harvestPlot() {
    const plot = this.data.selectedPlot;
    if (!plot || plot.status !== "mature") {
      wx.showToast({ title: "还没成熟", icon: "none" });
      this.flashAction("还没成熟", "blocked");
      return;
    }
    const result = getApp().harvestPlot(plot.id);
    if (!result) {
      wx.showToast({ title: "收获失败", icon: "none" });
      this.flashAction("收获失败", "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`收获${result.coupon.name}`, "real");
    this.showRewardOverlay({
      tone: "real",
      title: "花开收获",
      desc: `获得 ${result.coupon.name}，已进入真花兑换中心。`,
      sprite: result.seed ? `/images/pixel/flower-${result.seed.icon}-5.png` : "/images/pixel/reward-coupon.png",
      primary: "去兑换",
      action: "exchange",
      nextText: "成熟花可以申请寄真花，也能转成真实花束加购。",
    });
  },

  claimCommission(e) {
    const commissionId = e.currentTarget.dataset.id;
    const result = getApp().claimGreenhouseCommission(commissionId);
    if (!result || result.blocked) {
      wx.showToast({ title: result && result.message ? result.message : "还没完成委托", icon: "none" });
      this.flashAction("委托未完成", "blocked");
      return;
    }
    this.refresh();
    this.flashAction("委托奖励入袋", "reward");
    this.showRewardOverlay({
      tone: "reward",
      title: "委托奖励已领取",
      desc: "积分、道具和温室经验已入账。",
      sprite: "/images/pixel/reward-coupon.png",
      primary: "看今日",
      action: "daily",
    });
  },

  checkin() {
    const result = getApp().checkinFlower();
    if (!result) {
      wx.showToast({ title: "今天已经打卡", icon: "none" });
      this.flashAction("今日已打卡", "blocked");
      return;
    }
    this.refresh();
    const seedGiftText = result.seedGift && result.seedGift.summaryText ? ` · ${result.seedGift.summaryText}` : "";
    this.flashAction(`主花 +${result.earned} · 活力 +3${seedGiftText}`, result.seedGift && result.seedGift.rareHit ? "rare" : "reward");
    this.showRewardOverlay({
      tone: result.seedGift && result.seedGift.rareHit ? "rare" : "reward",
      title: "今日回到花园",
      desc: `主花成长 +${result.earned}，温室活力 +3。${result.seedGift ? `今日种子袋：${result.seedGift.summaryText}` : "今日种子袋已领取。"}`,
      sprite: result.seedGift && result.seedGift.seeds && result.seedGift.seeds[0] ? result.seedGift.seeds[0].sprite : "/images/pixel/tool-sunshine.png",
      primary: "做今日目标",
      action: "daily",
      nextText: "连续回来会推进稀有花、赛季花历和真花兑换。",
    });
  },

  drawRareFlower() {
    const result = getApp().drawDailyRareFlower();
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "抽取失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      this.refresh();
      return;
    }
    this.refresh();
    this.flashAction(result.result.message, result.result.won ? "imported" : "reward");
    this.showRewardOverlay({
      tone: result.result.won ? "imported" : "reward",
      title: result.result.won ? "进口花材降临" : "今日未抽中",
      desc: result.result.message,
      sprite: result.result.seed ? `/images/pixel/flower-${result.result.seed.icon}-5.png` : "/images/pixel/reward-coupon.png",
      primary: result.result.won ? "去花园晒图" : "继续养花",
      action: result.result.won ? "space" : "daily",
      nextText: result.result.won ? "稀有花材已进库存，可摆进花园、晒图、冲榜。" : "未命中会累计保底，明天回来继续抽。",
    });
  },

  runTask(e) {
    const taskId = e.currentTarget.dataset.id;
    if (taskId === "visit-garden" || taskId === "arrange-flower") {
      wx.switchTab({ url: "/pages/space/index" });
      return;
    }
    if (taskId === "view-product") {
      wx.switchTab({ url: "/pages/market/index" });
      return;
    }
    if (taskId === "share-miniapp") {
      this.completeTask(taskId);
      wx.showShareMenu({ withShareTicket: true });
      this.showRewardOverlay({
        tone: "social",
        title: "分享任务完成",
        desc: "邀请好友回来浇水、偷花、投票，社交赛季会涨分。",
        sprite: "/images/pixel/reward-coupon.png",
        primary: "看好友",
        action: "social",
      });
    }
  },

  completeTask(taskId) {
    const result = getApp().completeFlowerTask(taskId);
    if (!result) {
      wx.showToast({ title: "任务已完成或达上限", icon: "none" });
      this.flashAction("任务暂不可领", "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`主花 +${result.earned}`, "reward");
    this.showRewardOverlay({
      tone: "reward",
      title: "任务完成",
      desc: `主花成长 +${result.earned}，离真花券更近了。`,
      sprite: "/images/pixel/tool-sunshine.png",
      primary: "继续任务",
      action: "progress",
    });
  },

  useItem(e) {
    const type = e.currentTarget.dataset.type;
    const result = getApp().useFlowerItem(type);
    if (!result) {
      wx.showToast({ title: "道具数量不足", icon: "none" });
      this.flashAction("道具不足", "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`主花成长 +${result.earned}`, "reward");
    this.showRewardOverlay({
      tone: "reward",
      title: "道具生效",
      desc: `主花成长 +${result.earned}。`,
      sprite: "/images/pixel/tool-sunshine.png",
      primary: "继续养花",
    });
  },

  harvest() {
    const result = getApp().harvestCurrentFlower();
    if (!result) {
      wx.showToast({ title: "花还没成熟", icon: "none" });
      this.flashAction("主花还没成熟", "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`主花开啦 · ${result.nextSeed.name}掉落`, "real");
    this.showRewardOverlay({
      tone: "real",
      title: "主花开啦",
      desc: `获得 ${result.coupon.name}，下一盆 ${result.nextSeed.name} 种子已入袋。`,
      sprite: `/images/pixel/flower-${result.nextSeed.icon}-5.png`,
      primary: "去兑换",
      action: "exchange",
      nextText: "花开不是结束，是下一轮种植和真花转化的开始。",
    });
  },

  redeemRealFlower(e) {
    const couponId = Number(e.currentTarget.dataset.id);
    const result = getApp().redeemRealFlower(couponId);
    if (!result) {
      wx.showToast({ title: "暂不能兑换", icon: "none" });
      this.flashAction("暂不能兑换", "blocked");
      return;
    }
    this.refresh();
    this.flashAction("真花待寄送", "real");
    this.showRewardOverlay({
      tone: "real",
      title: "真花兑换已提交",
      desc: "兑换券已转为待寄送，后续接企业微信客服确认地址和配送时间。",
      sprite: "/images/pixel/reward-coupon.png",
      primary: "去我的花园",
      action: "space",
      nextText: "用户玩到这里，就完成了从游戏奖励到真实履约的闭环。",
    });
  },

  upgradeCoupon(e) {
    const couponId = Number(e.currentTarget.dataset.id);
    const result = getApp().upgradeCouponToPurchase(couponId);
    if (!result || result.blocked) {
      const message = result && result.message ? result.message : "加购失败";
      wx.showToast({ title: message, icon: "none" });
      this.flashAction(message, "blocked");
      return;
    }
    this.refresh();
    this.flashAction(`${result.product.name} 已入购物车`, "coupon");
    this.showRewardOverlay({
      tone: "coupon",
      title: "已转入真实花束",
      desc: `${result.product.name} 已加入购物车。购买真花会恢复活力，并掉落更多花种。`,
      sprite: `/images/immersive/bouquet-${result.product.cover}.png`,
      primary: "去购物车",
      action: "cart",
      nextText: "这一步把虚拟花券接到了真实花束购买。",
    });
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

  toggleCoinDiscount() {
    getApp().toggleCoinDiscountUsage();
    this.refresh();
  },

  goSpace() {
    wx.switchTab({ url: "/pages/space/index" });
  },

  onShareAppMessage() {
    const result = getApp().claimInviteReward();
    if (result && result.success) {
      this.refresh();
      this.flashAction(`邀请奖励：${result.seed.name}`, "social");
    } else {
      this.completeTask("share-miniapp");
    }
    return {
      title: "来我的秘密花园，一起云养花换真花",
      path: "/pages/index/index",
    };
  },
});
