// =============================================================================
// ぷにクラ ブラスト — 本格 8×8 ぷにぷにブロックブラストエンジン (js/blast.js)
// =============================================================================
window.PuniBlast = window.PuniBlast || {};

(function (App) {
  const GRID = 8;

  // ぷにぷにキャンディ＆マイクラ風カラーパレット
  const PALETTE = [
    { id: 'pink',     fill: '#FF7EB3', light: '#FFB5D5', dark: '#E25190', glow: 'rgba(255,126,179,0.5)' },
    { id: 'sky',      fill: '#4CC9F0', light: '#9BE4FA', dark: '#219EC8', glow: 'rgba(76,201,240,0.5)' },
    { id: 'mint',     fill: '#3DD99B', light: '#8FF0C6', dark: '#1FAE76', glow: 'rgba(61,217,155,0.5)' },
    { id: 'lemon',    fill: '#FFCA3A', light: '#FFE68F', dark: '#E09F15', glow: 'rgba(255,202,58,0.5)' },
    { id: 'lavender', fill: '#A78BFA', light: '#D2C2FF', dark: '#7B5CE0', glow: 'rgba(167,139,250,0.5)' },
    { id: 'peach',    fill: '#FF9770', light: '#FFC4AD', dark: '#E36B42', glow: 'rgba(255,151,112,0.5)' }
  ];

  // ピース形状定義（tier: 1=やさしい, 2=ふつう, 3=おおきめ）
  const SHAPES = [
    { id: 'dot1',   tier: 1, cells: [[0,0]] },
    { id: 'h2',     tier: 1, cells: [[0,0],[0,1]] },
    { id: 'v2',     tier: 1, cells: [[0,0],[1,0]] },
    { id: 'h3',     tier: 1, cells: [[0,0],[0,1],[0,2]] },
    { id: 'v3',     tier: 1, cells: [[0,0],[1,0],[2,0]] },
    { id: 'sq2',    tier: 1, cells: [[0,0],[0,1],[1,0],[1,1]] },
    { id: 'l3a',    tier: 1, cells: [[0,0],[1,0],[1,1]] },
    { id: 'l3b',    tier: 1, cells: [[0,0],[0,1],[1,0]] },
    { id: 'l3c',    tier: 1, cells: [[0,0],[0,1],[1,1]] },
    { id: 'l3d',    tier: 1, cells: [[0,1],[1,0],[1,1]] },

    { id: 'h4',     tier: 2, cells: [[0,0],[0,1],[0,2],[0,3]] },
    { id: 'v4',     tier: 2, cells: [[0,0],[1,0],[2,0],[3,0]] },
    { id: 't4a',    tier: 2, cells: [[0,0],[0,1],[0,2],[1,1]] },
    { id: 't4b',    tier: 2, cells: [[1,0],[1,1],[1,2],[0,1]] },
    { id: 'l4a',    tier: 2, cells: [[0,0],[1,0],[2,0],[2,1]] },
    { id: 'l4b',    tier: 2, cells: [[0,1],[1,1],[2,1],[2,0]] },
    { id: 'z4a',    tier: 2, cells: [[0,0],[0,1],[1,1],[1,2]] },
    { id: 's4a',    tier: 2, cells: [[0,1],[0,2],[1,0],[1,1]] },
    { id: 'r23',    tier: 2, cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]] },
    { id: 'r32',    tier: 2, cells: [[0,0],[0,1],[1,0],[1,1],[2,0],[2,1]] },

    { id: 'h5',     tier: 3, cells: [[0,0],[0,1],[0,2],[0,3],[0,4]] },
    { id: 'v5',     tier: 3, cells: [[0,0],[1,0],[2,0],[3,0],[4,0]] },
    { id: 'sq3',    tier: 3, cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]] },
    { id: 'bigLa',  tier: 3, cells: [[0,0],[1,0],[2,0],[2,1],[2,2]] },
    { id: 'bigLb',  tier: 3, cells: [[0,0],[0,1],[0,2],[1,2],[2,2]] }
  ];

  function getShapeBounds(cells) {
    let maxR = 0, maxC = 0;
    for (const [r, c] of cells) {
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }
    return { rows: maxR + 1, cols: maxC + 1 };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // ぷにぷに光沢つきブロック1マスを描画
  function drawPuniCell(ctx, x, y, size, colorDef, opts = {}) {
    const pad = opts.pad !== undefined ? opts.pad : 2.2;
    const bx = x + pad;
    const by = y + pad;
    const bw = size - pad * 2;
    const bh = size - pad * 2;
    const rad = Math.max(5, bw * 0.22);

    ctx.save();
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

    // 影（ぷっくり立体感）
    roundRectPath(ctx, bx, by + 2, bw, bh, rad);
    ctx.fillStyle = colorDef.dark;
    ctx.fill();

    // メインボディ
    const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
    grad.addColorStop(0, colorDef.light);
    grad.addColorStop(0.35, colorDef.fill);
    grad.addColorStop(1, colorDef.dark);
    roundRectPath(ctx, bx, by, bw, bh - 2, rad);
    ctx.fillStyle = grad;
    ctx.fill();

    // 白枠ハイライト
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = Math.max(1.2, bw * 0.045);
    ctx.stroke();

    // 上部のつやつやハイライト
    roundRectPath(ctx, bx + bw * 0.14, by + bh * 0.1, bw * 0.52, bh * 0.18, rad * 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.fill();

    // 特殊バッジ（カギ／スター）
    if (opts.special === 'lock') {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.arc(bx + bw / 2, by + bh / 2, bw * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `900 ${Math.round(bw * 0.48)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#5A2A52';
      ctx.fillText('🔒', bx + bw / 2, by + bh / 2 + 1);
    } else if (opts.special === 'star') {
      ctx.font = `900 ${Math.round(bw * 0.52)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', bx + bw / 2, by + bh / 2 + 1);
    } else if (opts.highlightClear) {
      // 消去予告キラキラ枠
      roundRectPath(ctx, bx - 0.5, by - 0.5, bw + 1, bh + 1, rad);
      ctx.strokeStyle = '#FFF59D';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();
  }

  // ピースを小さなキャンバスに描画（トレイ用）
  function renderPiecePreview(canvas, piece, opts = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 88;
    const cssH = canvas.clientHeight || 88;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    if (!piece || piece.used) return;

    const { rows, cols } = getShapeBounds(piece.cells);
    const maxDim = Math.max(rows, cols, 3);
    const cellSize = Math.min((cssW - 14) / maxDim, (cssH - 14) / maxDim, 24);
    const totalW = cols * cellSize;
    const totalH = rows * cellSize;
    const ox = (cssW - totalW) / 2;
    const oy = (cssH - totalH) / 2;

    for (const [r, c] of piece.cells) {
      drawPuniCell(ctx, ox + c * cellSize, oy + r * cellSize, cellSize, piece.color, {
        pad: 1.4,
        alpha: opts.disabled ? 0.35 : 1
      });
    }
  }

  function createBlastGame(options) {
    const boardCanvas = options.boardCanvas;
    const dragCanvas = options.dragCanvas;
    const traySlots = options.traySlots; // [ { slotEl, canvasEl, metaEl }, ... ] (3個)
    const callbacks = options.callbacks || {};

    const bCtx = boardCanvas.getContext('2d');
    const dCtx = dragCanvas.getContext('2d');

    let board = [];
    let tray = [null, null, null];
    let config = null;

    // 進行ステータス
    let score = 0;
    let linesCleared = 0;
    let combo = 0;
    let maxCombo = 0;
    let piecesPlaced = 0;
    let questGauge = 0; // 0..100
    let activeTool = null; // null | 'bomb' | 'laser'
    let paused = false;
    let finished = false;
    let showCellHint = true;

    // ドラッグ＆タップ選択状態
    let selectedSlot = -1;
    let drag = null; // { slotIdx, piece, pointerId, clientX, clientY, isTouch, startX, startY, moved, snapR, snapC, valid, previewClear }
    let hoverToolCell = null; // { r, c }

    // アニメーション用
    let particles = [];
    let floatingTexts = [];
    let cellPopTimers = {}; // "r,c" -> { t: 0..1 }
    let clearFlashes = []; // { r, c, color, life: 1..0 }
    let shakeTime = 0;
    let rafId = null;
    let lastTime = performance.now();

    // 盤面ジオメトリキャッシュ
    let boardCssSize = 320;
    let boardPad = 10;
    let cellSize = 37.5;

    function createEmptyBoard() {
      const g = [];
      for (let r = 0; r < GRID; r++) {
        const row = [];
        for (let c = 0; c < GRID; c++) row.push(null);
        g.push(row);
      }
      return g;
    }

    function canPlace(piece, baseR, baseC) {
      if (!piece || piece.used) return false;
      for (const [dr, dc] of piece.cells) {
        const r = baseR + dr;
        const c = baseC + dc;
        if (r < 0 || r >= GRID || c < 0 || c >= GRID) return false;
        if (board[r][c] !== null) return false;
      }
      return true;
    }

    function hasAnyPlacement(piece) {
      if (!piece || piece.used) return false;
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          if (canPlace(piece, r, c)) return true;
        }
      }
      return false;
    }

    function hasAnyTrayPlacement() {
      return tray.some((p) => p && !p.used && hasAnyPlacement(p));
    }

    // 仮配置したときに消える行・列を計算
    function simulateClear(piece, baseR, baseC) {
      const temp = board.map((row) => row.slice());
      for (const [dr, dc] of piece.cells) {
        temp[baseR + dr][baseC + dc] = { color: piece.color };
      }
      const rows = [];
      const cols = [];
      for (let r = 0; r < GRID; r++) {
        if (temp[r].every((cell) => cell !== null)) rows.push(r);
      }
      for (let c = 0; c < GRID; c++) {
        let full = true;
        for (let r = 0; r < GRID; r++) {
          if (temp[r][c] === null) { full = false; break; }
        }
        if (full) cols.push(c);
      }
      return { rows, cols };
    }

    function makePieceFromShape(shape) {
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      return {
        id: shape.id + '_' + Math.random().toString(36).slice(2, 6),
        shapeId: shape.id,
        cells: shape.cells.map((pt) => [pt[0], pt[1]]),
        size: shape.cells.length,
        color,
        used: false
      };
    }

    function pickShape(maxTier, luckyOnly = false) {
      const pool = SHAPES.filter((s) => {
        if (luckyOnly) return s.tier === 1 && s.cells.length <= 4;
        return s.tier <= maxTier;
      });
      // やさしめピースが出やすいバランス重み
      const weighted = [];
      for (const s of pool) {
        const w = s.tier === 1 ? 4 : s.tier === 2 ? 3 : (config && config.hard ? 3 : 1);
        for (let i = 0; i < w; i++) weighted.push(s);
      }
      return weighted[Math.floor(Math.random() * weighted.length)];
    }

    // 3つのピースを生成（最低1つは確実に盤面に置けるピースを保証）
    function refillTray(luckyOnly = false) {
      const maxTier = luckyOnly ? 1 : (config && config.hard ? 3 : piecesPlaced < 6 ? 2 : 3);
      const next = [];
      for (let i = 0; i < 3; i++) {
        next.push(makePieceFromShape(pickShape(maxTier, luckyOnly)));
      }
      // 1つも置けない場合は、現在盤面に置ける小さめピースを必ず1つ混ぜる
      if (!next.some((p) => hasAnyPlacement(p))) {
        const easyShapes = SHAPES.filter((s) => s.tier === 1).sort((a, b) => a.cells.length - b.cells.length);
        for (const sh of easyShapes) {
          const cand = makePieceFromShape(sh);
          if (hasAnyPlacement(cand)) {
            next[0] = cand;
            break;
          }
        }
      }
      tray = next;
      selectedSlot = -1;
      renderTrayUI();
    }

    // 盤面に初期ブロック（カギブロック＆スターブロック含む）を少なめ配置してワクワク感を演出
    function seedInitialBoard() {
      board = createEmptyBoard();
      const seedCount = config && config.hard ? 14 : 9;
      let placed = 0;
      let attempts = 0;
      while (placed < seedCount && attempts < 120) {
        attempts++;
        const r = Math.floor(Math.random() * GRID);
        const c = Math.floor(Math.random() * GRID);
        if (board[r][c] !== null) continue;
        // 最初から1列揃わないようにする
        const rowFilled = board[r].filter(Boolean).length;
        let colFilled = 0;
        for (let rr = 0; rr < GRID; rr++) if (board[rr][c]) colFilled++;
        if (rowFilled >= 5 || colFilled >= 5) continue;

        let special = null;
        if (placed === 0 || placed === 1) special = 'lock';
        else if (placed === 2) special = 'star';

        board[r][c] = {
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          special
        };
        placed++;
      }
    }

    // ときどき盤面の既存ブロックにカギブロックやスターを1つ付与
    function maybeSpawnSpecialBlock() {
      let lockCount = 0;
      const candidates = [];
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          if (board[r][c]) {
            if (board[r][c].special === 'lock') lockCount++;
            else if (!board[r][c].special) candidates.push([r, c]);
          }
        }
      }
      if (lockCount < 2 && candidates.length > 0) {
        const [r, c] = candidates[Math.floor(Math.random() * candidates.length)];
        board[r][c].special = 'lock';
        spawnParticles(r, c, '#FFE066', 8);
      } else if (candidates.length > 4 && Math.random() < 0.35) {
        const [r, c] = candidates[Math.floor(Math.random() * candidates.length)];
        board[r][c].special = 'star';
      }
    }

    function spawnParticles(r, c, color, count = 7) {
      const cx = boardPad + (c + 0.5) * cellSize;
      const cy = boardPad + (r + 0.5) * cellSize;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.random() * 145;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 3.5 + Math.random() * 5,
          color,
          life: 1,
          decay: 1.5 + Math.random() * 0.9
        });
      }
    }

    function addFloatingText(text, x, y, color = '#FF4D94', size = 22) {
      floatingTexts.push({
        text,
        x,
        y,
        vy: -52,
        color,
        size,
        life: 1
      });
    }

    // 実際にピースを配置して消去・スコア・クエスト判定を行う
    function placePiece(slotIdx, baseR, baseC) {
      const piece = tray[slotIdx];
      if (!canPlace(piece, baseR, baseC)) return false;

      for (const [dr, dc] of piece.cells) {
        const r = baseR + dr;
        const c = baseC + dc;
        board[r][c] = { color: piece.color, special: null };
        cellPopTimers[`${r},${c}`] = 0;
      }

      piece.used = true;
      selectedSlot = -1;
      piecesPlaced++;
      score += piece.size * 10;
      App.Sound.playPlaceBlock();

      // 揃った行・列チェック
      const fullRows = [];
      const fullCols = [];
      for (let r = 0; r < GRID; r++) {
        if (board[r].every((cell) => cell !== null)) fullRows.push(r);
      }
      for (let c = 0; c < GRID; c++) {
        let full = true;
        for (let r = 0; r < GRID; r++) {
          if (board[r][c] === null) { full = false; break; }
        }
        if (full) fullCols.push(c);
      }

      const clearedCount = fullRows.length + fullCols.length;
      let locksCleared = 0;
      let starsCleared = 0;

      if (clearedCount > 0) {
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        linesCleared += clearedCount;

        const clearSet = new Set();
        for (const r of fullRows) {
          for (let c = 0; c < GRID; c++) clearSet.add(`${r},${c}`);
        }
        for (const c of fullCols) {
          for (let r = 0; r < GRID; r++) clearSet.add(`${r},${c}`);
        }

        for (const key of clearSet) {
          const [r, c] = key.split(',').map(Number);
          const cell = board[r][c];
          if (cell) {
            if (cell.special === 'lock') locksCleared++;
            if (cell.special === 'star') starsCleared++;
            clearFlashes.push({ r, c, color: cell.color.light, life: 1 });
            spawnParticles(r, c, cell.color.fill, 6);
            board[r][c] = null;
          }
        }

        const linePoints = clearedCount * 100 * clearedCount + (combo > 1 ? combo * 60 : 0) + starsCleared * 120;
        score += linePoints;
        shakeTime = Math.min(0.24, 0.1 + clearedCount * 0.04);
        App.Sound.playBlast(clearedCount, combo);

        // 爽快コール表示
        const praise =
          clearedCount >= 3 ? 'MIRACLE!! 🌈' :
          clearedCount === 2 ? 'DOUBLE BLAST! 💥' :
          combo >= 4 ? `SUPER ${combo}コンボ! ✨` :
          combo >= 2 ? `${combo}コンボ! 💖` :
          'NICE! ✨';
        addFloatingText(praise, boardCssSize / 2, boardCssSize * 0.44, clearedCount >= 2 ? '#FF4D94' : '#7C3AED', clearedCount >= 2 ? 24 : 21);
        addFloatingText(`+${linePoints}`, boardCssSize / 2, boardCssSize * 0.56, '#F59E0B', 19);

        questGauge = Math.min(100, questGauge + 38 * clearedCount + (locksCleared > 0 ? 100 : 0));
      } else {
        combo = 0;
        questGauge = Math.min(100, questGauge + 22);
      }

      // 3ピース全部使い切ったら補充
      if (tray.every((p) => !p || p.used)) {
        maybeSpawnSpecialBlock();
        refillTray(false);
      } else {
        renderTrayUI();
      }

      notifyState();

      // コールバック：ステージクリア・カギ/ゲージクエスト・ゲームオーバー判定
      if (callbacks.onMoveResolved) {
        callbacks.onMoveResolved({
          clearedCount,
          locksCleared,
          starsCleared,
          pieceSize: piece.size,
          questTriggered: locksCleared > 0 || questGauge >= 100,
          triggerReason: locksCleared > 0 ? 'lock' : 'gauge',
          noMovesLeft: !hasAnyTrayPlacement()
        });
      }
      return true;
    }

    // おたすけアイテム実行（ボム：3×3爆破、レーザー：十字消去）
    function applyToolAt(r, c) {
      if (!activeTool) return false;
      const tool = activeTool;
      let clearedCells = 0;
      let locksCleared = 0;
      let starsCleared = 0;

      if (tool === 'bomb') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const rr = r + dr;
            const cc = c + dc;
            if (rr >= 0 && rr < GRID && cc >= 0 && cc < GRID && board[rr][cc]) {
              const cell = board[rr][cc];
              if (cell.special === 'lock') locksCleared++;
              if (cell.special === 'star') starsCleared++;
              clearFlashes.push({ r: rr, c: cc, color: '#FFE066', life: 1 });
              spawnParticles(rr, cc, cell.color.fill, 8);
              board[rr][cc] = null;
              clearedCells++;
            }
          }
        }
        addFloatingText('💣 ぷにボム!!', boardPad + (c + 0.5) * cellSize, boardPad + (r + 0.5) * cellSize, '#FF4D94', 22);
      } else if (tool === 'laser') {
        for (let cc = 0; cc < GRID; cc++) {
          if (board[r][cc]) {
            const cell = board[r][cc];
            if (cell.special === 'lock') locksCleared++;
            if (cell.special === 'star') starsCleared++;
            clearFlashes.push({ r, c: cc, color: '#A5F3FC', life: 1 });
            spawnParticles(r, cc, '#38BDF8', 7);
            board[r][cc] = null;
            clearedCells++;
          }
        }
        for (let rr = 0; rr < GRID; rr++) {
          if (board[rr][c]) {
            const cell = board[rr][c];
            if (cell.special === 'lock') locksCleared++;
            if (cell.special === 'star') starsCleared++;
            clearFlashes.push({ r: rr, c, color: '#A5F3FC', life: 1 });
            spawnParticles(rr, c, '#A78BFA', 7);
            board[rr][c] = null;
            clearedCells++;
          }
        }
        linesCleared += 1;
        addFloatingText('⚡ レーザー一掃!!', boardCssSize / 2, boardPad + (r + 0.5) * cellSize, '#0284C7', 22);
      }

      App.Sound.playBomb();
      shakeTime = 0.22;
      score += clearedCells * 30 + 80;
      activeTool = null;
      hoverToolCell = null;
      renderTrayUI();
      notifyState();

      if (callbacks.onToolUsed) {
        callbacks.onToolUsed({ tool, clearedCells, locksCleared, starsCleared });
      }
      return true;
    }

    // 学習クエスト正解後のごほうび（盤面のカギを1つ解除 or 自動でランダム2マススッキリ）
    function rewardBoardBoost() {
      let cleared = 0;
      // まずカギブロックがあれば1つ割る
      for (let r = 0; r < GRID && cleared === 0; r++) {
        for (let c = 0; c < GRID && cleared === 0; c++) {
          if (board[r][c] && board[r][c].special === 'lock') {
            clearFlashes.push({ r, c, color: '#FFE066', life: 1 });
            spawnParticles(r, c, '#FFCA3A', 12);
            board[r][c] = null;
            cleared++;
          }
        }
      }
      questGauge = 0;
      renderTrayUI();
      notifyState();
    }

    // レスキュー復活（中央付近の3×3を空けて置きやすいピースを補充）
    function rescueClearCenter() {
      for (let r = 2; r <= 5; r++) {
        for (let c = 2; c <= 5; c++) {
          if (board[r][c]) {
            clearFlashes.push({ r, c, color: '#FFB5D5', life: 1 });
            spawnParticles(r, c, '#FF7EB3', 7);
            board[r][c] = null;
          }
        }
      }
      App.Sound.playBomb();
      shakeTime = 0.25;
      addFloatingText('💖 レスキュー復活!!', boardCssSize / 2, boardCssSize / 2, '#FF4D94', 22);
      refillTray(true);
      notifyState();
    }

    function shuffleTrayPieces() {
      App.Sound.playPop();
      refillTray(true);
      addFloatingText('🔄 シャッフル!', boardCssSize / 2, boardCssSize * 0.82, '#7C3AED', 20);
      notifyState();
    }

    function notifyState() {
      if (callbacks.onStateChange) {
        callbacks.onStateChange({
          score,
          linesCleared,
          combo,
          maxCombo,
          piecesPlaced,
          questGauge,
          activeTool,
          canPlaceAny: hasAnyTrayPlacement()
        });
      }
    }

    function renderTrayUI() {
      traySlots.forEach((slot, idx) => {
        const piece = tray[idx];
        const usable = piece && !piece.used;
        const canFit = usable && hasAnyPlacement(piece);
        slot.slotEl.classList.toggle('used', !usable);
        slot.slotEl.classList.toggle('selected', selectedSlot === idx && usable);
        slot.slotEl.classList.toggle('unplaceable', usable && !canFit);
        slot.slotEl.classList.toggle('dragging-source', !!(drag && drag.slotIdx === idx && drag.moved));
        renderPiecePreview(slot.canvasEl, piece, { disabled: !canFit });
        if (slot.metaEl) {
          slot.metaEl.textContent = usable ? `${piece.size}マス` : '';
        }
      });
    }

    // ポインタ位置から盤面上のピース左上セル(baseR, baseC)を計算
    function computeSnapForPointer(piece, clientX, clientY, isTouch) {
      const rect = boardCanvas.getBoundingClientRect();
      const liftY = isTouch ? 64 : 0;
      const px = clientX - rect.left;
      const py = clientY - rect.top - liftY;

      const { rows, cols } = getShapeBounds(piece.cells);
      const exactC = (px - boardPad) / cellSize - cols / 2;
      const exactR = (py - boardPad) / cellSize - rows / 2;

      const baseC = Math.round(exactC);
      const baseR = Math.round(exactR);

      if (canPlace(piece, baseR, baseC)) {
        return { r: baseR, c: baseC, valid: true, previewClear: simulateClear(piece, baseR, baseC) };
      }

      // 周囲1マス以内で一番近い置ける場所をやさしく吸着（スマホでのストレス軽減！）
      let best = null;
      let bestDist = 1.15;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = baseR + dr;
          const nc = baseC + dc;
          if (canPlace(piece, nr, nc)) {
            const dist = Math.hypot(nr - exactR, nc - exactC);
            if (dist < bestDist) {
              bestDist = dist;
              best = { r: nr, c: nc, valid: true, previewClear: simulateClear(piece, nr, nc) };
            }
          }
        }
      }
      if (best) return best;
      return { r: baseR, c: baseC, valid: false, previewClear: { rows: [], cols: [] } };
    }

    function clientToBoardCell(clientX, clientY) {
      const rect = boardCanvas.getBoundingClientRect();
      const px = clientX - rect.left - boardPad;
      const py = clientY - rect.top - boardPad;
      const c = Math.floor(px / cellSize);
      const r = Math.floor(py / cellSize);
      if (r < 0 || r >= GRID || c < 0 || c >= GRID) return null;
      return { r, c };
    }

    // ================= リサイズ処理 =================
    function resize() {
      const wrap = boardCanvas.parentElement;
      if (!wrap) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrap.getBoundingClientRect();
      const isNarrow = window.innerWidth < 820;
      const maxH = isNarrow ? Math.max(228, Math.min(312, window.innerHeight - 445)) : 430;
      const size = Math.max(228, Math.min(rect.width, maxH));
      boardCssSize = size;
      boardPad = Math.round(size * 0.028);
      cellSize = (size - boardPad * 2) / GRID;

      boardCanvas.style.width = `${size}px`;
      boardCanvas.style.height = `${size}px`;
      boardCanvas.width = Math.round(size * dpr);
      boardCanvas.height = Math.round(size * dpr);

      // ドラッグオーバーレイキャンバスを全画面サイズに
      dragCanvas.width = Math.round(window.innerWidth * dpr);
      dragCanvas.height = Math.round(window.innerHeight * dpr);
      dragCanvas.style.width = `${window.innerWidth}px`;
      dragCanvas.style.height = `${window.innerHeight}px`;

      renderTrayUI();
    }

    // ================= 描画ループ =================
    function drawBoard(now) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bCtx.clearRect(0, 0, boardCssSize, boardCssSize);

      bCtx.save();
      if (shakeTime > 0) {
        const mag = shakeTime * 18;
        bCtx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // 盤面背景フレーム
      roundRectPath(bCtx, 0, 0, boardCssSize, boardCssSize, 18);
      const bgGrad = bCtx.createLinearGradient(0, 0, boardCssSize, boardCssSize);
      bgGrad.addColorStop(0, '#FFF0F7');
      bgGrad.addColorStop(1, '#EAF7FF');
      bCtx.fillStyle = bgGrad;
      bCtx.fill();

      // 8×8 空マス描画
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          const x = boardPad + c * cellSize;
          const y = boardPad + r * cellSize;
          roundRectPath(bCtx, x + 2.5, y + 2.5, cellSize - 5, cellSize - 5, 7);
          bCtx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(247,232,248,0.68)';
          bCtx.fill();
          bCtx.strokeStyle = 'rgba(232,202,226,0.55)';
          bCtx.lineWidth = 1;
          bCtx.stroke();
        }
      }

      // 消去予告ラインの集合
      const clearRowSet = new Set();
      const clearColSet = new Set();
      if (drag && drag.valid && showCellHint && drag.previewClear) {
        drag.previewClear.rows.forEach((r) => clearRowSet.add(r));
        drag.previewClear.cols.forEach((c) => clearColSet.add(c));
      }

      // 消去予定の行・列にふんわり背景グロー
      if (clearRowSet.size > 0 || clearColSet.size > 0) {
        const pulse = 0.22 + Math.sin(now * 0.015) * 0.1;
        bCtx.fillStyle = `rgba(255, 215, 70, ${pulse})`;
        for (const r of clearRowSet) {
          roundRectPath(bCtx, boardPad, boardPad + r * cellSize, cellSize * GRID, cellSize, 8);
          bCtx.fill();
        }
        for (const c of clearColSet) {
          roundRectPath(bCtx, boardPad + c * cellSize, boardPad, cellSize, cellSize * GRID, 8);
          bCtx.fill();
        }
      }

      // 既存ブロック描画
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          const cell = board[r][c];
          if (!cell) continue;
          const x = boardPad + c * cellSize;
          const y = boardPad + r * cellSize;
          const key = `${r},${c}`;
          const highlightClear = clearRowSet.has(r) || clearColSet.has(c);

          if (cellPopTimers[key] !== undefined) {
            const t = cellPopTimers[key];
            const scale = 0.65 + 0.35 * Math.min(1, t) + Math.sin(Math.min(1, t) * Math.PI) * 0.16;
            bCtx.save();
            bCtx.translate(x + cellSize / 2, y + cellSize / 2);
            bCtx.scale(scale, scale);
            drawPuniCell(bCtx, -cellSize / 2, -cellSize / 2, cellSize, cell.color, {
              special: cell.special,
              highlightClear
            });
            bCtx.restore();
          } else {
            drawPuniCell(bCtx, x, y, cellSize, cell.color, {
              special: cell.special,
              highlightClear
            });
          }
        }
      }

      // ドラッグ中のゴーストプレビュー
      if (drag && drag.moved && drag.valid) {
        for (const [dr, dc] of drag.piece.cells) {
          const r = drag.snapR + dr;
          const c = drag.snapC + dc;
          const x = boardPad + c * cellSize;
          const y = boardPad + r * cellSize;
          drawPuniCell(bCtx, x, y, cellSize, drag.piece.color, {
            alpha: 0.48,
            highlightClear: clearRowSet.has(r) || clearColSet.has(c)
          });
        }
      }

      // アイテムターゲット（ボム／レーザー）ハイライト
      if (activeTool && hoverToolCell) {
        const { r, c } = hoverToolCell;
        bCtx.save();
        bCtx.fillStyle = activeTool === 'bomb' ? 'rgba(255, 95, 162, 0.28)' : 'rgba(56, 189, 248, 0.28)';
        bCtx.strokeStyle = activeTool === 'bomb' ? '#FF4D94' : '#0284C7';
        bCtx.lineWidth = 2.5;
        if (activeTool === 'bomb') {
          const r0 = Math.max(0, r - 1), c0 = Math.max(0, c - 1);
          const r1 = Math.min(GRID - 1, r + 1), c1 = Math.min(GRID - 1, c + 1);
          roundRectPath(
            bCtx,
            boardPad + c0 * cellSize,
            boardPad + r0 * cellSize,
            (c1 - c0 + 1) * cellSize,
            (r1 - r0 + 1) * cellSize,
            10
          );
          bCtx.fill();
          bCtx.stroke();
        } else {
          roundRectPath(bCtx, boardPad, boardPad + r * cellSize, GRID * cellSize, cellSize, 8);
          bCtx.fill();
          bCtx.stroke();
          roundRectPath(bCtx, boardPad + c * cellSize, boardPad, cellSize, GRID * cellSize, 8);
          bCtx.fill();
          bCtx.stroke();
        }
        bCtx.restore();
      }

      // 消去フラッシュ
      for (const fl of clearFlashes) {
        const x = boardPad + fl.c * cellSize;
        const y = boardPad + fl.r * cellSize;
        bCtx.save();
        bCtx.globalAlpha = fl.life * 0.9;
        const grow = (1 - fl.life) * 8;
        roundRectPath(bCtx, x + grow / 2, y + grow / 2, cellSize - grow, cellSize - grow, 8);
        bCtx.fillStyle = fl.color;
        bCtx.fill();
        bCtx.restore();
      }

      // パーティクル
      for (const p of particles) {
        bCtx.save();
        bCtx.globalAlpha = Math.max(0, p.life);
        bCtx.fillStyle = p.color;
        bCtx.beginPath();
        bCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        bCtx.fill();
        bCtx.restore();
      }

      // フローティングテキスト
      for (const ft of floatingTexts) {
        bCtx.save();
        bCtx.globalAlpha = Math.min(1, ft.life * 1.4);
        bCtx.font = `900 ${ft.size}px "M PLUS Rounded 1c", sans-serif`;
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'middle';
        bCtx.lineWidth = 5;
        bCtx.strokeStyle = '#FFFFFF';
        bCtx.strokeText(ft.text, ft.x, ft.y);
        bCtx.fillStyle = ft.color;
        bCtx.fillText(ft.text, ft.x, ft.y);
        bCtx.restore();
      }

      bCtx.restore();
    }

    function drawDragOverlay() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (!drag || !drag.moved) return;
      const { rows, cols } = getShapeBounds(drag.piece.cells);
      const liftY = drag.isTouch ? 64 : 0;
      const drawCell = cellSize * 0.98;
      const ox = drag.clientX - (cols * drawCell) / 2;
      const oy = drag.clientY - liftY - (rows * drawCell) / 2;

      dCtx.save();
      dCtx.shadowColor = 'rgba(74, 37, 69, 0.25)';
      dCtx.shadowBlur = 14;
      dCtx.shadowOffsetY = 8;
      for (const [r, c] of drag.piece.cells) {
        drawPuniCell(dCtx, ox + c * drawCell, oy + r * drawCell, drawCell, drag.piece.color, {
          pad: 2,
          alpha: 0.95
        });
      }
      dCtx.restore();
    }

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

      for (const key of Object.keys(cellPopTimers)) {
        cellPopTimers[key] += dt * 5.2;
        if (cellPopTimers[key] >= 1) delete cellPopTimers[key];
      }

      for (let i = clearFlashes.length - 1; i >= 0; i--) {
        clearFlashes[i].life -= dt * 3.4;
        if (clearFlashes[i].life <= 0) clearFlashes.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.vy *= 0.95;
        ft.life -= dt * 0.95;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
      }

      drawBoard(now);
      drawDragOverlay();
      rafId = requestAnimationFrame(tick);
    }

    // ================= ポインター操作（ドラッグ＆2タップ両対応） =================
    function onSlotPointerDown(slotIdx, e) {
      if (paused || finished) return;
      const piece = tray[slotIdx];
      if (!piece || piece.used) return;
      if (activeTool) {
        activeTool = null;
        notifyState();
      }
      e.preventDefault();
      App.Sound.playPick();

      const isTouch = e.pointerType === 'touch';
      drag = {
        slotIdx,
        piece,
        pointerId: e.pointerId,
        clientX: e.clientX,
        clientY: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        isTouch,
        moved: false,
        snapR: -1,
        snapC: -1,
        valid: false,
        previewClear: { rows: [], cols: [] }
      };
    }

    function onWindowPointerMove(e) {
      if (drag && e.pointerId === drag.pointerId) {
        drag.clientX = e.clientX;
        drag.clientY = e.clientY;
        const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
        if (dist > 8) {
          drag.moved = true;
          renderTrayUI();
        }
        if (drag.moved) {
          const snap = computeSnapForPointer(drag.piece, e.clientX, e.clientY, drag.isTouch);
          drag.snapR = snap.r;
          drag.snapC = snap.c;
          drag.valid = snap.valid;
          drag.previewClear = snap.previewClear;
        }
      }
    }

    function onWindowPointerUp(e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const current = drag;
      drag = null;

      if (current.moved) {
        if (current.valid) {
          placePiece(current.slotIdx, current.snapR, current.snapC);
        } else {
          renderTrayUI();
        }
      } else {
        // ドラッグせずに離した → タップ選択トグル（低学年向け2タップ配置！）
        selectedSlot = selectedSlot === current.slotIdx ? -1 : current.slotIdx;
        renderTrayUI();
      }
    }

    function onBoardPointerMove(e) {
      if (paused || finished) return;
      if (activeTool) {
        hoverToolCell = clientToBoardCell(e.clientX, e.clientY);
      } else {
        hoverToolCell = null;
      }
    }

    function onBoardPointerDown(e) {
      if (paused || finished) return;
      const cell = clientToBoardCell(e.clientX, e.clientY);
      if (!cell) return;

      // アイテム使用中
      if (activeTool) {
        applyToolAt(cell.r, cell.c);
        return;
      }

      // 2タップ配置（ピース選択中）
      if (selectedSlot >= 0 && tray[selectedSlot] && !tray[selectedSlot].used) {
        const piece = tray[selectedSlot];
        const snap = computeSnapForPointer(piece, e.clientX, e.clientY, false);
        if (snap.valid) {
          placePiece(selectedSlot, snap.r, snap.c);
          return;
        }
        // 左上基準でも試す
        if (canPlace(piece, cell.r, cell.c)) {
          placePiece(selectedSlot, cell.r, cell.c);
          return;
        }
        App.Sound.playWrong();
        addFloatingText('ここには おけないよ', boardCssSize / 2, boardPad + (cell.r + 0.5) * cellSize, '#E11D48', 16);
        return;
      }

      // 🔒 カギブロックを直接タップした場合もクエスト挑戦できる！
      const bCell = board[cell.r][cell.c];
      if (bCell && bCell.special === 'lock' && callbacks.onLockTap) {
        App.Sound.playPop();
        callbacks.onLockTap(cell.r, cell.c);
      }
    }

    // イベント登録
    const slotHandlers = traySlots.map((slot, idx) => {
      const fn = (e) => onSlotPointerDown(idx, e);
      slot.slotEl.addEventListener('pointerdown', fn);
      return { el: slot.slotEl, fn };
    });
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);
    boardCanvas.addEventListener('pointermove', onBoardPointerMove, { passive: true });
    boardCanvas.addEventListener('pointerdown', onBoardPointerDown);
    window.addEventListener('resize', resize);

    function start(newConfig) {
      config = newConfig || {};
      score = 0;
      linesCleared = 0;
      combo = 0;
      maxCombo = 0;
      piecesPlaced = 0;
      questGauge = 0;
      activeTool = null;
      selectedSlot = -1;
      drag = null;
      paused = false;
      finished = false;
      particles = [];
      floatingTexts = [];
      clearFlashes = [];
      cellPopTimers = {};

      seedInitialBoard();
      resize();
      refillTray(false);
      notifyState();

      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function stop() {
      finished = true;
      drag = null;
      activeTool = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      drawDragOverlay();
    }

    function setPaused(val) {
      paused = !!val;
      if (paused) {
        drag = null;
        drawDragOverlay();
      }
    }

    function setActiveTool(toolName) {
      activeTool = activeTool === toolName ? null : toolName;
      selectedSlot = -1;
      hoverToolCell = null;
      renderTrayUI();
      notifyState();
    }

    function setShowCellHint(val) {
      showCellHint = !!val;
    }

    function getStats() {
      return { score, linesCleared, combo, maxCombo, piecesPlaced, questGauge };
    }

    return {
      start,
      stop,
      resize,
      setPaused,
      setActiveTool,
      setShowCellHint,
      rewardBoardBoost,
      rescueClearCenter,
      shuffleTrayPieces,
      getStats
    };
  }

  App.Blast = {
    GRID,
    PALETTE,
    SHAPES,
    createBlastGame
  };
})(window.PuniBlast);
