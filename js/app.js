// Dr. Sparklehoof's Animal Clinic — Main Game Controller (Zero-Text Kid-Friendly Visual Edition)
(() => {
  const Data = window.ClinicData;
  const Audio = window.ClinicAudio;
  const Canvas = window.ClinicCanvas;

  const STORAGE_KEY = 'unicorn_clinic_save_v1';
  const DEFAULT_OUTFIT = { hat: 'mirror', glasses: 'none', coat: 'white', gloves: 'purple' };
  let save = loadSave();

  const clinic = {
    mode: 'clinic', // 'clinic' | 'freeplay'
    caseIdx: 0,
    freeAnimalIdx: 0,
    treatedTools: new Set(), // tools applied to current patient
    hasCast: false,
    xrayOn: false,
    healedCurrent: false,
    bannerTimer: null,
    autoNextTimer: null,
  };

  const els = {
    toolList: document.getElementById('tool-list'),
    canvas: document.getElementById('clinic-canvas'),
    hudMoodIcon: document.getElementById('hud-mood-icon'),
    hudHealthBar: document.getElementById('hud-health-bar'),
    hudNeeds: document.getElementById('hud-needs'),
    btnXray: document.getElementById('btn-xray'),
    btnTreat: document.getElementById('btn-treat'),
    btnPet: document.getElementById('btn-pet'),
    btnBalloon: document.getElementById('btn-balloon'),
    btnNextPatient: document.getElementById('btn-next-patient'),
    btnSound: document.getElementById('btn-sound'),
    btnDressup: document.getElementById('btn-dressup'),
    btnRefresh: document.getElementById('btn-refresh-clinic'),
    dressupPopover: document.getElementById('dressup-popover'),
    dressupRows: document.getElementById('dressup-rows'),
    btnDressupRandom: document.getElementById('btn-dressup-random'),
    btnDressupClose: document.getElementById('btn-dressup-close'),
    btnModeClinic: document.getElementById('btn-mode-clinic'),
    btnModeFreeplay: document.getElementById('btn-mode-freeplay'),
    healedCount: document.getElementById('healed-count'),
    banner: document.getElementById('heal-banner'),
    bannerBadge: document.getElementById('heal-badge'),
    bannerTitle: document.getElementById('heal-title'),
    nurseReaction: document.getElementById('nurse-reaction'),
    nurseAvatar: document.getElementById('nurse-avatar'),
    tabChart: document.getElementById('tab-chart'),
    tabStickers: document.getElementById('tab-stickers'),
    viewChart: document.getElementById('view-chart'),
    viewStickers: document.getElementById('view-stickers'),
    patientCard: document.getElementById('patient-card'),
    patientDots: document.getElementById('patient-dots'),
    btnPrevPatient: document.getElementById('btn-prev-patient'),
    btnNextChart: document.getElementById('btn-next-chart'),
    stickerList: document.getElementById('sticker-list'),
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          healedCases: Array.isArray(parsed.healedCases) ? parsed.healedCases : [],
          outfit: parsed.outfit ? { ...DEFAULT_OUTFIT, ...parsed.outfit } : { ...DEFAULT_OUTFIT },
        };
      }
    } catch (_) {}
    return { healedCases: [], outfit: { ...DEFAULT_OUTFIT } };
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
  }

  function getActiveCase() {
    return Data.CASES[clinic.caseIdx] || Data.CASES[0];
  }

  function getCurrentAnimal() {
    if (clinic.mode === 'freeplay') {
      return Data.ANIMALS[clinic.freeAnimalIdx] || Data.ANIMALS[0];
    }
    const c = getActiveCase();
    return Data.ANIMAL_MAP[c.animal] || Data.ANIMALS[0];
  }

  // Build Medical Bag tool cards (no-op when left sidebar is removed)
  function renderToolShelf() {
    if (!els.toolList) return;
    els.toolList.innerHTML = '';
    for (const tool of Data.TOOLS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'tool-card';
      card.dataset.toolId = tool.id;
      card.style.setProperty('--tool-color', tool.color);
      card.setAttribute('aria-label', tool.name);
      card.title = tool.name;
      card.innerHTML = `<div class="tool-swatch">${tool.icon}</div>`;

      let startX = 0, startY = 0, dragging = false;
      card.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        startX = e.clientX;
        startY = e.clientY;
        dragging = false;

        const onMove = (ev) => {
          if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
            dragging = true;
          }
          if (dragging) {
            Canvas.setDragGhost({ tool, clientX: ev.clientX, clientY: ev.clientY });
          }
        };

        const onUp = (ev) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          Canvas.setDragGhost(null);
          if (dragging && Canvas.isClientPointOverPatient(ev.clientX, ev.clientY)) {
            applyTool(tool.id);
          } else {
            const animal = getCurrentAnimal();
            setNurseEmoji(`${tool.icon} 👉 ${animal.emoji}`);
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });

      els.toolList.appendChild(card);
    }
    updateVisualHints();
  }

  function getNextCaseIndex(fromIdx) {
    const nextUnhealed = Data.CASES.findIndex(
      (c, idx) => idx > fromIdx && !save.healedCases.includes(c.id)
    );
    if (nextUnhealed !== -1) return nextUnhealed;
    return (fromIdx + 1) % Data.CASES.length;
  }

  function loadCurrentPatient(animateEnter = true) {
    clearTimeout(clinic.autoNextTimer);
    clearTimeout(clinic.bannerTimer);
    els.banner.classList.add('hidden');
    clinic.treatedTools.clear();
    clinic.hasCast = false;
    clinic.healedCurrent = false;
    clinic.xrayOn = false;

    const animal = getCurrentAnimal();
    const activeCase = getActiveCase();

    const ailments = clinic.mode === 'clinic'
      ? activeCase.needs.map((tid) => Data.TOOL_MAP[tid].ailment)
      : [];

    const nextIdx1 = getNextCaseIndex(clinic.caseIdx);
    const nextIdx2 = getNextCaseIndex(nextIdx1);
    const nextAnimals = clinic.mode === 'clinic'
      ? [
          Data.CASES[nextIdx1].animal,
          Data.CASES[nextIdx2].animal,
        ]
      : [
          Data.ANIMALS[(clinic.freeAnimalIdx + 1) % Data.ANIMALS.length].id,
          Data.ANIMALS[(clinic.freeAnimalIdx + 2) % Data.ANIMALS.length].id,
        ];

    Canvas.setPatientState({
      animalId: animal.id,
      ailments,
      hasCast: false,
      castColor: activeCase.castColor || '#7ce8ff',
      xrayOn: false,
      healed: false,
      nextAnimals,
      resetDecorations: true,
      animateEnter,
    });

    setNurseEmoji(clinic.mode === 'clinic' ? `${animal.emoji} 🤒 ➡️ 🩺` : `${animal.emoji} 🎨 🩺`);
    syncHudAndUi();
  }

  function applyTool(toolId) {
    const tool = Data.TOOL_MAP[toolId];
    if (!tool) return;
    const animal = getCurrentAnimal();

    Audio.playToolSound(toolId);

    if (toolId === 'cast' || toolId === 'castart') {
      clinic.hasCast = true;
    }

    if (clinic.mode === 'freeplay') {
      Canvas.setPatientState({ hasCast: clinic.hasCast, healed: true });
      Canvas.triggerToolEffect(toolId);
      setNurseEmoji(`${tool.icon} ➡️ ${animal.emoji} 💖`);
      syncHudAndUi();
      return;
    }

    // Clinic Patient Care Mode
    const activeCase = getActiveCase();
    const wasNeeded = activeCase.needs.includes(toolId) && !clinic.treatedTools.has(toolId);
    clinic.treatedTools.add(toolId);

    const remainingNeeds = activeCase.needs.filter((id) => !clinic.treatedTools.has(id));
    const remainingAilments = remainingNeeds.map((id) => Data.TOOL_MAP[id].ailment);
    const justHealed = remainingNeeds.length === 0 && !clinic.healedCurrent;

    if (justHealed) {
      clinic.healedCurrent = true;
      if (!save.healedCases.includes(activeCase.id)) {
        save.healedCases.push(activeCase.id);
        persistSave();
      }
    }

    Canvas.setPatientState({
      ailments: remainingAilments,
      hasCast: clinic.hasCast,
      healed: clinic.healedCurrent,
    });
    Canvas.triggerToolEffect(toolId, { healedNow: justHealed });

    if (justHealed) {
      Audio.playHappyHeal();
      showBanner('🏆⭐⭐⭐', `${animal.emoji}💖✨`);
      setNurseEmoji(`🎉 ${animal.emoji} 💖 🏆`);
      clearTimeout(clinic.autoNextTimer);
      clinic.autoNextTimer = setTimeout(() => {
        if (clinic.mode === 'clinic' && clinic.healedCurrent) {
          Canvas.startWalkOff(() => {
            if (clinic.mode === 'clinic' && clinic.healedCurrent) {
              goToNextPatient();
            }
          });
        }
      }, 1500);
    } else if (wasNeeded) {
      Audio.playAnimalHappy();
      setNurseEmoji(`${tool.icon} ✅ ${animal.emoji} 😊`);
    } else {
      setNurseEmoji(`${tool.icon} ✨ ${animal.emoji}`);
    }

    syncHudAndUi();
  }

  function toggleXray() {
    clinic.xrayOn = !clinic.xrayOn;
    Audio.playXrayHum(clinic.xrayOn);
    Canvas.setPatientState({ xrayOn: clinic.xrayOn });
    if (els.btnXray) els.btnXray.classList.toggle('active', clinic.xrayOn);
    setNurseEmoji(clinic.xrayOn ? '🩻 🦴 💓' : '🩺 ✨ 🐾');
  }

  function giveTreat() {
    const animal = getCurrentAnimal();
    Audio.playChomp();
    setTimeout(() => Audio.playAnimalHappy(), 240);
    Canvas.triggerTreat();
    setNurseEmoji(`🍭 ➡️ ${animal.emoji} 😋`);
  }

  function petAnimal() {
    const animal = getCurrentAnimal();
    Audio.playAnimalHappy();
    Audio.playSparkle();
    Canvas.triggerPetAndSticker();
    setNurseEmoji(`💖 ${animal.emoji} ⭐`);
  }

  function giveBalloon() {
    Audio.playPop();
    Canvas.spawnBalloon();
    setNurseEmoji('🎈 ✨ 😄');
  }

  function goToNextPatient() {
    if (clinic.mode === 'freeplay') {
      clinic.freeAnimalIdx = (clinic.freeAnimalIdx + 1) % Data.ANIMALS.length;
    } else {
      clinic.caseIdx = getNextCaseIndex(clinic.caseIdx);
    }
    Audio.playSparkle();
    loadCurrentPatient(true);
  }

  function showBanner(badge, hero) {
    els.bannerBadge.textContent = badge;
    els.bannerTitle.textContent = hero;
    els.banner.classList.remove('hidden');
    clearTimeout(clinic.bannerTimer);
    clinic.bannerTimer = setTimeout(() => {
      els.banner.classList.add('hidden');
    }, 3000);
  }

  function setNurseEmoji(emojis) {
    if (!els.nurseReaction || !els.nurseAvatar) return;
    els.nurseReaction.textContent = emojis;
    els.nurseAvatar.classList.remove('bounce');
    void els.nurseAvatar.offsetWidth;
    els.nurseAvatar.classList.add('bounce');
  }

  function syncHudAndUi() {
    const activeCase = getActiveCase();
    if (els.healedCount) els.healedCount.textContent = `${save.healedCases.length} / ${Data.CASES.length}`;
    if (els.btnXray) els.btnXray.classList.toggle('active', clinic.xrayOn);
    if (els.btnNextPatient) els.btnNextPatient.classList.toggle('ready-glow', clinic.healedCurrent);

    if (clinic.mode === 'freeplay') {
      if (els.hudMoodIcon) els.hudMoodIcon.textContent = '😊';
      if (els.hudHealthBar) {
        els.hudHealthBar.style.width = '100%';
        els.hudHealthBar.style.background = '#4cd97b';
      }
      els.hudNeeds.innerHTML = `<span class="empty-dot">${getCurrentAnimal().emoji} ✨</span>`;
    } else {
      const total = activeCase.needs.length;
      const doneCount = activeCase.needs.filter((id) => clinic.treatedTools.has(id)).length;
      const pct = Math.round(15 + (doneCount / total) * 85);
      if (els.hudHealthBar) els.hudHealthBar.style.width = `${pct}%`;
      if (doneCount === total) {
        if (els.hudMoodIcon) els.hudMoodIcon.textContent = '🥰';
        if (els.hudHealthBar) els.hudHealthBar.style.background = '#4cd97b';
      } else if (doneCount > 0) {
        if (els.hudMoodIcon) els.hudMoodIcon.textContent = '🙂';
        if (els.hudHealthBar) els.hudHealthBar.style.background = '#ffbe3b';
      } else {
        if (els.hudMoodIcon) els.hudMoodIcon.textContent = '🤒';
        if (els.hudHealthBar) els.hudHealthBar.style.background = '#ff6b8b';
      }

      els.hudNeeds.innerHTML = activeCase.needs
        .map((id) => {
          const t = Data.TOOL_MAP[id];
          const isDone = clinic.treatedTools.has(id);
          if (isDone) {
            return `<span class="need-dot done" style="background:#dcfce7;border-color:#4cd97b" title="${t.name}">✅</span>`;
          }
          return `<span class="need-dot" style="border-color:${t.color}" title="${t.name}"><canvas class="need-tool-canvas" data-tool-id="${id}"></canvas></span>`;
        })
        .join('');

      if (window.ClinicCanvas && window.ClinicCanvas.renderToolIcon) {
        els.hudNeeds.querySelectorAll('.need-tool-canvas').forEach((cv) => {
          window.ClinicCanvas.renderToolIcon(cv, cv.dataset.toolId);
        });
      }
    }

    renderPatientChart();
    renderStickerList();
    updateVisualHints();
  }

  function updateVisualHints() {
    if (!els.toolList) return;
    const cards = els.toolList.querySelectorAll('.tool-card');
    if (clinic.mode !== 'clinic' || clinic.healedCurrent) {
      cards.forEach((c) => c.classList.remove('needed-hint'));
      return;
    }
    const activeCase = getActiveCase();
    const missing = activeCase.needs.filter((id) => !clinic.treatedTools.has(id));
    cards.forEach((c) => {
      c.classList.toggle('needed-hint', missing.includes(c.dataset.toolId));
    });
  }

  function renderPatientChart() {
    if (!els.patientCard || !els.patientDots) return;
    const activeCase = getActiveCase();
    const animal = Data.ANIMAL_MAP[activeCase.animal];
    const done = clinic.healedCurrent || save.healedCases.includes(activeCase.id);

    els.patientCard.className = `patient-card${done ? ' completed' : ''}`;

    const stepsHtml = [];
    activeCase.needs.forEach((id, idx) => {
      const t = Data.TOOL_MAP[id];
      const hasIt = clinic.healedCurrent || clinic.treatedTools.has(id);
      if (idx > 0) stepsHtml.push('<span class="care-plus">+</span>');
      stepsHtml.push(`
        <div class="care-step-tile${hasIt ? ' step-done' : ''}" style="background:${t.color}">
          <span>${t.icon}</span>
          ${hasIt ? '<span class="step-check">✅</span>' : ''}
        </div>
      `);
    });

    els.patientCard.innerHTML = `
      <div class="patient-portrait-hero" style="background:radial-gradient(circle at 30% 30%, #ffffff, ${activeCase.color})">
        <span>${animal.emoji}</span>
        ${done ? '<span class="patient-done-stamp">✅</span>' : ''}
      </div>
      <div class="care-checklist">${stepsHtml.join('')}</div>
    `;

    els.patientDots.innerHTML = Data.CASES.map((c, idx) => {
      const isDone = save.healedCases.includes(c.id);
      const isActive = idx === clinic.caseIdx;
      return `<button type="button" class="order-dot${isActive ? ' active' : ''}${isDone ? ' done' : ''}" data-idx="${idx}">${isDone ? '⭐' : Data.ANIMAL_MAP[c.animal].emoji}</button>`;
    }).join('');

    els.patientDots.querySelectorAll('.order-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        clinic.caseIdx = Number(btn.dataset.idx);
        loadCurrentPatient(true);
      });
    });
  }

  function renderStickerList() {
    if (!els.stickerList) return;
    els.stickerList.innerHTML = '';

    if (clinic.mode === 'freeplay') {
      // In Free Play mode, show all 8 animals so kids can pick their favorite patient!
      Data.ANIMALS.forEach((animal, idx) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = `sticker-item${idx === clinic.freeAnimalIdx ? ' active-animal' : ''}`;
        item.innerHTML = `
          <span class="sticker-hero">${animal.emoji}</span>
          <div class="sticker-recipe">
            <span class="mini-pill" style="background:#ffe0f0">🩺</span>
            <span class="mini-pill" style="background:#dff6ff">🩹</span>
            <span class="mini-pill" style="background:#e8fff1">🦴</span>
          </div>
          <span class="sticker-status">${idx === clinic.freeAnimalIdx ? '💖' : '🐾'}</span>
        `;
        item.addEventListener('click', () => {
          clinic.freeAnimalIdx = idx;
          Audio.playAnimalHappy();
          loadCurrentPatient(true);
        });
        els.stickerList.appendChild(item);
      });
      return;
    }

    // In Clinic mode, show the 12 patient cases sticker book (click any to visit!)
    Data.CASES.forEach((c, idx) => {
      const animal = Data.ANIMAL_MAP[c.animal];
      const unlocked = save.healedCases.includes(c.id);
      const item = document.createElement('div');
      item.className = `sticker-item${unlocked ? ' unlocked' : ''}`;

      const pills = c.needs.map((id) => {
        const t = Data.TOOL_MAP[id];
        return `<span class="mini-pill" style="background:${t.color}">${t.icon}</span>`;
      });

      item.innerHTML = `
        <span class="sticker-hero">${animal.emoji}</span>
        <div class="sticker-recipe">${pills.join('')}</div>
        <span class="sticker-status">${unlocked ? '⭐' : '⚪'}</span>
      `;
      item.addEventListener('click', () => {
        clinic.caseIdx = idx;
        switchRightTab('chart');
        loadCurrentPatient(true);
      });
      els.stickerList.appendChild(item);
    });
  }

  function setMode(mode) {
    clinic.mode = mode;
    if (els.btnModeClinic) els.btnModeClinic.classList.toggle('active', mode === 'clinic');
    if (els.btnModeFreeplay) els.btnModeFreeplay.classList.toggle('active', mode === 'freeplay');
    if (mode === 'freeplay') {
      switchRightTab('stickers');
    } else {
      switchRightTab('chart');
    }
    loadCurrentPatient(true);
  }

  function switchRightTab(tab) {
    if (!els.tabChart || !els.tabStickers || !els.viewChart || !els.viewStickers) return;
    const isChart = tab === 'chart';
    els.tabChart.classList.toggle('active', isChart);
    els.tabStickers.classList.toggle('active', !isChart);
    els.viewChart.classList.toggle('active', isChart);
    els.viewStickers.classList.toggle('active', !isChart);
  }

  // Doctor Dress-Up Popover (Zero-Text Visual Wardrobe!)
  const DRESSUP_CATEGORIES = [
    {
      key: 'hat',
      icon: '👑',
      options: [
        { id: 'mirror', icon: '🪞' },
        { id: 'nurse', icon: '⛑️' },
        { id: 'crown', icon: '👑' },
        { id: 'flowers', icon: '🌸' },
        { id: 'bow', icon: '🎀' },
      ],
    },
    {
      key: 'glasses',
      icon: '🕶️',
      options: [
        { id: 'none', icon: '✨' },
        { id: 'hearts', icon: '🩷' },
        { id: 'stars', icon: '⭐' },
        { id: 'round', icon: '👓' },
      ],
    },
    {
      key: 'coat',
      icon: '🥼',
      options: [
        { id: 'white', swatch: '#f2f7ff' },
        { id: 'pink', swatch: '#ffd1e8' },
        { id: 'purple', swatch: '#e4d4ff' },
        { id: 'mint', swatch: '#c8f7e1' },
        { id: 'sky', swatch: '#cceeff' },
      ],
    },
    {
      key: 'gloves',
      icon: '🧤',
      options: [
        { id: 'purple', swatch: '#9d3dff' },
        { id: 'pink', swatch: '#ff5ca8' },
        { id: 'teal', swatch: '#2ec4b6' },
        { id: 'gold', swatch: '#ffb703' },
        { id: 'sky', swatch: '#38b6ff' },
      ],
    },
  ];

  function renderDressupPopover() {
    els.dressupRows.innerHTML = '';
    for (const cat of DRESSUP_CATEGORIES) {
      const row = document.createElement('div');
      row.className = 'dressup-row';
      const optsHtml = cat.options
        .map((opt) => {
          const isActive = save.outfit[cat.key] === opt.id;
          const inner = opt.swatch
            ? `<span class="dressup-swatch" style="background:${opt.swatch}"></span>`
            : `<span>${opt.icon}</span>`;
          return `<button type="button" class="dressup-opt${isActive ? ' active' : ''}" data-key="${cat.key}" data-val="${opt.id}">${inner}</button>`;
        })
        .join('');
      row.innerHTML = `<span class="dressup-cat">${cat.icon}</span><div class="dressup-options">${optsHtml}</div>`;
      els.dressupRows.appendChild(row);
    }

    els.dressupRows.querySelectorAll('.dressup-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        save.outfit[btn.dataset.key] = btn.dataset.val;
        persistSave();
        Canvas.setDoctorOutfit(save.outfit, true);
        Audio.playSparkle();
        setNurseEmoji('🦄 👑 ✨ 💖');
        renderDressupPopover();
      });
    });
  }

  function toggleDressup(forceOpen) {
    const isHidden = els.dressupPopover.classList.contains('hidden');
    const shouldOpen = forceOpen !== undefined ? forceOpen : isHidden;
    els.dressupPopover.classList.toggle('hidden', !shouldOpen);
    if (els.btnDressup) els.btnDressup.classList.toggle('active', shouldOpen);
    if (shouldOpen) {
      renderDressupPopover();
      Audio.playSparkle();
    }
  }

  function randomizeOutfit() {
    for (const cat of DRESSUP_CATEGORIES) {
      const pick = cat.options[Math.floor(Math.random() * cat.options.length)];
      save.outfit[cat.key] = pick.id;
    }
    persistSave();
    Canvas.setDoctorOutfit(save.outfit, true);
    Audio.playSparkle();
    setNurseEmoji('🎲 🦄 👑 ✨');
    renderDressupPopover();
  }

  // Wire controls
  if (els.btnDressup) els.btnDressup.addEventListener('click', () => toggleDressup());
  if (els.btnDressupClose) els.btnDressupClose.addEventListener('click', () => toggleDressup(false));
  if (els.btnDressupRandom) els.btnDressupRandom.addEventListener('click', randomizeOutfit);
  if (els.btnXray) els.btnXray.addEventListener('click', toggleXray);
  if (els.btnTreat) els.btnTreat.addEventListener('click', giveTreat);
  if (els.btnPet) els.btnPet.addEventListener('click', petAnimal);
  if (els.btnBalloon) els.btnBalloon.addEventListener('click', giveBalloon);
  if (els.btnNextPatient) els.btnNextPatient.addEventListener('click', goToNextPatient);
  els.btnRefresh.addEventListener('click', () => {
    Audio.playSparkle();
    loadCurrentPatient(false);
  });

  if (els.btnSound) {
    els.btnSound.addEventListener('click', () => {
      const next = !Audio.isEnabled();
      Audio.setEnabled(next);
      els.btnSound.textContent = next ? '🔊' : '🔇';
    });
  }

  if (els.btnModeClinic) els.btnModeClinic.addEventListener('click', () => setMode('clinic'));
  if (els.btnModeFreeplay) els.btnModeFreeplay.addEventListener('click', () => setMode('freeplay'));
  if (els.tabChart) els.tabChart.addEventListener('click', () => switchRightTab('chart'));
  if (els.tabStickers) els.tabStickers.addEventListener('click', () => switchRightTab('stickers'));

  if (els.btnPrevPatient) {
    els.btnPrevPatient.addEventListener('click', () => {
      clinic.caseIdx = (clinic.caseIdx - 1 + Data.CASES.length) % Data.CASES.length;
      loadCurrentPatient(true);
    });
  }
  if (els.btnNextChart) {
    els.btnNextChart.addEventListener('click', () => {
      clinic.caseIdx = (clinic.caseIdx + 1) % Data.CASES.length;
      loadCurrentPatient(true);
    });
  }

  // Boot!
  renderToolShelf();
  Canvas.setDoctorOutfit(save.outfit, false);
  Canvas.init(els.canvas, {
    onPetAnimal: () => petAnimal(),
    onBalloonPop: () => {
      Audio.playPop();
      setNurseEmoji('🎈 💥 😄');
    },
    onEnvToolUse: (toolId) => applyTool(toolId),
    onDoctorClick: () => toggleDressup(),
    onDoctorOutfitChange: (nextOutfit) => {
      save.outfit = { ...save.outfit, ...nextOutfit };
      persistSave();
    },
    onToggleXray: () => toggleXray(),
    onDoorbell: () => {
      clearTimeout(clinic.autoNextTimer);
      Canvas.startWalkOff(() => {
        goToNextPatient();
      });
    },
  });
  loadCurrentPatient(true);
})();
