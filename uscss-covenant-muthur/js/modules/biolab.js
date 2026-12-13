import { state, saveState, on } from '../state.js';
import { audio } from '../audio.js';
import { SPECIMENS } from '../data/specimens.js';

let currentSpecimenId = SPECIMENS[0].id;

export function initBiolab() {
  renderTabs();
  renderSpecimen();
  startScannerAnimation();

  on('biolab-refresh', () => {
    renderSpecimen();
  });
}

function getCurrentSpecimen() {
  return SPECIMENS.find((s) => s.id === currentSpecimenId) || SPECIMENS[0];
}

function renderTabs() {
  const container = document.getElementById('specimen-tabs');
  if (!container) return;

  container.innerHTML = SPECIMENS.map(
    (s) => `
      <button class="btn ${s.id === currentSpecimenId ? 'active' : ''}" data-spec="${s.id}">
        ${s.code} // ${s.name}
      </button>`
  ).join('');

  container.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSpecimenId = btn.getAttribute('data-spec');
      audio.click();
      renderTabs();
      renderSpecimen();
    });
  });
}

function countAllRedactedBlocks() {
  let total = 0;
  let unlocked = 0;
  const regex = /\{redact:([^|]+)\|([^}]+)\}/g;
  for (const spec of SPECIMENS) {
    for (const p of spec.paragraphs) {
      let match;
      while ((match = regex.exec(p)) !== null) {
        total++;
        if (state.decryptedBlocks.has(match[1])) unlocked++;
      }
    }
  }
  return { total, unlocked };
}

export function decryptAllBiolab() {
  const regex = /\{redact:([^|]+)\|([^}]+)\}/g;
  for (const spec of SPECIMENS) {
    for (const p of spec.paragraphs) {
      let match;
      while ((match = regex.exec(p)) !== null) {
        state.decryptedBlocks.add(match[1]);
      }
    }
  }
  saveState();
  renderSpecimen();
}

function renderSpecimen() {
  const spec = getCurrentSpecimen();
  const titleEl = document.getElementById('bio-scan-title');
  const badgeEl = document.getElementById('bio-threat-badge');
  const barsEl = document.getElementById('bio-bars');
  const dossierEl = document.getElementById('bio-dossier');
  const counterEl = document.getElementById('bio-decrypt-counter');

  if (titleEl) titleEl.textContent = `ESCÁNER // ${spec.name}`;
  if (badgeEl) {
    badgeEl.textContent = `RIESGO: ${spec.threat}`;
    badgeEl.className = `badge ${spec.threatClass}`;
  }

  if (barsEl) {
    barsEl.innerHTML = spec.metrics
      .map(
        (m) => `
      <div class="bio-bar-row">
        <div class="bio-bar-head">
          <span class="muted">${m.label}</span>
          <strong>${m.value}%</strong>
        </div>
        <div class="meter-bar">
          <div class="meter-fill" style="width:${m.value}%; background:${m.value >= 95 ? '#ff3547' : '#f5a623'}"></div>
        </div>
      </div>`
      )
      .join('');
  }

  const counts = countAllRedactedBlocks();
  if (counterEl) {
    counterEl.textContent = `${counts.unlocked} / ${counts.total} DESENCRIPTADOS`;
  }

  if (dossierEl) {
    const paragraphsHtml = spec.paragraphs
      .map((p) => {
        const formatted = p.replace(/\{redact:([^|]+)\|([^}]+)\}/g, (_, id, secret) => {
          if (state.decryptedBlocks.has(id)) {
            return `<span class="decrypted">${secret}</span>`;
          }
          return `<span class="redacted" data-redact-id="${id}" title="Haz clic para desencriptar">[CENSURADO — CLIC]</span>`;
        });
        return `<p>${formatted}</p>`;
      })
      .join('');

    dossierEl.innerHTML = `
      <div class="bio-meta-grid">
        <div><span class="muted">CÓDIGO:</span> <strong>${spec.code}</strong></div>
        <div><span class="muted">GESTACIÓN:</span> <strong>${spec.gestation}</strong></div>
        <div><span class="muted">CLASE:</span> <strong>${spec.classification}</strong></div>
        <div><span class="muted">ORIGEN:</span> <strong>${spec.origin}</strong></div>
      </div>
      ${paragraphsHtml}
    `;

    dossierEl.querySelectorAll('.redacted').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-redact-id');
        state.decryptedBlocks.add(id);
        saveState();
        audio.success();
        renderSpecimen();
      });
    });
  }
}

function startScannerAnimation() {
  const canvas = document.getElementById('biolab-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let t = 0;

  function draw() {
    t += 0.025;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.fillStyle = '#04070a';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(57, 255, 158, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const accent = state.redAlert ? '#ff3547' : '#39ff9e';
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;

    if (currentSpecimenId === 'neomorph') {
      // Spore cloud + pulsing cellular membrane
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2 + t * 0.4;
        const r = 75 + Math.sin(t * 2 + i * 0.9) * 35;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.1) {
        const r = 64 + Math.sin(a * 5 + t * 2.4) * 14;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.8;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (currentSpecimenId === 'praetomorph') {
      // Biomechanical elongated cranium + rib-like arcs
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(cx + 10, cy - 15, 130, 52, -0.18, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx + i * 24, cy + 28, 34 + Math.sin(t * 2 + i) * 4, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      // Inner jaw pulse
      const jawX = cx - 95 + Math.sin(t * 4) * 14;
      ctx.strokeStyle = '#ff3547';
      ctx.beginPath();
      ctx.moveTo(cx - 50, cy + 5);
      ctx.lineTo(jawX, cy + 12);
      ctx.stroke();
    } else if (currentSpecimenId === 'pathogen') {
      // Double helix mutating strands
      for (let x = 60; x < w - 60; x += 10) {
        const y1 = cy + Math.sin(x * 0.045 + t * 2) * 58;
        const y2 = cy + Math.sin(x * 0.045 + t * 2 + Math.PI) * 58;
        ctx.strokeStyle = 'rgba(245,166,35,0.45)';
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();

        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(x, y1, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff3547';
        ctx.beginPath();
        ctx.arc(x, y2, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Ovomorph silhouette + pulsing top petals
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, 68, 95, 0, 0, Math.PI * 2);
      ctx.stroke();
      const open = 16 + Math.sin(t * 2.5) * 10;
      ctx.strokeStyle = '#f5a623';
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy - 68);
      ctx.lineTo(cx - 30 - open, cy - 108);
      ctx.moveTo(cx + 30, cy - 68);
      ctx.lineTo(cx + 30 + open, cy - 108);
      ctx.stroke();
    }

    // Horizontal laser scan line
    const scanY = ((t * 52) % h);
    ctx.strokeStyle = 'rgba(245, 166, 35, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(w, scanY);
    ctx.stroke();

    requestAnimationFrame(draw);
  }
  draw();
}
