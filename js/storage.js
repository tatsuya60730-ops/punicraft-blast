// =============================================================================
// ぷにクラ ブラスト — データ保存・進捗＆スコア管理 (js/storage.js)
// =============================================================================
window.PuniBlast = window.PuniBlast || {};

(function (App) {
  const STORAGE_KEY = 'punicraft_blast_save_v1';

  const DEFAULT_BLOCKS = {
    grass: 12,
    pink_brick: 10,
    wood: 8,
    flower: 6,
    cake: 4,
    water: 6,
    glass: 4,
    amethyst: 3,
    diamond: 2,
    star_lamp: 3,
    gold: 2
  };

  // ノーミス達成回数に応じた おへや拡張レベル定義
  const ROOM_LEVELS = [
    { level: 1, minPerfect: 0, grid: 6, maxY: 4, label: 'はじめの しま' },
    { level: 2, minPerfect: 1, grid: 7, maxY: 5, label: 'ひろい しま' },
    { level: 3, minPerfect: 3, grid: 8, maxY: 5, label: 'おおきな しま' },
    { level: 4, minPerfect: 6, grid: 9, maxY: 6, label: 'おしろの しま' },
    { level: 5, minPerfect: 10, grid: 10, maxY: 6, label: 'でんせつの だいしま' }
  ];

  function getRoomLevelInfo(perfectClears = 0) {
    let cur = ROOM_LEVELS[0];
    let next = null;
    for (let i = 0; i < ROOM_LEVELS.length; i++) {
      if (perfectClears >= ROOM_LEVELS[i].minPerfect) {
        cur = ROOM_LEVELS[i];
        next = ROOM_LEVELS[i + 1] || null;
      }
    }
    return { current: cur, next };
  }

  function createDefaultRoom(gridSize = 6) {
    const blocks = [];
    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        blocks.push({ x, y: 0, z, type: 'grass' });
      }
    }
    blocks.push({ x: 1, y: 1, z: 1, type: 'pink_brick' });
    blocks.push({ x: 2, y: 1, z: 1, type: 'pink_brick' });
    blocks.push({ x: 1, y: 2, z: 1, type: 'star_lamp' });
    blocks.push({ x: 4, y: 1, z: 1, type: 'flower' });
    blocks.push({ x: 4, y: 1, z: 4, type: 'cake' });
    blocks.push({ x: 2, y: 1, z: 3, type: 'squishy:strawberry_cake' });
    blocks.push({ x: 3, y: 1, z: 2, type: 'mc:mc_wolf' });
    return blocks;
  }

  function createDefaultOwnedMcItems() {
    const map = {};
    const starters = App.CraftItems
      ? App.CraftItems.getStarterIds()
      : ['mc_wolf', 'mc_pink_sheep', 'mc_cat', 'mc_crafting_table', 'mc_chest', 'mc_bed', 'mc_torch', 'mc_bookshelf'];
    for (const id of starters) map[id] = true;
    return map;
  }

  function syncRoomExpansion(state) {
    const info = getRoomLevelInfo(state.perfectClears || 0);
    const oldSize = state.roomSize || 6;
    const newSize = info.current.grid;
    if (newSize > oldSize) {
      const existing = new Set((state.room || []).map((b) => `${b.x},${b.y},${b.z}`));
      for (let x = 0; x < newSize; x++) {
        for (let z = 0; z < newSize; z++) {
          if ((x >= oldSize || z >= oldSize) && !existing.has(`${x},0,${z}`)) {
            state.room.push({ x, y: 0, z, type: 'grass' });
          }
        }
      }
      state.roomSize = newSize;
      return { expanded: true, oldSize, newSize, levelInfo: info.current };
    }
    state.roomSize = Math.max(oldSize, newSize);
    return { expanded: false, oldSize, newSize: state.roomSize, levelInfo: info.current };
  }

  function createDefaultState() {
    return {
      gems: 20, // あと10こで最初のガチャができる！
      stars: 0, // むずかしいチャレンジで貯まるプレミアムスター
      perfectTickets: 0, // ノーミスクリア専用チケット
      gachaTickets: 0, // 🎟️ 通常ガチャ無料チケット（ハイスコア報酬）
      rareTickets: 0, // 🎫 レア確定チケット（SR以上100%確定！）
      highProbTickets: 0, // ✨🌈 超高確率スペシャルチケット（レインボー・限定・超プレミアム！）
      perfectClears: 0, // 対象ステージでのノーミス達成回数（おへや拡張）
      claimedStagePerfect: {},
      roomSize: 6,
      selectedGrade: 1, // 1〜6
      totalAnswered: 0,
      totalCorrect: 0,
      totalLinesCleared: 0,
      totalStagesCleared: 0,
      bestScore: 0,
      bestEndlessScore: 0,
      bestCombo: 0,
      hardClears: 0,
      daysPlayed: 1,
      lastPlayedDate: new Date().toISOString().slice(0, 10),
      ownedSquishies: {
        strawberry_cake: 1,
        pastel_creeper: 1
      },
      ownedMcItems: createDefaultOwnedMcItems(),
      partnerSquishyId: 'strawberry_cake',
      blocks: Object.assign({}, DEFAULT_BLOCKS),
      // unitId -> { correct, wrong, streak, lastAt }
      unitMastery: {},
      // subject -> { correct, wrong }
      subjectStats: {
        math: { correct: 0, wrong: 0 },
        japanese: { correct: 0, wrong: 0 },
        science: { correct: 0, wrong: 0 },
        social: { correct: 0, wrong: 0 },
        english: { correct: 0, wrong: 0 }
      },
      room: createDefaultRoom(6),
      settings: {
        sound: true,
        bgm: true,
        voice: false,
        showCellHint: true // 盤面の消える行・列プレビュー表示
      }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      const merged = Object.assign(base, parsed);
      merged.settings = Object.assign(base.settings, parsed.settings || {});
      merged.blocks = Object.assign(base.blocks, parsed.blocks || {});
      merged.ownedSquishies = Object.assign({}, base.ownedSquishies, parsed.ownedSquishies || {});
      merged.ownedMcItems = Object.assign({}, base.ownedMcItems, parsed.ownedMcItems || {});
      merged.claimedStagePerfect = Object.assign({}, parsed.claimedStagePerfect || {});
      merged.unitMastery = Object.assign({}, parsed.unitMastery || {});
      merged.subjectStats = Object.assign({}, base.subjectStats, parsed.subjectStats || {});
      for (const k of Object.keys(base.subjectStats)) {
        merged.subjectStats[k] = Object.assign({ correct: 0, wrong: 0 }, merged.subjectStats[k] || {});
      }
      if (!Array.isArray(merged.room) || merged.room.length === 0) {
        merged.room = createDefaultRoom(merged.roomSize || 6);
      }
      syncRoomExpansion(merged);
      const today = new Date().toISOString().slice(0, 10);
      if (merged.lastPlayedDate !== today) {
        merged.daysPlayed = (merged.daysPlayed || 1) + 1;
        merged.lastPlayedDate = today;
      }
      return merged;
    } catch (e) {
      return createDefaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota error
    }
  }

  function reset() {
    const fresh = createDefaultState();
    save(fresh);
    return fresh;
  }

  function recordAnswer(state, unitId, subject, isCorrect) {
    state.totalAnswered = (state.totalAnswered || 0) + 1;
    if (isCorrect) state.totalCorrect = (state.totalCorrect || 0) + 1;

    if (subject) {
      if (!state.subjectStats[subject]) state.subjectStats[subject] = { correct: 0, wrong: 0 };
      if (isCorrect) state.subjectStats[subject].correct++;
      else state.subjectStats[subject].wrong++;
    }

    if (unitId) {
      if (!state.unitMastery[unitId]) {
        state.unitMastery[unitId] = { correct: 0, wrong: 0, streak: 0, lastAt: 0 };
      }
      const entry = state.unitMastery[unitId];
      if (isCorrect) {
        entry.correct++;
        entry.streak++;
      } else {
        entry.wrong++;
        entry.streak = 0;
      }
      entry.lastAt = Date.now();
    }
    save(state);
  }

  function getUnitLevel(state, unitId) {
    // 0: まだ, 1: れんしゅう, 2: できた, 3: キラキラマスター(正解5回以上かつ連続3回以上)
    const entry = state.unitMastery && state.unitMastery[unitId];
    if (!entry || (entry.correct === 0 && entry.wrong === 0)) return 0;
    if (entry.correct >= 5 && entry.streak >= 3) return 3;
    if (entry.correct >= 2 && entry.streak >= 1) return 2;
    return 1;
  }

  function getGradeProgress(state, grade) {
    const units = App.Curriculum ? App.Curriculum.getUnitsByGrade(grade) : [];
    let mastered = 0;
    let perfect = 0;
    for (const u of units) {
      const lv = getUnitLevel(state, u.id);
      if (lv >= 2) mastered++;
      if (lv >= 3) perfect++;
    }
    return { mastered, perfect, total: units.length };
  }

  function getTotalMastered(state) {
    const units = App.Curriculum ? App.Curriculum.getAllUnits() : [];
    let mastered = 0;
    for (const u of units) {
      if (getUnitLevel(state, u.id) >= 2) mastered++;
    }
    return { mastered, total: units.length };
  }

  function getWeakUnits(state, limit = 10, gradeFilter = 0) {
    const list = [];
    for (const [unitId, entry] of Object.entries(state.unitMastery || {})) {
      if (!entry) continue;
      if (entry.wrong > 0 && (entry.streak < 2 || entry.wrong >= entry.correct)) {
        const unit = App.Curriculum ? App.Curriculum.getUnitById(unitId) : null;
        if (!unit) continue;
        if (gradeFilter && unit.grade !== gradeFilter) continue;
        const score = entry.wrong * 3 - entry.streak * 2;
        list.push({ unit, wrong: entry.wrong, correct: entry.correct, score });
      }
    }
    list.sort((a, b) => b.score - a.score);
    return list.slice(0, limit);
  }

  App.Storage = {
    ROOM_LEVELS,
    getRoomLevelInfo,
    syncRoomExpansion,
    load,
    save,
    reset,
    createDefaultRoom,
    recordAnswer,
    getUnitLevel,
    getGradeProgress,
    getTotalMastered,
    getWeakUnits
  };
})(window.PuniBlast);
