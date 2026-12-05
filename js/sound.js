// =============================================================================
// ぷにクラ ブラスト — サウンド・BGM・ブラストSE・日英音声エンジン (js/sound.js)
// =============================================================================
window.PuniBlast = window.PuniBlast || {};

(function (App) {
  let ctx = null;
  let sfxEnabled = true;
  let bgmEnabled = true;
  let voiceEnabled = false;

  // BGM シーケンサ状態
  let currentTrack = 'home'; // 'home' | 'quiz' | 'hard'
  let bgmTimer = null;
  let bgmStep = 0;
  let bgmUnlocked = false;

  const N = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51
  };

  // 3種類のオリジナル BGM
  const TRACKS = {
    home: {
      tempoMs: 265,
      melodyType: 'sine',
      bassType: 'triangle',
      melodyGain: 0.055,
      bassGain: 0.032,
      melody: [
        'E5', 'G5', 'A5', 'G5',  'E5', 'D5', 'C5', null,
        'D5', 'E5', 'G5', 'A5',  'G5', null, 'E5', null,
        'F5', 'A5', 'G5', 'E5',  'D5', 'C5', 'D5', 'E5',
        'C5', null, 'G4', 'E5',  'C5', null, null, null,
      ],
      bass: [
        'C4', null, 'G3', null,  'C4', null, 'G3', null,
        'G3', null, 'D4', null,  'G3', null, 'D4', null,
        'F3', null, 'C4', null,  'G3', null, 'D4', null,
        'C4', null, 'G3', null,  'C4', null, null, null,
      ]
    },
    quiz: {
      tempoMs: 205,
      melodyType: 'triangle',
      bassType: 'sine',
      melodyGain: 0.055,
      bassGain: 0.038,
      melody: [
        'C5', 'E5', 'G5', 'C6',  'A5', 'G5', 'E5', 'G5',
        'F5', 'A5', 'G5', 'F5',  'E5', 'D5', 'C5', null,
        'D5', 'F5', 'A5', 'G5',  'E5', 'G5', 'C6', 'A5',
        'G5', 'E5', 'D5', 'E5',  'C5', null, 'G5', null
      ],
      bass: [
        'C4', 'G3', 'C4', 'G3',  'A3', 'E3', 'A3', 'E3',
        'F3', 'C4', 'G3', 'D4',  'C4', 'G3', 'C4', null,
        'D3', 'A3', 'G3', 'D4',  'C4', 'G3', 'A3', 'E3',
        'F3', 'G3', 'G3', 'B3',  'C4', null, 'G3', null
      ]
    },
    hard: {
      tempoMs: 170,
      melodyType: 'square',
      bassType: 'triangle',
      melodyGain: 0.03,
      bassGain: 0.046,
      melody: [
        'E5', 'G5', 'B5', 'E5',  'A5', 'G5', 'E5', 'D5',
        'E5', 'G5', 'B5', 'C6',  'B5', 'A5', 'G5', null,
        'A5', 'C6', 'B5', 'A5',  'G5', 'B5', 'A5', 'G5',
        'F5', 'A5', 'G5', 'E5',  'D5', 'E5', 'G5', 'B5'
      ],
      bass: [
        'E3', 'B3', 'E3', 'B3',  'C3', 'G3', 'C3', 'G3',
        'D3', 'A3', 'D3', 'A3',  'E3', 'B3', 'G3', 'B3',
        'A3', 'E3', 'A3', 'E3',  'G3', 'D3', 'G3', 'D3',
        'F3', 'C4', 'G3', 'D4',  'B3', 'A3', 'G3', 'B3'
      ]
    }
  };

  function ensureCtx(force = false) {
    if (!force && !sfxEnabled && !bgmEnabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playBgmNote(freq, durSec, type, vol) {
    if (!ctx || ctx.state !== 'running' || !bgmEnabled || !freq) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durSec + 0.02);
  }

  function startBgmLoop() {
    stopBgmLoop();
    if (!bgmEnabled || !bgmUnlocked) return;
    const track = TRACKS[currentTrack] || TRACKS.home;
    ensureCtx(true);

    function tick() {
      if (!bgmEnabled || document.hidden) return;
      const tr = TRACKS[currentTrack] || TRACKS.home;
      const idx = bgmStep % tr.melody.length;
      const mNote = tr.melody[idx];
      const bNote = tr.bass[idx];
      const dur = (tr.tempoMs / 1000) * 1.15;
      if (mNote && N[mNote]) {
        playBgmNote(N[mNote], dur, tr.melodyType, tr.melodyGain);
      }
      if (bNote && N[bNote]) {
        playBgmNote(N[bNote], dur * 1.25, tr.bassType, tr.bassGain);
      }
      bgmStep++;
    }

    bgmTimer = setInterval(tick, track.tempoMs);
  }

  function stopBgmLoop() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setBgmTrack(trackName) {
    const next = TRACKS[trackName] ? trackName : 'home';
    if (currentTrack === next && bgmTimer) return;
    currentTrack = next;
    bgmStep = 0;
    if (bgmEnabled && bgmUnlocked) {
      startBgmLoop();
    }
  }

  function unlockAudio() {
    bgmUnlocked = true;
    const c = ensureCtx(true);
    if (c && c.state === 'suspended') {
      c.resume().then(() => {
        if (bgmEnabled && !bgmTimer) startBgmLoop();
      }).catch(() => {});
    } else if (bgmEnabled && !bgmTimer) {
      startBgmLoop();
    }
  }

  ['pointerdown', 'keydown'].forEach((ev) => {
    window.addEventListener(ev, () => {
      if (!bgmUnlocked) unlockAudio();
    }, { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopBgmLoop();
    } else if (bgmEnabled && bgmUnlocked) {
      startBgmLoop();
    }
  });

  function setEnabled(val) {
    sfxEnabled = !!val;
  }

  function setBgmEnabled(val) {
    bgmEnabled = !!val;
    if (bgmEnabled) {
      if (bgmUnlocked) startBgmLoop();
    } else {
      stopBgmLoop();
    }
  }

  function setVoiceEnabled(val) {
    voiceEnabled = !!val;
    if (!voiceEnabled && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  function playSquish() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function playPop() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  // ピースをつかむ音（ぷにっ）
  function playPick() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.055);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // ブロックブラスト 爽快ライン消去音（列数＆コンボでキラキラ上昇！）
  function playBlast(lines = 1, combo = 1) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const baseScale = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66];
    const idx = Math.min(Math.max(0, combo - 1), baseScale.length - 1);
    const root = baseScale[idx];
    const count = Math.min(3 + lines, 7);
    const ratios = [1, 1.25, 1.5, 1.875, 2, 2.25, 2.5];

    for (let i = 0; i < count; i++) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const t = now + i * 0.048;
      osc.frequency.setValueAtTime(root * ratios[i], t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.19, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  // ぷにボム・レーザー発動音
  function playBomb() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    // ドンッ＋キラキラ
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.26);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.3);

    [659.25, 880, 1318.51].forEach((f, i) => {
      const o2 = c.createOscillator();
      const g2 = c.createGain();
      o2.type = 'sine';
      const t = now + 0.07 + i * 0.05;
      o2.frequency.setValueAtTime(f, t);
      g2.gain.setValueAtTime(0.001, t);
      g2.gain.linearRampToValueAtTime(0.15, t + 0.015);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      o2.connect(g2);
      g2.connect(c.destination);
      o2.start(t);
      o2.stop(t + 0.26);
    });
  }

  function playCorrect(combo = 1) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const step = Math.min(Math.max(0, combo - 1), 8);
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51];
    const baseFreq = scale[step] || 523.25;

    [baseFreq, baseFreq * 1.25, baseFreq * 1.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = i === 2 ? 'sine' : 'triangle';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  function playWrong() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.18);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playPlaceBlock() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.06);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  function playBreakBlock() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.09);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playFanfare() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.3, 0.45, 0.56];
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      const t = now + times[i];
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  function playLegendFanfare() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51, 1567.98];
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = i >= 4 ? 'sine' : 'triangle';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  function playMiracleFanfare() {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.51, 1567.98, 2093.0];
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.19, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  function speak(text, lang = 'ja-JP', forceSpeak = false) {
    if ((!voiceEnabled && !forceSpeak) || !window.speechSynthesis || !text) return;
    try {
      window.speechSynthesis.cancel();
      const uttr = new SpeechSynthesisUtterance(text);
      uttr.lang = lang;
      uttr.rate = lang.startsWith('en') ? 0.92 : 1.02;
      uttr.pitch = lang.startsWith('en') ? 1.05 : 1.15;
      window.speechSynthesis.speak(uttr);
    } catch (e) {
      // ignore
    }
  }

  App.Sound = {
    setEnabled,
    setBgmEnabled,
    setBgmTrack,
    unlockAudio,
    setVoiceEnabled,
    playSquish,
    playPop,
    playPick,
    playBlast,
    playBomb,
    playCorrect,
    playWrong,
    playPlaceBlock,
    playBreakBlock,
    playFanfare,
    playLegendFanfare,
    playMiracleFanfare,
    speak
  };
})(window.PuniBlast);
