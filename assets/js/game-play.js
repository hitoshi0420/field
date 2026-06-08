function ensureMetaState() {
  if (typeof state.day !== "number" || state.day < 1) state.day = 1;
  if (!state.weatherKey || !WEATHER_TYPES[state.weatherKey]) state.weatherKey = "sunny";
  if (typeof state.comboCount !== "number" || state.comboCount < 1) state.comboCount = 1;
  if (typeof state.comboExpiresAt !== "number") state.comboExpiresAt = 0;
  if (!Array.isArray(state.tasks) || !state.tasks.length) state.tasks = buildDailyTasks(state.day);
}

function buildDailyTasks(day) {
  const tier = Math.max(0, day - 1);
  return TASK_TEMPLATES.map((task) => ({
    id: task.id + "_d" + day,
    cropKey: task.cropKey,
    target: task.target + Math.floor(tier / 2),
    reward: task.reward + tier * 8,
    claimed: false
  }));
}

function rollDailyWeather(day) {
  const pool = ["sunny", "breezy", "rainy", "sunny", day % 4 === 0 ? "golden" : "breezy"];
  return pool[Math.floor(Math.random() * pool.length)];
}

function toast(message, tone = "info") {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const item = document.createElement("div");
  item.className = "toast toast-" + tone;
  item.textContent = message;
  stack.appendChild(item);
  requestAnimationFrame(() => item.classList.add("show"));
  setTimeout(() => {
    item.classList.remove("show");
    setTimeout(() => item.remove(), 240);
  }, 2100);
}

function weatherState() {
  return WEATHER_TYPES[state.weatherKey] || WEATHER_TYPES.sunny;
}

function comboGoldMultiplier() {
  return 1 + Math.min(0.35, Math.max(0, state.comboCount - 1) * 0.04);
}

function comboExpMultiplier() {
  return 1 + Math.min(0.25, Math.max(0, state.comboCount - 1) * 0.025);
}

function updateComboState(now = Date.now()) {
  if (state.comboExpiresAt && now > state.comboExpiresAt) {
    state.comboCount = 1;
    state.comboExpiresAt = 0;
  }
}

function registerHarvestCombo() {
  const now = Date.now();
  updateComboState(now);
  state.comboCount = state.comboExpiresAt && now <= state.comboExpiresAt ? state.comboCount + 1 : 1;
  state.comboExpiresAt = now + 7000 + state.level * 120;
}

function sleepUntilNextDay() {
  ensureMetaState();
  state.day += 1;
  state.weatherKey = rollDailyWeather(state.day);
  state.tasks = buildDailyTasks(state.day);
  state.comboCount = 1;
  state.comboExpiresAt = 0;
  const weather = weatherState();
  const growthBoost = (0.18 + Math.min(0.28, state.level * 0.012)) * weather.growMultiplier;
  state.plots.forEach((plot) => {
    if (!plot.cropKey || !plot.plantedAt) return;
    plot.plantedAt -= CROPS[plot.cropKey].growMs * growthBoost;
    if (weather.autoWater) plot.watered = true;
    if (Math.random() < 0.1 + state.level * 0.003) tryMutate(plot);
  });
  saveState();
  render();
  toast("新的一天开始了：" + weather.name, "accent");
}

function completeEligibleTasks() {
  state.tasks.forEach((task) => {
    if (task.claimed) return;
    if ((state.harvestCount[task.cropKey] || 0) < task.target) return;
    task.claimed = true;
    state.gold += task.reward;
    playSfx("task");
    toast("完成委托：+" + task.reward + " 金币", "good");
  });
}

function plantOnPlot(plot) {
  const crop = CROPS[state.selectedCrop];
  if (state.gold < crop.seedCost) return toast("金币不足，无法种植" + crop.name, "warn"), false;
  plot.cropKey = state.selectedCrop;
  plot.plantedAt = Date.now();
  plot.watered = Boolean(weatherState().autoWater);
  plot.fertilized = false;
  plot.mutation = "normal";
  state.gold -= crop.seedCost;
  tryMutate(plot);
  playSfx("plant");
  return true;
}

function waterPlot(plot, silent) {
  const status = getPlotStatus(plot).status;
  if (status !== "growing") return !silent && toast("只能对生长中的作物浇水", "warn"), false;
  if (plot.watered) return !silent && toast("这块地已经浇过水了", "info"), false;
  plot.watered = true;
  tryMutate(plot);
  playSfx("water");
  return true;
}

function fertilizePlot(plot, silent = false) {
  const status = getPlotStatus(plot).status;
  if (status !== "growing") return !silent && toast("只能对生长中的作物施肥", "warn"), false;
  if (!plot.watered || plot.fertilized) return !silent && toast("先浇水，且每块地只能施肥一次", "warn"), false;
  plot.fertilized = true;
  tryMutate(plot);
  playSfx("fertilize");
  return true;
}

function harvestPlot(plot) {
  if (getPlotStatus(plot).status !== "ready") return false;
  registerHarvestCombo();
  const crop = CROPS[plot.cropKey];
  const weather = weatherState();
  const sell = Math.floor(crop.sellPrice * getHarvestBonusMultiplier() * getMutationYieldMultiplier(plot) * weather.yieldMultiplier * comboGoldMultiplier());
  const expGain = Math.floor(crop.expGain * weather.expMultiplier * comboExpMultiplier());
  state.gold += sell;
  state.exp += expGain;
  state.harvestCount[plot.cropKey] += 1;
  plot.cropKey = null;
  plot.plantedAt = null;
  plot.watered = false;
  plot.fertilized = false;
  plot.mutation = "normal";
  playSfx("harvest");
  completeEligibleTasks();
  toast("收获成功：+" + sell + " 金币，+" + expGain + " 经验", "good");
  return true;
}

function shovelPlot(plot, silent) {
  const status = getPlotStatus(plot).status;
  if (status === "empty") return !silent && toast("这块地没有作物可铲除", "warn"), false;
  if (status === "ready") return !silent && toast("成熟作物不能铲除，请直接收获", "warn"), false;
  state.gold += CROPS[plot.cropKey].seedCost;
  plot.cropKey = null;
  plot.plantedAt = null;
  plot.watered = false;
  plot.fertilized = false;
  plot.mutation = "normal";
  playSfx("shovel");
  return true;
}

function autoActionPlot(plot) {
  const status = getPlotStatus(plot).status;
  if (status === "empty") return plantOnPlot(plot);
  if (status === "ready") return harvestPlot(plot);
  if (!plot.watered) return waterPlot(plot, false);
  if (!plot.fertilized) return fertilizePlot(plot, false);
  return toast("作物正在生长中", "info"), false;
}

function onPlotClick(plotId) {
  const plot = state.plots.find((p) => p.id === plotId);
  const changed = state.shovelMode ? shovelPlot(plot, false) : autoActionPlot(plot);
  if (!changed) return;
  saveState();
  render();
}

function levelUp() {
  const needExp = getExpRequired(state.level);
  const needGold = getUpgradeCost(state.level);
  if (state.exp < needExp) return toast("经验不足，无法升级", "warn");
  if (state.gold < needGold) return toast("金币不足，无法升级", "warn");
  state.exp -= needExp;
  state.gold -= needGold;
  state.level += 1;
  playSfx("upgrade");
  toast("农场升级到 Lv" + state.level, "good");
  saveState();
  render();
}

function bulkPlant() { let c = 0; state.plots.forEach((p) => { if (getPlotStatus(p).status !== "empty") return; if (state.gold < CROPS[state.selectedCrop].seedCost) return; if (plantOnPlot(p)) c += 1; }); if (!c) return toast("没有可种植的空地，或金币不足", "warn"); toast("一键种植完成，共 " + c + " 块地", "good"); saveState(); render(); }
function bulkWater() { let c = 0; state.plots.forEach((p) => { if (waterPlot(p, true)) c += 1; }); if (!c) return toast("当前没有可浇水的地块", "warn"); toast("完成浇水，共 " + c + " 块地", "info"); saveState(); render(); }
function bulkFertilize() { let c = 0; state.plots.forEach((p) => { if (fertilizePlot(p, true)) c += 1; }); if (!c) return toast("当前没有可施肥的地块", "warn"); toast("完成施肥，共 " + c + " 块地", "accent"); saveState(); render(); }
function bulkHarvest() { let c = 0; state.plots.forEach((p) => { if (harvestPlot(p)) c += 1; }); if (!c) return toast("当前没有成熟作物", "warn"); toast("一键收获完成，共 " + c + " 块地", "good"); saveState(); render(); }
function bulkShovel() { let c = 0; state.plots.forEach((p) => { if (shovelPlot(p, true)) c += 1; }); if (!c) return toast("当前没有可铲除的未成熟作物", "warn"); toast("已清理 " + c + " 块地", "info"); saveState(); render(); }
function toggleShovelMode() { state.shovelMode = !state.shovelMode; toast("铲子模式已" + (state.shovelMode ? "开启" : "关闭"), state.shovelMode ? "accent" : "info"); saveState(); render(); }
function claimTask(taskId) { const task = state.tasks.find((item) => item.id === taskId); if (!task || task.claimed) return; if ((state.harvestCount[task.cropKey] || 0) < task.target) return toast("委托尚未完成", "warn"); task.claimed = true; state.gold += task.reward; playSfx("task"); toast("领取委托奖励：+" + task.reward + " 金币", "good"); saveState(); render(); }
function toggleMusic() { state.audio.musicOn = !state.audio.musicOn; saveState(); unlockAudio(); syncAudioSystem(); playSfx("switch"); render(); }
function toggleSfx() { state.audio.sfxOn = !state.audio.sfxOn; saveState(); unlockAudio(); syncAudioSystem(); playSfx("switch"); render(); }
function resetSave() { if (!confirm("确定重置存档吗？")) return; state = createDefaultState(); ensureMetaState(); saveState(); render(); }

function render() {
  ensureMetaState();
  updateComboState();
  updateEnvironment();
  const expNeed = getExpRequired(state.level);
  const upgradeCost = getUpgradeCost(state.level);
  const weather = weatherState();
  const crop = CROPS[state.selectedCrop];
  document.getElementById("gold").textContent = "金币: " + state.gold;
  document.getElementById("plantCost").textContent = "播种成本: " + crop.name + " " + crop.seedCost + "金币";
  document.getElementById("selected").textContent = "当前作物: " + crop.name;
  document.getElementById("tool").textContent = "工具: " + (state.shovelMode ? "铲子" : "自动");
  document.getElementById("level").textContent = "等级: Lv" + state.level + "（收获+" + ((state.level - 1) * 5) + "% / 成熟-" + ((state.level - 1) * 1) + "%）";
  document.getElementById("exp").textContent = "经验: " + state.exp + "/" + expNeed + "（突变率 " + (getMutationChance() * 100).toFixed(1).replace(".0", "") + "%）";
  document.getElementById("dayInfo").textContent = "第 " + state.day + " 天 · " + weather.name;
  document.getElementById("streak").textContent = "丰收连击: x" + state.comboCount;
  document.getElementById("weatherEffect").textContent = "今日天气：" + weather.name + "，" + weather.description;
  document.getElementById("economyInfo").textContent = "当前天气售价倍率：" + ((weather.yieldMultiplier || 1) * 100).toFixed(0) + "%";
  document.getElementById("bonusInfo").textContent = "连击收获会提升金币和经验，睡觉会推进作物成长。";
  updateFarm3DVisuals(Date.now());
  ["carrot", "tomato", "corn", "cabbage", "strawberry"].forEach((key) => document.getElementById("crop-" + key).classList.toggle("btn-active", state.selectedCrop === key));
  const shovelBtn = document.getElementById("toggleShovel");
  shovelBtn.textContent = "铲子模式 [Q]：" + (state.shovelMode ? "开" : "关");
  shovelBtn.classList.toggle("btn-shovel-active", state.shovelMode);
  document.getElementById("levelUp").textContent = "升级农场 [U]（需" + expNeed + "经验+" + upgradeCost + "金币）";
  document.getElementById("levelUp").disabled = state.exp < expNeed || state.gold < upgradeCost;
  document.getElementById("toggleMusic").textContent = "音乐 [M]：" + (state.audio.musicOn ? "开" : "关");
  document.getElementById("toggleSfx").textContent = "音效 [N]：" + (state.audio.sfxOn ? "开" : "关");
  const tasksWrap = document.getElementById("tasks");
  tasksWrap.innerHTML = '<div class="panel-title" style="margin-bottom:8px;">今日委托</div>';
  state.tasks.forEach((task) => {
    const harvested = state.harvestCount[task.cropKey] || 0;
    const done = harvested >= task.target;
    const row = document.createElement("div");
    row.className = "task-item" + (done ? " task-done" : "");
    row.innerHTML = '<div class="task-body"><div class="task-text">收获 ' + CROPS[task.cropKey].name + ' ' + task.target + ' 次</div><div class="task-subtext">进度 ' + harvested + '/' + task.target + ' · 奖励 ' + task.reward + ' 金币</div></div>';
    const button = document.createElement("button");
    button.textContent = task.claimed ? "已完成" : (done ? "领取" : "进行中");
    button.disabled = task.claimed || !done;
    button.className = task.claimed ? "btn-light" : "btn-primary";
    button.onclick = () => claimTask(task.id);
    row.appendChild(button);
    tasksWrap.appendChild(row);
  });
}

["carrot", "tomato", "corn", "cabbage", "strawberry"].forEach((key) => document.getElementById("crop-" + key).addEventListener("click", () => { state.selectedCrop = key; saveState(); render(); }));
document.getElementById("toggleShovel").addEventListener("click", toggleShovelMode);
document.getElementById("bulkPlant").addEventListener("click", bulkPlant);
document.getElementById("bulkWater").addEventListener("click", bulkWater);
document.getElementById("bulkFertilize").addEventListener("click", bulkFertilize);
document.getElementById("bulkShovel").addEventListener("click", bulkShovel);
document.getElementById("bulkHarvest").addEventListener("click", bulkHarvest);
document.getElementById("levelUp").addEventListener("click", levelUp);
document.getElementById("toggleMusic").addEventListener("click", toggleMusic);
document.getElementById("toggleSfx").addEventListener("click", toggleSfx);
document.getElementById("resetSave").addEventListener("click", resetSave);
["pointerdown", "keydown", "touchstart"].forEach((eventName) => window.addEventListener(eventName, unlockAudio, { once: true, passive: true }));
document.getElementById("farm").innerHTML = '<div style="padding:16px;color:#334155;">3D 农场加载中...</div>';
ensureMetaState();
initFarm3D();
render();
setInterval(render, 1000);
