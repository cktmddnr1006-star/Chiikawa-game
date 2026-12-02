/* ==========================================================================
   audio.js — Web Audio 오리지널 BGM & 효과음
   홈(아침) · 밤 · 라멘/알바 · 토벌 4곡을 코드로 직접 연주합니다.
   ========================================================================== */
(function (CK) {
  'use strict';

  var A = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    noiseBuf: null,
    on: { bgm: true, sfx: true },
    vol: 0.8,
    trackName: null,
    track: null,
    step: 0,
    nextTime: 0,
    timer: null,
    running: false,
    unlocked: false
  };

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function ensure() {
    if (A.ctx) return A.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    A.ctx = new AC();
    A.master = A.ctx.createGain();
    A.master.gain.value = 0.9;
    A.master.connect(A.ctx.destination);
    A.musicGain = A.ctx.createGain();
    A.musicGain.gain.value = A.on.bgm ? A.vol * 0.5 : 0;
    A.musicGain.connect(A.master);
    A.sfxGain = A.ctx.createGain();
    A.sfxGain.gain.value = A.on.sfx ? A.vol * 0.75 : 0;
    A.sfxGain.connect(A.master);

    var len = A.ctx.sampleRate * 0.5;
    A.noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    var d = A.noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    return A.ctx;
  }

  function unlock() {
    var ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    A.unlocked = true;
    if (A.trackName && A.on.bgm && !A.running) startLoop();
  }

  /* ------------------------------ 악기 ------------------------------ */
  function tone(when, freq, dur, gain, type, opts) {
    var ctx = A.ctx;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var f = ctx.createBiquadFilter();
    o.type = type || 'sine';
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.value = (opts && opts.cutoff) || 4000;
    var v = gain || 0.1;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(v, when + ((opts && opts.attack) || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(f); f.connect(g); g.connect((opts && opts.bus) || A.musicGain);
    o.start(when);
    o.stop(when + dur + 0.05);
  }

  function noise(when, dur, gain, cutoff, bus) {
    var ctx = A.ctx;
    var s = ctx.createBufferSource();
    s.buffer = A.noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = cutoff || 4000;
    f.Q.value = 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(gain || 0.08, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    s.connect(f); f.connect(g); g.connect(bus || A.musicGain);
    s.start(when);
    s.stop(when + dur + 0.02);
  }

  function kick(when, gain) {
    var ctx = A.ctx;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, when);
    o.frequency.exponentialRampToValueAtTime(48, when + 0.16);
    g.gain.setValueAtTime(gain || 0.22, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    o.connect(g); g.connect(A.musicGain);
    o.start(when); o.stop(when + 0.26);
  }

  function inst(name, when, midi, dur, vol) {
    var f = mtof(midi);
    switch (name) {
      case 'box':
        tone(when, f, dur || 1.4, vol || 0.05, 'sine');
        tone(when, f * 2, (dur || 1.4) * 0.5, (vol || 0.05) * 0.4, 'sine');
        break;
      case 'marimba':
        tone(when, f, dur || 0.34, vol || 0.07, 'triangle', { cutoff: 2600 });
        tone(when, f * 4, 0.09, (vol || 0.07) * 0.3, 'sine');
        break;
      case 'pluck':
        tone(when, f, dur || 0.5, vol || 0.06, 'triangle', { cutoff: 1800 });
        break;
      case 'pad':
        tone(when, f, dur || 2.2, vol || 0.03, 'sine', { attack: 0.5, cutoff: 1200 });
        tone(when, f * 1.004, dur || 2.2, (vol || 0.03) * 0.6, 'sine', { attack: 0.6, cutoff: 900 });
        break;
      case 'bass':
        tone(when, f, dur || 0.4, vol || 0.09, 'triangle', { cutoff: 700 });
        break;
      case 'lead':
        tone(when, f, dur || 0.18, vol || 0.045, 'square', { cutoff: 2000 });
        break;
      case 'bell':
        tone(when, f, dur || 1.6, vol || 0.05, 'sine');
        tone(when, f * 2.01, 0.6, (vol || 0.05) * 0.3, 'sine');
        break;
      case 'shaker':
        noise(when, 0.06, vol || 0.03, 7000);
        break;
      case 'wood':
        tone(when, 1150, 0.05, vol || 0.045, 'sine');
        break;
    }
  }

  /* ------------------------------ 곡 ------------------------------ */
  var CH = {
    maj: [0, 4, 7, 11], min: [0, 3, 7, 10], sus: [0, 5, 7, 10], dom: [0, 4, 7, 10]
  };

  function chords(prog, bar, tones) {
    var c = prog[bar % prog.length];
    var iv = CH[c[1]] || CH.maj;
    return tones.map(function (t) { return c[0] + iv[t % iv.length] + (t >= 4 ? 12 : 0); });
  }

  function composeHome() {
    var prog = [[60, 'maj'], [57, 'min'], [53, 'maj'], [55, 'maj'], [60, 'maj'], [57, 'min'], [50, 'min'], [55, 'maj']];
    var mel = [
      [[0, 76], [3, 79], [5, 76]],
      [[0, 72], [2, 76], [6, 72]],
      [[0, 77], [2, 76], [4, 72]],
      [[0, 74], [2, 71], [5, 74]],
      [[0, 76], [2, 79], [4, 84], [6, 79]],
      [[0, 81], [3, 76], [6, 72]],
      [[0, 74], [2, 77], [4, 81], [6, 79]],
      [[0, 79], [3, 74], [6, 71]]
    ];
    var ev = [];
    for (var b = 0; b < 8; b++) {
      var s0 = b * 8;
      var arp = [[0, 0], [2, 2], [4, 4], [6, 2], [7, 1]];
      arp.forEach(function (a) {
        ev.push({ s: s0 + a[0], inst: 'box', m: chords(prog, b, [a[1]])[0] + 12, d: 1.6, v: 0.035 });
      });
      ev.push({ s: s0, inst: 'bass', m: prog[b][0] - 12, d: 0.9, v: 0.07 });
      ev.push({ s: s0 + 4, inst: 'bass', m: prog[b][0] - 5, d: 0.8, v: 0.05 });
      [0, 2].forEach(function (t) {
        ev.push({ s: s0, inst: 'pad', m: chords(prog, b, [t])[0], d: 4.4, v: 0.022 });
      });
      mel[b].forEach(function (n) {
        ev.push({ s: s0 + n[0], inst: 'musicbox', m: n[1], d: 1.8, v: 0.05 });
      });
    }
    return { bpm: 84, bars: 8, ev: ev, name: 'home' };
  }

  function composeNight() {
    var prog = [[53, 'maj'], [50, 'min'], [46, 'maj'], [48, 'maj']];
    var mel = [
      [[0, 72], [4, 77], [6, 76]],
      [[0, 74], [3, 69], [6, 74]],
      [[0, 77], [4, 74], [6, 70]],
      [[0, 72], [2, 67], [5, 72]]
    ];
    var ev = [];
    for (var b = 0; b < 4; b++) {
      var s0 = b * 8;
      [0, 2, 4, 6].forEach(function (st, i) {
        ev.push({ s: s0 + st, inst: 'box', m: chords(prog, b, [i % 3])[0] + 12, d: 2.2, v: 0.026 });
      });
      ev.push({ s: s0, inst: 'pad', m: prog[b][0] - 12, d: 6, v: 0.03 });
      ev.push({ s: s0, inst: 'bass', m: prog[b][0] - 12, d: 1.2, v: 0.05 });
      mel[b].forEach(function (n) { ev.push({ s: s0 + n[0], inst: 'musicbox', m: n[1], d: 2.4, v: 0.045 }); });
    }
    return { bpm: 66, bars: 4, ev: ev, name: 'night' };
  }

  function composeRamen() {
    var prog = [[55, 'maj'], [60, 'maj'], [62, 'maj'], [64, 'min'], [55, 'maj'], [60, 'maj'], [57, 'min'], [62, 'maj']];
    var mel = [
      [[0, 74], [1, 76], [2, 79], [3, 76], [4, 74], [5, 71], [6, 74]],
      [[0, 72], [1, 74], [2, 76], [4, 79], [6, 76]],
      [[0, 74], [1, 78], [2, 81], [3, 78], [4, 74], [5, 71], [6, 69]],
      [[0, 76], [1, 74], [2, 71], [4, 67], [6, 71]],
      [[0, 74], [1, 76], [2, 79], [3, 81], [4, 79], [5, 76], [6, 74]],
      [[0, 76], [1, 79], [2, 84], [4, 81], [6, 79]],
      [[0, 81], [1, 79], [2, 76], [3, 72], [4, 74], [5, 76], [6, 74]],
      [[0, 71], [1, 74], [2, 79], [4, 74], [5, 71], [6, 67]]
    ];
    var ev = [];
    for (var b = 0; b < 8; b++) {
      var s0 = b * 8;
      var pat = [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0], [5, 2], [6, 3], [7, 2]];
      pat.forEach(function (p) {
        ev.push({ s: s0 + p[0], inst: 'marimba', m: chords(prog, b, [p[1]])[0] + 12, d: 0.3, v: 0.05 });
      });
      [0, 2, 4, 6].forEach(function (st) {
        ev.push({ s: s0 + st, inst: 'bass', m: prog[b][0] - 12, d: 0.28, v: 0.075 });
      });
      for (var h = 1; h < 8; h += 2) ev.push({ s: s0 + h, inst: 'shaker', m: 0, d: 0.05, v: 0.022 });
      [2, 6].forEach(function (st) { ev.push({ s: s0 + st, inst: 'wood', m: 0, d: 0.05, v: 0.03 }); });
      mel[b].forEach(function (n) { ev.push({ s: s0 + n[0], inst: 'pluck', m: n[1], d: 0.4, v: 0.045 }); });
    }
    return { bpm: 126, bars: 8, ev: ev, name: 'ramen' };
  }

  function composeBattle() {
    var prog = [[57, 'min'], [53, 'maj'], [60, 'maj'], [55, 'maj'], [57, 'min'], [53, 'maj'], [50, 'min'], [52, 'dom']];
    var mel = [
      [[0, 69], [1, 72], [2, 76], [3, 72], [4, 69], [5, 67], [6, 69], [7, 72]],
      [[0, 65], [1, 69], [2, 72], [3, 69], [4, 65], [5, 64], [6, 65], [7, 69]],
      [[0, 67], [1, 72], [2, 76], [3, 79], [4, 76], [5, 72], [6, 67], [7, 64]],
      [[0, 74], [1, 71], [2, 67], [3, 71], [4, 74], [5, 71], [6, 67], [7, 62]],
      [[0, 69], [1, 72], [2, 76], [3, 79], [4, 81], [5, 79], [6, 76], [7, 72]],
      [[0, 77], [1, 72], [2, 69], [3, 72], [4, 77], [5, 76], [6, 72], [7, 69]],
      [[0, 74], [1, 77], [2, 81], [3, 77], [4, 74], [5, 72], [6, 69], [7, 65]],
      [[0, 71], [1, 76], [2, 74], [3, 71], [4, 68], [5, 71], [6, 74], [7, 76]]
    ];
    var ev = [];
    for (var b = 0; b < 8; b++) {
      var s0 = b * 8;
      for (var st = 0; st < 8; st++) {
        ev.push({ s: s0 + st, inst: 'bass', m: prog[b][0] - 12 + (st % 2 ? 12 : 0), d: 0.16, v: 0.07 });
        if (st % 2 === 1) ev.push({ s: s0 + st, inst: 'shaker', m: 0, d: 0.04, v: 0.018 });
      }
      ev.push({ s: s0, inst: 'kick', m: 0, d: 0.2, v: 0.16 });
      ev.push({ s: s0 + 4, inst: 'kick', m: 0, d: 0.2, v: 0.14 });
      ev.push({ s: s0 + 2, inst: 'snare', m: 0, d: 0.1, v: 0.05 });
      ev.push({ s: s0 + 6, inst: 'snare', m: 0, d: 0.1, v: 0.05 });
      ev.push({ s: s0, inst: 'pad', m: chords(prog, b, [1])[0], d: 3.6, v: 0.02 });
      mel[b].forEach(function (n) { ev.push({ s: s0 + n[0], inst: 'lead', m: n[1], d: 0.16, v: 0.035 }); });
    }
    return { bpm: 142, bars: 8, ev: ev, name: 'battle' };
  }

  var built = {};
  function getTrack(name) {
    if (!built[name]) {
      if (name === 'night') built[name] = composeNight();
      else if (name === 'ramen') built[name] = composeRamen();
      else if (name === 'battle') built[name] = composeBattle();
      else built[name] = composeHome();
    }
    return built[name];
  }

  /* ------------------------------ 스케줄러 ------------------------------ */
  function startLoop() {
    var ctx = ensure();
    if (!ctx || !A.track) return;
    A.running = true;
    A.nextTime = ctx.currentTime + 0.08;
    A.step = 0;
    clearInterval(A.timer);
    A.timer = setInterval(tick, 30);
  }

  function tick() {
    if (!A.ctx || !A.track) return;
    var spb = 60 / A.track.bpm / 2; // 8분음표
    var total = A.track.bars * 8;
    while (A.nextTime < A.ctx.currentTime + 0.22) {
      var step = A.step;
      var evs = A.track.ev;
      for (var i = 0; i < evs.length; i++) {
        if (evs[i].s !== step) continue;
        var e = evs[i];
        if (e.inst === 'kick') kick(A.nextTime, e.v);
        else if (e.inst === 'snare') noise(A.nextTime, 0.12, e.v, 1800);
        else inst(e.inst, A.nextTime, e.m, e.d, e.v);
      }
      A.nextTime += spb;
      A.step = (step + 1) % total;
    }
  }

  /* ------------------------------ 효과음 ------------------------------ */
  function seq(notes, gap, type, vol, dur) {
    if (!A.ctx) return;
    var t = A.ctx.currentTime + 0.01;
    notes.forEach(function (m, i) {
      tone(t + i * gap, mtof(m), dur || 0.18, vol || 0.12, type || 'sine', { bus: A.sfxGain, cutoff: 5000 });
    });
  }

  var SFX = {
    tap: function () { seq([84], 0.02, 'sine', 0.08, 0.08); },
    select: function () { seq([79, 86], 0.07, 'triangle', 0.09, 0.12); },
    coin: function () { seq([88, 93], 0.07, 'sine', 0.1, 0.16); },
    correct: function () { seq([79, 84], 0.06, 'triangle', 0.1, 0.14); },
    wrong: function () {
      if (!A.ctx) return;
      var t = A.ctx.currentTime;
      var o = A.ctx.createOscillator(); var g = A.ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.2);
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g); g.connect(A.sfxGain); o.start(t); o.stop(t + 0.25);
    },
    serve: function () { seq([72, 76, 79, 84], 0.06, 'triangle', 0.1, 0.3); },
    fever: function () { seq([76, 79, 84, 88, 91], 0.07, 'triangle', 0.11, 0.4); },
    hit: function () {
      if (!A.ctx) return;
      noise(A.ctx.currentTime, 0.12, 0.12, 1200, A.sfxGain);
      tone(A.ctx.currentTime, 90, 0.16, 0.12, 'sine', { bus: A.sfxGain });
    },
    hurt: function () { seq([67, 60], 0.1, 'square', 0.07, 0.2); },
    win: function () { seq([72, 74, 76, 79, 84], 0.09, 'triangle', 0.11, 0.3); },
    lose: function () { seq([64, 60, 55], 0.14, 'triangle', 0.09, 0.35); },
    levelup: function () { seq([76, 79, 84, 88], 0.08, 'sine', 0.1, 0.35); },
    weed: function () { if (!A.ctx) return; noise(A.ctx.currentTime, 0.08, 0.07, 2200, A.sfxGain); },
    sticker: function () { seq([84, 88], 0.05, 'sine', 0.09, 0.1); },
    sleep: function () { seq([72, 67, 64], 0.16, 'sine', 0.08, 0.5); },
    unlock: function () { seq([74, 79, 84, 91], 0.09, 'triangle', 0.1, 0.4); }
  };

  /* ------------------------------ 공개 API ------------------------------ */
  CK.Audio = {
    init: unlock,
    unlock: unlock,
    isOn: function () { return A.on; },
    background: function (name) {
      if (!name) return;
      if (A.trackName === name && A.running) return;
      A.trackName = name;
      A.track = getTrack(name);
      var ctx = ensure();
      if (!ctx) return;
      if (A.on.bgm && A.unlocked) {
        startLoop();
      } else {
        clearInterval(A.timer);
        A.running = false;
      }
    },
    stop: function () {
      clearInterval(A.timer);
      A.running = false;
      A.trackName = null;
    },
    setBgm: function (on) {
      A.on.bgm = !!on;
      if (!A.ctx) ensure();
      if (A.musicGain) A.musicGain.gain.setTargetAtTime(on && A.vol ? A.vol * 0.5 : 0, A.ctx.currentTime, 0.05);
      if (on && A.trackName && A.unlocked) startLoop();
      else { clearInterval(A.timer); A.running = false; }
    },
    setSfx: function (on) {
      A.on.sfx = !!on;
      if (!A.ctx) ensure();
      if (A.sfxGain) A.sfxGain.gain.setTargetAtTime(on ? A.vol * 0.75 : 0, A.ctx.currentTime, 0.05);
    },
    setVolume: function (v) {
      A.vol = Math.max(0, Math.min(1, v));
      if (!A.ctx) return;
      if (A.musicGain) A.musicGain.gain.setTargetAtTime(A.on.bgm ? A.vol * 0.5 : 0, A.ctx.currentTime, 0.05);
      if (A.sfxGain) A.sfxGain.gain.setTargetAtTime(A.on.sfx ? A.vol * 0.75 : 0, A.ctx.currentTime, 0.05);
    },
    sfx: function (name) {
      if (!A.on.sfx) return;
      if (!A.ctx) { ensure(); if (!A.ctx) return; }
      if (A.ctx.state === 'suspended') A.ctx.resume();
      if (SFX[name]) SFX[name]();
    },
    _state: A
  };

  document.addEventListener('visibilitychange', function () {
    if (!A.ctx) return;
    if (document.hidden) {
      clearInterval(A.timer); A.running = false;
    } else if (A.trackName && A.on.bgm && A.unlocked) {
      startLoop();
    }
  });

})(window.CK = window.CK || {});
