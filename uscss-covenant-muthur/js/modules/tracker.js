import { state } from '../state.js';
import { audio } from '../audio.js';

let contacts = [];
let sonarEnabled = true;
let nextId = 1;
let lastPingAt = 0;

export function initTracker() {
  document.getElementById('btn-spawn-contact')?.addEventListener('click', () => {
    spawnContact();
    audio.click();
  });

  document.getElementById('btn-spawn-swarm')?.addEventListener('click', () => {
    for (let i = 0; i < 5; i++) spawnContact();
    audio.alertSiren();
  });

  document.getElementById('btn-clear-contacts')?.addEventListener('click', () => {
    contacts = [];
    audio.click();
    renderLog();
  });

  const btnSonar = document.getElementById('btn-toggle-sonar');
  btnSonar?.addEventListener('click', () => {
    sonarEnabled = !sonarEnabled;
    btnSonar.textContent = `SONAR ACÚSTICO: ${sonarEnabled ? 'ON' : 'OFF'}`;
    btnSonar.classList.toggle('active', sonarEnabled);
    audio.click();
  });

  // Start with 1 subtle contact
  spawnContact();
  startRadarLoop();
}

function spawnContact() {
  const angle = -Math.PI * 0.82 + Math.random() * (Math.PI * 0.64);
  const dist = 28 + Math.random() * 11; // meters (max 40m)
  contacts.push({
    id: `BIO-${String(nextId++).padStart(2, '0')}`,
    angle,
    dist,
    speed: 0.045 + Math.random() * 0.05,
    drift: (Math.random() - 0.5) * 0.008,
  });
  renderLog();
}

function renderLog() {
  const logEl = document.getElementById('tracker-log');
  const badge = document.getElementById('tracker-closest');
  if (!logEl) return;

  if (contacts.length === 0) {
    logEl.innerHTML = '<div class="muted">Sin firmas cinéticas en alcance (40m).</div>';
    if (badge) {
      badge.textContent = 'SIN CONTACTOS';
      badge.className = 'badge badge-ok';
    }
    return;
  }

  const sorted = [...contacts].sort((a, b) => a.dist - b.dist);
  const closest = sorted[0].dist;

  if (badge) {
    badge.textContent = `CONTACTO MÁS CERCANO: ${closest.toFixed(1)}m`;
    badge.className = `badge ${closest < 10 ? 'badge-danger' : closest < 20 ? 'badge-warn' : 'badge-ok'}`;
  }

  logEl.innerHTML = sorted
    .map(
      (c) => `
      <div class="tracker-log-item">
        <span>${c.id}</span>
        <strong class="${c.dist < 10 ? 'text-danger' : c.dist < 20 ? 'text-warn' : 'text-ok'}">
          ${c.dist.toFixed(1)} m
        </strong>
      </div>`
    )
    .join('');
}

function startRadarLoop() {
  const canvas = document.getElementById('tracker-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let sweep = 0;
  let frameCount = 0;

  function draw(now) {
    frameCount++;
    const w = canvas.width;
    const h = canvas.height;
    const ox = w / 2;
    const oy = h - 24;
    const maxR = Math.min(w * 0.45, h - 46);

    // Phosphor fade
    ctx.fillStyle = 'rgba(4, 9, 10, 0.28)';
    ctx.fillRect(0, 0, w, h);

    const lineCol = state.redAlert ? 'rgba(255,53,71,0.35)' : 'rgba(57,255,158,0.3)';
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1.2;

    // Semicircular range rings (10m, 20m, 30m, 40m)
    for (let i = 1; i <= 4; i++) {
      const r = (maxR / 4) * i;
      ctx.beginPath();
      ctx.arc(ox, oy, r, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = state.redAlert ? '#ff8a95' : '#6e9183';
      ctx.font = '11px "Share Tech Mono", monospace';
      ctx.fillText(`${i * 10}m`, ox + r - 24, oy - 6);
    }

    // Cone rays
    for (let deg = -160; deg <= -20; deg += 35) {
      const rad = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(rad) * maxR, oy + Math.sin(rad) * maxR);
      ctx.stroke();
    }

    // Expanding pulse ring
    sweep = (sweep + 2.4) % maxR;
    ctx.strokeStyle = state.redAlert ? 'rgba(255,53,71,0.55)' : 'rgba(57,255,158,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox, oy, sweep, Math.PI, 0);
    ctx.stroke();

    // Update & render contacts
    let closest = Infinity;
    for (let i = contacts.length - 1; i >= 0; i--) {
      const c = contacts[i];
      c.dist -= c.speed;
      c.angle += c.drift;
      if (c.angle < -Math.PI * 0.92 || c.angle > -Math.PI * 0.08) c.drift *= -1;
      if (c.dist <= 1.2) {
        contacts.splice(i, 1);
        continue;
      }
      if (c.dist < closest) closest = c.dist;

      const r = (c.dist / 40) * maxR;
      const x = ox + Math.cos(c.angle) * r;
      const y = oy + Math.sin(c.angle) * r;

      const hot = c.dist < 12;
      ctx.fillStyle = hot ? '#ff3547' : '#39ff9e';
      ctx.beginPath();
      ctx.arc(x, y, hot ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hot ? 'rgba(255,53,71,0.6)' : 'rgba(57,255,158,0.5)';
      ctx.beginPath();
      ctx.arc(x, y, 10 + Math.sin(now * 0.01) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#d8f3e6';
      ctx.font = '10px "Share Tech Mono", monospace';
      ctx.fillText(`${c.id} (${c.dist.toFixed(0)}m)`, x + 10, y - 4);
    }

    // Sonar ping accelerates as closest target gets nearer
    if (
      sonarEnabled &&
      state.activeModule === 'tracker' &&
      contacts.length > 0 &&
      closest < 40
    ) {
      const proximity = Math.max(0, Math.min(1, 1 - closest / 40));
      const intervalMs = 1100 - proximity * 880;
      if (now - lastPingAt >= intervalMs) {
        lastPingAt = now;
        audio.sonarPing(proximity);
      }
    }

    if (frameCount % 12 === 0) {
      renderLog();
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
