// Stylized 2D Canvas Animal Clinic: Dr. Sparklehoof (Unicorn Doctor) & 8 Cute Animal Patients
window.ClinicCanvas = (() => {
  let canvas, ctx;
  let width = 800, height = 560, dpr = 1;

  let hooks = {
    onPetAnimal: () => {},
    onBalloonPop: () => {},
    onEnvToolUse: () => {},
    onDoctorClick: () => {},
    onDoorbell: () => {},
  };

  const FLAVORS = {
    strawberry: { emoji: '🍓', color: '#ff5ca8' },
    banana: { emoji: '🍌', color: '#ffd43b' },
    blueberry: { emoji: '🫐', color: '#6366f1' },
  };

  // Doctor Dress-Up palettes
  const COAT_PALETTES = {
    white: { top: '#ffffff', mid: '#f2f7ff', bot: '#dce9f9', sleeve: '#f5f9ff', stroke: '#9bb8db', lapel: '#e6f0fc', pocket: '#eef5ff', scrubs: '#4ad6c0' },
    pink: { top: '#fff0f7', mid: '#ffd9ec', bot: '#ffc2e0', sleeve: '#ffe3f1', stroke: '#e67cb0', lapel: '#ffcce6', pocket: '#ffe8f4', scrubs: '#38c8ff' },
    purple: { top: '#f6f0ff', mid: '#e8d9ff', bot: '#d7c2ff', sleeve: '#ece0ff', stroke: '#9b7be6', lapel: '#dfccff', pocket: '#f0e6ff', scrubs: '#ffd43b' },
    mint: { top: '#edfff7', mid: '#d1fae5', bot: '#b5f5d8', sleeve: '#dcfaec', stroke: '#58b896', lapel: '#c4f7e0', pocket: '#e3fdf1', scrubs: '#ff7eb8' },
    sky: { top: '#eef9ff', mid: '#d6f0ff', bot: '#bde5ff', sleeve: '#e0f4ff', stroke: '#6ab4e6', lapel: '#c9eaff', pocket: '#e6f6ff', scrubs: '#ffbe3b' },
  };

  const GLOVE_PALETTES = {
    purple: { fill: '#9d3dff', stroke: '#241040', notch: '#4e1685' },
    pink: { fill: '#ff5ca8', stroke: '#7a1647', notch: '#b8256c' },
    teal: { fill: '#2ec4b6', stroke: '#0f4c46', notch: '#177a71' },
    gold: { fill: '#ffb703', stroke: '#6e4700', notch: '#b87600' },
    sky: { fill: '#38b6ff', stroke: '#0c4a6e', notch: '#0369a1' },
  };

  const doctorOutfit = {
    hat: 'mirror', // 'mirror' | 'nurse' | 'crown' | 'flowers' | 'bow'
    glasses: 'none', // 'none' | 'hearts' | 'stars' | 'round'
    coat: 'white', // 'white' | 'pink' | 'purple' | 'mint' | 'sky'
    gloves: 'purple', // 'purple' | 'pink' | 'teal' | 'gold' | 'sky'
  };

  const ANIMAL_OUTFITS = {
    puppy: { shirt: '#38bdf8', shirtStripe: '#bae6fd', pants: '#3b82f6', sock: '#ff6b9d', shoe: '#ef4444', hat: 'cap', hatColor: '#ef4444' },
    bunny: { shirt: '#ff85b5', shirtStripe: '#ffd6e8', pants: '#a855f7', sock: '#38bdf8', shoe: '#ff5ca8', hat: null, hatColor: '#ff85b5' },
    kitten: { shirt: '#4ade80', shirtStripe: '#dcfce7', pants: '#0284c7', sock: '#fbbf24', shoe: '#22c55e', hat: null, hatColor: '#4ade80' },
    bear: { shirt: '#fbbf24', shirtStripe: '#fef3c7', pants: '#6366f1', sock: '#ef4444', shoe: '#f59e0b', hat: 'beanie', hatColor: '#ef4444' },
    panda: { shirt: '#2ec4b6', shirtStripe: '#ccfbf1', pants: '#334155', sock: '#ff7eb8', shoe: '#14b8a6', hat: null, hatColor: '#2ec4b6' },
    fox: { shirt: '#a855f7', shirtStripe: '#f3e8ff', pants: '#15803d', sock: '#fbbf24', shoe: '#8b5cf6', hat: 'cap', hatColor: '#22c55e' },
    duckling: { shirt: '#ff7eb8', shirtStripe: '#ffe4f0', pants: '#38bdf8', sock: '#a855f7', shoe: '#ff5ca8', hat: null, hatColor: '#38bdf8' },
    piggy: { shirt: '#60a5fa', shirtStripe: '#dbeafe', pants: '#ec4899', sock: '#4ade80', shoe: '#3b82f6', hat: 'sunhat', hatColor: '#fde047' },
  };

  // Synced patient & clinic state
  const state = {
    animalId: 'puppy',
    ailments: new Set(),
    appliedBandages: [], // { ox, oy, rot, color }
    hasCast: false,
    castColor: '#7ce8ff',
    castDoodle: '💖',
    castStyleIdx: 0,
    stickers: [], // { ox, oy, emoji }
    xrayOn: false,
    healed: false,
    blanketOn: false,
    medicineFlavor: 'strawberry',
    nextAnimals: ['bunny', 'kitten'],
    clothing: {
      hasHat: true,
      hatOn: true,
      shirtOn: true,
      pantsOn: true,
      socksOn: true,
      shoesOn: true,
    },
    vitals: {
      weighed: false,
      measuredHeight: false,
      tempTaken: false,
      bpTaken: false,
      ecgAttached: false,
      o2Attached: false,
      earsChecked: false,
      eyesChecked: false,
    },
  };

  let time = 0;
  let lookX = 500;
  let lookY = 300;
  let dragGhost = null; // { tool, x, y, overPatient }
  let activePointerId = null;
  let scaleAnim = 0; // 0..1 hop-onto-scale animation
  let heightBarAnim = 0; // 0..1 sliding height bar
  let bpPumpAnim = 0; // 0..1 blood pressure cuff puffing
  let reflexKickAnim = 0; // 0..1 reflex foot kick
  let nebulizerAnim = 0; // 0..1 mist mask over snout
  let sparkleGrinAnim = 0; // 0..1 gleaming toothbrush grin
  let examLight = null; // { type: 'ear'|'eye', timer, duration }
  let eyeChartGlow = 0; // 0..1 wall eye chart highlight
  const CLINIC_TOY_CATALOG = [
    { emoji: '🎾', sound: 'squeak', color: '#a3e635', pop: '✨' },
    { emoji: '🦆', sound: 'quack', color: '#ffd43b', pop: '🎵' },
    { emoji: '🦖', sound: 'dino', color: '#4ade80', pop: '💥' },
    { emoji: '🚂', sound: 'choochoo', color: '#f87171', pop: '💨' },
    { emoji: '🤖', sound: 'robot', color: '#38bdf8', pop: '⚡' },
    { emoji: '🎺', sound: 'honk', color: '#fbbf24', pop: '🎶' },
    { emoji: '🐸', sound: 'ribbit', color: '#22c55e', pop: '💫' },
    { emoji: '🧸', sound: 'giggle', color: '#f59e0b', pop: '💖' },
    { emoji: '🪀', sound: 'whistle', color: '#ec4899', pop: '🌀' },
    { emoji: '🦄', sound: 'twinkle', color: '#c084fc', pop: '🌈' },
    { emoji: '🚀', sound: 'rocket', color: '#fb7185', pop: '⭐' },
    { emoji: '🥁', sound: 'bongo', color: '#fb923c', pop: '🎵' },
  ];
  let lastToyIdx = -1;
  let toys = []; // bouncing silly clinic toys from Toy Chest!
  const bellPhys = {
    angle: 0,
    angVel: 0,
    dragging: false,
    moved: false,
    lastSide: 0,
    swings: 0,
    ringCd: 0,
    calledThisGrab: false,
  };
  const blanketDrag = {
    active: false,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    fromPatient: false,
    moved: false,
    overPatient: false,
    refoldAnim: 0,
  };
  const lollipopDrag = {
    active: false,
    x: 0,
    y: 0,
    overPatient: false,
  };
  const bpUnitState = {
    draggingCuff: false,
    dragX: 0,
    dragY: 0,
    overPatient: false,
    cuffAttached: false,
    pressure: 0, // 0..170 mmHg (goes up when squeezing bulb, gently deflates down!)
    bulbSquish: 0, // 0..1 squeeze animation
    completed: false,
    deflatingAfterDone: false,
  };
  const ecgDrag = {
    active: false,
    x: 0,
    y: 0,
    overPatient: false,
  };
  const wallDiag = {
    draggingTool: null, // 'thermometer' | 'otoscope' | 'eyelight' | null
    dragX: 0,
    dragY: 0,
    overPatient: false,
    tipClean: true, // disposable speculum tip cleanliness!
    glovePullAnim: 0,
    tipPopAnim: 0,
  };

  // Dr. Sparklehoof animation state
  const unicorn = {
    blinkTimer: 2.5,
    mood: 'happy', // 'happy' | 'treating' | 'celebrate'
    moodTimer: 0,
    hopOffset: 0,
    leftHand: { x: 200, y: 360 },
    rightHand: { x: 300, y: 360 },
  };

  // Patient animation state
  const patient = {
    blinkTimer: 2.0,
    hopOffset: 0,
    wiggle: 0,
    happyTimer: 0,
    mouthOpenTimer: 0,
    enterAnim: 1, // 0..1 hop-in transition
    walkOff: null, // { offsetX, stepPhase, sparkleTimer, onDone }
  };

  // Active tool animation performed by Dr. Sparklehoof
  let toolAnim = null; // { toolId, timer, duration, targetX, targetY }

  // Particles, floating emojis, and poppable balloons
  let particles = [];
  let floatingEmojis = [];
  let balloons = [];
  const balloonPump = {
    active: false,
    r: 0,
    maxR: 62,
    color: '#ff6ba9',
    hissTimer: 0,
  };
  const TUMMY_SURPRISES = [
    { emoji: '🦆', sound: 'quack', pop: '🎵' },
    { emoji: '🥕', sound: 'squeak', pop: '✨' },
    { emoji: '🍪', sound: 'giggle', pop: '😋' },
    { emoji: '🔔', sound: 'twinkle', pop: '🎶' },
    { emoji: '🦋', sound: 'whistle', pop: '💫' },
    { emoji: '🐟', sound: 'ribbit', pop: '🫧' },
    { emoji: '⭐', sound: 'twinkle', pop: '✨' },
  ];
  const SHOT_POTIONS = [
    { name: 'berry', c1: '#c084fc', c2: '#a855f7', c3: '#ff5ca8' },
    { name: 'star', c1: '#fde047', c2: '#fbbf24', c3: '#ff9f43' },
    { name: 'aqua', c1: '#7dd3fc', c2: '#38bdf8', c3: '#4ade80' },
  ];
  const shotState = {
    active: false,       // Dr. Sparklehoof is actively holding the magic syringe!
    x: 0,
    y: 0,
    fill: 0,             // 0 = empty, 1 = full of glowing potion
    potionIdx: 0,        // cycles through SHOT_POTIONS when clicking the Magic Vial
    pushing: false,      // holding down over patient to slowly push plunger in!
    fillSoundCd: 0,
    squirtAnim: 0,
    brave: false,        // true if patient was comforted (💖) or given a lollipop (🍭) first!
    waveAnim: 0,         // 1 -> 0 rainbow sparkle wave rippling across patient after shot!
    spot: null,          // { ox, oy, bandaged } glowing post-shot spot -> tap for ⭐ mini band-aid!
  };

  const xrayScanner = {
    x: 0,
    y: 0,
    initialized: false,
    dragging: false,
    dragOffX: 0,
    dragOffY: 0,
    flash: 0,
    tummyItem: TUMMY_SURPRISES[0],
    tummyWiggle: 0,
    ateLollipop: false,
    snappedFilms: [], // up to 2 recent X-ray photos clipped to the wall lightbox!
  };
  let clouds = [
    { x: 0.12, y: 0.16, s: 1.0, spd: 0.008 },
    { x: 0.36, y: 0.24, s: 0.85, spd: 0.006 },
    { x: 0.68, y: 0.14, s: 1.1, spd: 0.007 },
  ];
  let windowBirds = []; // { x, y, vx, vy, color, dir, phase, size }
  let birdSpawnTimer = 1.6;

  const DRAWER_DEFS = [
    { id: 'd_meds', color: '#ffd6eb', accent: '#ff5ca8', badge: '💉 🥄 💧', tools: ['shot', 'medicine', 'drops'] },
    { id: 'd_band', color: '#ffe5cc', accent: '#ff9f43', badge: '🩹 🦴 🎨', tools: ['bandage', 'cast', 'castart'] },
    { id: 'd_check', color: '#dcfce7', accent: '#22c55e', badge: '🔨 🥢 🧊', tools: ['reflex', 'tweezers', 'icepack'] },
    { id: 'd_care', color: '#dff6ff', accent: '#0ea5e9', badge: '🪥 😷 🫧', tools: ['toothbrush', 'nebulizer', 'o2'] },
  ];

  // Smooth slide animation progress (0 = closed, 1 = open) for each of the 4 clinic drawers
  const drawerState = {
    openIdx: -1, // -1 = all closed, 0..3 = which drawer is open
    anims: [0, 0, 0, 0],
  };

  function getLayout() {
    const scale = Math.max(0.8, Math.min(1.72, width / 1000, height / 720));
    const tableY = Math.round(height * 0.81);
    const edgeInset = Math.round(Math.min(72, Math.max(26, width * 0.045)));
    const cabW = Math.min(166, Math.max(136, Math.round(width * 0.132)));
    const cabX = edgeInset;
    const cabY = Math.max(182, Math.round(tableY - 392));
    const cabH = Math.max(230, tableY + 14 - cabY);
    const drawerH = (cabH - 20) / DRAWER_DEFS.length;
    const trayW = 286;
    const cabinet = { x: cabX, y: cabY, w: cabW, h: cabH, trayW, drawers: [] };

    DRAWER_DEFS.forEach((def, idx) => {
      const dy = Math.round(cabY + 10 + idx * drawerH);
      const dh = Math.round(drawerH - 6);
      cabinet.drawers.push({
        ...def,
        idx,
        x: cabX + 8,
        y: dy,
        w: cabW - 16,
        h: dh,
        trayX: cabX + cabW - 4,
        trayY: dy - 4,
        trayW,
        trayH: Math.max(dh + 8, 83),
      });
    });

    const doctorX = Math.max(cabX + cabW + 108, Math.round(width * 0.34));
    const doctorHeadY = Math.round(tableY - 280 * scale);
    const patientX = Math.round(width * 0.695);
    const patientY = Math.round(tableY - Math.round(149 * scale));
    const scaleX = Math.min(width - edgeInset - 86, Math.round(patientX + 172 * scale));
    const heightChartX = Math.min(scaleX - Math.round(68 * scale), Math.round(patientX + 106 * scale));
    const waitingChairs = [
      { x: Math.round(width * 0.568), y: Math.round(tableY - 76 * scale) }, // Chair 1 (next up!)
      { x: Math.round(width * 0.486), y: Math.round(tableY - 76 * scale) }, // Chair 2 (second in line — fully visible!)
    ];
    const waitingWin = {
      x: waitingChairs[1].x - Math.round(34 * scale),
      y: waitingChairs[1].y - Math.round(52 * scale),
      w: waitingChairs[0].x - waitingChairs[1].x + Math.round(68 * scale),
      h: Math.round(92 * scale),
    };
    const bell = {
      anchorX: Math.round(width * 0.505),
      anchorY: 12,
      ropeLen: Math.round(46 * scale),
    };
    const toyChestScale = Math.min(scale * 1.15, (cabW - 14) / 58);
    const toyChest = {
      x: Math.round(cabX + cabW * 0.5),
      y: Math.round(cabY - 5 - 16 * toyChestScale),
      s: toyChestScale,
    };
    // Balanced countertop row safely below hooves/shoes and above iPad bottom home-indicator bar!
    const counterMidY = Math.round(tableY + Math.min(64, Math.max(44, (height - tableY) * 0.52)));
    const flavorRack = { x: Math.round(width * 0.49), y: counterMidY + 4 };
    const magicVial = { x: Math.round(width * 0.405), y: counterMidY };
    const blanketSpot = { x: Math.round(width * 0.595), y: counterMidY };
    const lollipopJar = {
      x: Math.round(width * 0.315),
      y: counterMidY,
    };
    const btX = Math.min(width - edgeInset - 26, Math.max(scaleX + Math.round(52 * scale), Math.round(width * 0.90)));
    const btY = Math.round(tableY - 34 * scale);
    const balloonTank = {
      x: btX,
      y: btY,
      floorY: tableY - 2,
      nozzleX: Math.round(btX - 18 * scale),
      nozzleY: Math.round(btY - 46 * scale),
    };
    const hwW = Math.min(600, Math.max(400, Math.round(width * 0.40)));
    const hwH = Math.min(252, Math.max(198, Math.round(height * 0.28)));
    const hwX = width - hwW - edgeInset;
    const hwY = 12;
    const railY = hwY + hwH - 12;
    const headwall = { x: hwX, y: hwY, w: hwW, h: hwH, railY };

    const ecgScrW = Math.round(hwW * 0.63);
    const ecgUnit = {
      x: hwX + 14,
      y: hwY + 14,
      w: ecgScrW,
      h: hwH - 38,
      portX: hwX + Math.round(hwW * 0.44),
      portY: railY + 6,
      leadsX: hwX + Math.round(hwW * 0.44),
      leadsY: railY + 38,
    };
    const bpScrX = ecgUnit.x + ecgUnit.w + 8;
    const bpScrW = hwX + hwW - 14 - bpScrX;
    const bpUnit = {
      x: bpScrX,
      y: hwY + 14,
      w: bpScrW,
      h: hwH - 38,
      portX: hwX + Math.round(hwW * 0.74),
      portY: railY + 6,
      cuffX: hwX + Math.round(hwW * 0.74),
      cuffY: railY + 46,
      bulbX: hwX + Math.round(hwW * 0.89),
      bulbY: railY + 48,
    };
    const diagUnit = {
      x: hwX,
      y: hwY,
      w: hwW,
      h: hwH,
      otoX: hwX + Math.round(hwW * 0.13),
      otoY: railY + 38,
      eyeX: hwX + Math.round(hwW * 0.26),
      eyeY: railY + 38,
      gloveX: Math.round(width * 0.22),
      gloveY: counterMidY + 2,
    };
    const o2Unit = {
      x: ecgUnit.x,
      y: ecgUnit.y + Math.round(ecgUnit.h * 0.55),
      w: ecgUnit.w,
      h: Math.round(ecgUnit.h * 0.45),
      portX: hwX + Math.round(hwW * 0.59),
      portY: railY + 6,
      clipX: hwX + Math.round(hwW * 0.59),
      clipY: railY + 38,
    };
    const coatRack = {
      x: Math.round(width * 0.545),
      y: Math.round(tableY * 0.50),
      w: Math.min(186, Math.max(142, Math.round(width * 0.14))),
    };
    // Responsive Wall X-Ray Lightbox pulled inward for touch-rich iPad reach!
    const availXrayW = Math.max(156, width - edgeInset - (heightChartX + Math.round(24 * scale)));
    const xrayBoxW = Math.min(310, availXrayW);
    const xrayBoxH = Math.round(xrayBoxW * 0.67);
    const xrayWallBox = {
      x: width - xrayBoxW - edgeInset,
      y: Math.min(
        tableY - xrayBoxH - 12,
        Math.max(railY + 84, Math.round(tableY * 0.58 - xrayBoxH * 0.42))
      ),
      w: xrayBoxW,
      h: xrayBoxH,
    };
    return {
      tableY,
      cabinet,
      doctorX,
      doctorHeadY,
      patientX,
      patientY,
      scale,
      scaleX,
      heightChartX,
      waitingChairs,
      waitingWin,
      bell,
      toyChest,
      flavorRack,
      magicVial,
      blanketSpot,
      lollipopJar,
      balloonTank,
      headwall,
      ecgUnit,
      bpUnit,
      diagUnit,
      o2Unit,
      coatRack,
      xrayWallBox,
    };
  }

  function init(canvasEl, callbacks) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    hooks = { ...hooks, ...callbacks };

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('blur', cancelInteraction);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelInteraction();
    });

    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      render();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, rect.width);
    height = Math.max(320, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (xrayScanner.initialized) clampScanner();
  }

  function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return { x: (clientX - rect.left) * width / rect.width, y: (clientY - rect.top) * height / rect.height };
  }

  function clampScanner() {
    const s = getLayout().scale;
    const halfW = 166 * s * 1.35 / 2;
    const halfH = 194 * s * 1.35 / 2;
    xrayScanner.x = Math.max(halfW + 26, Math.min(width - halfW - 12, xrayScanner.x));
    // Keep the close control below the DOM patient-care frame as well as on-screen.
    const topInset = Math.min(160, Math.max(12, height - halfH * 2 - 44));
    xrayScanner.y = Math.max(halfH + topInset, Math.min(height - halfH - 32, xrayScanner.y));
  }

  function cancelInteraction() {
    activePointerId = null;
    dragGhost = null;
    wallDiag.draggingTool = null;
    wallDiag.overPatient = false;
    ecgDrag.active = false;
    bpUnitState.draggingCuff = false;
    if (blanketDrag.active && blanketDrag.fromPatient) state.blanketOn = true;
    blanketDrag.active = false;
    lollipopDrag.active = false;
    xrayScanner.dragging = false;
    shotState.pushing = false;
    balloonPump.active = false;
    balloonPump.r = 0;
    bellPhys.dragging = false;
  }

  function onPointerCancel(e) {
    if (e.pointerId === activePointerId) cancelInteraction();
  }

  function isPointOverPatient(x, y, pad = 35) {
    const layout = getLayout();
    const dx = x - layout.patientX;
    const dy = y - (layout.patientY - 12 * layout.scale);
    return Math.hypot(dx, dy) < 136 * layout.scale + pad;
  }

  function isClientPointOverPatient(clientX, clientY) {
    if (!canvas) return false;
    const { x, y } = getCanvasCoords(clientX, clientY);
    return isPointOverPatient(x, y, 48);
  }

  function setDragGhost(info) {
    if (!info) {
      dragGhost = null;
      return;
    }
    const { x, y } = getCanvasCoords(info.clientX, info.clientY);
    dragGhost = {
      tool: info.tool,
      x,
      y,
      overPatient: isPointOverPatient(x, y, 48),
    };
    lookX = x;
    lookY = y;
  }

  function getBellTip(layout) {
    const b = layout.bell;
    return {
      x: b.anchorX + Math.sin(bellPhys.angle) * b.ropeLen,
      y: b.anchorY + Math.cos(bellPhys.angle) * b.ropeLen,
    };
  }

  function triggerBellChime(layout, callNext = false) {
    const tip = getBellTip(layout);
    bellPhys.ringCd = 0.28;
    window.ClinicAudio.playDoorbell();
    spawnBurst(tip.x, tip.y, '#ffd43b', 14, 130);
    spawnFloatingEmoji(tip.x, tip.y - 20, '🎵✨', 22);
    if (callNext && !bellPhys.calledThisGrab) {
      bellPhys.calledThisGrab = true;
      hooks.onDoorbell();
    }
  }

  function onPointerMove(e) {
    if (!canvas) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    const { x, y } = getCanvasCoords(e.clientX, e.clientY);
    if (x >= 0 && x <= width && y >= 0 && y <= height) {
      lookX = x;
      lookY = y;
    }
    if (bellPhys.dragging) {
      const layout = getLayout();
      const b = layout.bell;
      const rawAng = Math.atan2(x - b.anchorX, Math.max(18, y - b.anchorY));
      const nextAng = Math.max(-1.15, Math.min(1.15, rawAng));
      const delta = nextAng - bellPhys.angle;
      if (Math.abs(delta) > 0.03) bellPhys.moved = true;
      bellPhys.angVel = delta * 26;
      bellPhys.angle = nextAng;

      // Ring when swung back-and-forth across center!
      const side = nextAng > 0.26 ? 1 : nextAng < -0.26 ? -1 : 0;
      if (side !== 0 && side !== bellPhys.lastSide && bellPhys.ringCd <= 0) {
        bellPhys.lastSide = side;
        bellPhys.swings += 1;
        triggerBellChime(layout, bellPhys.swings >= 2);
      }
    }
    if (blanketDrag.active) {
      blanketDrag.x = x;
      blanketDrag.y = y;
      if (Math.hypot(x - blanketDrag.startX, y - blanketDrag.startY) > 14) {
        blanketDrag.moved = true;
      }
      blanketDrag.overPatient = isPointOverPatient(x, y, 48);
    }
    if (lollipopDrag.active) {
      lollipopDrag.x = x;
      lollipopDrag.y = y;
      lollipopDrag.overPatient = isPointOverPatient(x, y, 48);
    }
    if (xrayScanner.dragging) {
      xrayScanner.x = x - xrayScanner.dragOffX;
      xrayScanner.y = y - xrayScanner.dragOffY;
      clampScanner();
    }
    if (shotState.active) {
      shotState.x = x;
      shotState.y = y;
    }
    if (bpUnitState.draggingCuff) {
      bpUnitState.dragX = x;
      bpUnitState.dragY = y;
      bpUnitState.overPatient = isPointOverPatient(x, y, 48);
    }
    if (ecgDrag.active) {
      ecgDrag.x = x;
      ecgDrag.y = y;
      ecgDrag.overPatient = isPointOverPatient(x, y, 48);
    }
    if (wallDiag.draggingTool) {
      wallDiag.dragX = x;
      wallDiag.dragY = y;
      wallDiag.overPatient = isPointOverPatient(x, y, 48);
    }
  }

  function onPointerUp(e) {
    if (e.pointerId !== activePointerId) return;
    onPointerMove(e);
    activePointerId = null;
    const layout = getLayout();
    if (wallDiag.draggingTool) {
      const tool = wallDiag.draggingTool;
      const dropped = wallDiag.overPatient;
      wallDiag.draggingTool = null;
      wallDiag.overPatient = false;
      if (dropped) {
        if (tool === 'otoscope' || tool === 'eyelight') {
          wallDiag.tipClean = false;
        }
        hooks.onEnvToolUse(tool);
      }
    }
    if (ecgDrag.active) {
      const dropped = ecgDrag.overPatient;
      ecgDrag.active = false;
      ecgDrag.overPatient = false;
      if (dropped) {
        hooks.onEnvToolUse('ecg');
      }
    }
    if (bpUnitState.draggingCuff) {
      const dropped = bpUnitState.overPatient;
      bpUnitState.draggingCuff = false;
      bpUnitState.overPatient = false;
      if (dropped) {
        bpUnitState.cuffAttached = true;
        bpUnitState.completed = false;
        bpUnitState.deflatingAfterDone = false;
        window.ClinicAudio.playBandageStick();
        spawnBurst(layout.patientX - 44 * layout.scale, layout.patientY + 28 * layout.scale, '#8b5cf6', 12, 100);
        spawnFloatingEmoji(layout.bpUnit.bulbX, layout.bpUnit.bulbY - 22, '👇💨', 22);
      }
    }
    if (blanketDrag.active) {
      const droppedOnPatient = blanketDrag.overPatient;
      const wasFromPatient = blanketDrag.fromPatient;
      const didMove = blanketDrag.moved;
      blanketDrag.active = false;
      blanketDrag.fromPatient = false;
      blanketDrag.moved = false;
      blanketDrag.overPatient = false;
      if (droppedOnPatient && !(wasFromPatient && !didMove)) {
        state.blanketOn = true;
        window.ClinicAudio.playSparkle();
        window.ClinicAudio.playAnimalHappy();
        patient.happyTimer = 1.8;
        patient.wiggle = 0.8;
        spawnBurst(layout.patientX, layout.patientY + 24, '#ff9ec7', 18, 130);
        spawnFloatingEmoji(layout.patientX, layout.patientY - 46, '💖✨', 26);
      } else {
        // Refold neatly back onto the exam counter!
        state.blanketOn = false;
        blanketDrag.refoldAnim = 1.0;
        window.ClinicAudio.playBandageStick();
        window.ClinicAudio.playSparkle();
        spawnBurst(layout.blanketSpot.x, layout.blanketSpot.y - 6, '#ff9ec7', 14, 100);
      }
    }
    if (shotState.pushing) {
      shotState.pushing = false;
    }
    if (xrayScanner.dragging) {
      xrayScanner.dragging = false;
    }
    if (lollipopDrag.active) {
      const droppedOnPatient = lollipopDrag.overPatient;
      lollipopDrag.active = false;
      lollipopDrag.overPatient = false;
      if (droppedOnPatient) {
        triggerTreat();
        window.ClinicAudio.playChomp();
      }
    }
    if (balloonPump.active) {
      const r = Math.max(16, balloonPump.r);
      const col = balloonPump.color;
      balloonPump.active = false;
      balloonPump.r = 0;
      const bt = layout.balloonTank;
      spawnBalloon(bt.nozzleX, bt.nozzleY - r * 0.9, r, col);
      window.ClinicAudio.playSparkle();
      patient.happyTimer = 1.4;
      patient.wiggle = 0.75;
      spawnBurst(bt.nozzleX, bt.nozzleY, '#ffffff', 10, 90);
      spawnFloatingEmoji(bt.nozzleX, bt.nozzleY - r - 14, '🎈✨', 22);
    }
    if (!bellPhys.dragging) return;
    bellPhys.dragging = false;
    if (!bellPhys.moved) {
      // Quick click gives it a lively pendulum swing & rings!
      bellPhys.angVel = bellPhys.angle >= 0 ? -7.5 : 7.5;
      triggerBellChime(layout, true);
    }
  }

  function onPointerDown(e) {
    if (activePointerId !== null || e.button !== 0) return;
    activePointerId = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasCoords(e.clientX, e.clientY);
    const layout = getLayout();
    const s = layout.scale;

    // 0. Interactive Draggable X-Ray Scanner (Shutter 📸, Close ✖, Tummy Surprise tap, or Drag Paddle!)
    if (state.xrayOn) {
      const boxW = 166 * s * 1.35;
      const boxH = 194 * s * 1.35;
      if (!xrayScanner.initialized) {
        xrayScanner.x = layout.patientX;
        xrayScanner.y = layout.patientY;
        xrayScanner.initialized = true;
      }
      const sx = xrayScanner.x;
      const sy = xrayScanner.y;

      // 0a. Shutter button (📸) at bottom center of scanner -> Snap & clip photo to wall lightbox!
      const shutX = sx;
      const shutY = sy + boxH * 0.5 + 4;
      if (Math.hypot(x - shutX, y - shutY) < 28) {
        xrayScanner.flash = 1.0;
        if (window.ClinicAudio.playCameraShutter) window.ClinicAudio.playCameraShutter();
        else window.ClinicAudio.playSparkle();
        const overDoc = Math.hypot(sx - layout.doctorX, sy - (layout.doctorHeadY + 46 * s)) < 145 * s;
        xrayScanner.snappedFilms.unshift({
          target: overDoc ? 'doctor' : 'patient',
          animalId: state.animalId,
          tummyEmoji: xrayScanner.ateLollipop ? '🍭' : xrayScanner.tummyItem.emoji,
          hasBrokenPaw: !overDoc && state.ailments.has('brokenpaw'),
        });
        if (xrayScanner.snappedFilms.length > 2) xrayScanner.snappedFilms.pop();
        spawnBurst(sx, sy, '#38e8ff', 18, 150);
        const xb = layout.xrayWallBox;
        spawnBurst(xb.x + xb.w * 0.5, xb.y + xb.h * 0.5, '#a5f3fc', 14, 110);
        spawnFloatingEmoji(xb.x + xb.w * 0.5, xb.y - 8, '📸✨', 24);
        return;
      }

      // 0b. Close button (✖) at top-right corner of scanner
      const closeX = sx + boxW * 0.5 - 14;
      const closeY = sy - boxH * 0.5 + 14;
      if (Math.hypot(x - closeX, y - closeY) < 22) {
        if (hooks.onToggleXray) hooks.onToggleXray();
        else state.xrayOn = false;
        return;
      }

      // 0c. Tapping the silly hidden tummy surprise inside the X-ray window makes it wiggle & play a silly sound!
      const pScale = s * 1.97;
      const tummyX = layout.patientX;
      const tummyY = layout.patientY + patient.hopOffset + 42 * pScale;
      const inWindow =
        x >= sx - boxW * 0.5 &&
        x <= sx + boxW * 0.5 &&
        y >= sy - boxH * 0.5 &&
        y <= sy + boxH * 0.5;
      if (inWindow && Math.hypot(x - tummyX, y - tummyY) < 34 * s) {
        xrayScanner.tummyWiggle = 1.0;
        if (xrayScanner.ateLollipop) {
          window.ClinicAudio.playChomp();
          spawnFloatingEmoji(tummyX, tummyY - 24, '🍭😋', 24);
        } else {
          if (window.ClinicAudio.playToySound) window.ClinicAudio.playToySound(xrayScanner.tummyItem.sound);
          else window.ClinicAudio.playSqueak();
          spawnFloatingEmoji(tummyX, tummyY - 24, xrayScanner.tummyItem.pop, 24);
        }
        patient.happyTimer = 1.3;
        patient.wiggle = 0.85;
        spawnBurst(tummyX, tummyY, '#38e8ff', 12, 110);
        return;
      }

      // 0d. Dragging anywhere on the scanner window or its side handle moves the X-ray scanner!
      if (
        x >= sx - boxW * 0.5 - 26 &&
        x <= sx + boxW * 0.5 + 14 &&
        y >= sy - boxH * 0.5 - 10 &&
        y <= sy + boxH * 0.5 + 16
      ) {
        xrayScanner.dragging = true;
        xrayScanner.dragOffX = x - sx;
        xrayScanner.dragOffY = y - sy;
        return;
      }
    }

    // 0e. Interactive Magic Shot Flow (#1 Vial Fill, #2 Hold Plunger, #4 Star Band-Aid, #5 Mid-Air Squirt)!
    if (shotState.active) {
      // Clicking the wooden supply cabinet puts the syringe neatly back away
      const cab = layout.cabinet;
      if (x >= cab.x && x <= cab.x + cab.w && y >= cab.y && y <= cab.y + cab.h) {
        shotState.active = false;
        shotState.pushing = false;
        window.ClinicAudio.playBandageStick();
        return;
      }
      // Clicking Dr. Sparklehoof's Heart Pin while holding syringe comforts the patient -> Brave Patient (#3)!
      const docS0 = s * 2.26;
      const heartPinX0 = layout.doctorX + 36 * docS0;
      const heartPinY0 = layout.doctorHeadY + 76 * docS0;
      if (Math.hypot(x - heartPinX0, y - heartPinY0) < 34 * s) {
        shotState.brave = true;
        triggerPetAndSticker();
        window.ClinicAudio.playAnimalHappy();
        window.ClinicAudio.playSparkle();
        spawnBurst(heartPinX0, heartPinY0, '#ff6ba9', 14, 110);
        spawnFloatingEmoji(layout.patientX, layout.patientY - 88 * s, '😌💖', 26);
        return;
      }
      // Clicking the Magic Vial while holding syringe cycles potion color & fills immediately!
      const mv = layout.magicVial;
      if (Math.hypot(x - mv.x, y - mv.y) < 48 * s) {
        if (shotState.fill >= 0.95) {
          shotState.potionIdx = (shotState.potionIdx + 1) % SHOT_POTIONS.length;
        }
        shotState.fill = Math.min(1, shotState.fill + 0.35);
        const pot = SHOT_POTIONS[shotState.potionIdx];
        if (window.ClinicAudio.playVialFill) window.ClinicAudio.playVialFill();
        spawnBurst(mv.x, mv.y - 16 * s, pot.c3, 12, 110);
        return;
      }
      // Pressing & holding over the patient pushes the plunger smoothly (#2)!
      if (isPointOverPatient(x, y, 42)) {
        if (shotState.fill < 0.15) {
          // Empty syringe -> playful sparkle hint pointing to the glowing Magic Vial!
          window.ClinicAudio.playBoing();
          spawnBurst(mv.x, mv.y - 16 * s, '#ffd43b', 14, 120);
          spawnFloatingEmoji(mv.x, mv.y - 34 * s, '🧪✨', 26);
          return;
        }
        shotState.pushing = true;
        shotState.x = x;
        shotState.y = y;
        if (window.ClinicAudio.playVialFill) window.ClinicAudio.playVialFill();
        return;
      }
      // Clicking in mid-air with a filled syringe -> #5 Tiny Magic Squirt Test!
      if (shotState.fill > 0.15) {
        shotState.fill = Math.max(0.15, shotState.fill - 0.08);
        shotState.squirtAnim = 1.0;
        const pot = SHOT_POTIONS[shotState.potionIdx];
        if (window.ClinicAudio.playSyringeSquirt) window.ClinicAudio.playSyringeSquirt();
        else window.ClinicAudio.playSparkle();
        // Arc of rainbow sparkle droplets shooting out of needle tip!
        for (let i = 0; i < 14; i++) {
          const ang = -0.35 + (Math.random() - 0.5) * 0.45;
          const spd = 160 + Math.random() * 140;
          particles.push({
            x: x + 44,
            y: y - 16,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 60,
            r: 3.5 + Math.random() * 3,
            color: i % 3 === 0 ? pot.c1 : i % 3 === 1 ? pot.c3 : '#ffd43b',
            life: 0.65 + Math.random() * 0.25,
            maxLife: 0.9,
            gravity: 160,
          });
        }
        spawnFloatingEmoji(x + 56, y - 34, '✨💧', 22);
        return;
      }
    }

    // 0f. Tapping the glowing post-shot spot on the patient's arm pops a mini ⭐ Star Band-Aid (#4)!
    if (shotState.spot && !shotState.spot.bandaged) {
      const pScale0 = s * 1.97;
      const spX = layout.patientX + shotState.spot.ox * pScale0;
      const spY = layout.patientY + patient.hopOffset + shotState.spot.oy * pScale0;
      if (Math.hypot(x - spX, y - spY) < 30 * s) {
        shotState.spot.bandaged = true;
        window.ClinicAudio.playBandageStick();
        window.ClinicAudio.playSparkle();
        patient.happyTimer = 1.6;
        patient.wiggle = 0.85;
        spawnBurst(spX, spY, '#ffd43b', 16, 130);
        spawnFloatingEmoji(spX, spY - 26, '⭐💖', 26);
        return;
      }
    }

    // 1. Check popping floating balloons!
    for (let i = balloons.length - 1; i >= 0; i--) {
      const b = balloons[i];
      if (Math.hypot(x - b.x, y - b.y) < b.r + 12) {
        spawnBurst(b.x, b.y, b.color, 18, 170);
        spawnFloatingEmoji(b.x, b.y, '✨', 26);
        balloons.splice(i, 1);
        hooks.onBalloonPop();
        return;
      }
    }

    // 1b. Check clicking bouncing clinic toys (giant 96px toys with silly sounds)!
    for (let i = toys.length - 1; i >= 0; i--) {
      const toy = toys[i];
      if (Math.hypot(x - toy.x, y - toy.y) < 78) {
        toy.vy = -360 - Math.random() * 110;
        toy.vx = (Math.random() - 0.5) * 280;
        toy.life = 10;
        patient.happyTimer = 1.2;
        patient.wiggle = 0.7;
        if (window.ClinicAudio.playToySound) window.ClinicAudio.playToySound(toy.sound || 'squeak');
        else window.ClinicAudio.playSqueak();
        spawnBurst(toy.x, toy.y, toy.color || '#ffd43b', 12, 120);
        spawnFloatingEmoji(toy.x, toy.y - 28, toy.pop || '✨', 26);
        return;
      }
    }

    // 1c. Grabbing & swinging the Hanging Rope Bell (or clicking the waiting chairs) rings the bell!
    const bellTip = getBellTip(layout);
    if (
      Math.hypot(x - bellTip.x, y - bellTip.y) < 68 ||
      Math.hypot(x - bellTip.x, y - (bellTip.y + 34)) < 48
    ) {
      bellPhys.dragging = true;
      bellPhys.moved = false;
      bellPhys.swings = 0;
      bellPhys.lastSide = bellPhys.angle > 0.15 ? 1 : bellPhys.angle < -0.15 ? -1 : 0;
      bellPhys.calledThisGrab = false;
      return;
    }

    // 1e. Clicking one of the 3 Flavor Medicine Bottles on the exam table picks the medicine flavor!
    const fr = layout.flavorRack;
    const flavorKeys = ['strawberry', 'banana', 'blueberry'];
    for (let i = 0; i < flavorKeys.length; i++) {
      const bx = fr.x + (i - 1) * 40 * s;
      const by = fr.y;
      if (Math.hypot(x - bx, y - by) < 26 * s) {
        const key = flavorKeys[i];
        state.medicineFlavor = key;
        const fl = FLAVORS[key];
        window.ClinicAudio.playSparkle();
        spawnBurst(bx, by - 10, fl.color, 14, 110);
        spawnFloatingEmoji(bx, by - 26, `${fl.emoji}✨`, 24);
        return;
      }
    }

    // 1e-vial. Clicking the Magic Sparkle Vial on the counter cycles its glowing potion color!
    const mv0 = layout.magicVial;
    if (Math.hypot(x - mv0.x, y - mv0.y) < 42 * s) {
      shotState.potionIdx = (shotState.potionIdx + 1) % SHOT_POTIONS.length;
      const pot = SHOT_POTIONS[shotState.potionIdx];
      window.ClinicAudio.playSparkle();
      spawnBurst(mv0.x, mv0.y - 14 * s, pot.c3, 14, 115);
      spawnFloatingEmoji(mv0.x, mv0.y - 30 * s, '🧪✨', 22);
      return;
    }

    // 1f. Pick up the Folded Cozy Blanket on the counter to drag & wrap around the patient!
    const bs = layout.blanketSpot;
    if (!state.blanketOn && Math.hypot(x - bs.x, y - bs.y) < 52 * s) {
      blanketDrag.active = true;
      blanketDrag.fromPatient = false;
      blanketDrag.moved = false;
      blanketDrag.startX = x;
      blanketDrag.startY = y;
      blanketDrag.x = x;
      blanketDrag.y = y;
      blanketDrag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }

    // 1f-lolli. Pick up a Lollipop from the Treat Jar near Dr. Sparklehoof & drag to give to the patient!
    const lj = layout.lollipopJar;
    if (Math.hypot(x - lj.x, y - lj.y) < 44 * s) {
      lollipopDrag.active = true;
      lollipopDrag.x = x;
      lollipopDrag.y = y;
      lollipopDrag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }

    // 1f-tank. Holding down on the Floor Helium Balloon Tank inflates a balloon until released (or POP if too big)!
    const bt = layout.balloonTank;
    if (Math.hypot(x - bt.x, y - (bt.y - 6 * s)) < 46 * s) {
      const colors = ['#ff6ba9', '#38c8ff', '#ffd43b', '#4cd97b', '#b56bff', '#ff9f43'];
      balloonPump.active = true;
      balloonPump.r = 11;
      balloonPump.color = colors[Math.floor(Math.random() * colors.length)];
      balloonPump.hissTimer = 0;
      if (window.ClinicAudio.playMist) window.ClinicAudio.playMist();
      return;
    }

    // 1g. Clicking the Toy Chest (on top of the cabinet) pops out a surprise toy with a silly sound!
    const tc = layout.toyChest;
    if (Math.hypot(x - tc.x, y - tc.y) < 34 * (tc.s || s)) {
      let pickIdx = Math.floor(Math.random() * CLINIC_TOY_CATALOG.length);
      if (pickIdx === lastToyIdx) pickIdx = (pickIdx + 1) % CLINIC_TOY_CATALOG.length;
      lastToyIdx = pickIdx;
      const item = CLINIC_TOY_CATALOG[pickIdx];
      toys.push({
        x: tc.x + 14,
        y: tc.y - 22,
        vx: 250 + Math.random() * 230,
        vy: -440 - Math.random() * 120,
        emoji: item.emoji,
        sound: item.sound,
        color: item.color,
        pop: item.pop,
        rot: 0,
        vrot: (Math.random() - 0.5) * 12,
        life: 10,
      });
      if (toys.length > 5) toys.shift();
      if (window.ClinicAudio.playToySound) window.ClinicAudio.playToySound(item.sound);
      else window.ClinicAudio.playSqueak();
      patient.happyTimer = 1.5;
      patient.wiggle = 0.8;
      spawnBurst(tc.x, tc.y - 22, item.color, 16, 140);
      spawnFloatingEmoji(tc.x + 12, tc.y - 40, item.pop, 26);
      return;
    }

    // 1g-cab. Clinic Supply Drawers: Grab a tool from an open drawer OR click a drawer to slide it open/closed!
    if (drawerState.openIdx >= 0) {
      const openD = layout.cabinet.drawers[drawerState.openIdx];
      const slide = drawerState.anims[drawerState.openIdx];
      if (openD && slide > 0.4) {
        const trayRight = openD.trayX + openD.trayW * slide;
        if (x >= openD.trayX && x <= trayRight && y >= openD.trayY && y <= openD.trayY + openD.trayH) {
          const slotW = openD.trayW / openD.tools.length;
          const slotIdx = Math.max(0, Math.min(openD.tools.length - 1, Math.floor((x - openD.trayX) / slotW)));
          const toolId = openD.tools[slotIdx];
          if (toolId === 'shot') {
            shotState.active = true;
            shotState.x = x;
            shotState.y = y;
            shotState.fill = 0;
            shotState.pushing = false;
            drawerState.openIdx = -1;
            window.ClinicAudio.playSparkle();
            return;
          }
          wallDiag.draggingTool = toolId;
          wallDiag.dragX = x;
          wallDiag.dragY = y;
          wallDiag.overPatient = isPointOverPatient(x, y, 48);
          drawerState.openIdx = -1;
          window.ClinicAudio.playSparkle();
          return;
        }
      }
    }
    for (const dr of layout.cabinet.drawers) {
      if (x >= dr.x && x <= dr.x + dr.w && y >= dr.y && y <= dr.y + dr.h) {
        drawerState.openIdx = drawerState.openIdx === dr.idx ? -1 : dr.idx;
        window.ClinicAudio.playBandageStick();
        return;
      }
    }

    // 1g0. Wall-Mounted Diagnostic Station (Temp Gauge, Ear Otoscope, Eye Light & Nitrile Gloves!)
    const du = layout.diagUnit;
    // Click Nitrile Gloves Box to pull on a fresh clean pair of gloves AND launch a giant flying nitrile glove!
    if (Math.hypot(x - du.gloveX, y - du.gloveY) < 46) {
      wallDiag.glovePullAnim = 1.0;
      const order = ['sky', 'teal', 'purple', 'pink'];
      const gloveHex = { sky: '#38b6ff', teal: '#2ec4b6', purple: '#9d3dff', pink: '#ff5ca8' };
      const curIdx = order.indexOf(doctorOutfit.gloves);
      const nextGlove = order[(curIdx + 1) % order.length];
      doctorOutfit.gloves = nextGlove;
      const gColor = gloveHex[nextGlove] || '#38b6ff';
      toys.push({
        x: du.gloveX,
        y: du.gloveY - 24,
        vx: (Math.random() < 0.5 ? 1 : -1) * (160 + Math.random() * 190),
        vy: -460 - Math.random() * 110,
        kind: 'glove',
        emoji: '🧤',
        sound: 'squeak',
        color: gColor,
        pop: '🧤✨',
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 11,
        life: 10,
      });
      if (toys.length > 6) toys.shift();
      if (hooks.onDoctorOutfitChange) hooks.onDoctorOutfitChange({ ...doctorOutfit });
      window.ClinicAudio.playBandageStick();
      window.ClinicAudio.playBoing();
      spawnBurst(du.gloveX, du.gloveY - 12, gColor, 16, 130);
      spawnFloatingEmoji(du.gloveX, du.gloveY - 30, '🧤✨', 24);
      return;
    }
    // Grab Wall Ear Otoscope
    if (Math.hypot(x - du.otoX, y - du.otoY) < 36) {
      wallDiag.draggingTool = 'otoscope';
      wallDiag.dragX = x;
      wallDiag.dragY = y;
      wallDiag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }
    // Grab Wall Eye Inspection Scope
    if (Math.hypot(x - du.eyeX, y - du.eyeY) < 36) {
      wallDiag.draggingTool = 'eyelight';
      wallDiag.dragX = x;
      wallDiag.dragY = y;
      wallDiag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }
    // Grab OR Detach Wall O2 Pulse Oximeter Clip (click clip to grab, or click main SpO2 unit to detach!)
    const o2u = layout.o2Unit;
    if (
      state.vitals.o2Attached &&
      x >= o2u.x && x <= o2u.x + o2u.w && y >= o2u.y && y <= o2u.y + o2u.h
    ) {
      state.vitals.o2Attached = false;
      window.ClinicAudio.playPop();
      spawnBurst(o2u.clipX, o2u.clipY, '#38bdf8', 10, 90);
      return;
    }
    if (!state.vitals.o2Attached && Math.hypot(x - o2u.clipX, y - o2u.clipY) < 46) {
      wallDiag.draggingTool = 'o2';
      wallDiag.dragX = x;
      wallDiag.dragY = y;
      wallDiag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }

    // 1g1. Wall-Mounted ECG Machine: Grab Hanging Electrodes OR Click Main ECG Unit to Detach!
    const ecgu = layout.ecgUnit;
    if (
      state.vitals.ecgAttached &&
      x >= ecgu.x && x <= ecgu.x + ecgu.w && y >= ecgu.y && y <= ecgu.y + ecgu.h
    ) {
      state.vitals.ecgAttached = false;
      window.ClinicAudio.playPop();
      spawnBurst(ecgu.leadsX, ecgu.leadsY, '#4ade80', 10, 90);
      return;
    }
    if (!state.vitals.ecgAttached && Math.hypot(x - ecgu.leadsX, y - ecgu.leadsY) < 50) {
      ecgDrag.active = true;
      ecgDrag.x = x;
      ecgDrag.y = y;
      ecgDrag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }

    // 1g2. Wall-Mounted BP Unit: Squeeze Bulb, Grab Hanging Cuff, OR Click Main BP Unit to Detach!
    const bpu = layout.bpUnit;
    if (
      bpUnitState.cuffAttached &&
      x >= bpu.x && x <= bpu.x + bpu.w && y >= bpu.y && y <= bpu.y + bpu.h
    ) {
      bpUnitState.cuffAttached = false;
      bpUnitState.pressure = 0;
      bpUnitState.deflatingAfterDone = false;
      window.ClinicAudio.playPop();
      spawnBurst(bpu.cuffX, bpu.cuffY, '#8b5cf6', 10, 90);
      return;
    }
    // Squeeze the hanging rubber bulb!
    if (Math.hypot(x - bpu.bulbX, y - bpu.bulbY) < 42) {
      bpUnitState.bulbSquish = 1.0;
      window.ClinicAudio.playBpPump();
      if (bpUnitState.cuffAttached || state.vitals.bpTaken) {
        bpUnitState.cuffAttached = true;
        bpUnitState.pressure = Math.min(168, bpUnitState.pressure + 42);
        bpPumpAnim = 0.8;
        spawnBurst(bpu.bulbX, bpu.bulbY - 8, '#c4b5fd', 8, 85);
        if (bpUnitState.pressure >= 135 && !bpUnitState.completed) {
          bpUnitState.completed = true;
          bpUnitState.deflatingAfterDone = true;
          state.vitals.bpTaken = true;
          hooks.onEnvToolUse('bp');
        }
      } else {
        // Gentle puff even when cuff isn't attached yet + hint to grab cuff!
        bpUnitState.pressure = Math.min(60, bpUnitState.pressure + 20);
        spawnFloatingEmoji(bpu.cuffX, bpu.cuffY - 22, '👈💪', 20);
      }
      return;
    }
    // Grab the hanging purple BP cuff off the wall hook!
    if (!bpUnitState.cuffAttached && Math.hypot(x - bpu.cuffX, y - bpu.cuffY) < 38) {
      bpUnitState.draggingCuff = true;
      bpUnitState.dragX = x;
      bpUnitState.dragY = y;
      bpUnitState.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }

    // 2. Clicking the Digital Weigh Scale on the exam table weighs the patient!
    if (Math.abs(x - layout.scaleX) < 56 * s && Math.abs(y - (layout.tableY + 18)) < 38 * s) {
      hooks.onEnvToolUse('scale');
      return;
    }

    // 3. Clicking the Wall Height Chart (Stadiometer) measures height!
    if (
      Math.abs(x - layout.heightChartX) < 34 * s &&
      y > layout.tableY - 325 * s &&
      y < layout.tableY - 10
    ) {
      hooks.onEnvToolUse('height');
      return;
    }

    // 3b. Clicking the Wall-Mounted X-Ray Lightbox toggles X-Ray Mode!
    const xb = layout.xrayWallBox;
    if (x >= xb.x - 6 && x <= xb.x + xb.w + 6 && y >= xb.y - 6 && y <= xb.y + xb.h + 6) {
      if (hooks.onToggleXray) {
        hooks.onToggleXray();
      } else {
        state.xrayOn = !state.xrayOn;
        window.ClinicAudio.playXrayHum();
      }
      spawnBurst(xb.x + xb.w * 0.5, xb.y + xb.h * 0.5, '#38e8ff', 14, 120);
      return;
    }

    // 4. Clicking Dr. Sparklehoof's Pocket Thermometer, Stethoscope, or Jacket Heart Pin!
    const docS = s * 2.26;
    const heartPinX = layout.doctorX + 36 * docS;
    const heartPinY = layout.doctorHeadY + 76 * docS;
    if (Math.hypot(x - heartPinX, y - heartPinY) < 34 * s) {
      shotState.brave = true;
      triggerPetAndSticker();
      window.ClinicAudio.playAnimalHappy();
      window.ClinicAudio.playSparkle();
      spawnBurst(heartPinX, heartPinY, '#ff6ba9', 12, 100);
      return;
    }
    const pocketThermX = layout.doctorX - 35 * docS;
    const pocketThermY = layout.doctorHeadY + 76 * docS;
    if (Math.hypot(x - pocketThermX, y - pocketThermY) < 38 * s) {
      wallDiag.draggingTool = 'thermometer';
      wallDiag.dragX = x;
      wallDiag.dragY = y;
      wallDiag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }
    const stethX = layout.doctorX + 16 * docS;
    const stethY = layout.doctorHeadY + 104 * docS;
    if (Math.hypot(x - stethX, y - stethY) < 42 * s) {
      wallDiag.draggingTool = 'stethoscope';
      wallDiag.dragX = x;
      wallDiag.dragY = y;
      wallDiag.overPatient = isPointOverPatient(x, y, 48);
      window.ClinicAudio.playSparkle();
      return;
    }

    // 4a. Direct In-World Doctor Dress-Up: Click Hat -> cycle hat, Click Eyes -> cycle glasses, Click Jacket -> cycle coat color!
    const docLx = (x - layout.doctorX) / docS;
    const docLy = (y - layout.doctorHeadY) / docS;
    if (Math.abs(docLx) < 54 && docLy > -94 && docLy < -22) {
      const hats = ['mirror', 'nurse', 'crown', 'flowers', 'bow', 'none'];
      doctorOutfit.hat = hats[(hats.indexOf(doctorOutfit.hat) + 1) % hats.length];
      unicorn.mood = 'happy';
      unicorn.moodTimer = 1.0;
      window.ClinicAudio.playSparkle();
      spawnBurst(layout.doctorX, layout.doctorHeadY - 48 * docS, '#ffd43b', 16, 130);
      if (hooks.onDoctorOutfitChange) hooks.onDoctorOutfitChange({ ...doctorOutfit });
      return;
    }
    if (Math.abs(docLx) < 46 && docLy >= -22 && docLy <= 20) {
      const glasses = ['round', 'stars', 'hearts', 'none'];
      doctorOutfit.glasses = glasses[(glasses.indexOf(doctorOutfit.glasses) + 1) % glasses.length];
      unicorn.mood = 'happy';
      unicorn.moodTimer = 1.0;
      window.ClinicAudio.playSparkle();
      spawnBurst(layout.doctorX, layout.doctorHeadY - 4 * docS, '#38bdf8', 14, 120);
      if (hooks.onDoctorOutfitChange) hooks.onDoctorOutfitChange({ ...doctorOutfit });
      return;
    }
    if (Math.abs(docLx) < 62 && docLy > 40 && y < layout.tableY) {
      const coats = ['white', 'pink', 'purple', 'mint', 'sky'];
      doctorOutfit.coat = coats[(coats.indexOf(doctorOutfit.coat) + 1) % coats.length];
      unicorn.mood = 'happy';
      unicorn.moodTimer = 1.0;
      window.ClinicAudio.playSparkle();
      spawnBurst(x, y, '#ff85c0', 16, 130);
      if (hooks.onDoctorOutfitChange) hooks.onDoctorOutfitChange({ ...doctorOutfit });
      return;
    }

    // 4b. Clicking the Wall Coat Rack (or the shoes underneath it) puts all removed clothes back on!
    const hasRemovedClothes =
      (state.clothing.hasHat && !state.clothing.hatOn) ||
      !state.clothing.shirtOn ||
      !state.clothing.pantsOn ||
      !state.clothing.socksOn ||
      !state.clothing.shoesOn;
    const rack = layout.coatRack;
    if (
      hasRemovedClothes &&
      Math.abs(x - rack.x) < rack.w * 0.58 &&
      y > rack.y - 24 &&
      y < layout.tableY - 8
    ) {
      state.clothing.hatOn = state.clothing.hasHat;
      state.clothing.shirtOn = true;
      state.clothing.pantsOn = true;
      state.clothing.socksOn = true;
      state.clothing.shoesOn = true;
      window.ClinicAudio.playSparkle();
      spawnBurst(layout.patientX, layout.patientY + 20, '#ffd43b', 14, 110);
      return;
    }

    // 4c. Clicking attached Probes (O2 clip, BP cuff, ECG pads) OR Clothing on the patient removes them!
    if (isPointOverPatient(x, y, 16) && !patient.walkOff) {
      const pScale = s * 1.97;
      const rx = (x - layout.patientX) / pScale;
      const ry = (y - layout.patientY) / pScale;

      // Attached O2 Paw Clip -> click to remove!
      if (state.vitals.o2Attached && Math.hypot(rx - (-48), ry - 34) < 22) {
        state.vitals.o2Attached = false;
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.45, targetX: x, targetY: y };
        spawnBurst(x, y, '#38bdf8', 10, 90);
        return;
      }
      // Attached Purple BP Cuff -> click to remove!
      if (bpUnitState.cuffAttached && Math.hypot(rx - (-40), ry - 29) < 22) {
        bpUnitState.cuffAttached = false;
        bpUnitState.pressure = 0;
        bpUnitState.deflatingAfterDone = false;
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.45, targetX: x, targetY: y };
        spawnBurst(x, y, '#8b5cf6', 10, 90);
        return;
      }
      // Attached 3 Colored ECG Chest Electrodes -> click to remove!
      if (state.vitals.ecgAttached && Math.hypot(rx, ry - 24) < 26) {
        state.vitals.ecgAttached = false;
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.45, targetX: x, targetY: y };
        spawnBurst(x, y, '#4ade80', 10, 90);
        return;
      }

      // Cozy Blanket wrapped on patient -> tap or drag off to remove & refold back on counter!
      if (state.blanketOn && Math.abs(rx) < 58 && ry > -6 && ry < 78) {
        state.blanketOn = false;
        blanketDrag.active = true;
        blanketDrag.fromPatient = true;
        blanketDrag.moved = false;
        blanketDrag.startX = x;
        blanketDrag.startY = y;
        blanketDrag.x = x;
        blanketDrag.y = y;
        blanketDrag.overPatient = true;
        window.ClinicAudio.playPop();
        return;
      }

      // Hat (top of head)
      if (state.clothing.hasHat && state.clothing.hatOn && Math.abs(rx) < 42 && ry < -56 && ry > -108) {
        state.clothing.hatOn = false;
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.55, targetX: x, targetY: y };
        spawnBurst(x, y, '#ffd43b', 10, 95);
        return;
      }
      // Shoes -> Socks (bottom feet)
      if ((state.clothing.shoesOn || state.clothing.socksOn) && Math.abs(rx) < 48 && ry > 52 && ry < 92) {
        if (state.clothing.shoesOn) {
          state.clothing.shoesOn = false;
        } else {
          state.clothing.socksOn = false;
        }
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.55, targetX: x, targetY: y };
        spawnBurst(x, y, '#38bdf8', 10, 95);
        return;
      }
      // Pants (lower torso)
      if (state.clothing.pantsOn && Math.abs(rx) < 48 && ry >= 32 && ry <= 58) {
        state.clothing.pantsOn = false;
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.55, targetX: x, targetY: y };
        spawnBurst(x, y, '#60a5fa', 10, 95);
        return;
      }
      // Shirt (upper torso)
      if (state.clothing.shirtOn && Math.abs(rx) < 48 && ry >= 2 && ry < 32) {
        state.clothing.shirtOn = false;
        window.ClinicAudio.playPop();
        toolAnim = { toolId: 'pet', timer: 0, duration: 0.55, targetX: x, targetY: y };
        spawnBurst(x, y, '#ff85b5', 10, 95);
        return;
      }

      // 5. Otherwise clicking the animal patient pets them!
      hooks.onPetAnimal();
    }
  }

  function setDoctorOutfit(next, withSparkles = false) {
    if (!next) return;
    if (next.hat) doctorOutfit.hat = next.hat;
    if (next.glasses) doctorOutfit.glasses = next.glasses;
    if (next.coat) doctorOutfit.coat = next.coat;
    if (next.gloves) doctorOutfit.gloves = next.gloves;
    if (withSparkles && canvas) {
      const layout = getLayout();
      unicorn.mood = 'celebrate';
      unicorn.moodTimer = 0.9;
      spawnBurst(layout.doctorX, layout.doctorHeadY - 12, '#ff7eb8', 18, 140);
      spawnFloatingEmoji(layout.doctorX, layout.doctorHeadY - 78, '✨👑', 26);
    }
  }

  function setPatientState(next) {
    const animalChanged = next.animalId && next.animalId !== state.animalId;
    if (next.animalId !== undefined) state.animalId = next.animalId;
    if (next.ailments !== undefined) state.ailments = new Set(next.ailments);
    if (next.hasCast !== undefined) state.hasCast = Boolean(next.hasCast);
    if (next.castColor !== undefined) state.castColor = next.castColor;
    if (next.xrayOn !== undefined) {
      const wasOn = state.xrayOn;
      state.xrayOn = Boolean(next.xrayOn);
      if (state.xrayOn && !wasOn) {
        const layout = getLayout();
        xrayScanner.x = layout.patientX;
        xrayScanner.y = layout.patientY;
        xrayScanner.initialized = true;
      }
      if (!state.xrayOn) {
        xrayScanner.dragging = false;
      }
    }
    if (next.healed !== undefined) state.healed = Boolean(next.healed);
    if (next.nextAnimals !== undefined) state.nextAnimals = next.nextAnimals;
    if (next.resetDecorations) {
      cancelInteraction();
      balloons = [];
      toys = [];
      particles = [];
      floatingEmojis = [];
      wallDiag.tipClean = true;
      const outfit = ANIMAL_OUTFITS[state.animalId] || ANIMAL_OUTFITS.puppy;
      state.appliedBandages = [];
      state.stickers = [];
      state.blanketOn = false;
      state.clothing = {
        hasHat: Boolean(outfit.hat),
        hatOn: Boolean(outfit.hat),
        shirtOn: true,
        pantsOn: true,
        socksOn: true,
        shoesOn: true,
      };
      state.castDoodle = '💖';
      state.castStyleIdx = 0;
      state.vitals = {
        weighed: false,
        measuredHeight: false,
        tempTaken: false,
        bpTaken: false,
        ecgAttached: false,
        o2Attached: false,
        earsChecked: false,
        eyesChecked: false,
      };
      scaleAnim = 0;
      heightBarAnim = 0;
      bpPumpAnim = 0;
      reflexKickAnim = 0;
      nebulizerAnim = 0;
      sparkleGrinAnim = 0;
      blanketDrag.active = false;
      lollipopDrag.active = false;
      ecgDrag.active = false;
      xrayScanner.dragging = false;
      xrayScanner.ateLollipop = false;
      xrayScanner.tummyWiggle = 0;
      xrayScanner.tummyItem = TUMMY_SURPRISES[Math.floor(Math.random() * TUMMY_SURPRISES.length)];
      shotState.active = false;
      shotState.pushing = false;
      shotState.fill = 0;
      shotState.brave = false;
      shotState.waveAnim = 0;
      shotState.spot = null;
      bpUnitState.draggingCuff = false;
      bpUnitState.cuffAttached = false;
      bpUnitState.pressure = 0;
      bpUnitState.bulbSquish = 0;
      bpUnitState.completed = false;
      bpUnitState.deflatingAfterDone = false;
      examLight = null;
      toolAnim = null;
    }
    if (animalChanged || next.animateEnter) {
      patient.enterAnim = 0;
      patient.happyTimer = 0;
      patient.wiggle = 0.5;
      patient.walkOff = null;
    }
    if (next.resetDecorations) {
      patient.walkOff = null;
    }
  }

  function detachWallLeads() {
    state.vitals.ecgAttached = false;
    state.vitals.o2Attached = false;
    bpUnitState.cuffAttached = false;
    bpUnitState.draggingCuff = false;
    bpUnitState.pressure = 0;
    bpUnitState.deflatingAfterDone = false;
    ecgDrag.active = false;
  }

  function startWalkOff(onDone) {
    if (patient.walkOff) return;
    cancelInteraction();
    shotState.active = false;
    detachWallLeads();
    // Put clothes, shoes & socks neatly back on to trot out!
    state.clothing.hatOn = state.clothing.hasHat;
    state.clothing.shirtOn = true;
    state.clothing.pantsOn = true;
    state.clothing.socksOn = true;
    state.clothing.shoesOn = true;
    patient.walkOff = {
      offsetX: 0,
      stepPhase: 0,
      sparkleTimer: 0,
      onDone: typeof onDone === 'function' ? onDone : null,
    };
  }

  function triggerToolEffect(toolId, opts = {}) {
    const layout = getLayout();
    const s = layout.scale;
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];
    let tx = layout.patientX;
    let ty = layout.patientY - 10 * s;

    if (toolId === 'thermometer') {
      tx = layout.patientX - 10 * s;
      ty = layout.patientY - 24 * s;
      patient.mouthOpenTimer = 0.9;
      state.vitals.tempTaken = true;
    } else if (toolId === 'medicine') {
      tx = layout.patientX - 10 * s;
      ty = layout.patientY - 24 * s;
      patient.mouthOpenTimer = 0.9;
    } else if (toolId === 'bp') {
      tx = layout.patientX - 44 * s;
      ty = layout.patientY + 28 * s;
      state.vitals.bpTaken = true;
      bpUnitState.cuffAttached = true;
      bpUnitState.completed = true;
      bpUnitState.pressure = Math.max(bpUnitState.pressure, 145);
      bpUnitState.deflatingAfterDone = true;
      bpPumpAnim = 1.0;
    } else if (toolId === 'reflex') {
      tx = layout.patientX + 26 * s;
      ty = layout.patientY + 68 * s;
      reflexKickAnim = 1.0;
    } else if (toolId === 'tweezers') {
      tx = layout.patientX - 30 * s;
      ty = layout.patientY - 16 * s;
    } else if (toolId === 'toothbrush') {
      tx = layout.patientX;
      ty = layout.patientY - 14 * s;
      patient.mouthOpenTimer = 1.0;
      sparkleGrinAnim = 1.0;
    } else if (toolId === 'nebulizer') {
      tx = layout.patientX;
      ty = layout.patientY - 18 * s;
      nebulizerAnim = 1.0;
    } else if (toolId === 'castart') {
      tx = layout.patientX + 44 * s;
      ty = layout.patientY + 24 * s;
      state.hasCast = true;
      const styles = [
        { color: '#ff99cc', doodle: '⭐' },
        { color: '#b599ff', doodle: '🌈' },
        { color: '#ffe066', doodle: '🐾' },
        { color: '#99f5b2', doodle: '🦄' },
        { color: '#7ce8ff', doodle: '💖' },
      ];
      const pick = styles[state.castStyleIdx % styles.length];
      state.castStyleIdx += 1;
      state.castColor = pick.color;
      state.castDoodle = pick.doodle;
    } else if (toolId === 'ecg') {
      tx = layout.patientX;
      ty = layout.patientY + 26 * s;
      state.vitals.ecgAttached = true;
    } else if (toolId === 'o2') {
      tx = layout.patientX - 44 * s;
      ty = layout.patientY + 34 * s;
      state.vitals.o2Attached = true;
    } else if (toolId === 'otoscope') {
      tx = layout.patientX - 32 * s;
      ty = layout.patientY - 62 * s;
      state.vitals.earsChecked = true;
      examLight = { type: 'ear', timer: 0, duration: 1.0 };
    } else if (toolId === 'eyelight') {
      tx = layout.patientX - 16 * s;
      ty = layout.patientY - 40 * s;
      state.vitals.eyesChecked = true;
      eyeChartGlow = 1.0;
      examLight = { type: 'eye', timer: 0, duration: 1.0 };
    } else if (toolId === 'scale') {
      detachWallLeads();
      state.clothing.shoesOn = false;
      state.clothing.socksOn = false;
      tx = layout.scaleX;
      ty = layout.tableY - 24 * s;
      state.vitals.weighed = true;
      scaleAnim = 1.0;
    } else if (toolId === 'height') {
      tx = layout.patientX;
      ty = layout.patientY - 82 * s;
      state.vitals.measuredHeight = true;
      heightBarAnim = 1.0;
    } else if (toolId === 'icepack') {
      tx = layout.patientX + 8 * s;
      ty = layout.patientY - 82 * s;
    } else if (toolId === 'drops') {
      tx = layout.patientX - 18 * s;
      ty = layout.patientY - 52 * s;
    } else if (toolId === 'cast') {
      tx = layout.patientX + 44 * s;
      ty = layout.patientY + 24 * s;
    } else if (toolId === 'bandage') {
      tx = layout.patientX - 30 * s;
      ty = layout.patientY - 22 * s;
      const bandColors = ['#ff85b5', '#7ce8ff', '#ffd43b', '#a3f0a3', '#c59bff'];
      const idx = state.appliedBandages.length;
      const presets = [
        { ox: -28, oy: -24, rot: -0.25 },
        { ox: 26, oy: 12, rot: 0.22 },
        { ox: -22, oy: 24, rot: 0.15 },
        { ox: 18, oy: -48, rot: -0.18 },
      ];
      const spot = presets[idx % presets.length];
      if (state.appliedBandages.length < 4) {
        state.appliedBandages.push({
          ox: spot.ox,
          oy: spot.oy,
          rot: spot.rot,
          color: bandColors[idx % bandColors.length],
        });
      }
    } else if (toolId === 'stethoscope') {
      tx = layout.patientX;
      ty = layout.patientY + 12 * s;
    } else if (toolId === 'shot') {
      tx = layout.patientX - 38 * s;
      ty = layout.patientY + 16 * s;
    }

    toolAnim = {
      toolId,
      timer: 0,
      duration: 0.95,
      targetX: tx,
      targetY: ty,
    };

    unicorn.mood = 'treating';
    unicorn.moodTimer = 1.0;
    patient.happyTimer = 1.1;
    patient.wiggle = 0.8;

    const tool = window.ClinicData.TOOL_MAP[toolId];
    const flavor = FLAVORS[state.medicineFlavor] || FLAVORS.strawberry;
    const col = toolId === 'medicine' ? flavor.color : tool ? tool.color : '#ff6ba9';
    spawnBurst(tx, ty, col, 18, 130);
    if (toolId === 'stethoscope') {
      spawnFloatingEmoji(tx, ty - 25, '💓', 28);
      spawnFloatingEmoji(tx + 24, ty - 45, '🎵', 22);
    } else if (toolId === 'thermometer') {
      spawnFloatingEmoji(tx, ty - 34, `🌡️ ${animal.tempHealthy}`, 22);
    } else if (toolId === 'bp') {
      spawnFloatingEmoji(tx, ty - 34, `💪 ${animal.bp}`, 22);
    } else if (toolId === 'reflex') {
      spawnFloatingEmoji(tx, ty - 28, '⚡🐾', 26);
    } else if (toolId === 'tweezers') {
      spawnFloatingEmoji(tx, ty - 28, '🌵✨', 26);
    } else if (toolId === 'toothbrush') {
      spawnFloatingEmoji(tx, ty - 32, '😁✨', 28);
    } else if (toolId === 'nebulizer') {
      spawnFloatingEmoji(tx, ty - 32, '🫧🌿✨', 26);
    } else if (toolId === 'castart') {
      spawnFloatingEmoji(tx, ty - 30, `🎨${state.castDoodle}`, 28);
    } else if (toolId === 'ecg') {
      spawnFloatingEmoji(tx, ty - 34, `📈 ❤️ ${animal.bpm}`, 22);
    } else if (toolId === 'o2') {
      spawnFloatingEmoji(tx, ty - 34, `🫧 O₂ ${animal.o2}%`, 22);
    } else if (toolId === 'scale') {
      spawnFloatingEmoji(layout.scaleX, layout.tableY - 52, `⚖️ ${animal.weight}`, 22);
    } else if (toolId === 'height') {
      spawnFloatingEmoji(layout.patientX, layout.patientY - 102 * s, `📏 ${animal.height}`, 22);
    } else if (toolId === 'otoscope') {
      spawnFloatingEmoji(tx, ty - 28, '👂✨', 26);
    } else if (toolId === 'eyelight') {
      spawnFloatingEmoji(tx, ty - 28, '👁️✨', 26);
    } else if (toolId === 'icepack') {
      spawnFloatingEmoji(tx, ty - 20, '❄️', 26);
    } else if (toolId === 'shot') {
      spawnFloatingEmoji(tx, ty - 25, '✨🌈', 26);
    } else if (toolId === 'medicine') {
      spawnFloatingEmoji(tx, ty - 25, `${flavor.emoji}✨`, 26);
    } else if (toolId === 'cast') {
      spawnFloatingEmoji(tx, ty - 25, '🦴💖', 26);
    } else if (toolId === 'bandage') {
      spawnFloatingEmoji(tx, ty - 25, '🩹⭐', 26);
    } else {
      spawnFloatingEmoji(tx, ty - 25, '✨💖', 26);
    }

    if (opts.healedNow) {
      triggerHealCelebration();
    }
  }

  function triggerTreat() {
    const layout = getLayout();
    const s = layout.scale;
    const tx = layout.patientX - 8 * s;
    const ty = layout.patientY - 22 * s;
    toolAnim = {
      toolId: 'lollipop',
      timer: 0,
      duration: 0.95,
      targetX: tx,
      targetY: ty,
    };
    patient.mouthOpenTimer = 0.85;
    xrayScanner.ateLollipop = true;
    shotState.brave = true;
    patient.happyTimer = 1.8;
    patient.wiggle = 1.0;
    unicorn.mood = 'celebrate';
    unicorn.moodTimer = 1.2;
    spawnBurst(tx, ty, '#ff6ba9', 20, 150);
    spawnFloatingEmoji(tx, ty - 34, '🍭', 28);
    spawnFloatingEmoji(tx + 26, ty - 48, '💖', 24);
  }

  function triggerPetAndSticker() {
    const layout = getLayout();
    const s = layout.scale;
    const tx = layout.patientX;
    const ty = layout.patientY - 56 * s;
    toolAnim = {
      toolId: 'pet',
      timer: 0,
      duration: 0.75,
      targetX: tx,
      targetY: ty,
    };
    patient.happyTimer = 1.8;
    patient.wiggle = 1.0;
    unicorn.mood = 'celebrate';
    unicorn.moodTimer = 1.0;

    if (state.stickers.length < 4) {
      const spots = [
        { ox: 28, oy: -52, emoji: '⭐' },
        { ox: -34, oy: -48, emoji: '💖' },
        { ox: 34, oy: -12, emoji: '🌈' },
        { ox: 0, oy: 24, emoji: '🏆' },
      ];
      state.stickers.push(spots[state.stickers.length]);
    }
    spawnBurst(tx, ty, '#ffd43b', 16, 130);
    spawnFloatingEmoji(tx, ty - 24, '💖', 28);
    spawnFloatingEmoji(tx - 24, ty - 38, '⭐', 22);
  }

  function spawnBalloon(originX, originY, customR, customColor) {
    const layout = getLayout();
    const colors = ['#ff6ba9', '#38c8ff', '#ffd43b', '#4cd97b', '#b56bff', '#ff9f43'];
    const hasOrigin = originX !== undefined && originY !== undefined;
    balloons.push({
      x: hasOrigin ? originX : layout.patientX + (Math.random() - 0.5) * 140,
      y: hasOrigin ? originY : layout.tableY - 20,
      vx: hasOrigin ? -26 - Math.random() * 28 : (Math.random() - 0.5) * 28,
      vy: -65 - Math.random() * 35,
      r: customR !== undefined ? customR : 29 + Math.random() * 7,
      color: customColor || colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2,
      life: 16,
    });
    if (balloons.length > 10) balloons.shift();
  }

  function triggerHealCelebration() {
    const layout = getLayout();
    unicorn.mood = 'celebrate';
    unicorn.moodTimer = 2.6;
    patient.happyTimer = 3.2;
    patient.wiggle = 1.4;

    const confettiColors = ['#ff6ba9', '#ffd43b', '#4cd97b', '#38c8ff', '#a855f7', '#ff9f43'];
    for (let i = 0; i < 65; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 240;
      particles.push({
        x: layout.patientX + (Math.random() - 0.5) * 60,
        y: layout.patientY - 30,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        r: 4 + Math.random() * 5,
        color: confettiColors[i % confettiColors.length],
        life: 1.5 + Math.random() * 1.1,
        maxLife: 2.5,
        gravity: 230,
        shape: i % 3 === 0 ? 'rect' : 'circle',
      });
    }

    ['💖', '⭐', '🌈', '✨', '🎉'].forEach((em, idx) => {
      spawnFloatingEmoji(
        layout.patientX + (idx - 2) * 34,
        layout.patientY - 60 - (idx % 2) * 24,
        em,
        30
      );
    });
    spawnBalloon();
    spawnBalloon();
  }

  function spawnBurst(x, y, color, count = 16, speed = 130) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = speed * (0.4 + Math.random() * 0.75);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 3 + Math.random() * 4.5,
        color,
        life: 0.7 + Math.random() * 0.55,
        maxLife: 1.25,
        gravity: 160,
        shape: 'circle',
      });
    }
  }

  function spawnFloatingEmoji(x, y, emoji, size = 26) {
    floatingEmojis.push({
      x,
      y,
      vy: -48 - Math.random() * 22,
      emoji,
      size,
      life: 1.3,
      maxLife: 1.3,
    });
  }

  function update(dt) {
    time += dt;
    const layout = getLayout();

    // Clouds drift
    for (const c of clouds) {
      c.x += c.spd * dt;
      if (c.x > 1.15) c.x = -0.18;
    }

    // Occasional cute birds flying across the panoramic window!
    birdSpawnTimer -= dt;
    if (birdSpawnTimer <= 0) {
      birdSpawnTimer = 3.2 + Math.random() * 4.2;
      const dir = Math.random() < 0.6 ? 1 : -1;
      const count = Math.random() < 0.45 ? 2 : 1;
      const birdColors = ['#ff6b9d', '#ffb703', '#38bdf8', '#a855f7', '#fb7185'];
      for (let i = 0; i < count; i++) {
        windowBirds.push({
          x: dir === 1 ? -0.08 - i * 0.09 : 1.08 + i * 0.09,
          y: 0.18 + Math.random() * 0.42,
          vx: dir * (0.11 + Math.random() * 0.05),
          color: birdColors[Math.floor(Math.random() * birdColors.length)],
          dir,
          phase: Math.random() * Math.PI * 2,
          size: 0.85 + Math.random() * 0.3,
        });
      }
    }
    for (let i = windowBirds.length - 1; i >= 0; i--) {
      const b = windowBirds[i];
      b.x += b.vx * dt;
      b.phase += dt * 11;
      if (b.x < -0.25 || b.x > 1.25) windowBirds.splice(i, 1);
    }

    // Unicorn blinking & mood
    unicorn.blinkTimer -= dt;
    if (unicorn.blinkTimer < -0.14) {
      unicorn.blinkTimer = 2.4 + Math.random() * 2.6;
    }
    if (unicorn.moodTimer > 0) {
      unicorn.moodTimer = Math.max(0, unicorn.moodTimer - dt);
      if (unicorn.moodTimer === 0) unicorn.mood = 'happy';
    }
    unicorn.hopOffset = unicorn.mood === 'celebrate' ? -Math.abs(Math.sin(time * 9)) * 14 : 0;

    // Patient animations
    patient.blinkTimer -= dt;
    if (patient.blinkTimer < -0.14) {
      patient.blinkTimer = 2.0 + Math.random() * 2.5;
    }
    if (patient.enterAnim < 1) {
      patient.enterAnim = Math.min(1, patient.enterAnim + dt * 1.15);
    }
    if (patient.happyTimer > 0) {
      patient.happyTimer = Math.max(0, patient.happyTimer - dt);
    }
    if (patient.mouthOpenTimer > 0) {
      patient.mouthOpenTimer = Math.max(0, patient.mouthOpenTimer - dt);
    }
    if (patient.wiggle > 0) {
      patient.wiggle = Math.max(0, patient.wiggle - dt * 1.6);
    }
    patient.hopOffset = (state.healed || patient.happyTimer > 0)
      ? -Math.abs(Math.sin(time * 7.5)) * (state.healed ? 12 : 8)
      : 0;

    // Happy walk-off animation when the patient feels all better!
    if (patient.walkOff) {
      const wo = patient.walkOff;
      wo.stepPhase += dt * 11.5;
      wo.offsetX += Math.max(195, width * 0.28) * dt;
      wo.sparkleTimer -= dt;
      if (wo.sparkleTimer <= 0) {
        wo.sparkleTimer = 0.24;
        const trails = ['🐾', '💖', '✨'];
        const em = trails[Math.floor(Math.random() * trails.length)];
        spawnFloatingEmoji(
          layout.patientX + wo.offsetX - 24,
          layout.patientY + 28,
          em,
          20
        );
      }
      if (layout.patientX + wo.offsetX > width + 115 * layout.scale) {
        const doneCb = wo.onDone;
        patient.walkOff = null;
        if (doneCb) doneCb();
      }
    }

    // Active tool animation
    if (toolAnim) {
      toolAnim.timer += dt;
      if (toolAnim.timer >= toolAnim.duration) {
        toolAnim = null;
      }
    }

    if (scaleAnim > 0) {
      scaleAnim = Math.max(0, scaleAnim - dt * 0.75);
    }
    if (heightBarAnim > 0) {
      heightBarAnim = Math.max(0, heightBarAnim - dt * 0.55);
    }
    if (bpPumpAnim > 0) {
      bpPumpAnim = Math.max(0, bpPumpAnim - dt * 0.85);
    }
    if (bpUnitState.bulbSquish > 0) {
      bpUnitState.bulbSquish = Math.max(0, bpUnitState.bulbSquish - dt * 4.5);
    }
    if (wallDiag.glovePullAnim > 0) {
      wallDiag.glovePullAnim = Math.max(0, wallDiag.glovePullAnim - dt * 3.0);
    }
    if (wallDiag.tipPopAnim > 0) {
      wallDiag.tipPopAnim = Math.max(0, wallDiag.tipPopAnim - dt * 3.0);
    }
    for (let i = 0; i < drawerState.anims.length; i++) {
      const target = drawerState.openIdx === i ? 1 : 0;
      drawerState.anims[i] += (target - drawerState.anims[i]) * Math.min(1, dt * 12);
      if (Math.abs(drawerState.anims[i] - target) < 0.005) drawerState.anims[i] = target;
    }
    if (bpUnitState.pressure > 0) {
      const leakRate = bpUnitState.deflatingAfterDone ? 26 : 15;
      bpUnitState.pressure = Math.max(0, bpUnitState.pressure - leakRate * dt);
      if (bpUnitState.pressure === 0) {
        bpUnitState.deflatingAfterDone = false;
      }
    }
    if (reflexKickAnim > 0) {
      reflexKickAnim = Math.max(0, reflexKickAnim - dt * 1.35);
    }
    if (nebulizerAnim > 0) {
      nebulizerAnim = Math.max(0, nebulizerAnim - dt * 0.65);
    }
    if (sparkleGrinAnim > 0) {
      sparkleGrinAnim = Math.max(0, sparkleGrinAnim - dt * 0.7);
    }
    if (eyeChartGlow > 0) {
      eyeChartGlow = Math.max(0, eyeChartGlow - dt * 0.6);
    }
    if (blanketDrag.refoldAnim > 0) {
      blanketDrag.refoldAnim = Math.max(0, blanketDrag.refoldAnim - dt * 2.8);
    }
    if (shotState.squirtAnim > 0) {
      shotState.squirtAnim = Math.max(0, shotState.squirtAnim - dt * 3.5);
    }
    if (shotState.waveAnim > 0) {
      shotState.waveAnim = Math.max(0, shotState.waveAnim - dt * 1.15);
    }
    if (shotState.fillSoundCd > 0) {
      shotState.fillSoundCd = Math.max(0, shotState.fillSoundCd - dt);
    }
    // #1 Pull-back fill when holding the syringe over the Magic Vial!
    if (shotState.active && !shotState.pushing && shotState.fill < 1) {
      const mv = layout.magicVial;
      if (Math.hypot(shotState.x - mv.x, shotState.y - mv.y) < 64 * layout.scale) {
        shotState.fill = Math.min(1, shotState.fill + dt * 0.95);
        const pot = SHOT_POTIONS[shotState.potionIdx];
        if (shotState.fillSoundCd <= 0) {
          shotState.fillSoundCd = 0.16;
          if (window.ClinicAudio.playVialFill) window.ClinicAudio.playVialFill();
          spawnBurst(mv.x, mv.y - 14 * layout.scale, pot.c1, 4, 70);
        }
        if (shotState.fill >= 1) {
          window.ClinicAudio.playSparkle();
          spawnFloatingEmoji(mv.x, mv.y - 34 * layout.scale, '✨💉', 24);
        }
      }
    }
    // #2 Hold-to-push plunger when pressing down over the patient!
    if (shotState.active && shotState.pushing) {
      const pot = SHOT_POTIONS[shotState.potionIdx];
      shotState.fill = Math.max(0, shotState.fill - dt * 0.9);
      if (shotState.fillSoundCd <= 0) {
        shotState.fillSoundCd = 0.14;
        if (window.ClinicAudio.playVialFill) window.ClinicAudio.playVialFill();
        spawnBurst(layout.patientX - 28 * layout.scale, layout.patientY + 18 * layout.scale, pot.c3, 6, 95);
      }
      if (shotState.fill <= 0) {
        // Shot complete! Trigger #6 Rainbow Sparkle Wave + #4 Glowing Spot for Star Band-Aid!
        shotState.pushing = false;
        shotState.active = false;
        shotState.waveAnim = 1.0;
        shotState.spot = { ox: -34, oy: 18, bandaged: false };
        if (window.ClinicAudio.playSparkleWave) window.ClinicAudio.playSparkleWave();
        hooks.onEnvToolUse('shot');
      }
    }
    if (xrayScanner.flash > 0) {
      xrayScanner.flash = Math.max(0, xrayScanner.flash - dt * 2.8);
    }
    if (xrayScanner.tummyWiggle > 0) {
      xrayScanner.tummyWiggle = Math.max(0, xrayScanner.tummyWiggle - dt * 2.2);
    }
    if (bellPhys.ringCd > 0) {
      bellPhys.ringCd = Math.max(0, bellPhys.ringCd - dt);
    }
    if (!bellPhys.dragging) {
      const angAcc = -28 * Math.sin(bellPhys.angle);
      bellPhys.angVel = (bellPhys.angVel + angAcc * dt) * Math.pow(0.955, dt * 60);
      bellPhys.angle += bellPhys.angVel * dt;
      if (Math.abs(bellPhys.angle) < 0.002 && Math.abs(bellPhys.angVel) < 0.01) {
        bellPhys.angle = 0;
        bellPhys.angVel = 0;
      }
    }
    if (examLight) {
      examLight.timer += dt;
      if (examLight.timer >= examLight.duration) {
        examLight = null;
      }
    }

    // Unicorn stretchy rubber-arm hand targets (reach all the way out like the original lab game!)
    const s = layout.scale;
    let targetLeftX = layout.doctorX - 92 * s;
    let targetLeftY = layout.tableY - 12;
    let targetRightX = layout.doctorX + 94 * s;
    let targetRightY = layout.tableY - 12;

    if (bellPhys.dragging) {
      const tip = getBellTip(layout);
      targetRightX = tip.x;
      targetRightY = tip.y + 18;
    } else if (wallDiag.draggingTool) {
      if (wallDiag.dragX < layout.doctorX) {
        targetLeftX = wallDiag.dragX;
        targetLeftY = wallDiag.dragY;
      } else {
        targetRightX = wallDiag.dragX;
        targetRightY = wallDiag.dragY;
      }
    } else if (ecgDrag.active) {
      if (ecgDrag.x < layout.doctorX) {
        targetLeftX = ecgDrag.x;
        targetLeftY = ecgDrag.y;
      } else {
        targetRightX = ecgDrag.x;
        targetRightY = ecgDrag.y;
      }
    } else if (bpUnitState.draggingCuff) {
      if (bpUnitState.dragX < layout.doctorX) {
        targetLeftX = bpUnitState.dragX;
        targetLeftY = bpUnitState.dragY;
      } else {
        targetRightX = bpUnitState.dragX;
        targetRightY = bpUnitState.dragY;
      }
    } else if (shotState.active) {
      if (shotState.x < layout.doctorX) {
        targetLeftX = shotState.x;
        targetLeftY = shotState.y;
      } else {
        targetRightX = shotState.x;
        targetRightY = shotState.y;
      }
    } else if (xrayScanner.dragging) {
      const handleX = xrayScanner.x - 166 * s * 1.35 * 0.5 - 12;
      const handleY = xrayScanner.y;
      if (handleX < layout.doctorX) {
        targetLeftX = handleX;
        targetLeftY = handleY;
      } else {
        targetRightX = handleX;
        targetRightY = handleY;
      }
    } else if (lollipopDrag.active) {
      if (lollipopDrag.x < layout.doctorX) {
        targetLeftX = lollipopDrag.x;
        targetLeftY = lollipopDrag.y;
      } else {
        targetRightX = lollipopDrag.x;
        targetRightY = lollipopDrag.y;
      }
    } else if (blanketDrag.active) {
      if (blanketDrag.x < layout.doctorX) {
        targetLeftX = blanketDrag.x;
        targetLeftY = blanketDrag.y;
      } else {
        targetRightX = blanketDrag.x;
        targetRightY = blanketDrag.y;
      }
    } else if (dragGhost) {
      // Stretchy rubber arm extends all the way out to hold the dragged tool!
      if (dragGhost.x < layout.doctorX) {
        targetLeftX = dragGhost.x;
        targetLeftY = dragGhost.y;
      } else {
        targetRightX = dragGhost.x;
        targetRightY = dragGhost.y;
      }
    } else if (toolAnim) {
      const p = Math.sin((toolAnim.timer / toolAnim.duration) * Math.PI);
      const bob = Math.sin(time * 18) * 6;
      targetRightX = layout.doctorX + 68 * s + (toolAnim.targetX - (layout.doctorX + 68 * s)) * p;
      targetRightY = layout.tableY - 12 + (toolAnim.targetY - (layout.tableY - 12)) * p + bob * p;
    } else if (unicorn.mood === 'celebrate') {
      targetLeftY = layout.tableY - 82 * s + Math.sin(time * 12) * 14;
      targetRightY = layout.tableY - 82 * s - Math.sin(time * 12) * 14;
    }

    const lerp = Math.min(1, dt * 15);
    unicorn.leftHand.x += (targetLeftX - unicorn.leftHand.x) * lerp;
    unicorn.leftHand.y += (targetLeftY - unicorn.leftHand.y) * lerp;
    unicorn.rightHand.x += (targetRightX - unicorn.rightHand.x) * lerp;
    unicorn.rightHand.y += (targetRightY - unicorn.rightHand.y) * lerp;

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update floating emojis
    for (let i = floatingEmojis.length - 1; i >= 0; i--) {
      const f = floatingEmojis[i];
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) floatingEmojis.splice(i, 1);
    }

    // Update bouncing clinic toys
    const floorY = layout.tableY + 4;
    for (let i = toys.length - 1; i >= 0; i--) {
      const t = toys[i];
      t.vy += 640 * dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.rot += t.vrot * dt;
      if (t.y > floorY) {
        t.y = floorY;
        t.vy = -Math.abs(t.vy) * 0.7;
        t.vx *= 0.9;
        t.vrot *= 0.88;
      }
      if (t.y < 56) {
        t.y = 56;
        t.vy = Math.abs(t.vy) * 0.5;
      }
      if (t.x < 56 || t.x > width - 56) {
        t.vx *= -0.8;
        t.x = Math.max(56, Math.min(width - 56, t.x));
      }
      t.life -= dt;
      if (t.life <= 0) toys.splice(i, 1);
    }

    // Update hold-to-inflate Helium Balloon Pump (pops if held past maxR!)
    if (balloonPump.active) {
      balloonPump.r += 25 * dt;
      balloonPump.hissTimer += dt;
      if (balloonPump.hissTimer >= 0.36) {
        balloonPump.hissTimer = 0;
        if (window.ClinicAudio.playMist) window.ClinicAudio.playMist();
      }
      if (balloonPump.r >= balloonPump.maxR) {
        const bt = layout.balloonTank;
        const popY = bt.nozzleY - balloonPump.r * 0.9;
        const popCol = balloonPump.color;
        balloonPump.active = false;
        balloonPump.r = 0;
        window.ClinicAudio.playPop();
        patient.happyTimer = 1.4;
        patient.wiggle = 1.1;
        spawnBurst(bt.nozzleX, popY, popCol, 28, 220);
        spawnBurst(bt.nozzleX, popY, '#ffffff', 12, 160);
        spawnFloatingEmoji(bt.nozzleX, popY - 12, '💥', 34);
      }
    }

    // Update balloons
    for (let i = balloons.length - 1; i >= 0; i--) {
      const b = balloons[i];
      b.x += (b.vx + Math.sin(time * 2.2 + b.phase) * 18) * dt;
      b.y += b.vy * dt;
      if (b.y < 52) {
        b.y = 52;
        b.vy = Math.abs(b.vy) * 0.2;
      }
      b.life -= dt;
      if (b.life <= 0) balloons.splice(i, 1);
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function render() {
    if (!ctx) return;
    const layout = getLayout();

    ctx.clearRect(0, 0, width, height);

    drawClinicWall(layout);
    drawWallCoatRack(layout);
    drawWoodHeadwallConsole(layout);
    drawWallXrayLightbox(layout);
    drawWaitingRoomWindow(layout);
    drawHeightChart(layout);
    drawUnicornDoctorBody(layout);
    drawExamTable(layout);
    drawWeighScale(layout);
    drawBalloonTank(layout);
    drawPatientShadow(layout);
    drawAnimalPatient(layout);
    drawUnicornDoctorArms(layout);
    drawTableProps(layout);
    drawSupplyCabinet(layout);
    drawActiveToolInHoof(layout);
    drawExamLightBeam(layout);
    if (state.xrayOn) drawXrayOverlay(layout);
    drawClinicToys();
    drawBalloons(layout);
    drawParticles();
    drawFloatingEmojis();
    drawDragGhost();
  }

  // --- Wall-Mounted Illuminated X-Ray Lightbox (Click to Toggle X-Ray Mode!) ---
  function drawWallXrayLightbox(layout) {
    const xb = layout.xrayWallBox;
    const isOn = state.xrayOn;
    const needsCast = state.ailments.has('brokenpaw');

    ctx.save();
    // Soft glow when X-ray mode is active (or gentle amber hint if patient has a broken paw!)
    if (isOn) {
      ctx.shadowColor = '#38e8ff';
      ctx.shadowBlur = 18;
    } else if (needsCast) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 5.5);
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 8 + pulse * 8;
    } else {
      ctx.shadowColor = 'rgba(40, 80, 95, 0.16)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
    }

    // Sleek brushed-aluminum medical lightbox frame
    ctx.fillStyle = isOn ? '#e2f6ff' : '#dbe7f0';
    ctx.strokeStyle = isOn ? '#0284c7' : '#64748b';
    ctx.lineWidth = isOn ? 2.8 : 2.2;
    roundRect(ctx, xb.x, xb.y, xb.w, xb.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Backlit viewing glass panel
    const pad = 10;
    const gx = xb.x + pad;
    const gy = xb.y + pad + 6;
    const gw = xb.w - pad * 2;
    const gh = xb.h - pad * 2 - 6;
    ctx.fillStyle = isOn ? '#e0faff' : '#c6dce8';
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();

    // Two clipped dark-blue X-ray films side by side (50% larger!)
    const filmGap = 9;
    const filmW = (gw - filmGap * 3) / 2;
    const filmH = gh - 14;
    const filmY = gy + 7;

    [0, 1].forEach((idx) => {
      const fx = gx + filmGap + idx * (filmW + filmGap);
      const snapped = xrayScanner.snappedFilms[idx];
      ctx.save();
      // Film sheet
      ctx.fillStyle = isOn || snapped ? '#0c2d4d' : '#1e354d';
      ctx.strokeStyle = isOn ? '#38e8ff' : snapped ? '#7dd3fc' : '#475569';
      ctx.lineWidth = snapped ? 2.2 : 1.8;
      roundRect(ctx, fx, filmY, filmW, filmH, 6);
      ctx.fill();
      ctx.stroke();

      // Top silver film clip
      ctx.fillStyle = '#94a3b8';
      roundRect(ctx, fx + filmW * 0.5 - 10, filmY - 4, 20, 7, 3);
      ctx.fill();

      const cx = fx + filmW * 0.5;
      const cy = filmY + filmH * 0.52;
      const filmArtScale = Math.max(1.2, (filmH / 64) * 1.15);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(filmArtScale, filmArtScale);
      ctx.strokeStyle = isOn || snapped ? '#a5f3fc' : 'rgba(186, 230, 253, 0.72)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;

      if (snapped) {
        if (snapped.target === 'doctor') {
          // Snapped Unicorn Doctor X-ray film (skull + glowing horn + heart)!
          ctx.beginPath();
          ctx.arc(0, -2, 10, 0, Math.PI * 2);
          ctx.stroke();
          // Glowing unicorn horn
          ctx.strokeStyle = '#ffd43b';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-3, -11);
          ctx.lineTo(0, -22);
          ctx.lineTo(3, -11);
          ctx.stroke();
          // Mini rainbow heart
          ctx.font = '12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💖', 0, 14);
        } else {
          // Snapped Animal Patient X-ray film (skeleton + actual snapped tummy surprise / broken paw)!
          ctx.beginPath();
          ctx.arc(0, -13, 6.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(0, 12);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-9, -1);
          ctx.lineTo(9, -1);
          ctx.stroke();
          if (snapped.hasBrokenPaw) {
            ctx.strokeStyle = '#ff6b6b';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(7, 3);
            ctx.lineTo(15, 6);
            ctx.stroke();
          }
          // Actual snapped tummy surprise glowing inside the film!
          ctx.font = '13px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(snapped.tummyEmoji, 0, 11);
        }
      } else if (idx === 0) {
        // Default Film 1: Cute animal ribcage & spine X-ray!
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(0, 16);
        ctx.stroke();
        for (let r = -1; r <= 1; r++) {
          const ry = r * 7.5;
          ctx.beginPath();
          ctx.moveTo(-11, ry);
          ctx.quadraticCurveTo(0, ry - 3, 11, ry);
          ctx.stroke();
        }
        ctx.fillStyle = isOn ? '#ff7eb8' : 'rgba(255, 126, 184, 0.55)';
        ctx.beginPath();
        ctx.arc(3, -2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Default Film 2: Cute animal paw bone X-ray!
        ctx.beginPath();
        ctx.moveTo(0, 15);
        ctx.lineTo(0, -2);
        ctx.stroke();
        [
          { dx: -9, dy: -13 },
          { dx: 0, dy: -16 },
          { dx: 9, dy: -13 },
        ].forEach((toe) => {
          ctx.beginPath();
          ctx.moveTo(0, -2);
          ctx.lineTo(toe.dx, toe.dy);
          ctx.stroke();
          ctx.fillStyle = isOn ? '#a5f3fc' : 'rgba(186, 230, 253, 0.72)';
          ctx.beginPath();
          ctx.arc(toe.dx, toe.dy, 2.1, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = isOn ? '#a5f3fc' : 'rgba(186, 230, 253, 0.72)';
        ctx.beginPath();
        ctx.arc(-2.5, 15, 2.2, 0, Math.PI * 2);
        ctx.arc(2.5, 15, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    });

    // Little power toggle LED on top-right bezel
    ctx.fillStyle = isOn ? '#4ade80' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(xb.x + xb.w - 15, xb.y + 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Cozy Pastel Animal Clinic Wall ---
  function drawClinicWall(layout) {
    // Upper sky-cream wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, layout.tableY);
    wallGrad.addColorStop(0, '#eef9ff');
    wallGrad.addColorStop(0.65, '#f8fdff');
    wallGrad.addColorStop(1, '#e0f5f0');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, layout.tableY);

    // Subtle pastel wainscot & cozy background waiting-room floor strip
    const wainscotY = layout.tableY - 120;
    const floorLineY = Math.round(layout.tableY - 34 * layout.scale);
    ctx.fillStyle = '#d7f4ec';
    ctx.fillRect(0, wainscotY, width, layout.tableY - wainscotY);
    ctx.fillStyle = '#a8e6d5';
    ctx.fillRect(0, wainscotY, width, 6);
    // Warm cream waiting-room floor strip right under the waiting chairs
    ctx.fillStyle = '#e7f7f2';
    ctx.fillRect(0, floorLineY, width, layout.tableY - floorLineY);
    ctx.fillStyle = '#bde8dc';
    ctx.fillRect(0, floorLineY, width, 3);

    // Subtle decorative wall hearts/paws
    ctx.fillStyle = 'rgba(130, 200, 235, 0.14)';
    for (let x = 40; x < width; x += 90) {
      for (let y = 45; y < wainscotY - 20; y += 75) {
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sunny Picture Window centered cleanly behind Dr. Sparklehoof (clear of the coat rack!)
    const maxWinRight = layout.coatRack.x - layout.coatRack.w * 0.5 - 18;
    const winW = Math.min(430, Math.max(250, width * 0.31));
    const winH = Math.min(330, Math.max(230, height * 0.46));
    const winX = Math.max(
      layout.cabinet.x + layout.cabinet.w + 14,
      Math.min(maxWinRight - winW, Math.round(layout.doctorX - winW * 0.5))
    );
    const winY = Math.max(46, Math.round(layout.doctorHeadY - winH * 0.68));

    ctx.save();
    roundRect(ctx, winX, winY, winW, winH, 22);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, winY, 0, winY + winH);
    sky.addColorStop(0, '#7ed8ff');
    sky.addColorStop(0.65, '#c8f0ff');
    sky.addColorStop(1, '#e8fbff');
    ctx.fillStyle = sky;
    ctx.fillRect(winX, winY, winW, winH);

    // Warm cheerful sun in upper-left of window
    ctx.fillStyle = 'rgba(255, 232, 120, 0.35)';
    ctx.beginPath();
    ctx.arc(winX + 48, winY + 46, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(winX + 48, winY + 46, 22, 0, Math.PI * 2);
    ctx.fill();

    // Big vibrant rainbow arc across the window
    const rbColors = ['#ff7eb8', '#ffbe3b', '#5ef27c', '#38c8ff', '#b56bff'];
    rbColors.forEach((rc, i) => {
      ctx.strokeStyle = rc;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(winX + winW * 0.68, winY + winH + 14, Math.min(winW * 0.52, winH * 0.88) - i * 9, Math.PI, Math.PI * 2);
      ctx.stroke();
    });

    // Layered rolling pastel-green hills
    ctx.fillStyle = '#9ef0b0';
    ctx.beginPath();
    ctx.ellipse(winX + winW * 0.78, winY + winH + 16, winW * 0.55, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7ce492';
    ctx.beginPath();
    ctx.ellipse(winX + winW * 0.32, winY + winH + 22, winW * 0.62, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy drifting clouds
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const c of clouds) {
      const cx = winX + c.x * winW;
      const cy = winY + c.y * winH;
      ctx.beginPath();
      ctx.arc(cx, cy, 15 * c.s, 0, Math.PI * 2);
      ctx.arc(cx + 15 * c.s, cy - 5 * c.s, 18 * c.s, 0, Math.PI * 2);
      ctx.arc(cx + 30 * c.s, cy, 14 * c.s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute animated songbirds occasionally flying by!
    for (const b of windowBirds) {
      const bx = winX + b.x * winW;
      const by = winY + b.y * winH + Math.sin(b.phase * 0.5) * 6;
      const flap = Math.sin(b.phase) * 9;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(b.dir * b.size, b.size);
      // Little round bird body
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute tail
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-16, -4);
      ctx.lineTo(-14, 3);
      ctx.closePath();
      ctx.fill();
      // Flapping wing!
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -2);
      ctx.quadraticCurveTo(2, -12 + flap, 6, -4 + flap * 0.7);
      ctx.stroke();
      // Tiny orange beak & eye
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.moveTo(9, -1);
      ctx.lineTo(14, 1);
      ctx.lineTo(9, 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(5, -2, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle translucent daylight-glass veil so outside colors stay soft & Dr. Sparklehoof pops!
    ctx.fillStyle = 'rgba(242, 250, 255, 0.44)';
    ctx.fillRect(winX, winY, winW, winH);

    // Subtle white windowpane mullion crossbars
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(winX + winW * 0.5, winY);
    ctx.lineTo(winX + winW * 0.5, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.52);
    ctx.lineTo(winX + winW, winY + winH * 0.52);
    ctx.stroke();
    ctx.restore();

    // Window frame & cozy windowsill
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    roundRect(ctx, winX, winY, winW, winH, 22);
    ctx.stroke();
    ctx.strokeStyle = '#9dd5ef';
    ctx.lineWidth = 2.5;
    roundRect(ctx, winX, winY, winW, winH, 22);
    ctx.stroke();
    // Windowsill ledge
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#9dd5ef';
    ctx.lineWidth = 2.2;
    roundRect(ctx, winX - 8, winY + winH - 2, winW + 16, 12, 6);
    ctx.fill();
    ctx.stroke();
  }

  // --- Unified Warm Wood & Mint Headwall Console in Upper-Right Corner (Option C!) ---
  function drawWoodHeadwallConsole(layout) {
    const hw = layout.headwall;
    const ecgu = layout.ecgUnit;
    const bpu = layout.bpUnit;
    const du = layout.diagUnit;
    const o2u = layout.o2Unit;
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];
    const pScale = layout.scale * 1.97;

    ctx.save();

    // 1. Live Draping Wires & Hoses behind/below the console rail
    // 3-Lead ECG wires
    const leadColors = ['#ff5c7a', '#ffd43b', '#4ade80'];
    if (state.vitals.ecgAttached && !patient.walkOff) {
      const targets = [
        { x: layout.patientX - 16 * pScale, y: layout.patientY + 18 * pScale },
        { x: layout.patientX + 16 * pScale, y: layout.patientY + 18 * pScale },
        { x: layout.patientX, y: layout.patientY + 36 * pScale },
      ];
      targets.forEach((tg, idx) => {
        ctx.strokeStyle = leadColors[idx];
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ecgu.portX + (idx - 1) * 4, ecgu.portY);
        ctx.quadraticCurveTo(
          (ecgu.portX + tg.x) * 0.5 - 12,
          Math.max(ecgu.portY, tg.y) + 36 + idx * 8,
          tg.x,
          tg.y
        );
        ctx.stroke();
      });
    } else if (ecgDrag.active) {
      leadColors.forEach((lc, idx) => {
        ctx.strokeStyle = lc;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ecgu.portX + (idx - 1) * 4, ecgu.portY);
        ctx.quadraticCurveTo(
          (ecgu.portX + ecgDrag.x) * 0.5,
          Math.max(ecgu.portY, ecgDrag.y) + 28,
          ecgDrag.x + (idx - 1) * 10,
          ecgDrag.y
        );
        ctx.stroke();
      });
    }

    // Sky-blue O2 sensor wire
    const o2Attached = state.vitals.o2Attached && !patient.walkOff;
    const draggingO2 = wallDiag.draggingTool === 'o2';
    let o2EndX = o2u.clipX;
    let o2EndY = o2u.clipY;
    if (draggingO2) {
      o2EndX = wallDiag.dragX;
      o2EndY = wallDiag.dragY;
    } else if (o2Attached) {
      o2EndX = layout.patientX - 48 * pScale;
      o2EndY = layout.patientY + 34 * pScale;
    }
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o2u.portX, o2u.portY);
    ctx.quadraticCurveTo(
      (o2u.portX + o2EndX) * 0.5 - 8,
      Math.max(o2u.portY, o2EndY) + 34,
      o2EndX,
      o2EndY
    );
    ctx.stroke();

    // Coiled dark BP hose
    let bpEndX = bpu.cuffX;
    let bpEndY = bpu.cuffY;
    if (bpUnitState.draggingCuff) {
      bpEndX = bpUnitState.dragX;
      bpEndY = bpUnitState.dragY;
    } else if (bpUnitState.cuffAttached && !patient.walkOff) {
      bpEndX = layout.patientX - 44 * layout.scale;
      bpEndY = layout.patientY + 26 * layout.scale;
    }
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const midX = (bpu.portX + bpEndX) * 0.5;
      const midY = Math.max(bpu.portY, bpEndY) + 34;
      const bx = omt * omt * bpu.portX + 2 * omt * t * midX + t * t * bpEndX;
      const by = omt * omt * bpu.portY + 2 * omt * t * midY + t * t * bpEndY;
      const coil = Math.sin(t * Math.PI * 10) * 3.8 * Math.sin(t * Math.PI);
      if (i === 0) ctx.moveTo(bx, by);
      else ctx.lineTo(bx + coil, by);
    }
    ctx.stroke();

    // 2. Warm Birch Wood & Soft Mint Recessed Headwall Console Frame
    ctx.save();
    ctx.shadowColor = 'rgba(40, 80, 95, 0.16)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#f3d5b5';
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 3;
    roundRect(ctx, hw.x, hw.y, hw.w, hw.h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner soft pastel-mint clinical alcove
    ctx.fillStyle = '#eefbf7';
    roundRect(ctx, hw.x + 8, hw.y + 8, hw.w - 16, hw.h - 16, 12);
    ctx.fill();

    // 3. Left Flush Clinical Display (Realistic P-QRS-T ECG Sweep + Live SpO2 Wave + Temp!)
    const sx = ecgu.x;
    const sy = ecgu.y;
    const sw = ecgu.w;
    const sh = ecgu.h;
    ctx.fillStyle = '#091522';
    roundRect(ctx, sx, sy, sw, sh, 8);
    ctx.fill();

    ctx.save();
    roundRect(ctx, sx, sy, sw, sh, 8);
    ctx.clip();

    // Subtle phosphor gridlines
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.10)';
    ctx.lineWidth = 1;
    for (let gx = sx; gx < sx + sw; gx += 14) {
      ctx.beginPath(); ctx.moveTo(gx, sy); ctx.lineTo(gx, sy + sh); ctx.stroke();
    }
    for (let gy = sy; gy < sy + sh; gy += 14) {
      ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx + sw, gy); ctx.stroke();
    }

    const traceW = sw - 50;
    const ecgMidY = sy + sh * 0.36;
    const o2MidY = sy + sh * 0.76;

    // ECG P-QRS-T Sweep
    if (state.vitals.ecgAttached) {
      const sweepSpeed = 62;
      const sweepX = (time * sweepSpeed) % traceW;
      const gapW = 12;
      const beatsPerPx = (animal.bpm / 60) / sweepSpeed;
      const samplePQRST = (p) => {
        if (p > 0.12 && p < 0.22) return -Math.sin(((p - 0.12) / 0.10) * Math.PI) * 4.5;
        if (p >= 0.27 && p < 0.30) return Math.sin(((p - 0.27) / 0.03) * Math.PI) * 4.5;
        if (p >= 0.30 && p < 0.35) return -Math.sin(((p - 0.30) / 0.05) * Math.PI) * 22;
        if (p >= 0.35 && p < 0.39) return Math.sin(((p - 0.35) / 0.04) * Math.PI) * 8.5;
        if (p > 0.50 && p < 0.68) return -Math.sin(((p - 0.50) / 0.18) * Math.PI) * 7;
        return 0;
      };
      ctx.lineWidth = 2.1;
      ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 1 ? '#4ade80' : 'rgba(74, 222, 128, 0.35)';
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= traceW; px += 2) {
          const distAhead = (px - sweepX + traceW) % traceW;
          if (distAhead < gapW) { started = false; continue; }
          const isFresh = px <= sweepX;
          if ((pass === 1 && !isFresh) || (pass === 0 && isFresh)) { started = false; continue; }
          const wy = ecgMidY + samplePQRST((px * beatsPerPx) % 1);
          if (!started) { ctx.moveTo(sx + 4 + px, wy); started = true; }
          else ctx.lineTo(sx + 4 + px, wy);
        }
        ctx.stroke();
      }
      ctx.save();
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#dcfce7';
      ctx.beginPath();
      ctx.arc(sx + 4 + sweepX, ecgMidY + samplePQRST((sweepX * beatsPerPx) % 1), 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(sx + 6, ecgMidY); ctx.lineTo(sx + traceW, ecgMidY); ctx.stroke();
      ctx.setLineDash([]);
    }

    // SpO2 Cyan Pleth Wave
    if (o2Attached) {
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let px = 0; px <= traceW; px += 2) {
        const ph = ((px + time * 46) % 26) / 26;
        const wy = o2MidY - Math.sin(ph * Math.PI) * 8 - Math.sin(ph * Math.PI * 2) * 2.5;
        if (px === 0) ctx.moveTo(sx + 4 + px, wy);
        else ctx.lineTo(sx + 4 + px, wy);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(sx + 6, o2MidY); ctx.lineTo(sx + traceW, o2MidY); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Right numeric column inside screen (BPM, O2%, Temp — scaled for larger headwall!)
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = '800 17.5px system-ui, sans-serif';
    ctx.fillStyle = state.vitals.ecgAttached ? '#4ade80' : 'rgba(148, 163, 184, 0.55)';
    ctx.fillText(state.vitals.ecgAttached ? `❤️${animal.bpm}` : '❤️--', sx + sw - 10, sy + sh * 0.24);
    ctx.fillStyle = o2Attached ? '#38e8ff' : 'rgba(125, 211, 252, 0.5)';
    ctx.fillText(o2Attached ? `${animal.o2}%` : '--%', sx + sw - 10, sy + sh * 0.54);
    const hasFever = state.ailments.has('fever');
    ctx.font = '700 14.5px system-ui, sans-serif';
    ctx.fillStyle = state.vitals.tempTaken ? '#ffd43b' : hasFever ? '#ff7b7b' : 'rgba(255, 220, 140, 0.5)';
    ctx.fillText(state.vitals.tempTaken ? animal.tempHealthy : hasFever ? animal.tempFever : '--°', sx + sw - 10, sy + sh * 0.82);
    ctx.restore();

    // 4. Right Flush Digital BP Column inside same Wood Headwall Console!
    const bx = bpu.x;
    const by = bpu.y;
    const bw = bpu.w;
    const bh = bpu.h;
    const pressureNorm = Math.max(0, Math.min(1, bpUnitState.pressure / 160));
    ctx.fillStyle = '#122238';
    roundRect(ctx, bx, by, bw, bh, 10);
    ctx.fill();

    // Live vertical rising/falling pressure bar
    const barX = bx + 12;
    const barY = by + 14;
    const barW = 18;
    const barH = bh - 28;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    roundRect(ctx, barX, barY, barW, barH, 6);
    ctx.fill();
    const fillH = Math.max(4, barH * pressureNorm);
    ctx.fillStyle = bpUnitState.pressure >= 135 ? '#4ade80' : bpUnitState.pressure > 60 ? '#c084fc' : '#38bdf8';
    roundRect(ctx, barX, barY + barH - fillH, barW, fillH, 6);
    ctx.fill();
    // Target gold line (135 mmHg)
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(barX - 2, barY + barH * (1 - 135 / 160), barW + 4, 3);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numX = bx + bw * 0.65;
    if (bpUnitState.completed && bpUnitState.pressure < 30) {
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 16px system-ui, sans-serif';
      ctx.fillText(animal.bp, numX, by + bh * 0.38);
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillText('OK ✅', numX, by + bh * 0.62);
    } else {
      ctx.fillStyle = bpUnitState.pressure >= 135 ? '#4ade80' : '#e9d5ff';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.fillText(String(Math.round(bpUnitState.pressure)), numX, by + bh * 0.38);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.fillText('mmHg', numX, by + bh * 0.60);
    }
    ctx.fillStyle = '#c4b5fd';
    ctx.font = '800 12.5px system-ui, sans-serif';
    ctx.fillText('BP', numX, by + bh - 14);

    // 5. Bottom Wooden & Brass Instrument Rail with all 6 Hanging Instruments!
    ctx.fillStyle = '#e6c29f';
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 2;
    roundRect(ctx, hw.x + 12, hw.railY - 4, hw.w - 24, 12, 5);
    ctx.fill();
    ctx.stroke();

    // Brass hook dots along rail
    [du.otoX, du.eyeX, ecgu.leadsX, o2u.clipX, bpu.cuffX, bpu.bulbX].forEach((hx) => {
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(hx, hw.railY + 2, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // (a) Ear Otoscope hanging on rail (+40% larger!)
    if (wallDiag.draggingTool !== 'otoscope') {
      ctx.save();
      ctx.translate(du.otoX, du.otoY + 6);
      ctx.scale(1.68, 1.68);
      if (state.ailments.has('earcheck')) { ctx.shadowColor = '#ffbe3b'; ctx.shadowBlur = 10; }
      ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.8;
      roundRect(ctx, -5, -4, 10, 22, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#475569';
      roundRect(ctx, -7, -15, 14, 12, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.moveTo(6, -13); ctx.lineTo(14, -10); ctx.lineTo(14, -7); ctx.lineTo(6, -5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // (b) Direct Ophthalmoscope hanging on rail (+40% larger!)
    if (wallDiag.draggingTool !== 'eyelight') {
      ctx.save();
      ctx.translate(du.eyeX, du.eyeY + 6);
      ctx.scale(1.68, 1.68);
      if (state.ailments.has('eyecheck')) { ctx.shadowColor = '#ffbe3b'; ctx.shadowBlur = 10; }
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.6;
      roundRect(ctx, -4.5, -2, 9, 20, 3.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#0f172a';
      roundRect(ctx, -7, -17, 14, 15, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6366f1'; ctx.fillRect(-9, -13, 3, 7);
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, -9.5, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // (c) 3-Lead ECG Electrodes hanging on rail (+40% larger!)
    if (!state.vitals.ecgAttached && !ecgDrag.active) {
      ctx.save();
      if (state.ailments.has('ecgcheck')) { ctx.shadowColor = '#ffbe3b'; ctx.shadowBlur = 10; }
      leadColors.forEach((lc, idx) => {
        const px = ecgu.leadsX + (idx - 1) * 15;
        const py = ecgu.leadsY + 6 + (idx === 1 ? 8 : 0);
        ctx.strokeStyle = lc; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(ecgu.portX + (idx - 1) * 4, ecgu.portY); ctx.lineTo(px, py); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(px, py, 10.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = lc; ctx.beginPath(); ctx.arc(px, py, 5.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    }

    // (d) Blue O2 Paw Clip hanging on rail (+40% larger!)
    if (!o2Attached && !draggingO2) {
      ctx.save();
      ctx.translate(o2u.clipX, o2u.clipY + 6);
      ctx.scale(1.68, 1.68);
      if (state.ailments.has('o2check')) { ctx.shadowColor = '#ffbe3b'; ctx.shadowBlur = 10; }
      ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 2;
      roundRect(ctx, -11, -8, 22, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7df9ff'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // (e) Purple BP Cuff hanging on rail (+40% larger!)
    if (!bpUnitState.cuffAttached && !bpUnitState.draggingCuff) {
      ctx.save();
      ctx.translate(bpu.cuffX, bpu.cuffY + 8);
      ctx.scale(1.68, 1.68);
      if (state.ailments.has('bpcheck')) { ctx.shadowColor = '#ffbe3b'; ctx.shadowBlur = 10; }
      ctx.fillStyle = '#8b5cf6'; ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 2.2;
      roundRect(ctx, -14, -18, 28, 36, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c4b5fd'; roundRect(ctx, -9, -5, 18, 10, 3.5); ctx.fill();
      ctx.restore();
    }

    // (f) Hanging Rubber BP Squeeze Bulb on rail (+40% larger!)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(bpu.bulbX, hw.railY + 6);
    ctx.lineTo(bpu.bulbX, bpu.bulbY - 14);
    ctx.stroke();

    const sq = bpUnitState.bulbSquish;
    const needsSqueeze = bpUnitState.cuffAttached && !bpUnitState.completed;
    ctx.save();
    ctx.translate(bpu.bulbX, bpu.bulbY + 8);
    if (needsSqueeze) {
      const p = 0.5 + 0.5 * Math.sin(time * 7);
      ctx.strokeStyle = `rgba(255, 190, 59, ${0.5 + p * 0.5})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 32 + p * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.scale(1.68 * (1 - sq * 0.28), 1.68 * (1 + sq * 0.16));
    ctx.fillStyle = '#fbbf24';
    roundRect(ctx, -5, -17, 10, 5, 2);
    ctx.fill();
    const bulbGrad = ctx.createRadialGradient(-4, -3, 2, 0, 0, 16);
    bulbGrad.addColorStop(0, '#64748b');
    bulbGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bulbGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 12.5, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // --- Dr. Sparklehoof (Unicorn Doctor!) ---
  function drawUnicornDoctorBody(layout) {
    const s = layout.scale * 2.26;
    const bob = Math.sin(time * 2.6) * 3.5 + unicorn.hopOffset;
    const cx = layout.doctorX;
    const cy = layout.doctorHeadY + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);

    // --- Doctor's Coat Torso (customizable color!) ---
    const pal = COAT_PALETTES[doctorOutfit.coat] || COAT_PALETTES.white;
    const torsoTop = 48;
    const torsoBottom = Math.max(150, (layout.tableY - cy) / s + 24);
    const coatGrad = ctx.createLinearGradient(0, torsoTop, 0, torsoBottom);
    coatGrad.addColorStop(0, pal.top);
    coatGrad.addColorStop(0.6, pal.mid);
    coatGrad.addColorStop(1, pal.bot);
    ctx.fillStyle = coatGrad;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-62, torsoBottom);
    ctx.lineTo(-68, torsoTop + 18);
    ctx.quadraticCurveTo(-66, torsoTop - 4, -30, torsoTop - 6);
    ctx.lineTo(30, torsoTop - 6);
    ctx.quadraticCurveTo(66, torsoTop - 4, 68, torsoTop + 18);
    ctx.lineTo(62, torsoBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Doctor scrubs V-neck under coat!
    ctx.fillStyle = pal.scrubs;
    ctx.beginPath();
    ctx.moveTo(-18, torsoTop - 4);
    ctx.lineTo(0, torsoTop + 46);
    ctx.lineTo(18, torsoTop - 4);
    ctx.closePath();
    ctx.fill();

    // Coat lapels
    ctx.fillStyle = pal.lapel;
    ctx.beginPath();
    ctx.moveTo(-28, torsoTop - 5);
    ctx.lineTo(-8, torsoTop + 34);
    ctx.lineTo(-32, torsoTop + 26);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28, torsoTop - 5);
    ctx.lineTo(8, torsoTop + 34);
    ctx.lineTo(32, torsoTop + 26);
    ctx.closePath();
    ctx.fill();

    // Cute Pink Stethoscope draped around Dr. Sparklehoof's neck!
    ctx.strokeStyle = '#ff5ca8';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    // Left side tubing down to Y-junction
    ctx.beginPath();
    ctx.moveTo(-22, torsoTop - 2);
    ctx.quadraticCurveTo(-28, torsoTop + 26, -18, torsoTop + 42);
    ctx.stroke();
    // Silver Y-binaural earpieces on left end
    ctx.strokeStyle = '#7b96b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, torsoTop + 42);
    ctx.quadraticCurveTo(-27, torsoTop + 50, -24, torsoTop + 58);
    ctx.moveTo(-18, torsoTop + 42);
    ctx.quadraticCurveTo(-9, torsoTop + 50, -12, torsoTop + 58);
    ctx.stroke();
    // Cute soft white ear tips
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5a7ca3';
    ctx.lineWidth = 1.6;
    [-24, -12].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, torsoTop + 58, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Right side tubing down to silver chestpiece
    ctx.strokeStyle = '#ff5ca8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(22, torsoTop - 2);
    ctx.quadraticCurveTo(30, torsoTop + 34, 16, torsoTop + 54);
    ctx.stroke();
    // Stethoscope silver chestpiece (pulses softly when heartbeat check is needed!)
    if (state.ailments.has('heartbeat')) {
      ctx.save();
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#d9e6f5';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(16, torsoTop + 56, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = '#d9e6f5';
      ctx.strokeStyle = '#7b96b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(16, torsoTop + 56, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#ff7eb8';
    ctx.beginPath();
    ctx.arc(16, torsoTop + 56, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling Pink Heart Comfort Pin on Dr. Sparklehoof's jacket lapel (click to comfort patient!)
    ctx.save();
    ctx.translate(36, torsoTop + 26);
    ctx.font = '18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💖', 0, 1);
    ctx.restore();

    // Old-school glass thermometer tucked neatly inside Dr. Sparklehoof's coat pocket!
    if (wallDiag.draggingTool !== 'thermometer') {
      ctx.save();
      ctx.translate(-35, torsoTop + 26);
      ctx.rotate(-0.14);
      if (state.ailments.has('fever')) {
        ctx.shadowColor = '#ffbe3b';
        ctx.shadowBlur = 10;
      }
      // Glossy glass tube peeking out of pocket
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.6;
      roundRect(ctx, -3.5, -22, 7, 30, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Bright red liquid column inside glass
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-1.4, -12, 2.8, 18);
      // Tiny glass degree ticks
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      for (let ty = -17; ty <= -2; ty += 4) {
        ctx.beginPath();
        ctx.moveTo(0.8, ty);
        ctx.lineTo(3.2, ty);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Coat pocket with pink medical cross!
    ctx.fillStyle = pal.pocket;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 1.8;
    roundRect(ctx, -48, torsoTop + 30, 26, 26, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff5ca8';
    ctx.fillRect(-37, torsoTop + 36, 4, 14);
    ctx.fillRect(-42, torsoTop + 41, 14, 4);

    // --- Unicorn Head ---
    // Rainbow fluffy mane tufts behind ears
    const maneColors = ['#ff5ca8', '#ffbe3b', '#5ef27c', '#38e8ff', '#b56bff'];
    maneColors.forEach((mc, idx) => {
      const ang = -2.2 + idx * 0.42;
      const mx = Math.cos(ang) * 34;
      const my = Math.sin(ang) * 30 - 10;
      ctx.fillStyle = mc;
      ctx.beginPath();
      ctx.arc(mx, my, 15, 0, Math.PI * 2);
      ctx.fill();
    });

    // Floppy unicorn ears
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(side * 30, -30);
      ctx.rotate(side * 0.28);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b4c5e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -10, 10, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffb5d8';
      ctx.beginPath();
      ctx.ellipse(0, -8, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Rich deep-gold sparkling spiral horn (high contrast against sunny window!)
    ctx.save();
    ctx.shadowColor = 'rgba(180, 83, 9, 0.35)';
    ctx.shadowBlur = 8;
    const hGrad = ctx.createLinearGradient(0, -86, 0, -34);
    hGrad.addColorStop(0, '#f59e0b');
    hGrad.addColorStop(0.5, '#d97706');
    hGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, -34);
    ctx.lineTo(0, -86);
    ctx.lineTo(11, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp dark spiral grooves + warm golden glint
    ctx.shadowBlur = 0;
    for (let st = 0; st < 3; st++) {
      const sy = -44 - st * 13;
      const hw = 7.8 - st * 2.1;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-hw, sy + 2.5);
      ctx.lineTo(hw, sy - 2.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-hw + 1, sy + 0.5);
      ctx.lineTo(hw - 1, sy - 4.5);
      ctx.stroke();
    }
    ctx.restore();

    // Head cranium
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#b4c5e4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -6, 40, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forelock rainbow bang
    ctx.fillStyle = '#ff5ca8';
    ctx.beginPath();
    ctx.ellipse(-12, -33, 13, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.ellipse(12, -33, 11, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // --- Customizable Headwear (Head Mirror, Nurse Cap, Gold Crown, Flower Crown, Pink Bow) ---
    if (doctorOutfit.hat === 'mirror') {
      ctx.strokeStyle = '#3b4f73';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, -8, 37, -Math.PI * 0.82, -Math.PI * 0.18);
      ctx.stroke();
      const mirGrad = ctx.createRadialGradient(-3, -34, 2, 0, -32, 13);
      mirGrad.addColorStop(0, '#ffffff');
      mirGrad.addColorStop(0.65, '#cfe7ff');
      mirGrad.addColorStop(1, '#7ea2c9');
      ctx.fillStyle = mirGrad;
      ctx.strokeStyle = '#5a7ca3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -32, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -32, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (doctorOutfit.hat === 'nurse') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#9bb8db';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-22, -33);
      ctx.lineTo(-16, -54);
      ctx.quadraticCurveTo(0, -59, 16, -54);
      ctx.lineTo(22, -33);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff5ca8';
      ctx.fillRect(-3, -50, 6, 13);
      ctx.fillRect(-6.5, -46.5, 13, 6);
    } else if (doctorOutfit.hat === 'crown') {
      ctx.fillStyle = '#ffd43b';
      ctx.strokeStyle = '#c48a00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, -33);
      ctx.lineTo(-22, -52);
      ctx.lineTo(-10, -43);
      ctx.lineTo(0, -56);
      ctx.lineTo(10, -43);
      ctx.lineTo(22, -52);
      ctx.lineTo(20, -33);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Jewels
      ctx.fillStyle = '#ff5ca8';
      ctx.beginPath();
      ctx.arc(0, -41, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38c8ff';
      ctx.beginPath();
      ctx.arc(-11, -39, 2.5, 0, Math.PI * 2);
      ctx.arc(11, -39, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (doctorOutfit.hat === 'flowers') {
      const fls = [
        { x: -22, y: -32, c: '#ff7eb8' },
        { x: -11, y: -38, c: '#ffd43b' },
        { x: 0, y: -40, c: '#5ef27c' },
        { x: 11, y: -38, c: '#38c8ff' },
        { x: 22, y: -32, c: '#c084fc' },
      ];
      fls.forEach((fl) => {
        ctx.fillStyle = fl.c;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (doctorOutfit.hat === 'bow') {
      ctx.save();
      ctx.translate(22, -38);
      ctx.rotate(0.28);
      ctx.fillStyle = '#ff5ca8';
      ctx.strokeStyle = '#b8256c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-12, 0, 12, 8, -0.2, 0, Math.PI * 2);
      ctx.ellipse(12, 0, 12, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Cute muzzle / snout
    ctx.fillStyle = '#fff0f7';
    ctx.strokeStyle = '#d4b5ca';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 22, 31, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Nostrils
    ctx.fillStyle = '#d482aa';
    ctx.beginPath();
    ctx.ellipse(-11, 16, 3.2, 4.5, -0.25, 0, Math.PI * 2);
    ctx.ellipse(11, 16, 3.2, 4.5, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 130, 180, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-28, 12, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.ellipse(28, 12, 9, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm friendly smile
    ctx.strokeStyle = '#5c3148';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    if (unicorn.mood === 'celebrate') {
      ctx.fillStyle = '#ff7096';
      ctx.beginPath();
      ctx.arc(0, 25, 11, 0.1, Math.PI - 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 25, 11, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Big Sparkling Friendly Eyes tracking cursor / patient!
    const lookDx = Math.max(-3.5, Math.min(3.5, (lookX - cx) * 0.015));
    const lookDy = Math.max(-2.5, Math.min(2.5, (lookY - cy) * 0.015));
    const blinking = unicorn.blinkTimer < 0 && unicorn.mood === 'happy';

    [-16, 16].forEach((ex) => {
      if (blinking || unicorn.mood === 'celebrate') {
        ctx.strokeStyle = '#24304a';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(ex, -8, 7, Math.PI + 0.3, -0.3);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#9bb8db';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ex, -9, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute iris
        ctx.fillStyle = '#5b3cc4';
        ctx.beginPath();
        ctx.arc(ex + lookDx, -9 + lookDy, 5.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#181e30';
        ctx.beginPath();
        ctx.arc(ex + lookDx, -9 + lookDy, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Eye sparkles
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + lookDx - 2, -11.5 + lookDy, 2.2, 0, Math.PI * 2);
        ctx.arc(ex + lookDx + 2, -7.2 + lookDy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // --- Customizable Glasses (Heart Sunglasses, Star Glasses, Round Doctor Glasses) ---
    if (doctorOutfit.glasses === 'hearts') {
      ctx.strokeStyle = '#ff5ca8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.lineTo(4, -9);
      ctx.stroke();
      ctx.font = '24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🩷', -16, -8);
      ctx.fillText('🩷', 16, -8);
    } else if (doctorOutfit.glasses === 'stars') {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.lineTo(4, -9);
      ctx.stroke();
      ctx.font = '24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', -16, -8);
      ctx.fillText('⭐', 16, -8);
    } else if (doctorOutfit.glasses === 'round') {
      ctx.strokeStyle = '#38b6ff';
      ctx.fillStyle = 'rgba(180, 235, 255, 0.25)';
      ctx.lineWidth = 2.8;
      [-16, 16].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, -9, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(-3, -9);
      ctx.lineTo(3, -9);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawUnicornDoctorArms(layout) {
    const s = layout.scale * 2.26;
    const bob = Math.sin(time * 2.6) * 3.5 + unicorn.hopOffset;
    const cy = layout.doctorHeadY + bob;
    const shoulderY = cy + 72 * s;
    const shoulderDx = 64 * s;

    drawSingleArm(layout.doctorX - shoulderDx, shoulderY, unicorn.leftHand.x, unicorn.leftHand.y, -1, s);
    drawSingleArm(layout.doctorX + shoulderDx, shoulderY, unicorn.rightHand.x, unicorn.rightHand.y, 1, s);
  }

  function drawSingleArm(sx, sy, hx, hy, side, sMult) {
    // Original stretchy 2-segment rubbery arm with bent elbow toward outside
    const midX = (sx + hx) * 0.5 + side * 34 * sMult;
    const midY = Math.max(sy, hy) * 0.52 + Math.min(sy, hy) * 0.48 + 22;
    const pal = COAT_PALETTES[doctorOutfit.coat] || COAT_PALETTES.white;
    const gl = GLOVE_PALETTES[doctorOutfit.gloves] || GLOVE_PALETTES.purple;

    ctx.save();
    // Doctor coat sleeve (matches body jacket!)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 27 * sMult;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(midX, midY, hx, hy);
    ctx.stroke();

    ctx.strokeStyle = pal.sleeve;
    ctx.lineWidth = 21 * sMult;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(midX, midY, hx, hy);
    ctx.stroke();

    // Rubber gloved hoof (customizable color!)
    ctx.fillStyle = gl.fill;
    ctx.strokeStyle = gl.stroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(hx, hy, 13.5 * Math.min(1.6, sMult), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute hoof notch
    ctx.fillStyle = gl.notch;
    ctx.beginPath();
    ctx.arc(hx + side * 3.5, hy + 2.5, 3.8 * Math.min(1.5, sMult), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Background Wall Coat Rack with 4 Brass Hooks for Removed Patient Clothes! ---
  function drawWallCoatRack(layout) {
    const rack = layout.coatRack;
    const outfit = ANIMAL_OUTFITS[state.animalId] || ANIMAL_OUTFITS.puppy;
    const rx = rack.x;
    const ry = rack.y;
    const rw = rack.w / 1.68;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(1.68, 1.68);
    // Warm wooden wall board (+40% larger!)
    ctx.fillStyle = '#e6c29f';
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -rw / 2, -9, rw, 18, 6);
    ctx.fill();
    ctx.stroke();

    // 4 Shiny Brass Coat Hooks
    const hookXs = [
      -rw * 0.36, // Hook 1: Hat
      -rw * 0.12, // Hook 2: Shirt
      rw * 0.12, // Hook 3: Pants
      rw * 0.36, // Hook 4: Socks
    ];
    hookXs.forEach((hx) => {
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(hx, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx, 2);
      ctx.quadraticCurveTo(hx, 13, hx + 4, 11);
      ctx.stroke();
    });

    // Hook 1: Hanging Hat (when removed!)
    if (state.clothing.hasHat && !state.clothing.hatOn) {
      const hx = hookXs[0];
      ctx.save();
      ctx.translate(hx, 20);
      ctx.rotate(-0.18);
      ctx.fillStyle = outfit.hatColor;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 4, 15, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(4, 4, 18, 4.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Hook 2: Hanging T-Shirt (draped neatly from collar!)
    if (!state.clothing.shirtOn) {
      const hx = hookXs[1];
      ctx.save();
      ctx.translate(hx, 12);
      ctx.fillStyle = outfit.shirt;
      ctx.strokeStyle = '#3d3340';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-18, 12);
      ctx.lineTo(-12, 18);
      ctx.lineTo(-10, 38);
      ctx.lineTo(10, 38);
      ctx.lineTo(12, 18);
      ctx.lineTo(18, 12);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = outfit.shirtStripe;
      ctx.fillRect(-9, 18, 18, 6);
      ctx.restore();
    }

    // Hook 3: Hanging Pants (draped by waistband!)
    if (!state.clothing.pantsOn) {
      const hx = hookXs[2];
      ctx.save();
      ctx.translate(hx, 13);
      ctx.fillStyle = outfit.pants;
      ctx.strokeStyle = '#3d3340';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(11, 0);
      ctx.lineTo(12, 34);
      ctx.lineTo(3, 34);
      ctx.lineTo(0, 16);
      ctx.lineTo(-3, 34);
      ctx.lineTo(-12, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Hook 4: Hanging Pair of Striped Socks!
    if (!state.clothing.socksOn) {
      const hx = hookXs[3];
      [-4, 5].forEach((ox, i) => {
        ctx.save();
        ctx.translate(hx + ox, 13);
        ctx.rotate(i === 0 ? -0.1 : 0.14);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.8;
        roundRect(ctx, -4, 0, 8, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = outfit.sock;
        ctx.fillRect(-3.5, 5, 7, 3.5);
        ctx.fillRect(-3.5, 11, 7, 3.5);
        ctx.restore();
      });
    }
    ctx.restore();

    ctx.save();
    // Removed Shoes sitting neatly on the background floor right beneath the coat rack (+40% larger!)
    if (!state.clothing.shoesOn) {
      const shoeY = Math.round(layout.tableY - 28 * layout.scale);
      [-24, 24].forEach((ox) => {
        ctx.save();
        ctx.translate(rx + ox, shoeY);
        ctx.scale(1.68, 1.68);
        ctx.fillStyle = outfit.shoe;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, -10, 3.5, 20, 3.5, 1.5);
        ctx.fill();
        ctx.restore();
      });
    }

    ctx.restore();
  }

  // --- Left-Side Wooden Chest of 4 Slide-Out Clinic Drawers! ---
  function drawSupplyCabinet(layout) {
    const cab = layout.cabinet;
    ctx.save();

    // Soft cabinet shadow on wall
    ctx.save();
    ctx.shadowColor = 'rgba(40, 80, 95, 0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#e6c29f';
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 3;
    roundRect(ctx, cab.x, cab.y, cab.w, cab.h, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Subtle wooden top trim ledge
    ctx.fillStyle = '#f3d5b5';
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 2;
    roundRect(ctx, cab.x - 4, cab.y - 5, cab.w + 8, 12, 5);
    ctx.fill();
    ctx.stroke();

    // Clinic Toy Chest resting on top of the cabinet!
    const tc = layout.toyChest;
    const ts = tc.s || layout.scale;
    ctx.save();
    ctx.translate(tc.x, tc.y);
    // Soft contact shadow on cabinet ledge
    ctx.fillStyle = 'rgba(90, 58, 30, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 16 * ts, 27 * ts, 3.5 * ts, 0, 0, Math.PI * 2);
    ctx.fill();
    // Toy chest body
    ctx.fillStyle = '#ffbe3b';
    ctx.strokeStyle = '#c47d00';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -26 * ts, -16 * ts, 52 * ts, 32 * ts, 8);
    ctx.fill();
    ctx.stroke();
    // Lid
    ctx.fillStyle = '#ff9f43';
    roundRect(ctx, -29 * ts, -22 * ts, 58 * ts, 10 * ts, 5);
    ctx.fill();
    ctx.stroke();
    // Bright colorful play ball emblem on the front of the toy chest
    const br = 11 * ts;
    ctx.save();
    ctx.translate(0, 2 * ts);
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Playful red, sky-blue, and green beach-ball panels
    ctx.fillStyle = '#ff5c7a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, br + 2, -Math.PI * 0.85, -Math.PI * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, br + 2, Math.PI * 0.15, Math.PI * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, br + 2, -Math.PI * 0.18, Math.PI * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Center yellow button & crisp outline
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = '#c47d00';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, br * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Draw each of the 4 Drawer Fronts
    for (const dr of cab.drawers) {
      const slide = drawerState.anims[dr.idx];
      const isOpen = drawerState.openIdx === dr.idx;
      const hasNeeded = dr.tools.some((tid) => {
        const t = window.ClinicData.TOOL_MAP[tid];
        return t && state.ailments.has(t.ailment);
      });

      // Drawer front face
      ctx.save();
      if (hasNeeded && !isOpen) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 6.5);
        ctx.shadowColor = '#ffbe3b';
        ctx.shadowBlur = 10 + pulse * 8;
      }
      ctx.fillStyle = isOpen ? '#ffffff' : dr.color;
      ctx.strokeStyle = hasNeeded && !isOpen ? '#f59e0b' : isOpen ? dr.accent : '#b08968';
      ctx.lineWidth = isOpen || hasNeeded ? 2.6 : 2;
      roundRect(ctx, dr.x, dr.y, dr.w, dr.h, 9);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Preview 1:1 mini realistic tool icons on drawer front (matching actual tools inside!)
      dr.tools.forEach((tid, tIdx) => {
        const tx = dr.x + dr.w * (0.20 + tIdx * 0.30);
        const ty = dr.y + dr.h * 0.36;
        drawRealisticTool(tid, tx, ty, 0, 0.38);
      });

      // Shiny brass drawer pull handle
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.6;
      roundRect(ctx, dr.x + dr.w * 0.5 - 19, dr.y + dr.h * 0.68, 38, 8, 4);
      ctx.fill();
      ctx.stroke();

      // Golden star hint when a needed tool is inside this closed drawer!
      if (hasNeeded && !isOpen) {
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText('⭐', dr.x + dr.w - 11, dr.y + 11);
      }
      ctx.restore();
    }

    // Draw the currently sliding/open drawer tray smoothly extending to the right!
    for (const dr of cab.drawers) {
      const slide = drawerState.anims[dr.idx];
      if (slide <= 0.02) continue;

      const curW = dr.trayW * slide;
      ctx.save();
      ctx.shadowColor = 'rgba(30, 60, 90, 0.24)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;

      // Clip to sliding drawer width so tools smoothly reveal as it opens!
      roundRect(ctx, dr.trayX, dr.trayY, curW, dr.trayH, 12);
      ctx.fillStyle = '#fffdf7';
      ctx.fill();
      ctx.strokeStyle = dr.accent;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.clip();

      // Inner lined foam tray
      ctx.fillStyle = '#f2faf8';
      roundRect(ctx, dr.trayX + 6, dr.trayY + 6, dr.trayW - 12, dr.trayH - 12, 8);
      ctx.fill();

      // Render the 3 realistic vector tools inside their compartments!
      const slotW = dr.trayW / dr.tools.length;
      dr.tools.forEach((tid, idx) => {
        const sx = dr.trayX + slotW * (idx + 0.5);
        const sy = dr.trayY + dr.trayH * 0.5;

        // Divider between compartments
        if (idx > 0) {
          ctx.strokeStyle = '#d4e8e2';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(dr.trayX + slotW * idx, dr.trayY + 10);
          ctx.lineTo(dr.trayX + slotW * idx, dr.trayY + dr.trayH - 10);
          ctx.stroke();
        }

        if (wallDiag.draggingTool === tid) return;

        const tDef = window.ClinicData.TOOL_MAP[tid];
        const isNeeded = tDef && state.ailments.has(tDef.ailment);
        if (isNeeded) {
          const p = 0.5 + 0.5 * Math.sin(time * 6.5);
          ctx.fillStyle = `rgba(255, 224, 102, ${0.28 + p * 0.22})`;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          roundRect(ctx, sx - slotW * 0.42, dr.trayY + 8, slotW * 0.84, dr.trayH - 16, 8);
          ctx.fill();
          ctx.stroke();
        }

        drawRealisticTool(tid, sx, sy, 0, 0.86);

        if (isNeeded) {
          ctx.font = '13px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⭐', sx + slotW * 0.30, dr.trayY + 18);
        }
      });

      ctx.restore();
    }

    ctx.restore();
  }

  // --- Wall-Mounted Temp Gauge, Eye & Ear Scopes, Disposable Tips & Nitrile Gloves Box! ---
  function drawWallDiagnosticStation(layout) {
    const du = layout.diagUnit;
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];

    ctx.save();
    // Clean wall-mounted diagnostic backboard panel
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.4;
    roundRect(ctx, du.x, du.y, du.w, du.h, 14);
    ctx.fill();
    ctx.stroke();

    // 1. Wall-Mounted Ear Otoscope & Eye Inspection Scope Cradle (top of panel)
    // Ear Otoscope
    ctx.save();
    ctx.translate(du.otoX, du.otoY);
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, -11, -18, 22, 34, 6);
    ctx.fill();
    if (wallDiag.draggingTool !== 'otoscope') {
      // Amber handle
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.8;
      roundRect(ctx, -5, -4, 10, 22, 4);
      ctx.fill();
      ctx.stroke();
      // Silver head + disposable tip (clean cyan/black vs slightly dusty if used!)
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      roundRect(ctx, -7, -15, 14, 12, 4);
      ctx.fill();
      ctx.stroke();
      // Disposable speculum tip!
      ctx.fillStyle = wallDiag.tipClean ? '#0ea5e9' : '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(6, -13);
      ctx.lineTo(15, -10);
      ctx.lineTo(15, -7);
      ctx.lineTo(6, -5);
      ctx.closePath();
      ctx.fill();
      if (wallDiag.tipPopAnim > 0) {
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText('✨', 12, -16);
      }
    }
    ctx.restore();

    // Direct Ophthalmoscope (Eye Inspection Tool) in Wall Cradle
    ctx.save();
    ctx.translate(du.eyeX, du.eyeY);
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, -11, -18, 22, 34, 6);
    ctx.fill();
    if (wallDiag.draggingTool !== 'eyelight') {
      // Dark textured battery handle
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.6;
      roundRect(ctx, -4.5, -2, 9, 20, 3.5);
      ctx.fill();
      ctx.stroke();
      // Paddle ophthalmoscope head
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      roundRect(ctx, -7, -18, 14, 16, 4);
      ctx.fill();
      ctx.stroke();
      // Indigo diopter dial on side
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(-9, -14, 3, 7);
      // Blue viewing lens aperture
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -10, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  // --- Wall-Mounted O2 Saturation Pulse Oximeter Unit with Grab-able Paw Clip & Live Wire! ---
  function drawWallO2Unit(layout) {
    const o2u = layout.o2Unit;
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];
    const needsO2 = state.ailments.has('o2check');
    const attached = state.vitals.o2Attached && !patient.walkOff;
    const draggingO2 = wallDiag.draggingTool === 'o2';

    ctx.save();
    // Slender sky-blue O2 sensor cable from unit to clip (resting, dragged, or attached to paw!)
    let endX = o2u.clipX;
    let endY = o2u.clipY;
    if (draggingO2) {
      endX = wallDiag.dragX;
      endY = wallDiag.dragY;
    } else if (attached) {
      const pScale = layout.scale * 1.36;
      endX = layout.patientX - 48 * pScale;
      endY = layout.patientY + 34 * pScale;
    }
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o2u.portX, o2u.portY - 2);
    ctx.quadraticCurveTo(
      (o2u.portX + endX) * 0.5 - 10,
      Math.max(o2u.portY, endY) + 32,
      endX,
      endY
    );
    ctx.stroke();

    // Wall-mounted O2 monitor housing
    if (needsO2 && !attached) {
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = attached ? '#0ea5e9' : '#7dd3fc';
    ctx.lineWidth = 2.6;
    roundRect(ctx, o2u.x, o2u.y, o2u.w, o2u.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Dark digital SpO2 screen
    const sx = o2u.x + 7;
    const sy = o2u.y + 7;
    const sw = o2u.w - 14;
    const sh = o2u.h - 20;
    ctx.fillStyle = '#0c1e33';
    roundRect(ctx, sx, sy, sw, sh, 6);
    ctx.fill();

    // Live cyan plethysmograph wave + % readout!
    ctx.save();
    roundRect(ctx, sx, sy, sw, sh, 6);
    ctx.clip();
    if (attached) {
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let px = 0; px <= sw - 38; px += 2) {
        const ph = ((px + time * 46) % 26) / 26;
        const dy = -Math.sin(ph * Math.PI) * 9 - Math.sin(ph * Math.PI * 2) * 3;
        if (px === 0) ctx.moveTo(sx + 4 + px, sy + sh * 0.65 + dy);
        else ctx.lineTo(sx + 4 + px, sy + sh * 0.65 + dy);
      }
      ctx.stroke();
      ctx.fillStyle = '#38e8ff';
      ctx.font = '800 13px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${animal.o2}%`, sx + sw - 5, sy + sh * 0.52);
    } else {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sx + 6, sy + sh * 0.55);
      ctx.lineTo(sx + sw - 36, sy + sh * 0.55);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.font = '800 12px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('--%', sx + sw - 5, sy + sh * 0.52);
    }
    ctx.restore();

    // Unit label
    ctx.fillStyle = '#0284c7';
    ctx.font = '800 8.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SpO₂', o2u.x + o2u.w * 0.5, o2u.y + o2u.h - 4);

    // Resting blue paw-clip hanging on left side when not attached/dragged!
    if (!attached && !draggingO2) {
      ctx.save();
      ctx.translate(o2u.clipX, o2u.clipY);
      if (needsO2) {
        ctx.shadowColor = '#ffbe3b';
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2;
      roundRect(ctx, -11, -8, 22, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#7df9ff';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // --- Wall-Mounted Digital Blood Pressure Unit with Grab-able Cuff & Squeeze Bulb! ---
  function drawWallBpUnit(layout) {
    const bpu = layout.bpUnit;
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];
    const needsBp = state.ailments.has('bpcheck');
    const pressureNorm = Math.max(0, Math.min(1, bpUnitState.pressure / 160));

    ctx.save();
    // Coiled rubber hose connecting gauge to cuff (resting, dragged, or attached to patient!)
    const hoseStartX = bpu.x + 14;
    const hoseStartY = bpu.y + bpu.h - 2;
    let hoseEndX = bpu.cuffX;
    let hoseEndY = bpu.cuffY;
    if (bpUnitState.draggingCuff) {
      hoseEndX = bpUnitState.dragX;
      hoseEndY = bpUnitState.dragY;
    } else if (bpUnitState.cuffAttached && !patient.walkOff) {
      hoseEndX = layout.patientX - 44 * layout.scale;
      hoseEndY = layout.patientY + 26 * layout.scale;
    }

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const midX = (hoseStartX + hoseEndX) * 0.5;
      const midY = Math.max(hoseStartY, hoseEndY) + 36;
      const bx = omt * omt * hoseStartX + 2 * omt * t * midX + t * t * hoseEndX;
      const by = omt * omt * hoseStartY + 2 * omt * t * midY + t * t * hoseEndY;
      const coil = Math.sin(t * Math.PI * 10) * 4 * Math.sin(t * Math.PI);
      if (i === 0) ctx.moveTo(bx, by);
      else ctx.lineTo(bx + coil, by);
    }
    ctx.stroke();

    // Wall-mounted digital BP gauge housing
    if (needsBp && !bpUnitState.cuffAttached) {
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = bpUnitState.completed ? '#22c55e' : '#8b5cf6';
    ctx.lineWidth = 2.8;
    roundRect(ctx, bpu.x, bpu.y, bpu.w, bpu.h, 14);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glowing Digital Screen inside wall BP unit
    ctx.fillStyle = '#122238';
    roundRect(ctx, bpu.x + 8, bpu.y + 8, bpu.w - 16, bpu.h - 24, 8);
    ctx.fill();

    // Live vertical rising/falling pressure bar inside screen!
    const barX = bpu.x + 14;
    const barY = bpu.y + 14;
    const barW = 12;
    const barH = bpu.h - 36;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    roundRect(ctx, barX, barY, barW, barH, 4);
    ctx.fill();

    const fillH = Math.max(3, barH * pressureNorm);
    ctx.fillStyle = bpUnitState.pressure >= 135 ? '#4ade80' : bpUnitState.pressure > 60 ? '#c084fc' : '#38bdf8';
    roundRect(ctx, barX, barY + barH - fillH, barW, fillH, 4);
    ctx.fill();

    // Target tick mark on bar (135 mmHg)
    const targetY = barY + barH * (1 - 135 / 160);
    ctx.fillStyle = '#ffd43b';
    ctx.fillRect(barX - 2, targetY, barW + 4, 2);

    // Live numeric digital readout (goes up & down in real time!)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numX = bpu.x + bpu.w * 0.64;
    if (bpUnitState.completed && bpUnitState.pressure < 30) {
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.fillText(animal.bp, numX, bpu.y + 38);
      ctx.font = '700 9px system-ui, sans-serif';
      ctx.fillText('OK ✅', numX, bpu.y + 56);
    } else {
      ctx.fillStyle = bpUnitState.pressure >= 135 ? '#4ade80' : '#e9d5ff';
      ctx.font = '800 17px system-ui, sans-serif';
      ctx.fillText(String(Math.round(bpUnitState.pressure)), numX, bpu.y + 38);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 8px system-ui, sans-serif';
      ctx.fillText('mmHg', numX, bpu.y + 55);
    }

    // Label strip at bottom of unit
    ctx.fillStyle = '#7c3aed';
    ctx.font = '800 9px system-ui, sans-serif';
    ctx.fillText('BP', bpu.x + bpu.w * 0.5, bpu.y + bpu.h - 8);

    // Hanging Rubber Squeeze Bulb connected below the wall gauge!
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bpu.x + bpu.w - 18, bpu.y + bpu.h);
    ctx.lineTo(bpu.bulbX, bpu.bulbY - 12);
    ctx.stroke();

    const sq = bpUnitState.bulbSquish;
    const bulbScaleX = 1 - sq * 0.28;
    const bulbScaleY = 1 + sq * 0.16;
    const needsSqueeze = bpUnitState.cuffAttached && !bpUnitState.completed;
    ctx.save();
    ctx.translate(bpu.bulbX, bpu.bulbY);
    if (needsSqueeze) {
      const p = 0.5 + 0.5 * Math.sin(time * 7);
      ctx.strokeStyle = `rgba(255, 190, 59, ${0.5 + p * 0.5})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 20 + p * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.scale(bulbScaleX, bulbScaleY);
    // Brass valve collar
    ctx.fillStyle = '#fbbf24';
    roundRect(ctx, -5, -18, 10, 6, 2);
    ctx.fill();
    // Squeezable rubber bulb!
    const bulbGrad = ctx.createRadialGradient(-4, -3, 2, 0, 0, 17);
    bulbGrad.addColorStop(0, '#64748b');
    bulbGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bulbGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Hanging Purple Cuff on left side hook when resting on the wall!
    if (!bpUnitState.cuffAttached && !bpUnitState.draggingCuff) {
      ctx.save();
      ctx.translate(bpu.cuffX, bpu.cuffY);
      if (needsBp) {
        const p = 0.5 + 0.5 * Math.sin(time * 6);
        ctx.shadowColor = '#ffbe3b';
        ctx.shadowBlur = 10 + p * 8;
      }
      ctx.fillStyle = '#8b5cf6';
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -16, -20, 32, 40, 8);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#c4b5fd';
      roundRect(ctx, -11, -6, 22, 12, 4);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // --- Mini Canvas-Drawn Animal Character Sitting in Background Waiting Chairs ---
  function drawMiniWaitingAnimal(animalId, x, y, sc, idx) {
    const animal = window.ClinicData.ANIMAL_MAP[animalId] || window.ClinicData.ANIMALS[0];
    const outfit = ANIMAL_OUTFITS[animal.id] || ANIMAL_OUTFITS.puppy;
    const breathe = Math.sin(time * 2.7 + idx * 1.5) * 2;
    const footSwing = Math.sin(time * 3.4 + idx * 2.0) * 4;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Tail
    drawAnimalTail(animal, false);

    // Chubby body
    ctx.fillStyle = animal.primary;
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 26, 46, 40 + breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Waiting patient's outfit (shirt with stripe & collar + pants with waistband, matching exam table 1:1!)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 26, 44.5, 38.5 + breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.clip();
    // Pants (lower half) + waistband trim
    ctx.fillStyle = outfit.pants;
    ctx.fillRect(-52, 34, 104, 42);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(-52, 34, 104, 4.5);
    // Shirt (upper half)
    ctx.fillStyle = outfit.shirt;
    ctx.fillRect(-52, -16, 104, 51);
    // Cute horizontal chest stripe
    ctx.fillStyle = outfit.shirtStripe;
    ctx.fillRect(-52, 11, 104, 9);
    // Curved collar neckline matching exam table shirt
    ctx.fillStyle = animal.primary;
    ctx.strokeStyle = '#3d3340';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Shirt hem / waistband seam
    ctx.strokeStyle = '#3d3340';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-50, 34);
    ctx.lineTo(50, 34);
    ctx.stroke();
    ctx.restore();

    // Re-stroke body outline cleanly over clothes
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 26, 46, 40 + breathe * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Gently swinging dangling feet wearing sneakers in chair!
    [-20, 20].forEach((fx, fIdx) => {
      const sw = fIdx === 0 ? footSwing : -footSwing;
      const fy = 62 + sw * 0.5;
      // Sneaker upper
      ctx.fillStyle = outfit.shoe;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 14, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White rubber sole
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, fx - 12, fy + 4, 24, 5, 2.5);
      ctx.fill();
      ctx.stroke();
    });

    // Little paws resting in lap
    [-34, 34].forEach((px, pIdx) => {
      ctx.fillStyle = animal.id === 'panda' ? animal.accent : animal.primary;
      ctx.strokeStyle = '#5a4a42';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(px, 28, 12, 10, pIdx === 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Head & Ears
    ctx.save();
    ctx.translate(0, -32 + breathe * 0.5);
    drawAnimalEars(animal, true);
    ctx.fillStyle = animal.primary;
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 45, 39, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawAnimalMarkings(animal);

    // Cute cheeks
    ctx.fillStyle = 'rgba(255, 130, 175, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-26, 12, 9, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(26, 12, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Waiting eyes (gentle blink!)
    const miniBlink = Math.sin(time * 1.4 + idx * 2.3) > 0.96;
    [-16, 16].forEach((ex) => {
      if (miniBlink) {
        ctx.strokeStyle = '#221c24';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex - 6, -5);
        ctx.lineTo(ex + 6, -5);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#221c24';
        ctx.beginPath();
        ctx.arc(ex, -5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 2, -7.2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Snout / beak
    drawAnimalSnoutAndMouth(animal, true, false);

    // Optional Hat on waiting patient's head!
    if (outfit.hat) {
      ctx.save();
      ctx.translate(0, -34);
      if (outfit.hat === 'cap') {
        ctx.fillStyle = outfit.hatColor;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 4, 22, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Brim
        ctx.beginPath();
        ctx.ellipse(10, 5, 20, 5.5, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (outfit.hat === 'beanie') {
        ctx.fillStyle = outfit.hatColor;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 5, 22, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, -24, 0, 48, 9, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(0, -19, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (outfit.hat === 'sunhat') {
        ctx.fillStyle = outfit.hatColor;
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 5, 34, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 3, 20, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff5ca8';
        roundRect(ctx, -20, -2, 40, 5, 2.5);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();

    ctx.restore();
  }

  // --- Background Waiting Room Chairs with Actual Next 2 Animal Characters + Clinic Doorbell ---
  function drawWaitingRoomWindow(layout) {
    const chairs = layout.waitingChairs;
    const bell = layout.bell;
    const s = layout.scale;
    const nextList = state.nextAnimals || ['bunny', 'kitten'];
    const chairColors = [
      { back: '#ffd6eb', seat: '#ffadd6', stroke: '#e67cb0' },
      { back: '#d4f5ff', seat: '#a6e7ff', stroke: '#5ab4db' },
    ];

    // Draw both cozy clinic waiting chairs + seated animal characters (Chair 2 first, then Chair 1)
    [1, 0].forEach((idx) => {
      const ch = chairs[idx];
      const col = chairColors[idx];
      ctx.save();
      ctx.translate(ch.x, ch.y);

      // Wooden chair legs
      ctx.strokeStyle = '#b08968';
      ctx.lineWidth = 4 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22 * s, 14 * s);
      ctx.lineTo(-24 * s, 42 * s);
      ctx.moveTo(22 * s, 14 * s);
      ctx.lineTo(24 * s, 42 * s);
      ctx.stroke();

      // Padded chair backrest
      ctx.fillStyle = col.back;
      ctx.strokeStyle = col.stroke;
      ctx.lineWidth = 2.4;
      roundRect(ctx, -28 * s, -34 * s, 56 * s, 44 * s, 12 * s);
      ctx.fill();
      ctx.stroke();

      // Chair seat cushion
      ctx.fillStyle = col.seat;
      roundRect(ctx, -30 * s, 4 * s, 60 * s, 16 * s, 8 * s);
      ctx.fill();
      ctx.stroke();

      // Little armrests
      ctx.fillStyle = col.back;
      roundRect(ctx, -34 * s, -4 * s, 10 * s, 20 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, 24 * s, -4 * s, 10 * s, 20 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Actual animal character sitting in the chair!
      // Smoothly scoot Chair 2's animal into Chair 1 while a new patient walks up!
      const aid = nextList[idx];
      if (aid) {
        const scootT = patient.enterAnim < 1 ? 1 - patient.enterAnim : 0;
        const fromX = idx === 0 && scootT > 0 ? chairs[1].x : ch.x;
        const drawX = ch.x + (fromX - ch.x) * scootT;
        const drawY = ch.y - 12 * s - Math.sin(scootT * Math.PI) * 10 * s;
        drawMiniWaitingAnimal(aid, drawX, drawY, 0.52 * s, idx);
      }
    });

    // Hanging Rope Pendulum Brass Clinic Bell (grab & swing back-and-forth to ring!)
    const tip = getBellTip(layout);
    ctx.save();
    // Ceiling/wall wooden hook mount
    ctx.fillStyle = '#b08968';
    ctx.strokeStyle = '#7f5539';
    ctx.lineWidth = 2;
    roundRect(ctx, bell.anchorX - 14, bell.anchorY - 6, 28, 12, 5);
    ctx.fill();
    ctx.stroke();

    // Braided hanging rope
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bell.anchorX, bell.anchorY + 4);
    ctx.lineTo(tip.x, tip.y - 22);
    ctx.stroke();
    ctx.strokeStyle = '#faedcd';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(bell.anchorX, bell.anchorY + 4);
    ctx.lineTo(tip.x, tip.y - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    // Oversized swinging golden brass bell!
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(-bellPhys.angle);
    ctx.scale(1.94, 1.94);

    // Little swinging clapper underneath
    const clapperSwing = Math.max(-0.5, Math.min(0.5, bellPhys.angVel * 0.06));
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(Math.sin(clapperSwing) * 8, 16, 6, 0, Math.PI * 2);
    ctx.fill();

    // Bell crown ring
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -15, 5, 0, Math.PI * 2);
    ctx.stroke();

    // Brass bell body
    const bellGrad = ctx.createLinearGradient(-18, -10, 18, 14);
    bellGrad.addColorStop(0, '#fef08a');
    bellGrad.addColorStop(0.5, '#fbbf24');
    bellGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = bellGrad;
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.quadraticCurveTo(0, -16, 12, -10);
    ctx.quadraticCurveTo(16, 4, 22, 13);
    ctx.quadraticCurveTo(0, 18, -22, 13);
    ctx.quadraticCurveTo(-16, 4, -12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy brass shine
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.quadraticCurveTo(-11, 2, -14, 9);
    ctx.stroke();

    // Cute red pull-tassel dangling below clapper
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 19);
    ctx.lineTo(Math.sin(clapperSwing) * 6, 30);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(Math.sin(clapperSwing) * 6, 32, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  // --- Interactive Wall Eye Chart (Animal Symbols!) ---
  function drawWallEyeChart(layout) {
    const ec = layout.eyeChart;
    const needsEye = state.ailments.has('eyecheck');
    const glowing = eyeChartGlow > 0 || needsEye;

    ctx.save();
    if (glowing) {
      ctx.shadowColor = eyeChartGlow > 0 ? '#6366f1' : '#ffbe3b';
      ctx.shadowBlur = eyeChartGlow > 0 ? 16 : 10;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = eyeChartGlow > 0 ? '#6366f1' : needsEye ? '#f59e0b' : '#9dd5ef';
    ctx.lineWidth = glowing ? 3 : 2.5;
    roundRect(ctx, ec.x, ec.y, ec.w, ec.h, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 3 rows of cute animal eye-chart symbols
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cx = ec.x + ec.w / 2;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('⭐', cx, ec.y + 22);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('🐾  ❤️', cx, ec.y + 46);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('🌈 🦴 🐱', cx, ec.y + 68);
    ctx.restore();
  }

  // --- Exam Table Environment Props: Flavor Bottles, Cozy Blanket & Nitrile Gloves ---
  function drawTableProps(layout) {
    const s = layout.scale;

    // 1. Flavor Medicine Bottle Rack (Strawberry, Banana, Blueberry — 20% larger in middle of counter!)
    const fr = layout.flavorRack;
    const flavors = [
      { key: 'strawberry', emoji: '🍓', color: '#ff5ca8' },
      { key: 'banana', emoji: '🍌', color: '#ffd43b' },
      { key: 'blueberry', emoji: '🫐', color: '#6366f1' },
    ];
    ctx.save();
    ctx.translate(fr.x, fr.y);
    ctx.scale(1.68, 1.68);
    // Little wooden tray
    ctx.fillStyle = '#f3d5b5';
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 2;
    roundRect(ctx, -40 * s, 6 * s, 80 * s, 10 * s, 5);
    ctx.fill();
    ctx.stroke();

    flavors.forEach((fl, i) => {
      const bx = (i - 1) * 24 * s;
      const by = -4 * s;
      const selected = state.medicineFlavor === fl.key;
      ctx.save();
      ctx.translate(bx, by - (selected ? 4 * s : 0));
      if (selected) {
        ctx.shadowColor = fl.color;
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = fl.color;
      ctx.strokeStyle = selected ? '#ffffff' : '#5a4a42';
      ctx.lineWidth = selected ? 2.6 : 1.8;
      roundRect(ctx, -9 * s, -12 * s, 18 * s, 22 * s, 6);
      ctx.fill();
      ctx.stroke();
      // Bottle cap
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -5 * s, -17 * s, 10 * s, 5 * s, 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = `${Math.round(12 * s)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fl.emoji, 0, -1 * s);
      ctx.restore();
    });
    ctx.restore();

    // 1b. Glowing Magic Sparkle Vial beside the flavor bottles (+40% larger!)
    const mv = layout.magicVial;
    const pot = SHOT_POTIONS[shotState.potionIdx];
    const needFill = shotState.active && shotState.fill < 0.98;
    ctx.save();
    ctx.translate(mv.x, mv.y);
    ctx.scale(1.4, 1.4);
    if (needFill) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 7);
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 12 + pulse * 10;
    }
    // Soft table shadow
    ctx.fillStyle = 'rgba(20, 75, 70, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 14 * s, 18 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glass vial body
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.strokeStyle = needFill ? '#f59e0b' : '#64748b';
    ctx.lineWidth = needFill ? 2.6 : 2.2;
    roundRect(ctx, -14 * s, -14 * s, 28 * s, 28 * s, 9 * s);
    ctx.fill();
    // Swirling glowing magic potion inside vial!
    const vGrad = ctx.createLinearGradient(0, -8 * s, 0, 12 * s);
    vGrad.addColorStop(0, pot.c1);
    vGrad.addColorStop(0.5, pot.c2);
    vGrad.addColorStop(1, pot.c3);
    ctx.fillStyle = vGrad;
    roundRect(ctx, -11 * s, -6 * s, 22 * s, 18 * s, 6 * s);
    ctx.fill();
    // Floating sparkle dots inside potion
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4 * s, 2 * s + Math.sin(time * 5) * 2, 2.2 * s, 0, Math.PI * 2);
    ctx.arc(5 * s, 6 * s + Math.cos(time * 6) * 2, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
    // Vial outline & metallic rubber septum cap
    roundRect(ctx, -14 * s, -14 * s, 28 * s, 28 * s, 9 * s);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    roundRect(ctx, -9 * s, -21 * s, 18 * s, 8 * s, 3 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pot.c3;
    roundRect(ctx, -6 * s, -23 * s, 12 * s, 4 * s, 2 * s);
    ctx.fill();
    if (needFill) {
      ctx.font = `${Math.round(14 * s)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', 14 * s, -22 * s + Math.sin(time * 6) * 3);
    }
    ctx.restore();

    // 2b. Box of Nitrile Gloves sitting right on the exam counter beside Dr. Sparklehoof!
    const du = layout.diagUnit;
    ctx.save();
    ctx.translate(du.gloveX, du.gloveY);
    ctx.scale(1.375, 1.375);
    // Soft table shadow
    ctx.fillStyle = 'rgba(35, 95, 90, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 18 * s, 32 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -30 * s, -16 * s, 60 * s, 34 * s, 7 * s);
    ctx.fill();
    ctx.stroke();
    // White oval dispensing slot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, -3 * s, 18 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Nitrile glove peeking out of the box (pops up when clicked!)
    const gPop = Math.sin(wallDiag.glovePullAnim * Math.PI) * 12 * s;
    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -7 * s - gPop, 11 * s, 7.5 * s, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(8.5 * s)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GLOVES', 0, 10 * s);
    ctx.restore();

    // 3. Realistic 3D Folded Plush Blanket on the exam counter (pick up & drag onto patient!)
    if (!state.blanketOn && !blanketDrag.active) {
      const bs = layout.blanketSpot;
      const rf = blanketDrag.refoldAnim;
      const rfDrop = -18 * rf * s;
      const rfSquishX = 1 + Math.sin(rf * Math.PI) * 0.24;
      const rfSquishY = 1 - Math.sin(rf * Math.PI) * 0.2;
      ctx.save();
      ctx.translate(bs.x, bs.y + rfDrop);
      ctx.scale(1.25 * rfSquishX, 1.25 * rfSquishY);
      // Soft ambient shadow on exam table
      ctx.fillStyle = 'rgba(35, 95, 90, 0.18)';
      ctx.beginPath();
      ctx.ellipse(2 * s, 16 * s, 44 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fringe tassels peeking out on the right side
      ctx.strokeStyle = '#fff5fa';
      ctx.lineWidth = 2.2 * s;
      ctx.lineCap = 'round';
      for (let fy = -4 * s; fy <= 10 * s; fy += 4.5 * s) {
        ctx.beginPath();
        ctx.moveTo(36 * s, fy);
        ctx.lineTo(44 * s, fy + 2 * s);
        ctx.stroke();
      }

      // Bottom folded fleece layer (darker pink underside)
      const botGrad = ctx.createLinearGradient(0, 2 * s, 0, 15 * s);
      botGrad.addColorStop(0, '#f49ac1');
      botGrad.addColorStop(1, '#e377a8');
      ctx.fillStyle = botGrad;
      ctx.strokeStyle = '#c45588';
      ctx.lineWidth = 2;
      roundRect(ctx, -38 * s, 2 * s, 76 * s, 13 * s, 6.5 * s);
      ctx.fill();
      ctx.stroke();

      // Middle folded fleece layer with rounded U-fold on the left!
      const midGrad = ctx.createLinearGradient(0, -6 * s, 0, 6 * s);
      midGrad.addColorStop(0, '#ffc4df');
      midGrad.addColorStop(1, '#f7a1c8');
      ctx.fillStyle = midGrad;
      roundRect(ctx, -40 * s, -6 * s, 78 * s, 12 * s, 6 * s);
      ctx.fill();
      ctx.stroke();

      // Shaded crease line between folds
      ctx.strokeStyle = 'rgba(160, 50, 100, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-30 * s, 3 * s);
      ctx.lineTo(34 * s, 3 * s);
      ctx.stroke();

      // Top plush sloped surface of the folded blanket
      const topGrad = ctx.createLinearGradient(0, -22 * s, 0, -2 * s);
      topGrad.addColorStop(0, '#ffe3f1');
      topGrad.addColorStop(1, '#ffc2df');
      ctx.fillStyle = topGrad;
      ctx.beginPath();
      ctx.moveTo(-36 * s, -4 * s);
      ctx.quadraticCurveTo(-40 * s, -16 * s, -26 * s, -20 * s);
      ctx.lineTo(28 * s, -20 * s);
      ctx.quadraticCurveTo(40 * s, -16 * s, 38 * s, -4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cream satin trim stripe across top fold
      ctx.fillStyle = '#fff9fc';
      ctx.beginPath();
      ctx.moveTo(-34 * s, -9 * s);
      ctx.lineTo(35 * s, -9 * s);
      ctx.lineTo(36 * s, -5 * s);
      ctx.lineTo(-35 * s, -5 * s);
      ctx.closePath();
      ctx.fill();

      // Subtle soft woven quilt lines on top surface
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 1.4;
      for (let qx = -24 * s; qx <= 24 * s; qx += 12 * s) {
        ctx.beginPath();
        ctx.moveTo(qx - 4 * s, -19 * s);
        ctx.lineTo(qx + 4 * s, -10 * s);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Lollipop Treat Jar on the Exam Table (+20% larger!)
    const lj = layout.lollipopJar;
    ctx.save();
    ctx.translate(lj.x, lj.y);
    ctx.scale(1.2, 1.2);
    // Soft table shadow
    ctx.fillStyle = 'rgba(20, 75, 70, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 16 * s, 26 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3 colorful swirl lollipops peeking up inside/out of the open treat jar
    const pops = [
      { ox: -11 * s, oy: -20 * s, rot: -0.26, col: '#38bdf8' },
      { ox: 11 * s, oy: -19 * s, rot: 0.28, col: '#fbbf24' },
      { ox: 0, oy: -25 * s, rot: 0.04, col: '#ff5ca8' },
    ];
    pops.forEach((p) => {
      ctx.save();
      ctx.translate(p.ox, p.oy);
      ctx.rotate(p.rot);
      // White paper stick
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6 * s);
      ctx.lineTo(0, 26 * s);
      ctx.stroke();
      // Swirl candy head
      ctx.fillStyle = p.col;
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White candy swirl spiral
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5 * s, 0, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3 * s, Math.PI * 0.4, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();
    });

    // Clear glossy glass treat jar body
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -20 * s, -8 * s, 40 * s, 25 * s, 9 * s);
    ctx.fill();
    ctx.stroke();
    // Cute pastel-pink jar rim
    ctx.fillStyle = '#ff9ec8';
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 2;
    roundRect(ctx, -22 * s, -12 * s, 44 * s, 7 * s, 3.5 * s);
    ctx.fill();
    ctx.stroke();
    // Glossy glass reflection
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-13 * s, -2 * s);
    ctx.lineTo(-13 * s, 11 * s);
    ctx.stroke();
    ctx.restore();
  }

  // --- Standing Helium Balloon Air Tank on the Clinic Floor (hold to inflate, release to float, over-inflate to POP!) ---
  function drawBalloonTank(layout) {
    const s = layout.scale;
    const bt = layout.balloonTank;
    const pressed = balloonPump.active ? 2.5 * s : 0;

    ctx.save();
    ctx.translate(bt.x, bt.y);
    // Floor contact shadow right on clinic floor line
    ctx.fillStyle = 'rgba(30, 65, 80, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 32 * s, 26 * s, 6.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tall standing helium cylinder resting on floor
    const tankGrad = ctx.createLinearGradient(-20 * s, 0, 20 * s, 0);
    tankGrad.addColorStop(0, '#f472b6');
    tankGrad.addColorStop(0.35, '#ff85c0');
    tankGrad.addColorStop(0.78, '#ec4899');
    tankGrad.addColorStop(1, '#be185d');
    ctx.fillStyle = tankGrad;
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -20 * s, -28 * s, 40 * s, 60 * s, 16 * s);
    ctx.fill();
    ctx.stroke();

    // Rounded foot base ring resting on the floor
    ctx.fillStyle = '#9d174d';
    roundRect(ctx, -21 * s, 25 * s, 42 * s, 8 * s, 4 * s);
    ctx.fill();

    // Glossy vertical highlight strip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    roundRect(ctx, -13 * s, -20 * s, 6.5 * s, 40 * s, 3.2 * s);
    ctx.fill();

    // Cute white balloon emblem on tank front
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(2 * s, -2 * s, 8.5 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2 * s, 9 * s);
    ctx.quadraticCurveTo(-1.5 * s, 15 * s, 3 * s, 20 * s);
    ctx.stroke();

    // Steel neck collar
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    roundRect(ctx, -8 * s, -36 * s, 16 * s, 10 * s, 3 * s);
    ctx.fill();
    ctx.stroke();

    // Black rubber tilt-nozzle pointing up-left (tilts slightly when held!)
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6 * s, -34 * s);
    ctx.lineTo(-19 * s, -44 * s + pressed);
    ctx.lineTo(-15 * s, -49 * s + pressed);
    ctx.lineTo(-3 * s, -39 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass valve stem & green twist handwheel on top (depresses slightly when pumping!)
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.8;
    roundRect(ctx, -3.5 * s, -43 * s + pressed, 7 * s, 9 * s, 2 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = balloonPump.active ? '#4ade80' : '#22c55e';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    roundRect(ctx, -12 * s, -49 * s + pressed, 24 * s, 6.5 * s, 3.2 * s);
    ctx.fill();
    ctx.stroke();

    // Mini brass pressure dial gauge on right side of collar
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(13 * s, -35 * s, 6.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(13 * s, -35 * s);
    ctx.lineTo(16 * s, -38 * s);
    ctx.stroke();
    ctx.restore();
  }

  function drawClinicToys() {
    for (const t of toys) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.rot);
      if (t.kind === 'glove') {
        // Giant 200% oversized glossy nitrile rubber glove!
        ctx.scale(2.1, 2.1);
        ctx.fillStyle = t.color || '#38b6ff';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.8;
        ctx.lineJoin = 'round';
        // 4 fingers
        [-11, -4, 3, 10].forEach((fx, fi) => {
          const fh = fi === 1 || fi === 2 ? 19 : 16;
          roundRect(ctx, fx - 3.3, -24 - (fh - 16), 6.6, fh, 3.3);
          ctx.fill();
          ctx.stroke();
        });
        // Thumb sticking out the left
        ctx.save();
        ctx.translate(-15, -3);
        ctx.rotate(-0.65);
        roundRect(ctx, -3.5, -13, 7, 15, 3.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Palm body
        roundRect(ctx, -14.5, -11, 28, 22, 7);
        ctx.fill();
        ctx.stroke();
        // Rolled wrist cuff
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        roundRect(ctx, -13, 9, 25, 6.5, 3.2);
        ctx.fill();
        ctx.stroke();
        // Glossy nitrile shine on palm
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.ellipse(-5, -2, 3.5, 6, -0.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.font = '96px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.emoji, 0, 0);
      }
      ctx.restore();
    }
  }

  // --- Wall Height Measuring Chart (Stadiometer — scaled to match current character size!) ---
  function drawHeightChart(layout) {
    const s = layout.scale;
    const x = layout.heightChartX;
    const topY = Math.max(24, layout.tableY - 315 * s);
    const botY = layout.tableY;
    const chartW = 38 * s;
    const needsHeight = state.ailments.has('heightcheck');
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];

    ctx.save();
    // Glowing hint halo if patient needs height check!
    if (needsHeight) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 6);
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 12 + pulse * 10;
    }

    // Ruler board
    ctx.fillStyle = '#fff9db';
    ctx.strokeStyle = needsHeight ? '#f59e0b' : '#d4b86a';
    ctx.lineWidth = needsHeight ? 3.2 : 2.4;
    roundRect(ctx, x - chartW / 2, topY, chartW, botY - topY, 9);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Rainbow ruler tick marks
    const tickColors = ['#ff6ba9', '#ff9f43', '#4cd97b', '#38c8ff', '#a855f7'];
    let tickIdx = 0;
    for (let y = botY - 18 * s; y > topY + 18 * s; y -= 16 * s) {
      const isMajor = tickIdx % 2 === 0;
      ctx.strokeStyle = tickColors[tickIdx % tickColors.length];
      ctx.lineWidth = isMajor ? 2.8 : 1.8;
      ctx.beginPath();
      ctx.moveTo(x - chartW / 2 + 2, y);
      ctx.lineTo(x - chartW / 2 + (isMajor ? 22 : 13) * s, y);
      ctx.stroke();
      tickIdx++;
    }

    // Sliding Yellow Head-Measuring Arm!
    const restBarY = topY + 26 * s;
    const headBarY = layout.patientY - 118 * s;
    const barT = state.vitals.measuredHeight ? Math.max(0.85, heightBarAnim) : 0;
    const barY = restBarY + (headBarY - restBarY) * barT;

    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = '#c48a00';
    ctx.lineWidth = 2.4;
    const armLen = barT > 0.1 ? (x - layout.patientX + 26 * s) : 42 * s;
    roundRect(ctx, x - armLen, barY - 7 * s, armLen + 16 * s, 14 * s, 7);
    ctx.fill();
    ctx.stroke();

    // Cute readout pill when measured!
    if (state.vitals.measuredHeight) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.2;
      roundRect(ctx, x - 38 * s, topY - 28 * s, 76 * s, 24 * s, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#a16207';
      ctx.font = `800 ${Math.round(12 * s)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${animal.height}`, x, topY - 16 * s);
    }
    ctx.restore();
  }

  // --- Digital Animal Weigh Scale on Exam Table ---
  function drawWeighScale(layout) {
    const s = layout.scale;
    const x = layout.scaleX;
    const y = layout.tableY + 18;
    const w = 96 * s;
    const h = 34 * s;
    const needsWeight = state.ailments.has('weighcheck');
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];
    const pressOffset = scaleAnim > 0 ? Math.sin(scaleAnim * Math.PI) * 4 : 0;

    ctx.save();
    if (needsWeight) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 6);
      ctx.shadowColor = '#ffbe3b';
      ctx.shadowBlur = 12 + pulse * 10;
    }

    // Scale base
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = needsWeight ? '#f59e0b' : '#58b3a3';
    ctx.lineWidth = needsWeight ? 3 : 2.5;
    roundRect(ctx, x - w / 2, y - h / 2 + pressOffset, w, h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Soft teal weighing tray on top
    ctx.fillStyle = '#c8f7ec';
    ctx.strokeStyle = '#47a898';
    ctx.lineWidth = 2;
    roundRect(ctx, x - w * 0.44, y - h * 0.65 + pressOffset, w * 0.88, 12 * s, 6);
    ctx.fill();
    ctx.stroke();

    // Digital LED display on front of scale
    ctx.fillStyle = '#12283e';
    roundRect(ctx, x - w * 0.36, y - 2 + pressOffset, w * 0.72, 16 * s, 5);
    ctx.fill();

    ctx.fillStyle = state.vitals.weighed ? '#4ade80' : '#7dd3fc';
    ctx.font = `800 ${Math.round(11 * s)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.vitals.weighed ? animal.weight : '0.0 kg', x, y + 6 * s + pressOffset);

    ctx.restore();
  }

  // --- Warm Gentle Exam Light Beam for Ear Otoscope & Eye Exam ---
  function drawExamLightBeam(layout) {
    if (!examLight) return;
    const s = layout.scale;
    const alpha = Math.sin((examLight.timer / examLight.duration) * Math.PI) * 0.45;
    const fromX = unicorn.rightHand.x + 16;
    const fromY = unicorn.rightHand.y - 8;
    const toX = examLight.type === 'ear' ? layout.patientX - 28 * s : layout.patientX - 10 * s;
    const toY = examLight.type === 'ear' ? layout.patientY - 62 * s : layout.patientY - 40 * s;

    ctx.save();
    const grad = ctx.createLinearGradient(fromX, fromY, toX, toY);
    grad.addColorStop(0, `rgba(255, 245, 160, ${alpha * 1.4})`);
    grad.addColorStop(1, `rgba(255, 245, 180, ${alpha * 0.25})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX + 18 * s, toY - 18 * s);
    ctx.lineTo(toX + 18 * s, toY + 18 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- Clean Mint-Teal Veterinary Exam Table ---
  function drawExamTable(layout) {
    const y = layout.tableY;

    // Table top cushion
    const topGrad = ctx.createLinearGradient(0, y, 0, height);
    topGrad.addColorStop(0, '#99ebd8');
    topGrad.addColorStop(0.25, '#6cd9c2');
    topGrad.addColorStop(1, '#44b8a1');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, y, width, height - y);

    // Crisp white hygienic exam paper runner on right side
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    roundRect(ctx, layout.patientX - 125 * layout.scale, y + 6, 250 * layout.scale, height - y - 16, 16);
    ctx.fill();

    // Table edge highlight
    ctx.fillStyle = '#d4fff5';
    ctx.fillRect(0, y, width, 6);
    ctx.fillStyle = '#339e8a';
    ctx.fillRect(0, y + 26, width, 3);
  }

  function drawPatientShadow(layout) {
    const s = layout.scale;
    const walkX = patient.walkOff ? patient.walkOff.offsetX : 0;
    const chair0 = layout.waitingChairs[0];
    const t = Math.max(0, Math.min(1, patient.enterAnim));
    const ease = 1 - Math.pow(1 - t, 2.2);
    const sx = chair0.x + (layout.patientX - chair0.x) * ease + walkX;
    const sy = (chair0.y + 30 * s) + (layout.tableY + 26 - (chair0.y + 30 * s)) * ease;
    const sc = 0.48 + 0.52 * ease;
    ctx.save();
    ctx.fillStyle = 'rgba(40, 110, 100, 0.16)';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 72 * s * sc, 16 * s * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- 8 Adorable Custom Canvas-Drawn Animal Patients! ---
  function drawAnimalPatient(layout) {
    const animal = window.ClinicData.ANIMAL_MAP[state.animalId] || window.ClinicData.ANIMALS[0];
    const isSick = state.ailments.size > 0 && !state.healed;
    const isHappy = state.healed || patient.happyTimer > 0;

    // Walk up smoothly from Chair 1 in the background to the exam table!
    const chair0 = layout.waitingChairs[0];
    const enterT = Math.max(0, Math.min(1, patient.enterAnim));
    const ease = 1 - Math.pow(1 - enterT, 2.2);
    const walkingIn = enterT < 0.99;
    const enterStepPhase = enterT * Math.PI * 6;
    const enterBounce = walkingIn ? Math.abs(Math.sin(enterStepPhase)) * 18 : 0;
    const s = layout.scale * (0.56 + (1.97 - 0.56) * ease);

    const breathe = Math.sin(time * 3.1) * 2.5;
    const shiver = state.ailments.has('fever') ? Math.sin(time * 34) * 2.5 : 0;
    const walkX = patient.walkOff ? patient.walkOff.offsetX : 0;
    const walkBounce = patient.walkOff ? Math.abs(Math.sin(patient.walkOff.stepPhase)) * 15 : 0;
    const walkLean = patient.walkOff
      ? Math.sin(patient.walkOff.stepPhase) * 0.08 + 0.06
      : walkingIn
        ? Math.sin(enterStepPhase) * 0.08
        : 0;
    const wiggleRot = Math.sin(time * 18) * patient.wiggle * 0.08 + walkLean;

    const scaleHopT = scaleAnim > 0 ? Math.sin(scaleAnim * Math.PI) : 0;
    const scaleDx = (layout.scaleX - layout.patientX) * scaleHopT;
    const scaleArcY = Math.sin(scaleHopT * Math.PI) * 28;

    const baseX = chair0.x + (layout.patientX - chair0.x) * ease;
    const baseY = (chair0.y - 12 * layout.scale) + (layout.patientY - (chair0.y - 12 * layout.scale)) * ease;
    const px = baseX + scaleDx + walkX + shiver;
    const py = baseY + (patient.walkOff ? -walkBounce : patient.hopOffset) - enterBounce - scaleArcY;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(wiggleRot);
    ctx.scale(s, s);

    // --- Wagging Tail (behind body) ---
    drawAnimalTail(animal, isHappy);

    // --- Chubby Cute Body ---
    ctx.fillStyle = animal.primary;
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 32, 52, 46 + breathe * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft belly patch
    ctx.fillStyle = animal.secondary;
    ctx.beginPath();
    ctx.ellipse(0, 38, 33, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- Cute Animal Clothing: Shirt & Pants (clipped cleanly to exact body silhouette!) ---
    const outfit = ANIMAL_OUTFITS[animal.id] || ANIMAL_OUTFITS.puppy;
    if (state.clothing.pantsOn || state.clothing.shirtOn) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 32, 52, 46 + breathe * 0.5, 0, 0, Math.PI * 2);
      ctx.clip();

      if (state.clothing.pantsOn) {
        ctx.fillStyle = outfit.pants;
        ctx.fillRect(-56, 40, 112, 44);
        // Waistband trim
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fillRect(-56, 40, 112, 5);
        ctx.strokeStyle = '#3d3340';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-56, 40);
        ctx.lineTo(56, 40);
        ctx.stroke();
      }

      if (state.clothing.shirtOn) {
        ctx.fillStyle = outfit.shirt;
        ctx.fillRect(-56, -16, 112, 58);
        // Cozy stripe across shirt
        ctx.fillStyle = outfit.shirtStripe;
        ctx.fillRect(-56, 16, 112, 9);
        // Cute curved collar neckline
        ctx.fillStyle = animal.primary;
        ctx.strokeStyle = '#3d3340';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, -10, 18, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bottom shirt hem line
        ctx.strokeStyle = '#3d3340';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-56, 41);
        ctx.lineTo(56, 41);
        ctx.stroke();
      }
      ctx.restore();

      // Re-stroke outer body contour so clothing edges sit crisp & flush!
      ctx.strokeStyle = '#5a4a42';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 32, 52, 46 + breathe * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Little bottom feet with Removable Striped Socks & Sneakers!
    [-26, 26].forEach((fx, idx) => {
      const kick = idx === 1 && reflexKickAnim > 0 ? Math.sin(reflexKickAnim * Math.PI) : 0;
      const walkStep = patient.walkOff
        ? Math.sin(patient.walkOff.stepPhase + idx * Math.PI)
        : walkingIn
          ? Math.sin(enterStepPhase + idx * Math.PI)
          : 0;
      const stepX = walkStep * 10;
      const stepY = Math.max(0, -walkStep) * 11;
      ctx.save();
      ctx.translate(fx + kick * 10 + stepX, 72 - kick * 24 - stepY);
      ctx.rotate(-kick * 0.65 + walkStep * 0.2);

      // Bare paw base
      ctx.fillStyle = animal.id === 'panda' ? animal.accent : animal.primary;
      ctx.strokeStyle = '#5a4a42';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute Striped Sock!
      if (state.clothing.socksOn) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 16.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Colorful sock stripes
        ctx.fillStyle = outfit.sock;
        ctx.fillRect(-10, -9, 20, 4);
        ctx.fillRect(-12, -2, 24, 3.5);
      }

      // Cute Colorful Sneaker / Shoe!
      if (state.clothing.shoesOn) {
        ctx.fillStyle = outfit.shoe;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 18.5, 11.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // White rubber sole
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, -17, 7, 34, 5.5, 3);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });

    // Left front paw (resting, with optional Blood Pressure Cuff!)
    ctx.fillStyle = animal.id === 'panda' ? animal.accent : animal.primary;
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-42, 34, 15, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (bpUnitState.cuffAttached) {
      const puff = 1 + Math.min(0.28, bpUnitState.pressure / 520) + (bpPumpAnim > 0 ? Math.abs(Math.sin(bpPumpAnim * Math.PI * 3)) * 0.14 : 0);
      ctx.save();
      ctx.translate(-40, 29);
      ctx.rotate(-0.3);
      ctx.scale(puff, puff);
      ctx.fillStyle = '#8b5cf6';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      roundRect(ctx, -11, -8, 22, 16, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ddd6fe';
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }

    // Right front paw (lifted if broken paw OR wearing cozy cast!)
    const pawHurt = state.ailments.has('brokenpaw');
    ctx.save();
    ctx.translate(42, pawHurt || state.hasCast ? 24 : 34);
    ctx.rotate(pawHurt ? -0.45 + Math.sin(time * 9) * 0.1 : state.hasCast ? -0.35 : 0.3);
    if (state.hasCast) {
      // Cozy Pastel Plaster Cast with cute star/heart doodles!
      ctx.fillStyle = state.castColor || '#7ce8ff';
      ctx.strokeStyle = '#4a6b82';
      ctx.lineWidth = 2.5;
      roundRect(ctx, -16, -15, 36, 26, 12);
      ctx.fill();
      ctx.stroke();
      // Bandage wrap lines
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(-1, 10);
      ctx.moveTo(8, -14);
      ctx.lineTo(11, 10);
      ctx.stroke();
      // Cute doodle stamp on cast (customizable via Cast Decorator!)
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.castDoodle || '💖', 3, -1);
    } else {
      ctx.fillStyle = animal.id === 'panda' ? animal.accent : animal.primary;
      ctx.strokeStyle = '#5a4a42';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Red pulsing ouch rings if paw is hurt!
      if (pawHurt) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 8);
        ctx.strokeStyle = `rgba(255, 70, 90, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(4, 0, 19 + pulse * 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // --- Head & Ears ---
    ctx.save();
    ctx.translate(0, -34 + breathe * 0.6);

    drawAnimalEars(animal, isSick);

    // Main Head Circle
    ctx.fillStyle = animal.primary;
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Species face markings (puppy spot, panda patches, fox cheeks, kitten stripes)
    drawAnimalMarkings(animal);

    // Rosy / fever cheeks
    const hasFever = state.ailments.has('fever');
    ctx.fillStyle = hasFever ? 'rgba(255, 70, 80, 0.55)' : 'rgba(255, 130, 175, 0.38)';
    ctx.beginPath();
    ctx.ellipse(-28, 12, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.ellipse(28, 12, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (expressive: sick, itchy, dizzy, blinking, happy/heart!)
    drawAnimalEyes(animal, isSick, isHappy);

    // Snout / Beak / Mouth
    drawAnimalSnoutAndMouth(animal, isSick, isHappy);

    // --- Head Ailments (Fever heat lines, Cartoon Bump, Itchy Eye sparkles) ---
    if (hasFever) {
      // Rising heat waves & sweat drop
      ctx.strokeStyle = 'rgba(255, 90, 70, 0.7)';
      ctx.lineWidth = 2.6;
      [-20, 0, 20].forEach((hx, i) => {
        ctx.beginPath();
        const yOff = (time * 28 + i * 12) % 24;
        ctx.moveTo(hx, -46 - yOff);
        ctx.quadraticCurveTo(hx + 5, -52 - yOff, hx, -58 - yOff);
        ctx.stroke();
      });
      // Sweat drop
      ctx.fillStyle = '#5ce1ff';
      ctx.beginPath();
      ctx.moveTo(34, -24);
      ctx.quadraticCurveTo(40, -14, 34, -12);
      ctx.quadraticCurveTo(28, -14, 34, -24);
      ctx.fill();
    }

    if (state.ailments.has('bump')) {
      // Cartoon pulsing pink bump on top of head with tiny orbiting stars!
      const bp = 1 + Math.sin(time * 8) * 0.1;
      ctx.save();
      ctx.translate(10, -42);
      ctx.scale(bp, bp);
      ctx.fillStyle = '#ff7b9c';
      ctx.strokeStyle = '#c43e66';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 11, 0, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Orbiting little dizzy stars
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⭐', Math.cos(time * 5) * 18, -12 + Math.sin(time * 5) * 4);
      ctx.fillText('💫', Math.cos(time * 5 + Math.PI) * 18, -12 + Math.sin(time * 5 + Math.PI) * 4);
      ctx.restore();
    }

    // --- Optional Cute Removable Hat on Top of Animal's Head! ---
    if (state.clothing.hasHat && state.clothing.hatOn) {
      ctx.save();
      ctx.translate(0, -40);
      if (outfit.hat === 'cap') {
        // Cute baseball cap
        ctx.fillStyle = outfit.hatColor;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 4, 26, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cap visor
        ctx.beginPath();
        ctx.ellipse(12, 4, 24, 6.5, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (outfit.hat === 'beanie') {
        // Cozy knit beanie with pom-pom
        ctx.fillStyle = outfit.hatColor;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 6, 25, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Ribbed cuff
        ctx.fillStyle = '#fef3c7';
        roundRect(ctx, -27, -2, 54, 10, 5);
        ctx.fill();
        ctx.stroke();
        // Fluffy pom-pom
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(0, -24, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (outfit.hat === 'sunhat') {
        // Cute pastel sun hat with ribbon
        ctx.fillStyle = outfit.hatColor;
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 4, 38, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 2, 22, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Pink ribbon band
        ctx.fillStyle = '#ff6ba9';
        roundRect(ctx, -22, -3, 44, 6, 3);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore(); // end head

    // --- Body Ailments ---
    if (state.ailments.has('tummy')) {
      // Greenish tummy swirl!
      ctx.save();
      ctx.translate(0, 38);
      ctx.rotate(time * 3);
      ctx.strokeStyle = '#58c964';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.5; a += 0.25) {
        const rr = a * 1.7;
        const sx = Math.cos(a) * rr;
        const sy = Math.sin(a) * rr;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (state.ailments.has('scrape')) {
      // Little pink boo-boo scratch on cheek/shoulder
      ctx.save();
      ctx.translate(-28, -24);
      ctx.strokeStyle = '#ff4d79';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -5);
      ctx.lineTo(7, 5);
      ctx.moveTo(-7, 5);
      ctx.lineTo(7, -5);
      ctx.stroke();
      ctx.restore();
    }

    if (state.ailments.has('heartbeat')) {
      // Pulsing stethoscope target heart on chest
      const hp = 1 + Math.sin(time * 6.5) * 0.14;
      ctx.save();
      ctx.translate(0, 22);
      ctx.scale(hp, hp);
      ctx.font = '20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💓', 0, 0);
      ctx.restore();
    }

    if (state.ailments.has('germs')) {
      // Cute goofy wobbling green cartoon germs & spots!
      const germSpots = [
        { x: -56, y: -32, p: 0 },
        { x: 58, y: -22, p: 2.1 },
        { x: -46, y: 12, p: 4.2 },
      ];
      germSpots.forEach((g) => {
        const gx = g.x + Math.sin(time * 4 + g.p) * 6;
        const gy = g.y + Math.cos(time * 3.5 + g.p) * 5;
        ctx.fillStyle = '#6fe368';
        ctx.strokeStyle = '#2d8a34';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(gx, gy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny goofy germ eyes
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(gx - 3, gy - 1, 2.5, 0, Math.PI * 2);
        ctx.arc(gx + 3, gy - 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18241a';
        ctx.beginPath();
        ctx.arc(gx - 3, gy - 1, 1.2, 0, Math.PI * 2);
        ctx.arc(gx + 3, gy - 1, 1.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // --- Applied Cute Star Bandages (stay on patient!) ---
    for (const b of state.appliedBandages) {
      ctx.save();
      ctx.translate(b.ox, b.oy);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      roundRect(ctx, -17, -7, 34, 14, 7);
      ctx.fill();
      ctx.stroke();
      // Bandage center pad
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      roundRect(ctx, -6, -5, 12, 10, 3);
      ctx.fill();
      ctx.font = '9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', 0, 0.5);
      ctx.restore();
    }

    // --- Cozy Quilted Blanket & Cuddle Teddy tucked onto Patient! ---
    if (state.blanketOn) {
      ctx.save();
      ctx.fillStyle = '#ffd1e6';
      ctx.strokeStyle = '#ff7eb8';
      ctx.lineWidth = 2.6;
      roundRect(ctx, -50, 26, 100, 48, 18);
      ctx.fill();
      ctx.stroke();
      // Soft white trim & heart pattern
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, -50, 26, 100, 10, 6);
      ctx.fill();
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💖   ⭐   💖', 0, 52);
      // Cuddly mini teddy tucked in beside patient!
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('🧸', -30, 22);
      ctx.restore();
    }

    // --- Applied Reward Stickers ---
    for (const st of state.stickers) {
      ctx.font = '18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.emoji, st.ox, st.oy);
    }

    // --- Attached ECG Heart Leads on Chest ---
    if (state.vitals.ecgAttached) {
      const pads = [
        { x: -16, y: 18, c: '#ff5c7a' },
        { x: 16, y: 18, c: '#ffd43b' },
        { x: 0, y: 36, c: '#4ade80' },
      ];
      pads.forEach((pad) => {
        ctx.fillStyle = pad.c;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pad.x, pad.y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // --- Attached Glowing Blue O2 Pulse Oximeter Clip on Left Paw ---
    if (state.vitals.o2Attached) {
      ctx.save();
      ctx.translate(-48, 34);
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      roundRect(ctx, -10, -8, 20, 16, 6);
      ctx.fill();
      ctx.stroke();
      // Blinking cyan oxygen LED
      const ledOn = Math.sin(time * 8) > -0.2;
      ctx.fillStyle = ledOn ? '#7df9ff' : '#0369a1';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // --- Visual Checkup Clue Bubbles (for Pre-Readers!) ---
    const pulse = 1 + Math.sin(time * 6) * 0.12;
    if (state.ailments.has('earcheck')) {
      ctx.save();
      ctx.translate(-42, -62);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👂', 0, 0);
      ctx.restore();
    }
    if (state.ailments.has('eyecheck')) {
      ctx.save();
      ctx.translate(38, -46);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👁️', 0, 0);
      ctx.restore();
    }
    if (state.ailments.has('ecgcheck')) {
      ctx.save();
      ctx.translate(0, 26);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📈', 0, 0);
      ctx.restore();
    }
    if (state.ailments.has('o2check')) {
      ctx.save();
      ctx.translate(-52, 34);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🫧', 0, 0);
      ctx.restore();
    }
    if (state.ailments.has('bpcheck')) {
      ctx.save();
      ctx.translate(-48, 14);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💪', 0, 0);
      ctx.restore();
    }
    if (state.ailments.has('reflexcheck')) {
      ctx.save();
      ctx.translate(42, 70);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔨', 0, 0);
      ctx.restore();
    }
    if (state.ailments.has('castartcheck') && state.hasCast) {
      ctx.save();
      ctx.translate(54, 4);
      ctx.scale(pulse, pulse);
      ctx.font = '19px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎨', 0, 0);
      ctx.restore();
    }

    // --- Prickly Splinters / Burrs Ailment (pluck with Tweezers!) ---
    if (state.ailments.has('splinters')) {
      const splinters = [
        { x: -34, y: -18, a: -0.5 },
        { x: -24, y: 12, a: -0.8 },
        { x: 30, y: 4, a: 0.6 },
      ];
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      splinters.forEach((sp) => {
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(sp.a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -14);
        ctx.moveTo(-4, -6);
        ctx.lineTo(4, -10);
        ctx.stroke();
        ctx.restore();
      });
    }

    // --- Cough / Sniffles Puffs (clear with Bubble Mist Nebulizer!) ---
    if (state.ailments.has('cough')) {
      for (let i = 0; i < 3; i++) {
        const p = ((time * 1.1 + i * 0.33) % 1);
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.75;
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(-8 - p * 34, -14 - p * 12 + Math.sin(time * 4 + i) * 3, 6 + p * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // --- Sugar-Bug Teeth Clue (brush with Sparkle Toothbrush!) ---
    if (state.ailments.has('teeth')) {
      ctx.save();
      ctx.translate(0, -14);
      ctx.scale(pulse, pulse);
      ctx.font = '18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦷', 0, 0);
      ctx.restore();
    }

    // --- Sparkling Pearly Grin After Toothbrushing! ---
    if (sparkleGrinAnim > 0) {
      ctx.save();
      ctx.translate(0, -14);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      roundRect(ctx, -14, -6, 28, 12, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = '14px system-ui, sans-serif';
      ctx.fillText('✨', -18, -8);
      ctx.fillText('✨', 18, 4);
      ctx.restore();
    }

    // --- Cozy Translucent Bubble-Mist Nebulizer Mask! ---
    if (nebulizerAnim > 0) {
      const a = Math.min(1, nebulizerAnim * 2);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(0, -20);
      ctx.fillStyle = 'rgba(167, 243, 208, 0.65)';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Soothing minty mist bubbles rising from mask
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let m = 0; m < 4; m++) {
        const mx = -14 + m * 9 + Math.sin(time * 6 + m) * 4;
        const my = -14 - ((time * 26 + m * 8) % 22);
        ctx.beginPath();
        ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // --- #3 Brave Patient Reaction, #4 Post-Shot Star Band-Aid Spot, & #6 Rainbow Sparkle Wave! ---
    if (shotState.spot) {
      const spX = shotState.spot.ox;
      const spY = shotState.spot.oy;
      ctx.save();
      ctx.translate(spX, spY);
      if (shotState.spot.bandaged) {
        // Cute mini star-shaped band-aid!
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⭐', 0, 1);
      } else {
        // Glowing pulsing target dot inviting a tap for a mini star band-aid!
        const spPulse = 1 + Math.sin(time * 8) * 0.22;
        ctx.scale(spPulse, spPulse);
        ctx.fillStyle = 'rgba(255, 190, 59, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff6ba9';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // #3 Brave Patient floating reaction when filled syringe approaches!
    if (shotState.active && shotState.fill > 0.15) {
      const distToPat = Math.hypot(shotState.x - layout.patientX, shotState.y - layout.patientY);
      if (distToPat < 190 * layout.scale) {
        ctx.save();
        ctx.font = '24px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const reactEmoji = shotState.pushing ? '😮' : shotState.brave ? '😌💖' : '🥺';
        ctx.fillText(reactEmoji, 0, -96 + Math.sin(time * 6) * 3);
        ctx.restore();
      }
    }

    // #6 Rainbow Sparkle Wave rippling outward across the patient right after the shot!
    if (shotState.waveAnim > 0) {
      const prog = 1 - shotState.waveAnim;
      const waveR = 16 + prog * 115;
      ctx.save();
      ctx.globalAlpha = shotState.waveAnim * 0.9;
      ctx.strokeStyle = '#ff6ba9';
      ctx.lineWidth = 8 * shotState.waveAnim;
      ctx.beginPath();
      ctx.arc(0, 14, waveR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 5 * shotState.waveAnim;
      ctx.beginPath();
      ctx.arc(0, 14, Math.max(4, waveR - 10), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#38e8ff';
      ctx.lineWidth = 3 * shotState.waveAnim;
      ctx.beginPath();
      ctx.arc(0, 14, Math.max(2, waveR - 18), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawAnimalTail(animal, isHappy) {
    const wag = Math.sin(time * (isHappy ? 14 : 4)) * (isHappy ? 0.35 : 0.12);
    ctx.save();
    ctx.translate(46, 52);
    ctx.rotate(wag);
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.4;

    if (animal.id === 'puppy' || animal.id === 'kitten' || animal.id === 'fox') {
      ctx.fillStyle = animal.id === 'fox' ? animal.primary : animal.accent;
      ctx.beginPath();
      ctx.ellipse(16, -6, animal.id === 'fox' ? 22 : 16, animal.id === 'fox' ? 11 : 7, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (animal.id === 'fox') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(30, -14, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (animal.id === 'bunny' || animal.id === 'bear' || animal.id === 'panda') {
      ctx.fillStyle = animal.id === 'panda' ? animal.accent : animal.secondary;
      ctx.beginPath();
      ctx.arc(10, 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (animal.id === 'piggy') {
      ctx.strokeStyle = '#ff7eb0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(14, -4, 8, 0, Math.PI * 1.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAnimalEars(animal, isSick) {
    const droop = isSick ? 0.22 : 0;
    ctx.strokeStyle = '#5a4a42';
    ctx.lineWidth = 2.5;

    if (animal.id === 'bunny') {
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 22, -32);
        ctx.rotate(side * (0.15 + droop * 1.4));
        ctx.fillStyle = animal.primary;
        ctx.beginPath();
        ctx.ellipse(0, -24, 12, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = animal.accent;
        ctx.beginPath();
        ctx.ellipse(0, -22, 6, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (animal.id === 'puppy') {
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 38, -14);
        ctx.rotate(side * (0.35 + droop));
        ctx.fillStyle = animal.accent;
        ctx.beginPath();
        ctx.ellipse(0, 14, 14, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (animal.id === 'kitten' || animal.id === 'fox') {
      const h = animal.id === 'fox' ? 38 : 30;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 28, -26);
        ctx.rotate(side * (0.25 + droop * 0.6));
        ctx.fillStyle = animal.primary;
        ctx.beginPath();
        ctx.moveTo(-14, 6);
        ctx.lineTo(0, -h);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = animal.id === 'fox' ? '#fff6eb' : '#ffb5d8';
        ctx.beginPath();
        ctx.moveTo(-7, 2);
        ctx.lineTo(0, -h + 11);
        ctx.lineTo(7, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    } else if (animal.id === 'duckling') {
      // Cute fluffy feather tuft on top of head!
      ctx.fillStyle = animal.primary;
      ctx.beginPath();
      ctx.ellipse(-5, -45, 7, 12, -0.35, 0, Math.PI * 2);
      ctx.ellipse(6, -46, 6, 11, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Bear, Panda, Piggy round ears
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 32, -28);
        ctx.fillStyle = animal.id === 'panda' ? animal.accent : animal.primary;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (animal.id !== 'panda') {
          ctx.fillStyle = animal.id === 'piggy' ? animal.accent : animal.secondary;
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }
  }

  function drawAnimalMarkings(animal) {
    if (animal.id === 'puppy') {
      // Cute brown spot over left eye
      ctx.fillStyle = animal.accent;
      ctx.beginPath();
      ctx.ellipse(-17, -6, 15, 13, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (animal.id === 'panda') {
      // Classic panda eye patches
      ctx.fillStyle = animal.accent;
      ctx.beginPath();
      ctx.ellipse(-17, -5, 13, 11, -0.25, 0, Math.PI * 2);
      ctx.ellipse(17, -5, 13, 11, 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (animal.id === 'fox') {
      // White fox cheek tufts
      ctx.fillStyle = '#fff6eb';
      ctx.beginPath();
      ctx.ellipse(-26, 14, 20, 14, 0.2, 0, Math.PI * 2);
      ctx.ellipse(26, 14, 20, 14, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (animal.id === 'kitten') {
      // Forehead tabby stripes
      ctx.strokeStyle = animal.accent;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      [-8, 0, 8].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx, -38);
        ctx.lineTo(sx, -28);
        ctx.stroke();
      });
    }
  }

  function drawAnimalEyes(animal, isSick, isHappy) {
    const blinking = patient.blinkTimer < 0 && !isHappy;
    const itchy = state.ailments.has('itchyeye');
    const fever = state.ailments.has('fever');

    [-17, 17].forEach((ex, idx) => {
      if (isHappy && state.healed) {
        // Joyful sparkly curved eyes!
        ctx.strokeStyle = animal.id === 'panda' ? '#ffffff' : '#2a2020';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, -4, 7.5, Math.PI + 0.35, -0.35);
        ctx.stroke();
      } else if (itchy) {
        // Squinty > < eyes with little tear drop!
        ctx.strokeStyle = animal.id === 'panda' ? '#ffffff' : '#2a2020';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (idx === 0) {
          ctx.moveTo(ex - 6, -9);
          ctx.lineTo(ex + 5, -5);
          ctx.lineTo(ex - 6, -1);
        } else {
          ctx.moveTo(ex + 6, -9);
          ctx.lineTo(ex - 5, -5);
          ctx.lineTo(ex + 6, -1);
        }
        ctx.stroke();
        // Tiny tear sparkle
        ctx.fillStyle = '#5ce1ff';
        ctx.beginPath();
        ctx.arc(ex + (idx === 0 ? -7 : 7), 3, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (fever) {
        // Dizzy swirly fever eyes
        ctx.strokeStyle = animal.id === 'panda' ? '#ffffff' : '#2a2020';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(ex, -5, 6.5, time * 5, time * 5 + Math.PI * 1.45);
        ctx.stroke();
      } else if (blinking) {
        ctx.strokeStyle = animal.id === 'panda' ? '#ffffff' : '#2a2020';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex - 6, -5);
        ctx.lineTo(ex + 6, -5);
        ctx.stroke();
      } else {
        // Big adorable glossy eyes
        ctx.fillStyle = '#221c24';
        ctx.beginPath();
        ctx.arc(ex, -5, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 2.3, -7.5, 2.8, 0, Math.PI * 2);
        ctx.arc(ex + 2.2, -3, 1.3, 0, Math.PI * 2);
        ctx.fill();

        // Worried sad eyebrows when sick
        if (isSick) {
          ctx.strokeStyle = '#5a4a42';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ex - 7, idx === 0 ? -15 : -19);
          ctx.lineTo(ex + 7, idx === 0 ? -19 : -15);
          ctx.stroke();
        }
      }
    });
  }

  function drawAnimalSnoutAndMouth(animal, isSick, isHappy) {
    if (animal.id === 'duckling') {
      // Cute orange duck bill
      ctx.fillStyle = animal.accent;
      ctx.strokeStyle = '#b35c00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 10, 15, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (patient.mouthOpenTimer > 0) {
        ctx.fillStyle = '#ff6b8b';
        ctx.beginPath();
        ctx.ellipse(0, 13, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (animal.id === 'piggy') {
      // Cute piggy snout!
      ctx.fillStyle = '#ff94be';
      ctx.strokeStyle = '#c44b82';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 9, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b83d6f';
      ctx.beginPath();
      ctx.ellipse(-5, 9, 2.5, 3.8, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 9, 2.5, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft muzzle
      ctx.fillStyle = animal.secondary;
      ctx.beginPath();
      ctx.ellipse(0, 12, 19, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute nose
      ctx.fillStyle = animal.nose;
      ctx.beginPath();
      ctx.ellipse(0, 6, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth
    ctx.strokeStyle = '#4a3230';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    if (patient.mouthOpenTimer > 0) {
      ctx.fillStyle = '#ff6b8b';
      ctx.beginPath();
      ctx.ellipse(0, 20, 8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isHappy) {
      ctx.beginPath();
      ctx.arc(0, 16, 9, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (isSick) {
      ctx.beginPath();
      ctx.arc(0, 24, 7, Math.PI + 0.35, -0.35);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 15, 7, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }

  // --- Oversized Cartoon-Realistic 2D Vector Medical Instruments Held by Dr. Sparklehoof! ---
  function drawRealisticTool(toolId, x, y, rot = 0, scale = 1.25, opts = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.shadowColor = 'rgba(20, 40, 70, 0.24)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (toolId === 'shot') {
      // Oversized Magic Syringe with live moving plunger & glowing liquid level!
      const fill = opts && opts.fill !== undefined ? Math.max(0, Math.min(1, opts.fill)) : 1;
      const pot = (opts && opts.potion) || SHOT_POTIONS[0];
      const plungeShift = (1 - fill) * 32; // plunger slides right into barrel as fill drains!
      ctx.rotate(-0.35);
      // Plunger thumb ring & rod (moves smoothly with fill level!)
      ctx.strokeStyle = '#7e22ce';
      ctx.fillStyle = pot.c1;
      ctx.lineWidth = 2.4;
      roundRect(ctx, -44 + plungeShift, -9, 7, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e9d5ff';
      ctx.fillRect(-37 + plungeShift, -3.5, Math.max(4, 16 + (32 - plungeShift) * 0.45), 7);
      ctx.strokeRect(-37 + plungeShift, -3.5, Math.max(4, 16 + (32 - plungeShift) * 0.45), 7);
      // Finger flange
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#64748b';
      roundRect(ctx, -23, -15, 6, 30, 3);
      ctx.fill();
      ctx.stroke();
      // Glass barrel
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -18, -10, 44, 20, 4);
      ctx.fill();
      // Glowing magic liquid inside (shrinks smoothly toward needle hub as fill drains!)
      const liqW = Math.round(36 * fill);
      if (liqW > 2) {
        const liqGrad = ctx.createLinearGradient(22 - liqW, 0, 22, 0);
        liqGrad.addColorStop(0, pot.c1);
        liqGrad.addColorStop(0.5, pot.c2);
        liqGrad.addColorStop(1, pot.c3);
        ctx.fillStyle = liqGrad;
        roundRect(ctx, 22 - liqW, -7, liqW, 14, 2);
        ctx.fill();
      }
      // Rubber stopper inside barrel
      ctx.fillStyle = '#475569';
      roundRect(ctx, 18 - liqW, -7.5, 4.5, 15, 1.5);
      ctx.fill();
      // Barrel outline + measurement ticks
      roundRect(ctx, -18, -10, 44, 20, 4);
      ctx.stroke();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      for (let tx = -10; tx <= 18; tx += 7) {
        ctx.beginPath();
        ctx.moveTo(tx, -10);
        ctx.lineTo(tx, -4);
        ctx.stroke();
      }
      // Nozzle hub & gentle silver needle tip
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      roundRect(ctx, 26, -5, 7, 10, 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(33, 0);
      ctx.lineTo(50, 0);
      ctx.stroke();
    } else if (toolId === 'thermometer') {
      // Oversized Classic Old-School Glass Thermometer with Red Liquid Column & Silver Bulb!
      ctx.rotate(-0.35);
      // Clear glossy glass tube
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -44, -8, 76, 16, 8);
      ctx.fill();
      ctx.stroke();
      // Cream scale backing strip inside glass
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-36, -5, 62, 10);
      // Bright red liquid column inside glass!
      ctx.fillStyle = '#ef4444';
      roundRect(ctx, -16, -3, 46, 6, 3);
      ctx.fill();
      // Classic metallic-red glass bulb tip on right end
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(34, 0, 10, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Crisp degree tick marks along the glass
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      for (let tx = -34; tx <= 20; tx += 6) {
        const major = tx % 12 === 0;
        ctx.beginPath();
        ctx.moveTo(tx, -8);
        ctx.lineTo(tx, major ? -2 : -4.5);
        ctx.stroke();
      }
      // Glossy specular glass reflection
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-36, -5);
      ctx.lineTo(24, -5);
      ctx.stroke();
    } else if (toolId === 'stethoscope') {
      // Oversized Stethoscope Chestpiece + Pink Tubing
      ctx.strokeStyle = '#ff5ca8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.quadraticCurveTo(-36, 12, 0, 16);
      ctx.quadraticCurveTo(22, 18, 20, -2);
      ctx.stroke();
      // Silver Y earpieces at top-left
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-26, -24);
      ctx.lineTo(-34, -36);
      ctx.moveTo(-26, -24);
      ctx.lineTo(-16, -35);
      ctx.stroke();
      // Shiny silver circular chestpiece
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(20, -4, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38c8ff';
      ctx.beginPath();
      ctx.arc(20, -4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(16, -8, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (toolId === 'bp') {
      // Oversized Blood Pressure Cuff + Squeeze Bulb + Gauge
      ctx.fillStyle = '#8b5cf6';
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 2.6;
      roundRect(ctx, -28, -18, 42, 32, 8);
      ctx.fill();
      ctx.stroke();
      // Velcro stripe
      ctx.fillStyle = '#c4b5fd';
      roundRect(ctx, -22, -6, 30, 10, 4);
      ctx.fill();
      // Tube to squeeze bulb & dial
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(26, 16, 16, 26);
      ctx.stroke();
      // Mini dial gauge
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(24, -14, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(24, -14);
      ctx.lineTo(30, -20);
      ctx.stroke();
      // Squeeze bulb
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(14, 26, 10, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (toolId === 'reflex') {
      // Oversized Reflex Hammer (metallic handle + orange triangular rubber head!)
      ctx.rotate(-0.4);
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -38, -4.5, 56, 9, 4);
      ctx.fill();
      ctx.stroke();
      // Classic triangular orange rubber head
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(12, -24);
      ctx.lineTo(34, 0);
      ctx.lineTo(12, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (toolId === 'ecg') {
      // Oversized 3 Colored ECG Electrode Pads with Curly Leads
      const pads = [
        { x: -16, y: -12, c: '#ff5c7a' },
        { x: 16, y: -12, c: '#ffd43b' },
        { x: 0, y: 14, c: '#4ade80' },
      ];
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;
      pads.forEach((p) => {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(p.x * 0.4, 34, 0, 38);
        ctx.stroke();
      });
      pads.forEach((p) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (toolId === 'o2') {
      // Oversized Blue Pulse Oximeter Clip
      ctx.fillStyle = '#0ea5e9';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2.6;
      roundRect(ctx, -24, -18, 48, 36, 12);
      ctx.fill();
      ctx.stroke();
      // Glowing cyan screen
      ctx.fillStyle = '#0c1e33';
      roundRect(ctx, -16, -11, 32, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#38e8ff';
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('99%', 0, 0);
    } else if (toolId === 'otoscope') {
      // Oversized Doctor's Ear Otoscope with Warm Glowing Cone!
      ctx.rotate(-0.2);
      // Handle
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.6;
      roundRect(ctx, -12, -4, 18, 38, 8);
      ctx.fill();
      ctx.stroke();
      // Silver head
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#475569';
      roundRect(ctx, -16, -24, 32, 22, 7);
      ctx.fill();
      ctx.stroke();
      // Magnifying glass lens
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(-8, -13, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tapered black speculum cone pointing right
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(16, -21);
      ctx.lineTo(36, -16);
      ctx.lineTo(36, -10);
      ctx.lineTo(16, -5);
      ctx.closePath();
      ctx.fill();
      // Warm light glow at tip
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(37, -13, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (toolId === 'eyelight') {
      // Oversized Realistic Direct Ophthalmoscope (Real Clinical Eye Inspection Tool!)
      ctx.rotate(-0.18);
      // Textured chrome & indigo battery handle
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      roundRect(ctx, -11, 2, 18, 38, 6);
      ctx.fill();
      ctx.stroke();
      // Knurled grip rings on handle
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;
      for (let gy = 10; gy <= 32; gy += 6) {
        ctx.beginPath();
        ctx.moveTo(-9, gy);
        ctx.lineTo(5, gy);
        ctx.stroke();
      }
      // Chrome locking collar neck
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      roundRect(ctx, -12, -6, 20, 9, 3);
      ctx.fill();
      ctx.stroke();
      // Classic paddle-shaped ophthalmoscope head
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -16, -38, 28, 33, 8);
      ctx.fill();
      ctx.stroke();
      // Side diopter focus wheel peeking out the left edge
      ctx.fillStyle = '#6366f1';
      ctx.strokeStyle = '#312e81';
      ctx.lineWidth = 1.8;
      roundRect(ctx, -20, -28, 6, 15, 3);
      ctx.fill();
      ctx.stroke();
      // Viewing aperture lens in center of head
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, -23, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Front light aperture & warm examination beam!
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(12, -23, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
      ctx.beginPath();
      ctx.moveTo(14, -27);
      ctx.lineTo(42, -38);
      ctx.lineTo(42, -8);
      ctx.lineTo(14, -19);
      ctx.closePath();
      ctx.fill();
    } else if (toolId === 'scale') {
      // Oversized Mini Digital Weigh Scale
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 2.8;
      roundRect(ctx, -28, -18, 56, 36, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ccfbf1';
      roundRect(ctx, -22, -13, 44, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, -18, 5, 36, 10, 3);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.font = '800 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('0.0 kg', 0, 10);
    } else if (toolId === 'height') {
      // Mini Vertical Rainbow Wall Height Chart (1:1 match with the clinic wall height gauge!)
      ctx.fillStyle = '#fff9db';
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2.6;
      roundRect(ctx, -15, -36, 30, 72, 6);
      ctx.fill();
      ctx.stroke();
      const rainbow = ['#ff5ca8', '#ff9f43', '#4cd97b', '#38c8ff', '#a855f7'];
      for (let i = 0; i < 7; i++) {
        const ty = -26 + i * 9;
        ctx.strokeStyle = rainbow[i % rainbow.length];
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-13, ty);
        ctx.lineTo(i % 2 === 0 ? 5 : -2, ty);
        ctx.stroke();
      }
      // Cute blue sliding height pointer
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      roundRect(ctx, 2, -16, 18, 9, 4);
      ctx.fill();
      ctx.stroke();
    } else if (toolId === 'tweezers') {
      // Oversized Shiny Metallic Medical Tweezers
      ctx.rotate(-0.35);
      ctx.strokeStyle = '#475569';
      ctx.fillStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.quadraticCurveTo(-8, -14, 34, -7);
      ctx.lineTo(34, -2);
      ctx.quadraticCurveTo(-8, -7, -26, 0);
      ctx.quadraticCurveTo(-8, 7, 34, 2);
      ctx.lineTo(34, 7);
      ctx.quadraticCurveTo(-8, 14, -34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (toolId === 'toothbrush') {
      // Oversized Sparkly Toothbrush with Foamy Bristles!
      ctx.rotate(-0.25);
      ctx.fillStyle = '#06b6d4';
      ctx.strokeStyle = '#155e75';
      ctx.lineWidth = 2.5;
      roundRect(ctx, -40, -5, 76, 11, 5.5);
      ctx.fill();
      ctx.stroke();
      // White & mint bristles
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.8;
      roundRect(ctx, 14, -17, 22, 13, 4);
      ctx.fill();
      ctx.stroke();
      // Bubbly toothpaste swirl!
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.arc(20, -19, 5, 0, Math.PI * 2);
      ctx.arc(27, -20, 6, 0, Math.PI * 2);
      ctx.arc(33, -18, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (toolId === 'nebulizer') {
      // Oversized Translucent Mint Bubble-Mist Mask
      ctx.fillStyle = 'rgba(167, 243, 208, 0.85)';
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Elastic strap & mist hose
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(6, 34, 20, 34);
      ctx.stroke();
      // Cute sparkle mist puffs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, -4, 5, 0, Math.PI * 2);
      ctx.arc(6, -6, 6, 0, Math.PI * 2);
      ctx.arc(2, 4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (toolId === 'medicine') {
      // Oversized Silver Medicine Spoon filled with Selected Flavor Syrup!
      const flavor = FLAVORS[state.medicineFlavor] || FLAVORS.strawberry;
      ctx.rotate(-0.18);
      // Spoon handle
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -40, -4, 44, 8, 4);
      ctx.fill();
      ctx.stroke();
      // Spoon bowl
      ctx.beginPath();
      ctx.ellipse(18, 0, 20, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glossy flavor syrup inside spoon!
      ctx.fillStyle = flavor.color;
      ctx.beginPath();
      ctx.ellipse(18, -1, 15, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(14, -4, 6, 2.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (toolId === 'bandage') {
      // Oversized Colorful Star Band-Aid Strip!
      ctx.rotate(-0.25);
      ctx.fillStyle = '#ff9f43';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.8;
      roundRect(ctx, -34, -14, 68, 28, 14);
      ctx.fill();
      ctx.stroke();
      // White center gauze pad
      ctx.fillStyle = '#fff7ed';
      roundRect(ctx, -12, -11, 24, 22, 5);
      ctx.fill();
      // Breathable dots
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      [-23, -18, 18, 23].forEach((dx) => {
        ctx.beginPath();
        ctx.arc(dx, -4, 2, 0, Math.PI * 2);
        ctx.arc(dx, 4, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.font = '16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', 0, 1);
    } else if (toolId === 'cast') {
      // Oversized Plaster Cast Wrap Roll!
      ctx.fillStyle = '#f0fdf4';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.6;
      // Unrolling plaster strip
      roundRect(ctx, 2, 2, 34, 16, 5);
      ctx.fill();
      ctx.stroke();
      // Cylinder roll
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-8, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Inner cardboard core
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.arc(-8, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (toolId === 'castart') {
      // Oversized Artist Paintbrush dipped in Rainbow Pink Paint!
      ctx.rotate(-0.45);
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.4;
      roundRect(ctx, -38, -5, 48, 10, 5);
      ctx.fill();
      ctx.stroke();
      // Silver ferrule
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      roundRect(ctx, 8, -7, 12, 14, 2);
      ctx.fill();
      ctx.stroke();
      // Paint-dipped bristles
      ctx.fillStyle = '#ec4899';
      ctx.strokeStyle = '#9d174d';
      ctx.beginPath();
      ctx.moveTo(20, -8);
      ctx.quadraticCurveTo(38, -10, 42, 0);
      ctx.quadraticCurveTo(38, 10, 20, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (toolId === 'icepack') {
      // Oversized Classic Ice Bag Pack!
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.quadraticCurveTo(-30, 0, -24, 18);
      ctx.quadraticCurveTo(0, 28, 24, 18);
      ctx.quadraticCurveTo(30, 0, 10, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White screw cap on top
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0284c7';
      roundRect(ctx, -11, -24, 22, 11, 4);
      ctx.fill();
      ctx.stroke();
      ctx.font = '18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❄️', 0, 6);
    } else if (toolId === 'drops') {
      // Oversized Eye Dropper Bottle with Hanging Droplet!
      ctx.rotate(0.45);
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2.6;
      roundRect(ctx, -16, -26, 32, 34, 10);
      ctx.fill();
      ctx.stroke();
      // Dropper nozzle
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(8, 8);
      ctx.lineTo(3, 24);
      ctx.lineTo(-3, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sparkling blue droplet
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.quadraticCurveTo(6, 34, 0, 37);
      ctx.quadraticCurveTo(-6, 34, 0, 26);
      ctx.fill();
    } else if (toolId === 'lollipop') {
      // Oversized Rainbow Swirl Lollipop!
      ctx.rotate(-0.2);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(0, 42);
      ctx.stroke();
      ctx.fillStyle = '#ff6ba9';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spiral candy swirl
      ctx.strokeStyle = '#fff0f7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.8; a += 0.25) {
        const rr = a * 1.4;
        const sx = Math.cos(a) * rr;
        const sy = Math.sin(a) * rr;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else {
      ctx.font = '36px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💖', 0, 0);
    }

    ctx.restore();
  }

  // --- Tool Held in Dr. Sparklehoof's Hoof During Treatment ---
  function drawActiveToolInHoof() {
    if (!toolAnim) return;
    const wobble = Math.sin(time * 16) * 0.16;
    drawRealisticTool(toolAnim.toolId, unicorn.rightHand.x + 14, unicorn.rightHand.y - 10, wobble, 1.54);
  }

  // --- Interactive Draggable Magic X-Ray Scanner Paddle (Tummy Surprises + Unicorn Easter Egg + Snap 📸!) ---
  function drawXrayOverlay(layout) {
    const s = layout.scale;
    const pScale = s * 1.97;
    const docS = s * 2.26;
    if (!xrayScanner.initialized) {
      xrayScanner.x = layout.patientX;
      xrayScanner.y = layout.patientY;
      xrayScanner.initialized = true;
    }
    const sx = xrayScanner.x;
    const sy = xrayScanner.y;
    const boxW = 166 * s * 1.35;
    const boxH = 194 * s * 1.35;
    const left = sx - boxW * 0.5;
    const top = sy - boxH * 0.5;

    ctx.save();
    // Side ergonomic scanner grip handle on the left edge
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    roundRect(ctx, left - 20, sy - 34, 22, 68, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, left - 14, sy - 20, 7, 40, 3.5);
    ctx.fill();

    // Outer glowing dark-navy X-Ray Scanner Window frame
    ctx.save();
    ctx.shadowColor = 'rgba(56, 232, 255, 0.45)';
    ctx.shadowBlur = 18;
    roundRect(ctx, left, top, boxW, boxH, 24);
    ctx.fillStyle = 'rgba(9, 28, 58, 0.84)';
    ctx.fill();
    ctx.strokeStyle = '#4cecff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Clip to the inside of the magic X-ray window so sweeping reveals whatever is underneath!
    ctx.save();
    roundRect(ctx, left + 2, top + 2, boxW - 4, boxH - 4, 22);
    ctx.clip();

    // Scanning horizontal laser beam
    const scanY = top + ((time * 105) % boxH);
    ctx.fillStyle = 'rgba(76, 236, 255, 0.24)';
    ctx.fillRect(left, scanY - 4, boxW, 8);

    // 1. ANIMAL PATIENT'S LIVE SKELETON + HEART + BROKEN PAW + SILLY TUMMY SURPRISE!
    const px = layout.patientX;
    const py = layout.patientY + patient.hopOffset;
    ctx.strokeStyle = 'rgba(165, 246, 255, 0.9)';
    ctx.lineWidth = 4 * pScale;
    ctx.lineCap = 'round';
    // Spine
    ctx.beginPath();
    ctx.moveTo(px, py - 24 * pScale);
    ctx.lineTo(px, py + 56 * pScale);
    ctx.stroke();
    // Ribs
    for (let r = 0; r < 3; r++) {
      const ry = py + (2 + r * 13) * pScale;
      ctx.beginPath();
      ctx.moveTo(px - 22 * pScale, ry);
      ctx.quadraticCurveTo(px, ry - 4 * pScale, px + 22 * pScale, ry);
      ctx.stroke();
    }
    // Cute skull outline
    ctx.beginPath();
    ctx.arc(px, py - 42 * pScale, 24 * pScale, 0, Math.PI * 2);
    ctx.stroke();
    // Cute little X-ray eye sockets
    ctx.fillStyle = 'rgba(165, 246, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(px - 9 * pScale, py - 44 * pScale, 4.5 * pScale, 0, Math.PI * 2);
    ctx.arc(px + 9 * pScale, py - 44 * pScale, 4.5 * pScale, 0, Math.PI * 2);
    ctx.fill();

    // Right paw bone (glows red if broken!)
    const needsCast = state.ailments.has('brokenpaw');
    ctx.strokeStyle = needsCast ? '#ff6b6b' : 'rgba(165, 246, 255, 0.9)';
    ctx.lineWidth = needsCast ? 5.5 * pScale : 4 * pScale;
    ctx.beginPath();
    ctx.moveTo(px + 22 * pScale, py + 16 * pScale);
    ctx.lineTo(px + 48 * pScale, py + 22 * pScale);
    ctx.stroke();
    if (needsCast) {
      ctx.font = `${Math.round(22 * pScale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦴', px + 44 * pScale, py + 20 * pScale);
    }

    // Glowing beating pink heart inside ribcage!
    const hp = 1 + Math.sin(time * 7) * 0.16;
    ctx.save();
    ctx.translate(px, py + 13 * pScale);
    ctx.scale(hp, hp);
    ctx.font = `${Math.round(22 * pScale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💖', 0, 0);
    ctx.restore();

    // SILLY HIDDEN TUMMY SURPRISE (tap it to giggle & play silly sound!)
    const tWig = xrayScanner.tummyWiggle > 0 ? Math.sin(time * 36) * 0.35 * xrayScanner.tummyWiggle : Math.sin(time * 3) * 0.08;
    const tBounce = xrayScanner.tummyWiggle > 0 ? Math.abs(Math.sin(time * 24)) * 8 * xrayScanner.tummyWiggle : 0;
    ctx.save();
    ctx.translate(px, py + 42 * pScale - tBounce);
    ctx.rotate(tWig);
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 10;
    ctx.font = `${Math.round(24 * pScale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(xrayScanner.tummyItem.emoji, xrayScanner.ateLollipop ? -12 * pScale : 0, 0);
    if (xrayScanner.ateLollipop) {
      ctx.fillText('🍭', 14 * pScale, -2 * pScale);
    }
    ctx.restore();

    // 2. SECRET EASTER EGG: DR. SPARKLEHOOF'S UNICORN SKELETON + SPARKLING HORN + RAINBOW HEART!
    const dx = layout.doctorX;
    const dy = layout.doctorHeadY;
    ctx.save();
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.92)';
    ctx.lineWidth = 3.5 * docS;
    ctx.lineCap = 'round';
    // Unicorn skull
    ctx.beginPath();
    ctx.ellipse(dx, dy - 6 * docS, 28 * docS, 24 * docS, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Glowing magical golden-rainbow spiral horn!
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 4 * docS;
    ctx.beginPath();
    ctx.moveTo(dx - 8 * docS, dy - 28 * docS);
    ctx.lineTo(dx, dy - 78 * docS);
    ctx.lineTo(dx + 8 * docS, dy - 28 * docS);
    ctx.stroke();
    // Spine & ribs
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.88)';
    ctx.lineWidth = 3.5 * docS;
    ctx.beginPath();
    ctx.moveTo(dx, dy + 20 * docS);
    ctx.lineTo(dx, dy + 115 * docS);
    ctx.stroke();
    for (let r = 0; r < 3; r++) {
      const ry = dy + (52 + r * 16) * docS;
      ctx.beginPath();
      ctx.moveTo(dx - 24 * docS, ry);
      ctx.quadraticCurveTo(dx, ry - 4 * docS, dx + 24 * docS, ry);
      ctx.stroke();
    }
    // Rainbow beating heart!
    ctx.save();
    ctx.translate(dx, dy + 72 * docS);
    ctx.scale(hp, hp);
    ctx.font = `${Math.round(24 * docS)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌈', 0, -10 * docS);
    ctx.fillText('💖', 0, 8 * docS);
    ctx.restore();
    ctx.restore();

    // White camera shutter flash inside the scanner!
    if (xrayScanner.flash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${xrayScanner.flash * 0.9})`;
      ctx.fillRect(left, top, boxW, boxH);
    }
    ctx.restore();

    // Top-right Close button (✖)
    const closeX = left + boxW - 14;
    const closeY = top + 14;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(closeX, closeY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✕', closeX, closeY + 0.5);

    // Bottom-center glowing Camera Shutter button (📸) to snap & print to the wall lightbox!
    const shutX = sx;
    const shutY = top + boxH + 4;
    ctx.save();
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(shutX, shutY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📸', shutX, shutY + 1);
    ctx.restore();

    ctx.restore();
  }

  function drawBalloons(layout) {
    // Live inflating balloon attached to the floor helium tank nozzle!
    if (balloonPump.active && layout && layout.balloonTank) {
      const bt = layout.balloonTank;
      const r = balloonPump.r;
      const stress = Math.max(0, (r - balloonPump.maxR * 0.65) / (balloonPump.maxR * 0.35));
      const jitterX = stress > 0 ? Math.sin(time * 52) * stress * 4 : 0;
      const jitterY = stress > 0 ? Math.cos(time * 47) * stress * 2.5 : 0;
      const bx = bt.nozzleX + jitterX;
      const by = bt.nozzleY - r * 0.92 + jitterY;
      ctx.save();
      // Balloon neck stretched over the nozzle
      ctx.fillStyle = balloonPump.color;
      ctx.beginPath();
      ctx.moveTo(bt.nozzleX - 4, bt.nozzleY + 2);
      ctx.lineTo(bx - 6, by + r * 0.88);
      ctx.lineTo(bx + 6, by + r * 0.88);
      ctx.lineTo(bt.nozzleX + 4, bt.nozzleY + 2);
      ctx.closePath();
      ctx.fill();
      // Inflating balloon body
      ctx.fillStyle = balloonPump.color;
      ctx.strokeStyle = stress > 0.4 ? '#fef08a' : '#ffffff';
      ctx.lineWidth = 2.4 + stress * 1.5;
      ctx.beginPath();
      ctx.ellipse(bx, by, r * (0.88 + stress * 0.08), r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glossy shine
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath();
      ctx.ellipse(bx - r * 0.28, by - r * 0.28, r * 0.18, r * 0.3, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const b of balloons) {
      ctx.save();
      // Longer graceful wavy balloon cord
      const sway = Math.sin(time * 3 + b.phase) * 10;
      ctx.strokeStyle = 'rgba(100, 120, 150, 0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y + b.r);
      ctx.bezierCurveTo(
        b.x + sway,
        b.y + b.r + 30,
        b.x - sway,
        b.y + b.r + 60,
        b.x + sway * 0.4,
        b.y + b.r + 86
      );
      ctx.stroke();
      // Balloon body
      ctx.fillStyle = b.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.r * 0.88, b.r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Shine
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.2, b.r * 0.32, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticles() {
    for (const p of particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 7);
        ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFloatingEmojis() {
    for (const f of floatingEmojis) {
      const alpha = Math.max(0, Math.min(1, f.life / 0.45));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `${f.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.emoji, f.x, f.y);
      ctx.restore();
    }
  }

  function drawDragGhost() {
    const layout = getLayout();

    // Wall-mounted Temp / Ear Otoscope / Eye Scope held in Dr. Sparklehoof's hoof while dragging!
    if (wallDiag.draggingTool) {
      if (wallDiag.overPatient) {
        ctx.save();
        ctx.strokeStyle = '#ffbe3b';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(layout.patientX, layout.patientY - 6, 114 * layout.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawRealisticTool(wallDiag.draggingTool, wallDiag.dragX, wallDiag.dragY, Math.sin(time * 8) * 0.08, 1.48);
      return;
    }

    // Wall-mounted 3-lead ECG Electrodes held in Dr. Sparklehoof's hoof while dragging!
    if (ecgDrag.active) {
      if (ecgDrag.overPatient) {
        ctx.save();
        ctx.strokeStyle = '#ffbe3b';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(layout.patientX, layout.patientY - 6, 114 * layout.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawRealisticTool('ecg', ecgDrag.x, ecgDrag.y, Math.sin(time * 8) * 0.08, 1.42);
      return;
    }

    // Wall-mounted Purple BP Cuff held in Dr. Sparklehoof's hoof while dragging!
    if (bpUnitState.draggingCuff) {
      if (bpUnitState.overPatient) {
        ctx.save();
        ctx.strokeStyle = '#ffbe3b';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(layout.patientX, layout.patientY - 6, 114 * layout.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawRealisticTool('bp', bpUnitState.dragX, bpUnitState.dragY, Math.sin(time * 8) * 0.08, 1.42);
      return;
    }

    // Unfolded billowing quilted blanket held by Dr. Sparklehoof while dragging!
    if (shotState.active) {
      const pot = SHOT_POTIONS[shotState.potionIdx];
      const overPat = isPointOverPatient(shotState.x, shotState.y, 42);
      if (overPat && shotState.fill > 0.15) {
        ctx.save();
        ctx.strokeStyle = shotState.pushing ? '#4ade80' : '#ffbe3b';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(layout.patientX, layout.patientY - 6, 108 * layout.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const squirtTilt = shotState.squirtAnim > 0 ? -0.35 * shotState.squirtAnim : Math.sin(time * 7) * 0.05;
      drawRealisticTool('shot', shotState.x, shotState.y, squirtTilt, 1.48, {
        fill: shotState.fill,
        potion: pot,
      });
      return;
    }
    if (lollipopDrag.active) {
      if (lollipopDrag.overPatient) {
        ctx.save();
        ctx.strokeStyle = '#ffbe3b';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(layout.patientX, layout.patientY - 6, 108 * layout.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const tilt = Math.sin(time * 8) * 0.08;
      drawRealisticTool('lollipop', lollipopDrag.x, lollipopDrag.y, tilt, 1.66);
      return;
    }
    if (blanketDrag.active) {
      if (blanketDrag.overPatient) {
        ctx.save();
        ctx.strokeStyle = '#ffbe3b';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(layout.patientX, layout.patientY - 6, 114 * layout.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(blanketDrag.x, blanketDrag.y + 38);
      ctx.rotate(Math.sin(time * 8) * 0.07);
      ctx.scale(1.3, 1.3);
      ctx.shadowColor = 'rgba(40, 80, 120, 0.24)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 8;

      // Large, plush billowing unfolded fleece blanket draped from Dr. Sparklehoof's hoof!
      const bGrad = ctx.createLinearGradient(-56, -24, 56, 74);
      bGrad.addColorStop(0, '#ffe3f1');
      bGrad.addColorStop(0.55, '#ffc4df');
      bGrad.addColorStop(1, '#f49ac1');
      ctx.fillStyle = bGrad;
      ctx.strokeStyle = '#c45588';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-42, -26);
      ctx.quadraticCurveTo(0, -36, 42, -26);
      ctx.quadraticCurveTo(68, 22, 60, 62);
      ctx.quadraticCurveTo(28, 76, 0, 66);
      ctx.quadraticCurveTo(-28, 76, -60, 62);
      ctx.quadraticCurveTo(-68, 22, -42, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft draped fabric fold shadows
      ctx.strokeStyle = 'rgba(185, 70, 125, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, -18);
      ctx.quadraticCurveTo(-28, 22, -22, 62);
      ctx.moveTo(18, -18);
      ctx.quadraticCurveTo(28, 22, 22, 62);
      ctx.stroke();

      // Cream satin top border trim
      ctx.fillStyle = '#fff9fc';
      ctx.strokeStyle = '#d96698';
      ctx.lineWidth = 2.2;
      roundRect(ctx, -42, -28, 84, 14, 7);
      ctx.fill();
      ctx.stroke();

      // Cozy quilted diamond stitching
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.lineWidth = 2;
      [-28, 0, 28].forEach((qx) => {
        ctx.beginPath();
        ctx.moveTo(qx - 12, -8);
        ctx.lineTo(qx + 12, 48);
        ctx.moveTo(qx + 12, -8);
        ctx.lineTo(qx - 12, 48);
        ctx.stroke();
      });

      // Soft fringe tassels along the bottom edge
      ctx.strokeStyle = '#fff5fa';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let fx = -48; fx <= 48; fx += 12) {
        ctx.beginPath();
        ctx.moveTo(fx, 64);
        ctx.lineTo(fx + Math.sin(time * 8 + fx) * 2.5, 76);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (!dragGhost) return;

    // Glowing drop ring around the patient when dragging a tool!
    if (dragGhost.overPatient) {
      ctx.save();
      ctx.strokeStyle = '#ffbe3b';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(layout.patientX, layout.patientY - 6, 102 * layout.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw the oversized realistic medical instrument directly in Dr. Sparklehoof's hoof!
    const tilt = Math.sin(time * 8) * 0.06;
    drawRealisticTool(dragGhost.tool.id, dragGhost.x, dragGhost.y, tilt, 1.28);
  }

  function renderToolIcon(targetCanvas, toolId) {
    if (!targetCanvas || !toolId) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 68;
    targetCanvas.width = size * dpr;
    targetCanvas.height = size * dpr;
    const prevCtx = ctx;
    try {
      ctx = targetCanvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);
      const iconScale =
        toolId === 'eyelight' || toolId === 'otoscope' ? 0.73 :
        toolId === 'ecg' || toolId === 'bp' ? 0.75 :
        toolId === 'stethoscope' ? 0.73 :
        toolId === 'height' ? 0.77 :
        toolId === 'scale' ? 0.84 :
        0.69;
      const offsetY = toolId === 'eyelight' ? size * 0.58 : size * 0.51;
      drawRealisticTool(toolId, size * 0.5, offsetY, 0, iconScale);
      ctx.restore();
    } finally {
      ctx = prevCtx;
    }
  }

  return {
    init,
    setPatientState,
    setDoctorOutfit,
    startWalkOff,
    setDragGhost,
    isClientPointOverPatient,
    triggerToolEffect,
    triggerTreat,
    triggerPetAndSticker,
    spawnBalloon,
    triggerHealCelebration,
    renderToolIcon,
  };
})();
