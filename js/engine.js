// js/engine.js — State machine + game logic (IIFE)

const Engine = (() => {

  const SAVE_KEY = 'wntbd-v2-save';
  const SAVE_VERSION = 1;

  const DAY_BUDGETS = [null, 6, 7, 8, 8, 8];

  const INITIAL_STATE = {
    phase: 'title',
    day: 1,
    actionSlotsBudget: DAY_BUDGETS[1],
    actionSlotsUsed: 0,
    actionsCompletedToday: [],
    actionsCompletedAllWeek: [],

    // Stats (0–100)
    episodeQuality: 30,
    hostPrep:       20,
    sourceTrust:    20,
    audienceTrust:  40,
    sponsorSat:     50,
    stress:         20,

    // Narrative flags
    storyAngle:          null,
    guestBooked:         false,
    sourceSecured:       false,
    legalCleared:        false,
    hostBriefed:         false,
    tapeWentWell:        false,
    mixPolished:         false,
    showNotesPublished:  false,
    publishedLeakedDocs: false,
    resistedSponsor:     false,
    showPublished:       false,

    // UI state (not saved)
    currentScene:      null,
    lastActionId:      null,
    lastActionDeltas:  null,

    endingId:     null,
    saveVersion:  SAVE_VERSION,
  };

  let GameState = null;

  // ─── Initialization ────────────────────────────────────────────

  function init() {
    const saved = loadSave();
    if (saved) {
      GameState = saved;
      GameState.currentScene = null;
      GameState.lastActionId = null;
      GameState.lastActionDeltas = null;
      // If saved mid-scene, snap back to action selection
      if (GameState.phase === 'scene') GameState.phase = 'action_selection';
    } else {
      GameState = deepCopy(INITIAL_STATE);
    }
    return GameState;
  }

  function newGame() {
    GameState = deepCopy(INITIAL_STATE);
    GameState.phase = 'day_intro';
    save();
    if (typeof UI !== 'undefined') UI.render();
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (data.saveVersion !== SAVE_VERSION) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function save() {
    if (!GameState) return;
    const toSave = Object.assign({}, GameState);
    delete toSave.currentScene;
    delete toSave.lastActionId;
    delete toSave.lastActionDeltas;
    toSave.savedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(toSave));
    } catch (e) {
      // storage full or unavailable
    }
  }

  function hasSave() {
    return !!localStorage.getItem(SAVE_KEY);
  }

  function clearSave() {
    localStorage.removeItem(SAVE_KEY);
  }

  // ─── State Access ──────────────────────────────────────────────

  function getState() {
    return GameState;
  }

  function setPhase(phase) {
    GameState.phase = phase;
    if (typeof UI !== 'undefined') UI.render();
  }

  // ─── Action Logic ──────────────────────────────────────────────

  function getAvailableActions() {
    if (!GameState) return [];
    const day = GameState.day;
    const all = GAME_CONTENT.actions;
    const allCompleted = [...GameState.actionsCompletedAllWeek, ...GameState.actionsCompletedToday];

    return Object.values(all).filter(a => {
      if (a.day !== day) return false;
      return true;
    }).map(a => {
      const alreadyDone = GameState.actionsCompletedToday.includes(a.id);
      const prereqsMet = a.prerequisites.every(p => allCompleted.includes(p));
      const conditionMet = a.available ? a.available(GameState) : true;
      const slotsLeft = GameState.actionSlotsBudget - GameState.actionSlotsUsed;
      const affordable = a.cost <= slotsLeft;

      return {
        ...a,
        alreadyDone,
        prereqsMet,
        conditionMet,
        affordable,
        enabled: !alreadyDone && prereqsMet && conditionMet && affordable,
      };
    });
  }

  function selectAction(actionId) {
    const action = GAME_CONTENT.actions[actionId];
    if (!action) return false;

    const available = getAvailableActions();
    const entry = available.find(a => a.id === actionId);
    if (!entry || !entry.enabled) return false;

    // Compute deltas (with special case for d4_tape_main)
    const deltas = computeActionDeltas(actionId, GameState);

    // Apply deltas
    applyStatDeltas(deltas);

    // Apply flag sets
    if (action.flagsSet) {
      Object.assign(GameState, action.flagsSet);
    }

    // Mark completed
    GameState.actionsCompletedToday.push(actionId);
    GameState.actionSlotsUsed += action.cost;

    // Store scene for display
    GameState.currentScene = action.scene;
    GameState.lastActionId = actionId;
    GameState.lastActionDeltas = deltas;

    GameState.phase = 'scene';
    save();
    if (typeof UI !== 'undefined') UI.render();
    return true;
  }

  function computeActionDeltas(actionId, state) {
    const action = GAME_CONTENT.actions[actionId];
    const deltas = Object.assign({}, action.statDeltas);

    if (actionId === 'd4_tape_main') {
      // Bonus based on preparation
      const prepBonus  = Math.floor(state.hostPrep / 12);
      const srcBonus   = Math.floor(state.sourceTrust / 15);
      deltas.episodeQuality = (deltas.episodeQuality || 0) + prepBonus + srcBonus;
      if (state.hostPrep < 25) {
        deltas.stress = (deltas.stress || 0) + 10;
        GameState.tapeWentWell = false; // poor prep = rough tape
      }
    }

    return deltas;
  }

  function applyStatDeltas(deltas) {
    const statsKeys = ['episodeQuality','hostPrep','sourceTrust','audienceTrust','sponsorSat','stress'];
    statsKeys.forEach(k => {
      if (deltas[k] !== undefined) {
        GameState[k] = clamp(GameState[k] + deltas[k], 0, 100);
      }
    });
  }

  // ─── Day Management ────────────────────────────────────────────

  function canEndDay() {
    if (!GameState) return false;
    const dayDef = GAME_CONTENT.days[GameState.day];
    if (!dayDef) return false;
    return dayDef.mandatoryCondition(GameState);
  }

  function getMandatoryHint() {
    const dayDef = GAME_CONTENT.days[GameState.day];
    return dayDef ? dayDef.mandatoryHint : '';
  }

  function endDay() {
    if (!canEndDay()) return false;

    // Day-end penalties
    applyDayEndPenalties();

    // Merge today into allWeek
    GameState.actionsCompletedAllWeek = [
      ...GameState.actionsCompletedAllWeek,
      ...GameState.actionsCompletedToday,
    ];

    GameState.phase = 'day_end';
    save();
    if (typeof UI !== 'undefined') UI.render();
    return true;
  }

  function applyDayEndPenalties() {
    const d = GameState.day;
    // Day 3: hostBriefed must be true (already enforced by canEndDay, but belt + suspenders)
    if (d === 3 && !GameState.hostBriefed) {
      applyStatDeltas({ hostPrep: -15 });
    }
    // Day 2: no guest → quality penalty
    if (d === 2 && !GameState.guestBooked) {
      applyStatDeltas({ episodeQuality: -12 });
    }
  }

  function advanceDay() {
    if (GameState.day < 5) {
      GameState.day += 1;
      GameState.actionSlotsBudget = DAY_BUDGETS[GameState.day];
      GameState.actionSlotsUsed = 0;
      GameState.actionsCompletedToday = [];
      GameState.currentScene = null;
      GameState.lastActionId = null;
      GameState.lastActionDeltas = null;
      GameState.phase = 'day_intro';
      save();
      if (typeof UI !== 'undefined') UI.render();
    } else {
      resolveEnding();
    }
  }

  function continueFromScene() {
    GameState.phase = 'action_selection';
    if (typeof UI !== 'undefined') UI.render();
  }

  // ─── Ending Logic ──────────────────────────────────────────────

  function resolveEnding() {
    const endings = GAME_CONTENT.endings;
    let matched = endings.find(e => e.condition(GameState));
    if (!matched) matched = endings[endings.length - 1]; // fallback
    GameState.endingId = matched.id;
    GameState.phase = 'ending';
    clearSave(); // week is done
    if (typeof UI !== 'undefined') UI.render();
  }

  function getEnding() {
    if (!GameState.endingId) return null;
    return GAME_CONTENT.endings.find(e => e.id === GameState.endingId) || null;
  }

  function goToCredits() {
    GameState.phase = 'credits';
    if (typeof UI !== 'undefined') UI.render();
  }

  function restartGame() {
    GameState = deepCopy(INITIAL_STATE);
    GameState.phase = 'title';
    if (typeof UI !== 'undefined') UI.render();
  }

  // ─── Utilities ─────────────────────────────────────────────────

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function deepCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ─── Public API ────────────────────────────────────────────────

  return {
    init,
    newGame,
    hasSave,
    getState,
    setPhase,
    getAvailableActions,
    selectAction,
    canEndDay,
    getMandatoryHint,
    endDay,
    advanceDay,
    continueFromScene,
    getEnding,
    goToCredits,
    restartGame,
  };

})();
