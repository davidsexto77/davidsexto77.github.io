import { state, emit, on } from '../state.js';
import { audio } from '../audio.js';

let selectedSectorId = 'SEC-01';

const SECTOR_SHAPES = {
  'SEC-01': { x: 40, y: 110, w: 110, h: 80, label: 'PUENTE' },
  'SEC-02': { x: 165, y: 70, w: 150, h: 72, label: 'CRIOGENIA' },
  'SEC-03': { x: 165, y: 158, w: 150, h: 72, label: 'BIOLAB' },
  'SEC-04': { x: 330, y: 70, w: 135, h: 72, label: 'HANGAR' },
  'SEC-05': { x: 330, y: 158, w: 135, h: 72, label: 'BODEGA' },
  'SEC-06': { x: 480, y: 95, w: 120, h: 110, label: 'INGENIERÍA' },
};

export function initDeckMap() {
  document.getElementById('btn-seal-all')?.addEventListener('click', () => {
    sealAllSectors();
  });

  document.getElementById('btn-restore-all')?.addEventListener('click', () => {
    restoreAllSectors();
  });

  on('deck-refresh', () => {
    renderDeckSvg();
    renderInspector();
  });

  renderDeckSvg();
  renderInspector();
}

export function sealAllSectors() {
  for (const s of state.sectors) {
    s.sealed = true;
  }
  audio.alertSiren();
  renderDeckSvg();
  renderInspector();
  emit('hud-update');
}

export function restoreAllSectors() {
  for (const s of state.sectors) {
    s.sealed = false;
    s.depressurized = false;
    s.pressure = 101.2;
    s.o2 = 20.9;
  }
  audio.success();
  renderDeckSvg();
  renderInspector();
  emit('hud-update');
}

function getSectorColor(s) {
  if (s.depressurized) return '#ff3547';
  if (s.sealed) return '#f5a623';
  return '#39ff9e';
}

function renderDeckSvg() {
  const container = document.getElementById('deck-map-container');
  if (!container) return;

  const rects = state.sectors
    .map((s) => {
      const sh = SECTOR_SHAPES[s.id];
      const color = getSectorColor(s);
      const isSelected = s.id === selectedSectorId;
      return `
        <g class="deck-sector" data-sector="${s.id}">
          <rect x="${sh.x}" y="${sh.y}" width="${sh.w}" height="${sh.h}" rx="4"
            fill="${color}" fill-opacity="${isSelected ? '0.24' : '0.11'}"
            stroke="${color}" stroke-width="${isSelected ? '2.8' : '1.4'}" />
          <text x="${sh.x + sh.w / 2}" y="${sh.y + sh.h / 2 - 4}" text-anchor="middle"
            fill="#d8f3e6" font-size="11" font-family="Share Tech Mono, monospace">${sh.label}</text>
          <text x="${sh.x + sh.w / 2}" y="${sh.y + sh.h / 2 + 13}" text-anchor="middle"
            fill="${color}" font-size="10" font-family="Share Tech Mono, monospace">
            ${s.depressurized ? 'VACÍO (0 kPa)' : s.sealed ? 'SELLADO' : `${s.pressure.toFixed(1)} kPa`}
          </text>
        </g>`;
    })
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 640 300" aria-label="Plano interactivo de cubiertas USCSS Covenant">
      <!-- Ship Hull Silhouette -->
      <polygon points="18,150 55,60 465,45 618,80 618,220 465,255 55,240"
        fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
      <!-- Central Spine Corridor -->
      <line x1="150" y1="150" x2="480" y2="150" stroke="rgba(255,255,255,0.18)" stroke-width="4" stroke-dasharray="6 4" />
      ${rects}
    </svg>`;

  container.querySelectorAll('.deck-sector').forEach((el) => {
    el.addEventListener('click', () => {
      selectedSectorId = el.getAttribute('data-sector');
      audio.click();
      renderDeckSvg();
      renderInspector();
    });
  });
}

function renderInspector() {
  const inspector = document.getElementById('sector-inspector');
  const codeBadge = document.getElementById('sector-code');
  const s = state.sectors.find((sec) => sec.id === selectedSectorId);
  if (!inspector || !s) return;

  if (codeBadge) {
    codeBadge.textContent = s.id;
    codeBadge.className = `badge ${s.depressurized ? 'badge-danger' : s.sealed ? 'badge-warn' : 'badge-ok'}`;
  }

  const pressPct = Math.min(100, (s.pressure / 101.3) * 100);
  const o2Pct = Math.min(100, (s.o2 / 21.0) * 100);
  const barColor = getSectorColor(s);

  inspector.innerHTML = `
    <div>
      <div class="sub-heading">${s.name} // ${s.deck}</div>
      <p class="muted">${s.notes}</p>
    </div>

    <div class="sector-metric">
      <div class="bio-bar-head">
        <span>PRESIÓN ATMOSFÉRICA</span>
        <strong>${s.pressure.toFixed(1)} kPa</strong>
      </div>
      <div class="meter-bar">
        <div class="meter-fill" style="width:${pressPct}%; background:${barColor}"></div>
      </div>
    </div>

    <div class="sector-metric">
      <div class="bio-bar-head">
        <span>CONCENTRACIÓN O₂</span>
        <strong>${s.o2.toFixed(1)}%</strong>
      </div>
      <div class="meter-bar">
        <div class="meter-fill" style="width:${o2Pct}%; background:${barColor}"></div>
      </div>
    </div>

    <div class="mini-metrics">
      <div><span class="muted">TEMP:</span> <strong>${s.temp.toFixed(1)} °C</strong></div>
      <div><span class="muted">PERSONAL:</span> <strong>${s.crewCount}</strong></div>
      <div><span class="muted">MAMPARO:</span> <strong>${s.sealed ? 'SELLADO' : 'ABIERTO'}</strong></div>
    </div>

    <div class="sector-actions">
      <button id="btn-toggle-seal" class="btn btn-warn">
        ${s.sealed ? 'ABRIR MAMPARO DE SECTOR' : 'SELLAR MAMPARO DE CONTENCIÓN'}
      </button>
      <button id="btn-toggle-vent" class="btn btn-danger">
        ${s.depressurized ? 'REPRESURIZAR SECTOR' : 'DESPRESURIZAR AL ESPACIO'}
      </button>
    </div>
  `;

  document.getElementById('btn-toggle-seal')?.addEventListener('click', () => {
    s.sealed = !s.sealed;
    audio.click();
    renderDeckSvg();
    renderInspector();
    emit('hud-update');
  });

  document.getElementById('btn-toggle-vent')?.addEventListener('click', () => {
    s.depressurized = !s.depressurized;
    if (s.depressurized) {
      s.sealed = true;
      s.pressure = 0.0;
      s.o2 = 0.0;
      s.temp = -182.4;
      audio.alertSiren();
    } else {
      s.pressure = 101.2;
      s.o2 = 20.9;
      s.temp = 19.5;
      audio.success();
    }
    renderDeckSvg();
    renderInspector();
    emit('hud-update');
  });
}
