import { state, saveState, on, getGlobalO2 } from './state.js';
import { audio } from './audio.js';
import { BOOT_LINES } from './data/logs.js';
import { initTelemetry } from './modules/telemetry.js';
import { initDeckMap } from './modules/deckmap.js';
import { initBiolab } from './modules/biolab.js';
import { initTracker } from './modules/tracker.js';
import { initDavidArchive } from './modules/david.js';
import { initTerminal, printLine } from './modules/terminal.js';

const MODULE_ORDER = ['telemetry', 'deckmap', 'biolab', 'tracker', 'david', 'terminal'];
let bootTimerIds = [];
let sdInterval = null;

function initApp() {
  applyVisualSettings();
  setupHudControls();
  setupNavigation();
  setupKeyboardShortcuts();
  startMissionClock();

  initTelemetry();
  initDeckMap();
  initBiolab();
  initTracker();
  initDavidArchive();
  initTerminal({
    toggleRedAlert,
    startSelfDestruct,
    abortSelfDestruct,
    runBootSequence,
  });

  on('hud-update', updateHudTelemetry);
  updateHudTelemetry();
  runBootSequence();
}

function applyVisualSettings() {
  document.body.classList.toggle('crt-enabled', state.crtEnabled);
  document.body.classList.toggle('red-alert', state.redAlert);

  const btnCrt = document.getElementById('btn-toggle-crt');
  const btnAudio = document.getElementById('btn-toggle-audio');
  const btnAlert = document.getElementById('btn-toggle-alert');
  const alertState = document.getElementById('hud-alert-state');

  if (btnCrt) {
    btnCrt.textContent = `CRT: ${state.crtEnabled ? 'ON' : 'OFF'}`;
    btnCrt.classList.toggle('active', state.crtEnabled);
  }
  if (btnAudio) {
    btnAudio.textContent = `AUDIO: ${state.audioEnabled ? 'ON' : 'OFF'}`;
    btnAudio.classList.toggle('active', state.audioEnabled);
  }
  if (btnAlert) {
    btnAlert.classList.toggle('active', state.redAlert);
    btnAlert.textContent = state.redAlert ? 'ALERTA: ACTIVA' : 'ALERTA ROJA';
  }
  if (alertState) {
    alertState.textContent = state.redAlert ? 'ESTADO: ALERTA ROJA' : 'ESTADO: NOMINAL';
    alertState.className = state.redAlert ? 'text-danger' : '';
  }
}

function setupHudControls() {
  document.getElementById('btn-toggle-crt')?.addEventListener('click', () => {
    state.crtEnabled = !state.crtEnabled;
    saveState();
    audio.click();
    applyVisualSettings();
  });

  document.getElementById('btn-toggle-audio')?.addEventListener('click', () => {
    state.audioEnabled = !state.audioEnabled;
    saveState();
    applyVisualSettings();
    if (state.audioEnabled) audio.click();
  });

  document.getElementById('btn-toggle-alert')?.addEventListener('click', () => {
    toggleRedAlert();
  });

  document.getElementById('btn-skip-boot')?.addEventListener('click', () => {
    finishBoot();
  });

  document.getElementById('btn-abort-sd')?.addEventListener('click', () => {
    abortSelfDestruct();
  });
}

function toggleRedAlert(forceValue = null) {
  state.redAlert = forceValue !== null ? forceValue : !state.redAlert;
  applyVisualSettings();
  if (state.redAlert) audio.alertSiren();
  else audio.click();
}

function setupNavigation() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchModule(btn.getAttribute('data-module'));
    });
  });
}

function switchModule(moduleName) {
  if (!MODULE_ORDER.includes(moduleName)) return;
  state.activeModule = moduleName;
  audio.click();

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-module') === moduleName);
  });

  document.querySelectorAll('.module-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `module-${moduleName}`);
  });

  if (moduleName === 'terminal') {
    document.getElementById('terminal-input')?.focus();
  }
}

function setupKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

    if (e.key === 'Escape') {
      const boot = document.getElementById('boot-screen');
      if (boot && !boot.classList.contains('hidden')) {
        finishBoot();
      }
      return;
    }

    if (isTyping) return;

    if (e.key >= '1' && e.key <= '6') {
      const idx = Number(e.key) - 1;
      switchModule(MODULE_ORDER[idx]);
    } else if (e.key.toLowerCase() === 'm') {
      state.audioEnabled = !state.audioEnabled;
      saveState();
      applyVisualSettings();
      if (state.audioEnabled) audio.click();
    }
  });
}

function updateHudTelemetry() {
  const hull = document.getElementById('hud-hull');
  const o2 = document.getElementById('hud-o2');
  const cryo = document.getElementById('hud-cryo');

  if (hull) {
    hull.textContent = `${state.hullIntegrity.toFixed(1)}%`;
    hull.className = `tele-val ${state.hullIntegrity < 85 ? 'text-danger' : ''}`;
  }
  if (o2) {
    const val = Number(getGlobalO2());
    o2.textContent = `${val.toFixed(1)}%`;
    o2.className = `tele-val ${val < 18 ? 'text-danger' : ''}`;
  }
  if (cryo) {
    cryo.textContent = `${state.cryoAlive} / ${state.cryoTotal}`;
  }
}

function startMissionClock() {
  const clockEl = document.getElementById('hud-clock');
  if (!clockEl) return;
  const tick = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    clockEl.textContent = `2104.12.05 // ${hh}:${mm}:${ss}`;
  };
  tick();
  setInterval(tick, 1000);
}

function runBootSequence() {
  clearBootTimers();
  const screen = document.getElementById('boot-screen');
  const log = document.getElementById('boot-log');
  const bar = document.getElementById('boot-progress-bar');
  if (!screen || !log || !bar) return;

  screen.classList.remove('hidden');
  log.textContent = '';
  bar.style.width = '0%';

  BOOT_LINES.forEach((line, idx) => {
    const timer = setTimeout(() => {
      log.textContent += (idx === 0 ? '' : '\n') + line;
      log.scrollTop = log.scrollHeight;
      bar.style.width = `${Math.round(((idx + 1) / BOOT_LINES.length) * 100)}%`;
    }, idx * 210);
    bootTimerIds.push(timer);
  });

  const endTimer = setTimeout(() => {
    finishBoot();
  }, BOOT_LINES.length * 210 + 500);
  bootTimerIds.push(endTimer);
}

function clearBootTimers() {
  bootTimerIds.forEach((id) => clearTimeout(id));
  bootTimerIds = [];
}

function finishBoot() {
  clearBootTimers();
  document.getElementById('boot-screen')?.classList.add('hidden');
  audio.bootBeep();
}

function startSelfDestruct() {
  if (state.selfDestructActive) return;
  state.selfDestructActive = true;
  state.selfDestructRemaining = 10.0;
  toggleRedAlert(true);

  const banner = document.getElementById('selfdestruct-banner');
  const timerEl = document.getElementById('sd-timer');
  banner?.classList.remove('hidden');

  sdInterval = setInterval(() => {
    state.selfDestructRemaining = Math.max(0, state.selfDestructRemaining - 0.1);
    if (timerEl) timerEl.textContent = state.selfDestructRemaining.toFixed(1);

    if (Math.abs(state.selfDestructRemaining - Math.round(state.selfDestructRemaining)) < 0.05) {
      audio.alertSiren();
    }

    if (state.selfDestructRemaining <= 0) {
      clearInterval(sdInterval);
      sdInterval = null;
      state.selfDestructActive = false;
      banner?.classList.add('hidden');
      printLine('*** DETONACIÓN SIMULADA COMPLETADA — REINICIANDO NÚCLEO MU/TH/UR 6000 ***', 'term-err');
      toggleRedAlert(false);
      runBootSequence();
    }
  }, 100);
}

function abortSelfDestruct() {
  if (!state.selfDestructActive) return;
  clearInterval(sdInterval);
  sdInterval = null;
  state.selfDestructActive = false;
  document.getElementById('selfdestruct-banner')?.classList.add('hidden');
  toggleRedAlert(false);
  audio.success();
}

document.addEventListener('DOMContentLoaded', initApp);
