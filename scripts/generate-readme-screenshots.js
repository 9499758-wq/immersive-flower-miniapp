const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "docs", "screenshots");
const tmpDir = path.join(os.tmpdir(), "immersive-flower-miniapp-screenshots");
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

const asset = (relativePath) => pathToFileURL(path.join(root, "miniprogram", relativePath)).href;

const flowerAssets = {
  king: asset("images/pixel/flower-kingprotea-5.png"),
  rose: asset("images/pixel/flower-ecuadorrose-5.png"),
  orchid: asset("images/pixel/flower-cymbidium-5.png"),
  tulip: asset("images/pixel/flower-tulip-5.png"),
  lily: asset("images/pixel/flower-lily-5.png"),
  peony: asset("images/pixel/flower-peony-5.png"),
  sun: asset("images/pixel/flower-sun-5.png"),
  moon: asset("images/pixel/flower-moonbasket-5.png"),
  plot: asset("images/pixel/plot-wet.png"),
  hut: asset("images/pixel/hut-admin.png"),
  greenhouse: asset("images/pixel/greenhouse-pixel.png"),
  hero: asset("images/immersive/hero-glasshouse.webp")
};

const screens = [
  {
    id: "home",
    title: "像素秘密花园",
    kicker: "每日开园",
    subtitle: "打卡抽种子，收集进口稀有花材，拿花晶币换真花",
    hero: true,
    stats: [["连续", "7 天"], ["稀有池", "18 种"], ["花晶币", "188"]],
    body: `
      <section class="panel daily">
        <div>
          <span class="tag">今日花语</span>
          <h2>愿你今天也能开出一点光</h2>
          <p>打开花园即可领取随机种子，稀有花材只在每日打卡和好友互动里掉落。</p>
        </div>
        <img src="${flowerAssets.king}" />
      </section>
      <section class="grid two">
        <div class="tile accent"><b>去花田</b><span>浇水 · 施肥 · 除虫</span></div>
        <div class="tile"><b>真花市集</b><span>花晶币抵扣购买</span></div>
        <div class="tile"><b>我的花园</b><span>自由摆放晒图</span></div>
        <div class="tile"><b>展馆排行</b><span>稀有收藏投票</span></div>
      </section>`
  },
  {
    id: "garden",
    title: "花田养成",
    kicker: "0 充值循环",
    subtitle: "初始 2 块地，靠打卡、分享、出售收获慢慢扩建",
    stats: [["地块", "2/12"], ["活力", "9/12"], ["待收", "3"]],
    body: `
      <section class="plots">
        ${["king", "rose", "plot", "orchid", "tulip", "plot"].map((name, index) => `
          <div class="plot ${index > 1 ? "locked" : ""}">
            <img class="soil" src="${flowerAssets.plot}" />
            ${name !== "plot" ? `<img class="flower" src="${flowerAssets[name]}" />` : "<span>待解锁</span>"}
          </div>
        `).join("")}
      </section>
      <section class="panel care">
        <div class="meter"><b>水分</b><i style="width:86%"></i></div>
        <div class="meter"><b>肥力</b><i style="width:58%"></i></div>
        <div class="meter danger"><b>虫害</b><i style="width:31%"></i></div>
        <div class="actions"><span>浇水</span><span>施肥</span><span>手动抓虫</span><span>换盆</span></div>
      </section>`
  },
  {
    id: "space",
    title: "我的花园",
    kicker: "自由布置",
    subtitle: "把自己种出来的花摆成图案，保存作品并分享到朋友圈",
    stats: [["作品", "12"], ["投票", "326"], ["排行", "Top 3"]],
    body: `
      <section class="garden-board">
        ${Array.from({ length: 24 }).map((_, index) => {
          const names = ["king", "rose", "tulip", "sun", "peony", "orchid", "lily", "moon"];
          const show = [1, 2, 4, 7, 9, 10, 13, 16, 18, 21].includes(index);
          return `<div>${show ? `<img src="${flowerAssets[names[index % names.length]]}" />` : ""}</div>`;
        }).join("")}
      </section>
      <section class="panel">
        <h2>月光帝王花园</h2>
        <p>使用 10 朵收获花材完成摆放，可发布到展馆参加投票。</p>
        <div class="actions"><span>保存作品</span><span>生成晒图</span><span>发布排行</span></div>
      </section>`
  },
  {
    id: "exhibition",
    title: "花艺展馆",
    kicker: "收藏癖入口",
    subtitle: "展示稀有花材、收藏套组和玩家作品，形成每日回来看的理由",
    stats: [["展品", "36"], ["稀有", "18"], ["访客", "1.8k"]],
    body: `
      <section class="museum">
        ${["king", "rose", "orchid", "moon", "peony", "lily"].map((name, index) => `
          <div class="display">
            <img src="${flowerAssets[name]}" />
            <b>${["进口帝王花", "厄瓜多尔玫瑰", "大花蕙兰", "月光花篮", "芍药", "百合"][index]}</b>
            <span>${index < 3 ? "SSR" : "SR"}</span>
          </div>
        `).join("")}
      </section>
      <section class="panel"><h2>本周展馆榜</h2><p>Top 3 后期可配置赠送真花或限定花种。</p></section>`
  },
  {
    id: "market",
    title: "真花市集",
    kicker: "购买与兑换",
    subtitle: "管理员可维护每个阶段的真花 SKU，花晶币用于抵扣",
    stats: [["可抵扣", "¥18"], ["上新", "9 款"], ["库存", "126"]],
    body: `
      <section class="product-list">
        ${[
          ["bouquet-rose.png", "法式玫瑰花束", "¥99", "花晶币抵 ¥12"],
          ["bouquet-strelitzia.png", "天堂鸟轻奢束", "¥159", "花晶币抵 ¥18"],
          ["bouquet-lisianthus.png", "洋桔梗温柔束", "¥89", "花晶币抵 ¥10"]
        ].map(([img, name, price, badge]) => `
          <div class="product">
            <img src="${asset(`images/immersive/${img}`)}" />
            <div><b>${name}</b><span>${badge}</span></div>
            <strong>${price}</strong>
          </div>
        `).join("")}
      </section>
      <section class="panel"><h2>游戏点不是充值</h2><p>只能靠打卡、分享、互助、出售虚拟花材获得。</p></section>`
  },
  {
    id: "admin",
    title: "运营管理台",
    kicker: "后台配置",
    subtitle: "商品、花种、稀有池、会员和运营指标统一管理",
    stats: [["GMV", "¥8.6w"], ["低库存", "4"], ["稀有池", "18"]],
    body: `
      <section class="dashboard">
        ${["商品上下架", "稀有种子池", "会员分层", "低库存预警", "兑换履约", "排行奖励"].map((name, index) => `
          <div class="dash-card"><b>${name}</b><span>${["可运营配置", "概率与库存", "权益规则", "自动提醒", "人工确认", "Top 3 奖励"][index]}</span></div>
        `).join("")}
      </section>
      <section class="panel admin-row">
        <img src="${flowerAssets.hut}" />
        <div><h2>花园运营闭环</h2><p>从游戏留存，到真花购买，再到私域裂变。</p></div>
      </section>`
  }
];

const css = `
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "PingFang SC", "Helvetica Neue", Arial, sans-serif; background: #f5efe3; color: #2d241b; }
  .screen { width: 430px; height: 932px; overflow: hidden; position: relative; padding: 26px 22px; background:
    linear-gradient(180deg, rgba(255,248,232,.9), rgba(246,228,184,.96)),
    radial-gradient(circle at 18% 8%, #fff7cf 0, transparent 24%),
    linear-gradient(135deg, #cce7d3, #f6d99d 52%, #d58a76); }
  .screen::before { content: ""; position: absolute; inset: 0; background-image: linear-gradient(rgba(89,58,32,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(89,58,32,.05) 1px, transparent 1px); background-size: 16px 16px; pointer-events: none; }
  .status { height: 26px; display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 700; position: relative; z-index: 1; }
  .hero { position: relative; z-index: 1; min-height: 214px; border: 4px solid #3f2c20; border-radius: 18px; padding: 22px 18px; margin-top: 14px; overflow: hidden; background: #fdf2cf; box-shadow: 0 10px 0 #7e5131, 0 18px 30px rgba(49,31,22,.24); }
  .hero-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: auto; opacity: .5; }
  .hero-content { position: relative; z-index: 2; }
  .kicker { display: inline-flex; padding: 6px 10px; border: 2px solid #3f2c20; border-radius: 999px; background: #f0ca55; font-size: 13px; font-weight: 900; }
  h1 { margin: 16px 0 8px; font-size: 37px; line-height: 1.05; letter-spacing: 0; }
  p { margin: 0; line-height: 1.55; font-size: 15px; color: #624734; }
  .stats { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 18px 0; }
  .stat { border: 3px solid #3f2c20; border-radius: 14px; padding: 12px 8px; background: #fff8dd; box-shadow: 0 5px 0 #8a5d36; text-align: center; }
  .stat b { display: block; font-size: 22px; }
  .stat span { font-size: 12px; font-weight: 800; color: #725137; }
  section { position: relative; z-index: 1; }
  .panel, .tile, .plot, .display, .product, .dash-card { border: 3px solid #3f2c20; background: #fff8dd; box-shadow: 0 6px 0 #8a5d36; border-radius: 14px; }
  .panel { padding: 16px; margin-bottom: 16px; }
  .daily { display: grid; grid-template-columns: 1fr 92px; gap: 12px; align-items: center; background: #fff4c8; }
  .daily img { width: 90px; image-rendering: pixelated; animation: bob 1.8s steps(2,end) infinite; }
  .tag { display: inline-flex; padding: 5px 8px; border-radius: 8px; color: #fff7df; background: #7a3f35; font-size: 12px; font-weight: 800; }
  h2 { margin: 8px 0 6px; font-size: 22px; line-height: 1.15; }
  .grid.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .tile { padding: 15px; min-height: 86px; display: flex; flex-direction: column; justify-content: space-between; }
  .tile.accent { background: #d6efd2; }
  .tile b, .product b, .dash-card b { font-size: 18px; }
  .tile span, .product span, .dash-card span { font-size: 12px; color: #75523a; font-weight: 700; }
  .plots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 16px; }
  .plot { height: 132px; position: relative; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #b9db9d; }
  .plot .soil { position: absolute; bottom: 8px; width: 92%; image-rendering: pixelated; }
  .plot .flower { position: absolute; bottom: 24px; width: 74px; image-rendering: pixelated; animation: bloom 1.8s steps(2,end) infinite; }
  .plot.locked { filter: grayscale(.55); opacity: .72; background: #d8c8aa; }
  .plot span { position: relative; z-index: 2; font-weight: 900; color: #5d432f; }
  .meter { display: grid; grid-template-columns: 50px 1fr; gap: 10px; align-items: center; margin: 10px 0; }
  .meter b { font-size: 14px; }
  .meter i { height: 14px; border: 2px solid #3f2c20; border-radius: 999px; background: linear-gradient(90deg,#4aa66b,#afe58b); box-shadow: inset 0 -3px rgba(0,0,0,.14); }
  .meter.danger i { background: linear-gradient(90deg,#d9574b,#f3bb56); }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .actions span { padding: 8px 10px; border: 2px solid #3f2c20; border-radius: 10px; background: #f0ca55; font-size: 12px; font-weight: 900; }
  .garden-board { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; padding: 12px; border: 4px solid #3f2c20; border-radius: 18px; background: #96c987; box-shadow: 0 8px 0 #6a4a2e; margin-bottom: 16px; }
  .garden-board div { height: 58px; border: 2px solid rgba(63,44,32,.35); background: rgba(255,248,221,.24); display: flex; align-items: center; justify-content: center; }
  .garden-board img { width: 44px; image-rendering: pixelated; animation: bob 2s steps(2,end) infinite; }
  .museum, .dashboard { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
  .display { min-height: 138px; padding: 12px; text-align: center; background: #fff3c4; }
  .display img { height: 62px; image-rendering: pixelated; animation: bloom 2s steps(2,end) infinite; }
  .display b { display: block; font-size: 14px; margin: 5px 0; }
  .display span { padding: 3px 7px; border-radius: 999px; background: #7b2f3b; color: #fff5df; font-size: 11px; font-weight: 900; }
  .product-list { display: grid; gap: 12px; margin-bottom: 16px; }
  .product { display: grid; grid-template-columns: 82px 1fr auto; gap: 12px; align-items: center; padding: 12px; }
  .product img { width: 78px; height: 78px; object-fit: contain; }
  .product strong { color: #9a362c; font-size: 18px; }
  .dash-card { padding: 14px; min-height: 82px; display: flex; flex-direction: column; justify-content: space-between; background: #e7f1c6; }
  .admin-row { display: grid; grid-template-columns: 74px 1fr; gap: 14px; align-items: center; }
  .admin-row img { width: 70px; image-rendering: pixelated; }
  @keyframes bob { 50% { transform: translateY(-4px); } }
  @keyframes bloom { 50% { transform: translateY(-3px) scale(1.04); } }
`;

const render = (screen) => `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>${css}</style>
</head>
<body>
  <main class="screen">
    <div class="status"><span>9:41</span><span>像素秘密花园</span><span>100%</span></div>
    <section class="hero">
      ${screen.hero ? `<img class="hero-bg" src="${flowerAssets.hero}" />` : ""}
      <div class="hero-content">
        <span class="kicker">${screen.kicker}</span>
        <h1>${screen.title}</h1>
        <p>${screen.subtitle}</p>
      </div>
    </section>
    <div class="stats">
      ${screen.stats.map(([label, value]) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`).join("")}
    </div>
    ${screen.body}
  </main>
</body>
</html>`;

if (!fs.existsSync(chrome)) {
  throw new Error(`Chrome not found: ${chrome}`);
}

screens.forEach((screen) => {
  const htmlPath = path.join(tmpDir, `${screen.id}.html`);
  const outPath = path.join(outDir, `${screen.id}.png`);
  fs.writeFileSync(htmlPath, render(screen));
  const result = spawnSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    "--window-size=430,932",
    `--screenshot=${outPath}`,
    pathToFileURL(htmlPath).href
  ], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || `Failed to render ${screen.id}`);
  }
  console.log(`generated ${path.relative(root, outPath)}`);
});
