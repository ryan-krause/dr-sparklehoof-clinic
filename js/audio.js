// Pure Web Audio API procedural sound effects for Dr. Sparklehoof's Animal Clinic
window.ClinicAudio = (() => {
  let ctx = null;
  let enabled = true;
  let noiseBuffer = null;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!noiseBuffer && ctx) {
      const len = ctx.sampleRate * 1.5;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return ctx;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
  }

  function isEnabled() {
    return enabled;
  }

  // Soft lub-dub heartbeat for stethoscope
  function playHeartbeat() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.16, 0.52, 0.68].forEach((offset, idx) => {
      const t = now + offset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const isFirst = idx % 2 === 0;
      osc.frequency.setValueAtTime(isFirst ? 110 : 88, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isFirst ? 0.24 : 0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  // Digital thermometer beep-beep-beep!
  function playThermometerBeep() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.13, 0.26].forEach((offset) => {
      const t = now + offset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1760, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  // Gentle magical boop-sparkle for giving a shot
  function playSyringePop() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    // Quick soft pop
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // Fairy sparkle chime
    [880, 1174.66, 1567.98].forEach((freq, i) => {
      const t = now + 0.07 + i * 0.05;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 0.24);
    });
  }

  // Cute bubbly gulp for berry medicine
  function playMedicineGulp() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.15;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 + i * 45, t);
      osc.frequency.exponentialRampToValueAtTime(540 + i * 40, t + 0.07);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.12);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  // Soft crisp pat-stick sound for bandage
  function playBandageStick() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.11);
    filter.Q.value = 2.2;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(now);
    src.stop(now + 0.15);

    // Cute pat pop
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.17);
    g.gain.setValueAtTime(0.1, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g).connect(c.destination);
    osc.start(now + 0.08);
    osc.stop(now + 0.24);
  }

  // Cozy wrap-wrap-wrap chime for plaster cast
  function playCastWrap() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  // Frosty sparkle chime for ice pack
  function playIceChime() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [1046.5, 1318.5, 1568, 2093].forEach((freq, i) => {
      const t = now + i * 0.05;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  // Water droplet plink for eye drops
  function playDropPlink() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.14].forEach((offset) => {
      const t = now + offset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, t);
      osc.frequency.exponentialRampToValueAtTime(1280, t + 0.09);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  // Gentle shimmer for X-ray toggle
  function playXrayHum(on = true) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(on ? 320 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 680 : 280, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  // Cheerful squeak / happy animal chirp
  function playAnimalHappy() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [520, 740].forEach((f, idx) => {
      const t = now + idx * 0.09;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.08);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    });
  }

  // Joyful healed celebration fanfare!
  function playHappyHeal() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  // Cute crunchy chomp for treats
  function playChomp() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.14].forEach((offset) => {
      const t = now + offset;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950 + offset * 800, t);
      filter.Q.value = 1.6;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(t);
      src.stop(t + 0.11);
    });
  }

  function playPop() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 + Math.random() * 220, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.07);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function playSparkle() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  function playScaleDing() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  function playHeightSlide() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  function playO2Pulse() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.16, 0.32].forEach((offset) => {
      const t = now + offset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  function playEcgBeep() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.22, 0.44].forEach((offset) => {
      const t = now + offset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.085, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.085);
    });
  }

  function playBpPump() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    // Two soft squeeze-puff pumps + gentle release hiss
    [0, 0.17, 0.34].forEach((offset, idx) => {
      const t = now + offset;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(idx < 2 ? 750 : 1800, t);
      filter.Q.value = 2.0;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx < 2 ? 0.14 : 0.09, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (idx < 2 ? 0.11 : 0.22));
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(t);
      src.stop(t + 0.25);
    });
  }

  function playBoing() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.34);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  function playPluck() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.13].forEach((offset, i) => {
      const t = now + offset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 + i * 160, t);
      osc.frequency.exponentialRampToValueAtTime(980 + i * 200, t + 0.06);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  function playBrush() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.14, 0.28].forEach((offset) => {
      const t = now + offset;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2600, t);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      src.connect(filter).connect(gain).connect(c.destination);
      src.start(t);
      src.stop(t + 0.12);
    });
    setTimeout(() => playSparkle(), 360);
  }

  function playMist() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.value = 1.2;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(now);
    src.stop(now + 0.58);
  }

  function playToolSound(toolId) {
    if (toolId === 'stethoscope') playHeartbeat();
    else if (toolId === 'thermometer') playThermometerBeep();
    else if (toolId === 'bp') playBpPump();
    else if (toolId === 'reflex') playBoing();
    else if (toolId === 'tweezers') playPluck();
    else if (toolId === 'toothbrush') playBrush();
    else if (toolId === 'nebulizer') playMist();
    else if (toolId === 'castart') playSparkle();
    else if (toolId === 'ecg') playEcgBeep();
    else if (toolId === 'o2') playO2Pulse();
    else if (toolId === 'scale') playScaleDing();
    else if (toolId === 'height') playHeightSlide();
    else if (toolId === 'otoscope' || toolId === 'eyelight') playSparkle();
    else if (toolId === 'shot') playSyringePop();
    else if (toolId === 'medicine') playMedicineGulp();
    else if (toolId === 'bandage') playBandageStick();
    else if (toolId === 'cast') playCastWrap();
    else if (toolId === 'icepack') playIceChime();
    else if (toolId === 'drops') playDropPlink();
    else playSparkle();
  }

  function playDoorbell() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    // Cheerful ding-dong clinic bell!
    [783.99, 659.25].forEach((freq, i) => {
      const t = now + i * 0.2;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  function playSqueak() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(1420, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function playQuack() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.14);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.14);
    filter.Q.value = 3.2;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(filter).connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function playToySound(kind) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    if (kind === 'quack') {
      playQuack();
      return;
    }
    if (kind === 'squeak') {
      playSqueak();
      return;
    }
    if (kind === 'honk') {
      // Silly double clown-horn honk-honk!
      [0, 0.14].forEach((offset, idx) => {
        const osc = c.createOscillator();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        const base = idx === 0 ? 290 : 330;
        osc.frequency.setValueAtTime(base, now + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 0.88, now + offset + 0.11);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(920, now + offset);
        filter.Q.value = 3.5;
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.17, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
        osc.connect(filter).connect(gain).connect(c.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.13);
      });
      return;
    }
    if (kind === 'choochoo') {
      // Playful cartoon two-tone train whistle!
      [0, 0.17].forEach((offset) => {
        [520, 660].forEach((freq) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.001, now + offset);
          gain.gain.linearRampToValueAtTime(0.1, now + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.15);
          osc.connect(gain).connect(c.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.16);
        });
      });
      return;
    }
    if (kind === 'robot') {
      // Silly sci-fi bleep-bloop-bop!
      [880, 520, 1240, 740].forEach((freq, i) => {
        const t = now + i * 0.055;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.08, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(gain).connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.055);
      });
      return;
    }
    if (kind === 'dino') {
      // Cute silly mini cartoon dino rawr!
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const gain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.28);
      lfo.frequency.setValueAtTime(28, now);
      lfoGain.gain.setValueAtTime(24, now);
      lfo.connect(lfoGain).connect(osc.frequency);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.32);
      lfo.stop(now + 0.32);
      return;
    }
    if (kind === 'ribbit') {
      // Bouncy frog ribbit-ribbit!
      [0, 0.13].forEach((offset, idx) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 190 : 240, now + offset);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 480 : 620, now + offset + 0.09);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        osc.connect(gain).connect(c.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
      return;
    }
    if (kind === 'whistle') {
      // Cartoon slide whistle wheee-ooop!
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.32);
      return;
    }
    if (kind === 'giggle') {
      // Bouncy xylophone giggle!
      [784, 988, 1175, 988, 1319].forEach((freq, i) => {
        const t = now + i * 0.048;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc.connect(gain).connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.09);
      });
      return;
    }
    if (kind === 'twinkle') {
      // Sparkly unicorn harp twinkle!
      [659, 880, 1047, 1319, 1568].forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain).connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
      return;
    }
    if (kind === 'rocket') {
      // Cartoon rocket zoom-pop!
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.22);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain).connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      return;
    }
    if (kind === 'bongo') {
      // Bouncy cartoon bongo boing-bonk!
      [
        { offset: 0, start: 260, end: 140 },
        { offset: 0.11, start: 380, end: 210 },
      ].forEach((hit) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hit.start, now + hit.offset);
        osc.frequency.exponentialRampToValueAtTime(hit.end, now + hit.offset + 0.1);
        gain.gain.setValueAtTime(0.001, now + hit.offset);
        gain.gain.linearRampToValueAtTime(0.2, now + hit.offset + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + hit.offset + 0.12);
        osc.connect(gain).connect(c.destination);
        osc.start(now + hit.offset);
        osc.stop(now + hit.offset + 0.13);
      });
      return;
    }
    playBoing();
  }

  function playCameraShutter() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    // Crisp mechanical shutter click (two rapid high-passed noise/tick clicks)
    [0, 0.055].forEach((offset, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 1550 : 980, now + offset);
      osc.frequency.exponentialRampToValueAtTime(220, now + offset + 0.035);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
      osc.connect(gain).connect(c.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.045);
    });
    // Bright sci-fi X-ray flash chime
    const chime = c.createOscillator();
    const cg = c.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1047, now + 0.08);
    chime.frequency.exponentialRampToValueAtTime(1568, now + 0.22);
    cg.gain.setValueAtTime(0.001, now + 0.08);
    cg.gain.linearRampToValueAtTime(0.11, now + 0.1);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    chime.connect(cg).connect(c.destination);
    chime.start(now + 0.08);
    chime.stop(now + 0.28);
  }

  function playVialFill() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    const base = 420 + Math.random() * 260;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain).connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playSyringeSquirt() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    // Tiny glass "tink" + playful upward sparkle squirt
    const tink = c.createOscillator();
    const tg = c.createGain();
    tink.type = 'sine';
    tink.frequency.setValueAtTime(1680, now);
    tg.gain.setValueAtTime(0.001, now);
    tg.gain.linearRampToValueAtTime(0.11, now + 0.006);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    tink.connect(tg).connect(c.destination);
    tink.start(now);
    tink.stop(now + 0.06);

    const sq = c.createOscillator();
    const sg = c.createGain();
    sq.type = 'triangle';
    sq.frequency.setValueAtTime(580, now + 0.05);
    sq.frequency.exponentialRampToValueAtTime(1480, now + 0.18);
    sg.gain.setValueAtTime(0.001, now + 0.05);
    sg.gain.linearRampToValueAtTime(0.12, now + 0.08);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    sq.connect(sg).connect(c.destination);
    sq.start(now + 0.05);
    sq.stop(now + 0.22);
  }

  function playSparkleWave() {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    [523, 659, 784, 1047, 1319, 1568].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  return {
    setEnabled,
    isEnabled,
    playHeartbeat,
    playThermometerBeep,
    playSyringePop,
    playMedicineGulp,
    playBandageStick,
    playCastWrap,
    playIceChime,
    playDropPlink,
    playXrayHum,
    playCameraShutter,
    playVialFill,
    playSyringeSquirt,
    playSparkleWave,
    playAnimalHappy,
    playHappyHeal,
    playChomp,
    playPop,
    playSparkle,
    playDoorbell,
    playSqueak,
    playQuack,
    playToySound,
    playBpPump,
    playBoing,
    playPluck,
    playBrush,
    playMist,
    playScaleDing,
    playHeightSlide,
    playO2Pulse,
    playEcgBeep,
    playToolSound,
  };
})();
