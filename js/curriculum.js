// =============================================================================
// ぷにクラ ブラスト — 総合学習 問題生成＆カリキュラム管理 (js/curriculum.js)
// =============================================================================
window.PuniBlast = window.PuniBlast || {};

(function (App) {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 数値の4択を自然な誤答つきで生成
  function makeNumChoices(ans, opts = {}) {
    const suffix = opts.suffix || '';
    const min = opts.min !== undefined ? opts.min : 0;
    const deltas = opts.deltas || [-3, -2, -1, 1, 2, 3, 5, -5, 10, -10];
    const set = new Set([ans]);
    const shuffled = shuffle(deltas);
    for (const d of shuffled) {
      if (set.size >= 4) break;
      const cand = ans + d;
      if (cand >= min && cand !== ans) set.add(cand);
    }
    let step = 1;
    while (set.size < 4) {
      const cand = ans + step;
      if (cand >= min) set.add(cand);
      step++;
    }
    const choices = shuffle(Array.from(set)).map((n) => `${n}${suffix}`);
    return { choices, a: `${ans}${suffix}` };
  }

  // かわいい時計SVG（1年とけい用）
  function makeClockSvg(hour, half = false) {
    const hAngle = ((hour % 12) + (half ? 0.5 : 0)) * 30;
    const mAngle = half ? 180 : 0;
    return `
      <svg class="q-visual-svg" viewBox="0 0 110 110" width="94" height="94" aria-hidden="true">
        <circle cx="55" cy="55" r="48" fill="#FFFDF8" stroke="#FF8FC1" stroke-width="5"/>
        <text x="55" y="21" text-anchor="middle" font-size="11" font-weight="900" fill="#6D4B6E">12</text>
        <text x="90" y="59" text-anchor="middle" font-size="11" font-weight="900" fill="#6D4B6E">3</text>
        <text x="55" y="96" text-anchor="middle" font-size="11" font-weight="900" fill="#6D4B6E">6</text>
        <text x="20" y="59" text-anchor="middle" font-size="11" font-weight="900" fill="#6D4B6E">9</text>
        <line x1="55" y1="55" x2="55" y2="27" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" transform="rotate(${mAngle} 55 55)"/>
        <line x1="55" y1="55" x2="55" y2="34" stroke="#FF5FA2" stroke-width="5.5" stroke-linecap="round" transform="rotate(${hAngle} 55 55)"/>
        <circle cx="55" cy="55" r="4.5" fill="#4A2545"/>
      </svg>
    `;
  }

  // 長方形/三角形の図形SVG（面積用）
  function makeRectSvg(h, w, unit = 'cm') {
    return `
      <svg class="q-visual-svg" viewBox="0 0 160 100" width="144" height="90" aria-hidden="true">
        <rect x="40" y="16" width="90" height="56" rx="6" fill="#FFE6F2" stroke="#FF6EA9" stroke-width="3.5"/>
        <text x="85" y="88" text-anchor="middle" font-size="13" font-weight="900" fill="#4A2545">${w}${unit}</text>
        <text x="20" y="49" text-anchor="middle" font-size="13" font-weight="900" fill="#4A2545">${h}${unit}</text>
      </svg>
    `;
  }

  function makeTriangleSvg(base, height, unit = 'cm') {
    return `
      <svg class="q-visual-svg" viewBox="0 0 160 100" width="144" height="90" aria-hidden="true">
        <polygon points="30,74 132,74 72,18" fill="#E5F6FF" stroke="#38BDF8" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="72" y1="18" x2="72" y2="74" stroke="#FF6EA9" stroke-width="2.5" stroke-dasharray="4 3"/>
        <text x="81" y="92" text-anchor="middle" font-size="13" font-weight="900" fill="#4A2545">底辺 ${base}${unit}</text>
        <text x="106" y="48" text-anchor="middle" font-size="12" font-weight="900" fill="#D9468F">高さ ${height}${unit}</text>
      </svg>
    `;
  }

  // ================= 算数単元の動的ジェネレーター =================
  const MATH_GENERATORS = {
    // 1年：10のまとまり
    g1_math_ten(hard) {
      const a = randInt(1, 9);
      const b = 10 - a;
      const type = randInt(0, 2);
      if (type === 0) {
        const mc = makeNumChoices(b, { min: 1, deltas: [-2, -1, 1, 2, 3] });
        return { q: `${a} と いくつで 10 に なる？`, ...mc, explain: `${a} ＋ ${b} ＝ 10 だよ！` };
      }
      if (type === 1 && !hard) {
        const mc = makeNumChoices(b, { min: 1, deltas: [-2, -1, 1, 2, 3] });
        return { q: `10 は ${a} と（ □ ）`, ...mc, explain: `10 − ${a} ＝ ${b} だよ！` };
      }
      const x = randInt(2, 8);
      const y = randInt(1, 9 - x);
      const sum = x + y;
      const need = 10 - sum;
      if (need >= 1 && hard) {
        const mc = makeNumChoices(need, { min: 1, deltas: [-2, -1, 1, 2, 3] });
        return { q: `${x} ＋ ${y} ＋ □ ＝ 10`, ...mc, explain: `${x}＋${y}＝${sum} だから、あと ${need} で 10！` };
      }
      const mc = makeNumChoices(b, { min: 1, deltas: [-2, -1, 1, 2, 3] });
      return { q: `${a} ＋ □ ＝ 10`, ...mc, explain: `${a} に ${b} をたすと ぴったり 10 になるよ！` };
    },

    // 1年：たしざん・ひきざん
    g1_math_addsub(hard) {
      const mode = randInt(0, 2);
      if (mode === 0) {
        const a = randInt(4, 9);
        const b = randInt(10 - a + 1, 9); // くり上がり
        const ans = a + b;
        if (hard) {
          const mc = makeNumChoices(b, { min: 1, deltas: [-2, -1, 1, 2, 3] });
          return { q: `${a} ＋ □ ＝ ${ans}`, ...mc, explain: `${ans} − ${a} ＝ ${b} だよ！` };
        }
        const mc = makeNumChoices(ans, { min: 2, deltas: [-3, -2, -1, 1, 2, 3] });
        return { q: `${a} ＋ ${b} ＝ ？`, ...mc, explain: `${a}に${10 - a}をたして10、のこりの${b - (10 - a)}で ${ans} だよ！` };
      }
      if (mode === 1) {
        const ans = randInt(3, 9);
        const b = randInt(11 - ans, 9);
        const a = ans + b; // くり下がり (11〜18)
        const mc = makeNumChoices(ans, { min: 1, deltas: [-2, -1, 1, 2, 3] });
        return { q: `${a} − ${b} ＝ ？`, ...mc, explain: `10から${b}をひいて${10 - b}、${a - 10}をたして ${ans} だよ！` };
      }
      const a = randInt(2, 9);
      const b = randInt(1, 9);
      const mc = makeNumChoices(a + b, { min: 2, deltas: [-2, -1, 1, 2, 3] });
      return { q: `${a} ＋ ${b} ＝ ？`, ...mc, explain: `こたえは ${a + b} だよ！` };
    },

    // 1年：とけい と かたち
    g1_math_clock() {
      if (Math.random() < 0.65) {
        const h = randInt(1, 12);
        const half = Math.random() < 0.5;
        const ansText = half ? `${h}じ はん` : `${h}じ`;
        const pool = new Set([ansText]);
        const otherH = (h % 12) + 1;
        const prevH = h === 1 ? 12 : h - 1;
        pool.add(half ? `${h}じ` : `${h}じ はん`);
        pool.add(half ? `${otherH}じ はん` : `${otherH}じ`);
        pool.add(half ? `${prevH}じ はん` : `${prevH}じ`);
        return {
          q: 'いま なんじ かな？',
          visualSvg: makeClockSvg(h, half),
          choices: shuffle(Array.from(pool)),
          a: ansText,
          explain: `みじかいはりが「${h}」、ながいはりが「${half ? '6（はん）' : '12（ちょうど）'}」をさしているよ！`
        };
      }
      const shapes = [
        { q: 'さいころの かたちは どれに にている？', choices: ['はこ（立方体）', 'ボール（きゅう）', 'つつ（えんちゅう）', 'さんかく'], a: 'はこ（立方体）', explain: 'さいころは すべての面が しかくい はこの かたちだよ！' },
        { q: 'ブロックが たて2こ、よこ3こ ならぶと ぜんぶで なんこ？', choices: ['6こ', '5こ', '4こ', '8こ'], a: '6こ', explain: '3こが 2れつで 3＋3＝6こ だよ！' },
        { q: 'まるくて どの むきにも ころがる かたちは？', choices: ['ボール（きゅう）', 'さいころ', 'ほん', 'ティッシュばこ'], a: 'ボール（きゅう）', explain: 'ボールのかたちは どこにでも ころがるよ！' }
      ];
      const s = pick(shapes);
      return { ...s, choices: shuffle(s.choices) };
    },

    // 2年：かけざん九九
    g2_math_kuku(hard) {
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      const ans = a * b;
      if (hard || Math.random() < 0.25) {
        const mc = makeNumChoices(b, { min: 1, deltas: [-2, -1, 1, 2, 3] });
        return { q: `${a} × □ ＝ ${ans}`, ...mc, explain: `${a}の段で ${ans}になるのは ${a}×${b}＝${ans} だよ！` };
      }
      const mc = makeNumChoices(ans, { min: 4, deltas: [-a, a, -b, b, -2, 2, -1, 1] });
      return { q: `${a} × ${b} ＝ ？`, ...mc, explain: `${a}×${b}＝${ans} だよ！` };
    },

    // 2年：2けたのたし算・ひき算
    g2_math_2digit(hard) {
      if (Math.random() < 0.55) {
        const a = randInt(15, 68);
        const b = randInt(12, 99 - a);
        const ans = a + b;
        if (hard) {
          const mc = makeNumChoices(b, { min: 5, deltas: [-10, -2, -1, 1, 2, 10] });
          return { q: `${a} ＋ □ ＝ ${ans}`, ...mc, explain: `${ans} − ${a} ＝ ${b} だよ！` };
        }
        const mc = makeNumChoices(ans, { min: 10, deltas: [-10, -2, -1, 1, 2, 10] });
        return { q: `${a} ＋ ${b} ＝ ？`, ...mc, explain: `${a}＋${b}＝${ans} だよ！` };
      }
      const b = randInt(12, 48);
      const ans = randInt(11, 50);
      const a = ans + b;
      const mc = makeNumChoices(ans, { min: 5, deltas: [-10, -2, -1, 1, 2, 10] });
      return { q: `${a} − ${b} ＝ ？`, ...mc, explain: `${a}−${b}＝${ans} だよ！` };
    },

    // 2年：長さ・かさ・かたち
    g2_math_unit() {
      const items = [
        () => {
          const cm = randInt(2, 9);
          const mc = makeNumChoices(cm * 10, { min: 10, suffix: 'mm', deltas: [-10, 10, 20, -5, 5] });
          return { q: `${cm}cm は なんmm？`, ...mc, explain: `1cm＝10mm だから ${cm}cm＝${cm * 10}mm だよ！` };
        },
        () => {
          const l = randInt(2, 7);
          const mc = makeNumChoices(l * 10, { min: 10, suffix: 'dL', deltas: [-10, 10, 20, 5] });
          return { q: `${l}L（リットル）は なんdL（デシリットル）？`, ...mc, explain: `1L＝10dL だから ${l}L＝${l * 10}dL だよ！` };
        },
        () => {
          const m = randInt(1, 5);
          const mc = makeNumChoices(m * 100, { min: 10, suffix: 'cm', deltas: [-100, 100, 50, -50, 200] });
          return { q: `${m}m は なんcm？`, ...mc, explain: `1m＝100cm だから ${m}m＝${m * 100}cm だよ！` };
        },
        () => ({
          q: '4つの角が ぜんぶ直角で、4つの辺の長さが ぜんぶ同じ 四角形は？',
          choices: shuffle(['正方形', '長方形', '三角形', '台形']),
          a: '正方形',
          explain: '4つの角が直角＋4つの辺が同じ長さ＝正方形（せいほうけい）だよ！'
        })
      ];
      return pick(items)();
    },

    // 3年：わり算
    g3_math_div(hard) {
      const b = randInt(2, 9);
      const q = randInt(2, 9);
      const a = b * q;
      if (hard && Math.random() < 0.45) {
        const rem = randInt(1, b - 1);
        const dividend = a + rem;
        const ans = `${q} あまり ${rem}`;
        const opts = shuffle([
          ans,
          `${q} あまり ${rem === 1 ? 2 : rem - 1}`,
          `${q + 1} あまり ${rem}`,
          `${Math.max(1, q - 1)} あまり ${rem}`
        ]);
        return { q: `${dividend} ÷ ${b} ＝ ？`, choices: opts, a: ans, explain: `${b}×${q}＝${a}、${dividend}−${a}＝${rem} だから ${ans}！` };
      }
      const mc = makeNumChoices(q, { min: 1, deltas: [-2, -1, 1, 2, 3] });
      return { q: `${a} ÷ ${b} ＝ ？`, ...mc, explain: `${b}×${q}＝${a} だから こたえは ${q} だよ！` };
    },

    // 3年：3けた計算・2けた×1けた
    g3_math_calc(hard) {
      if (Math.random() < 0.6) {
        const a = randInt(12, hard ? 48 : 34);
        const b = randInt(2, hard ? 8 : 5);
        const ans = a * b;
        const mc = makeNumChoices(ans, { min: 10, deltas: [-10, 10, -b, b, -2, 2] });
        return { q: `${a} × ${b} ＝ ？`, ...mc, explain: `${Math.floor(a / 10) * 10}×${b}＋${a % 10}×${b}＝${ans} だよ！` };
      }
      const a = randInt(120, 480);
      const b = randInt(110, 390);
      const ans = a + b;
      const mc = makeNumChoices(ans, { min: 100, deltas: [-100, 100, -10, 10, 20] });
      return { q: `${a} ＋ ${b} ＝ ？`, ...mc, explain: `位をそろえてたすと ${ans} だよ！` };
    },

    // 3年：小数・分数・円と三角形
    g3_math_frac() {
      const kind = randInt(0, 2);
      if (kind === 0) {
        const r = randInt(3, 12);
        const mc = makeNumChoices(r * 2, { min: 2, suffix: 'cm', deltas: [-2, 2, -4, 4, r] });
        return { q: `半径が ${r}cm の円の「直径」は 何cm？`, ...mc, explain: `直径＝半径×2 だから ${r}×2＝${r * 2}cm だよ！` };
      }
      if (kind === 1) {
        const n = randInt(2, 9);
        const ans = (n / 10).toFixed(1);
        const choices = shuffle([ans, ((n + 1) / 10).toFixed(1), ((n - 1) / 10).toFixed(1), `${n}.0`]);
        return { q: `0.1 が ${n}こ あつまった 数は？`, choices, a: ans, explain: `0.1が${n}こで ${ans} だよ！` };
      }
      return {
        q: '3つの辺の長さが ぜんぶ等しい 三角形は どれ？',
        choices: shuffle(['正三角形', '二等辺三角形', '直角三角形', '正方形']),
        a: '正三角形',
        explain: '3つの辺も 3つの角（すべて60°）も ぜんぶ同じなのが正三角形だよ！'
      };
    },

    // 4年：面積
    g4_math_area(hard) {
      const h = randInt(3, 11);
      const w = randInt(4, 12);
      const area = h * w;
      if (hard || Math.random() < 0.3) {
        const mc = makeNumChoices(w, { min: 1, suffix: 'cm', deltas: [-2, -1, 1, 2, 3] });
        return {
          q: `面積が ${area}cm²、たてが ${h}cm の長方形の「よこ」は何cm？`,
          visualSvg: makeRectSvg(h, '？'),
          ...mc,
          explain: `よこ＝面積÷たて＝${area}÷${h}＝${w}cm だよ！`
        };
      }
      const mc = makeNumChoices(area, { min: 4, suffix: 'cm²', deltas: [-h, h, -w, w, 2, -2, (h + w) * 2 - area] });
      return {
        q: `たて ${h}cm、よこ ${w}cm の長方形の 面積は？`,
        visualSvg: makeRectSvg(h, w),
        ...mc,
        explain: `長方形の面積＝たて×よこ＝${h}×${w}＝${area}cm² だよ！`
      };
    },

    // 4年：計算のきまり・わり算
    g4_math_rule(hard) {
      const type = randInt(0, 1);
      if (type === 0) {
        const a = randInt(3, 12);
        const b = randInt(2, 9);
        const c = randInt(2, 8);
        const ans = a + b * c;
        const wrong1 = (a + b) * c;
        const set = new Set([ans]);
        if (wrong1 !== ans) set.add(wrong1);
        [ans + 2, ans - 2, ans + 5, ans + 10].forEach((v) => { if (set.size < 4 && v > 0) set.add(v); });
        return {
          q: `${a} ＋ ${b} × ${c} ＝ ？`,
          choices: shuffle(Array.from(set).map(String)),
          a: String(ans),
          explain: `かけ算を先に計算！ ${b}×${c}＝${b * c}、${a}＋${b * c}＝${ans} だよ！`
        };
      }
      const b = randInt(11, hard ? 25 : 18);
      const q = randInt(3, 9);
      const a = b * q;
      const mc = makeNumChoices(q, { min: 1, deltas: [-2, -1, 1, 2, 3] });
      return { q: `${a} ÷ ${b} ＝ ？`, ...mc, explain: `${b}×${q}＝${a} だから ${q} だよ！` };
    },

    // 4年：角度・小数
    g4_math_angle() {
      const kind = randInt(0, 2);
      if (kind === 0) {
        const a = pick([30, 40, 45, 50, 60, 70, 80, 110, 120, 135]);
        const ans = 180 - a;
        const mc = makeNumChoices(ans, { min: 10, suffix: '°', deltas: [-10, 10, -20, 20, -5, 5] });
        return { q: `一直線（180°）から ${a}° をひいた 残りの角は？`, ...mc, explain: `180° − ${a}° ＝ ${ans}° だよ！` };
      }
      if (kind === 1) {
        const a = randInt(12, 48);
        const b = randInt(11, 39);
        const ans = ((a + b) / 10).toFixed(1);
        const choices = shuffle([ans, ((a + b + 10) / 10).toFixed(1), ((a + b - 10) / 10).toFixed(1), ((a + b + 2) / 10).toFixed(1)]);
        return { q: `${(a / 10).toFixed(1)} ＋ ${(b / 10).toFixed(1)} ＝ ？`, choices, a: ans, explain: `小数点をそろえて たすと ${ans} だよ！` };
      }
      return {
        q: '直角（90°）が 4つ 集まると 何度になる？',
        choices: shuffle(['360°', '180°', '270°', '400°']),
        a: '360°',
        explain: '90°×4＝360°（ちょうど1回転）だよ！'
      };
    },

    // 5年：倍数・約数・小数計算
    g5_math_multdiv(hard) {
      const pairs = [
        { a: 4, b: 6, lcm: 12, gcd: 2 },
        { a: 6, b: 8, lcm: 24, gcd: 2 },
        { a: 6, b: 9, lcm: 18, gcd: 3 },
        { a: 8, b: 12, lcm: 24, gcd: 4 },
        { a: 12, b: 18, lcm: 36, gcd: 6 },
        { a: 10, b: 15, lcm: 30, gcd: 5 },
        { a: 9, b: 12, lcm: 36, gcd: 3 }
      ];
      if (Math.random() < 0.65) {
        const p = pick(pairs);
        if (Math.random() < 0.5) {
          const mc = makeNumChoices(p.lcm, { min: 4, deltas: [-6, 6, 12, -4, p.a * p.b - p.lcm] });
          return { q: `${p.a} と ${p.b} の「最小公倍数」は？`, ...mc, explain: `${p.a}と${p.b}の両方の倍数で 一番小さい数は ${p.lcm} だよ！` };
        }
        const mc = makeNumChoices(p.gcd, { min: 1, deltas: [-1, 1, 2, 3, 4] });
        return { q: `${p.a} と ${p.b} の「最大公約数」は？`, ...mc, explain: `${p.a}と${p.b}の両方をわり切れる 一番大きい数は ${p.gcd} だよ！` };
      }
      const a = randInt(12, hard ? 35 : 25);
      const b = pick([2, 4, 5, 8]);
      const ans = +(a * b / 10).toFixed(1);
      const choices = shuffle([String(ans), String(+(ans + 0.2).toFixed(1)), String(+(ans + 1).toFixed(1)), String(+(ans * 10).toFixed(0))]);
      return { q: `${(a / 10).toFixed(1)} × ${b} ＝ ？`, choices, a: String(ans), explain: `${a}×${b}＝${a * b} の小数点を1けた左へずらして ${ans}！` };
    },

    // 5年：三角形面積・体積
    g5_math_shape(hard) {
      if (Math.random() < 0.55) {
        const base = pick([4, 6, 8, 10, 12]);
        const h = randInt(3, 9);
        const area = (base * h) / 2;
        const mc = makeNumChoices(area, { min: 4, suffix: 'cm²', deltas: [base * h - area, -4, 4, -2, 2, 6] });
        return {
          q: `底辺 ${base}cm、高さ ${h}cm の三角形の 面積は？`,
          visualSvg: makeTriangleSvg(base, h),
          ...mc,
          explain: `三角形の面積＝底辺×高さ÷2＝${base}×${h}÷2＝${area}cm² だよ！`
        };
      }
      const a = randInt(2, 6);
      const b = randInt(2, 6);
      const c = randInt(2, hard ? 8 : 5);
      const vol = a * b * c;
      const mc = makeNumChoices(vol, { min: 4, suffix: 'cm³', deltas: [-a * b, a * b, 6, -6, 10] });
      return { q: `たて ${a}cm、よこ ${b}cm、高さ ${c}cm の直方体の 体積は？`, ...mc, explain: `体積＝たて×よこ×高さ＝${a}×${b}×${c}＝${vol}cm³ だよ！` };
    },

    // 5年：割合・平均
    g5_math_rate() {
      if (Math.random() < 0.6) {
        const price = pick([200, 400, 500, 800, 1000, 2000]);
        const pct = pick([10, 20, 25, 30, 50]);
        const ans = (price * pct) / 100;
        const mc = makeNumChoices(ans, { min: 10, suffix: '円', deltas: [-50, 50, 100, -100, price - ans] });
        return { q: `${price}円 の ${pct}％ は 何円？`, ...mc, explain: `${price}×${pct / 100}＝${ans}円 だよ！` };
      }
      const avg = randInt(12, 30);
      const d = randInt(2, 6);
      const nums = [avg - d, avg, avg + d];
      const mc = makeNumChoices(avg, { min: 5, deltas: [-3, -2, -1, 1, 2, 3] });
      return { q: `${nums[0]}、${nums[1]}、${nums[2]} の 3つの数の「平均」は？`, ...mc, explain: `合計 ${avg * 3} ÷ 3 ＝ ${avg} だよ！` };
    },

    // 6年：比と文字式・分数
    g6_math_ratio(hard) {
      const kind = randInt(0, 2);
      if (kind === 0) {
        const a = randInt(2, 5);
        const b = randInt(2, 7);
        const k = randInt(2, hard ? 6 : 4);
        const ans = b * k;
        const mc = makeNumChoices(ans, { min: 2, deltas: [-2, 2, -b, b, 4] });
        return { q: `${a} ： ${b} ＝ ${a * k} ： □`, ...mc, explain: `左が ${k}倍 だから 右も ${b}×${k}＝${ans} だよ！` };
      }
      if (kind === 1) {
        const a = randInt(3, 9);
        const x = randInt(4, 12);
        const total = a * x;
        const mc = makeNumChoices(x, { min: 1, deltas: [-2, -1, 1, 2, 3] });
        return { q: `${a} × x ＝ ${total} のとき、x は いくつ？`, ...mc, explain: `x ＝ ${total} ÷ ${a} ＝ ${x} だよ！` };
      }
      const presets = [
        { q: '2/3 ÷ 1/3 ＝ ？', choices: ['2', '2/9', '1/2', '3'], a: '2', explain: '2/3 × 3/1 ＝ 2 だよ！' },
        { q: '3/4 × 4/5 ＝ ？', choices: ['3/5', '7/9', '12/9', '3/4'], a: '3/5', explain: '4どうしを 約分して 3/5 になるよ！' },
        { q: '1/2 ÷ 1/4 ＝ ？', choices: ['2', '1/8', '4', '1/2'], a: '2', explain: '1/2 × 4/1 ＝ 2 だよ！' }
      ];
      const p = pick(presets);
      return { ...p, choices: shuffle(p.choices) };
    },

    // 6年：円の面積・対称
    g6_math_circle() {
      if (Math.random() < 0.6) {
        const r = pick([2, 3, 4, 5, 10]);
        const ans = +(r * r * 3.14).toFixed(2);
        const dAns = +(r * 2 * 3.14).toFixed(2);
        const set = new Set([String(ans)]);
        if (dAns !== ans) set.add(String(dAns));
        set.add(String(+(ans + 3.14).toFixed(2)));
        set.add(String(+((r + 1) * (r + 1) * 3.14).toFixed(2)));
        return {
          q: `半径 ${r}cm の円の 面積は？（円周率 3.14）`,
          choices: shuffle(Array.from(set).slice(0, 4).map((v) => `${v}cm²`)),
          a: `${ans}cm²`,
          explain: `円の面積＝半径×半径×3.14＝${r}×${r}×3.14＝${ans}cm² だよ！`
        };
      }
      const sym = [
        { q: '正方形の「対称の軸（線対称の折り目）」は何本ある？', choices: ['4本', '2本', '1本', '8本'], a: '4本', explain: 'たて・よこ・ななめ2本の 合計4本あるよ！' },
        { q: '180° 回転させると 元の図形に ぴったり重なる図形を なんという？', choices: ['点対称な図形', '線対称な図形', '合同な図形', '拡大図'], a: '点対称な図形', explain: '180°まわして重なる＝点対称（平行四辺形など）だよ！' },
        { q: '正三角形の「対称の軸」は 何本？', choices: ['3本', '1本', '2本', '6本'], a: '3本', explain: 'それぞれの頂点から 3本ひけるよ！' }
      ];
      const s = pick(sym);
      return { ...s, choices: shuffle(s.choices) };
    },

    // 6年：速さ・場合の数
    g6_math_speed() {
      if (Math.random() < 0.65) {
        const speed = pick([40, 50, 60, 80]);
        const time = randInt(2, 5);
        const dist = speed * time;
        if (Math.random() < 0.5) {
          const mc = makeNumChoices(dist, { min: 40, suffix: 'km', deltas: [-40, 40, 20, -20, 60] });
          return { q: `時速 ${speed}km で ${time}時間 走ると、何km 進む？`, ...mc, explain: `道のり＝速さ×時間＝${speed}×${time}＝${dist}km だよ！` };
        }
        const mc = makeNumChoices(speed, { min: 20, suffix: 'km', deltas: [-10, 10, 20, -20] });
        return { q: `${dist}km を ${time}時間 で走ったときの「時速」は？`, ...mc, explain: `速さ＝道のり÷時間＝${dist}÷${time}＝時速${speed}km だよ！` };
      }
      const n = pick([3, 4]);
      const ans = n === 3 ? 6 : 24;
      const mc = makeNumChoices(ans, { min: 3, suffix: 'とおり', deltas: [-2, 2, 6, -4, n * n - ans] });
      return { q: `${n}人の子どもが 1列に ならぶ ならび方は 何とおり？`, ...mc, explain: n === 3 ? '3×2×1＝6とおり だよ！' : '4×3×2×1＝24とおり だよ！' };
    }
  };

  function getAllUnits() {
    return App.CurriculumData.UNITS;
  }

  function getUnitsByGrade(grade) {
    return App.CurriculumData.UNITS.filter((u) => u.grade === Number(grade));
  }

  function getUnitById(id) {
    return App.CurriculumData.UNITS.find((u) => u.id === id) || null;
  }

  // 指定ユニットから1問生成
  function generateQuestionForUnit(unitId, options = {}) {
    const unit = getUnitById(unitId);
    if (!unit) return null;
    const hard = !!options.hard;
    let raw = null;

    if (MATH_GENERATORS[unitId]) {
      raw = MATH_GENERATORS[unitId](hard);
    } else {
      const bank = App.CurriculumData.STATIC_BANK[unitId] || [];
      if (bank.length > 0) {
        const picked = pick(bank);
        raw = {
          q: picked.q,
          choices: shuffle(picked.choices),
          a: picked.a,
          explain: picked.explain,
          speak: picked.speak || picked.q,
          speakLang: picked.speakLang || 'ja-JP'
        };
      }
    }

    if (!raw) return null;
    return {
      unitId: unit.id,
      unitTitle: unit.title,
      unitIcon: unit.icon,
      grade: unit.grade,
      subject: unit.subject,
      subjectInfo: App.CurriculumData.SUBJECTS[unit.subject],
      q: raw.q,
      choices: raw.choices,
      a: raw.a,
      explain: raw.explain,
      visualSvg: raw.visualSvg || null,
      speak: raw.speak || raw.q,
      speakLang: raw.speakLang || 'ja-JP'
    };
  }

  // スコアに応じた難易度レベル（Lv.1〜Lv.5）を計算
  function getDifficultyInfo(score = 0) {
    if (score >= 4000) return { level: 5, label: '👑 Lv.5 でんせつ', hard: true, color: '#DB2777', bg: '#FCE7F3' };
    if (score >= 2500) return { level: 4, label: '🔥 Lv.4 ちょうむず', hard: true, color: '#EA580C', bg: '#FFEDD5' };
    if (score >= 1400) return { level: 3, label: '⚡ Lv.3 むずかしい', hard: true, color: '#7C3AED', bg: '#EDE9FE' };
    if (score >= 600)  return { level: 2, label: '🌷 Lv.2 ふつう', hard: false, color: '#0284C7', bg: '#E0F2FE' };
    return { level: 1, label: '🌱 Lv.1 やさしい', hard: false, color: '#059669', bg: '#D1FAE5' };
  }

  // 条件（学年・教科・単元・スコア連動難易度）に合う問題を1問取得
  function pickQuestion(config, state, recentQuestions = [], currentScore = 0) {
    const isAllGrades = config.grade === 0 || config.grade === 'all';
    const baseGrade = isAllGrades ? 0 : Number(config.grade || 1);
    const diff = getDifficultyInfo(currentScore);
    const useHard = !!config.hard || diff.hard;
    let candidateUnits = [];

    if (config.unitId) {
      const u = getUnitById(config.unitId);
      if (u) candidateUnits = [u];
    } else if (config.mode === 'rescue') {
      const weaks = App.Storage.getWeakUnits(state, 10, baseGrade);
      candidateUnits = weaks.map((w) => w.unit);
      if (candidateUnits.length === 0) {
        candidateUnits = isAllGrades ? getAllUnits() : getUnitsByGrade(baseGrade);
      }
    } else {
      let targetGrades = [];
      if (isAllGrades) {
        // 全学年モード：スコアが上がるごとに低学年→中学年→高学年へと難しくなる！
        if (diff.level === 1) targetGrades = [1, 2];
        else if (diff.level === 2) targetGrades = [2, 3];
        else if (diff.level === 3) targetGrades = [3, 4, 5];
        else if (diff.level === 4) targetGrades = [4, 5, 6];
        else targetGrades = [5, 6];
      } else {
        // 学年指定モード：Lv.3以上で1つ上の学年（先取りチャレンジ）、Lv.5で+2学年まで少し混ざる！
        targetGrades = [baseGrade];
        if (diff.level >= 3 && baseGrade < 6 && Math.random() < (diff.level >= 4 ? 0.45 : 0.25)) {
          targetGrades.push(baseGrade + 1);
        }
        if (diff.level >= 5 && baseGrade < 5 && Math.random() < 0.25) {
          targetGrades.push(baseGrade + 2);
        }
      }

      const baseList = getAllUnits().filter((u) => targetGrades.includes(u.grade));
      if (config.subject && config.subject !== 'all') {
        candidateUnits = baseList.filter((u) => u.subject === config.subject);
      } else {
        candidateUnits = baseList;
      }
    }

    if (candidateUnits.length === 0) {
      candidateUnits = getAllUnits();
    }

    // 完全均等ランダム指定時は全候補から均等抽選、通常は未習得・苦手に少し重みづけ
    let pool = candidateUnits;
    if (!config.randomUniform) {
      pool = [];
      for (const u of candidateUnits) {
        const lv = App.Storage.getUnitLevel(state, u.id);
        const weight = lv === 1 ? 4 : lv === 0 ? 3 : lv === 2 ? 2 : 1;
        for (let i = 0; i < weight; i++) pool.push(u);
      }
    }

    for (let attempt = 0; attempt < 10; attempt++) {
      const chosen = pick(pool);
      const q = generateQuestionForUnit(chosen.id, { hard: useHard });
      if (q && !recentQuestions.includes(q.q)) {
        q.difficulty = diff;
        return q;
      }
    }
    const fallback = pick(candidateUnits);
    const q = generateQuestionForUnit(fallback.id, { hard: useHard });
    if (q) q.difficulty = diff;
    return q;
  }

  App.Curriculum = {
    GRADE_THEMES: App.CurriculumData.GRADE_THEMES,
    SUBJECTS: App.CurriculumData.SUBJECTS,
    getAllUnits,
    getUnitsByGrade,
    getUnitById,
    getDifficultyInfo,
    generateQuestionForUnit,
    pickQuestion
  };
})(window.PuniBlast);
