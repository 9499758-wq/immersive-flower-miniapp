const { createInitialState } = require("./data/mock");

const storageKey = "immersive_flower_state_v1";

App({
  onLaunch: function () {
    const storedState = wx.getStorageSync(storageKey);
    this.globalData = {
      state: this.normalizeState(storedState || createInitialState()),
    };
  },

  normalizeState(state) {
    state = state || {};
    const freshState = createInitialState();
    const storedFlower = (state.flowerbed && state.flowerbed.currentFlower) || {};
    const defaultFlower = freshState.flowerbed.currentFlower;
    const storedPlots = Array.isArray(state.flowerbed && state.flowerbed.plots)
      ? state.flowerbed.plots
      : [];
    const storedTasks = Array.isArray(storedFlower.tasks) ? storedFlower.tasks : [];
    const mergedTasks = defaultFlower.tasks.map((task) => {
      const storedTask = storedTasks.find((item) => item.id === task.id) || {};
      return {
        ...task,
        completed: Boolean(storedTask.completed),
      };
    });
    const mergedPlots = freshState.flowerbed.plots.map((plot) => {
      const storedPlot = storedPlots.find((item) => item.id === plot.id);
      if (storedPlot) {
        return { ...plot, ...storedPlot };
      }
      if (!storedPlots.length && plot.id === 1) {
        return {
          ...plot,
          seedId: storedFlower.seedId || defaultFlower.seedId,
          growthValue: typeof storedFlower.growthValue === "number" ? storedFlower.growthValue : defaultFlower.growthValue,
          status: "growing",
          lastAction: "旧花田已迁移",
        };
      }
      return plot;
    });
    const merged = {
      ...freshState,
      ...state,
      guide: {
        ...freshState.guide,
        ...(state.guide || {}),
      },
      user: {
        ...freshState.user,
        ...(state.user || {}),
        items: {
          ...freshState.user.items,
          ...((state.user && state.user.items) || {}),
        },
      },
      memberOps: {
        ...freshState.memberOps,
        ...(state.memberOps || {}),
        careHistory: Array.isArray(state.memberOps && state.memberOps.careHistory)
          ? state.memberOps.careHistory
          : freshState.memberOps.careHistory,
        upgradeMoments: Array.isArray(state.memberOps && state.memberOps.upgradeMoments)
          ? state.memberOps.upgradeMoments
          : freshState.memberOps.upgradeMoments,
      },
      economy: {
        ...freshState.economy,
        ...(state.economy || {}),
        tradeLogs: Array.isArray(state.economy && state.economy.tradeLogs)
          ? state.economy.tradeLogs
          : freshState.economy.tradeLogs,
      },
      social: {
        ...freshState.social,
        ...(state.social || {}),
        friends: freshState.social.friends.map((friend) => ({
          ...friend,
          ...(((state.social && state.social.friends) || []).find((item) => item.id === friend.id) || {}),
          availableFlowers: friend.availableFlowers.map((flower) => ({
            ...flower,
            ...(((((state.social && state.social.friends) || []).find((item) => item.id === friend.id) || {}).availableFlowers || []).find((item) => item.seedId === flower.seedId) || {}),
          })),
        })),
        logs: Array.isArray(state.social && state.social.logs)
          ? state.social.logs
          : freshState.social.logs,
        stealRecords: Array.isArray(state.social && state.social.stealRecords)
          ? state.social.stealRecords
          : freshState.social.stealRecords,
        leaderboard: Array.isArray(state.social && state.social.leaderboard)
          ? state.social.leaderboard
          : freshState.social.leaderboard,
      },
      admin: {
        ...freshState.admin,
        ...(state.admin || {}),
        rareLottery: {
          ...freshState.admin.rareLottery,
          ...((state.admin && state.admin.rareLottery) || {}),
          featuredSeedIds: Array.from(new Set([
            ...(freshState.admin.rareLottery.featuredSeedIds || []),
            ...(((state.admin && state.admin.rareLottery && state.admin.rareLottery.featuredSeedIds) || [])),
          ])),
          seedToggles: {
            ...freshState.admin.rareLottery.seedToggles,
            ...((state.admin && state.admin.rareLottery && state.admin.rareLottery.seedToggles) || {}),
          },
        },
        productOverrides: {
          ...freshState.admin.productOverrides,
          ...((state.admin && state.admin.productOverrides) || {}),
        },
        operationLogs: Array.isArray(state.admin && state.admin.operationLogs)
          ? state.admin.operationLogs
          : freshState.admin.operationLogs,
      },
      greenhouse: {
        ...freshState.greenhouse,
        ...(state.greenhouse || {}),
        levels: freshState.greenhouse.levels,
        achievements: freshState.greenhouse.achievements.map((achievement) => ({
          ...achievement,
          ...(() => {
            const stored = ((state.greenhouse && state.greenhouse.achievements) || []).find((item) => item.id === achievement.id) || {};
            return {
              unlocked: Boolean(stored.unlocked),
              unlockedAt: stored.unlockedAt || "",
            };
          })(),
        })),
        commissions: freshState.greenhouse.commissions.map((commission) => ({
          ...commission,
          ...(() => {
            const stored = ((state.greenhouse && state.greenhouse.commissions) || []).find((item) => item.id === commission.id) || {};
            return {
              claimed: Boolean(stored.claimed),
              claimedAt: stored.claimedAt || "",
            };
          })(),
        })),
        seedBag: freshState.flowerSeeds.map((seed) => ({
          seedId: seed.id,
          quantity: 0,
          ...(freshState.greenhouse.seedBag.find((item) => item.seedId === seed.id) || {}),
          ...(((state.greenhouse && state.greenhouse.seedBag) || []).find((item) => item.seedId === seed.id) || {}),
        })),
        rewardDrops: Array.isArray(state.greenhouse && state.greenhouse.rewardDrops)
          ? state.greenhouse.rewardDrops
          : freshState.greenhouse.rewardDrops,
        rareLottery: {
          ...freshState.greenhouse.rareLottery,
          ...((state.greenhouse && state.greenhouse.rareLottery) || {}),
        },
        adventure: {
          ...freshState.greenhouse.adventure,
          ...((state.greenhouse && state.greenhouse.adventure) || {}),
          routes: freshState.greenhouse.adventure.routes,
          nodes: Array.isArray(state.greenhouse && state.greenhouse.adventure && state.greenhouse.adventure.nodes)
            ? state.greenhouse.adventure.nodes
            : freshState.greenhouse.adventure.nodes,
          logs: Array.isArray(state.greenhouse && state.greenhouse.adventure && state.greenhouse.adventure.logs)
            ? state.greenhouse.adventure.logs
            : freshState.greenhouse.adventure.logs,
        },
        visitors: {
          ...freshState.greenhouse.visitors,
          ...((state.greenhouse && state.greenhouse.visitors) || {}),
          profiles: freshState.greenhouse.visitors.profiles,
          orders: Array.isArray(state.greenhouse && state.greenhouse.visitors && state.greenhouse.visitors.orders)
            ? state.greenhouse.visitors.orders
            : freshState.greenhouse.visitors.orders,
          logs: Array.isArray(state.greenhouse && state.greenhouse.visitors && state.greenhouse.visitors.logs)
            ? state.greenhouse.visitors.logs
            : freshState.greenhouse.visitors.logs,
        },
        seasonBook: {
          ...freshState.greenhouse.seasonBook,
          ...((state.greenhouse && state.greenhouse.seasonBook) || {}),
          milestones: freshState.greenhouse.seasonBook.milestones,
          claimedMilestoneIds: Array.isArray(state.greenhouse && state.greenhouse.seasonBook && state.greenhouse.seasonBook.claimedMilestoneIds)
            ? state.greenhouse.seasonBook.claimedMilestoneIds
            : freshState.greenhouse.seasonBook.claimedMilestoneIds,
        },
        plotUnlockRules: freshState.greenhouse.plotUnlockRules,
        unlockedPlotIds: Array.isArray(state.greenhouse && state.greenhouse.unlockedPlotIds)
          ? state.greenhouse.unlockedPlotIds
          : freshState.greenhouse.unlockedPlotIds,
        purchasedPlotIds: Array.isArray(state.greenhouse && state.greenhouse.purchasedPlotIds)
          ? state.greenhouse.purchasedPlotIds
          : freshState.greenhouse.purchasedPlotIds,
        automationTools: freshState.greenhouse.automationTools.map((tool) => ({
          ...tool,
          ...(((state.greenhouse && state.greenhouse.automationTools) || []).find((item) => item.id === tool.id) || {}),
        })),
        dailySeedGift: {
          ...freshState.greenhouse.dailySeedGift,
          ...((state.greenhouse && state.greenhouse.dailySeedGift) || {}),
        },
      },
      displayGarden: {
        ...freshState.displayGarden,
        ...(state.displayGarden || {}),
        cells: freshState.displayGarden.cells,
        patterns: freshState.displayGarden.patterns,
        inventory: freshState.flowerSeeds.map((seed) => ({
          seedId: seed.id,
          quantity: 0,
          ...(freshState.displayGarden.inventory.find((item) => item.seedId === seed.id) || {}),
          ...(((state.displayGarden && state.displayGarden.inventory) || []).find((item) => item.seedId === seed.id) || {}),
        })),
        placements: Array.isArray(state.displayGarden && state.displayGarden.placements)
          ? state.displayGarden.placements
          : freshState.displayGarden.placements,
        savedWorks: Array.isArray(state.displayGarden && state.displayGarden.savedWorks)
          ? state.displayGarden.savedWorks
          : freshState.displayGarden.savedWorks,
        leaderboard: Array.isArray(state.displayGarden && state.displayGarden.leaderboard)
          ? state.displayGarden.leaderboard.map((entry) => ({
            ...entry,
            nickname: entry.nickname === "\u9633\u53f0\u56ed\u4e01" ? "向日葵园丁" : entry.nickname,
          }))
          : freshState.displayGarden.leaderboard,
      },
      exhibition: {
        ...freshState.exhibition,
        ...(state.exhibition || {}),
        halls: freshState.exhibition.halls,
        pedestals: freshState.exhibition.pedestals,
        collectionSets: freshState.exhibition.collectionSets,
        claimedSetRewardIds: Array.isArray(state.exhibition && state.exhibition.claimedSetRewardIds)
          ? state.exhibition.claimedSetRewardIds
          : freshState.exhibition.claimedSetRewardIds,
        showcaseSeedIds: Array.isArray(state.exhibition && state.exhibition.showcaseSeedIds)
          ? state.exhibition.showcaseSeedIds
          : freshState.exhibition.showcaseSeedIds,
        visitorLogs: Array.isArray(state.exhibition && state.exhibition.visitorLogs)
          ? state.exhibition.visitorLogs
          : freshState.exhibition.visitorLogs,
      },
      flowerbed: {
        ...freshState.flowerbed,
        ...(state.flowerbed || {}),
        selectedPlotId: (state.flowerbed && state.flowerbed.selectedPlotId) || freshState.flowerbed.selectedPlotId,
        plots: mergedPlots,
        currentFlower: {
          ...defaultFlower,
          ...storedFlower,
          tasks: mergedTasks,
        },
      },
    };
    merged.products = freshState.products.map((product) => {
      const override = (merged.admin.productOverrides && merged.admin.productOverrides[product.id]) || {};
      return {
        ...product,
        ...override,
        active: override.active !== false,
      };
    });
    merged.flowerSeeds = freshState.flowerSeeds;
    merged.redemptionRewards = freshState.redemptionRewards;
    merged.tasks = freshState.tasks;
    merged.memberLevels = freshState.memberLevels;
    merged.memberCareTemplates = freshState.memberCareTemplates;
    merged.plotUnlockRules = freshState.plotUnlockRules;
    merged.automationTools = freshState.automationTools;
    const existingSeedIds = merged.greenhouse.seedBag.map((item) => item.seedId);
    merged.flowerSeeds.forEach((seed) => {
      if (!existingSeedIds.includes(seed.id)) {
        merged.greenhouse.seedBag.push({ seedId: seed.id, quantity: 0 });
      }
    });
    if (!this.hasSeed(merged, merged.flowerbed.currentFlower.seedId)) {
      merged.flowerbed.currentFlower.seedId = defaultFlower.seedId;
    }
    this.normalizePlotUnlocks(merged);
    merged.flowerbed.plots = merged.flowerbed.plots.map((plot) => {
      const unlocked = this.isPlotUnlockedInState(merged, plot.id);
      if (!unlocked && (!plot.seedId || !this.hasSeed(merged, plot.seedId) || plot.status === "empty" || plot.status === "locked")) {
        return this.createLockedPlot(merged, plot.id, plot);
      }
      if (plot.status === "locked" && unlocked) {
        plot = {
          ...plot,
          status: "empty",
          lastAction: "地块已解锁，可播种",
        };
      }
      if (!plot.seedId || !this.hasSeed(merged, plot.seedId)) {
        return {
          ...plot,
          status: "empty",
          seedId: null,
          growthValue: 0,
          wet: false,
          waterLevel: 0,
          nutritionLevel: 0,
          pestLevel: 0,
          soilQuality: 0,
          potLevel: 1,
          health: 0,
          careStreak: 0,
          neglectedDays: 0,
          withered: false,
          dead: false,
          lastAction: "空地",
        };
      }
      const seed = merged.flowerSeeds.find((item) => item.id === plot.seedId);
      const growthValue = Math.min(seed.totalGrowth, Math.max(0, Number(plot.growthValue) || 0));
      const waterLevel = Math.max(0, Math.min(100, Number(plot.waterLevel !== undefined ? plot.waterLevel : (plot.wet ? 48 : 28)) || 0));
      const nutritionLevel = Math.max(0, Math.min(100, Number(plot.nutritionLevel !== undefined ? plot.nutritionLevel : 42) || 0));
      const pestLevel = Math.max(0, Math.min(100, Number(plot.pestLevel !== undefined ? plot.pestLevel : 12) || 0));
      const soilQuality = Math.max(0, Math.min(100, Number(plot.soilQuality !== undefined ? plot.soilQuality : 66) || 0));
      const potLevel = Math.max(1, Math.min(3, Number(plot.potLevel) || 1));
      const health = Math.max(0, Math.min(100, Number(plot.health !== undefined ? plot.health : 82) || 0));
      const dead = Boolean(plot.dead);
      const withered = !dead && Boolean(plot.withered || health <= 30);
      return {
        ...plot,
        growthValue,
        waterLevel,
        nutritionLevel,
        pestLevel,
        soilQuality,
        potLevel,
        health,
        careStreak: Math.max(0, Number(plot.careStreak) || 0),
        neglectedDays: Math.max(0, Number(plot.neglectedDays) || 0),
        wet: waterLevel >= 45,
        withered,
        dead,
        status: dead ? "dead" : withered ? "withered" : growthValue >= seed.totalGrowth ? "mature" : "growing",
      };
    });
    if (!merged.flowerbed.plots.some((plot) => plot.id === merged.flowerbed.selectedPlotId)) {
      merged.flowerbed.selectedPlotId = merged.flowerbed.plots[0].id;
    }
    const selectedAfterNormalize = this.getPlotByIdFromState(merged, merged.flowerbed.selectedPlotId);
    if (selectedAfterNormalize && selectedAfterNormalize.status === "locked") {
      const firstUnlocked = merged.flowerbed.plots.find((plot) => plot.status !== "locked") || merged.flowerbed.plots[0];
      merged.flowerbed.selectedPlotId = firstUnlocked.id;
    }
    merged.cart = Array.isArray(merged.cart)
      ? merged.cart.map((item) => {
        const product = freshState.products.find((freshProduct) => freshProduct.id === item.id) || {};
        return {
          id: item.id,
          name: item.name || product.name,
          cover: item.cover || product.cover,
          category: product.category || item.category || "热卖真花",
          marketTag: product.marketTag || item.marketTag || "真花补给",
          price: item.price || product.price,
          quantity: Math.max(1, Number(item.quantity) || 1),
        };
      })
      : [];
    merged.orders = Array.isArray(merged.orders) ? merged.orders : [];
    merged.collocations = Array.isArray(merged.collocations) ? merged.collocations : [];
    merged.exchangeCoupons = Array.isArray(merged.exchangeCoupons) ? merged.exchangeCoupons : [];
    merged.coupons = Array.isArray(merged.coupons) ? merged.coupons : [];
    merged.displayGarden.placements = merged.displayGarden.placements
      .filter((item) => this.hasSeed(merged, item.seedId))
      .map((item, index) => {
        const point = this.snapDisplayGardenPoint(merged, item.x, item.y);
        return {
          uid: item.uid || Date.now() + index,
          seedId: item.seedId,
          x: point.x,
          y: point.y,
          scale: Number(item.scale) || 1,
          z: Number(item.z) || 20 + index,
        };
      });
    merged.exhibition.showcaseSeedIds = merged.exhibition.showcaseSeedIds
      .filter((seedId, index, list) => this.hasSeed(merged, seedId) && list.indexOf(seedId) === index)
      .slice(0, merged.exhibition.pedestals.length);
    return merged;
  },

  hasSeed(state, seedId) {
    return state.flowerSeeds.some((seed) => seed.id === seedId);
  },

  getPlotByIdFromState(state, plotId) {
    return ((state.flowerbed && state.flowerbed.plots) || []).find((plot) => plot.id === plotId) || null;
  },

  getGreenhouseLevelByXpFromState(state, xp) {
    const levels = (state.greenhouse && state.greenhouse.levels) || [];
    return [...levels].reverse().find((level) => xp >= level.xp) || levels[0] || { level: 1, plotLimit: 2 };
  },

  getPlotUnlockRuleFromState(state, plotId) {
    const rules = state.plotUnlockRules || (state.greenhouse && state.greenhouse.plotUnlockRules) || [];
    return rules.find((rule) => rule.plotId === plotId) || {
      plotId,
      level: 1,
      coinCost: 0,
      title: `地块 ${plotId}`,
      desc: "完成升级后可解锁。",
    };
  },

  normalizePlotUnlocks(state) {
    const greenhouse = state.greenhouse || {};
    const purchased = Array.isArray(greenhouse.purchasedPlotIds) ? greenhouse.purchasedPlotIds : [];
    const unlocked = new Set([1, 2]);
    purchased.forEach((plotId) => unlocked.add(Number(plotId)));
    ((state.flowerbed && state.flowerbed.plots) || []).forEach((plot) => {
      const hasLivingPlant = plot.seedId && this.hasSeed(state, plot.seedId) && plot.status !== "empty" && plot.status !== "locked";
      if (hasLivingPlant) {
        unlocked.add(plot.id);
      }
    });
    greenhouse.unlockedPlotIds = Array.from(unlocked)
      .filter((plotId) => state.flowerbed.plots.some((plot) => plot.id === plotId))
      .sort((a, b) => a - b);
    greenhouse.purchasedPlotIds = purchased
      .map((plotId) => Number(plotId))
      .filter((plotId, index, list) => plotId > 2 && list.indexOf(plotId) === index)
      .sort((a, b) => a - b);
  },

  isPlotUnlockedInState(state, plotId) {
    const unlockedIds = (state.greenhouse && state.greenhouse.unlockedPlotIds) || [1, 2];
    return unlockedIds.includes(plotId);
  },

  getPlotUnlockStatus(state, plotId) {
    const rule = this.getPlotUnlockRuleFromState(state, plotId);
    const currentLevel = this.getGreenhouseLevelByXpFromState(state, state.greenhouse.xp);
    const coinCost = Number(rule.coinCost) || 0;
    const levelReady = currentLevel.level >= rule.level;
    const coinReady = (Number(state.user.flowerCoins) || 0) >= coinCost;
    const unlocked = this.isPlotUnlockedInState(state, plotId);
    return {
      rule,
      currentLevel,
      unlocked,
      levelReady,
      coinReady,
      canUnlock: !unlocked && levelReady && coinReady,
      unlockTitle: rule.title || `地块 ${plotId}`,
      unlockCostText: coinCost ? `${coinCost}${state.economy.coinName}` : "免费",
      unlockText: unlocked
        ? "已解锁"
        : `${rule.level ? `Lv.${rule.level}` : "Lv.1"} · ${coinCost ? `${coinCost}${state.economy.coinName}` : "免费"} 解锁`,
      blockedText: !levelReady
        ? `温室达到 Lv.${rule.level} 后可扩地`
        : !coinReady
          ? `还差 ${Math.max(0, coinCost - (Number(state.user.flowerCoins) || 0))}${state.economy.coinName}`
          : "可解锁",
    };
  },

  createLockedPlot(state, plotId, plot = {}) {
    const unlock = this.getPlotUnlockStatus(state, plotId);
    return {
      ...plot,
      id: plotId,
      status: "locked",
      seedId: null,
      growthValue: 0,
      wet: false,
      waterLevel: 0,
      nutritionLevel: 0,
      pestLevel: 0,
      soilQuality: 0,
      potLevel: 1,
      health: 0,
      careStreak: 0,
      neglectedDays: 0,
      withered: false,
      dead: false,
      lastAction: unlock.unlockText,
    };
  },

  unlockPlot(plotId) {
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot) return { blocked: true, message: "地块不存在" };
    const unlock = this.getPlotUnlockStatus(state, plotId);
    if (unlock.unlocked) return { done: true, message: "这块地已经解锁", snapshot: this.getGardenSnapshot() };
    if (!unlock.levelReady) return { blocked: true, message: `温室达到 Lv.${unlock.rule.level} 后才能扩地` };
    if (!unlock.coinReady) return { blocked: true, message: `${state.economy.coinName}不足，先卖花、串门或邀请好友` };
    const coinCost = Number(unlock.rule.coinCost) || 0;
    state.user.flowerCoins = Math.max(0, state.user.flowerCoins - coinCost);
    state.greenhouse.unlockedPlotIds = Array.from(new Set([...(state.greenhouse.unlockedPlotIds || [1, 2]), plotId])).sort((a, b) => a - b);
    if (coinCost > 0) {
      state.greenhouse.purchasedPlotIds = Array.from(new Set([...(state.greenhouse.purchasedPlotIds || []), plotId])).sort((a, b) => a - b);
    }
    Object.assign(plot, {
      status: "empty",
      seedId: null,
      growthValue: 0,
      wet: false,
      waterLevel: 0,
      nutritionLevel: 0,
      pestLevel: 0,
      soilQuality: 0,
      potLevel: 1,
      health: 0,
      careStreak: 0,
      neglectedDays: 0,
      withered: false,
      dead: false,
      lastAction: "新地块已开垦，可播种",
    });
    state.flowerbed.selectedPlotId = plotId;
    this.addGreenhouseXp(12, `解锁${unlock.unlockTitle}`);
    this.addTradeLog("扩建花田", `${unlock.unlockTitle} 已解锁，消耗 ${coinCost}${state.economy.coinName}`, "coin");
    this.addRewardDrop("地块解锁", `${unlock.unlockTitle} 已开垦，继续种花赚币解锁更多地`, "garden");
    this.addOperationLog("花田扩建", `${unlock.unlockTitle} 已解锁，花晶币 -${coinCost}`, "garden");
    this.saveState();
    return { success: true, plot, unlock, snapshot: this.getGardenSnapshot() };
  },

  getNextPlotUnlockSnapshot(state = this.getState()) {
    const nextRule = (state.plotUnlockRules || [])
      .filter((rule) => !this.isPlotUnlockedInState(state, rule.plotId))
      .sort((a, b) => a.plotId - b.plotId)[0] || null;
    if (!nextRule) return null;
    const unlock = this.getPlotUnlockStatus(state, nextRule.plotId);
    return {
      ...unlock,
      plotId: nextRule.plotId,
      actionText: unlock.canUnlock ? "解锁新地" : unlock.blockedText,
    };
  },

  getDailySeedGiftSnapshot() {
    const state = this.getState();
    const gift = state.greenhouse.dailySeedGift || {};
    return {
      ...gift,
      today: this.getTodayKey(),
      canClaimToday: gift.lastClaimDate !== this.getTodayKey(),
      actionText: gift.lastClaimDate === this.getTodayKey() ? "今日已领" : "领取种子袋",
      hintText: "每天开园必得种子，稀有种子看概率，进口花材去稀有池抽。",
    };
  },

  claimDailySeedGift(force = false) {
    const state = this.getState();
    const gift = state.greenhouse.dailySeedGift;
    const today = this.getTodayKey();
    if (!force && gift.lastClaimDate === today) {
      return { already: true, result: gift.lastResult, snapshot: this.getDailySeedGiftSnapshot() };
    }
    const nextStreak = force ? (gift.streakDays || 0) : (Number(gift.streakDays) || 0) + 1;
    const currentLevel = this.getGreenhouseLevelByXp(state.greenhouse.xp);
    const hash = this.getDailyHash("daily-seed-gift", nextStreak, state.user.nickname || "user");
    const seedPicks = [];
    const addPick = (seed, quantity) => {
      if (!seed) return;
      const existing = seedPicks.find((item) => item.seedId === seed.id);
      if (existing) existing.quantity += quantity;
      else {
        seedPicks.push({
          seedId: seed.id,
          seedName: seed.name,
          rarity: seed.rarity,
          rarityName: seed.rarityName,
          quantity,
          sprite: `/images/pixel/flower-${seed.icon}-5.png`,
          animationClass: this.getSeedAnimationClass(seed),
        });
      }
    };
    const commonPool = state.flowerSeeds.filter((seed) => seed.rarity === "common");
    const finePool = state.flowerSeeds.filter((seed) => seed.rarity === "fine" && seed.unlockLevel <= currentLevel.level + 1);
    const rarePool = state.flowerSeeds.filter((seed) => (seed.rarity === "rare" || seed.rarity === "epic") && seed.unlockLevel <= currentLevel.level + 2);
    addPick(commonPool[hash % commonPool.length] || state.flowerSeeds[0], 1);
    if (nextStreak % 3 === 0 || hash % 100 < 42) {
      const pool = finePool.length ? finePool : commonPool;
      addPick(pool[Math.floor(hash / 7) % pool.length], 1);
    }
    const rareChance = Math.min(24, 6 + Math.floor(nextStreak / 2) + Math.max(0, currentLevel.level - 1) * 4);
    if (rarePool.length && Math.floor(hash / 13) % 100 < rareChance) {
      addPick(rarePool[Math.floor(hash / 17) % rarePool.length], 1);
    }
    seedPicks.forEach((item) => this.addSeedToBag(item.seedId, item.quantity, "每日开园种子袋"));
    const result = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      date: today,
      streakDays: nextStreak,
      seeds: seedPicks,
      summaryText: seedPicks.map((item) => `${item.seedName} x${item.quantity}`).join(" · "),
      rareHit: seedPicks.some((item) => item.rarity === "rare" || item.rarity === "epic"),
      message: `今日种子袋：${seedPicks.map((item) => `${item.seedName} x${item.quantity}`).join("、")}`,
    };
    gift.lastClaimDate = today;
    gift.streakDays = nextStreak;
    gift.lastResult = result;
    state.user.points += 6;
    state.greenhouse.lastActionText = `${result.message}，连续开园 ${nextStreak} 天`;
    this.addRewardDrop("每日种子袋", `${result.message}，积分 +6`, result.rareHit ? "rare" : "seed");
    this.addOperationLog("每日种子袋", result.message, "garden");
    this.saveState();
    return { success: true, result, snapshot: this.getDailySeedGiftSnapshot() };
  },

  getCareShopSnapshot() {
    const state = this.getState();
    const coinName = state.economy.coinName;
    const items = [
      { type: "water", name: "浇水壶", desc: "手动补水，便宜但要每天回来点。", coinCost: 88, unlockLevel: 1 },
      { type: "fertilizer", name: "肥料", desc: "加快普通和精致花材成长。", coinCost: 128, unlockLevel: 1 },
      { type: "bugSpray", name: "除虫剂", desc: "手抓免费但慢，除虫剂更贵但救急更快。", coinCost: 188, unlockLevel: 1 },
      { type: "soil", name: "营养土", desc: "恢复土壤和营养，适合稀有花材。", coinCost: 260, unlockLevel: 2 },
      { type: "pot", name: "新花盆", desc: "长期花材后期更稳。", coinCost: 360, unlockLevel: 3 },
      { type: "guardNet", name: "防偷网", desc: "防好友偷花，适合冲榜前使用。", coinCost: 320, unlockLevel: 2 },
    ];
    const level = this.getGreenhouseLevelByXp(state.greenhouse.xp).level;
    return items.map((item) => ({
      ...item,
      quantity: Number(state.user.items[item.type]) || 0,
      coinText: `${item.coinCost}${coinName}`,
      canBuy: level >= item.unlockLevel && state.user.flowerCoins >= item.coinCost,
      actionText: level < item.unlockLevel ? `Lv.${item.unlockLevel}` : state.user.flowerCoins >= item.coinCost ? "购买" : "攒币",
    }));
  },

  buyCareItem(itemType) {
    const state = this.getState();
    const item = this.getCareShopSnapshot().find((shopItem) => shopItem.type === itemType);
    if (!item || state.user.items[itemType] === undefined) return { blocked: true, message: "道具不存在" };
    if (!item.canBuy) {
      return { blocked: true, message: item.actionText === "攒币" ? `${state.economy.coinName}不足，先卖花或串门` : `需要温室 Lv.${item.unlockLevel}` };
    }
    state.user.flowerCoins -= item.coinCost;
    state.user.items[itemType] += 1;
    this.addTradeLog("花晶币购买道具", `${item.name} x1，消耗 ${item.coinCost}${state.economy.coinName}`, "coin");
    this.addRewardDrop("道具入袋", `${item.name} x1 已放入背包`, "reward");
    this.addOperationLog("道具购买", `${item.name} 已购买，花晶币 -${item.coinCost}`, "market");
    this.saveState();
    return { success: true, item, snapshot: this.getGreenhouseSnapshot() };
  },

  getAutomationToolSnapshot() {
    const state = this.getState();
    const definitions = state.automationTools || [];
    const ownedRecords = state.greenhouse.automationTools || [];
    const level = this.getGreenhouseLevelByXp(state.greenhouse.xp).level;
    return definitions.map((tool) => {
      const record = ownedRecords.find((item) => item.id === tool.id) || {};
      const owned = Boolean(record.owned);
      const levelReady = level >= tool.unlockLevel;
      const coinReady = state.user.flowerCoins >= tool.coinCost;
      return {
        ...tool,
        ...record,
        owned,
        active: owned && record.active !== false,
        coinText: `${tool.coinCost}${state.economy.coinName}`,
        canBuy: !owned && levelReady && coinReady,
        actionText: owned ? "已安装" : !levelReady ? `Lv.${tool.unlockLevel}` : coinReady ? "购买安装" : "攒币",
      };
    });
  },

  buyAutomationTool(toolId) {
    const state = this.getState();
    const tool = this.getAutomationToolSnapshot().find((item) => item.id === toolId);
    if (!tool) return { blocked: true, message: "自动工具不存在" };
    if (tool.owned) return { done: true, message: "已经安装过了" };
    if (!tool.canBuy) {
      return { blocked: true, message: tool.actionText === "攒币" ? `${state.economy.coinName}不足，先卖花、串门或邀请好友` : `温室达到 Lv.${tool.unlockLevel} 后可安装` };
    }
    state.user.flowerCoins -= tool.coinCost;
    const record = state.greenhouse.automationTools.find((item) => item.id === toolId);
    record.owned = true;
    record.active = true;
    record.lastRunDate = "";
    this.addTradeLog("自动工具安装", `${tool.name} 已安装，消耗 ${tool.coinCost}${state.economy.coinName}`, "coin");
    this.addRewardDrop("自动工具安装", `${tool.name} 明天首次开园会自动生效`, "reward");
    this.addOperationLog("自动工具安装", `${tool.name} 已安装，花晶币 -${tool.coinCost}`, "garden");
    this.saveState();
    return { success: true, tool, snapshot: this.getGreenhouseSnapshot() };
  },

  runAutomationToolsIfNeeded() {
    const state = this.getState();
    const today = this.getTodayKey();
    let changed = false;
    (state.greenhouse.automationTools || []).forEach((record) => {
      if (!record.owned || record.active === false || record.lastRunDate === today) return;
      if (record.id === "autoWater") {
        const plot = state.flowerbed.plots
          .filter((item) => item.seedId && (item.status === "growing" || item.status === "withered"))
          .sort((a, b) => (a.waterLevel || 0) - (b.waterLevel || 0))[0];
        if (plot) {
          plot.waterLevel = this.clampStat((plot.waterLevel || 0) + 32);
          plot.wet = plot.waterLevel >= 45;
          plot.health = this.clampStat((plot.health || 0) + 5);
          plot.withered = false;
          plot.lastAction = "自动浇水器已补水";
          changed = true;
        }
      }
      if (record.id === "autoBug") {
        const plot = state.flowerbed.plots
          .filter((item) => item.seedId && (item.status === "growing" || item.status === "withered"))
          .sort((a, b) => (b.pestLevel || 0) - (a.pestLevel || 0))[0];
        if (plot) {
          plot.pestLevel = this.clampStat((plot.pestLevel || 0) - 34);
          plot.health = this.clampStat((plot.health || 0) + 6);
          plot.withered = false;
          plot.lastAction = "自动除虫器已巡检";
          changed = true;
        }
      }
      record.lastRunDate = today;
    });
    if (changed) {
      this.addRewardDrop("自动工具巡检", "自动浇水/除虫已处理最危险地块", "reward");
      this.saveState();
    }
    return changed;
  },

  snapDisplayGardenPoint(state, x, y) {
    const rawX = Math.max(4, Math.min(96, Number(x) || 50));
    const rawY = Math.max(8, Math.min(92, Number(y) || 50));
    const cells = (state.displayGarden && state.displayGarden.cells) || [];
    if (!cells.length) return { x: rawX, y: rawY };
    return cells.reduce((best, cell) => {
      const score = Math.pow((Number(cell.x) || 0) - rawX, 2) + Math.pow((Number(cell.y) || 0) - rawY, 2);
      return score < best.score ? { x: cell.x, y: cell.y, score } : best;
    }, { x: rawX, y: rawY, score: Infinity });
  },

  isImportedSeed(seed) {
    return Boolean(seed && (seed.rarity === "imported" || seed.obtainMethod === "daily-lottery"));
  },

  isPremiumSeed(seed) {
    return Boolean(seed && (seed.rarity === "rare" || seed.rarity === "epic" || seed.rarity === "imported"));
  },

  isRealFlowerSeed(seed) {
    return Boolean(seed && (seed.rarity === "rare" || seed.rarity === "epic" || seed.rarity === "imported"));
  },

  getSeedAnimationClass(seed) {
    return seed && seed.animationClass ? seed.animationClass : "anim-flower-bob";
  },

  getSeedScale(seed) {
    if (this.isImportedSeed(seed)) return 1.16;
    if (seed && seed.rarity === "epic") return 1.08;
    if (seed && seed.rarity === "rare") return 1.04;
    return 1;
  },

  hasCollectedSeed(seedId) {
    const state = this.getState();
    const bag = this.getSeedBagItem(seedId).quantity > 0;
    const display = this.getDisplayGardenInventoryItem(seedId).quantity > 0;
    const placed = state.displayGarden.placements.some((item) => item.seedId === seedId);
    const exchanged = state.exchangeCoupons.some((item) => item.seedId === seedId);
    const planted = state.flowerbed.plots.some((plot) => plot.seedId === seedId);
    return bag || display || placed || exchanged || planted;
  },

  getState() {
    if (!this.globalData.state) {
      this.globalData.state = this.normalizeState(wx.getStorageSync(storageKey) || createInitialState());
    }
    return this.globalData.state;
  },

  saveState() {
    wx.setStorageSync(storageKey, this.globalData.state);
  },

  clampStat(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, Number(value) || 0));
  },

  getCoinDiscountPreview(amount) {
    const state = this.getState();
    const economy = state.economy || {};
    const totalAmount = Number(amount) || 0;
    const rate = Math.max(1, Number(economy.coinToYuanRate) || 20);
    const capRate = Math.max(0, Math.min(1, (Number(economy.discountCapRate) || 35) / 100));
    const capAmount = Math.max(0, Number(economy.discountCapAmount) || 0);
    const maxDiscount = Math.min(totalAmount * capRate, capAmount || totalAmount);
    const coinBalance = Math.max(0, Number(state.user.flowerCoins) || 0);
    const coinDiscount = Math.min(maxDiscount, coinBalance / rate);
    const coinCost = Math.min(coinBalance, Math.floor(coinDiscount * rate));
    return {
      enabled: economy.useCoinsInOrder !== false,
      coinName: economy.coinName || "花晶币",
      coinBalance,
      rate,
      maxDiscount: Number(maxDiscount.toFixed(2)),
      coinDiscount: Number(coinDiscount.toFixed(2)),
      coinCost,
      payableAmount: Number(Math.max(0, totalAmount - coinDiscount).toFixed(2)),
      summaryText: coinCost > 0 ? `${coinCost}${economy.coinName || "花晶币"} 抵 ¥${coinDiscount.toFixed(2)}` : "暂无可用折扣",
    };
  },

  getCartSummary() {
    const cart = this.getState().cart;
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = this.getCoinDiscountPreview(totalAmount);
    return {
      totalCount,
      totalAmount: Number(totalAmount.toFixed(2)),
      coinDiscount: discount.enabled ? discount.coinDiscount : 0,
      coinCost: discount.enabled ? discount.coinCost : 0,
      payableAmount: discount.enabled ? discount.payableAmount : Number(totalAmount.toFixed(2)),
      coinSummaryText: discount.summaryText,
    };
  },

  getCurrentMemberLevel() {
    const state = this.getState();
    return state.memberLevels.find((item) => item.level === state.user.memberLevel) || state.memberLevels[0];
  },

  refreshMemberLevel() {
    const state = this.getState();
    const before = state.user.memberLevel;
    const matched = [...state.memberLevels]
      .reverse()
      .find((item) => state.user.totalConsume >= item.consume) || state.memberLevels[0];
    state.user.memberLevel = matched.level;
    if (matched.level > before) {
      state.memberOps.upgradeMoments.unshift({
        id: Date.now(),
        fromLevel: before,
        toLevel: matched.level,
        levelName: matched.name,
        createdAt: "刚刚",
      });
      if (matched.rewardCoupon) {
        state.coupons.unshift({
          id: Date.now() + 1,
          name: `${matched.name}升级券`,
          value: matched.rewardCoupon,
          expireAt: "15 天后过期",
          status: "未使用",
        });
      }
      state.memberOps.careHistory.unshift({
        id: Date.now() + 2,
        title: `升级到${matched.name}`,
        detail: matched.rewardCoupon ? `已发放 ${matched.rewardCoupon} 元升级券` : "会员权益已更新",
        createdAt: "刚刚",
      });
    }
    return matched;
  },

  getMemberSnapshot() {
    const state = this.getState();
    const level = this.getCurrentMemberLevel();
    const displayGarden = this.getDisplayGardenSnapshot();
    const nextLevel = state.memberLevels.find((item) => item.level === level.level + 1) || null;
    const progressBase = level.consume;
    const progressTarget = nextLevel ? nextLevel.consume : level.consume;
    const progressDenominator = Math.max(1, progressTarget - progressBase);
    const progressValue = nextLevel
      ? Math.min(100, Math.round(((state.user.totalConsume - progressBase) / progressDenominator) * 100))
      : 100;
    const inactiveDays = state.orders.length ? 3 : 7;
    const profileTags = [
      displayGarden.savedWorks.length >= 2 ? "作品活跃" : "花园新作",
      state.orders.length ? "已成交会员" : "待转化新客",
      displayGarden.inventoryCount ? "收获花库存" : "待激活花田",
    ];
    const careRisk = inactiveDays >= 7 ? "待唤醒" : "活跃";
    return {
      level,
      nextLevel,
      progressValue,
      progressText: nextLevel
        ? `再消费 ¥${Math.max(0, nextLevel.consume - state.user.totalConsume)} 升级到 ${nextLevel.name}`
        : "你已经是最高等级会员。",
      annualValue: state.user.totalConsume,
      profileTags,
      careRisk,
      assignedDesigner: state.memberOps.assignedDesigner,
    };
  },

  triggerMemberCare(actionId) {
    const state = this.getState();
    const action = state.memberCareTemplates.find((item) => item.id === actionId);
    if (!action) return false;
    const level = this.getCurrentMemberLevel();
    if (level.level < action.minLevel) return { blocked: true, message: `需达到 ${state.memberLevels.find((item) => item.level === action.minLevel).name}` };
    if (actionId === "designer-service") {
      state.memberOps.assignedDesigner = true;
    }
    if (action.couponValue) {
      state.coupons.unshift({
        id: Date.now(),
        name: `${action.title}券`,
        value: action.couponValue,
        expireAt: "7 天后过期",
        status: "未使用",
      });
    }
    state.memberOps.careHistory.unshift({
      id: Date.now() + 1,
      title: action.title,
      detail: action.couponValue ? `已发放 ${action.couponValue} 元关怀券` : "已标记专属服务跟进",
      createdAt: "刚刚",
    });
    this.addOperationLog("会员关怀已执行", `${action.title} 已发送给 ${state.user.nickname}`, actionId === "designer-service" ? "member" : "care");
    this.saveState();
    return { success: true, action };
  },

  getMarketProducts() {
    return this.getState().products.filter((product) => product.active !== false && product.stock > 0);
  },

  addToCart(product, quantity = 1) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    if (!product) {
      return { blocked: true, message: "商品不存在" };
    }
    const liveProduct = state.products.find((item) => item.id === product.id) || product;
    if (liveProduct.active === false) {
      return { blocked: true, message: "这款真花已由管理员下架" };
    }
    if ((Number(liveProduct.stock) || 0) <= 0) {
      return { blocked: true, message: "这款真花暂时缺货" };
    }
    const current = state.cart.find((item) => item.id === product.id);
    if ((current ? current.quantity : 0) + quantity > liveProduct.stock) {
      return { blocked: true, message: "库存不足，管理员补货后才能继续加购" };
    }
    if (current) {
      current.quantity += quantity;
    } else {
      state.cart.push({
        id: liveProduct.id,
        name: liveProduct.name,
        cover: liveProduct.cover,
        category: liveProduct.category || "热卖真花",
        marketTag: liveProduct.marketTag || "真花补给",
        price: liveProduct.price,
        quantity,
      });
    }
    state.greenhouse.marketCount += 1;
    state.greenhouse.dailyMarketCount += 1;
    this.restoreGreenhouseEnergy(1, "逛真花市集");
    this.saveState();
    return this.getCartSummary();
  },

  updateCartQuantity(productId, quantity) {
    const state = this.getState();
    const product = state.products.find((item) => item.id === productId);
    const safeQuantity = product ? Math.min(quantity, Math.max(0, Number(product.stock) || 0)) : quantity;
    state.cart = state.cart
      .map((item) => (item.id === productId ? { ...item, quantity: safeQuantity } : item))
      .filter((item) => item.quantity > 0);
    this.saveState();
    return this.getCartSummary();
  },

  clearCart() {
    this.getState().cart = [];
    this.saveState();
  },

  saveCollocation(payload) {
    const state = this.getState();
    state.collocations.unshift({
      id: Date.now(),
      createdAt: "刚刚",
      ...payload,
    });
    this.saveState();
  },

  getDisplayGardenInventoryItem(seedId) {
    const state = this.getState();
    let item = state.displayGarden.inventory.find((gardenItem) => gardenItem.seedId === seedId);
    if (!item) {
      item = { seedId, quantity: 0 };
      state.displayGarden.inventory.push(item);
    }
    return item;
  },

  getSeedMarketValue(seed) {
    if (!seed) return 0;
    if (seed.rarity === "imported") return Math.round(seed.exchangeValue * 3.8);
    if (seed.rarity === "epic") return Math.round(seed.exchangeValue * 3);
    if (seed.rarity === "rare") return Math.round(seed.exchangeValue * 2.35);
    if (seed.rarity === "fine") return Math.round(seed.exchangeValue * 1.8);
    return Math.round(seed.exchangeValue * 1.4);
  },

  getSeedsByRarities(rarities) {
    const state = this.getState();
    const allowed = Array.isArray(rarities) && rarities.length ? rarities : ["common"];
    return state.flowerSeeds.filter((seed) => allowed.includes(seed.rarity));
  },

  getDailyHash(...parts) {
    const source = [this.getTodayKey(), ...parts].join("|");
    let hash = 2166136261;
    for (let i = 0; i < source.length; i += 1) {
      hash ^= source.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash >>> 0);
  },

  pickStableIndex(length, ...parts) {
    if (!length) return 0;
    return this.getDailyHash(...parts) % length;
  },

  pickSeedByRarity(rarities, offset = 0) {
    const candidates = this.getSeedsByRarities(rarities);
    if (!candidates.length) return this.getState().flowerSeeds[0];
    const index = this.pickStableIndex(candidates.length, "seed-rarity", JSON.stringify(rarities || []), offset);
    return candidates[index];
  },

  pickAdventureReward(route, offset = 0) {
    const rewardKind = this.pickStableIndex(4, "adventure-kind", route.id || "route", offset);
    const itemTypes = route.rewardItems || ["water"];
    if (rewardKind === 0 || rewardKind === 3) {
      const seed = this.pickSeedByRarity(route.seedRarities, offset);
      return {
        type: "seed",
        seedId: seed.id,
        title: `${seed.name}种子`,
        detail: `带回 ${seed.name}种子 x1`,
        tone: seed.rarity,
        sprite: `/images/pixel/flower-${seed.icon}-5.png`,
      };
    }
    const itemType = itemTypes[this.pickStableIndex(itemTypes.length, "adventure-item", route.id || "route", offset)];
    const itemNames = {
      water: "浇水壶",
      sunshine: "阳光瓶",
      fertilizer: "肥料",
      bugSpray: "除虫剂",
      soil: "营养土",
      pot: "新花盆",
      guardNet: "防偷网",
    };
    return {
      type: "item",
      itemType,
      title: itemNames[itemType] || "养护道具",
      detail: `带回 ${itemNames[itemType] || "养护道具"} x1`,
      tone: itemType === "guardNet" ? "social" : "reward",
      sprite: itemType === "water"
        ? "/images/pixel/tool-water.png"
        : itemType === "fertilizer"
          ? "/images/pixel/tool-fertilizer.png"
          : itemType === "sunshine"
            ? "/images/pixel/tool-sunshine.png"
            : "/images/pixel/reward-coupon.png",
    };
  },

  createAdventureNodes() {
    const state = this.getState();
    const routes = state.greenhouse.adventure.routes || [];
    return routes.map((route, index) => {
      const reward = this.pickAdventureReward(route, index * 37);
      return {
        id: `${route.id}-${this.getTodayKey()}`,
        routeId: route.id,
        reward,
        cleared: false,
        danger: index === 2 ? "可能遇到偷花雾" : index === 1 ? "可能遇到虫雾" : "安全路线",
      };
    });
  },

  resetDailyAdventureIfNeeded() {
    const state = this.getState();
    const adventure = state.greenhouse.adventure;
    const today = this.getTodayKey();
    if (adventure.lastResetDate === today && Array.isArray(adventure.nodes) && adventure.nodes.length) return false;
    adventure.lastResetDate = today;
    adventure.actionPoints = adventure.maxActionPoints || 3;
    adventure.nodes = this.createAdventureNodes();
    adventure.logs.unshift({
      id: this.getDailyHash("adventure-log", adventure.logs.length),
      title: "今日花灵路线刷新",
      detail: `3 条探险路线已刷新，剩余 ${adventure.actionPoints} 点行动力`,
      createdAt: "刚刚",
      tone: "adventure",
    });
    adventure.logs = adventure.logs.slice(0, 8);
    return true;
  },

  getAdventureSnapshot() {
    this.resetDailyAdventureIfNeeded();
    const state = this.getState();
    const adventure = state.greenhouse.adventure;
    const nodes = adventure.nodes.map((node) => {
      const route = adventure.routes.find((item) => item.id === node.routeId) || {};
      return {
        ...node,
        route,
        actionText: node.cleared ? "已探索" : adventure.actionPoints > 0 ? "探索" : "行动力不足",
        canExplore: !node.cleared && adventure.actionPoints > 0,
      };
    });
    return {
      actionPoints: adventure.actionPoints,
      maxActionPoints: adventure.maxActionPoints,
      totalRuns: adventure.totalRuns,
      perfectRuns: adventure.perfectRuns,
      nodes,
      logs: adventure.logs.slice(0, 5),
      allCleared: nodes.every((node) => node.cleared),
    };
  },

  exploreAdventureNode(nodeId) {
    this.resetDailyAdventureIfNeeded();
    const state = this.getState();
    const adventure = state.greenhouse.adventure;
    const node = adventure.nodes.find((item) => item.id === nodeId);
    if (!node) return { blocked: true, message: "这条路线已经消失了" };
    if (node.cleared) return { blocked: true, message: "这条路线今天已经探索过" };
    if (adventure.actionPoints <= 0) return { blocked: true, message: "今天行动力用完了，明天再来" };
    const route = adventure.routes.find((item) => item.id === node.routeId) || {};
    adventure.actionPoints -= route.pointCost || 1;
    adventure.totalRuns += 1;
    node.cleared = true;
    node.clearedAt = "刚刚";
    const reward = node.reward || this.pickAdventureReward(route);
    state.user.points += route.basePoints || 10;
    state.user.flowerCoins += route.baseCoins || 10;
    if (reward.type === "seed") {
      this.addSeedToBag(reward.seedId, 1, `${route.name}探险`);
      if (this.isImportedSeed(this.getSeedById(reward.seedId))) {
        this.addDisplayFlowerInventory(reward.seedId, 1, `${route.name}探险`);
      }
    } else if (reward.type === "item" && state.user.items[reward.itemType] !== undefined) {
      state.user.items[reward.itemType] += 1;
    }
    const allCleared = adventure.nodes.every((item) => item.cleared);
    if (allCleared) {
      adventure.perfectRuns += 1;
      state.user.points += 20;
      state.user.flowerCoins += 30;
      this.addRewardDrop("今日探险全清", "3 条花灵路线全部探索完，额外获得 20 积分和 30 花晶币", "adventure");
    }
    const detail = `${route.name}带回${reward.title}，积分 +${route.basePoints || 10}，花晶币 +${route.baseCoins || 10}`;
    adventure.logs.unshift({
      id: this.getDailyHash("adventure-finish", route.id || "route", adventure.totalRuns),
      title: "花灵探险完成",
      detail,
      createdAt: "刚刚",
      tone: reward.tone || "adventure",
    });
    adventure.logs = adventure.logs.slice(0, 8);
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(10, `探索${route.name}`);
    this.addRewardDrop("花灵探险", reward.detail, reward.tone || "adventure");
    this.addTradeLog("花灵探险", detail, "adventure");
    this.addOperationLog("花灵探险", detail, "garden");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return { success: true, reward, route, snapshot: this.getAdventureSnapshot() };
  },

  createVisitorOrders() {
    const state = this.getState();
    const profiles = state.greenhouse.visitors.profiles || [];
    return profiles.map((profile, index) => {
      const primary = this.pickSeedByRarity(profile.seedRarities, `${profile.id}-primary-${index}`);
      const secondary = this.pickSeedByRarity(profile.seedRarities, `${profile.id}-secondary-${index}`);
      const requirements = [
        { seedId: primary.id, quantity: index === 0 ? 1 : 2 },
        { seedId: secondary.id, quantity: 1 },
      ].reduce((list, req) => {
        const existing = list.find((item) => item.seedId === req.seedId);
        if (existing) existing.quantity += req.quantity;
        else list.push(req);
        return list;
      }, []);
      return {
        id: `${profile.id}-${this.getTodayKey()}`,
        profileId: profile.id,
        requirements,
        fulfilled: false,
        createdAt: "今天",
      };
    });
  },

  resetDailyVisitorsIfNeeded() {
    const state = this.getState();
    const visitors = state.greenhouse.visitors;
    const today = this.getTodayKey();
    if (visitors.lastResetDate === today && Array.isArray(visitors.orders) && visitors.orders.length) return false;
    visitors.lastResetDate = today;
    visitors.orders = this.createVisitorOrders();
    visitors.logs.unshift({
      id: this.getDailyHash("visitors-log", visitors.logs.length),
      title: "今日访客到店",
      detail: "3 位访客带着不同花材需求来了，交付收获花可拿花晶币。",
      createdAt: "刚刚",
      tone: "order",
    });
    visitors.logs = visitors.logs.slice(0, 8);
    return true;
  },

  getVisitorOrdersSnapshot() {
    this.resetDailyVisitorsIfNeeded();
    const state = this.getState();
    const visitors = state.greenhouse.visitors;
    const orders = visitors.orders.map((order) => {
      const profile = visitors.profiles.find((item) => item.id === order.profileId) || {};
      const requirements = order.requirements.map((requirement) => {
        const seed = this.getSeedById(requirement.seedId);
        const owned = this.getDisplayGardenInventoryItem(requirement.seedId).quantity;
        return {
          ...requirement,
          seed,
          owned,
          enough: owned >= requirement.quantity,
          sprite: seed ? `/images/pixel/flower-${seed.icon}-5.png` : "/images/pixel/plot-empty.png",
          animationClass: this.getSeedAnimationClass(seed),
        };
      });
      const canFulfill = !order.fulfilled && requirements.every((item) => item.enough);
      const missingText = requirements
        .filter((item) => !item.enough)
        .map((item) => `${item.seed ? item.seed.name : "花材"} ${item.owned}/${item.quantity}`)
        .join(" · ");
      const rareBonus = requirements.some((item) => item.seed && this.isPremiumSeed(item.seed)) ? 1.35 : 1;
      const rewardCoins = Math.round((profile.baseCoins || 20) * rareBonus);
      const rewardPoints = Math.round((profile.basePoints || 12) * rareBonus);
      return {
        ...order,
        profile,
        requirements,
        rewardCoins,
        rewardPoints,
        canFulfill,
        missingText,
        actionText: order.fulfilled ? "已交付" : canFulfill ? "交付订单" : "缺花材",
      };
    });
    return {
      totalFulfilled: visitors.totalFulfilled,
      perfectDays: visitors.perfectDays,
      orders,
      logs: visitors.logs.slice(0, 5),
      completedToday: orders.filter((order) => order.fulfilled).length,
      allCompleted: orders.length > 0 && orders.every((order) => order.fulfilled),
    };
  },

  fulfillVisitorOrder(orderId) {
    this.resetDailyVisitorsIfNeeded();
    const snapshot = this.getVisitorOrdersSnapshot();
    const orderView = snapshot.orders.find((item) => item.id === orderId);
    if (!orderView) return { blocked: true, message: "访客订单不存在" };
    if (orderView.fulfilled) return { blocked: true, message: "这单已经交付过" };
    if (!orderView.canFulfill) {
      return { blocked: true, message: orderView.missingText ? `还缺 ${orderView.missingText}` : "收获花库存不足" };
    }
    const state = this.getState();
    const order = state.greenhouse.visitors.orders.find((item) => item.id === orderId);
    orderView.requirements.forEach((requirement) => {
      const item = this.getDisplayGardenInventoryItem(requirement.seedId);
      item.quantity = Math.max(0, item.quantity - requirement.quantity);
    });
    order.fulfilled = true;
    order.fulfilledAt = "刚刚";
    state.greenhouse.visitors.totalFulfilled += 1;
    state.greenhouse.dailySellCount += 1;
    state.greenhouse.dailyMarketCount += 1;
    state.greenhouse.dailyCareCount += 1;
    state.user.points += orderView.rewardPoints;
    state.user.flowerCoins += orderView.rewardCoins;
    if (orderView.profile.rewardItem && state.user.items[orderView.profile.rewardItem] !== undefined) {
      state.user.items[orderView.profile.rewardItem] += orderView.profile.rewardQty || 1;
    }
    const allCompleted = state.greenhouse.visitors.orders.every((item) => item.fulfilled);
    if (allCompleted) {
      state.greenhouse.visitors.perfectDays += 1;
      state.coupons.unshift({
        id: Date.now() + 1,
        name: "今日访客全清券",
        value: 8,
        expireAt: "7 天后过期",
        status: "未使用",
      });
    }
    const detail = `${orderView.profile.visitorName}的${orderView.profile.title}已交付，花晶币 +${orderView.rewardCoins}`;
    state.greenhouse.visitors.logs.unshift({
      id: this.getDailyHash("visitor-order", orderView.id, state.greenhouse.visitors.totalFulfilled),
      title: "访客订单成交",
      detail,
      createdAt: "刚刚",
      tone: "order",
    });
    state.greenhouse.visitors.logs = state.greenhouse.visitors.logs.slice(0, 8);
    this.addRewardDrop("访客订单成交", detail, "coin");
    this.addTradeLog("访客订单", detail, "coin");
    this.addGreenhouseXp(14, `完成${orderView.profile.title}`);
    this.addOperationLog("访客订单成交", detail, "market");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return { success: true, order: orderView, snapshot: this.getVisitorOrdersSnapshot() };
  },

  getSeasonBookSnapshot() {
    const state = this.getState();
    const seasonBook = state.greenhouse.seasonBook;
    const collectedSeeds = state.flowerSeeds.filter((seed) => this.hasCollectedSeed(seed.id));
    const importedCount = collectedSeeds.filter((seed) => this.isImportedSeed(seed)).length;
    const values = {
      collected: collectedSeeds.length,
      imported: importedCount,
      visitor: state.greenhouse.visitors.totalFulfilled || 0,
      works: state.displayGarden.savedWorks.length,
    };
    const milestones = seasonBook.milestones.map((milestone) => {
      const current = values[milestone.metric] || 0;
      const claimed = seasonBook.claimedMilestoneIds.includes(milestone.id);
      const canClaim = current >= milestone.target && !claimed;
      return {
        ...milestone,
        current,
        progress: Math.min(100, Math.round((current / Math.max(1, milestone.target)) * 100)),
        claimed,
        canClaim,
        statusText: claimed ? "已领" : canClaim ? "可领取" : `${current}/${milestone.target}`,
      };
    });
    const readyCount = milestones.filter((item) => item.canClaim).length;
    const claimedCount = milestones.filter((item) => item.claimed).length;
    return {
      seasonName: seasonBook.seasonName,
      milestones,
      readyCount,
      claimedCount,
      collectedCount: collectedSeeds.length,
      importedCount,
      totalCollectable: state.flowerSeeds.length,
    };
  },

  claimSeasonMilestone(milestoneId) {
    const state = this.getState();
    const snapshot = this.getSeasonBookSnapshot();
    const milestone = snapshot.milestones.find((item) => item.id === milestoneId);
    if (!milestone) return { blocked: true, message: "赛季奖励不存在" };
    if (milestone.claimed) return { blocked: true, message: "这份奖励已经领过" };
    if (!milestone.canClaim) return { blocked: true, message: "还没达成这个收集目标" };
    state.greenhouse.seasonBook.claimedMilestoneIds.push(milestone.id);
    state.greenhouse.seasonBook.totalClaims += 1;
    state.user.points += milestone.rewardPoints || 0;
    state.user.flowerCoins += milestone.rewardCoins || 0;
    if (milestone.rewardItem && state.user.items[milestone.rewardItem] !== undefined) {
      state.user.items[milestone.rewardItem] += milestone.rewardQty || 1;
    }
    if (milestone.rewardCouponValue) {
      state.coupons.unshift({
        id: Date.now() + 1,
        name: `${milestone.title}奖励券`,
        value: milestone.rewardCouponValue,
        expireAt: "14 天后过期",
        status: "未使用",
      });
    }
    const detail = `${milestone.title} 已领取，积分 +${milestone.rewardPoints || 0}，花晶币 +${milestone.rewardCoins || 0}`;
    this.addRewardDrop("赛季花历奖励", detail, "reward");
    this.addGreenhouseXp(18, `领取${milestone.title}`);
    this.addOperationLog("赛季花历领奖", detail, "garden");
    this.saveState();
    return { success: true, milestone, snapshot: this.getSeasonBookSnapshot() };
  },

  getMarketSnapshot() {
    const state = this.getState();
    const discount = this.getCoinDiscountPreview(this.getCartSummary().totalAmount);
    const inventory = state.displayGarden.inventory
      .map((item) => {
        const seed = this.getSeedById(item.seedId);
        if (!seed) return null;
        const marketValue = this.getSeedMarketValue(seed);
        return {
          ...item,
          seed,
          sprite: `/images/pixel/flower-${seed.icon}-5.png`,
          animationClass: this.getSeedAnimationClass(seed),
          marketValue,
          marketText: `${marketValue}${state.economy.coinName}`,
          canSell: item.quantity > 0,
        };
      })
      .filter(Boolean)
      .sort((a, b) => (b.marketValue - a.marketValue) || (b.quantity - a.quantity));
    return {
      coinName: state.economy.coinName,
      flowerCoins: state.user.flowerCoins,
      rateText: `${state.economy.coinToYuanRate}${state.economy.coinName} = ¥1`,
      discountCapRate: state.economy.discountCapRate,
      inventory,
      tradeLogs: state.economy.tradeLogs.slice(0, 6),
      lastTradeText: state.economy.lastTradeText,
      discountPreview: discount,
    };
  },

  addTradeLog(title, detail, tone = "coin") {
    const state = this.getState();
    state.economy.tradeLogs.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      title,
      detail,
      createdAt: "刚刚",
      tone,
    });
    state.economy.tradeLogs = state.economy.tradeLogs.slice(0, 10);
  },

  sellHarvestToMarket(seedId, quantity = 1) {
    const state = this.getState();
    const item = this.getDisplayGardenInventoryItem(seedId);
    const seed = this.getSeedById(seedId);
    const sellQty = Math.max(1, Number(quantity) || 1);
    if (!seed || item.quantity < sellQty) {
      return { blocked: true, message: "库存不够，先去花田收获更多花" };
    }
    const coinGain = this.getSeedMarketValue(seed) * sellQty;
    item.quantity -= sellQty;
    state.user.flowerCoins += coinGain;
    state.greenhouse.marketSoldCount += sellQty;
    state.greenhouse.dailySellCount += sellQty;
    state.greenhouse.coinsEarned += coinGain;
    state.greenhouse.dailyMarketCount += 1;
    state.greenhouse.dailyCareCount += 1;
    state.economy.lastTradeText = `卖出 ${seed.name} x${sellQty}，获得 ${coinGain}${state.economy.coinName}`;
    this.addTradeLog("卖出收获花", `${seed.name} x${sellQty} 成交，获得 ${coinGain}${state.economy.coinName}`);
    this.addRewardDrop("虚拟花市成交", `${seed.name} x${sellQty} 卖出，获得 ${coinGain}${state.economy.coinName}`, "coin");
    this.addGreenhouseXp(12, `卖出${seed.name}`);
    this.addOperationLog("虚拟花市成交", `${seed.name} x${sellQty} 卖出，花晶币 +${coinGain}`, "market");
    this.saveState();
    return {
      success: true,
      seed,
      coinGain,
      snapshot: this.getMarketSnapshot(),
    };
  },

  toggleCoinDiscountUsage() {
    const state = this.getState();
    state.economy.useCoinsInOrder = state.economy.useCoinsInOrder === false;
    this.addTradeLog(
      state.economy.useCoinsInOrder ? "开启订单抵扣" : "暂停订单抵扣",
      state.economy.useCoinsInOrder ? "下次购买真花会自动使用可用花晶币" : "下次购买真花暂不使用花晶币"
    );
    this.saveState();
    return this.getCartSummary();
  },

  resetDailySocialIfNeeded() {
    const state = this.getState();
    const today = this.getTodayKey();
    if (state.social.lastResetDate === today) return false;
    state.social.lastResetDate = today;
    state.social.dailyHelpCount = 0;
    state.social.dailyStealCount = 0;
    state.social.dailyRevengeCount = 0;
    state.social.dailyInviteRewardClaimed = false;
    state.social.guardActive = false;
    state.social.guardBlocksLeft = 0;
    state.social.friends = state.social.friends.map((friend) => ({
      ...friend,
      waterNeed: this.clampStat((friend.waterNeed || 0) + 16),
      pestNeed: this.clampStat((friend.pestNeed || 0) + 12),
      helpedWaterToday: false,
      helpedBugToday: false,
      stolenToday: false,
      availableFlowers: (friend.availableFlowers || []).map((flower) => ({
        ...flower,
        quantity: Math.min(3, Math.max(0, Number(flower.quantity) || 0) + 1),
      })),
    }));
    state.social.lastActionText = "好友花园刷新了，今天可以继续串门";
    this.saveState();
    return true;
  },

  addSocialScore(value) {
    const state = this.getState();
    state.social.seasonScore = Math.max(0, (Number(state.social.seasonScore) || 0) + value);
    return state.social.seasonScore;
  },

  addSocialLog(title, detail, tone = "social") {
    const state = this.getState();
    state.social.logs.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      title,
      detail,
      createdAt: "刚刚",
      tone,
    });
    state.social.logs = state.social.logs.slice(0, 10);
    state.social.lastActionText = detail;
  },

  getSocialLeaderboard() {
    const state = this.getState();
    const social = state.social;
    const baseMe = ((social.leaderboard || []).find((item) => item.id === "me") || {}).baseScore || 0;
    const entries = [
      {
        id: "me",
        nickname: "我",
        gardenName: "我的收获花园",
        badge: "本周冲榜",
        isMe: true,
        score: Math.max(Number(social.seasonScore) || 0, Number(baseMe) || 0),
      },
      ...social.friends.map((friend) => ({
        id: friend.id,
        nickname: friend.nickname,
        gardenName: friend.gardenName,
        badge: friend.stealScore > friend.helpScore ? "偷花高手" : "互助达人",
        score: (Number(friend.rankScore) || 0) + Math.round((Number(friend.intimacy) || 0) * 1.5) + (Number(friend.helpScore) || 0) + (Number(friend.stealScore) || 0),
      })),
    ];
    return entries
      .sort((a, b) => b.score - a.score)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
        rankText: index < 3 ? `TOP ${index + 1}` : `NO.${index + 1}`,
        topClass: index < 3 ? `social-top-${index + 1}` : "",
      }));
  },

  getFriendGardenSnapshot() {
    this.resetDailySocialIfNeeded();
    const state = this.getState();
    const social = state.social;
    const pendingRevengeCount = (social.stealRecords || []).filter((record) => record.status === "pending").length;
    const friends = social.friends.map((friend) => {
      const availableFlowers = (friend.availableFlowers || [])
        .map((flower) => {
          const seed = this.getSeedById(flower.seedId);
          if (!seed) return null;
          return {
            ...flower,
            seed,
            sprite: `/images/pixel/flower-${seed.icon}-5.png`,
            animationClass: this.getSeedAnimationClass(seed),
            marketValue: this.getSeedMarketValue(seed),
          };
        })
        .filter(Boolean);
      const stealableCount = availableFlowers.reduce((sum, flower) => sum + Math.max(0, Number(flower.quantity) || 0), 0);
      const hasRevengeRecord = (social.stealRecords || []).some((record) => record.friendId === friend.id && record.status === "pending");
      return {
        ...friend,
        avatarText: (friend.nickname || "友").slice(0, 1),
        availableFlowers,
        stealableCount,
        canWater: !friend.helpedWaterToday && social.dailyHelpCount < social.dailyHelpLimit && (friend.waterNeed || 0) > 0,
        canBug: !friend.helpedBugToday && social.dailyHelpCount < social.dailyHelpLimit && (friend.pestNeed || 0) > 0,
        canSteal: !friend.stolenToday && social.dailyStealCount < social.dailyStealLimit && stealableCount > 0,
        canRevenge: hasRevengeRecord && social.dailyRevengeCount < social.dailyRevengeLimit,
        waterText: `${Math.round(friend.waterNeed || 0)}% 缺水`,
        pestText: `${Math.round(friend.pestNeed || 0)}% 虫害`,
        actionText: friend.stolenToday ? "今天摘过" : stealableCount ? "可偷花" : "无成熟花",
        revengeText: hasRevengeRecord ? "可反击" : "无记录",
      };
    });
    const stealRecords = (social.stealRecords || []).map((record) => {
      const seed = this.getSeedById(record.seedId);
      const friend = social.friends.find((item) => item.id === record.friendId) || {};
      const canRevenge = record.status === "pending" && social.dailyRevengeCount < social.dailyRevengeLimit;
      const statusMap = {
        pending: "待反击",
        revenged: "已反击",
        blocked: "已拦截",
        outgoing: "我偷到的",
      };
      return {
        ...record,
        friendName: friend.nickname || "好友",
        seedName: seed ? seed.name : "花材",
        sprite: seed ? `/images/pixel/flower-${seed.icon}-5.png` : "/images/pixel/plot-empty.png",
        animationClass: seed ? this.getSeedAnimationClass(seed) : "",
        statusText: statusMap[record.status] || "记录",
        canRevenge,
        actionText: canRevenge ? "反击" : (statusMap[record.status] || "已处理"),
      };
    }).slice(0, 6);
    const guardItemCount = Number(state.user.items.guardNet) || 0;
    const guardActive = Boolean(social.guardActive);
    return {
      dailyHelpCount: social.dailyHelpCount,
      dailyHelpLimit: social.dailyHelpLimit,
      dailyStealCount: social.dailyStealCount,
      dailyStealLimit: social.dailyStealLimit,
      dailyRevengeCount: social.dailyRevengeCount,
      dailyRevengeLimit: social.dailyRevengeLimit,
      totalHelpCount: social.totalHelpCount,
      totalStealCount: social.totalStealCount,
      totalRevengeCount: social.totalRevengeCount,
      totalInviteCount: social.totalInviteCount,
      seasonScore: social.seasonScore,
      lastActionText: social.lastActionText,
      logs: social.logs.slice(0, 6),
      leaderboard: this.getSocialLeaderboard(),
      stealRecords,
      pendingRevengeCount,
      guard: {
        active: guardActive,
        itemCount: guardItemCount,
        blocksLeft: Number(social.guardBlocksLeft) || 0,
        canActivate: !guardActive && guardItemCount > 0,
        actionText: guardActive ? "已布防" : guardItemCount > 0 ? "布防" : "缺防偷网",
        statusText: guardActive ? `防偷网守护中 · 可拦截 ${social.guardBlocksLeft || 0} 次` : "今日未布防，可能被好友偷花",
      },
      invite: {
        claimed: Boolean(social.dailyInviteRewardClaimed),
        total: Number(social.totalInviteCount) || 0,
        actionText: social.dailyInviteRewardClaimed ? "今日已领" : "邀请好友",
        rewardText: social.dailyInviteRewardClaimed ? "明天再领稀有花盒" : "分享给好友领稀有花盒",
      },
      friends,
    };
  },

  helpFriendGarden(friendId, action) {
    this.resetDailySocialIfNeeded();
    const state = this.getState();
    const friend = state.social.friends.find((item) => item.id === friendId);
    if (!friend) return { blocked: true, message: "好友花园不存在" };
    if (state.social.dailyHelpCount >= state.social.dailyHelpLimit) {
      return { blocked: true, message: "今天帮忙次数用完了" };
    }
    if (action === "water") {
      if (friend.helpedWaterToday) return { blocked: true, message: "今天已经帮这个好友浇过水" };
      friend.waterNeed = this.clampStat((friend.waterNeed || 0) - 42);
      friend.helpedWaterToday = true;
      friend.helpScore = (Number(friend.helpScore) || 0) + 8;
      friend.rankScore = (Number(friend.rankScore) || 0) + 4;
      state.user.points += 8;
      state.user.flowerCoins += 6;
      this.addSocialScore(10);
      this.addSocialLog("帮好友浇水", `给${friend.nickname}的${friend.gardenName}浇水，积分 +8，花晶币 +6`);
    } else if (action === "bug") {
      if (friend.helpedBugToday) return { blocked: true, message: "今天已经帮这个好友除过虫" };
      friend.pestNeed = this.clampStat((friend.pestNeed || 0) - 46);
      friend.helpedBugToday = true;
      friend.helpScore = (Number(friend.helpScore) || 0) + 10;
      friend.rankScore = (Number(friend.rankScore) || 0) + 5;
      state.user.points += 10;
      state.user.flowerCoins += 8;
      this.addSocialScore(12);
      this.addSocialLog("帮好友除虫", `帮${friend.nickname}清理虫害，积分 +10，花晶币 +8`);
    } else {
      return { blocked: true, message: "未知互助动作" };
    }
    friend.intimacy += 2;
    state.social.dailyHelpCount += 1;
    state.social.totalHelpCount += 1;
    this.addGreenhouseXp(6, `串门照顾${friend.nickname}`);
    this.addRewardDrop("好友互助", state.social.lastActionText, "social");
    this.addOperationLog("好友互助", state.social.lastActionText, "social");
    this.saveState();
    return { success: true, snapshot: this.getFriendGardenSnapshot() };
  },

  stealFriendFlower(friendId, seedId) {
    this.resetDailySocialIfNeeded();
    const state = this.getState();
    const friend = state.social.friends.find((item) => item.id === friendId);
    if (!friend) return { blocked: true, message: "好友花园不存在" };
    if (state.social.dailyStealCount >= state.social.dailyStealLimit) {
      return { blocked: true, message: "今天偷花次数用完了" };
    }
    if (friend.stolenToday) return { blocked: true, message: "今天已经摘过这个好友的花" };
    const available = (friend.availableFlowers || []).find((flower) => {
      const matchSeed = seedId ? flower.seedId === seedId : true;
      return matchSeed && flower.quantity > 0;
    });
    if (!available) return { blocked: true, message: "好友这里暂时没有可偷的成熟花" };
    const seed = this.getSeedById(available.seedId);
    if (!seed) return { blocked: true, message: "花材不存在" };
    available.quantity -= 1;
    friend.stolenToday = true;
    friend.intimacy = Math.max(0, friend.intimacy - 1);
    friend.rankScore = Math.max(0, (Number(friend.rankScore) || 0) - 3);
    state.social.dailyStealCount += 1;
    state.social.totalStealCount += 1;
    const coinGain = Math.max(6, Math.round(this.getSeedMarketValue(seed) * 0.18));
    state.user.flowerCoins += coinGain;
    this.addSocialScore(18);
    this.addDisplayFlowerInventory(seed.id, 1, `从${friend.nickname}花园偷摘`);
    state.social.stealRecords.unshift({
      id: `steal-out-${Date.now()}`,
      friendId: friend.id,
      seedId: seed.id,
      quantity: 1,
      coinLoss: 0,
      status: "outgoing",
      createdAt: "刚刚",
      detail: `你从${friend.nickname}的${friend.gardenName}偷到${seed.name}`,
      tone: "steal",
    });
    state.social.stealRecords = state.social.stealRecords.slice(0, 8);
    this.addSocialLog("偷摘好友花", `从${friend.nickname}的${friend.gardenName}偷到${seed.name}，花晶币 +${coinGain}`, "steal");
    this.addGreenhouseXp(8, `偷到${seed.name}`);
    this.addRewardDrop("偷花成功", `${seed.name} 已进入我的花园库存`, seed.rarity);
    this.addOperationLog("好友偷花", state.social.lastActionText, "social");
    this.saveState();
    return {
      success: true,
      seed,
      coinGain,
      snapshot: this.getFriendGardenSnapshot(),
    };
  },

  activateGardenGuard() {
    this.resetDailySocialIfNeeded();
    const state = this.getState();
    if (state.social.guardActive) {
      return { blocked: true, message: "今日已经布防，不需要重复放防偷网" };
    }
    if ((state.user.items.guardNet || 0) <= 0) {
      return { blocked: true, message: "防偷网不足，先去市集或任务里获取" };
    }
    state.user.items.guardNet -= 1;
    state.social.guardActive = true;
    state.social.guardBlocksLeft = 2;
    this.addSocialScore(8);
    this.addSocialLog("防偷网布防", "今日花园已布防，可拦截 2 次好友偷花", "social");
    this.addRewardDrop("防偷成功率提升", "防偷网已挂上，今天更安心收花", "social");
    this.addGreenhouseXp(5, "布防好友花园");
    this.addOperationLog("好友防偷", "防偷网已布防，今日可拦截 2 次偷花", "social");
    this.saveState();
    return { success: true, snapshot: this.getFriendGardenSnapshot() };
  },

  revengeFriendSteal(recordId) {
    this.resetDailySocialIfNeeded();
    const state = this.getState();
    const social = state.social;
    if (social.dailyRevengeCount >= social.dailyRevengeLimit) {
      return { blocked: true, message: "今天反击次数用完了" };
    }
    const record = (social.stealRecords || []).find((item) => item.id === recordId);
    if (!record || record.status !== "pending") {
      return { blocked: true, message: "这条偷花记录已经不能反击" };
    }
    const friend = social.friends.find((item) => item.id === record.friendId);
    const seed = this.getSeedById(record.seedId);
    if (!friend || !seed) return { blocked: true, message: "反击目标不存在" };
    record.status = "revenged";
    record.revengedAt = "刚刚";
    social.dailyRevengeCount += 1;
    social.totalRevengeCount += 1;
    friend.intimacy = Math.max(0, (Number(friend.intimacy) || 0) - 1);
    friend.stealScore = Math.max(0, (Number(friend.stealScore) || 0) - 4);
    const coinGain = Math.max(12, Math.round(this.getSeedMarketValue(seed) * 0.22));
    state.user.points += 12;
    state.user.flowerCoins += coinGain;
    this.addSocialScore(24);
    this.addDisplayFlowerInventory(seed.id, 1, `反击${friend.nickname}偷花记录`);
    this.addSocialLog("偷花反击", `从${friend.nickname}手里抢回${seed.name}，积分 +12，花晶币 +${coinGain}`, "steal");
    this.addGreenhouseXp(10, `反击拿回${seed.name}`);
    this.addRewardDrop("反击成功", `${seed.name} 已回到我的花园库存`, seed.rarity);
    this.addOperationLog("好友反击", state.social.lastActionText, "social");
    this.saveState();
    return { success: true, seed, coinGain, snapshot: this.getFriendGardenSnapshot() };
  },

  claimInviteReward() {
    this.resetDailySocialIfNeeded();
    const state = this.getState();
    const social = state.social;
    if (social.dailyInviteRewardClaimed) {
      return { blocked: true, message: "今日邀请奖励已经领取" };
    }
    const enabledImportedSeeds = state.flowerSeeds.filter((seed) => (
      this.isImportedSeed(seed)
      && (!state.admin.rareLottery.seedToggles || state.admin.rareLottery.seedToggles[seed.id] !== false)
    ));
    const fallbackSeeds = state.flowerSeeds.filter((seed) => seed.rarity === "rare" || seed.rarity === "epic");
    const pool = enabledImportedSeeds.length ? enabledImportedSeeds : fallbackSeeds;
    const seed = pool[(Number(social.totalInviteCount) || 0) % Math.max(1, pool.length)] || state.flowerSeeds[0];
    social.dailyInviteRewardClaimed = true;
    social.totalInviteCount = (Number(social.totalInviteCount) || 0) + 1;
    state.user.points += 20;
    state.user.flowerCoins += 24;
    this.addSeedToBag(seed.id, 1, "邀请好友奖励");
    this.addDisplayFlowerInventory(seed.id, 1, "邀请好友奖励");
    this.addSocialScore(36);
    const taskResult = this.completeFlowerTask("share-miniapp");
    this.addSocialLog("邀请好友", `分享花园并获得${seed.name}种子，积分 +20，花晶币 +24`, "social");
    this.addGreenhouseXp(12, "邀请好友来花园");
    this.addOperationLog("好友邀请", `邀请奖励发放：${seed.name}种子和展示花入库`, "social");
    this.saveState();
    return { success: true, seed, taskResult, snapshot: this.getFriendGardenSnapshot() };
  },

  addDisplayFlowerInventory(seedId, quantity, reason) {
    const seed = this.getSeedById(seedId);
    if (!seed || quantity <= 0) return false;
    const item = this.getDisplayGardenInventoryItem(seedId);
    item.quantity += quantity;
    this.addRewardDrop("展示花入库", `${reason}：${seed.name} x${quantity} 可摆进我的花园`, "garden");
    return { seed, quantity };
  },

  getDisplayGardenSnapshot() {
    const state = this.getState();
    const displayGarden = state.displayGarden;
    displayGarden.placements = displayGarden.placements.map((item) => {
      const point = this.snapDisplayGardenPoint(state, item.x, item.y);
      return {
        ...item,
        x: point.x,
        y: point.y,
      };
    });
    const inventory = displayGarden.inventory.map((item) => {
      const seed = this.getSeedById(item.seedId);
      return {
        ...item,
        seed,
        name: seed ? seed.name : "未知花",
        rarity: seed ? seed.rarity : "common",
        rarityName: seed ? seed.rarityName : "日常",
        sprite: seed ? `/images/pixel/flower-${seed.icon}-5.png` : "/images/pixel/reward-coupon.png",
        animationClass: this.getSeedAnimationClass(seed),
        motionName: seed ? seed.motionName : "",
        canPlace: item.quantity > 0,
      };
    });
    const placements = displayGarden.placements.map((item) => {
      const seed = this.getSeedById(item.seedId);
      return {
        ...item,
        seed,
        name: seed ? seed.name : "未知花",
        sprite: seed ? `/images/pixel/flower-${seed.icon}-5.png` : "/images/pixel/reward-coupon.png",
        animationClass: this.getSeedAnimationClass(seed),
      };
    }).sort((a, b) => a.z - b.z);
    const leaderboard = [...displayGarden.leaderboard]
      .sort((a, b) => b.votes - a.votes)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
        topPrize: index < 3,
      }));
    const patterns = (displayGarden.patterns || []).map((pattern) => {
      const available = inventory.reduce((map, item) => {
        map[item.seedId] = item.quantity;
        return map;
      }, {});
      const readyCount = pattern.placements.reduce((sum, placement) => {
        if (!available[placement.seedId]) return sum;
        available[placement.seedId] -= 1;
        return sum + 1;
      }, 0);
      return {
        ...pattern,
        requiredCount: pattern.placements.length,
        readyCount,
        canApply: readyCount >= pattern.placements.length,
      };
    });
    return {
      title: displayGarden.title,
      cells: displayGarden.cells,
      patterns,
      inventory,
      placements,
      savedWorks: displayGarden.savedWorks,
      leaderboard,
      shareCount: displayGarden.shareCount,
      voteCount: displayGarden.voteCount,
      inventoryCount: inventory.reduce((sum, item) => sum + item.quantity, 0),
      layoutCount: placements.length,
    };
  },

  getExhibitionSnapshot() {
    const state = this.getState();
    const exhibition = state.exhibition;
    const halls = exhibition.halls.map((hall) => ({
      ...hall,
      active: hall.id === exhibition.selectedHallId,
    }));
    const selectedHall = halls.find((hall) => hall.active) || halls[0];
    const collectedSeeds = state.flowerSeeds
      .filter((seed) => this.hasCollectedSeed(seed.id))
      .map((seed) => ({
        ...seed,
        sprite: `/images/pixel/flower-${seed.icon}-5.png`,
        animationClass: this.getSeedAnimationClass(seed),
        imported: this.isImportedSeed(seed),
      }));
    const rareCollected = collectedSeeds.filter((seed) => this.isImportedSeed(seed));
    const highlighted = exhibition.showcaseSeedIds
      .map((seedId) => this.getSeedById(seedId))
      .filter(Boolean)
      .map((seed, index) => ({
        seedId: seed.id,
        name: seed.name,
        rarityName: seed.rarityName,
        sprite: `/images/pixel/flower-${seed.icon}-5.png`,
        animationClass: this.getSeedAnimationClass(seed),
        pedestal: exhibition.pedestals[index] || exhibition.pedestals[0],
        imported: this.isImportedSeed(seed),
      }));
    const collectionWall = state.flowerSeeds
      .filter((seed) => this.isImportedSeed(seed) || seed.rarity === "epic" || seed.rarity === "rare")
      .map((seed) => ({
        ...seed,
        unlocked: this.hasCollectedSeed(seed.id),
        sprite: `/images/pixel/flower-${seed.icon}-5.png`,
        animationClass: this.getSeedAnimationClass(seed),
        imported: this.isImportedSeed(seed),
      }));
    const collectionSets = exhibition.collectionSets.map((set) => {
      const seeds = set.seedIds.map((seedId) => {
        const seed = this.getSeedById(seedId);
        return {
          ...seed,
          unlocked: this.hasCollectedSeed(seedId),
          sprite: seed ? `/images/pixel/flower-${seed.icon}-5.png` : "",
          animationClass: this.getSeedAnimationClass(seed),
          imported: this.isImportedSeed(seed),
        };
      }).filter((seed) => seed.id);
      const unlockedCount = seeds.filter((seed) => seed.unlocked).length;
      const completed = unlockedCount === seeds.length;
      const claimed = exhibition.claimedSetRewardIds.includes(set.id);
      return {
        ...set,
        seeds,
        unlockedCount,
        completed,
        claimed,
        progressText: `${unlockedCount}/${seeds.length}`,
      };
    });
    return {
      title: exhibition.title,
      selectedHall,
      halls,
      pedestals: exhibition.pedestals,
      highlighted,
      collectionWall,
      collectionSets,
      collectedSeeds,
      rareCollectedCount: rareCollected.length,
      totalRareCount: state.flowerSeeds.filter((seed) => this.isImportedSeed(seed)).length,
      heat: exhibition.heat,
      likeCount: exhibition.likeCount,
      shareCount: exhibition.shareCount,
      visitStreak: exhibition.visitStreak,
      lastActionText: exhibition.lastActionText,
      visitorLogs: exhibition.visitorLogs.slice(0, 6),
      canCheckinToday: exhibition.lastCheckinDate !== this.getTodayKey(),
    };
  },

  selectExhibitionHall(hallId) {
    const state = this.getState();
    if (!state.exhibition.halls.find((hall) => hall.id === hallId)) return false;
    state.exhibition.selectedHallId = hallId;
    state.exhibition.lastActionText = `已切换到${state.exhibition.halls.find((hall) => hall.id === hallId).name}`;
    this.saveState();
    return this.getExhibitionSnapshot();
  },

  addExhibitionHeat(value, reason) {
    const state = this.getState();
    state.exhibition.heat += value;
    state.exhibition.lastActionText = `${reason} · 展馆热度 +${value}`;
    state.exhibition.visitorLogs.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      title: reason,
      detail: `展馆热度 +${value}`,
      createdAt: "刚刚",
    });
    state.exhibition.visitorLogs = state.exhibition.visitorLogs.slice(0, 8);
  },

  checkinExhibition() {
    const state = this.getState();
    const today = this.getTodayKey();
    if (state.exhibition.lastCheckinDate === today) {
      return { blocked: true, message: "今天已经来展馆打卡了" };
    }
    state.exhibition.lastCheckinDate = today;
    state.exhibition.visitStreak += 1;
    state.user.points += 12;
    this.addExhibitionHeat(36, "展馆开灯打卡");
    this.restoreGreenhouseEnergy(2, "参观花艺展馆");
    this.saveState();
    return { success: true, snapshot: this.getExhibitionSnapshot() };
  },

  cycleExhibitionShowcase() {
    const state = this.getState();
    const unlocked = state.flowerSeeds.filter((seed) => this.hasCollectedSeed(seed.id));
    if (!unlocked.length) return { blocked: true, message: "先去花田或稀有池拿到花材，再来布展" };
    const imported = unlocked.filter((seed) => this.isImportedSeed(seed));
    const epic = unlocked.filter((seed) => seed.rarity === "epic");
    const rare = unlocked.filter((seed) => seed.rarity === "rare");
    const fine = unlocked.filter((seed) => seed.rarity === "fine");
    const common = unlocked.filter((seed) => seed.rarity === "common");
    const rotation = [...imported, ...epic, ...rare, ...fine, ...common]
      .slice(0, state.exhibition.pedestals.length)
      .map((seed) => seed.id);
    state.exhibition.showcaseSeedIds = rotation;
    this.addExhibitionHeat(24, "馆长换展");
    this.saveState();
    return { success: true, snapshot: this.getExhibitionSnapshot() };
  },

  toggleExhibitionSeed(seedId) {
    const state = this.getState();
    const seed = this.getSeedById(seedId);
    if (!seed) return false;
    if (!this.hasCollectedSeed(seedId)) {
      return { blocked: true, message: "这朵花还没收藏，先去花田收获或每日抽取" };
    }
    const currentIndex = state.exhibition.showcaseSeedIds.indexOf(seedId);
    if (currentIndex >= 0) {
      state.exhibition.showcaseSeedIds.splice(currentIndex, 1);
      this.addExhibitionHeat(8, `撤下${seed.name}`);
    } else {
      if (state.exhibition.showcaseSeedIds.length >= state.exhibition.pedestals.length) {
        state.exhibition.showcaseSeedIds.shift();
      }
      state.exhibition.showcaseSeedIds.push(seedId);
      this.addExhibitionHeat(16, `展出${seed.name}`);
    }
    this.saveState();
    return { success: true, snapshot: this.getExhibitionSnapshot() };
  },

  claimExhibitionSetReward(setId) {
    const state = this.getState();
    const set = state.exhibition.collectionSets.find((item) => item.id === setId);
    if (!set) return false;
    if (state.exhibition.claimedSetRewardIds.includes(setId)) {
      return { blocked: true, message: "这套馆藏奖励已经领过" };
    }
    const complete = set.seedIds.every((seedId) => this.hasCollectedSeed(seedId));
    if (!complete) {
      return { blocked: true, message: "还没有集齐这套馆藏" };
    }
    state.exhibition.claimedSetRewardIds.push(setId);
    state.user.points += set.rewardPoints;
    this.addExhibitionHeat(set.rewardHeat, `集齐${set.name}`);
    state.coupons.unshift({
      id: Date.now() + 1,
      name: `${set.rewardTitle}奖励券`,
      value: Math.round(set.rewardPoints / 10),
      expireAt: "14 天后过期",
      status: "未使用",
    });
    this.addOperationLog("展馆套系集齐", `${state.user.nickname} 集齐 ${set.name}，获得 ${set.rewardTitle}`, "imported");
    this.saveState();
    return { success: true, snapshot: this.getExhibitionSnapshot() };
  },

  shareExhibition() {
    const state = this.getState();
    state.exhibition.shareCount += 1;
    state.exhibition.likeCount += 3;
    this.addExhibitionHeat(18, "展馆晒图分享");
    this.completeFlowerTask("share-miniapp");
    this.saveState();
    return { success: true, snapshot: this.getExhibitionSnapshot() };
  },

  placeDisplayFlower(seedId, x, y) {
    const state = this.getState();
    const seed = this.getSeedById(seedId);
    if (!seed) return false;
    const inventoryItem = this.getDisplayGardenInventoryItem(seedId);
    if (inventoryItem.quantity <= 0) return { blocked: true, message: "这朵花库存不足，先去花田收获" };
    const point = this.snapDisplayGardenPoint(state, x, y);
    inventoryItem.quantity -= 1;
    state.displayGarden.placements.push({
      uid: Date.now() + Math.floor(Math.random() * 1000),
      seedId,
      x: point.x,
      y: point.y,
      scale: this.getSeedScale(seed),
      z: 20 + state.displayGarden.placements.length,
    });
    this.completeFlowerTask("arrange-flower");
    this.addGreenhouseXp(3, `在我的花园摆放${seed.name}`);
    if (!state.guide.rewardClaimed) {
      this.claimGuideReward();
    }
    this.saveState();
    return { success: true, seed, snapshot: this.getDisplayGardenSnapshot() };
  },

  removeDisplayFlower(uid) {
    const state = this.getState();
    const index = state.displayGarden.placements.findIndex((item) => item.uid === uid);
    if (index === -1) return false;
    const [removed] = state.displayGarden.placements.splice(index, 1);
    this.getDisplayGardenInventoryItem(removed.seedId).quantity += 1;
    this.saveState();
    return { success: true, removed, snapshot: this.getDisplayGardenSnapshot() };
  },

  clearDisplayGarden() {
    const state = this.getState();
    state.displayGarden.placements.forEach((item) => {
      this.getDisplayGardenInventoryItem(item.seedId).quantity += 1;
    });
    state.displayGarden.placements = [];
    this.saveState();
    return this.getDisplayGardenSnapshot();
  },

  applyGardenPattern(patternId) {
    const state = this.getState();
    const pattern = (state.displayGarden.patterns || []).find((item) => item.id === patternId);
    if (!pattern) return { blocked: true, message: "模板不存在" };
    const requirements = pattern.placements.reduce((map, placement) => {
      map[placement.seedId] = (map[placement.seedId] || 0) + 1;
      return map;
    }, {});
    const missingSeedId = Object.keys(requirements).find((seedId) => {
      const item = this.getDisplayGardenInventoryItem(Number(seedId));
      return item.quantity < requirements[seedId];
    });
    if (missingSeedId) {
      const seed = this.getSeedById(Number(missingSeedId));
      return { blocked: true, message: `${seed ? seed.name : "花材"}库存不够，先去花田收获` };
    }
    state.displayGarden.placements.forEach((item) => {
      this.getDisplayGardenInventoryItem(item.seedId).quantity += 1;
    });
    state.displayGarden.placements = [];
    pattern.placements.forEach((placement, index) => {
      const seed = this.getSeedById(placement.seedId);
      const point = this.snapDisplayGardenPoint(state, placement.x, placement.y);
      this.getDisplayGardenInventoryItem(placement.seedId).quantity -= 1;
      state.displayGarden.placements.push({
        uid: Date.now() + index,
        seedId: placement.seedId,
        x: point.x,
        y: point.y,
        scale: this.getSeedScale(seed),
        z: 20 + index,
      });
    });
    this.addGreenhouseXp(8, `套用模板${pattern.name}`);
    this.addOperationLog("花园模板生成", `${pattern.name} 已铺入花园舞台`, "garden");
    if (!state.guide.rewardClaimed) {
      this.claimGuideReward();
    }
    this.saveState();
    return { success: true, pattern, snapshot: this.getDisplayGardenSnapshot() };
  },

  saveDisplayGardenWork(title) {
    const state = this.getState();
    const layoutCount = state.displayGarden.placements.length;
    if (!layoutCount) return { blocked: true, message: "先摆几朵花再保存作品" };
    const work = {
      id: Date.now(),
      title: title || `${state.user.nickname}的花园作品`,
      createdAt: "刚刚",
      layoutCount,
      votes: 0,
      submitted: false,
    };
    state.displayGarden.savedWorks.unshift(work);
    this.addOperationLog("花园作品保存", `${work.title} 已保存，包含 ${layoutCount} 朵花`, "garden");
    this.saveState();
    return { success: true, work };
  },

  submitDisplayGardenWork() {
    const state = this.getState();
    const layoutCount = state.displayGarden.placements.length;
    if (!layoutCount) return { blocked: true, message: "先摆好花园图案再参赛" };
    const title = `${state.user.nickname}的花园图案`;
    const entry = {
      id: Date.now(),
      title,
      nickname: state.user.nickname,
      votes: 1,
      prize: "Top3 候选真花礼",
      layoutCount,
      isMine: true,
      rewardStatus: "候选中",
    };
    state.displayGarden.savedWorks.unshift({
      id: entry.id,
      title,
      createdAt: "刚刚",
      layoutCount,
      votes: entry.votes,
      submitted: true,
    });
    state.displayGarden.leaderboard.unshift(entry);
    this.addGreenhouseXp(12, "发布花园作品参赛");
    this.addOperationLog("花园作品参赛", `${title} 已进入排行榜投票`, "garden");
    this.saveState();
    return { success: true, entry, leaderboard: this.getDisplayGardenSnapshot().leaderboard };
  },

  voteGardenEntry(entryId) {
    const state = this.getState();
    const entry = state.displayGarden.leaderboard.find((item) => item.id === entryId);
    if (!entry) return false;
    entry.votes += 1;
    state.displayGarden.voteCount += 1;
    this.saveState();
    return { success: true, entry, leaderboard: this.getDisplayGardenSnapshot().leaderboard };
  },

  shareDisplayGarden() {
    const state = this.getState();
    state.displayGarden.shareCount += 1;
    this.completeFlowerTask("share-miniapp");
    this.saveState();
    return { success: true, shareCount: state.displayGarden.shareCount };
  },

  grantGardenPrize(entryId) {
    const state = this.getState();
    const rankedEntry = this.getDisplayGardenSnapshot().leaderboard.find((item) => item.id === entryId);
    const entry = state.displayGarden.leaderboard.find((item) => item.id === entryId);
    if (!entry || !rankedEntry) return false;
    if (rankedEntry.rank > 3) {
      return { blocked: true, message: "只有排行榜 Top3 可以发真花奖励" };
    }
    if (entry.prizeGranted) {
      return { done: true, entry };
    }
    entry.prizeGranted = true;
    entry.rewardStatus = "已发真花";
    const matchedWork = state.displayGarden.savedWorks.find((work) => work.id === entry.id);
    if (matchedWork) {
      matchedWork.prizeGranted = true;
      matchedWork.votes = entry.votes;
    }
    const coupon = {
      id: Date.now() + 1,
      name: `${entry.title} Top${rankedEntry.rank}真花奖励`,
      value: rankedEntry.rank === 1 ? 129.9 : 99.9,
      expireAt: "客服确认后寄出",
      status: "待寄送",
      type: "real-flower",
      source: "garden-ranking",
    };
    state.exchangeCoupons.unshift(coupon);
    state.memberOps.careHistory.unshift({
      id: Date.now() + 2,
      title: "花园榜单真花奖励",
      detail: `${entry.title} 排名 Top${rankedEntry.rank}，已进入真花履约`,
      createdAt: "刚刚",
    });
    this.addRewardDrop("榜单真花奖励", `${entry.title} 获得 Top${rankedEntry.rank} 真花候选奖励`, "real");
    this.addOperationLog("花园榜单派奖", `${entry.title} Top${rankedEntry.rank} 已发放待寄送真花奖励`, "garden");
    this.saveState();
    return { success: true, entry, coupon };
  },

  getTodayKey() {
    const date = new Date();
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  },

  getCurrentSeed() {
    const state = this.getState();
    const currentFlower = state.flowerbed.currentFlower;
    return state.flowerSeeds.find((seed) => seed.id === currentFlower.seedId);
  },

  getSeedById(seedId) {
    return this.getState().flowerSeeds.find((seed) => seed.id === seedId);
  },

  getRareLotteryPool() {
    const state = this.getState();
    const config = state.admin.rareLottery || {};
    const featuredIds = Array.isArray(config.featuredSeedIds) ? config.featuredSeedIds : [];
    const toggles = config.seedToggles || {};
    return state.flowerSeeds
      .filter((seed) => this.isImportedSeed(seed) && (!featuredIds.length || featuredIds.includes(seed.id)))
      .map((seed) => {
        const active = toggles[seed.id] !== false;
        return {
          ...seed,
          active,
          weight: Number(seed.lotteryWeight) || 1,
          sprite: `/images/pixel/flower-${seed.icon}-5.png`,
          animationClass: this.getSeedAnimationClass(seed),
          bagQuantity: this.getSeedBagItem(seed.id).quantity,
          gardenQuantity: this.getDisplayGardenInventoryItem(seed.id).quantity,
        };
      });
  },

  getRareLotterySnapshot() {
    const state = this.getState();
    const config = state.admin.rareLottery || {};
    const record = state.greenhouse.rareLottery || {};
    const today = this.getTodayKey();
    const pityAfterDays = Math.max(1, Number(config.pityAfterDays) || 4);
    const dailyRate = Math.max(0, Math.min(100, Number(config.dailyRate) || 0));
    const pityActive = Number(record.streakMisses || 0) >= pityAfterDays - 1;
    const effectiveRate = config.enabled === false ? 0 : (pityActive ? 100 : dailyRate);
    return {
      enabled: config.enabled !== false,
      today,
      canDrawToday: record.lastDrawDate !== today,
      dailyRate,
      effectiveRate,
      pityAfterDays,
      pityActive,
      streakMisses: record.streakMisses || 0,
      totalDraws: record.totalDraws || 0,
      totalWins: record.totalWins || 0,
      lastDrawDate: record.lastDrawDate || "",
      lastResult: record.lastResult || null,
      pool: this.getRareLotteryPool(),
    };
  },

  pickRareLotterySeed(pool) {
    const activePool = pool.filter((seed) => seed.active);
    if (!activePool.length) return null;
    const totalWeight = activePool.reduce((sum, seed) => sum + seed.weight, 0);
    let cursor = Math.random() * totalWeight;
    return activePool.find((seed) => {
      cursor -= seed.weight;
      return cursor <= 0;
    }) || activePool[0];
  },

  drawDailyRareFlower(force = false) {
    const state = this.getState();
    const config = state.admin.rareLottery || {};
    const snapshot = this.getRareLotterySnapshot();
    if (config.enabled === false && !force) {
      return { blocked: true, message: "进口稀有池已关闭", snapshot };
    }
    if (!force && !snapshot.canDrawToday) {
      return { blocked: true, message: "今天已经抽过进口花材", snapshot };
    }
    const pool = snapshot.pool.filter((seed) => seed.active);
    if (!pool.length) {
      return { blocked: true, message: "进口稀有池没有启用花材", snapshot };
    }
    const record = state.greenhouse.rareLottery;
    const today = this.getTodayKey();
    const pityAfterDays = Math.max(1, Number(config.pityAfterDays) || 4);
    const dailyRate = Math.max(0, Math.min(100, Number(config.dailyRate) || 0));
    const pityActive = Number(record.streakMisses || 0) >= pityAfterDays - 1;
    const effectiveRate = force ? 100 : (pityActive ? 100 : dailyRate);
    const won = Math.random() * 100 < effectiveRate;
    const result = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      date: today,
      won,
      force,
      rate: effectiveRate,
      pityActive,
      seedId: 0,
      seedName: "",
      sprite: "",
      animationClass: "",
      message: "",
    };
    if (!force) {
      record.lastDrawDate = today;
    }
    record.totalDraws += 1;
    if (won) {
      const picked = this.pickRareLotterySeed(pool);
      result.seedId = picked.id;
      result.seedName = picked.name;
      result.seed = picked;
      result.sprite = picked.sprite;
      result.animationClass = picked.animationClass;
      result.message = `抽中进口稀有花材：${picked.name}`;
      record.totalWins += 1;
      record.streakMisses = 0;
      this.addSeedToBag(picked.id, 1, force ? "管理员测试发放" : "每日开园抽取");
      this.addDisplayFlowerInventory(picked.id, 1, force ? "管理员测试发放" : "每日开园抽取");
      this.addGreenhouseXp(22, `发现进口稀有${picked.name}`);
      this.addOperationLog(force ? "进口花材测试发放" : "进口花材抽中", `${state.user.nickname} 获得 ${picked.name}，已入种子袋和我的花园库存`, "imported");
    } else {
      record.streakMisses += 1;
      state.user.points += 8;
      result.message = `今日未抽中，已补偿 8 积分，连续打开 ${record.streakMisses}/${pityAfterDays}`;
      this.addRewardDrop("进口花材擦肩", result.message, "imported");
    }
    record.lastResult = result;
    state.greenhouse.lastActionText = result.message;
    this.refreshGreenhouseAchievements();
    this.saveState();
    return { success: true, result, snapshot: this.getRareLotterySnapshot() };
  },

  getSeedBagItem(seedId) {
    const state = this.getState();
    let item = state.greenhouse.seedBag.find((seedItem) => seedItem.seedId === seedId);
    if (!item) {
      item = { seedId, quantity: 0 };
      state.greenhouse.seedBag.push(item);
    }
    return item;
  },

  addRewardDrop(title, detail, tone = "seed") {
    const state = this.getState();
    state.greenhouse.rewardDrops.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      title,
      detail,
      tone,
    });
    state.greenhouse.rewardDrops = state.greenhouse.rewardDrops.slice(0, 8);
  },

  addSeedToBag(seedId, quantity, reason) {
    const state = this.getState();
    const seed = this.getSeedById(seedId);
    if (!seed || quantity <= 0) return false;
    const item = this.getSeedBagItem(seedId);
    item.quantity += quantity;
    if (this.isPremiumSeed(seed)) {
      state.greenhouse.rareSeedCount += quantity;
    }
    this.addRewardDrop("获得花种", `${reason}：${seed.name}种子 x${quantity}`, seed.rarity);
    this.refreshGreenhouseAchievements();
    return { seed, quantity };
  },

  spendGreenhouseEnergy(value, reason) {
    const state = this.getState();
    const greenhouse = state.greenhouse;
    if (greenhouse.energy < value) return false;
    greenhouse.energy -= value;
    greenhouse.lastActionText = `${reason}，活力 -${value}`;
    return true;
  },

  restoreGreenhouseEnergy(value, reason) {
    const state = this.getState();
    const greenhouse = state.greenhouse;
    greenhouse.energy = Math.min(greenhouse.maxEnergy, greenhouse.energy + value);
    greenhouse.lastActionText = `${reason}，活力 +${value}`;
    return greenhouse.energy;
  },

  getPlayableSeeds() {
    const state = this.getState();
    const currentLevel = this.getGreenhouseLevelByXp(state.greenhouse.xp);
    return state.flowerSeeds.map((seed) => {
      const bagItem = this.getSeedBagItem(seed.id);
      const unlocked = currentLevel.level >= seed.unlockLevel || bagItem.quantity > 0;
      return {
        ...seed,
        quantity: bagItem.quantity,
        unlocked,
        lockedText: unlocked ? "" : `Lv.${seed.unlockLevel} 解锁`,
        canPlant: unlocked && bagItem.quantity > 0,
        animationClass: this.getSeedAnimationClass(seed),
      };
    });
  },

  getHarvestDropSeed(seedId) {
    const state = this.getState();
    const currentSeed = this.getSeedById(seedId);
    if (!currentSeed) return null;
    const currentLevel = this.getGreenhouseLevelByXp(state.greenhouse.xp);
    const candidates = state.flowerSeeds.filter((seed) => seed.unlockLevel <= currentLevel.level + 1);
    const nextSeed = candidates.find((seed) => seed.id === seedId + 1);
    if (this.isImportedSeed(currentSeed)) return null;
    if (currentSeed.rarity === "common") return nextSeed || currentSeed;
    if (currentSeed.rarity === "fine") return nextSeed || state.flowerSeeds[0];
    if (currentSeed.rarity === "rare") return currentSeed;
    return state.flowerSeeds.find((seed) => seed.rarity === "rare") || currentSeed;
  },

  getOrderRewardSeed(totalAmount) {
    const state = this.getState();
    if (totalAmount >= 300) {
      return state.flowerSeeds.find((seed) => seed.rarity === "rare") || state.flowerSeeds[2];
    }
    if (totalAmount >= 180) {
      return state.flowerSeeds.find((seed) => seed.rarity === "fine") || state.flowerSeeds[1];
    }
    return state.flowerSeeds[0];
  },

  getExchangeCenter() {
    const state = this.getState();
    return state.exchangeCoupons.map((coupon) => {
      const seed = coupon.seedId ? this.getSeedById(coupon.seedId) : null;
      const product = coupon.linkedProductId ? state.products.find((item) => item.id === coupon.linkedProductId) : null;
      return {
        ...coupon,
        seed,
        product,
        canRedeemRealFlower: coupon.status === "未使用" && (coupon.type === "real-flower" || coupon.value >= 79.9),
        canUpgradePurchase: coupon.status === "未使用" && product,
        actionText: coupon.status !== "未使用" ? coupon.status : (coupon.type === "real-flower" || coupon.value >= 79.9 ? "申请寄真花" : "加购真花"),
      };
    });
  },

  redeemRealFlower(couponId) {
    const state = this.getState();
    const coupon = state.exchangeCoupons.find((item) => item.id === couponId);
    if (!coupon || coupon.status !== "未使用") return false;
    if (!(coupon.type === "real-flower" || coupon.value >= 79.9)) {
      return { blocked: true, message: "这张花券适合加购真实花束，稀有花券才能申请寄真花" };
    }
    const seed = coupon.seedId ? this.getSeedById(coupon.seedId) : null;
    coupon.status = "待寄送";
    coupon.redeemedAt = "刚刚";
    state.greenhouse.realRedemptionCount += 1;
    state.memberOps.careHistory.unshift({
      id: Date.now(),
      title: "真花兑换申请",
      detail: `${coupon.name} 已进入人工履约，客服将确认地址`,
      createdAt: "刚刚",
    });
    this.addGreenhouseXp(28, `申请寄送${seed ? seed.name : "真花"}`);
    this.addRewardDrop("真花待寄出", `${coupon.name} 已提交，后续接企业微信客服确认地址`, "real");
    this.addOperationLog("真花兑换申请", `${state.user.nickname} 申请寄送 ${coupon.name}`, "order");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return { success: true, coupon };
  },

  upgradeCouponToPurchase(couponId) {
    const state = this.getState();
    const coupon = state.exchangeCoupons.find((item) => item.id === couponId);
    if (!coupon || coupon.status !== "未使用" || !coupon.linkedProductId) return false;
    const product = state.products.find((item) => item.id === coupon.linkedProductId);
    if (!product) return false;
    const cartResult = this.addToCart(product, 1);
    if (!cartResult || cartResult.blocked) {
      return { blocked: true, message: cartResult && cartResult.message ? cartResult.message : "对应真花暂不可购买" };
    }
    coupon.status = "已用于加购";
    coupon.usedAt = "刚刚";
    this.addRewardDrop("花券已加购", `${coupon.name} 已转入真实花束订单`, "coupon");
    this.addOperationLog("花券引导加购", `${coupon.name} 转化为 ${product.name} 加购`, "order");
    this.saveState();
    return { success: true, product, coupon };
  },

  getPlotById(plotId) {
    return this.getState().flowerbed.plots.find((plot) => plot.id === plotId);
  },

  getPlotStage(plot) {
    if (!plot || plot.status === "empty" || plot.status === "locked" || !plot.seedId) return 0;
    const seed = this.getSeedById(plot.seedId);
    if (!seed) return 0;
    const progress = Math.min(100, Math.round((plot.growthValue / seed.totalGrowth) * 100));
    return progress >= 100 ? 5 : Math.max(1, Math.ceil(progress / 20));
  },

  getPlotWarningTags(plot) {
    const tags = [];
    if (!plot || plot.status === "empty" || plot.status === "locked") return tags;
    if (plot.dead) {
      tags.push("枯死");
      return tags;
    }
    if (plot.withered) tags.push("枯萎");
    if ((plot.waterLevel || 0) <= 25) tags.push("缺水");
    if ((plot.nutritionLevel || 0) <= 25) tags.push("缺肥");
    if ((plot.pestLevel || 0) >= 55) tags.push("虫害");
    if ((plot.soilQuality || 0) <= 30) tags.push("土壤差");
    if ((plot.potLevel || 1) <= 1 && (plot.health || 0) <= 42) tags.push("盆拥挤");
    return tags.slice(0, 3);
  },

  getPlotMood(plot) {
    if (!plot || plot.status === "locked") return "等待扩建";
    if (!plot || plot.status === "empty") return "待播种";
    if (plot.dead) return "花枯死了";
    if (plot.withered) return "濒危抢救中";
    if ((plot.pestLevel || 0) >= 55) return "虫在啃叶";
    if ((plot.waterLevel || 0) <= 25) return "渴到发蔫";
    if ((plot.nutritionLevel || 0) <= 25) return "长得很慢";
    if (plot.status === "mature") return "盛开待收获";
    return "状态稳定";
  },

  getPlotStageHint(stage, status) {
    if (status === "locked") return "锁定";
    if (status === "empty") return "待播种";
    if (status === "dead") return "枯萎";
    if (status === "withered") return "抢救";
    if (status === "mature") return "盛放";
    return ["埋种", "破土", "长叶", "结苞", "初开"][Math.max(0, stage - 1)] || "生长";
  },

  getPlotStageName(stage, status) {
    if (status === "locked") return "未解锁地块";
    if (status === "empty") return "空地";
    if (status === "dead") return "枯死";
    if (status === "withered") return "濒危抢救";
    if (status === "mature") return "盛放可收获";
    return ["种子入土", "嫩芽破土", "长叶蓄力", "花苞待开", "初花绽放"][Math.max(0, stage - 1)] || "种子入土";
  },

  getCareValueText(value) {
    return `${Math.max(0, Math.round(Number(value) || 0))}%`;
  },

  applyDailyPlotDecay(plot) {
    if (!plot || !plot.seedId || plot.status === "empty" || plot.status === "locked" || plot.status === "mature") {
      return { changed: false };
    }
    const seed = this.getSeedById(plot.seedId);
    if (!seed) return { changed: false };
    const before = JSON.stringify(plot);
    plot.waterLevel = this.clampStat((plot.waterLevel || 0) - 18);
    plot.nutritionLevel = this.clampStat((plot.nutritionLevel || 0) - 10);
    plot.pestLevel = this.clampStat((plot.pestLevel || 0) + 16);
    plot.soilQuality = this.clampStat((plot.soilQuality || 0) - 8);
    plot.neglectedDays = Math.max(0, Number(plot.neglectedDays) || 0) + 1;
    const neglected = plot.waterLevel <= 20 || plot.pestLevel >= 60;
    if (neglected) {
      plot.health = this.clampStat((plot.health || 0) - 22);
    } else if (plot.nutritionLevel <= 20 || plot.soilQuality <= 25) {
      plot.health = this.clampStat((plot.health || 0) - 10);
    } else {
      plot.health = this.clampStat((plot.health || 0) - 3);
    }
    if (plot.dead) {
      plot.status = "dead";
    } else if (plot.health <= 0 || plot.neglectedDays >= 4 && plot.pestLevel >= 80) {
      plot.dead = true;
      plot.withered = false;
      plot.status = "dead";
      plot.lastAction = `${seed.name} 因连续疏于照料枯死`;
    } else if (plot.health <= 30 || plot.waterLevel <= 12) {
      plot.withered = true;
      plot.status = "withered";
      plot.lastAction = `${seed.name} 已经发蔫，快抢救`;
    } else {
      const baseGrowth = Math.max(2, Math.round(seed.dailyGrowth * 0.3));
      const qualityBoost = Math.round(((plot.soilQuality || 0) + (plot.nutritionLevel || 0)) / 40);
      const pestPenalty = (plot.pestLevel || 0) >= 50 ? 2 : 0;
      plot.growthValue = Math.min(seed.totalGrowth, (plot.growthValue || 0) + Math.max(0, baseGrowth + qualityBoost - pestPenalty));
      plot.status = plot.growthValue >= seed.totalGrowth ? "mature" : "growing";
      plot.lastAction = `${seed.name} 夜间自然生长`;
      plot.withered = false;
    }
    plot.wet = plot.waterLevel >= 45;
    return { changed: before !== JSON.stringify(plot) };
  },

  decayFlowerbedIfNeeded() {
    const state = this.getState();
    const today = this.getTodayKey();
    if (state.flowerbed.lastCareDecayDate === today) return false;
    let changed = false;
    let deadCount = 0;
    let witheredCount = 0;
    state.flowerbed.plots.forEach((plot) => {
      const result = this.applyDailyPlotDecay(plot);
      if (result.changed) changed = true;
    });
    if (changed) {
      deadCount = state.flowerbed.plots.filter((plot) => plot.dead).length;
      witheredCount = state.flowerbed.plots.filter((plot) => plot.withered).length;
      state.greenhouse.witheredCount = deadCount + witheredCount;
      state.greenhouse.lastActionText = deadCount
        ? `今天有 ${deadCount} 盆花枯死，快回来照看花田`
        : witheredCount
          ? `今天有 ${witheredCount} 盆花发蔫，快补救`
          : "花田已结算新的一天";
    }
    state.flowerbed.lastCareDecayDate = today;
    if (changed) {
      this.addTradeLog("花田跨日结算", state.greenhouse.lastActionText, deadCount ? "danger" : "care");
      this.saveState();
    } else {
      this.saveState();
    }
    return changed;
  },

  getGardenSnapshot() {
    this.decayFlowerbedIfNeeded();
    const state = this.getState();
    const selectedPlot = this.getPlotById(state.flowerbed.selectedPlotId) || state.flowerbed.plots[0];
    const plots = state.flowerbed.plots.map((plot) => {
      const locked = plot.status === "locked" || !this.isPlotUnlockedInState(state, plot.id);
      if (locked) {
        const unlock = this.getPlotUnlockStatus(state, plot.id);
        return {
          ...plot,
          locked: true,
          seed: null,
          progress: 0,
          stage: 0,
          warnings: [],
          warningText: unlock.blockedText,
          careMeters: [],
          healthProgress: 0,
          healthText: "0%",
          moodText: "等待扩建",
          canCare: false,
          canClear: false,
          canUnlock: unlock.canUnlock,
          unlockTitle: unlock.unlockTitle,
          unlockText: unlock.unlockText,
          unlockCostText: unlock.unlockCostText,
          unlockBlockedText: unlock.blockedText,
          statusClass: "plot-locked",
          statusText: "未解锁",
          displayName: unlock.unlockTitle,
          stageName: unlock.unlockTitle,
          stageHint: "锁定",
          stageClass: "plot-stage-0",
          rarityClass: "",
          imported: false,
          thirsty: false,
          hungry: false,
          hasPest: false,
          soilWeak: false,
          sprite: "/images/pixel/plot-empty.png",
          animationClass: "",
        };
      }
      const seed = plot.seedId ? this.getSeedById(plot.seedId) : null;
      const progress = seed ? Math.min(100, Math.round((plot.growthValue / seed.totalGrowth) * 100)) : 0;
      const stage = this.getPlotStage(plot);
      const warnings = this.getPlotWarningTags(plot);
      const health = this.clampStat(plot.health);
      const thirsty = Boolean(seed && (plot.waterLevel || 0) <= 25);
      const hungry = Boolean(seed && (plot.nutritionLevel || 0) <= 25);
      const hasPest = Boolean(seed && (plot.pestLevel || 0) >= 55);
      const soilWeak = Boolean(seed && (plot.soilQuality || 0) <= 30);
      const imported = Boolean(seed && this.isImportedSeed(seed));
      const careMeters = [
        { key: "water", label: "水", value: this.getCareValueText(plot.waterLevel), progress: this.clampStat(plot.waterLevel), tone: (plot.waterLevel || 0) <= 25 ? "danger" : "good" },
        { key: "nutrition", label: "肥", value: this.getCareValueText(plot.nutritionLevel), progress: this.clampStat(plot.nutritionLevel), tone: (plot.nutritionLevel || 0) <= 25 ? "danger" : "good" },
        { key: "pest", label: "虫", value: this.getCareValueText(100 - (plot.pestLevel || 0)), progress: this.clampStat(100 - (plot.pestLevel || 0)), tone: (plot.pestLevel || 0) >= 55 ? "danger" : "good" },
        { key: "soil", label: "土", value: this.getCareValueText(plot.soilQuality), progress: this.clampStat(plot.soilQuality), tone: (plot.soilQuality || 0) <= 30 ? "danger" : "good" },
      ];
      return {
        ...plot,
        seed,
        progress,
        stage,
        warnings,
        warningText: warnings.length ? warnings.join(" / ") : this.getPlotMood(plot),
        careMeters,
        healthProgress: health,
        healthText: `${Math.round(health)}%`,
        moodText: this.getPlotMood(plot),
        canCare: plot.status === "growing" || plot.status === "withered",
        canClear: plot.status === "dead",
        statusClass: plot.status === "dead" ? "plot-dead" : plot.status === "withered" ? "plot-withered" : plot.status === "mature" ? "plot-mature" : "plot-growing",
        statusText: plot.status === "empty" ? "待播种" : plot.status === "dead" ? "已枯死" : plot.status === "withered" ? "抢救中" : plot.status === "mature" ? "可收获" : `${progress}%`,
        displayName: seed ? seed.name : "空地",
        stageName: this.getPlotStageName(stage, plot.status),
        stageHint: this.getPlotStageHint(stage, plot.status),
        stageClass: `plot-stage-${stage || 0}`,
        rarityClass: seed ? `plot-rarity-${seed.rarity}` : "",
        imported,
        thirsty,
        hungry,
        hasPest,
        soilWeak,
        sprite: plot.status === "empty" || plot.status === "dead"
          ? `/images/pixel/${plot.wet ? "plot-wet" : "plot-empty"}.png`
          : `/images/pixel/flower-${seed.icon}-${this.getPlotStage(plot)}.png`,
        animationClass: this.getSeedAnimationClass(seed),
      };
    });
    const enrichedSelectedPlot = plots.find((plot) => plot.id === selectedPlot.id) || plots[0];
    const selectedSeed = enrichedSelectedPlot && enrichedSelectedPlot.seedId ? this.getSeedById(enrichedSelectedPlot.seedId) : null;
    const selectedProgress = selectedSeed ? Math.min(100, Math.round((enrichedSelectedPlot.growthValue / selectedSeed.totalGrowth) * 100)) : 0;
    const matureCount = plots.filter((plot) => plot.status === "mature").length;
    const activeCount = plots.filter((plot) => plot.status !== "empty" && !plot.locked).length;
    const playableSeeds = this.getPlayableSeeds();
    return {
      plots,
      selectedPlot: enrichedSelectedPlot,
      selectedSeed,
      selectedProgress,
      matureCount,
      activeCount,
      playableSeeds,
      rareLottery: this.getRareLotterySnapshot(),
    };
  },

  selectPlot(plotId) {
    const state = this.getState();
    if (!this.getPlotById(plotId)) return false;
    state.flowerbed.selectedPlotId = plotId;
    this.saveState();
    return this.getGardenSnapshot();
  },

  getGreenhouseLevelByXp(xp) {
    const levels = this.getState().greenhouse.levels;
    return [...levels].reverse().find((level) => xp >= level.xp) || levels[0];
  },

  addGreenhouseXp(value, reason) {
    const state = this.getState();
    const greenhouse = state.greenhouse;
    const beforeLevel = greenhouse.level;
    greenhouse.xp += value;
    greenhouse.totalXp += value;
    const currentLevel = this.getGreenhouseLevelByXp(greenhouse.xp);
    greenhouse.level = currentLevel.level;
    greenhouse.lastActionText = `${reason}，温室经验 +${value}`;
    if (currentLevel.level > beforeLevel) {
      this.addOperationLog("温室升级", `升级到 ${currentLevel.name}，${currentLevel.perk}`, "garden");
    }
    return {
      gained: value,
      levelUp: currentLevel.level > beforeLevel,
      level: currentLevel,
    };
  },

  getCommissionProgressValue(commission) {
    const state = this.getState();
    const garden = this.getGardenSnapshot();
    const valueMap = {
      water: state.greenhouse.dailyWaterCount,
      harvest: state.greenhouse.dailyHarvestCount,
      activePlots: garden.activeCount,
      plant: state.greenhouse.dailyPlantCount,
      market: state.greenhouse.dailyMarketCount,
      care: state.greenhouse.dailyCareCount,
      sell: state.greenhouse.dailySellCount,
      social: (state.social.dailyHelpCount || 0) + (state.social.dailyStealCount || 0) + (state.social.dailyRevengeCount || 0) + (state.social.dailyInviteRewardClaimed ? 1 : 0),
    };
    return Math.min(commission.targetValue, valueMap[commission.target] || 0);
  },

  refreshGreenhouseAchievements() {
    const state = this.getState();
    const garden = this.getGardenSnapshot();
    const rules = {
      "first-plant": state.greenhouse.plantedCount >= 1,
      "first-harvest": state.greenhouse.harvestCount >= 1,
      "three-plots": garden.activeCount >= 3,
      "three-day": state.flowerbed.currentFlower.consecutiveDays >= 3,
      "first-order": state.orders.length >= 1 || state.greenhouse.orderCount >= 1,
      "rare-seed": state.greenhouse.rareSeedCount >= 1,
      "real-redemption": state.greenhouse.realRedemptionCount >= 1,
    };
    const unlocked = [];
    state.greenhouse.achievements.forEach((achievement) => {
      if (achievement.unlocked || !rules[achievement.id]) return;
      achievement.unlocked = true;
      achievement.unlockedAt = "刚刚";
      unlocked.push(achievement);
      this.addGreenhouseXp(achievement.rewardXp, `解锁成就「${achievement.title}」`);
    });
    return unlocked;
  },

  getGreenhouseSnapshot() {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const unlocked = this.refreshGreenhouseAchievements();
    this.decayFlowerbedIfNeeded();
    const state = this.getState();
    const greenhouse = state.greenhouse;
    const currentLevel = this.getGreenhouseLevelByXp(greenhouse.xp);
    const nextLevel = greenhouse.levels.find((level) => level.level === currentLevel.level + 1) || null;
    const levelBase = currentLevel.xp;
    const levelTarget = nextLevel ? nextLevel.xp : currentLevel.xp;
    const levelProgress = nextLevel
      ? Math.min(100, Math.round(((greenhouse.xp - levelBase) / Math.max(1, levelTarget - levelBase)) * 100))
      : 100;
    greenhouse.level = currentLevel.level;
    if (unlocked.length) {
      this.saveState();
    }
    return {
      level: currentLevel,
      nextLevel,
      levelProgress,
      xpText: nextLevel ? `${greenhouse.xp}/${nextLevel.xp}` : `${greenhouse.xp}`,
      lastActionText: greenhouse.lastActionText,
      energy: greenhouse.energy,
      maxEnergy: greenhouse.maxEnergy,
      flowerCoins: state.user.flowerCoins,
      coinName: state.economy.coinName,
      rateText: `${state.economy.coinToYuanRate}${state.economy.coinName} = ¥1`,
      streakDays: greenhouse.streakDays,
      seedBag: greenhouse.seedBag,
      rewardDrops: greenhouse.rewardDrops,
      redemptionRewards: state.redemptionRewards,
      achievements: greenhouse.achievements,
      unlockedAchievements: greenhouse.achievements.filter((achievement) => achievement.unlocked),
      rareLottery: this.getRareLotterySnapshot(),
      dailySeedGift: this.getDailySeedGiftSnapshot(),
      automationTools: this.getAutomationToolSnapshot(),
      careShop: this.getCareShopSnapshot(),
      nextPlotUnlock: this.getNextPlotUnlockSnapshot(state),
      unlockedPlotCount: (greenhouse.unlockedPlotIds || []).length,
      totalPlotCount: state.flowerbed.plots.length,
      lockedPlotCount: state.flowerbed.plots.length - ((greenhouse.unlockedPlotIds || []).length),
      economy: this.getMarketSnapshot(),
      commissions: greenhouse.commissions.map((commission) => {
        const current = this.getCommissionProgressValue(commission);
        return {
          ...commission,
          current,
          done: current >= commission.targetValue,
          progressText: `${current}/${commission.targetValue}`,
          rewardText: `+${commission.rewardPoints} 积分${commission.rewardCoins ? ` · +${commission.rewardCoins}${state.economy.coinName}` : ""} · ${commission.rewardItem ? `+${commission.rewardQty} 道具` : "温室经验"}`,
        };
      }),
    };
  },

  claimGreenhouseCommission(commissionId) {
    const state = this.getState();
    const commission = state.greenhouse.commissions.find((item) => item.id === commissionId);
    if (!commission || commission.claimed) return false;
    const current = this.getCommissionProgressValue(commission);
    if (current < commission.targetValue) return { blocked: true };
    commission.claimed = true;
    commission.claimedAt = "刚刚";
    state.user.points += commission.rewardPoints;
    if (commission.rewardCoins) {
      state.user.flowerCoins += commission.rewardCoins;
      this.addTradeLog("委托花晶币", `${commission.title} 奖励 ${commission.rewardCoins}${state.economy.coinName}`);
    }
    if (commission.rewardItem && state.user.items[commission.rewardItem] !== undefined) {
      state.user.items[commission.rewardItem] += commission.rewardQty;
    }
    this.addGreenhouseXp(14, `完成委托「${commission.title}」`);
    this.addOperationLog("温室委托完成", `${commission.title} 已领取奖励`, "garden");
    this.saveState();
    return { success: true, commission };
  },

  getFlowerProgress() {
    const state = this.getState();
    const currentFlower = state.flowerbed.currentFlower;
    const seed = this.getCurrentSeed();
    const progress = Math.min(100, Math.round((currentFlower.growthValue / seed.totalGrowth) * 100));
    const remainingGrowth = Math.max(0, seed.totalGrowth - currentFlower.growthValue);
    const remainingDays = Math.ceil(remainingGrowth / seed.dailyGrowth);
    const stage = progress >= 100 ? 5 : Math.max(1, Math.ceil(progress / 20));
    return {
      seed,
      progress,
      remainingGrowth,
      remainingDays,
      stage,
      currentFlower,
    };
  },

  addFlowerGrowth(value) {
    const state = this.getState();
    const currentFlower = state.flowerbed.currentFlower;
    const seed = this.getCurrentSeed();
    currentFlower.growthValue = Math.min(seed.totalGrowth, currentFlower.growthValue + value);
    this.saveState();
    return this.getFlowerProgress();
  },

  resetDailyFlowerTasksIfNeeded() {
    const state = this.getState();
    const currentFlower = state.flowerbed.currentFlower;
    const today = this.getTodayKey();
    if (currentFlower.lastTaskResetDate === today) return;
    currentFlower.todayChecked = currentFlower.lastCheckinDate === today;
    currentFlower.todayTaskBoost = 0;
    currentFlower.lastTaskResetDate = today;
    currentFlower.tasks = currentFlower.tasks.map((task) => ({
      ...task,
      completed: false,
    }));
    this.saveState();
  },

  resetDailyGreenhouseCommissionsIfNeeded() {
    const state = this.getState();
    const greenhouse = state.greenhouse;
    const today = this.getTodayKey();
    if (greenhouse.lastCommissionResetDate === today) return;
    greenhouse.lastCommissionResetDate = today;
    greenhouse.dailyPlantCount = 0;
    greenhouse.dailyWaterCount = 0;
    greenhouse.dailyHarvestCount = 0;
    greenhouse.dailyMarketCount = 0;
    greenhouse.dailyCareCount = 0;
    greenhouse.dailySellCount = 0;
    greenhouse.commissions = greenhouse.commissions.map((commission) => ({
      ...commission,
      claimed: false,
      claimedAt: "",
    }));
    this.saveState();
  },

  prepareGardenDailyState() {
    this.resetDailyFlowerTasksIfNeeded();
    this.resetDailyGreenhouseCommissionsIfNeeded();
    this.resetDailySocialIfNeeded();
    this.resetDailyAdventureIfNeeded();
    this.resetDailyVisitorsIfNeeded();
    this.decayFlowerbedIfNeeded();
    this.runAutomationToolsIfNeeded();
  },

  checkinFlower() {
    this.resetDailyFlowerTasksIfNeeded();
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const currentFlower = state.flowerbed.currentFlower;
    const today = this.getTodayKey();
    if (currentFlower.todayChecked || currentFlower.lastCheckinDate === today) return false;
    currentFlower.todayChecked = true;
    currentFlower.lastCheckinDate = today;
    currentFlower.consecutiveDays += 1;
    state.greenhouse.streakDays = currentFlower.consecutiveDays;
    state.user.points += 10;
    this.restoreGreenhouseEnergy(3, "今日回到花园");
    let earned = 10;
    if (currentFlower.consecutiveDays > 0 && currentFlower.consecutiveDays % 7 === 0) {
      earned += 10;
      state.user.items.sunshine += 1;
    }
    this.addFlowerGrowth(earned);
    const seedGiftResult = this.claimDailySeedGift();
    this.addGreenhouseXp(8, "完成今日打卡");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return {
      earned,
      seedGift: seedGiftResult && seedGiftResult.result ? seedGiftResult.result : null,
      progress: this.getFlowerProgress(),
    };
  },

  completeFlowerTask(taskId) {
    this.resetDailyFlowerTasksIfNeeded();
    const state = this.getState();
    const currentFlower = state.flowerbed.currentFlower;
    const seed = this.getCurrentSeed();
    const task = currentFlower.tasks.find((item) => item.id === taskId);
    if (!task || task.completed || currentFlower.todayTaskBoost >= seed.taskBoostLimit) return false;
    task.completed = true;
    const reward = Math.min(task.rewardGrowth, seed.taskBoostLimit - currentFlower.todayTaskBoost);
    currentFlower.todayTaskBoost += reward;
    this.addFlowerGrowth(reward);
    this.addGreenhouseXp(4, `完成任务「${task.name}」`);
    this.refreshGreenhouseAchievements();
    this.saveState();
    return {
      earned: reward,
      progress: this.getFlowerProgress(),
    };
  },

  useFlowerItem(itemType) {
    const state = this.getState();
    const valueMap = {
      sunshine: 5,
      water: 10,
      fertilizer: 20,
    };
    if (!state.user.items[itemType] || !valueMap[itemType]) return false;
    state.user.items[itemType] -= 1;
    this.addFlowerGrowth(valueMap[itemType]);
    this.addGreenhouseXp(itemType === "fertilizer" ? 5 : 3, `使用${itemType === "sunshine" ? "阳光" : itemType === "water" ? "浇水壶" : "肥料"}`);
    this.saveState();
    return {
      earned: valueMap[itemType],
      progress: this.getFlowerProgress(),
    };
  },

  catchPests(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot || !plot.seedId || state.user.items.bugSpray <= 0) {
      return { blocked: true, message: "没有可用除虫剂" };
    }
    if (plot.dead) return { blocked: true, message: "枯死地块需要先清理" };
    if (!this.spendGreenhouseEnergy(1, "给花田除虫")) return { blocked: true, message: "温室活力不足" };
    state.user.items.bugSpray -= 1;
    plot.pestLevel = this.clampStat((plot.pestLevel || 0) - 48);
    plot.health = this.clampStat((plot.health || 0) + 10);
    plot.withered = false;
    plot.dead = false;
    plot.status = plot.growthValue >= this.getSeedById(plot.seedId).totalGrowth ? "mature" : "growing";
    plot.lastAction = "已除虫";
    plot.lastCareDate = this.getTodayKey();
    plot.careStreak = (plot.careStreak || 0) + 1;
    plot.neglectedDays = 0;
    state.greenhouse.pestCareCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(7, "地块除虫");
    this.addRewardDrop("除虫完成", `${this.getSeedById(plot.seedId).name} 清掉了虫害`, "care");
    this.saveState();
    return { success: true, plot, snapshot: this.getGardenSnapshot() };
  },

  handCatchPests(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot || !plot.seedId) {
      return { blocked: true, message: "先选有花的地块" };
    }
    if (plot.dead) return { blocked: true, message: "枯死地块需要先清理" };
    if ((plot.pestLevel || 0) <= 0) return { blocked: true, message: "这块地暂时没有虫害" };
    if (!this.spendGreenhouseEnergy(1, "手动抓虫")) return { blocked: true, message: "温室活力不足" };
    const seed = this.getSeedById(plot.seedId);
    plot.pestLevel = this.clampStat((plot.pestLevel || 0) - 22);
    plot.health = this.clampStat((plot.health || 0) + 4);
    plot.withered = false;
    plot.dead = false;
    plot.status = plot.growthValue >= seed.totalGrowth ? "mature" : "growing";
    plot.lastAction = "手动抓虫";
    plot.lastCareDate = this.getTodayKey();
    plot.careStreak = (plot.careStreak || 0) + 1;
    plot.neglectedDays = 0;
    state.greenhouse.pestCareCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(4, "手动抓虫");
    this.addRewardDrop("手动抓虫", `${seed.name} 虫害下降，不花币但要自己回来照料`, "care");
    this.addOperationLog("手动抓虫", `${seed.name} 在 ${plot.id} 号地虫害 -22`, "garden");
    this.saveState();
    return { success: true, plot, snapshot: this.getGardenSnapshot() };
  },

  changeSoil(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot || !plot.seedId || state.user.items.soil <= 0) {
      return { blocked: true, message: "没有新土可换" };
    }
    if (plot.dead) return { blocked: true, message: "枯死地块需要先清理" };
    if (!this.spendGreenhouseEnergy(2, "给花田换土")) return { blocked: true, message: "温室活力不足" };
    state.user.items.soil -= 1;
    plot.soilQuality = this.clampStat((plot.soilQuality || 0) + 52);
    plot.nutritionLevel = this.clampStat((plot.nutritionLevel || 0) + 18);
    plot.health = this.clampStat((plot.health || 0) + 12);
    plot.withered = false;
    plot.lastAction = "已换土";
    plot.lastCareDate = this.getTodayKey();
    plot.careStreak = (plot.careStreak || 0) + 1;
    plot.neglectedDays = 0;
    state.greenhouse.soilCareCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(9, "地块换土");
    this.addRewardDrop("土壤翻新", `${this.getSeedById(plot.seedId).name} 的根系环境变好了`, "care");
    this.saveState();
    return { success: true, plot, snapshot: this.getGardenSnapshot() };
  },

  repotPlot(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot || !plot.seedId || state.user.items.pot <= 0) {
      return { blocked: true, message: "没有空花盆了" };
    }
    if (plot.dead) return { blocked: true, message: "枯死地块需要先清理" };
    if (!this.spendGreenhouseEnergy(2, "给花田换盆")) return { blocked: true, message: "温室活力不足" };
    state.user.items.pot -= 1;
    plot.potLevel = Math.max(1, Math.min(3, (plot.potLevel || 1) + 1));
    plot.health = this.clampStat((plot.health || 0) + 15);
    plot.waterLevel = this.clampStat((plot.waterLevel || 0) + 8);
    plot.withered = false;
    plot.lastAction = "已换盆";
    plot.lastCareDate = this.getTodayKey();
    plot.careStreak = (plot.careStreak || 0) + 1;
    plot.neglectedDays = 0;
    state.greenhouse.repotCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(10, "地块换盆");
    this.addRewardDrop("花盆升级", `${this.getSeedById(plot.seedId).name} 获得更大花盆`, "care");
    this.saveState();
    return { success: true, plot, snapshot: this.getGardenSnapshot() };
  },

  clearDeadPlot(plotId) {
    const plot = this.getPlotById(plotId);
    if (!plot || !plot.dead) return { blocked: true, message: "这块地还没死透" };
    plot.status = "empty";
    plot.seedId = null;
    plot.growthValue = 0;
    plot.wet = false;
    plot.waterLevel = 0;
    plot.nutritionLevel = 0;
    plot.pestLevel = 0;
    plot.soilQuality = 0;
    plot.health = 0;
    plot.careStreak = 0;
    plot.neglectedDays = 0;
    plot.withered = false;
    plot.dead = false;
    plot.lastAction = "清理完毕，可重新播种";
    this.addOperationLog("清理枯死地块", `${plotId} 号地块已清空`, "garden");
    this.saveState();
    return { success: true, snapshot: this.getGardenSnapshot() };
  },

  plantSeed(plotId, seedId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    const seed = this.getSeedById(seedId);
    if (!plot || !seed) return false;
    if (plot.status === "locked" || !this.isPlotUnlockedInState(state, plot.id)) {
      return { blocked: true, message: "这块地还未解锁，先升级温室并攒花晶币扩地" };
    }
    if (plot.status !== "empty") return false;
    const bagItem = this.getSeedBagItem(seedId);
    if (!bagItem.quantity) return { blocked: true, message: "种子不足，去完成委托或下单可获得" };
    if (state.user.points < seed.pointsCost) return { blocked: true, message: `积分不足，播种${seed.name}需要 ${seed.pointsCost} 积分` };
    if (!this.spendGreenhouseEnergy(2, `种下${seed.name}`)) return { blocked: true, message: "温室活力不足，先完成任务或购买真花补充" };
    state.user.points -= seed.pointsCost;
    bagItem.quantity -= 1;
    plot.status = "growing";
    plot.seedId = seed.id;
    plot.growthValue = 0;
    plot.wet = true;
    plot.waterLevel = 56;
    plot.nutritionLevel = 42;
    plot.pestLevel = 0;
    plot.soilQuality = 68;
    plot.potLevel = plot.potLevel || 1;
    plot.health = 88;
    plot.careStreak = 1;
    plot.neglectedDays = 0;
    plot.lastCareDate = this.getTodayKey();
    plot.withered = false;
    plot.dead = false;
    plot.lastAction = `播下${seed.name}`;
    state.flowerbed.selectedPlotId = plot.id;
    state.greenhouse.plantedCount += 1;
    state.greenhouse.dailyPlantCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(10, `种下${seed.name}`);
    this.addOperationLog("花田播种", `${seed.name} 已种入 ${plot.id} 号地块`, "garden");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return {
      plot,
      seed,
      snapshot: this.getGardenSnapshot(),
    };
  },

  harvestCurrentFlower() {
    const state = this.getState();
    const progress = this.getFlowerProgress();
    if (progress.progress < 100) return false;
    state.exchangeCoupons.unshift({
      id: Date.now(),
      name: `${progress.seed.name}兑换券`,
      value: progress.seed.exchangeValue,
      expireAt: "30 天后过期",
      status: "未使用",
      seedId: progress.seed.id,
      linkedProductId: progress.seed.linkedProductId,
      type: this.isRealFlowerSeed(progress.seed) ? "real-flower" : "coupon",
    });
    const nextSeed = this.getHarvestDropSeed(progress.seed.id) || state.flowerSeeds[0];
    this.addGreenhouseXp(16, `主花${progress.seed.name}成熟`);
    this.addDisplayFlowerInventory(progress.seed.id, 1, "主花成熟收获");
    this.addSeedToBag(nextSeed.id, 1, "主花成熟掉落");
    state.greenhouse.lastActionText = `${progress.seed.name} 主花已收获`;
    state.flowerbed.currentFlower = {
      seedId: nextSeed.id,
      growthValue: 0,
      consecutiveDays: 0,
      lastCheckinDate: "",
      todayChecked: false,
      todayTaskBoost: 0,
      tasks: [
        { id: "visit-garden", name: "进入 1 次我的花园", rewardGrowth: 2.5, completed: false, action: "去花园" },
        { id: "arrange-flower", name: "摆放 1 朵收获花", rewardGrowth: 2.5, completed: false, action: "去摆花" },
        { id: "view-product", name: "查看 1 个商品详情", rewardGrowth: 2.5, completed: false, action: "去市集" },
        { id: "share-miniapp", name: "分享给 1 个好友", rewardGrowth: 2.5, completed: false, action: "去分享" },
      ],
    };
    this.saveState();
    return {
      coupon: state.exchangeCoupons[0],
      nextSeed,
    };
  },

  claimGuideReward() {
    const state = this.getState();
    if (state.guide.rewardClaimed) return false;
    state.user.points += 50;
    state.user.items.water += 1;
    state.guide.rewardClaimed = true;
    state.guide.step = "garden";
    this.addOperationLog("新手奖励", "首次花园摆放奖励已发放", "garden");
    this.saveState();
    return { success: true };
  },

  waterPlot(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot || plot.status !== "growing" || state.user.items.water <= 0) return false;
    if (!this.spendGreenhouseEnergy(1, "给地块浇水")) return { blocked: true, message: "温室活力不足，先完成任务或购买真花补充" };
    const seed = this.getSeedById(plot.seedId);
    state.user.items.water -= 1;
    plot.wet = true;
    plot.waterLevel = this.clampStat((plot.waterLevel || 0) + 42);
    plot.health = this.clampStat((plot.health || 0) + 6);
    plot.pestLevel = this.clampStat((plot.pestLevel || 0) - 6);
    plot.growthValue = Math.min(seed.totalGrowth, plot.growthValue + 10);
    plot.status = plot.growthValue >= seed.totalGrowth ? "mature" : "growing";
    plot.withered = false;
    plot.dead = false;
    plot.lastCareDate = this.getTodayKey();
    plot.careStreak = (plot.careStreak || 0) + 1;
    plot.neglectedDays = 0;
    plot.lastAction = "已浇水";
    state.greenhouse.waterCount += 1;
    state.greenhouse.dailyWaterCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(6, `给${seed.name}浇水`);
    this.addOperationLog("花田浇水", `${seed.name} 在 ${plot.id} 号地成长 +10`, "garden");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return {
      plot,
      gained: 10,
      snapshot: this.getGardenSnapshot(),
    };
  },

  waterPlotLegacy(plotId) {
    const state = this.getState();
    const plot = state.flowerbed.plots.find((item) => item.id === plotId);
    if (!plot || plot.status !== "growing" || state.user.items.water <= 0) return false;
    state.user.items.water -= 1;
    plot.remainingHours = Math.max(0, plot.remainingHours - 6);
    if (plot.remainingHours === 0) {
      plot.status = "mature";
    }
    this.saveState();
    return true;
  },

  harvestPlot(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const plot = this.getPlotById(plotId);
    if (!plot || plot.status !== "mature") return false;
    const state = this.getState();
    const seed = this.getSeedById(plot.seedId);
    state.exchangeCoupons.unshift({
      id: Date.now(),
      name: `${seed.name}兑换券`,
      value: seed.exchangeValue,
      expireAt: "30 天后过期",
      status: "未使用",
      seedId: seed.id,
      linkedProductId: seed.linkedProductId,
      type: this.isRealFlowerSeed(seed) ? "real-flower" : "coupon",
    });
    plot.status = "empty";
    plot.seedId = null;
    plot.growthValue = 0;
    plot.wet = false;
    plot.lastAction = "已收获";
    state.greenhouse.harvestCount += 1;
    state.greenhouse.dailyHarvestCount += 1;
    this.addGreenhouseXp(18, `收获${seed.name}`);
    this.addDisplayFlowerInventory(seed.id, 1, "花田地块收获");
    const dropSeed = this.getHarvestDropSeed(seed.id);
    if (dropSeed) {
      this.addSeedToBag(dropSeed.id, 1, `收获${seed.name}掉落`);
    }
    this.restoreGreenhouseEnergy(2, `收获${seed.name}`);
    this.addOperationLog("花田收获", `${seed.name} 已兑换为真实鲜花券`, "garden");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return {
      coupon: state.exchangeCoupons[0],
      seed,
      snapshot: this.getGardenSnapshot(),
    };
  },

  fertilizePlot(plotId) {
    this.resetDailyGreenhouseCommissionsIfNeeded();
    const state = this.getState();
    const plot = this.getPlotById(plotId);
    if (!plot || plot.status !== "growing" || state.user.items.fertilizer <= 0) return false;
    if (!this.spendGreenhouseEnergy(2, "给地块施肥")) return { blocked: true, message: "温室活力不足，先完成任务或购买真花补充" };
    const seed = this.getSeedById(plot.seedId);
    state.user.items.fertilizer -= 1;
    plot.nutritionLevel = this.clampStat((plot.nutritionLevel || 0) + 38);
    plot.soilQuality = this.clampStat((plot.soilQuality || 0) + 12);
    plot.health = this.clampStat((plot.health || 0) + 8);
    plot.growthValue = Math.min(seed.totalGrowth, plot.growthValue + 20);
    plot.status = plot.growthValue >= seed.totalGrowth ? "mature" : "growing";
    plot.withered = false;
    plot.dead = false;
    plot.lastCareDate = this.getTodayKey();
    plot.careStreak = (plot.careStreak || 0) + 1;
    plot.neglectedDays = 0;
    plot.lastAction = "已施肥";
    state.greenhouse.fertilizerCount += 1;
    state.greenhouse.dailyCareCount += 1;
    this.addGreenhouseXp(8, `给${seed.name}施肥`);
    this.addOperationLog("花田施肥", `${seed.name} 在 ${plot.id} 号地成长 +20`, "garden");
    this.refreshGreenhouseAchievements();
    this.saveState();
    return {
      plot,
      gained: 20,
      snapshot: this.getGardenSnapshot(),
    };
  },

  harvestPlotLegacy(plotId) {
    const state = this.getState();
    const plot = state.flowerbed.plots.find((item) => item.id === plotId);
    if (!plot || plot.status !== "mature") return false;
    const seed = state.flowerSeeds.find((item) => item.id === plot.seedId);
    state.exchangeCoupons.unshift({
      id: Date.now(),
      name: `${seed.name}兑换券`,
      value: seed.exchangeValue,
      expireAt: "30 天后过期",
      status: "未使用",
    });
    plot.status = "empty";
    plot.seedId = null;
    plot.remainingHours = 0;
    this.saveState();
    return true;
  },

  createOrder() {
    const state = this.getState();
    const summary = this.getCartSummary();
    if (!state.cart.length) return null;
    const unavailable = state.cart.find((item) => {
      const product = state.products.find((productItem) => productItem.id === item.id);
      return !product || product.active === false || product.stock < item.quantity;
    });
    if (unavailable) {
      return { blocked: true, message: `${unavailable.name || "真花"} 已下架或库存不足，请回市集重新选择` };
    }
    const level = this.getCurrentMemberLevel();
    const discount = this.getCoinDiscountPreview(summary.totalAmount);
    const finalAmount = discount.enabled ? discount.payableAmount : summary.totalAmount;
    const rewardPoints = Math.round(finalAmount * (level.pointMultiplier || 1));
    const order = {
      id: Date.now(),
      orderSn: `FL${Date.now()}`,
      items: state.cart,
      totalAmount: finalAmount,
      originalAmount: summary.totalAmount,
      coinDiscount: discount.enabled ? discount.coinDiscount : 0,
      coinCost: discount.enabled ? discount.coinCost : 0,
      rewardPoints,
      status: "待付款",
      createdAt: "刚刚",
    };
    state.orders.unshift(order);
    order.items.forEach((item) => {
      const product = state.products.find((productItem) => productItem.id === item.id);
      if (!product) return;
      product.stock = Math.max(0, product.stock - item.quantity);
      this.syncProductOverride(product.id, { stock: product.stock });
    });
    if (discount.enabled && discount.coinCost > 0) {
      state.user.flowerCoins = Math.max(0, state.user.flowerCoins - discount.coinCost);
      this.addTradeLog("花晶币抵扣", `${discount.coinCost}${state.economy.coinName} 抵扣了 ¥${discount.coinDiscount.toFixed(2)}`);
    }
    state.user.totalConsume = Number((state.user.totalConsume + finalAmount).toFixed(2));
    state.user.points += rewardPoints;
    state.greenhouse.orderCount += 1;
    this.restoreGreenhouseEnergy(Math.min(8, Math.ceil(finalAmount / 80)), "购买真实鲜花");
    const orderSeed = this.getOrderRewardSeed(finalAmount);
    if (orderSeed) {
      this.addSeedToBag(orderSeed.id, finalAmount >= 300 ? 2 : 1, "真实下单奖励");
    }
    state.cart = [];
    this.addGreenhouseXp(20, "完成鲜花下单");
    this.refreshMemberLevel();
    this.refreshGreenhouseAchievements();
    this.addOperationLog("新订单创建", `${order.orderSn} 已进入 ${order.status}，GMV +¥${finalAmount}`, "order");
    this.saveState();
    return order;
  },

  syncProductOverride(productId, patch) {
    const state = this.getState();
    state.admin.productOverrides[productId] = {
      ...(state.admin.productOverrides[productId] || {}),
      ...patch,
    };
  },

  addOperationLog(title, detail, tone = "system") {
    const state = this.getState();
    state.admin.operationLogs.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      title,
      detail,
      createdAt: "刚刚",
      tone,
    });
  },

  restockProduct(productId, amount = 20) {
    const state = this.getState();
    const product = state.products.find((item) => item.id === productId);
    if (!product) return false;
    product.stock += amount;
    this.syncProductOverride(productId, { stock: product.stock });
    this.addOperationLog("花材补货", `${product.name} 库存 +${amount}，当前 ${product.stock} 束`, "stock");
    this.saveState();
    return product;
  },

  toggleProductRecommendation(productId) {
    const state = this.getState();
    const product = state.products.find((item) => item.id === productId);
    if (!product) return false;
    const recommended = product.recommended === false;
    product.recommended = recommended;
    this.syncProductOverride(productId, { recommended });
    this.addOperationLog(
      recommended ? "恢复推荐" : "暂停推荐",
      `${product.name}${recommended ? " 已重新进入市集推荐" : " 已从市集推荐中下架"}`,
      "product"
    );
    this.saveState();
    return product;
  },

  toggleProductActive(productId) {
    const state = this.getState();
    const product = state.products.find((item) => item.id === productId);
    if (!product) return false;
    const active = product.active === false;
    product.active = active;
    this.syncProductOverride(productId, { active });
    this.addOperationLog(
      active ? "真花上架" : "真花下架",
      `${product.name}${active ? " 已恢复到前台市集" : " 已从前台市集下架"}`,
      "product"
    );
    this.saveState();
    return product;
  },

  adjustProductPrice(productId, delta) {
    const state = this.getState();
    const product = state.products.find((item) => item.id === productId);
    if (!product) return false;
    const nextPrice = Math.max(1, Number(product.price) + Number(delta || 0));
    product.price = nextPrice;
    this.syncProductOverride(productId, { price: nextPrice });
    this.addOperationLog("真花调价", `${product.name} 价格调整为 ¥${nextPrice}`, "product");
    this.saveState();
    return product;
  },

  toggleRareLotteryEnabled() {
    const state = this.getState();
    state.admin.rareLottery.enabled = state.admin.rareLottery.enabled === false;
    this.addOperationLog(
      state.admin.rareLottery.enabled ? "开启进口稀有池" : "关闭进口稀有池",
      state.admin.rareLottery.enabled ? "每日开园可抽进口稀有花材" : "已暂停每日进口花材抽取",
      "imported"
    );
    this.saveState();
    return this.getRareLotterySnapshot();
  },

  setRareLotteryRate(rate) {
    const state = this.getState();
    const value = Math.max(0, Math.min(100, Number(rate) || 0));
    state.admin.rareLottery.dailyRate = value;
    this.addOperationLog("调整进口池概率", `每日抽中率调整为 ${value}%`, "imported");
    this.saveState();
    return this.getRareLotterySnapshot();
  },

  toggleRareLotterySeed(seedId) {
    const state = this.getState();
    const seed = this.getSeedById(seedId);
    if (!seed || !this.isImportedSeed(seed)) return false;
    const current = state.admin.rareLottery.seedToggles[seedId] !== false;
    state.admin.rareLottery.seedToggles[seedId] = !current;
    this.addOperationLog(
      !current ? "启用进口花材" : "停用进口花材",
      `${seed.name}${!current ? " 已加入" : " 已移出"}每日抽取奖池`,
      "imported"
    );
    this.saveState();
    return this.getRareLotterySnapshot();
  },

  adminTestRareDraw() {
    return this.drawDailyRareFlower(true);
  },

  advanceOrderStatus(orderId) {
    const state = this.getState();
    const order = state.orders.find((item) => item.id === orderId);
    if (!order) return false;
    const statuses = state.admin.orderStatuses || [];
    const currentIndex = statuses.indexOf(order.status);
    if (currentIndex === -1 || currentIndex === statuses.length - 1) return { done: true, order };
    order.status = statuses[currentIndex + 1];
    this.addOperationLog("订单状态推进", `${order.orderSn} 已更新为 ${order.status}`, "order");
    this.saveState();
    return { success: true, order };
  },

  getAdminDashboard() {
    const state = this.getState();
    const displayGarden = this.getDisplayGardenSnapshot();
    const rareLottery = this.getRareLotterySnapshot();
    const market = this.getMarketSnapshot();
    const lowStockThreshold = state.admin.lowStockThreshold;
    const lowStockProducts = state.products
      .filter((item) => item.stock <= lowStockThreshold)
      .sort((a, b) => a.stock - b.stock);
    const totalSales = state.products.reduce((sum, item) => sum + item.sales, 0);
    const memberDistribution = state.memberLevels.map((level) => ({
      level: level.level,
      name: level.name,
      count: state.user.memberLevel >= level.level ? 1 : 0,
    }));
    const activeCoupons = state.coupons.filter((item) => item.status === "未使用").length;
    const pendingOrders = state.orders.filter((item) => item.status !== "已完成").length;
    return {
      metrics: [
        { key: "gmv", label: "累计 GMV", value: `¥${state.user.totalConsume.toFixed(0)}`, note: `${state.orders.length} 笔订单` },
        { key: "members", label: "会员资产", value: `${state.user.points}`, note: `${this.getCurrentMemberLevel().name} · ${state.user.nickname}` },
        { key: "low-stock", label: "低库存预警", value: `${lowStockProducts.length}`, note: `阈值 ${lowStockThreshold} 束` },
        { key: "garden-works", label: "作品沉淀", value: `${displayGarden.savedWorks.length}`, note: `${displayGarden.voteCount} 次投票 · ${displayGarden.shareCount} 次分享` },
        { key: "import-pool", label: "进口稀有池", value: `${rareLottery.pool.filter((seed) => seed.active).length}`, note: `${rareLottery.effectiveRate}% 今日概率 · ${rareLottery.totalWins} 次命中` },
        { key: "flower-coins", label: "花晶币流通", value: `${market.flowerCoins}`, note: `${state.greenhouse.marketSoldCount} 朵已卖 · 可抵 ¥${market.discountPreview.coinDiscount}` },
      ],
      lowStockProducts,
      heroProducts: state.products
        .slice()
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 4),
      marketProducts: state.products
        .slice()
        .sort((a, b) => (a.active === b.active ? a.stock - b.stock : (a.active === false ? 1 : -1))),
      recentOrders: state.orders.slice(0, 4),
      memberDistribution,
      activeCoupons,
      pendingOrders,
      careHistory: state.memberOps.careHistory.slice(0, 4),
      leaderboard: displayGarden.leaderboard.slice(0, 5),
      rareLottery,
      market,
      operationLogs: state.admin.operationLogs.slice(0, 8),
      orderStatuses: state.admin.orderStatuses,
      lowStockThreshold,
    };
  },
});
