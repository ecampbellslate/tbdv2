// js/ui.js — DOM rendering. Never mutates GameState.

const UI = (() => {

  // ─── Main render dispatcher ────────────────────────────────────

  function render() {
    const s = Engine.getState();
    if (!s) return;

    updateTopBar(s);
    updateCalendar(s);
    updateCharacterRoster(s);
    updateStatsPanel(s);
    updateSlotMeter(s);
    updateEndDayButton(s);

    const main = document.getElementById('main-panel');
    main.innerHTML = '';

    switch (s.phase) {
      case 'title':           renderTitle(main, s); break;
      case 'day_intro':       renderDayIntro(main, s); break;
      case 'action_selection': renderActionSelection(main, s); break;
      case 'scene':           renderScene(main, s); break;
      case 'day_end':         renderDayEnd(main, s); break;
      case 'ending':          renderEnding(main, s); break;
      case 'credits':         renderCredits(main, s); break;
    }
  }

  // ─── Top Bar ────────────────────────────────────────────────────

  function updateTopBar(s) {
    const dayEl = document.getElementById('day-indicator');
    const topBar = document.getElementById('top-bar');
    const tickerText = document.getElementById('ticker-text');

    if (s.phase === 'title') {
      dayEl.textContent = 'WHAT NEXT: TBD — THE GAME';
      topBar.classList.remove('stressed');
      tickerText.textContent = GAME_CONTENT.tickers.title[0];
    } else {
      const dayDef = GAME_CONTENT.days[s.day];
      dayEl.textContent = `DAY ${s.day} — ${dayDef.name.toUpperCase()}  ·  ${dayDef.theme.toUpperCase()}`;
      const ticker = GAME_CONTENT.tickers[s.day];
      if (ticker) tickerText.textContent = ticker[0];
    }

    if (s.stress >= 70) {
      topBar.classList.add('stressed');
    } else {
      topBar.classList.remove('stressed');
    }
  }

  // ─── Calendar ──────────────────────────────────────────────────

  function updateCalendar(s) {
    for (let d = 1; d <= 5; d++) {
      const el = document.querySelector(`.cal-day[data-day="${d}"]`);
      if (!el) continue;
      el.classList.remove('active', 'done');
      if (d < s.day || (d === s.day && s.phase === 'day_end')) {
        el.classList.add('done');
      } else if (d === s.day && s.phase !== 'title') {
        el.classList.add('active');
      }
    }
  }

  // ─── Character Roster ──────────────────────────────────────────

  function updateCharacterRoster(s) {
    const roster = document.getElementById('character-roster');
    const allCompleted = [...s.actionsCompletedAllWeek, ...s.actionsCompletedToday];

    let html = '<div class="panel-label">THE TEAM</div>';
    Object.entries(GAME_CONTENT.characters).forEach(([id, char]) => {
      const met = char.unlockedBy.some(a => allCompleted.includes(a));
      let status = '';
      if (id === 'jordan' && s.guestBooked && s.sourceSecured) status = '✓ confirmed';
      else if (id === 'lena' && s.guestBooked && allCompleted.includes('d2_book_okafor')) status = '✓ booked';
      else if (id === 'marcus' && s.sponsorSat >= 75) status = '● happy';
      else if (id === 'marcus' && s.sponsorSat < 40) status = '! concerned';
      else if (id === 'marcus' && allCompleted.some(a => a.includes('marcus'))) status = '● in contact';

      html += `<div class="char-item ${met ? 'met' : ''}" style="border-left-color:${char.color}">
        <div class="char-name" style="color:${char.color}">${char.name}</div>
        <div class="char-role">${char.role}</div>
        ${status ? `<span class="char-status">${status}</span>` : ''}
      </div>`;
    });

    roster.innerHTML = html;
  }

  // ─── Stats Panel ───────────────────────────────────────────────

  function updateStatsPanel(s) {
    const panel = document.getElementById('stats-panel');
    let html = '<div class="panel-label">STATS</div>';

    GAME_CONTENT.statDefs.forEach(def => {
      const val = s[def.key] || 0;
      html += `<div class="sticky-note ${def.sticky}" id="sticky-${def.key}">
        <div class="sticky-label">${def.label}</div>
        <div class="sticky-val">${val}</div>
        <div class="sticky-bar-wrap">
          <div class="sticky-bar" style="width:${val}%"></div>
        </div>
      </div>`;
    });

    panel.innerHTML = html;
  }

  function flashStat(statKey) {
    const el = document.getElementById(`sticky-${statKey}`);
    if (!el) return;
    el.classList.remove('flashing');
    void el.offsetWidth; // reflow
    el.classList.add('flashing');
    setTimeout(() => el.classList.remove('flashing'), 800);
  }

  // ─── Slot Meter ────────────────────────────────────────────────

  function updateSlotMeter(s) {
    const pips = document.getElementById('slot-pips');
    const count = document.getElementById('slot-count');
    const hint = document.getElementById('bottom-hint');

    if (s.phase === 'title' || s.phase === 'day_intro' || s.phase === 'day_end' || s.phase === 'ending' || s.phase === 'credits') {
      pips.innerHTML = '';
      if (count) count.textContent = '';
      if (hint) hint.textContent = '';
      return;
    }

    const budget = s.actionSlotsBudget;
    const used   = s.actionSlotsUsed;
    let html = '';
    for (let i = 0; i < budget; i++) {
      html += `<div class="slot-pip ${i < used ? 'used' : ''}"></div>`;
    }
    pips.innerHTML = html;
    if (count) count.textContent = `${budget - used} left`;

    if (hint) {
      if (!Engine.canEndDay() && s.phase === 'action_selection') {
        hint.textContent = Engine.getMandatoryHint();
      } else {
        hint.textContent = '';
      }
    }
  }

  // ─── End Day Button ────────────────────────────────────────────

  function updateEndDayButton(s) {
    const btn = document.getElementById('end-day-btn');
    const show = (s.phase === 'action_selection');
    btn.style.display = show ? '' : 'none';
    btn.disabled = !Engine.canEndDay();
  }

  // ─── Title Screen ─────────────────────────────────────────────

  function renderTitle(main, s) {
    const hasSave = Engine.hasSave();
    main.innerHTML = `
      <div class="title-screen">
        <div class="title-eyebrow">A SLATE PODCAST</div>
        <h1>WHAT NEXT:<br>TBD</h1>
        <div class="title-divider"></div>
        <p class="subtitle">A week in the life of a podcast producer.<br>Technology. Society. Deadlines. Sponsors with opinions.</p>
        <div class="btn-row" style="justify-content:center">
          <button class="btn-primary" data-action="newGame">▶  NEW GAME</button>
          ${hasSave ? `<button class="btn-secondary" data-action="loadGame">↻  CONTINUE</button>` : ''}
        </div>
      </div>`;
  }

  // ─── Day Intro ─────────────────────────────────────────────────

  function renderDayIntro(main, s) {
    const dayDef = GAME_CONTENT.days[s.day];
    const budget = s.actionSlotsBudget;
    main.innerHTML = `
      <div class="day-intro">
        <div class="day-badge">DAY ${s.day} OF 5  —  ${dayDef.theme.toUpperCase()}</div>
        <h2>${dayDef.name}: ${dayDef.theme}</h2>
        <p class="intro-body">${dayDef.intro}</p>
        <div class="budget-callout">You have <strong>${budget} time slots</strong> today. Choose carefully.</div>
        <div>
          <button class="btn-primary" data-action="beginDay">BEGIN THE DAY ›</button>
        </div>
      </div>`;
  }

  // ─── Action Selection ──────────────────────────────────────────

  function renderActionSelection(main, s) {
    const actions = Engine.getAvailableActions();
    const dayDef  = GAME_CONTENT.days[s.day];
    const slotsLeft = s.actionSlotsBudget - s.actionSlotsUsed;

    let html = '';

    // Day 1: angle selection shown separately at top
    if (s.day === 1 && !s.storyAngle) {
      const angles = actions.filter(a => a.category === 'angle');
      html += `
        <div class="action-section-head">
          <div class="action-section-label">CHOOSE YOUR STORY ANGLE</div>
          ${!Engine.canEndDay() ? `<span class="mandatory-hint">Pick one to proceed</span>` : ''}
        </div>
        <div class="angle-grid">
          ${angles.map(a => buildAngleCard(a)).join('')}
        </div>`;
    } else if (s.day === 1 && s.storyAngle) {
      html += `<div class="angle-chosen-badge">📰 STORY ANGLE: ${angleLabel(s.storyAngle)}</div>`;
    }

    // Optional actions (non-angle)
    const optional = actions.filter(a => a.category !== 'angle');
    if (optional.length > 0) {
      const hasMandatory = optional.some(a => a.isMandatory);
      html += `
        <div class="action-section-head">
          <div class="action-section-label">${s.day === 1 ? 'OPTIONAL ACTIONS' : 'TODAY\'S ACTIONS'}</div>
          ${!Engine.canEndDay() ? `<span class="mandatory-hint">${Engine.getMandatoryHint()}</span>` : ''}
        </div>
        <div class="action-grid">
          ${optional.map(a => buildActionCard(a, s)).join('')}
        </div>`;
    }

    if (slotsLeft === 0) {
      html += `<p style="font-size:10px;color:var(--text-muted);margin-top:16px;font-style:italic;">No time slots remaining. End the day when you're ready.</p>`;
    }

    main.innerHTML = html;
  }

  function buildAngleCard(a) {
    const disabled = !a.enabled;
    return `
      <div class="angle-card ${disabled ? 'disabled' : ''}"
           data-action="selectAction" data-action-id="${a.id}">
        <div class="angle-card-label">${a.label}</div>
        <div class="angle-card-flavor">${a.flavor}</div>
      </div>`;
  }

  function buildActionCard(a, s) {
    const classes = ['action-card'];
    if (a.alreadyDone) classes.push('completed');
    else if (!a.enabled) classes.push('disabled');
    if (a.isMandatory && !a.alreadyDone) classes.push('mandatory');

    const borderColor = a.scene ? a.scene.charColor : '#8B7355';

    // Cost pips
    const pips = Array(a.cost).fill('<div class="cost-pip"></div>').join('');

    // Impact badges
    const badges = buildImpactBadges(a.statDeltas);

    const mandatoryStar = a.isMandatory && !a.alreadyDone ? '<span class="mandatory-star">★</span>' : '';
    const doneCheck = a.alreadyDone ? '<span class="mandatory-star" style="color:#888">✓</span>' : '';

    return `
      <div class="${classes.join(' ')}"
           style="border-left-color:${borderColor}"
           data-action="selectAction" data-action-id="${a.id}">
        ${mandatoryStar}${doneCheck}
        <div class="action-card-title">${a.label}</div>
        <div class="action-card-flavor">${a.flavor}</div>
        <div class="action-card-footer">
          <div class="action-cost">${pips}</div>
          <div class="action-impacts">${badges}</div>
        </div>
      </div>`;
  }

  function buildImpactBadges(deltas) {
    if (!deltas) return '';
    const statDefs = GAME_CONTENT.statDefs;
    let html = '';
    statDefs.forEach(def => {
      const v = deltas[def.key];
      if (v === undefined || Math.abs(v) < 4) return;
      if (def.key === 'stress') {
        html += `<span class="impact-badge ${v > 0 ? 'impact-stress' : 'impact-destress'}">
          ${v > 0 ? '↑' : '↓'} ${def.short}
        </span>`;
      } else {
        html += `<span class="impact-badge ${v > 0 ? 'impact-pos' : 'impact-neg'}">
          ${v > 0 ? '↑' : '↓'} ${def.short}
        </span>`;
      }
    });
    return html;
  }

  function angleLabel(angle) {
    const map = {
      whistleblower: 'AXIOM AI WHISTLEBLOWER',
      policy: 'FTC VS. BIG AI',
      industry: 'BIG TECH LAYOFFS',
      human_interest: 'AI GRIEF BOTS',
    };
    return map[angle] || angle.toUpperCase();
  }

  // ─── Scene Display ─────────────────────────────────────────────

  function renderScene(main, s) {
    const scene  = s.currentScene;
    const deltas = s.lastActionDeltas;
    if (!scene) { Engine.continueFromScene(); return; }

    // Find char name
    const charId = Object.keys(GAME_CONTENT.characters).find(k => k === (s.currentScene && 'evan'));
    const charKey = Object.keys(GAME_CONTENT.characters).find(k => scene.charColor === GAME_CONTENT.characters[k].color) || 'evan';
    const charName = GAME_CONTENT.characters[charKey] ? GAME_CONTENT.characters[charKey].name : 'Evan';

    const deltaChips = buildDeltaChips(deltas);

    main.innerHTML = `
      <div class="scene-display">
        <div class="scene-char-label" style="color:${scene.charColor}">${charName.toUpperCase()}</div>
        <div class="scene-bubble" style="border-left-color:${scene.charColor}">
          ${scene.dialogue}
        </div>
        <div class="scene-narrator">${scene.narratorText || scene.narrator || ''}</div>
        ${deltaChips ? `<div class="scene-deltas">${deltaChips}</div>` : ''}
        <div>
          <button class="btn-primary" data-action="continueScene">CONTINUE ›</button>
        </div>
      </div>`;

    // Flash changed stats
    if (deltas) {
      GAME_CONTENT.statDefs.forEach(def => {
        if (deltas[def.key] && Math.abs(deltas[def.key]) >= 4) {
          setTimeout(() => flashStat(def.key), 100);
        }
      });
    }
  }

  function buildDeltaChips(deltas) {
    if (!deltas) return '';
    const statDefs = GAME_CONTENT.statDefs;
    let html = '';
    statDefs.forEach(def => {
      const v = deltas[def.key];
      if (v === undefined || Math.abs(v) < 4) return;
      let cls = 'zero';
      if (def.key === 'stress') { cls = v > 0 ? 'neg' : 'pos'; }
      else { cls = v > 0 ? 'pos' : 'neg'; }
      html += `<span class="delta-chip ${cls}">${v > 0 ? '+' : ''}${v} ${def.label}</span>`;
    });
    return html;
  }

  // ─── Day End ───────────────────────────────────────────────────

  function renderDayEnd(main, s) {
    const dayDef = GAME_CONTENT.days[s.day];
    const dayEndText = dayDef.dayEndText(s);
    const isLastDay = s.day === 5;

    // Build flag summary
    const flags = buildFlagSummary(s);

    main.innerHTML = `
      <div class="day-end-screen">
        <h2>${dayDef.name.toUpperCase()} — END OF DAY</h2>
        <p class="day-end-body">${dayEndText}</p>
        ${flags ? `<div class="day-end-flags">${flags}</div>` : ''}
        <div>
          <button class="btn-primary" data-action="advanceDay">
            ${isLastDay ? 'SEE HOW THE WEEK ENDS ›' : 'NEXT DAY ›'}
          </button>
        </div>
      </div>`;
  }

  function buildFlagSummary(s) {
    const rows = [];
    if (s.storyAngle) rows.push({ icon: '📰', text: `Story angle: ${angleLabel(s.storyAngle)}` });
    if (s.guestBooked) rows.push({ icon: '✅', text: 'Guest confirmed' });
    if (s.sourceSecured) rows.push({ icon: '🔒', text: 'Source secured (Jordan Chu)' });
    if (s.legalCleared) rows.push({ icon: '⚖️', text: 'Legal clearance obtained' });
    if (s.hostBriefed) rows.push({ icon: '📋', text: 'Lizzie has the question sheet' });
    if (s.publishedLeakedDocs) rows.push({ icon: '📄', text: 'Leaked documents in hand' });
    if (s.tapeWentWell) rows.push({ icon: '🎙️', text: 'Tape session complete' });
    if (s.mixPolished) rows.push({ icon: '🎧', text: 'Episode fully edited' });
    if (s.showPublished) rows.push({ icon: '📡', text: 'Episode published' });
    if (s.resistedSponsor) rows.push({ icon: '🚫', text: 'Held firm on editorial position' });
    if (s.sponsorSat < 40) rows.push({ icon: '⚠️', text: 'Marcus Webb is not happy' });

    return rows.map(r => `<div class="flag-row"><span class="flag-icon">${r.icon}</span>${r.text}</div>`).join('');
  }

  // ─── Ending ────────────────────────────────────────────────────

  function renderEnding(main, s) {
    const ending = Engine.getEnding();
    if (!ending) return;

    const statBlocks = GAME_CONTENT.statDefs.map(def => `
      <div class="ending-stat">
        <div class="es-label">${def.label}</div>
        <div class="es-val" style="color:${statColor(def.key, s[def.key])}">${s[def.key]}</div>
      </div>`).join('');

    const quotes = ending.quotes.map(q => `
      <div class="ending-quote">
        "${q.text}"
        <span class="ending-quote-attr">— ${q.char}</span>
      </div>`).join('');

    main.innerHTML = `
      <div class="ending-screen">
        <div class="ending-eyebrow">WEEK COMPLETE — ENDING</div>
        <div class="ending-title">${ending.title}</div>
        <div class="ending-narrative">${ending.narrative}</div>
        <div class="ending-stats">${statBlocks}</div>
        ${quotes ? `<div class="ending-quotes">${quotes}</div>` : ''}
        <div class="btn-row">
          <button class="btn-primary" data-action="goToCredits">CREDITS ›</button>
          <button class="btn-secondary" data-action="restartGame">PLAY AGAIN</button>
        </div>
      </div>`;
  }

  function statColor(key, val) {
    if (key === 'stress') {
      if (val >= 75) return 'var(--red)';
      if (val >= 50) return 'var(--amber)';
      return 'var(--green)';
    }
    if (val >= 70) return 'var(--green)';
    if (val >= 45) return 'var(--amber)';
    return 'var(--red)';
  }

  // ─── Credits ───────────────────────────────────────────────────

  function renderCredits(main, s) {
    main.innerHTML = `
      <div class="credits-screen">
        <h2>WHAT NEXT: TBD — THE GAME</h2>
        <div class="credits-block">
          <div class="credits-role">HOST</div>
          <div class="credits-name">Lizzie O'Leary</div>
        </div>
        <div class="credits-block">
          <div class="credits-role">EDITOR</div>
          <div class="credits-name">Paige Osburn</div>
        </div>
        <div class="credits-block">
          <div class="credits-role">PRODUCER + AUDIO</div>
          <div class="credits-name">Evan Campbell &amp; Patrick Fort</div>
        </div>
        <div class="credits-block">
          <div class="credits-role">SOURCE</div>
          <div class="credits-name">Jordan Chu</div>
        </div>
        <div class="credits-block">
          <div class="credits-role">RESEARCHER</div>
          <div class="credits-name">Dr. Lena Okafor</div>
        </div>
        <div class="credits-block">
          <div class="credits-role">SPONSORED BY</div>
          <div class="credits-name">Vanta</div>
          <div class="credits-role" style="margin-top:2px;font-style:italic">(to Marcus's continued frustration)</div>
        </div>
        <div class="credits-block" style="margin-top:12px">
          <div class="credits-role">WHAT NEXT: TBD IS A SLATE PODCAST</div>
        </div>
        <div style="margin-top:16px">
          <button class="btn-secondary" data-action="restartGame">↩  PLAY AGAIN</button>
        </div>
      </div>`;
  }

  // ─── Toast ─────────────────────────────────────────────────────

  function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // ─── Event Delegation ──────────────────────────────────────────

  function attachListeners() {
    document.getElementById('game-root').addEventListener('click', handleClick);
    document.getElementById('end-day-btn').addEventListener('click', () => {
      if (Engine.canEndDay()) Engine.endDay();
      else showToast(Engine.getMandatoryHint());
    });
  }

  function handleClick(e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const actionId = el.dataset.actionId;

    switch (action) {
      case 'newGame':
        Engine.newGame();
        break;
      case 'loadGame':
        Engine.init();
        Engine.setPhase(Engine.getState().phase || 'action_selection');
        break;
      case 'beginDay':
        Engine.setPhase('action_selection');
        break;
      case 'selectAction':
        if (!actionId) return;
        const ok = Engine.selectAction(actionId);
        if (!ok) showToast('Can\'t take that action right now.');
        break;
      case 'continueScene':
        Engine.continueFromScene();
        break;
      case 'endDay':
        if (Engine.canEndDay()) Engine.endDay();
        else showToast(Engine.getMandatoryHint());
        break;
      case 'advanceDay':
        Engine.advanceDay();
        break;
      case 'goToCredits':
        Engine.goToCredits();
        break;
      case 'restartGame':
        Engine.restartGame();
        render();
        break;
    }
  }

  // ─── Boot ──────────────────────────────────────────────────────

  function boot() {
    Engine.init();
    attachListeners();
    render();
  }

  // ─── Public API ────────────────────────────────────────────────

  return {
    render,
    showToast,
    boot,
  };

})();

// Boot on DOM ready
document.addEventListener('DOMContentLoaded', () => UI.boot());
