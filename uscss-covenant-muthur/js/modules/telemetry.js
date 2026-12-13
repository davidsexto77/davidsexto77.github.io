import { state, emit, saveState } from '../state.js';
import { audio } from '../audio.js';
import { CREW_MANIFEST } from '../data/crew.js';

const BODIES = [
  {
    id: 'sun',
    name: 'ESTRELLA SECTOR-87A',
    x: 0.16,
    y: 0.5,
    r: 26,
    color: '#f5a623',
    info: 'Estrella de secuencia principal G2V. Fuente del estallido de neutrinos.',
  },
  {
    id: 'covenant',
    name: 'USCSS COVENANT',
    x: 0.44,
    y: 0.54,
    r: 8,
    color: '#39ff9e',
    info: 'Nave colonizadora Weyland-Yutani. 2.000 colonos a bordo. Desviada al Planeta 4.',
  },
  {
    id: 'planet4',
    name: 'PLANETA 4 (ANOMALÍA)',
    x: 0.64,
    y: 0.34,
    r: 17,
    color: '#63d2ff',
    info: 'Mundo habitable no cartografiado. Origen de la transmisión 1420.4 MHz. ¡ADVERTENCIA BIOLÓGICA!',
  },
  {
    id: 'origae6',
    name: 'ORIGAE-6 (DESTINO)',
    x: 0.87,
    y: 0.64,
    r: 14,
    color: '#9b8cff',
    info: 'Destino oficial de colonización. Distancia restante: 7 años, 4 meses.',
  },
];

let selectedBodyId = 'planet4';
let stormParticles = [];

export function initTelemetry() {
  renderCrew();
  setupControls();
  initOrbitalCanvas();
  initEcgCanvas();
  initSignalCanvas();
  syncStormUI();
  syncSignalUI();

  window.addEventListener('covenant:storm-change', syncStormUI);
}

function renderCrew() {
  const grid = document.getElementById('crew-grid');
  if (!grid) return;
  grid.innerHTML = CREW_MANIFEST.map(
    (c) => `
    <article class="crew-card ${c.statusClass}">
      <div class="crew-name">${c.name}</div>
      <div class="crew-role">${c.role}</div>
      <div class="crew-meta">
        <span>${c.location}</span>
        <strong>${c.status}</strong>
      </div>
      <div class="crew-meta">
        <span>BIOMETRÍA</span>
        <span>${c.pulse}</span>
      </div>
    </article>`
  ).join('');
}

function setupControls() {
  const btnStorm = document.getElementById('btn-trigger-storm');
  const btnStab = document.getElementById('btn-stabilize-sails');
  const btnDecode = document.getElementById('btn-decode-signal');

  btnStorm?.addEventListener('click', () => triggerNeutrinoStorm());
  btnStab?.addEventListener('click', () => stabilizeSails());

  btnDecode?.addEventListener('click', () => {
    audio.success();
    state.signalDecoded = true;
    saveState();
    syncSignalUI();
  });
}

export function triggerNeutrinoStorm() {
  if (state.stormActive) return;
  state.stormActive = true;
  state.hullIntegrity = 76.2;
  state.cryoAlive = 1953;
  audio.alertSiren();

  stormParticles = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: 0.008 + Math.random() * 0.015,
    len: 14 + Math.random() * 28,
  }));

  syncStormUI();
  emit('hud-update');
  emit('storm-changed', true);
}

export function stabilizeSails() {
  if (!state.stormActive) return;
  state.stormActive = false;
  state.hullIntegrity = 94.8;
  audio.success();
  syncStormUI();
  emit('hud-update');
  emit('storm-changed', false);
}

function syncStormUI() {
  const btnStorm = document.getElementById('btn-trigger-storm');
  const btnStab = document.getElementById('btn-stabilize-sails');
  const sailStatus = document.getElementById('sail-status');
  const flux = document.getElementById('neutrino-flux');
  const ecgBadge = document.getElementById('ecg-status-badge');
  const bpm = document.getElementById('ecg-bpm');
  const cryoTemp = document.getElementById('cryo-temp');

  if (state.stormActive) {
    btnStorm?.classList.add('hidden');
    btnStab?.classList.remove('hidden');
    if (sailStatus) {
      sailStatus.textContent = 'DAÑO CRÍTICO (42%)';
      sailStatus.className = 'text-danger';
    }
    if (flux) {
      flux.textContent = '892.6 mSv/h [EXTREMO]';
      flux.className = 'text-danger';
    }
    if (ecgBadge) {
      ecgBadge.textContent = 'ARRITMIA CRIOGÉNICA';
      ecgBadge.className = 'badge badge-danger';
    }
    if (bpm) bpm.textContent = '128 BPM (ALERTA)';
    if (cryoTemp) cryoTemp.textContent = '-141.8 °C';
  } else {
    btnStorm?.classList.remove('hidden');
    btnStab?.classList.add('hidden');
    if (sailStatus) {
      sailStatus.textContent = 'DESPLEGADAS (100%)';
      sailStatus.className = 'text-ok';
    }
    if (flux) {
      flux.textContent = '0.04 mSv/h';
      flux.className = '';
    }
    if (ecgBadge) {
      ecgBadge.textContent = 'ESTABLE';
      ecgBadge.className = 'badge badge-ok';
    }
    if (bpm) bpm.textContent = '14 BPM';
    if (cryoTemp) cryoTemp.textContent = '-196.2 °C';
  }
}

function syncSignalUI() {
  const out = document.getElementById('signal-output');
  const btn = document.getElementById('btn-decode-signal');
  if (!out) return;
  if (state.signalDecoded) {
    out.innerHTML = `<strong class="text-ok">[DECODIFICADA]</strong> Voz humana femenina (Dra. Elizabeth Shaw) cantando <em>"Take Me Home, Country Roads"</em>. Coordenadas fijadas en Planeta 4.`;
    if (btn) btn.textContent = 'DECODIFICADA';
  } else {
    out.textContent = 'SEÑAL ENCRIPTADA DETECTADA EN FRECUENCIA 1420.4 MHz — ORIGEN: PLANETA 4.';
    if (btn) btn.textContent = 'DECODIFICAR';
  }
}

function initOrbitalCanvas() {
  const canvas = document.getElementById('orbital-canvas');
  const tooltip = document.getElementById('orbital-tooltip');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    s: Math.random() * 1.6 + 0.4,
    a: Math.random() * 0.6 + 0.25,
  }));

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const my = ((e.clientY - rect.top) / rect.height) * canvas.height;

    for (const b of BODIES) {
      const bx = b.x * canvas.width;
      const by = b.y * canvas.height;
      if (Math.hypot(mx - bx, my - by) <= b.r + 18) {
        selectedBodyId = b.id;
        audio.click();
        if (tooltip) {
          tooltip.innerHTML = `<strong class="text-warn">${b.name}:</strong> ${b.info}`;
        }
        return;
      }
    }
  });

  let t = 0;
  function draw() {
    t += 0.02;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#04070a';
    ctx.fillRect(0, 0, w, h);

    // Subtle tactical grid
    ctx.strokeStyle = state.redAlert ? 'rgba(255,53,71,0.08)' : 'rgba(57,255,158,0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Starfield
    for (const s of stars) {
      ctx.fillStyle = `rgba(216,243,230,${s.a * (0.7 + 0.3 * Math.sin(t + s.x * 20))})`;
      ctx.fillRect(s.x * w, s.y * h, s.s, s.s);
    }

    // Course lines
    const cov = BODIES[1];
    const p4 = BODIES[2];
    const ori = BODIES[3];

    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(155,140,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(cov.x * w, cov.y * h);
    ctx.lineTo(ori.x * w, ori.y * h);
    ctx.stroke();

    ctx.strokeStyle = state.stormActive ? '#ff3547' : '#f5a623';
    ctx.beginPath();
    ctx.moveTo(cov.x * w, cov.y * h);
    ctx.lineTo(p4.x * w, p4.y * h);
    ctx.stroke();
    ctx.setLineDash([]);

    // Neutrino Storm visual effect
    if (state.stormActive) {
      ctx.strokeStyle = 'rgba(255, 80, 60, 0.72)';
      ctx.lineWidth = 1.6;
      for (const p of stormParticles) {
        p.x += p.vx;
        if (p.x > 1.05) {
          p.x = -0.05;
          p.y = Math.random();
        }
        ctx.beginPath();
        ctx.moveTo(p.x * w, p.y * h);
        ctx.lineTo(p.x * w - p.len, p.y * h + 4);
        ctx.stroke();
      }
      // Shockwave from star
      const waveR = ((t * 95) % 420) + 30;
      ctx.strokeStyle = `rgba(255, 110, 50, ${Math.max(0, 1 - waveR / 450)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(BODIES[0].x * w, BODIES[0].y * h, waveR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw bodies
    for (const b of BODIES) {
      const bx = b.x * w;
      const by = b.y * h;

      // Halo
      const grad = ctx.createRadialGradient(bx, by, 2, bx, by, b.r * 2.4);
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(bx, by, b.r * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Core
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();

      // Selection ring
      if (selectedBodyId === b.id) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, b.r + 7 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = '#d8f3e6';
      ctx.font = '11px "Share Tech Mono", monospace';
      ctx.fillText(b.name, bx - b.r, by - b.r - 10);
    }

    requestAnimationFrame(draw);
  }
  draw();
}

function initEcgCanvas() {
  const canvas = document.getElementById('ecg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const points = new Array(canvas.width).fill(canvas.height / 2);
  let phase = 0;

  function sampleEcg(p, stressed) {
    const m = p % 1;
    let v = 0;
    if (m > 0.1 && m < 0.16) v = -0.15;
    else if (m >= 0.2 && m < 0.23) v = 0.18;
    else if (m >= 0.23 && m < 0.27) v = -0.95;
    else if (m >= 0.27 && m < 0.31) v = 0.35;
    else if (m >= 0.42 && m < 0.54) v = -0.25;
    if (stressed) v += (Math.random() - 0.5) * 0.28;
    return v;
  }

  function draw() {
    const stressed = state.stormActive || state.redAlert;
    const speed = stressed ? 0.045 : 0.015;
    phase += speed;

    const mid = canvas.height / 2;
    const amp = canvas.height * 0.38;
    points.shift();
    points.push(mid + sampleEcg(phase, stressed) * amp);

    ctx.fillStyle = '#04070a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = stressed ? '#ff3547' : '#39ff9e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      if (i === 0) ctx.moveTo(i, points[i]);
      else ctx.lineTo(i, points[i]);
    }
    ctx.stroke();

    requestAnimationFrame(draw);
  }
  draw();
}

function initSignalCanvas() {
  const canvas = document.getElementById('signal-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let phase = 0;

  function draw() {
    phase += state.signalDecoded ? 0.06 : 0.14;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#04070a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = state.signalDecoded ? '#39ff9e' : '#f5a623';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const norm = x / w;
      const noise = state.signalDecoded ? 0 : (Math.random() - 0.5) * 18;
      const wave =
        Math.sin(norm * 24 + phase) * 18 +
        Math.sin(norm * 7 - phase * 0.5) * 9 +
        noise;
      const y = h / 2 + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    requestAnimationFrame(draw);
  }
  draw();
}
