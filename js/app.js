// =============================================================================
// ぷにクラ ブラスト — メインアプリコントローラ (js/app.js)
// =============================================================================
window.PuniBlast = window.PuniBlast || {};

(function (App) {
  let state = App.Storage.load();
  let currentTab = 'home';

  // 各画面・モジュールのインスタンス
  let blastGame = null;
  let craftRoom = null;
  let craftPaletteTab = 'blocks';

  // ずかん＆ガチャ
  let collectionTier = 'normal'; // 'miracle' | 'premium' | 'normal'
  let collectionFilter = 'all';
  let collectionPage = 1;
  const PAGE_SIZE = 30;
  let lastGachaSquishy = null;
  let currentGachaKind = 'normal';
  let currentDetailSquishyId = null;

  // まなびマップ状態
  let mapGrade = state.selectedGrade > 0 ? state.selectedGrade : 1;
  let mapSubject = 'all';
  let selectedUnitId = 'g1_math_ten';
  let miniDrillQuestion = null;

  // プレイ中セッション状態
  let session = null;
  let activeQuest = null; // { q, reason, locked, timedOut }
  let questTimerInterval = null;

  // 物理演出デタッチ
  let toastTimer = null;
  let detachPartnerPhysics = null;
  let detachDetailPhysics = null;
  let detachGachaPhysics = null;

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ================= トースト通知 & 紙吹雪 =================
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function launchConfetti(count = 24) {
    const emojis = ['✨', '🌈', '💖', '👑', '🏆', '💎', '💥', '⭐', '🎉'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.left = `${Math.random() * 96 + 2}vw`;
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.setProperty('--sway', `${(Math.random() - 0.5) * 140}px`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2500);
    }
  }

  // ================= クエストタイマー =================
  function stopQuestTimer() {
    if (questTimerInterval) {
      clearInterval(questTimerInterval);
      questTimerInterval = null;
    }
  }

  function startQuestTimer(seconds) {
    stopQuestTimer();
    const wrap = $('quest-timer-wrap');
    if (!seconds || seconds <= 0) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    const totalMs = seconds * 1000;
    const startAt = performance.now();
    if (activeQuest) activeQuest.timedOut = false;

    function update() {
      if (!activeQuest || activeQuest.locked) {
        stopQuestTimer();
        return;
      }
      const remain = Math.max(0, totalMs - (performance.now() - startAt));
      $('quest-timer-fill').style.width = `${(remain / totalMs) * 100}%`;
      const secLeft = Math.ceil(remain / 1000);
      $('quest-timer-text').textContent = remain > 0 ? `⏱️ あと${secLeft}びょう` : '⏱️ ゆっくりOK!';
      if (remain <= 0) {
        activeQuest.timedOut = true;
        stopQuestTimer();
      }
    }

    update();
    questTimerInterval = setInterval(update, 100);
  }

  // ================= ヘッダー同期 =================
  function syncHeader() {
    $('gem-count').textContent = state.gems || 0;
    $('star-count').textContent = state.stars || 0;
    $('bgm-toggle-btn').textContent = state.settings.bgm ? '🎵' : '🔇';
    $('sound-toggle-btn').textContent = state.settings.sound ? '🔊' : '🔈';
    App.Sound.setEnabled(state.settings.sound);
    App.Sound.setBgmEnabled(state.settings.bgm);
    App.Sound.setVoiceEnabled(state.settings.voice);
  }

  // ================= 画面切り替え =================
  function switchTab(tab) {
    if (tab !== 'game') {
      stopQuestTimer();
      if (blastGame) blastGame.stop();
      $('modal-quest').classList.add('hidden');
      $('modal-rescue').classList.add('hidden');
      App.Sound.setBgmTrack('home');
    }

    currentTab = tab;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = $(`screen-${tab}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-pill, .bnav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'home') {
      renderHome();
    } else if (tab === 'craft') {
      ensureCraftRoom();
      renderCraftPalette();
      setTimeout(() => { if (craftRoom) craftRoom.render(); }, 40);
    } else if (tab === 'collection') {
      renderCollection();
    } else if (tab === 'map') {
      renderMap();
    } else if (tab === 'game') {
      setTimeout(() => { if (blastGame) blastGame.resize(); }, 30);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ================= ホーム画面描画 =================
  function renderHome() {
    syncHeader();

    // パートナースクイーズ
    const partner = App.Squishies.getById(state.partnerSquishyId);
    const wrap = $('partner-squishy');
    wrap.innerHTML = partner.svg();
    if (detachPartnerPhysics) detachPartnerPhysics();
    detachPartnerPhysics = App.Squishies.attachSquishyPhysics(wrap, {
      color: partner.color,
      onSquish() {
        const lines = [
          partner.phrase,
          'ぷにゅっ♡ パズルで 5教科マスターしよ！',
          'ラインを消して キラキラコンボだ〜✨',
          'きょうも いっしょに がんばろうね！'
        ];
        $('partner-speech').textContent = lines[Math.floor(Math.random() * lines.length)];
      }
    });

    const tot = App.Storage.getTotalMastered(state);
    $('home-mastered').textContent = `${tot.mastered} / ${tot.total}`;
    $('home-best-score').textContent = (state.bestScore || 0).toLocaleString();
    $('home-tickets').textContent = `${state.perfectTickets || 0}まい`;
    if ($('home-gacha-tickets')) $('home-gacha-tickets').textContent = state.gachaTickets || 0;
    if ($('home-rare-tickets')) $('home-rare-tickets').textContent = state.rareTickets || 0;
    if ($('home-high-tickets')) $('home-high-tickets').textContent = state.highProbTickets || 0;
    const gachaShortcut = $('home-gacha-shortcut');
    if (gachaShortcut) {
      if ((state.gachaTickets || 0) > 0) {
        gachaShortcut.innerHTML = `🎁 宝箱ガチャをひく <span class="badge-inline">🎟️チケ無料(${state.gachaTickets})</span>`;
      } else {
        gachaShortcut.innerHTML = `🎁 宝箱ガチャをひく <span class="badge-inline">💎30</span>`;
      }
    }

    const selGrade = state.selectedGrade !== undefined ? state.selectedGrade : 1;
    const isAllGrades = selGrade === 0;
    const gTheme = isAllGrades
      ? { grade: 0, name: 'ぜんがくねん（1〜6年）', short: '1〜6年', icon: '🌈', color: '#EC4899', bg: '#FFE8F4', block: 'rainbow_block', sub: '全54単元・5教科ミックス' }
      : App.Curriculum.GRADE_THEMES[selGrade];
    $('selected-grade-label').textContent = `いま：${gTheme.icon} ${gTheme.name}（${gTheme.sub}）`;
    $('play-modes-heading').textContent = `💥 ${gTheme.name}の ブロックブラスト！`;

    // 学年カード (🌈ぜんがくねん + 1〜6年)
    const gradeGrid = $('grade-grid');
    gradeGrid.innerHTML = '';

    // 🌈 ぜんがくねん（1〜6年 全教科・全54単元ミックス）カード
    const allPct = tot.total > 0 ? Math.round((tot.mastered / tot.total) * 100) : 0;
    const allBtn = document.createElement('button');
    allBtn.className = `grade-card grade-card-all${isAllGrades ? ' active' : ''}`;
    allBtn.style.setProperty('--g-color', '#EC4899');
    allBtn.style.setProperty('--g-bg', '#FFE8F4');
    allBtn.innerHTML = `
      <div class="gc-top">
        <span class="gc-ic">🌈</span>
        <span class="gc-num">ぜんがくねん</span>
      </div>
      <div class="gc-count">全54単元 ${tot.mastered} / ${tot.total}</div>
      <div class="gc-bar"><div class="gc-bar-fill" style="width:${allPct}%;background:linear-gradient(90deg,#FF7EB3,#A78BFA,#38BDF8)"></div></div>
    `;
    allBtn.addEventListener('click', () => {
      state.selectedGrade = 0;
      App.Storage.save(state);
      App.Sound.playPop();
      renderHome();
    });
    gradeGrid.appendChild(allBtn);

    for (let g = 1; g <= 6; g++) {
      const th = App.Curriculum.GRADE_THEMES[g];
      const prog = App.Storage.getGradeProgress(state, g);
      const pct = prog.total > 0 ? Math.round((prog.mastered / prog.total) * 100) : 0;
      const btn = document.createElement('button');
      btn.className = `grade-card${selGrade === g ? ' active' : ''}`;
      btn.style.setProperty('--g-color', th.color);
      btn.style.setProperty('--g-bg', th.bg);
      btn.innerHTML = `
        <div class="gc-top">
          <span class="gc-ic">${th.icon}</span>
          <span class="gc-num">${th.name}</span>
        </div>
        <div class="gc-count">単元 ${prog.mastered} / ${prog.total}</div>
        <div class="gc-bar"><div class="gc-bar-fill" style="width:${pct}%;background:${th.color}"></div></div>
      `;
      btn.addEventListener('click', () => {
        state.selectedGrade = g;
        mapGrade = g;
        App.Storage.save(state);
        App.Sound.playPop();
        renderHome();
      });
      gradeGrid.appendChild(btn);
    }

    // 選択学年の総合・教科別・単元ランダム ブロックブラストコース
    const isLower = !isAllGrades && selGrade <= 2;
    const weakCount = App.Storage.getWeakUnits(state, 20, isAllGrades ? 0 : selGrade).length;
    const courses = [
      {
        id: 'all',
        icon: '🌈',
        title: isAllGrades ? '1〜6年 全教科ブラスト' : `${gTheme.name} 全教科ブラスト`,
        desc: isAllGrades
          ? '小学1〜6年の 全5教科・全54単元からランダム出題！ ハイスコアでスペシャルチケGET'
          : `${gTheme.name}の 全5教科（さんすう・こくご・${isLower ? 'せいかつ' : 'りか'}・しゃかい・えいご）ミックス！`,
        badge: '🏆ノーミス対象',
        accent: '#FF7EB3',
        config: {
          mode: 'endless',
          stageKey: `g${selGrade}_all`,
          title: `${gTheme.icon} ${gTheme.short} 全教科ブラスト`,
          grade: selGrade,
          subject: 'all',
          randomUniform: true,
          eligibleNoMiss: true,
          hard: false
        }
      },
      {
        id: 'random_unit',
        icon: '🎲',
        title: '単元ランダム ルーレット',
        desc: isAllGrades
          ? '全54単元から 毎回ランダムに1単元がえらばれる ドキドキ特訓！'
          : `${gTheme.name}の 全9単元から 毎回ランダムに1単元がえらばれるよ！`,
        badge: '🎲 毎回おまかせ',
        accent: '#06B6D4',
        onClick: () => {
          const pool = isAllGrades ? App.Curriculum.getAllUnits() : App.Curriculum.getUnitsByGrade(selGrade);
          const picked = pool[Math.floor(Math.random() * pool.length)];
          const subj = App.Curriculum.SUBJECTS[picked.subject];
          showToast(`🎲 ルーレット結果：${picked.grade}年 ${subj.name}「${picked.title}」！`);
          startBlastSession({
            mode: 'endless',
            stageKey: `rand_${picked.id}`,
            title: `🎲 ${picked.grade}年 ${picked.icon} ${picked.title}`,
            grade: picked.grade,
            subject: picked.subject,
            unitId: picked.id,
            eligibleNoMiss: false,
            hard: false
          });
        }
      },
      {
        id: 'math',
        icon: '🔢',
        title: 'さんすう 計算＆ずけい',
        desc: isAllGrades
          ? '1〜6年の全18算数単元（計算・面積・割合・速さ等）からランダム出題！'
          : isLower
          ? '10づくり・九九・たしひき算・とけいでブラスト！'
          : 'わり算・面積・小数分数・速さでブラスト！',
        badge: '人気No.1',
        accent: '#FF6EA9',
        config: {
          mode: 'stage',
          stageKey: `g${selGrade}_math`,
          title: `🔢 ${gTheme.short} さんすうブラスト`,
          grade: selGrade,
          subject: 'math',
          targetLines: 5,
          targetQuests: 4,
          eligibleNoMiss: false,
          hard: false
        }
      },
      {
        id: 'japanese',
        icon: '📖',
        title: 'こくご ことば＆かんじ',
        desc: isAllGrades
          ? '1〜6年のことば・ことわざ・慣用句・四字熟語・故事成語・漢字ミックス！'
          : isLower
          ? '反対ことば・漢字・かぞえかたでブラスト！'
          : 'ローマ字・慣用句・四字熟語・故事成語でブラスト！',
        badge: 'ことば力',
        accent: '#F59E0B',
        config: {
          mode: 'stage',
          stageKey: `g${selGrade}_japanese`,
          title: `📖 ${gTheme.short} こくごブラスト`,
          grade: selGrade,
          subject: 'japanese',
          targetLines: 5,
          targetQuests: 4,
          eligibleNoMiss: false,
          hard: false
        }
      },
      {
        id: 'science',
        icon: '🔬',
        title: isLower ? 'せいかつ いきもの発見' : 'りか・せいかつ 発見ブラスト',
        desc: isAllGrades
          ? '1〜6年の生き物・植物・星・電気・ふりこ・てこ・水溶液ミックス！'
          : isLower
          ? '花・やさい・むしの ふしぎを学びながら消そう！'
          : 'こん虫・星・電気・ふりこ・水溶液でブラスト！',
        badge: isLower ? 'せいかつ' : 'りか',
        accent: '#10B981',
        config: {
          mode: 'stage',
          stageKey: `g${selGrade}_science`,
          title: `🔬 ${gTheme.short} ${isLower ? 'せいかつ' : 'りか'}ブラスト`,
          grade: selGrade,
          subject: 'science',
          targetLines: 5,
          targetQuests: 4,
          eligibleNoMiss: false,
          hard: false
        }
      },
      {
        id: 'social',
        icon: '🌍',
        title: isLower ? 'きせつ＆まちたんけん' : 'しゃかい 地図・都道府県・歴史',
        desc: isAllGrades
          ? '1〜6年の行事・地図記号・47都道府県・日本の国土・歴史ミックス！'
          : isLower
          ? 'ぎょうじ・まちのしごとを楽しくパズル学習！'
          : '地図記号・47都道府県・日本の国土・歴史でブラスト！',
        badge: 'しゃかい',
        accent: '#3B82F6',
        config: {
          mode: 'stage',
          stageKey: `g${selGrade}_social`,
          title: `🌍 ${gTheme.short} しゃかいブラスト`,
          grade: selGrade,
          subject: 'social',
          targetLines: 5,
          targetQuests: 4,
          eligibleNoMiss: false,
          hard: false
        }
      },
      {
        id: 'english',
        icon: '🔤',
        title: 'えいご ワードブラスト',
        desc: isAllGrades
          ? '🔊発音つき！ 1〜6年の英単語・会話・道案内・過去形ミックス！'
          : '🔊ネイティブ発音つき！ 単語や会話でパズルしよう！',
        badge: '🔊発音つき',
        accent: '#8B5CF6',
        config: {
          mode: 'stage',
          stageKey: `g${selGrade}_english`,
          title: `🔤 ${gTheme.short} えいごブラスト`,
          grade: selGrade,
          subject: 'english',
          targetLines: 5,
          targetQuests: 4,
          eligibleNoMiss: false,
          hard: false
        }
      },
      {
        id: 'rescue',
        icon: '💖',
        title: 'にがて レスキュー',
        desc: weakCount > 0 ? `まちがえた ${weakCount}単元を 優先して楽しく復習！` : 'いま苦手なし！ 復習ミックスでブラストしよう✨',
        badge: weakCount > 0 ? `要復習 ${weakCount}` : 'バッチリ✨',
        accent: '#EC4899',
        config: {
          mode: 'rescue',
          stageKey: `g${selGrade}_rescue`,
          title: `💖 にがてレスキュー`,
          grade: selGrade,
          subject: 'all',
          targetLines: 4,
          targetQuests: 4,
          eligibleNoMiss: false,
          hard: false
        }
      }
    ];

    const modesGrid = $('play-modes-grid');
    modesGrid.innerHTML = '';
    for (const c of courses) {
      const card = document.createElement('button');
      card.className = 'course-card';
      card.style.setProperty('--c-accent', c.accent);
      card.innerHTML = `
        <div class="cc-top">
          <span class="cc-ic">${c.icon}</span>
          <span class="cc-badge">${c.badge}</span>
        </div>
        <div class="cc-title">${c.title}</div>
        <div class="cc-desc">${c.desc}</div>
      `;
      card.addEventListener('click', () => {
        App.Sound.playPop();
        if (c.onClick) c.onClick();
        else startBlastSession(c.config);
      });
      modesGrid.appendChild(card);
    }

    // 🔥 むずかしい チャレンジ（3種：スピード／頭脳逆算／全学年マスター — 全コースゲームオーバーまでハイスコア挑戦！）
    const hards = [
      {
        icon: '⚡',
        title: `スピード 総合チャレンジ（${gTheme.short}）`,
        desc: '1問12びょうタイマー＆全教科ランダム！ 1,000点〜🌟、高スコアで🎫レア確定＆🌈高確率チケ！',
        badge: '🌟報酬 / 🏆対象',
        config: {
          mode: 'endless',
          stageKey: `hard_speed_g${selGrade}`,
          title: `⚡ ${gTheme.short} スピード総合`,
          grade: selGrade,
          subject: 'all',
          randomUniform: true,
          timeLimitSec: 12,
          eligibleNoMiss: true,
          hard: true
        }
      },
      {
        icon: '🧩',
        title: `頭脳パズル＆逆算マスター（${gTheme.short}）`,
        desc: '大きめブロック多め＆むずかしめ応用問題！ 限界までスコアを伸ばして🌟＆スペシャルチケGET！',
        badge: '🌟報酬 / 🏆対象',
        config: {
          mode: 'endless',
          stageKey: `hard_brain_g${selGrade}`,
          title: `🧩 ${gTheme.short} 頭脳マスター`,
          grade: selGrade,
          subject: 'all',
          randomUniform: true,
          eligibleNoMiss: true,
          hard: true
        }
      },
      {
        icon: '👑',
        title: '1〜6年 全教科・全54単元マスター',
        desc: `全学年・全5教科の限界ハイスコア挑戦！（最高 ${(state.bestEndlessScore || 0).toLocaleString()}点） 高スコアで豪華チケ量産！`,
        badge: '👑 総まとめ / 🏆対象',
        config: {
          mode: 'endless',
          stageKey: 'hard_all_grades_master',
          title: '👑 1〜6年 全教科マスター',
          grade: 0,
          subject: 'all',
          randomUniform: true,
          eligibleNoMiss: true,
          hard: true
        }
      }
    ];

    const hardGrid = $('hard-grid');
    hardGrid.innerHTML = '';
    for (const h of hards) {
      const card = document.createElement('button');
      card.className = 'hard-card';
      card.innerHTML = `
        <div class="hc-top">
          <span class="hc-ic">${h.icon}</span>
          <span class="hc-badge">${h.badge}</span>
        </div>
        <div class="hc-title">${h.title}</div>
        <div class="hc-desc">${h.desc}</div>
      `;
      card.addEventListener('click', () => {
        App.Sound.playPop();
        startBlastSession(h.config);
      });
      hardGrid.appendChild(card);
    }
  }

  // ================= ブロックブラスト セッション管理 =================
  function ensureBlastGame() {
    if (blastGame) return blastGame;
    blastGame = App.Blast.createBlastGame({
      boardCanvas: $('blast-board-canvas'),
      dragCanvas: $('blast-drag-canvas'),
      traySlots: [0, 1, 2].map((i) => ({
        slotEl: $(`tray-slot-${i}`),
        canvasEl: $(`tray-canvas-${i}`),
        metaEl: $(`tray-meta-${i}`)
      })),
      callbacks: {
        onStateChange: handleBlastStateChange,
        onMoveResolved: handleBlastMoveResolved,
        onToolUsed: handleBlastToolUsed,
        onLockTap: handleLockTap
      }
    });
    return blastGame;
  }

  function startBlastSession(config) {
    ensureBlastGame();
    session = {
      config: Object.assign({}, config),
      questsAnswered: 0,
      questsCorrect: 0,
      questsWrong: 0,
      rescueUsed: false,
      items: { bomb: 1, laser: 0, shuffle: 1 },
      starsCollected: 0,
      recentQuestions: [],
      ended: false,
      pendingNoMovesAfterQuest: false,
      lastDiffLevel: 1,
      announcedGachaTk: 0,
      announcedRareTk: 0,
      announcedHighTk: 0
    };

    $('game-mode-title').textContent = config.title || '💥 ブロックブラスト';
    App.Sound.setBgmTrack(config.hard ? 'hard' : 'quiz');
    switchTab('game');

    blastGame.setShowCellHint(state.settings.showCellHint !== false);
    blastGame.start(config);
    updateSessionHUD();
  }

  // スコアに応じたリアルタイム獲得報酬を計算
  function computeRunRewards(score, lines, questsCorrect, questsWrong, rescueUsed, cfg, starsCollected) {
    const hasActivity = score > 0 || questsCorrect > 0 || lines > 0;
    const gems = hasActivity
      ? Math.max(4, Math.floor(score / 45) + lines * 2 + questsCorrect * 3 + starsCollected * 2 + (cfg.hard ? 6 : 0))
      : 0;
    const gachaTickets = Math.floor(score / 700);
    const rareTickets = score >= 1500 ? 1 + Math.floor((score - 1500) / 2000) : 0;
    const highProbTickets = score >= 2800 ? 1 + Math.floor((score - 2800) / 2800) : 0;
    const stars = cfg.hard
      ? (score >= 4500 ? 3 : score >= 2500 ? 2 : score >= 1000 ? 1 : 0)
      : 0;
    const isNoMiss = !!(cfg.eligibleNoMiss && score >= 1200 && questsCorrect >= 3 && questsWrong === 0 && !rescueUsed);
    return { gems, gachaTickets, rareTickets, highProbTickets, stars, isNoMiss };
  }

  // 次のチケット報酬マイルストーンを計算
  function getNextMilestone(score) {
    const nextGacha = (Math.floor(score / 700) + 1) * 700;
    const nextRare = score < 1500 ? 1500 : 1500 + (Math.floor((score - 1500) / 2000) + 1) * 2000;
    const nextHigh = (Math.floor(score / 2800) + 1) * 2800;
    const candidates = [
      { target: nextGacha, label: '🎟️ガチャチケ', prev: nextGacha - 700 },
      { target: nextRare, label: '🎫レア確定チケ', prev: nextRare === 1500 ? 0 : nextRare - 2000 },
      { target: nextHigh, label: '🌈高確率チケ', prev: nextHigh - 2800 }
    ];
    candidates.sort((a, b) => a.target - b.target);
    const top = candidates[0];
    const span = Math.max(1, top.target - top.prev);
    const pct = Math.max(0, Math.min(100, Math.round(((score - top.prev) / span) * 100)));
    return {
      target: top.target,
      remain: Math.max(0, top.target - score),
      label: top.label,
      pct
    };
  }

  function updateSessionHUD() {
    if (!session || !blastGame) return;
    const st = blastGame.getStats();
    const cfg = session.config;
    const diff = App.Curriculum.getDifficultyInfo(st.score);

    $('game-score').textContent = st.score.toLocaleString();
    $('game-combo-text').textContent = st.combo;
    $('game-combo-pill').classList.toggle('hot', st.combo >= 2);

    $('goal-lines-text').textContent = `${st.linesCleared}れつ`;
    $('goal-quests-text').textContent = `${session.questsCorrect}もん (${diff.label.split(' ')[1]})`;
    $('goal-lines-pill').classList.toggle('achieved', st.linesCleared >= 5);
    $('goal-quests-pill').classList.toggle('achieved', diff.level >= 3);

    // 獲得予定ごほうび＆次のマイルストーンバー更新
    const rew = computeRunRewards(st.score, st.linesCleared, session.questsCorrect, session.questsWrong, session.rescueUsed, cfg, session.starsCollected);
    const parts = [`💎${rew.gems}`];
    if (rew.gachaTickets > 0) parts.push(`🎟️${rew.gachaTickets}`);
    if (rew.rareTickets > 0) parts.push(`🎫${rew.rareTickets}`);
    if (rew.highProbTickets > 0) parts.push(`🌈${rew.highProbTickets}`);
    if (rew.stars > 0) parts.push(`🌟${rew.stars}`);
    $('rmb-earned').textContent = `🎁 予定：${parts.join(' ')}`;

    const ms = getNextMilestone(st.score);
    $('rmb-next').textContent = `つぎ ${ms.label} まで ${ms.remain}点`;
    $('rmb-fill').style.width = `${ms.pct}%`;

    // マイルストーン達成＆問題レベルアップのお祝い通知
    if (rew.highProbTickets > session.announcedHighTk) {
      session.announcedHighTk = rew.highProbTickets;
      App.Sound.playMiracleFanfare();
      showToast(`🌈 ${st.score.toLocaleString()}点突破！ 超高確率スペシャルチケット解放!!`);
    } else if (rew.rareTickets > session.announcedRareTk) {
      session.announcedRareTk = rew.rareTickets;
      App.Sound.playLegendFanfare();
      showToast(`🎫 ${st.score.toLocaleString()}点突破！ レア確定チケット解放!!`);
    } else if (rew.gachaTickets > session.announcedGachaTk) {
      session.announcedGachaTk = rew.gachaTickets;
      App.Sound.playFanfare();
      showToast(`🎟️ ${st.score.toLocaleString()}点突破！ 宝箱ガチャチケット解放!!`);
    } else if (diff.level > session.lastDiffLevel) {
      session.lastDiffLevel = diff.level;
      showToast(`🔥 レベルアップ！ もんだいが ${diff.label} になったよ！`);
    }
    session.lastDiffLevel = Math.max(session.lastDiffLevel, diff.level);

    const pct = Math.min(100, Math.round(st.questGauge || 0));
    $('quest-gauge-pct').textContent = `${pct}%`;
    $('quest-gauge-fill').style.width = `${pct}%`;

    // アイテムバー同期
    const items = session.items;
    $('item-bomb-cnt').textContent = items.bomb;
    $('item-laser-cnt').textContent = items.laser;
    $('item-shuffle-cnt').textContent = items.shuffle;

    $('item-bomb-btn').classList.toggle('empty', items.bomb <= 0);
    $('item-laser-btn').classList.toggle('empty', items.laser <= 0);
    $('item-shuffle-btn').classList.toggle('empty', items.shuffle <= 0);

    $('item-bomb-btn').classList.toggle('active', st.activeTool === 'bomb');
    $('item-laser-btn').classList.toggle('active', st.activeTool === 'laser');

    if (st.activeTool === 'bomb') {
      $('blast-board-tip').textContent = '💣 3×3ボム準備OK！ けしたい場所をタップしてドカンと消そう！';
    } else if (st.activeTool === 'laser') {
      $('blast-board-tip').textContent = '⚡ 十字レーザー準備OK！ けしたいタテ・ヨコの交点をタップ！';
    } else {
      $('blast-board-tip').textContent = 'ゲームオーバーまでスコアを伸ばそう！ 🔒カギはタップでも問題に挑戦！';
    }
  }

  function handleBlastStateChange() {
    updateSessionHUD();
  }

  function handleBlastMoveResolved(ev) {
    if (!session || session.ended) return;
    if (ev.starsCleared > 0) {
      session.starsCollected += ev.starsCleared;
    }
    updateSessionHUD();

    // カギ消去またはゲージ満タンで学習クエスト自動発動！
    if (ev.questTriggered) {
      session.pendingNoMovesAfterQuest = ev.noMovesLeft;
      setTimeout(() => {
        if (!session || session.ended) return;
        openQuestModal(ev.triggerReason === 'lock' ? 'lock' : 'gauge');
      }, 360);
      return;
    }

    if (ev.noMovesLeft) {
      handleNoMovesLeft();
    }
  }

  function handleBlastToolUsed(ev) {
    if (!session || session.ended) return;
    if (ev.tool === 'bomb' && session.items.bomb > 0) session.items.bomb--;
    if (ev.tool === 'laser' && session.items.laser > 0) session.items.laser--;
    if (ev.starsCleared > 0) session.starsCollected += ev.starsCleared;
    updateSessionHUD();

    if (ev.locksCleared > 0) {
      setTimeout(() => {
        if (!session || session.ended) return;
        openQuestModal('lock');
      }, 360);
    }
  }

  function handleLockTap() {
    if (!session || session.ended || activeQuest) return;
    openQuestModal('lock');
  }

  function handleNoMovesLeft() {
    if (!session || session.ended) return;
    // おたすけアイテムを持っているならヒントを出すだけ（詰みではない）
    if (session.items.bomb > 0 || session.items.laser > 0 || session.items.shuffle > 0) {
      showToast('💡 おける場所がないよ！ 💣ボム・⚡レーザー・🔄入れかえを使おう！');
      return;
    }
    // レスキュー復活がまだ使えるならモーダルを表示
    if (!session.rescueUsed) {
      blastGame.setPaused(true);
      $('modal-rescue').classList.remove('hidden');
      return;
    }
    // ゲームオーバーでリザルト＆ごほうび精算！
    finishSession();
  }

  // ================= ✨ 学習クエストモーダル =================
  function openQuestModal(reason) {
    if (!session || session.ended || activeQuest) return;
    blastGame.setPaused(true);

    const curScore = blastGame ? blastGame.getStats().score : 0;
    const q = App.Curriculum.pickQuestion(session.config, state, session.recentQuestions, curScore);
    if (!q) {
      blastGame.setPaused(false);
      return;
    }
    session.recentQuestions.push(q.q);
    if (session.recentQuestions.length > 10) session.recentQuestions.shift();

    activeQuest = { q, reason, locked: false, timedOut: false };

    const reasonLabels = {
      gauge: '✨ まなびゲージ満タン！ クエスト発動！',
      lock: '🔓 カギブロック解除クエスト！',
      manual: '💣 アイテムGET クエスト！',
      rescue: '💖 レスキュー復活クエスト！'
    };
    const diff = q.difficulty || App.Curriculum.getDifficultyInfo(curScore);
    $('quest-reason-pill').textContent = `${reasonLabels[reason] || '✨ まなびクエスト！'}（${diff.label}）`;
    $('quest-subj-pill').textContent = `${q.subjectInfo.icon} ${q.grade}年 ${q.subjectInfo.name}`;
    $('quest-subj-pill').style.background = q.subjectInfo.bg;
    $('quest-subj-pill').style.color = q.subjectInfo.color;
    $('quest-unit-name').textContent = `${q.unitIcon} ${q.unitTitle}`;
    $('quest-question-text').textContent = q.q;

    const visWrap = $('quest-visual-wrap');
    if (q.visualSvg) {
      visWrap.innerHTML = q.visualSvg;
      visWrap.classList.remove('hidden');
    } else {
      visWrap.innerHTML = '';
      visWrap.classList.add('hidden');
    }

    const choicesEl = $('quest-choices-grid');
    choicesEl.innerHTML = '';
    q.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quest-choice-btn';
      btn.dataset.idx = String(idx);
      btn.textContent = choice;
      btn.addEventListener('click', () => handleQuestAnswer(choice, btn));
      choicesEl.appendChild(btn);
    });

    $('quest-feedback').classList.add('hidden');
    $('quest-continue-row').classList.add('hidden');
    $('modal-quest').classList.remove('hidden');

    if (session.config.timeLimitSec) {
      startQuestTimer(session.config.timeLimitSec);
    } else {
      stopQuestTimer();
      $('quest-timer-wrap').classList.add('hidden');
    }

    // 英語問題または読み上げON時は音声再生
    if (state.settings.voice || q.speakLang === 'en-US') {
      App.Sound.speak(q.speak, q.speakLang, q.speakLang === 'en-US');
    }
  }

  function handleQuestAnswer(selectedChoice, btnEl) {
    if (!activeQuest || activeQuest.locked || !session) return;
    activeQuest.locked = true;
    stopQuestTimer();

    const { q, reason, timedOut } = activeQuest;
    const isCorrect = selectedChoice === q.a;
    session.questsAnswered++;

    App.Storage.recordAnswer(state, q.unitId, q.subject, isCorrect);

    // ボタンの色づけ
    const allBtns = $('quest-choices-grid').querySelectorAll('.quest-choice-btn');
    allBtns.forEach((b) => {
      b.disabled = true;
      if (b.textContent === q.a) b.classList.add('correct');
      else if (b === btnEl && !isCorrect) b.classList.add('wrong');
    });

    const fb = $('quest-feedback');
    fb.classList.remove('hidden');

    if (isCorrect) {
      session.questsCorrect++;
      App.Sound.playCorrect(session.questsCorrect);

      let rewardMsg = '';
      if (reason === 'rescue') {
        session.rescueUsed = true;
        rewardMsg = '💖 レスキュー大成功！ 真ん中を消して復活するよ！';
      } else {
        // アイテムごほうび付与！
        const roll = Math.random();
        if (roll < 0.45) {
          session.items.bomb++;
          rewardMsg = '💣 3×3ボム +1 ゲット！';
        } else if (roll < 0.78) {
          session.items.laser++;
          rewardMsg = '⚡ 十字レーザー +1 ゲット！';
        } else {
          session.items.shuffle++;
          rewardMsg = '🔄 ピース入れかえ +1 ゲット！';
        }
        state.gems = (state.gems || 0) + 2;
        App.Storage.save(state);
        syncHeader();
      }

      fb.className = 'quest-feedback ok';
      fb.innerHTML = `⭕ <strong>だいせいかい！${timedOut ? '（ゆっくりOK!）' : ''}</strong> ${rewardMsg}<br>💡 ${escapeHtml(q.explain)}`;
      $('quest-continue-btn').textContent = reason === 'rescue' ? '💖 パズルに復活する！' : '💥 パズルにもどる！';
    } else {
      session.questsWrong++;
      App.Sound.playWrong();
      fb.className = 'quest-feedback ng';
      fb.innerHTML = `おしい！ 正解は「<strong>${escapeHtml(q.a)}</strong>」だよ。<br>💡 ${escapeHtml(q.explain)}`;
      $('quest-continue-btn').textContent = reason === 'rescue' ? 'けっかをみる' : '💥 パズルをつづける';
    }

    $('quest-continue-row').classList.remove('hidden');
  }

  function closeQuestAndResume() {
    if (!activeQuest || !session) return;
    const { reason } = activeQuest;
    const wasCorrect = $('quest-feedback').classList.contains('ok');
    activeQuest = null;
    $('modal-quest').classList.add('hidden');

    if (reason === 'rescue') {
      if (wasCorrect) {
        blastGame.setPaused(false);
        blastGame.rescueClearCenter();
        updateSessionHUD();
      } else {
        finishSession();
      }
      return;
    }

    blastGame.setPaused(false);
    if (wasCorrect) {
      blastGame.rewardBoardBoost();
    }
    updateSessionHUD();

    if (session.pendingNoMovesAfterQuest) {
      session.pendingNoMovesAfterQuest = false;
      const st = blastGame.getStats();
      if (!st.canPlaceAny) {
        handleNoMovesLeft();
      }
    }
  }

  // ================= ゲームオーバー＆ハイスコア報酬精算 =================
  function finishSession() {
    if (!session || session.ended) return;
    session.ended = true;
    stopQuestTimer();
    $('modal-quest').classList.add('hidden');
    $('modal-rescue').classList.add('hidden');

    const cfg = session.config;
    const st = blastGame ? blastGame.getStats() : { score: 0, linesCleared: 0, maxCombo: 0 };
    if (blastGame) blastGame.stop();
    App.Sound.setBgmTrack('home');

    // 記録更新
    const isNewRecord = st.score > (state.bestScore || 0);
    state.totalLinesCleared = (state.totalLinesCleared || 0) + st.linesCleared;
    if (st.score > (state.bestScore || 0)) state.bestScore = st.score;
    if (st.score > (state.bestEndlessScore || 0)) state.bestEndlessScore = st.score;
    if (st.maxCombo > (state.bestCombo || 0)) state.bestCombo = st.maxCombo;
    if (st.score >= 500) state.totalStagesCleared = (state.totalStagesCleared || 0) + 1;

    const rew = computeRunRewards(
      st.score,
      st.linesCleared,
      session.questsCorrect,
      session.questsWrong,
      session.rescueUsed,
      cfg,
      session.starsCollected
    );

    state.gems = (state.gems || 0) + rew.gems;
    state.gachaTickets = (state.gachaTickets || 0) + rew.gachaTickets;
    state.rareTickets = (state.rareTickets || 0) + rew.rareTickets;
    state.highProbTickets = (state.highProbTickets || 0) + rew.highProbTickets;
    if (rew.stars > 0) {
      state.stars = (state.stars || 0) + rew.stars;
      state.hardClears = (state.hardClears || 0) + 1;
    }

    // ブロック報酬（スコアが高いほどたくさんもらえる！）
    const gTheme = cfg.grade === 0 ? null : App.Curriculum.GRADE_THEMES[cfg.grade || 1];
    const mainBlockKey = gTheme ? gTheme.block : 'amethyst';
    const blockPool = ['pink_brick', 'wood', 'flower', 'cake', 'water', 'glass', 'amethyst', 'diamond', 'star_lamp', 'gold'];
    const bonusBlockKey = blockPool[Math.floor(Math.random() * blockPool.length)];
    const mainQty = Math.max(2, Math.min(12, 2 + Math.floor(st.score / 500)));
    const bonusQty = Math.max(1, Math.min(8, 1 + Math.floor(st.score / 800)));
    state.blocks[mainBlockKey] = (state.blocks[mainBlockKey] || 0) + mainQty;
    state.blocks[bonusBlockKey] = (state.blocks[bonusBlockKey] || 0) + bonusQty;

    // 🏆 ノーミスハイスコア報酬＆3Dおへや拡張
    let earnedTicket = 0;
    let expandedInfo = null;
    let earnedMiracleBlock = false;
    if (rew.isNoMiss) {
      earnedTicket = 1;
      state.perfectTickets = (state.perfectTickets || 0) + earnedTicket;
      state.perfectClears = (state.perfectClears || 0) + 1;
      state.claimedStagePerfect[cfg.stageKey] = true;
      state.blocks.rainbow_block = (state.blocks.rainbow_block || 0) + 2;
      state.blocks.heart_crystal = (state.blocks.heart_crystal || 0) + 1;
      earnedMiracleBlock = true;
      expandedInfo = App.Storage.syncRoomExpansion(state);
    }

    // マイクラ風キャラ・家具アンロック（700点以上で未所持から1つプレゼント！）
    let unlockedMcItem = null;
    if (st.score >= 700 && App.CraftItems) {
      const locked = App.CraftItems.LIST.filter((it) => !(state.ownedMcItems && state.ownedMcItems[it.id]));
      if (locked.length > 0) {
        unlockedMcItem = locked[Math.floor(Math.random() * locked.length)];
        state.ownedMcItems[unlockedMcItem.id] = true;
      }
    }

    App.Storage.save(state);
    syncHeader();

    // モーダル演出
    if (rew.highProbTickets > 0 || rew.isNoMiss) {
      App.Sound.playMiracleFanfare();
      launchConfetti(34);
    } else if (rew.rareTickets > 0 || rew.gachaTickets > 0) {
      App.Sound.playLegendFanfare();
      launchConfetti(22);
    } else if (st.score >= 300) {
      App.Sound.playFanfare();
      launchConfetti(14);
    } else {
      App.Sound.playPop();
    }

    const diff = App.Curriculum.getDifficultyInfo(st.score);
    $('result-stars').textContent = st.score >= 2800 ? '👑⭐⭐⭐👑' : st.score >= 1500 ? '⭐⭐⭐' : st.score >= 700 ? '⭐⭐' : '⭐';
    $('result-title').textContent = isNewRecord && st.score > 0
      ? `🎉 ハイスコアこうしん！ ${st.score.toLocaleString()}点！`
      : `💥 フィニッシュ！ ${st.score.toLocaleString()}点！`;

    $('result-sub').textContent = `到達 ${diff.label} ／ 消しライン ${st.linesCleared}れつ ／ 最大${st.maxCombo}コンボ ／ クエスト ${session.questsCorrect}/${session.questsAnswered} せいかい`;

    const mbDef = App.Craft.BLOCK_TYPES[mainBlockKey] || App.Craft.BLOCK_TYPES.pink_brick;
    const bbDef = App.Craft.BLOCK_TYPES[bonusBlockKey] || App.Craft.BLOCK_TYPES.star_lamp;

    let chips = '';
    if (expandedInfo && expandedInfo.expanded) {
      chips += `<div class="reward-chip reward-expand">🏝️ おへやが ${expandedInfo.newSize}×${expandedInfo.newSize} に広がった！</div>`;
    }
    if (rew.highProbTickets > 0) {
      chips += `<div class="reward-chip reward-miracle">🌈 高確率スペシャルチケ +${rew.highProbTickets}</div>`;
    }
    if (rew.rareTickets > 0) {
      chips += `<div class="reward-chip reward-mc">🎫 レア確定チケ(SR以上) +${rew.rareTickets}</div>`;
    }
    if (rew.gachaTickets > 0) {
      chips += `<div class="reward-chip reward-star">🎟️ 宝箱ガチャチケ +${rew.gachaTickets}</div>`;
    }
    if (earnedTicket > 0) {
      chips += `<div class="reward-chip reward-miracle">🏆 ノーミスチケット +${earnedTicket}</div>`;
    }
    if (earnedMiracleBlock) {
      chips += `<div class="reward-chip reward-miracle">🌈 にじブロック +2 / 💖ハート +1</div>`;
    }
    if (rew.stars > 0) {
      chips += `<div class="reward-chip reward-star">🌟 プレミアムスター +${rew.stars}</div>`;
    }
    if (unlockedMcItem) {
      chips += `<div class="reward-chip reward-mc">🐾 おへやキャラ「${escapeHtml(unlockedMcItem.name)}」ゲット！</div>`;
    }
    chips += `<div class="reward-chip">💎 ダイヤ +${rew.gems}</div>`;
    chips += `<div class="reward-chip">${mbDef.icon} ${mbDef.name} +${mainQty}</div>`;
    chips += `<div class="reward-chip">${bbDef.icon} ${bbDef.name} +${bonusQty}</div>`;

    $('reward-box').innerHTML = chips;

    $('result-highprob-gacha-btn').classList.toggle('hidden', (state.highProbTickets || 0) < 1);
    $('result-rare-gacha-btn').classList.toggle('hidden', (state.rareTickets || 0) < 1);
    $('result-miracle-gacha-btn').classList.toggle('hidden', (state.perfectTickets || 0) < 2);
    $('result-premium-gacha-btn').classList.toggle('hidden', (state.stars || 0) < 2);
    const canNormalGacha = (state.gachaTickets || 0) >= 1 || (state.gems || 0) >= 30;
    $('result-gacha-btn').classList.toggle('hidden', !canNormalGacha);
    $('result-gacha-btn').textContent = (state.gachaTickets || 0) >= 1
      ? `🎟️ 無料チケットで宝箱ガチャ！(${state.gachaTickets}まい)`
      : '🎁 宝箱ガチャをひく！(💎30)';
    $('modal-result').classList.remove('hidden');
  }

  // ================= 3Dおへやクラフト =================
  function ensureCraftRoom() {
    if (craftRoom) return;
    craftRoom = App.Craft.createCraftRoom(
      $('craft-canvas'),
      () => state,
      () => {
        App.Storage.save(state);
        renderCraftPalette();
      },
      showToast
    );
  }

  function renderRoomExpandBar() {
    const info = App.Storage.getRoomLevelInfo(state.perfectClears || 0);
    const cur = info.current;
    const next = info.next;
    $('room-size-pill').textContent = `🏝️ ${cur.grid}×${cur.grid}（Lv.${cur.level} ${cur.label}）`;
    if (next) {
      const remain = Math.max(1, next.minPerfect - (state.perfectClears || 0));
      $('room-expand-text').textContent = `あと ${remain}かい 対象ノーミスで ${next.grid}×${next.grid} に広がるよ！（総合ブラスト・むずかしいチャレンジ）`;
    } else {
      $('room-expand-text').textContent = '👑 MAXひろさ たっせい！ じゆうに おへやをつくろう！';
    }
  }

  function renderCraftPalette() {
    renderRoomExpandBar();
    const grid = $('craft-palette-grid');
    grid.innerHTML = '';
    const selected = craftRoom ? craftRoom.getSelectedItem() : 'pink_brick';

    if (craftPaletteTab === 'blocks') {
      for (const [key, def] of Object.entries(App.Craft.BLOCK_TYPES)) {
        const count = state.blocks[key] || 0;
        const btn = document.createElement('button');
        btn.className = `palette-item${selected === key ? ' active' : ''}${count <= 0 ? ' empty' : ''}`;
        btn.innerHTML = `
          <span class="palette-item-count">${count}</span>
          <span class="palette-item-icon">${def.icon}</span>
          <span class="palette-item-name">${def.name}</span>
        `;
        btn.addEventListener('click', () => {
          ensureCraftRoom();
          craftRoom.setSelectedItem(key);
          syncCraftToolButtons();
          renderCraftPalette();
          App.Sound.playPop();
        });
        grid.appendChild(btn);
      }
    } else if (craftPaletteTab === 'mc' && App.CraftItems) {
      const ownedMap = state.ownedMcItems || {};
      for (const item of App.CraftItems.LIST) {
        const unlocked = !!ownedMap[item.id];
        const itemKey = `mc:${item.id}`;
        const btn = document.createElement('button');
        btn.className = `palette-item${selected === itemKey ? ' active' : ''}${unlocked ? '' : ' empty'}`;
        btn.innerHTML = `
          <span class="palette-item-svg">${item.svg()}</span>
          <span class="palette-item-name">${unlocked ? item.name : '🔒 ???'}</span>
        `;
        btn.addEventListener('click', () => {
          if (!unlocked) {
            App.Sound.playWrong();
            showToast('ブロックブラストを クリアすると ゲットできるよ🐾');
            return;
          }
          ensureCraftRoom();
          craftRoom.setSelectedItem(itemKey);
          syncCraftToolButtons();
          renderCraftPalette();
          App.Sound.playPop();
        });
        grid.appendChild(btn);
      }
    } else {
      const ownedIds = Object.keys(state.ownedSquishies);
      for (const sqId of ownedIds) {
        const sq = App.Squishies.getById(sqId);
        const itemKey = `squishy:${sqId}`;
        const btn = document.createElement('button');
        btn.className = `palette-item${selected === itemKey ? ' active' : ''}`;
        btn.innerHTML = `
          <span class="palette-item-svg">${sq.svg()}</span>
          <span class="palette-item-name">${sq.name}</span>
        `;
        btn.addEventListener('click', () => {
          ensureCraftRoom();
          craftRoom.setSelectedItem(itemKey);
          syncCraftToolButtons();
          renderCraftPalette();
          App.Sound.playSquish();
        });
        grid.appendChild(btn);
      }
    }
  }

  function syncCraftToolButtons() {
    if (!craftRoom) return;
    const t = craftRoom.getTool();
    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tool === t);
    });
    const tips = {
      place: 'タップして ブロックや スクイーズを つもう！',
      break: 'けしたい ブロックを タップして とろう（在庫にもどるよ）',
      squish: 'おへやの スクイーズを タップして ぷにぷにしよう💖'
    };
    $('craft-tip').textContent = tips[t] || '';
  }

  // ================= スクイーズずかん & 3種ガチャ =================
  function renderCollection() {
    syncHeader();
    const normalList = App.Squishies.getNormalList();
    const premList = App.Squishies.getPremiumList();
    const mirList = App.Squishies.getMiracleList();

    const normalOwned = normalList.filter((s) => state.ownedSquishies[s.id]).length;
    const premOwned = premList.filter((s) => state.ownedSquishies[s.id]).length;
    const mirOwned = mirList.filter((s) => state.ownedSquishies[s.id]).length;
    const totalOwned = normalOwned + premOwned + mirOwned;

    $('collection-total-badge').textContent = `ぜんぶで ${totalOwned} / ${App.Squishies.LIST.length} ゲット！`;
    $('collection-tickets').textContent = state.perfectTickets || 0;
    if ($('collection-gacha-tickets')) $('collection-gacha-tickets').textContent = state.gachaTickets || 0;
    if ($('collection-rare-tickets')) $('collection-rare-tickets').textContent = state.rareTickets || 0;
    if ($('collection-high-tickets')) $('collection-high-tickets').textContent = state.highProbTickets || 0;
    if ($('gacha-pull-btn')) {
      $('gacha-pull-btn').textContent = (state.gachaTickets || 0) >= 1
        ? `🎟️1で ひく！(無料)`
        : '💎30で ひく！';
    }
    $('collection-count').textContent = `${normalOwned}/${normalList.length}`;
    $('premium-collection-count').textContent = `${premOwned}/${premList.length}`;
    $('miracle-collection-count').textContent = `${mirOwned}/${mirList.length}`;

    document.querySelectorAll('#collection-tier-tabs .tier-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tier === collectionTier);
    });

    const sourceList =
      collectionTier === 'miracle' ? mirList : collectionTier === 'premium' ? premList : normalList;

    const filtered = sourceList.filter((sq) => {
      const owned = !!state.ownedSquishies[sq.id];
      if (collectionFilter === 'owned') return owned;
      if (collectionFilter === 'locked') return !owned;
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (collectionPage > totalPages) collectionPage = totalPages;
    if (collectionPage < 1) collectionPage = 1;

    const pageItems = filtered.slice((collectionPage - 1) * PAGE_SIZE, collectionPage * PAGE_SIZE);
    const container = $('squishy-grid');
    container.innerHTML = '';
    if (pageItems.length === 0) {
      container.innerHTML = '<div style="grid-column:1/-1;text-align:center;font-size:13px;font-weight:800;color:#856E84;padding:18px;">まだ ここには ないよ✨</div>';
    } else {
      for (const sq of pageItems) {
        const owned = !!state.ownedSquishies[sq.id];
        const rar = App.Squishies.RARITIES[sq.rarity];
        const card = document.createElement('button');
        const extraClass =
          collectionTier === 'miracle' ? ' miracle-card' : collectionTier === 'premium' ? ' premium-card' : '';
        card.className = `sq-card${extraClass}${owned ? '' : ' locked'}`;
        card.innerHTML = `
          ${state.partnerSquishyId === sq.id ? '<span class="partner-crown" title="パートナー">⭐</span>' : ''}
          <div class="sq-thumb">${sq.svg()}</div>
          <div class="sq-name">${owned ? sq.name : '？？？'}</div>
          <span class="sq-rarity-mini" style="background:${rar.bg};color:${rar.color}">${rar.label}</span>
        `;
        if (owned) {
          card.addEventListener('click', () => openSquishyDetail(sq.id));
        } else {
          card.addEventListener('click', () => {
            if (collectionTier === 'miracle') showToast('🏆 ノーミス専用 超プレミアムガチャで ゲットしよう🌈');
            else if (collectionTier === 'premium') showToast('🔥 むずかしい専用 プレミアムガチャで ゲットしよう🌟');
            else showToast('宝箱ガチャで ゲットしよう🎁');
          });
        }
        container.appendChild(card);
      }
    }

    const pag = $('collection-pagination');
    pag.classList.toggle('hidden', totalPages <= 1);
    $('page-info').textContent = `${collectionPage} / ${totalPages} ページ`;
    $('page-prev-btn').disabled = collectionPage <= 1;
    $('page-next-btn').disabled = collectionPage >= totalPages;
  }

  function openSquishyDetail(sqId) {
    currentDetailSquishyId = sqId;
    const sq = App.Squishies.getById(sqId);
    const rar = App.Squishies.RARITIES[sq.rarity];
    $('detail-rarity').textContent = rar.label;
    $('detail-rarity').style.background = rar.bg;
    $('detail-rarity').style.color = rar.color;
    $('detail-name').textContent = sq.name;
    $('detail-speech').textContent = sq.phrase;
    $('detail-feel').textContent = `しょっかん：${sq.feel}（さわって ぷにぷにしてね！）`;

    const wrap = $('detail-squishy-wrap');
    wrap.innerHTML = sq.svg();
    if (detachDetailPhysics) detachDetailPhysics();
    detachDetailPhysics = App.Squishies.attachSquishyPhysics(wrap, {
      color: sq.color,
      onSquish() {
        const reacts = [sq.phrase, 'ぷにゅっ♡', 'きもちいい〜♪', 'もちもち〜✨'];
        $('detail-speech').textContent = reacts[Math.floor(Math.random() * reacts.length)];
      }
    });

    $('modal-squishy').classList.remove('hidden');
    App.Sound.playSquish();
  }

  function startGachaFlow(kind = 'normal') {
    currentGachaKind = kind;
    const isPremium = kind === 'premium';
    const isMiracle = kind === 'miracle';
    const isRare = kind === 'rare';
    const isHighProb = kind === 'highprob';

    if (isHighProb) {
      const tk = state.highProbTickets || 0;
      if (tk < 1) {
        App.Sound.playWrong();
        showToast('🌈 高確率スペシャルチケが たりないよ！パズルで 2,800点以上をめざそう🔥');
        return;
      }
      state.highProbTickets = tk - 1;
    } else if (isRare) {
      const tk = state.rareTickets || 0;
      if (tk < 1) {
        App.Sound.playWrong();
        showToast('🎫 レア確定チケが たりないよ！パズルで 1,500点以上をめざそう✨');
        return;
      }
      state.rareTickets = tk - 1;
    } else if (isMiracle) {
      const tickets = state.perfectTickets || 0;
      if (tickets < 2) {
        App.Sound.playWrong();
        showToast(`🏆 ノーミスチケットが あと ${2 - tickets}まい たりないよ！総合ブラストで1,200点＆ノーミスをめざそう🌈`);
        return;
      }
      state.perfectTickets = tickets - 2;
    } else if (isPremium) {
      const stars = state.stars || 0;
      if (stars < 2) {
        App.Sound.playWrong();
        showToast(`プレミアムスター🌟が あと ${2 - stars}こ たりないよ！むずかしいチャレンジに ちょうせんしよう🔥`);
        return;
      }
      state.stars = stars - 2;
    } else {
      if ((state.gachaTickets || 0) >= 1) {
        state.gachaTickets -= 1;
      } else if (state.gems >= 30) {
        state.gems -= 30;
      } else {
        App.Sound.playWrong();
        showToast(`ダイヤが あと ${30 - state.gems}こ たりないよ！パズルで700点だすと無料チケットももらえるよ🎟️`);
        return;
      }
    }

    App.Storage.save(state);
    syncHeader();

    $('gacha-modal-card').classList.toggle('premium-modal', isPremium || isRare);
    $('gacha-modal-card').classList.toggle('miracle-modal', isMiracle || isHighProb);
    $('gacha-chest-title').textContent = isHighProb
      ? '🌈🎰 超高確率スペシャル宝箱 🎰🌈'
      : isRare
      ? '🎫💜 レア確定スペシャル宝箱 ✨'
      : isMiracle
      ? '🌈✨ 超プレミアム ミラクル宝箱 ✨🌈'
      : isPremium
      ? '👑 プレミアム限定 宝箱 ✨'
      : '✨ ぷにぷに宝箱 ✨';
    $('voxel-chest').textContent = isHighProb ? '🎰' : isRare ? '🎫' : isMiracle ? '🏆' : isPremium ? '👑' : '🎁';
    $('gacha-tap-guide').textContent = isHighProb
      ? '虹色のスペシャル宝箱を タップして あけよう！'
      : isRare
      ? 'スーパーレア以上確定の宝箱を タップしよう！'
      : isMiracle
      ? 'にじいろトロフィー宝箱を タップして あけよう！'
      : isPremium
      ? 'おうかん宝箱を タップして あけよう！'
      : 'たからばこを タップして あけよう！';

    $('gacha-chest-phase').classList.remove('hidden');
    $('gacha-reveal-phase').classList.add('hidden');
    $('voxel-chest').classList.remove('shaking');
    $('modal-gacha').classList.remove('hidden');
    App.Sound.playPop();
  }

  function openGachaChest() {
    const chest = $('voxel-chest');
    if (chest.classList.contains('shaking')) return;
    chest.classList.add('shaking');
    App.Sound.playSquish();

    setTimeout(() => {
      const isPremium = currentGachaKind === 'premium';
      const isMiracle = currentGachaKind === 'miracle';
      const isRare = currentGachaKind === 'rare';
      const isHighProb = currentGachaKind === 'highprob';
      const won = isHighProb
        ? App.Squishies.rollHighProbSpecialGacha(state.ownedSquishies)
        : isRare
        ? App.Squishies.rollRareGuaranteedGacha(state.ownedSquishies)
        : isMiracle
        ? App.Squishies.rollMiracleGacha(state.ownedSquishies)
        : isPremium
        ? App.Squishies.rollPremiumGacha(state.ownedSquishies)
        : App.Squishies.rollGacha(state.ownedSquishies);

      lastGachaSquishy = won;
      const isNew = !state.ownedSquishies[won.id];
      state.ownedSquishies[won.id] = (state.ownedSquishies[won.id] || 0) + 1;

      let bonusText = 'おへやにも かざれるよ🏠';
      if (isMiracle || isHighProb) {
        state.blocks.rainbow_block = (state.blocks.rainbow_block || 0) + 3;
        state.blocks.heart_crystal = (state.blocks.heart_crystal || 0) + 2;
        bonusText = 'おまけで 🌈にじブロック+3 & 💖ハートクリスタル+2 も ゲット！';
      } else if (isRare) {
        state.blocks.amethyst = (state.blocks.amethyst || 0) + 3;
        bonusText = isNew
          ? 'レア確定ボーナス！🔮アメジスト+3 も ゲット！'
          : 'もっていたよ！おまけで 🔮アメジスト+3 & 💎ダイヤ+2 ゲット！';
        if (!isNew) state.blocks.diamond = (state.blocks.diamond || 0) + 2;
      } else if (!isNew) {
        state.blocks.diamond = (state.blocks.diamond || 0) + (isPremium ? 4 : 2);
        state.blocks.star_lamp = (state.blocks.star_lamp || 0) + (isPremium ? 4 : 2);
        bonusText = isPremium
          ? 'コンプリートありがとう！おまけで 💎ダイヤ+4 & ⭐ほしランプ+4 ゲット！'
          : 'もっていたよ！おまけで 💎ダイヤ+2 & ⭐ほしランプ+2 ゲット！';
      }
      App.Storage.save(state);

      const rar = App.Squishies.RARITIES[won.rarity];
      $('gacha-rarity').textContent = rar.label;
      $('gacha-rarity').style.background = rar.bg;
      $('gacha-rarity').style.color = rar.color;
      $('gacha-new-badge').textContent = isNew
        ? isHighProb
          ? '🌈🎰 超高確率スペシャル 大あたり！！ 🎰🌈'
          : isRare
          ? '🎫✨ レア確定 ゲット！！ ✨🎫'
          : isMiracle
          ? '🌈✨ 超プレミアム ゲット！！ ✨🌈'
          : isPremium
          ? '👑 プレミアム限定 ゲット！ 👑'
          : '✨ NEW スクイーズ ゲット！ ✨'
        : '💖 なかよしパワーアップ！ 💖';
      $('gacha-sq-name').textContent = won.name;
      $('gacha-sq-feel').textContent = `しょっかん：${won.feel}`;
      $('gacha-bonus-note').textContent = bonusText;

      const wrap = $('gacha-squishy-preview');
      wrap.innerHTML = won.svg();
      if (detachGachaPhysics) detachGachaPhysics();
      detachGachaPhysics = App.Squishies.attachSquishyPhysics(wrap, { color: won.color });

      $('gacha-chest-phase').classList.add('hidden');
      $('gacha-reveal-phase').classList.remove('hidden');
      if (isMiracle || isHighProb) {
        App.Sound.playMiracleFanfare();
        launchConfetti(32);
      } else if (isPremium || isRare) {
        App.Sound.playLegendFanfare();
        launchConfetti(18);
      } else {
        App.Sound.playFanfare();
      }
      renderCollection();
      renderHome();
    }, 650);
  }

  // ================= 📊 できたよ！総合まなびマップ =================
  function renderMap() {
    $('blast-record-strip').innerHTML = `
      <div class="rec-cell"><span>🏆 ハイスコア</span><strong>${(state.bestScore || 0).toLocaleString()}</strong></div>
      <div class="rec-cell"><span>♾️ エンドレス</span><strong>${(state.bestEndlessScore || 0).toLocaleString()}</strong></div>
      <div class="rec-cell"><span>🔥 さいだいコンボ</span><strong>${state.bestCombo || 0}</strong></div>
      <div class="rec-cell"><span>💥 累計ライン</span><strong>${state.totalLinesCleared || 0}</strong></div>
    `;

    // 学年タブ
    const tabsEl = $('map-grade-tabs');
    tabsEl.innerHTML = '';
    for (let g = 1; g <= 6; g++) {
      const prog = App.Storage.getGradeProgress(state, g);
      const btn = document.createElement('button');
      btn.className = `dict-grade-tab${mapGrade === g ? ' active' : ''}`;
      btn.innerHTML = `<span>${g}年</span><span class="dgt-cnt">${prog.mastered}/${prog.total}</span>`;
      btn.addEventListener('click', () => {
        mapGrade = g;
        const first = App.Curriculum.getUnitsByGrade(g)[0];
        if (first) selectedUnitId = first.id;
        App.Sound.playPop();
        renderMap();
      });
      tabsEl.appendChild(btn);
    }

    // 教科フィルター
    document.querySelectorAll('#map-subj-pills .filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.subj === mapSubject);
    });

    let units = App.Curriculum.getUnitsByGrade(mapGrade);
    if (mapSubject !== 'all') {
      units = units.filter((u) => u.subject === mapSubject);
    }

    const grid = $('map-unit-grid');
    grid.innerHTML = '';
    for (const u of units) {
      const lv = App.Storage.getUnitLevel(state, u.id);
      const subj = App.Curriculum.SUBJECTS[u.subject];
      const lvLabel = ['まだ', 'れんしゅう', 'できた！', 'キラキラ✨'][lv];
      const card = document.createElement('button');
      card.className = `unit-tile lv${lv}${selectedUnitId === u.id ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="ut-top">
          <span class="ut-ic">${u.icon}</span>
          <span class="ut-subj" style="background:${subj.bg};color:${subj.color}">${subj.name}</span>
        </div>
        <div class="ut-title">${escapeHtml(u.title)}</div>
        <div class="ut-lv">${lvLabel}</div>
      `;
      card.addEventListener('click', () => {
        selectedUnitId = u.id;
        $('mini-drill-box').classList.add('hidden');
        App.Sound.playPop();
        renderMap();
      });
      grid.appendChild(card);
    }

    renderUnitInspector();
  }

  function renderUnitInspector() {
    let unit = App.Curriculum.getUnitById(selectedUnitId);
    if (!unit || unit.grade !== mapGrade) {
      unit = App.Curriculum.getUnitsByGrade(mapGrade)[0] || App.Curriculum.getAllUnits()[0];
      selectedUnitId = unit.id;
    }
    const subj = App.Curriculum.SUBJECTS[unit.subject];
    const lv = App.Storage.getUnitLevel(state, unit.id);
    const lvLabel = ['まだ', 'れんしゅう', 'できた！', 'キラキラ✨'][lv];
    const entry = (state.unitMastery && state.unitMastery[unit.id]) || { correct: 0, wrong: 0 };

    $('uinsp-icon').textContent = unit.icon;
    $('uinsp-title').textContent = unit.title;
    $('uinsp-badges').innerHTML = `
      <span class="kinsp-badge">${unit.grade}ねんせい</span>
      <span class="kinsp-badge" style="background:${subj.bg};color:${subj.color}">${subj.icon} ${subj.name}</span>
      <span class="kinsp-badge">${lvLabel}（せいかい ${entry.correct}）</span>
    `;
    $('uinsp-tip').textContent = unit.tip;
  }

  function startMiniDrill() {
    const unit = App.Curriculum.getUnitById(selectedUnitId);
    if (!unit) return;
    const q = App.Curriculum.generateQuestionForUnit(unit.id, { hard: false });
    if (!q) return;
    miniDrillQuestion = q;

    $('mini-drill-box').classList.remove('hidden');
    $('mini-drill-q').textContent = q.q;
    $('mini-drill-visual').innerHTML = q.visualSvg || '';
    $('mini-drill-fb').textContent = 'こたえを タップしてね！';

    const choicesEl = $('mini-drill-choices');
    choicesEl.innerHTML = '';
    q.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = 'quest-choice-btn';
      btn.textContent = choice;
      btn.addEventListener('click', () => {
        const isOk = choice === q.a;
        App.Storage.recordAnswer(state, q.unitId, q.subject, isOk);
        choicesEl.querySelectorAll('.quest-choice-btn').forEach((b) => {
          b.disabled = true;
          if (b.textContent === q.a) b.classList.add('correct');
          else if (b === btn && !isOk) b.classList.add('wrong');
        });
        if (isOk) {
          App.Sound.playCorrect(2);
          state.gems = (state.gems || 0) + 1;
          App.Storage.save(state);
          syncHeader();
          $('mini-drill-fb').innerHTML = `⭕ <strong>せいかい！ 💎+1</strong><br>💡 ${escapeHtml(q.explain)}`;
        } else {
          App.Sound.playWrong();
          $('mini-drill-fb').innerHTML = `おしい！ 正解は「<strong>${escapeHtml(q.a)}</strong>」<br>💡 ${escapeHtml(q.explain)}`;
        }
        renderMap();
      });
      choicesEl.appendChild(btn);
    });

    if (q.speakLang === 'en-US') {
      App.Sound.speak(q.speak, 'en-US', true);
    }
  }

  // ================= 設定・保護者向けレポート =================
  function openSettings() {
    $('set-bgm').checked = state.settings.bgm;
    $('set-sound').checked = state.settings.sound;
    $('set-voice').checked = state.settings.voice;
    $('set-cell-hint').checked = state.settings.showCellHint !== false;

    const acc = state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
    const tot = App.Storage.getTotalMastered(state);

    $('parent-report-grid').innerHTML = `
      <div class="report-cell"><span>といた問題</span><strong>${state.totalAnswered || 0}</strong></div>
      <div class="report-cell"><span>せいかい率</span><strong>${acc}%</strong></div>
      <div class="report-cell"><span>マスター単元</span><strong>${tot.mastered}/${tot.total}</strong></div>
    `;

    // 教科別正答率
    const subjShort = { math: '算数', japanese: '国語', science: '理科', social: '社会', english: '英語' };
    const subjRep = $('parent-subject-report');
    subjRep.innerHTML = '';
    for (const [key, info] of Object.entries(App.Curriculum.SUBJECTS)) {
      const st = (state.subjectStats && state.subjectStats[key]) || { correct: 0, wrong: 0 };
      const sum = st.correct + st.wrong;
      const pct = sum > 0 ? Math.round((st.correct / sum) * 100) : 0;
      const row = document.createElement('div');
      row.className = 'gpr-row';
      row.innerHTML = `
        <span>${info.icon}${subjShort[key] || info.name}</span>
        <div class="gpr-bar"><div class="gpr-bar-fill" style="width:${pct}%;background:${info.color}"></div></div>
        <span>${sum > 0 ? pct + '%' : '--'}</span>
      `;
      subjRep.appendChild(row);
    }

    // 学年別マスター進捗
    const gradeRep = $('parent-grade-report');
    gradeRep.innerHTML = '';
    for (let g = 1; g <= 6; g++) {
      const th = App.Curriculum.GRADE_THEMES[g];
      const p = App.Storage.getGradeProgress(state, g);
      const pct = p.total > 0 ? Math.round((p.mastered / p.total) * 100) : 0;
      const row = document.createElement('div');
      row.className = 'gpr-row';
      row.innerHTML = `
        <span>${g}年</span>
        <div class="gpr-bar"><div class="gpr-bar-fill" style="width:${pct}%;background:${th.color}"></div></div>
        <span>${p.mastered}/${p.total}</span>
      `;
      gradeRep.appendChild(row);
    }

    const weaks = App.Storage.getWeakUnits(state, 12, 0);
    const chips = $('parent-weak-chips');
    if (weaks.length === 0) {
      chips.innerHTML = '<span class="weak-chip" style="background:#E6FBF1;color:#196B46">いま にがては ありません✨</span>';
    } else {
      chips.innerHTML = '';
      for (const w of weaks) {
        const chip = document.createElement('button');
        chip.className = 'weak-chip';
        chip.style.cursor = 'pointer';
        chip.style.border = 'none';
        chip.textContent = `${w.unit.icon} ${w.unit.title}（${w.unit.grade}年）`;
        chip.addEventListener('click', () => {
          mapGrade = w.unit.grade;
          mapSubject = 'all';
          selectedUnitId = w.unit.id;
          $('modal-settings').classList.add('hidden');
          switchTab('map');
        });
        chips.appendChild(chip);
      }
    }

    $('modal-settings').classList.remove('hidden');
  }

  // ================= イベント紐づけ =================
  function bindEvents() {
    document.querySelectorAll('.nav-pill, .bnav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        switchTab(btn.dataset.tab);
      });
    });

    $('brand-btn').addEventListener('click', () => switchTab('home'));
    $('header-star-btn').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow('premium');
    });
    $('header-gem-btn').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow('normal');
    });

    $('bgm-toggle-btn').addEventListener('click', () => {
      state.settings.bgm = !state.settings.bgm;
      App.Storage.save(state);
      App.Sound.unlockAudio();
      syncHeader();
      showToast(state.settings.bgm ? '🎵 BGM オンにしたよ！' : '🔇 BGM オフにしたよ');
    });

    $('sound-toggle-btn').addEventListener('click', () => {
      state.settings.sound = !state.settings.sound;
      App.Storage.save(state);
      syncHeader();
      if (state.settings.sound) App.Sound.playPop();
    });

    $('settings-btn').addEventListener('click', openSettings);
    $('settings-close-btn').addEventListener('click', () => $('modal-settings').classList.add('hidden'));

    $('home-gacha-shortcut').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow('normal');
    });
    $('home-ticket-stat').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow('miracle');
    });
    document.querySelectorAll('#home-ticket-wallet .tw-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab('collection');
        startGachaFlow(btn.dataset.gacha || 'normal');
      });
    });

    // ゲーム画面「🏁 おわる」ボタン（スコアがあればその分の報酬を受け取って終了！）
    $('game-back-btn').addEventListener('click', () => {
      if (session && !session.ended && blastGame) {
        const st = blastGame.getStats();
        if (st.score > 0 || session.questsAnswered > 0) {
          finishSession();
          return;
        }
      }
      session = null;
      activeQuest = null;
      switchTab('home');
    });

    $('quest-now-btn').addEventListener('click', () => {
      if (!session || session.ended || activeQuest) return;
      App.Sound.playPop();
      openQuestModal('manual');
    });

    $('item-bomb-btn').addEventListener('click', () => {
      if (!session || !blastGame) return;
      if (session.items.bomb <= 0) {
        App.Sound.playWrong();
        showToast('💣 ボムがないよ！「✨問題でボムGET」で手に入れよう！');
        return;
      }
      App.Sound.playPop();
      blastGame.setActiveTool('bomb');
    });

    $('item-laser-btn').addEventListener('click', () => {
      if (!session || !blastGame) return;
      if (session.items.laser <= 0) {
        App.Sound.playWrong();
        showToast('⚡ レーザーがないよ！ 学習クエストに正解するとゲットできるよ！');
        return;
      }
      App.Sound.playPop();
      blastGame.setActiveTool('laser');
    });

    $('item-shuffle-btn').addEventListener('click', () => {
      if (!session || !blastGame) return;
      if (session.items.shuffle <= 0) {
        App.Sound.playWrong();
        showToast('🔄 入れかえがないよ！ 学習クエストでチャージしよう！');
        return;
      }
      session.items.shuffle--;
      blastGame.shuffleTrayPieces();
      updateSessionHUD();
    });

    // クエストモーダル
    $('quest-speak-btn').addEventListener('click', () => {
      if (!activeQuest) return;
      App.Sound.speak(activeQuest.q.speak, activeQuest.q.speakLang, true);
    });
    $('quest-continue-btn').addEventListener('click', closeQuestAndResume);

    // レスキューモーダル
    $('rescue-accept-btn').addEventListener('click', () => {
      $('modal-rescue').classList.add('hidden');
      openQuestModal('rescue');
    });
    $('rescue-giveup-btn').addEventListener('click', () => {
      $('modal-rescue').classList.add('hidden');
      finishSession();
    });

    // 結果モーダル
    $('result-highprob-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow('highprob');
    });
    $('result-rare-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow('rare');
    });
    $('result-miracle-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow('miracle');
    });
    $('result-premium-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow('premium');
    });
    $('result-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow('normal');
    });
    $('result-retry-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      if (session && session.config) startBlastSession(session.config);
      else switchTab('home');
    });
    $('result-craft-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('craft');
    });
    $('result-home-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('home');
    });

    // 3Dおへやクラフト
    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureCraftRoom();
        craftRoom.setTool(btn.dataset.tool);
        syncCraftToolButtons();
        App.Sound.playPop();
      });
    });
    document.querySelectorAll('.palette-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        craftPaletteTab = btn.dataset.palette;
        document.querySelectorAll('.palette-tab').forEach((b) => b.classList.toggle('active', b === btn));
        renderCraftPalette();
        App.Sound.playPop();
      });
    });
    $('craft-rotate-btn').addEventListener('click', () => {
      ensureCraftRoom();
      craftRoom.rotate();
      App.Sound.playPop();
    });
    $('craft-photo-btn').addEventListener('click', () => {
      ensureCraftRoom();
      craftRoom.takeSnapshot();
    });
    $('craft-reset-btn').addEventListener('click', () => {
      if (!confirm('おへやを さいしょの きれいなかたちに もどしますか？（ブロックは なくなりません）')) return;
      ensureCraftRoom();
      craftRoom.resetRoom();
      showToast('おへやを きれいに ととのえたよ🧹');
    });

    // スクイーズずかん & ガチャ
    $('gacha-pull-btn').addEventListener('click', () => startGachaFlow('normal'));
    $('rare-gacha-pull-btn').addEventListener('click', () => startGachaFlow('rare'));
    $('highprob-gacha-pull-btn').addEventListener('click', () => startGachaFlow('highprob'));
    $('premium-gacha-pull-btn').addEventListener('click', () => startGachaFlow('premium'));
    $('miracle-gacha-pull-btn').addEventListener('click', () => startGachaFlow('miracle'));
    $('chest-stage').addEventListener('click', openGachaChest);
    $('gacha-set-partner-btn').addEventListener('click', () => {
      if (lastGachaSquishy) {
        state.partnerSquishyId = lastGachaSquishy.id;
        App.Storage.save(state);
        showToast(`⭐ ${lastGachaSquishy.name} をパートナーにしたよ！`);
        renderHome();
      }
      $('modal-gacha').classList.add('hidden');
    });
    $('gacha-close-btn').addEventListener('click', () => $('modal-gacha').classList.add('hidden'));

    document.querySelectorAll('#collection-tier-tabs .tier-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        collectionTier = btn.dataset.tier;
        collectionPage = 1;
        App.Sound.playPop();
        renderCollection();
      });
    });
    document.querySelectorAll('#collection-filter-bar .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        collectionFilter = btn.dataset.filter;
        collectionPage = 1;
        document.querySelectorAll('#collection-filter-bar .filter-pill').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        App.Sound.playPop();
        renderCollection();
      });
    });
    $('page-prev-btn').addEventListener('click', () => {
      if (collectionPage > 1) { collectionPage--; App.Sound.playPop(); renderCollection(); }
    });
    $('page-next-btn').addEventListener('click', () => {
      collectionPage++; App.Sound.playPop(); renderCollection();
    });

    // スクイーズ詳細モーダル
    $('squishy-modal-close').addEventListener('click', () => $('modal-squishy').classList.add('hidden'));
    $('detail-partner-btn').addEventListener('click', () => {
      if (!currentDetailSquishyId) return;
      state.partnerSquishyId = currentDetailSquishyId;
      App.Storage.save(state);
      $('modal-squishy').classList.add('hidden');
      renderCollection();
      renderHome();
      showToast('⭐ ホームの パートナーにしたよ！');
    });
    $('detail-room-btn').addEventListener('click', () => {
      if (!currentDetailSquishyId) return;
      $('modal-squishy').classList.add('hidden');
      craftPaletteTab = 'squishies';
      document.querySelectorAll('.palette-tab').forEach((b) =>
        b.classList.toggle('active', b.dataset.palette === 'squishies')
      );
      switchTab('craft');
      ensureCraftRoom();
      craftRoom.setSelectedItem(`squishy:${currentDetailSquishyId}`);
      renderCraftPalette();
      showToast('おへやの すきな場所を タップして おこう🏠');
    });

    // 総合まなびマップ
    document.querySelectorAll('#map-subj-pills .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        mapSubject = btn.dataset.subj;
        App.Sound.playPop();
        renderMap();
      });
    });
    $('uinsp-blast-btn').addEventListener('click', () => {
      const unit = App.Curriculum.getUnitById(selectedUnitId);
      if (!unit) return;
      App.Sound.playPop();
      startBlastSession({
        mode: 'stage',
        stageKey: `unit_${unit.id}`,
        title: `${unit.icon} ${unit.title}`,
        grade: unit.grade,
        subject: unit.subject,
        unitId: unit.id,
        targetLines: 4,
        targetQuests: 4,
        eligibleNoMiss: false,
        hard: false
      });
    });
    $('uinsp-grade-all-btn').addEventListener('click', () => {
      const th = App.Curriculum.GRADE_THEMES[mapGrade];
      App.Sound.playPop();
      startBlastSession({
        mode: 'stage',
        stageKey: `g${mapGrade}_all`,
        title: `${th.icon} ${th.short} 全教科ブラスト`,
        grade: mapGrade,
        subject: 'all',
        randomUniform: true,
        targetLines: 5,
        targetQuests: 4,
        eligibleNoMiss: true,
        hard: false
      });
    });
    $('uinsp-random-blast-btn').addEventListener('click', () => {
      let pool = App.Curriculum.getUnitsByGrade(mapGrade);
      if (mapSubject !== 'all') pool = pool.filter((u) => u.subject === mapSubject);
      if (pool.length === 0) pool = App.Curriculum.getAllUnits();
      const picked = pool[Math.floor(Math.random() * pool.length)];
      const subj = App.Curriculum.SUBJECTS[picked.subject];
      App.Sound.playPop();
      showToast(`🎲 ランダム単元：${picked.grade}年 ${subj.name}「${picked.title}」！`);
      startBlastSession({
        mode: 'stage',
        stageKey: `rand_${picked.id}`,
        title: `🎲 ${picked.grade}年 ${picked.icon} ${picked.title}`,
        grade: picked.grade,
        subject: picked.subject,
        unitId: picked.id,
        targetLines: 4,
        targetQuests: 4,
        eligibleNoMiss: false,
        hard: false
      });
    });
    $('uinsp-drill-btn').addEventListener('click', () => {
      App.Sound.playPop();
      startMiniDrill();
    });
    $('mini-drill-speak-btn').addEventListener('click', () => {
      if (miniDrillQuestion) {
        App.Sound.speak(miniDrillQuestion.speak, miniDrillQuestion.speakLang, true);
      }
    });

    // 設定変更
    $('set-bgm').addEventListener('change', (e) => {
      state.settings.bgm = e.target.checked;
      App.Storage.save(state);
      App.Sound.unlockAudio();
      syncHeader();
    });
    $('set-sound').addEventListener('change', (e) => {
      state.settings.sound = e.target.checked;
      App.Storage.save(state);
      syncHeader();
    });
    $('set-voice').addEventListener('change', (e) => {
      state.settings.voice = e.target.checked;
      App.Storage.save(state);
      syncHeader();
    });
    $('set-cell-hint').addEventListener('change', (e) => {
      state.settings.showCellHint = e.target.checked;
      App.Storage.save(state);
      if (blastGame) blastGame.setShowCellHint(state.settings.showCellHint);
    });
    $('force-update-btn').addEventListener('click', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('v', String(Date.now()));
      window.location.replace(url.toString());
    });
    $('reset-data-btn').addEventListener('click', () => {
      if (!confirm('ほんとうに すべての記録とスクイーズを さいしょからにしますか？')) return;
      state = App.Storage.reset();
      $('modal-settings').classList.add('hidden');
      renderHome();
      showToast('さいしょから スタートしたよ！');
    });

    // PCキーボードショートカット（クエスト4択：1〜4、Enterで次へ）
    window.addEventListener('keydown', (e) => {
      if (!activeQuest) return;
      if (!activeQuest.locked && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btn = $('quest-choices-grid').querySelector(`.quest-choice-btn[data-idx="${idx}"]`);
        if (btn) btn.click();
      } else if (activeQuest.locked && e.key === 'Enter') {
        closeQuestAndResume();
      }
    });
  }

  // 初期化
  bindEvents();
  syncHeader();
  renderHome();
})(window.PuniBlast);
