import { state, saveState, on } from '../state.js';
import { audio } from '../audio.js';
import { DAVID_ENTRIES, DAVID_QUOTES } from '../data/logs.js';

const VALID_CODES = new Set(['DAVID8', 'DAVID-8', 'DAVID', 'VALHALLA', 'ORIGAE6']);
let currentSketch = 'pathogen';

export function initDavidArchive() {
  const input = document.getElementById('david-pass-input');
  const btnUnlock = document.getElementById('btn-unlock-david');
  const errEl = document.getElementById('david-error');

  const tryUnlock = () => {
    const val = (input?.value || '').trim().toUpperCase();
    if (VALID_CODES.has(val)) {
      unlockDavidArchive();
      errEl?.classList.add('hidden');
    } else {
      audio.error();
      errEl?.classList.remove('hidden');
    }
  };

  btnUnlock?.addEventListener('click', tryUnlock);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tryUnlock();
  });

  document.getElementById('btn-play-flute')?.addEventListener('click', () => {
    audio.playFluteMotif();
  });

  document.querySelectorAll('#david-sketch-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSketch = btn.getAttribute('data-sketch');
      document
        .querySelectorAll('#david-sketch-tabs button')
        .forEach((b) => b.classList.toggle('active', b === btn));
      const quoteEl = document.getElementById('david-quote');
      if (quoteEl) quoteEl.textContent = DAVID_QUOTES[currentSketch] || '';
      audio.click();
      drawSketch();
    });
  });

  renderEntries();
  syncLockUI();
  drawSketch();

  on('david-refresh', () => {
    syncLockUI();
    drawSketch();
  });
}

export function unlockDavidArchive() {
  state.davidUnlocked = true;
  saveState();
  audio.success();
  syncLockUI();
  drawSketch();
}

function syncLockUI() {
  const locked = document.getElementById('david-locked-view');
  const unlocked = document.getElementById('david-unlocked-view');
  const badge = document.getElementById('david-lock-badge');

  if (state.davidUnlocked) {
    locked?.classList.add('hidden');
    unlocked?.classList.remove('hidden');
    if (badge) {
      badge.textContent = 'OPEN';
      badge.style.borderColor = '#39ff9e';
      badge.style.color = '#39ff9e';
    }
  } else {
    locked?.classList.remove('hidden');
    unlocked?.classList.add('hidden');
    if (badge) {
      badge.textContent = 'LOCK';
      badge.style.borderColor = '';
      badge.style.color = '';
    }
  }
}

function renderEntries() {
  const container = document.getElementById('david-entries');
  if (!container) return;

  container.innerHTML = DAVID_ENTRIES.map(
    (entry) => `
    <article class="david-entry">
      <div class="david-entry-head">
        <strong>${entry.id} // ${entry.title}</strong>
        <span>${entry.date}</span>
      </div>
      <p>${entry.body}</p>
    </article>`
  ).join('');
}

function drawSketch() {
  const canvas = document.getElementById('david-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Vintage parchment-dark notebook aesthetic
  ctx.fillStyle = '#0c0b09';
  ctx.fillRect(0, 0, w, h);

  // Subtle crosshatch notebook lines
  ctx.strokeStyle = 'rgba(245, 166, 35, 0.08)';
  ctx.lineWidth = 1;
  for (let y = 24; y < h; y += 22) {
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(w - 16, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#e8c488';
  ctx.fillStyle = '#e8c488';
  ctx.lineWidth = 1.4;
  const cx = w / 2;
  const cy = h / 2;

  if (currentSketch === 'pathogen') {
    // Botanical / Da Vinci style anatomical spore sketch
    ctx.beginPath();
    ctx.arc(cx, cy, 84, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28);
      ctx.quadraticCurveTo(
        cx + Math.cos(a + 0.35) * 90,
        cy + Math.sin(a + 0.35) * 90,
        cx + Math.cos(a) * 135,
        cy + Math.sin(a) * 110
      );
      ctx.stroke();
    }
    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.fillText('FIG. I — MORFOGÉNESIS A0-3959X.91-15', 22, 26);
    ctx.fillText('NOTA: RECOMBINACIÓN CELULAR EN 140 SEGUNDOS', 22, h - 18);
  } else if (currentSketch === 'cranium') {
    // Anatomical cranium sketch
    ctx.beginPath();
    ctx.moveTo(cx - 120, cy + 40);
    ctx.bezierCurveTo(cx - 140, cy - 80, cx + 110, cy - 115, cx + 150, cy - 20);
    ctx.bezierCurveTo(cx + 120, cy + 50, cx - 20, cy + 65, cx - 120, cy + 40);
    ctx.stroke();

    // Teeth & dorsal striations
    for (let i = 0; i < 8; i++) {
      const tx = cx - 112 + i * 11;
      ctx.beginPath();
      ctx.moveTo(tx, cy + 32);
      ctx.lineTo(tx + 3, cy + 54);
      ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * 16 - 20, cy - 10, 42 - i * 3, -1.2, 0.8);
      ctx.stroke();
    }
    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.fillText('FIG. IV — CRÁNEO PRAETOMORPH (FASE ADULTA)', 22, 26);
    ctx.fillText('SIMETRÍA PERFECTA // SIN ÓRGANOS OCULARES VISIBLES', 22, h - 18);
  } else {
    // Engineer Orrery (planetary system)
    const rings = [38, 72, 108, 146];
    rings.forEach((r, idx) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.25, r * 0.62, -0.15, 0, Math.PI * 2);
      ctx.stroke();
      const angle = idx * 1.4 + 0.6;
      const px = cx + Math.cos(angle) * r * 1.25;
      const py = cy + Math.sin(angle) * r * 0.62;
      ctx.beginPath();
      ctx.arc(px, py, 5 + idx, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.fillText('FIG. IX — PLANETARIO DE LOS INGENIEROS // SECTOR 87', 22, 26);
    ctx.fillText('RUTA DE NAVEGACIÓN: PLANETA 4 -> ORIGAE-6', 22, h - 18);
  }
}
