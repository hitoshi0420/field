    const CROPS = {
      carrot: {
        key: "carrot",
        name: "胡萝卜",
        color: "#f97316",
        seedCost: 5,
        sellPrice: 12,
        growMs: 20000
      },
      tomato: {
        key: "tomato",
        name: "番茄",
        color: "#ef4444",
        seedCost: 7,
        sellPrice: 16,
        growMs: 26000
      },
      corn: {
        key: "corn",
        name: "玉米",
        color: "#eab308",
        seedCost: 9,
        sellPrice: 22,
        growMs: 35000
      },
      cabbage: {
        key: "cabbage",
        name: "卷心菜",
        color: "#16a34a",
        seedCost: 11,
        sellPrice: 28,
        growMs: 42000
      },
      strawberry: {
        key: "strawberry",
        name: "草莓",
        color: "#db2777",
        seedCost: 14,
        sellPrice: 36,
        growMs: 52000,
        expGain: 28
      }
    };
    CROPS.carrot.expGain = 10;
    CROPS.tomato.expGain = 14;
    CROPS.corn.expGain = 18;
    CROPS.cabbage.expGain = 22;

    const TASK_TEMPLATES = [
      { id: "task_carrot", cropKey: "carrot", target: 6, reward: 36 },
      { id: "task_tomato", cropKey: "tomato", target: 5, reward: 48 },
      { id: "task_corn", cropKey: "corn", target: 4, reward: 62 },
      { id: "task_cabbage", cropKey: "cabbage", target: 4, reward: 84 },
      { id: "task_strawberry", cropKey: "strawberry", target: 3, reward: 108 }
    ];

    const WEATHER_TYPES = {
      sunny: {
        key: "sunny",
        name: "晴朗",
        growMultiplier: 1,
        yieldMultiplier: 1.04,
        expMultiplier: 1,
        mutationBonus: 0.005,
        ambient: 1,
        description: "阳光充足，成熟后的售价略微提高。"
      },
      breezy: {
        key: "breezy",
        name: "微风",
        growMultiplier: 1.06,
        yieldMultiplier: 1,
        expMultiplier: 1,
        mutationBonus: 0.008,
        ambient: 0.96,
        description: "作物随风摇曳，整体生长速度更快。"
      },
      rainy: {
        key: "rainy",
        name: "细雨",
        growMultiplier: 1.1,
        yieldMultiplier: 1,
        expMultiplier: 1.08,
        mutationBonus: 0,
        autoWater: true,
        ambient: 0.85,
        description: "降雨会自动滋润土壤，收获经验提升。"
      },
      golden: {
        key: "golden",
        name: "丰收日",
        growMultiplier: 1.02,
        yieldMultiplier: 1.12,
        expMultiplier: 1.05,
        mutationBonus: 0.012,
        ambient: 1.08,
        description: "稀有的丰收日，售价与突变率都更高。"
      }
    };

    const SAVE_KEY = "mini_farm_save_v4";
    const PLOT_COUNT = 20;
    const FARM_COLS = 5;
    const FARM_ROWS = 4;
    const WATER_SPEEDUP = 1.2;
    const FERTILIZE_SPEEDUP = 1.35;
    const MAX_MUTATION_CHANCE = 0.1;

    let state = loadState();
    let threeReady = false;
    let scene;
    let camera;
    let renderer;
    let raycaster;
    let dirLightRef;
    let hemiLightRef;
    let skyDomeRef;
    let plotMeshes = [];
    let interactableTargets = [];
    let activePlotId = null;
    let activeInteractable = null;
    let keysPressed = {};
    let pointerLocked = false;
    let cameraYaw = 0;
    let cameraPitch = 0;
    const PLAYER_EYE_HEIGHT = 1.72;
    const OUTDOOR_BOUNDS = {
      xMin: -((FARM_COLS * 3) / 2 + 5),
      xMax: (FARM_COLS * 3) / 2 + 5,
      zMin: -((FARM_ROWS * 3) / 2 + 9),
      zMax: (FARM_ROWS * 3) / 2 + 9
    };
    const INDOOR_BOUNDS = {
      xMin: 40.6,
      xMax: 47.4,
      zMin: -3.2,
      zMax: 3.2
    };
    const HOUSE_ENTRY_POINT = { x: -8.5, z: 13.8, yaw: Math.PI };
    const ROOM_SPAWN_POINT = { x: 44, z: 1.6, yaw: Math.PI };
    const player = { x: 0, y: PLAYER_EYE_HEIGHT, z: 8, vy: 0, grounded: true, inInterior: false };
    const clock = { last: performance.now() };
    let audioCtx = null;
    let musicGainNode = null;
    let sfxGainNode = null;
    let bgmTimer = null;
    let bgmBarIndex = 0;
    let audioUnlocked = false;
    let worldSurfacePack = null;
    let animatedWaterMaterials = [];
    let weatherParticles = null;
    let weatherParticleDrift = 0;

    function getWeatherByKey(key) {
      return WEATHER_TYPES[key] || WEATHER_TYPES.sunny;
    }

    function createTaskFromTemplate(template, cycleIndex = 0) {
      const targetBoost = Math.floor(cycleIndex / 2);
      const rewardBoost = cycleIndex * 10;
      return {
        id: template.id + "_" + cycleIndex,
        baseId: template.id,
        cropKey: template.cropKey,
        target: template.target + targetBoost,
        reward: template.reward + rewardBoost,
        claimed: false,
        cycle: cycleIndex
      };
    }

    function createDailyTasks(day = 1) {
      const cycleIndex = Math.max(0, day - 1);
      return TASK_TEMPLATES.map((task) => createTaskFromTemplate(task, cycleIndex));
    }

    function rollWeather(day = 1) {
      const pool = ["sunny", "breezy", "rainy", "sunny", day % 4 === 0 ? "golden" : "breezy"];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function getComboWindowMs() {
      return 7000 + state.level * 120;
    }

    function getHarvestComboMultiplier() {
      return 1 + Math.min(0.35, Math.max(0, state.comboCount - 1) * 0.04);
    }

    function getHarvestExpMultiplier() {
      return 1 + Math.min(0.25, Math.max(0, state.comboCount - 1) * 0.025);
    }

    function getSleepGrowthMultiplier() {
      return 0.18 + Math.min(0.28, state.level * 0.012);
    }

    function formatPercent(value) {
      return (value * 100).toFixed(1).replace(".0", "") + "%";
    }

    function getCropProfile(cropKey) {
      if (cropKey === "carrot") return { subtitle: "快熟型", bonusText: "成熟更快，适合滚动补仓。" };
      if (cropKey === "tomato") return { subtitle: "平衡型", bonusText: "浇水收益更高，适合中期循环。" };
      if (cropKey === "corn") return { subtitle: "催熟型", bonusText: "施肥效果更明显，适合冲刺成熟。" };
      if (cropKey === "cabbage") return { subtitle: "金币型", bonusText: "单次收益扎实，适合稳健赚钱。" };
      if (cropKey === "strawberry") return { subtitle: "经验型", bonusText: "经验收益高，更适合快速升级。" };
      return { subtitle: "基础型", bonusText: "稳定作物。" };
    }

    function createDefaultTasks() {
      return TASK_TEMPLATES.map((task) => ({
        id: task.id,
        cropKey: task.cropKey,
        target: task.target,
        reward: task.reward,
        claimed: false
      }));
    }

    function createDefaultState() {
      return {
        gold: 50,
        selectedCrop: "carrot",
        shovelMode: false,
        level: 1,
        exp: 0,
        harvestCount: {
          carrot: 0,
          tomato: 0,
          corn: 0,
          cabbage: 0,
          strawberry: 0
        },
        tasks: createDefaultTasks(),
        audio: {
          musicOn: true,
          sfxOn: true
        },
        plots: Array.from({ length: PLOT_COUNT }, (_, i) => ({
          id: i + 1,
          cropKey: null,
          plantedAt: null,
          watered: false,
          fertilized: false,
          mutation: "normal"
        }))
      };
    }

    function normalizeState(data) {
      const base = createDefaultState();
      if (!data || typeof data !== "object") return base;

      if (typeof data.gold === "number" && data.gold >= 0) {
        base.gold = data.gold;
      }

      if (data.selectedCrop && CROPS[data.selectedCrop]) {
        base.selectedCrop = data.selectedCrop;
      }
      if (typeof data.shovelMode === "boolean") {
        base.shovelMode = data.shovelMode;
      }
      if (typeof data.level === "number" && data.level >= 1) {
        base.level = Math.floor(data.level);
      }
      if (typeof data.exp === "number" && data.exp >= 0) {
        base.exp = Math.floor(data.exp);
      }

      if (data.harvestCount && typeof data.harvestCount === "object") {
        Object.keys(base.harvestCount).forEach((key) => {
          const value = data.harvestCount[key];
          if (typeof value === "number" && value >= 0) {
            base.harvestCount[key] = Math.floor(value);
          }
        });
      }

      if (Array.isArray(data.tasks)) {
        base.tasks = createDefaultTasks().map((task) => {
          const oldTask = data.tasks.find((t) => t && t.id === task.id);
          if (!oldTask) return task;
          return {
            ...task,
            claimed: Boolean(oldTask.claimed)
          };
        });
      }

      if (Array.isArray(data.plots)) {
        base.plots = base.plots.map((plot, idx) => {
          const oldPlot = data.plots[idx];
          if (!oldPlot) return plot;
          const cropKey = oldPlot.cropKey && CROPS[oldPlot.cropKey]
            ? oldPlot.cropKey
            : oldPlot.plantedAt
              ? "carrot"
              : null;
          return {
            id: plot.id,
            cropKey,
            plantedAt: typeof oldPlot.plantedAt === "number" ? oldPlot.plantedAt : null,
            watered: Boolean(oldPlot.watered),
            fertilized: Boolean(oldPlot.fertilized),
            mutation: oldPlot.mutation === "giant" || oldPlot.mutation === "tiny" ? oldPlot.mutation : "normal"
          };
        });
      }

      if (data.audio && typeof data.audio === "object") {
        if (typeof data.audio.musicOn === "boolean") {
          base.audio.musicOn = data.audio.musicOn;
        }
        if (typeof data.audio.sfxOn === "boolean") {
          base.audio.sfxOn = data.audio.sfxOn;
        }
      }

      return base;
    }

    function loadState() {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      try {
        const data = JSON.parse(raw);
        return normalizeState(data);
      } catch (error) {
        return createDefaultState();
      }
    }

    function saveState() {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    }

    function ensureAudioGraph() {
      if (!window.AudioContext && !window.webkitAudioContext) return false;
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
        const masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.9;
        masterGain.connect(audioCtx.destination);
        musicGainNode = audioCtx.createGain();
        musicGainNode.gain.value = 0.2;
        musicGainNode.connect(masterGain);
        sfxGainNode = audioCtx.createGain();
        sfxGainNode.gain.value = 0.45;
        sfxGainNode.connect(masterGain);
      }
      return true;
    }

    function unlockAudio() {
      if (!ensureAudioGraph()) return;
      audioUnlocked = true;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      syncAudioSystem();
    }

    function playTone(options) {
      if (!audioUnlocked || !audioCtx) return;
      const freq = options.freq || 440;
      const duration = options.duration || 0.2;
      const type = options.type || "sine";
      const volume = options.volume || 0.15;
      const attack = options.attack || 0.012;
      const release = options.release || duration;
      const when = (options.when || 0) + audioCtx.currentTime;
      const output = options.output === "music" ? musicGainNode : sfxGainNode;
      if (!output) return;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, when);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(volume, when + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + release);
      osc.connect(gain);
      gain.connect(output);
      osc.start(when);
      osc.stop(when + duration + 0.03);
    }

    function playPianoNote(freq, when, velocity = 0.08, sustain = 0.68) {
      // Use layered partials to mimic a mellow piano timbre.
      playTone({
        freq,
        when,
        duration: sustain + 0.12,
        release: sustain,
        attack: 0.008,
        type: "triangle",
        volume: velocity,
        output: "music"
      });
      playTone({
        freq: freq * 2,
        when: when + 0.005,
        duration: sustain,
        release: sustain * 0.72,
        attack: 0.004,
        type: "sine",
        volume: velocity * 0.33,
        output: "music"
      });
      playTone({
        freq: freq * 0.5,
        when: when,
        duration: sustain + 0.2,
        release: sustain + 0.08,
        attack: 0.01,
        type: "sine",
        volume: velocity * 0.5,
        output: "music"
      });
    }

    function playSfx(type) {
      if (!state.audio.sfxOn) return;
      unlockAudio();
      if (!audioCtx) return;
      if (type === "plant") {
        playTone({ freq: 220, duration: 0.06, type: "triangle", volume: 0.11, output: "sfx" });
        playTone({ freq: 294, duration: 0.09, type: "triangle", volume: 0.09, when: 0.04, output: "sfx" });
      } else if (type === "water") {
        playTone({ freq: 660, duration: 0.05, type: "sine", volume: 0.08, output: "sfx" });
        playTone({ freq: 520, duration: 0.08, type: "sine", volume: 0.07, when: 0.04, output: "sfx" });
      } else if (type === "fertilize") {
        playTone({ freq: 196, duration: 0.08, type: "square", volume: 0.07, output: "sfx" });
        playTone({ freq: 246, duration: 0.09, type: "square", volume: 0.065, when: 0.05, output: "sfx" });
      } else if (type === "harvest") {
        playTone({ freq: 392, duration: 0.1, type: "triangle", volume: 0.12, output: "sfx" });
        playTone({ freq: 494, duration: 0.12, type: "triangle", volume: 0.11, when: 0.08, output: "sfx" });
        playTone({ freq: 587, duration: 0.14, type: "triangle", volume: 0.1, when: 0.14, output: "sfx" });
      } else if (type === "shovel") {
        playTone({ freq: 170, duration: 0.07, type: "square", volume: 0.1, output: "sfx" });
        playTone({ freq: 130, duration: 0.08, type: "square", volume: 0.08, when: 0.03, output: "sfx" });
      } else if (type === "door") {
        playTone({ freq: 330, duration: 0.08, type: "triangle", volume: 0.08, output: "sfx" });
        playTone({ freq: 247, duration: 0.12, type: "triangle", volume: 0.07, when: 0.06, output: "sfx" });
      } else if (type === "sleep") {
        playTone({ freq: 349, duration: 0.22, type: "sine", volume: 0.09, output: "sfx" });
        playTone({ freq: 262, duration: 0.35, type: "sine", volume: 0.08, when: 0.12, output: "sfx" });
      } else if (type === "upgrade") {
        playTone({ freq: 440, duration: 0.08, type: "triangle", volume: 0.11, output: "sfx" });
        playTone({ freq: 554, duration: 0.1, type: "triangle", volume: 0.1, when: 0.09, output: "sfx" });
        playTone({ freq: 659, duration: 0.12, type: "triangle", volume: 0.1, when: 0.18, output: "sfx" });
      } else if (type === "task") {
        playTone({ freq: 523, duration: 0.08, type: "triangle", volume: 0.1, output: "sfx" });
        playTone({ freq: 659, duration: 0.08, type: "triangle", volume: 0.09, when: 0.08, output: "sfx" });
      } else if (type === "switch") {
        playTone({ freq: 480, duration: 0.06, type: "sine", volume: 0.07, output: "sfx" });
      }
    }

    function playBgmBar() {
      if (!audioUnlocked || !audioCtx || !state.audio.musicOn) return;
      const progression = [
        [261.63, 329.63, 392.0],   // C
        [196.0, 246.94, 392.0],    // G
        [220.0, 261.63, 329.63],   // Am
        [174.61, 220.0, 349.23]    // F
      ];
      const chord = progression[bgmBarIndex % progression.length];
      const pattern = [0, 1, 2, 1, 0, 1, 2, 1];
      const step = 0.72;
      pattern.forEach((noteIdx, idx) => {
        const t = idx * step;
        const freq = chord[noteIdx];
        playPianoNote(freq, t, 0.075, 0.65);
        if (idx % 2 === 0) {
          playPianoNote(freq * 2, t + 0.15, 0.03, 0.35);
        }
      });
      bgmBarIndex += 1;
    }

    function startBgmLoop() {
      if (bgmTimer || !state.audio.musicOn || !audioUnlocked) return;
      playBgmBar();
      bgmTimer = setInterval(playBgmBar, 5760);
    }

    function stopBgmLoop() {
      if (!bgmTimer) return;
      clearInterval(bgmTimer);
      bgmTimer = null;
    }

    function syncAudioSystem() {
      if (!audioCtx || !musicGainNode || !sfxGainNode) return;
      const now = audioCtx.currentTime;
      const musicTarget = state.audio.musicOn ? 0.2 : 0.0001;
      const sfxTarget = state.audio.sfxOn ? 0.45 : 0.0001;
      musicGainNode.gain.cancelScheduledValues(now);
      sfxGainNode.gain.cancelScheduledValues(now);
      musicGainNode.gain.setTargetAtTime(musicTarget, now, 0.08);
      sfxGainNode.gain.setTargetAtTime(sfxTarget, now, 0.03);
      if (state.audio.musicOn) startBgmLoop();
      else stopBgmLoop();
    }

    function getExpRequired(level) {
      return 100 + (level - 1) * 25;
    }

    function getUpgradeCost(level) {
      return 120 + (level - 1) * 50;
    }

    function getHarvestBonusMultiplier() {
      return 1 + (state.level - 1) * 0.05;
    }

    function getGrowTimeMultiplier() {
      return Math.max(0.5, 1 - (state.level - 1) * 0.01);
    }

    function getMutationChance() {
      return Math.min(0.01 * state.level, MAX_MUTATION_CHANCE);
    }

    function tryMutate(plot) {
      if (!plot || plot.mutation !== "normal") return false;
      if (Math.random() >= getMutationChance()) return false;
      plot.mutation = Math.random() < 0.5 ? "giant" : "tiny";
      return true;
    }

    function getMutationYieldMultiplier(plot) {
      if (plot.mutation === "giant") return 1.4;
      if (plot.mutation === "tiny") return 0.7;
      return 1;
    }

    function getPlotStatus(plot, now = Date.now()) {
      if (!plot.plantedAt || !plot.cropKey) return { status: "empty", progress: 0 };
      const crop = CROPS[plot.cropKey];
      const elapsed = now - plot.plantedAt;
      let speedMultiplier = 1;
      if (plot.watered) speedMultiplier *= WATER_SPEEDUP;
      if (plot.fertilized) speedMultiplier *= FERTILIZE_SPEEDUP;
      const effectiveElapsed = elapsed * speedMultiplier;
      const needTime = crop.growMs * getGrowTimeMultiplier();
      if (effectiveElapsed >= needTime) return { status: "ready", progress: 100 };
      const progress = Math.floor((effectiveElapsed / needTime) * 100);
      return { status: "growing", progress };
    }

    function getGrowthScale(status, progress) {
      if (status === "ready") return 1;
      if (status === "growing") return Math.min(0.95, 0.4 + (progress / 100) * 0.55);
      return 1;
    }

    function updateEnvironment(now = Date.now()) {
      const cycle = (now / 1000) % 180;
      const phase = cycle / 180;
      const windLean = Math.sin(now / 3400) * 2.2;
      const root = document.documentElement;

      let skyCore = "#d6efff";
      let skyTop = "#d7f0ff";
      let groundTop = "#eaf6ea";
      let groundBottom = "#dbeed7";
      let sunGlowOpacity = 0.48;
      let ambientDarkness = 0.06;

      if (phase < 0.2) {
        skyCore = "#f7d9bf";
        skyTop = "#fde2cc";
        groundTop = "#f1e7c7";
        groundBottom = "#ddd8bf";
        sunGlowOpacity = 0.5;
        ambientDarkness = 0.11;
      } else if (phase < 0.55) {
        skyCore = "#d7efff";
        skyTop = "#e5f6ff";
        groundTop = "#e9f6e7";
        groundBottom = "#d6ecd0";
        sunGlowOpacity = 0.5;
        ambientDarkness = 0.05;
      } else if (phase < 0.75) {
        skyCore = "#f3d2bf";
        skyTop = "#fbd8c3";
        groundTop = "#e8dcc6";
        groundBottom = "#d3c6af";
        sunGlowOpacity = 0.43;
        ambientDarkness = 0.13;
      } else {
        skyCore = "#10243f";
        skyTop = "#1a3354";
        groundTop = "#33443e";
        groundBottom = "#25332e";
        sunGlowOpacity = 0.22;
        ambientDarkness = 0.28;
      }

      root.style.setProperty("--wind-lean", windLean.toFixed(2) + "deg");
      root.style.setProperty("--sky-core", skyCore);
      root.style.setProperty("--sky-top", skyTop);
      root.style.setProperty("--ground-top", groundTop);
      root.style.setProperty("--ground-bottom", groundBottom);
      root.style.setProperty("--sun-glow-opacity", String(sunGlowOpacity));
      root.style.setProperty("--ambient-darkness", String(ambientDarkness));

      if (threeReady && scene) {
        scene.background = new window.THREE.Color(skyCore);
        const fogNear = phase > 0.75 ? 20 : 24;
        const fogFar = phase > 0.75 ? 92 : 118;
        scene.fog = new window.THREE.Fog(skyCore, fogNear, fogFar);
        if (skyDomeRef && skyDomeRef.material) {
          skyDomeRef.material.color.set(skyTop);
        }
        if (hemiLightRef) {
          hemiLightRef.color.set(skyTop);
          hemiLightRef.groundColor.set(groundBottom);
          hemiLightRef.intensity = phase > 0.75 ? 0.5 : 0.95;
        }
        if (dirLightRef) {
          dirLightRef.intensity = phase > 0.75 ? 0.55 : 1.15;
        }
        if (animatedWaterMaterials.length) {
          const drift = now * 0.00003;
          animatedWaterMaterials.forEach((waterMat, idx) => {
            if (!waterMat || !waterMat.map || !waterMat.bumpMap) return;
            const speed = 1 + idx * 0.08;
            waterMat.map.offset.x = (drift * speed) % 1;
            waterMat.map.offset.y = (drift * 0.6 * speed) % 1;
            waterMat.bumpMap.offset.x = (drift * 1.4 * speed) % 1;
            waterMat.bumpMap.offset.y = (drift * 1.1 * speed) % 1;
          });
        }
      }
    }

    function getCropModelParts(cropKey) {
      if (cropKey === "carrot") {
        return (
          '<span class="crop-part crop-root"></span>' +
          '<span class="crop-part top-leaf leaf-a"></span>' +
          '<span class="crop-part top-leaf leaf-b"></span>'
        );
      }
      if (cropKey === "tomato") {
        return (
          '<span class="crop-part vine"></span>' +
          '<span class="crop-part tomato-fruit f1"></span>' +
          '<span class="crop-part tomato-fruit f2"></span>' +
          '<span class="crop-part tomato-fruit f3"></span>' +
          '<span class="crop-part star s1"></span>' +
          '<span class="crop-part star s2"></span>'
        );
      }
      if (cropKey === "corn") {
        return (
          '<span class="crop-part stalk"></span>' +
          '<span class="crop-part cob"></span>' +
          '<span class="crop-part husk husk-l"></span>' +
          '<span class="crop-part husk husk-r"></span>' +
          '<span class="crop-part tassel"></span>'
        );
      }
      if (cropKey === "cabbage") {
        return (
          '<span class="crop-part outer-leaf ol"></span>' +
          '<span class="crop-part outer-leaf or"></span>' +
          '<span class="crop-part cabbage-ball"></span>'
        );
      }
      if (cropKey === "strawberry") {
        return (
          '<span class="crop-part stem-top"></span>' +
          '<span class="crop-part cap"></span>' +
          '<span class="crop-part berry"></span>'
        );
      }
      return (
        '<span class="crop-stem"></span>' +
        '<span class="crop-leaf leaf-l"></span>' +
        '<span class="crop-leaf leaf-r"></span>' +
        '<span class="crop-fruit"></span>'
      );
    }

    function ensureThreeLoaded() {
      return new Promise((resolve, reject) => {
        if (window.THREE) {
          resolve(window.THREE);
          return;
        }
        const script = document.createElement("script");
        script.src = "https://unpkg.com/three@0.160.0/build/three.min.js";
        script.onload = () => resolve(window.THREE);
        script.onerror = () => reject(new Error("Three.js 加载失败"));
        document.head.appendChild(script);
      });
    }

    function getPlotWorldPos(plotId) {
      const index = plotId - 1;
      const row = Math.floor(index / FARM_COLS);
      const col = index % FARM_COLS;
      return {
        x: (col - (FARM_COLS - 1) / 2) * 3,
        z: (row - (FARM_ROWS - 1) / 2) * 3
      };
    }

    function clearObject3D(object) {
      while (object.children.length) {
        const child = object.children.pop();
        clearObject3D(child);
        if (child.geometry) child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose && m.dispose());
        } else if (child.material) {
          child.material.dispose();
        }
      }
    }

    function createCrop3D(cropKey, cropColorHex) {
      const THREE_NS = window.THREE;
      const group = new THREE_NS.Group();
      const stemMat = new THREE_NS.MeshStandardMaterial({ color: 0x3f7f24, roughness: 0.68 });
      const leafMat = new THREE_NS.MeshStandardMaterial({ color: 0x4b9b33, roughness: 0.58 });
      const fruitMat = new THREE_NS.MeshStandardMaterial({ color: cropColorHex, roughness: 0.36, metalness: 0.04 });
      const cabbageMat = new THREE_NS.MeshStandardMaterial({ color: 0x5aa53e, roughness: 0.74 });
      const detailMat = new THREE_NS.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.62 });

      if (cropKey === "carrot") {
        const body = new THREE_NS.Mesh(new THREE_NS.ConeGeometry(0.24, 1.02, 10), fruitMat);
        body.rotation.x = Math.PI;
        body.position.y = 0.45;
        group.add(body);
        const ring = new THREE_NS.Mesh(new THREE_NS.TorusGeometry(0.09, 0.02, 8, 16), new THREE_NS.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }));
        ring.position.set(0, 0.98, 0);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        for (let i = 0; i < 3; i += 1) {
          const leaf = new THREE_NS.Mesh(new THREE_NS.ConeGeometry(0.09, 0.52, 7), leafMat);
          leaf.position.set(Math.cos((i / 3) * Math.PI * 2) * 0.07, 0.95, Math.sin((i / 3) * Math.PI * 2) * 0.07);
          group.add(leaf);
        }
      } else if (cropKey === "tomato") {
        const stalk = new THREE_NS.Mesh(new THREE_NS.CylinderGeometry(0.05, 0.05, 0.7, 8), stemMat);
        stalk.position.y = 0.8;
        group.add(stalk);
        const offsets = [[-0.22, 0.4, 0.12], [0.18, 0.45, -0.08], [0.02, 0.55, 0.26]];
        offsets.forEach((o) => {
          const fruit = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.2, 12, 10), fruitMat);
          fruit.position.set(o[0], o[1], o[2]);
          group.add(fruit);
        });
        const crown = new THREE_NS.Mesh(new THREE_NS.ConeGeometry(0.12, 0.16, 6), detailMat);
        crown.position.set(0, 1.08, 0);
        group.add(crown);
      } else if (cropKey === "corn") {
        const stalk = new THREE_NS.Mesh(new THREE_NS.CylinderGeometry(0.06, 0.08, 1.2, 8), stemMat);
        stalk.position.y = 0.72;
        group.add(stalk);
        const cob = new THREE_NS.Mesh(new THREE_NS.CapsuleGeometry(0.16, 0.45, 6, 10), fruitMat);
        cob.position.set(0.12, 0.64, 0);
        cob.rotation.z = -0.35;
        group.add(cob);
        const huskL = new THREE_NS.Mesh(new THREE_NS.BoxGeometry(0.08, 0.6, 0.22), leafMat);
        huskL.position.set(0.02, 0.6, 0.16);
        huskL.rotation.z = 0.28;
        group.add(huskL);
        const huskR = huskL.clone();
        huskR.position.z = -0.16;
        huskR.rotation.z = -0.24;
        group.add(huskR);
      } else if (cropKey === "cabbage") {
        const ball = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.34, 14, 12), cabbageMat);
        ball.position.y = 0.38;
        group.add(ball);
        const leafL = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.21, 10, 8), leafMat);
        leafL.position.set(-0.18, 0.3, 0.08);
        leafL.scale.set(1, 0.55, 0.95);
        group.add(leafL);
        const leafR = leafL.clone();
        leafR.position.x = 0.18;
        group.add(leafR);
      } else if (cropKey === "strawberry") {
        const berry = new THREE_NS.Mesh(new THREE_NS.ConeGeometry(0.24, 0.52, 9), fruitMat);
        berry.position.y = 0.45;
        berry.rotation.x = Math.PI;
        group.add(berry);
        const cap = new THREE_NS.Mesh(new THREE_NS.CylinderGeometry(0.17, 0.09, 0.08, 8), leafMat);
        cap.position.y = 0.75;
        group.add(cap);
        const seedMat = new THREE_NS.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });
        for (let i = 0; i < 8; i += 1) {
          const seed = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.018, 6, 4), seedMat);
          const angle = (i / 8) * Math.PI * 2;
          seed.position.set(Math.cos(angle) * 0.14, 0.46 + ((i % 2) * 0.06), Math.sin(angle) * 0.14);
          group.add(seed);
        }
      } else {
        const fallback = new THREE_NS.Mesh(new THREE_NS.SphereGeometry(0.28, 12, 10), fruitMat);
        fallback.position.y = 0.45;
        group.add(fallback);
      }
      return group;
    }

    function createProceduralTexture(THREE_NS, options) {
      const size = options.size || 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      options.paint(ctx, size);
      const texture = new THREE_NS.CanvasTexture(canvas);
      texture.wrapS = THREE_NS.RepeatWrapping;
      texture.wrapT = THREE_NS.RepeatWrapping;
      texture.repeat.set(options.repeatX || 1, options.repeatY || 1);
      texture.anisotropy = 8;
      if (options.colorTexture !== false && "colorSpace" in texture && THREE_NS.SRGBColorSpace) {
        texture.colorSpace = THREE_NS.SRGBColorSpace;
      }
      texture.needsUpdate = true;
      return texture;
    }

    function createNoiseTexture(THREE_NS, size, repeatX, repeatY, intensity = 1) {
      return createProceduralTexture(THREE_NS, {
        size,
        repeatX,
        repeatY,
        colorTexture: false,
        paint: (ctx, s) => {
          const img = ctx.createImageData(s, s);
          const data = img.data;
          for (let i = 0; i < data.length; i += 4) {
            const shade = Math.floor((72 + Math.random() * 170) * intensity);
            data[i] = shade;
            data[i + 1] = shade;
            data[i + 2] = shade;
            data[i + 3] = 255;
          }
          ctx.putImageData(img, 0, 0);
        }
      });
    }

    function getWorldSurfacePack(THREE_NS) {
      if (worldSurfacePack) return worldSurfacePack;

      const grassMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 24,
        repeatY: 24,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, 0, s);
          grad.addColorStop(0, "#6f9857");
          grad.addColorStop(0.52, "#5f8f4c");
          grad.addColorStop(1, "#4f7f41");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 6200; i += 1) {
            const x = Math.random() * s;
            const y = Math.random() * s;
            const shade = 70 + Math.floor(Math.random() * 80);
            ctx.fillStyle = "rgb(" + (shade - 26) + "," + (shade + 28) + "," + (shade - 32) + ")";
            ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
          for (let i = 0; i < 580; i += 1) {
            ctx.strokeStyle = "rgba(42,68,32," + (0.1 + Math.random() * 0.22).toFixed(2) + ")";
            ctx.lineWidth = 0.8 + Math.random() * 1.2;
            const x = Math.random() * s;
            const y = Math.random() * s;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + (Math.random() - 0.5) * 8, y - (3 + Math.random() * 9));
            ctx.stroke();
          }
        }
      });
      const grassBump = createNoiseTexture(THREE_NS, 256, 26, 26, 1);

      const rockMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 8,
        repeatY: 6,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, s, s);
          grad.addColorStop(0, "#7e857f");
          grad.addColorStop(1, "#525b56");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 10000; i += 1) {
            const v = 90 + Math.floor(Math.random() * 110);
            const alpha = 0.08 + Math.random() * 0.18;
            ctx.fillStyle = "rgba(" + v + "," + (v + 4) + "," + (v - 6) + "," + alpha.toFixed(2) + ")";
            ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 3, 1 + Math.random() * 3);
          }
          for (let i = 0; i < 120; i += 1) {
            ctx.strokeStyle = "rgba(35,40,38,0.22)";
            ctx.lineWidth = 1 + Math.random() * 1.5;
            const x = Math.random() * s;
            const y = Math.random() * s;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + (Math.random() - 0.5) * 42, y + (Math.random() - 0.5) * 30);
            ctx.stroke();
          }
        }
      });
      const rockBump = createNoiseTexture(THREE_NS, 256, 9, 7, 1.05);

      const cliffMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 6,
        repeatY: 4,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, 0, s);
          grad.addColorStop(0, "#8b908a");
          grad.addColorStop(0.5, "#6f766f");
          grad.addColorStop(1, "#565c57");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 260; i += 1) {
            const y = Math.random() * s;
            const alpha = 0.1 + Math.random() * 0.18;
            ctx.strokeStyle = "rgba(40,44,42," + alpha.toFixed(2) + ")";
            ctx.lineWidth = 1 + Math.random() * 3;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(s, y + (Math.random() - 0.5) * 16);
            ctx.stroke();
          }
          for (let i = 0; i < 1900; i += 1) {
            const shade = 70 + Math.floor(Math.random() * 95);
            ctx.fillStyle = "rgba(" + shade + "," + (shade + 3) + "," + (shade - 5) + ",0.25)";
            ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
        }
      });
      const cliffBump = createNoiseTexture(THREE_NS, 256, 7, 5, 1.12);

      const forestMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 14,
        repeatY: 14,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, 0, s);
          grad.addColorStop(0, "#6d8b53");
          grad.addColorStop(1, "#4d6f3f");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 7600; i += 1) {
            const green = 70 + Math.floor(Math.random() * 90);
            ctx.fillStyle = "rgba(" + (green - 35) + "," + green + "," + (green - 38) + ",0.25)";
            ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 2.4, 1 + Math.random() * 2.4);
          }
        }
      });
      const forestBump = createNoiseTexture(THREE_NS, 256, 14, 14, 0.92);

      const sandMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 18,
        repeatY: 18,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, 0, s);
          grad.addColorStop(0, "#c6b38b");
          grad.addColorStop(1, "#aa956e");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 7000; i += 1) {
            const b = 150 + Math.floor(Math.random() * 75);
            ctx.fillStyle = "rgba(" + b + "," + (b - 12) + "," + (b - 38) + ",0.22)";
            ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
        }
      });
      const sandBump = createNoiseTexture(THREE_NS, 256, 16, 16, 0.9);

      const wetSandMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 14,
        repeatY: 14,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, 0, s);
          grad.addColorStop(0, "#a7987b");
          grad.addColorStop(1, "#867a64");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 4200; i += 1) {
            const v = 95 + Math.floor(Math.random() * 75);
            ctx.fillStyle = "rgba(" + v + "," + (v - 8) + "," + (v - 24) + ",0.2)";
            ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 2, 1 + Math.random() * 2);
          }
        }
      });
      const wetSandBump = createNoiseTexture(THREE_NS, 256, 15, 15, 0.85);

      const waterMap = createProceduralTexture(THREE_NS, {
        size: 512,
        repeatX: 9,
        repeatY: 9,
        paint: (ctx, s) => {
          const grad = ctx.createLinearGradient(0, 0, 0, s);
          grad.addColorStop(0, "#5cbad9");
          grad.addColorStop(0.6, "#2e8db7");
          grad.addColorStop(1, "#1f6f97");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, s, s);
          for (let i = 0; i < 300; i += 1) {
            const y = Math.random() * s;
            ctx.strokeStyle = "rgba(198,242,255," + (0.07 + Math.random() * 0.12).toFixed(2) + ")";
            ctx.lineWidth = 1 + Math.random() * 2.6;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(s * 0.25, y + (Math.random() - 0.5) * 15, s * 0.75, y + (Math.random() - 0.5) * 15, s, y);
            ctx.stroke();
          }
        }
      });
      const waterBump = createNoiseTexture(THREE_NS, 256, 10, 10, 1);

      worldSurfacePack = {
        grassMap,
        grassBump,
        rockMap,
        rockBump,
        cliffMap,
        cliffBump,
        forestMap,
        forestBump,
        sandMap,
        sandBump,
        wetSandMap,
        wetSandBump,
        waterMap,
        waterBump
      };
      return worldSurfacePack;
    }
