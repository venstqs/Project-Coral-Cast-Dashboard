/* ═══════════════════════════════════════════════════
   CORAL-CAST DASHBOARD — app.js
   All fake data, charts, and live updates
════════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────
const SPECIES = [
  'Parrotfish','Clownfish','Damselfish','Snapper',
  'Surgeonfish','Butterflyfish','Grouper',
  'Wrasse','Triggerfish','Sea Turtle'
];

const SITES = ['Site Alpha','Site Beta','Site Gamma','Site Delta'];

const COLORS = {
  teal:   '#2dd4bf',
  blue:   '#3b82f6',
  amber:  '#f59e0b',
  green:  '#10b981',
  red:    '#ef4444',
  purple: '#818cf8',
  pink:   '#f472b6',
  orange: '#fb923c',
  sky:    '#60a5fa',
  lime:   '#a3e635',
};

const CHART_DEFAULTS = {
  borderColor: '#1e3050',
  color: '#94a3b8',
  gridColor: 'rgba(30,48,80,0.8)',
  font: { family: "'DM Sans', sans-serif", size: 11 },
};

// ─────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────
const rnd   = (min, max)    => +(Math.random() * (max - min) + min).toFixed(2);
const rndI  = (min, max)    => Math.floor(Math.random() * (max - min + 1)) + min;
const pick  = arr           => arr[rndI(0, arr.length - 1)];
const clamp = (v, lo, hi)   => Math.min(Math.max(v, lo), hi);

/** Generate a noisy walk array of `n` points starting near `base`. */
function noisyWalk(n, base, noise, trend = 0) {
  const out = [];
  let v = base;
  for (let i = 0; i < n; i++) {
    v += (Math.random() - 0.5) * noise + trend;
    v  = clamp(v, 0, 100);
    out.push(+v.toFixed(1));
  }
  return out;
}

/** Last N hour labels like "06:00", "07:00" … */
function hourLabels(n) {
  const labels = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now - i * 3600_000);
    labels.push(`${String(d.getUTCHours()).padStart(2,'0')}:00`);
  }
  return labels;
}

/** Last N day labels like "Jan 01", "Jan 02" … */
function dayLabels(n) {
  const labels = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000);
    labels.push(d.toLocaleDateString('en-US', { month:'short', day:'2-digit', timeZone:'UTC' }));
  }
  return labels;
}

/** Current UTC timestamp string */
function utcNow() {
  return new Date().toISOString().replace('T',' ').slice(0,19);
}

// ─────────────────────────────────────────────────────
// CHART.JS GLOBAL DEFAULTS
// ─────────────────────────────────────────────────────
Chart.defaults.color            = CHART_DEFAULTS.color;
Chart.defaults.font.family      = CHART_DEFAULTS.font.family;
Chart.defaults.font.size        = CHART_DEFAULTS.font.size;
Chart.defaults.borderColor      = CHART_DEFAULTS.borderColor;
Chart.defaults.plugins.legend.labels.boxWidth = 12;
Chart.defaults.plugins.legend.labels.padding  = 14;

// ─────────────────────────────────────────────────────
// CHART 1 — REEF HEALTH TRENDS (line)
// ─────────────────────────────────────────────────────
const trendLabels = hourLabels(24);

const trendChart = new Chart(document.getElementById('trendChart'), {
  type: 'line',
  data: {
    labels: trendLabels,
    datasets: [
      {
        label: 'Biodiversity Index',
        data: noisyWalk(24, 72, 8, 0.1),
        borderColor: COLORS.teal,
        backgroundColor: 'rgba(45,212,191,0.07)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
      },
      {
        label: 'Acoustic Health',
        data: noisyWalk(24, 82, 6, 0.08),
        borderColor: COLORS.blue,
        backgroundColor: 'rgba(59,130,246,0.07)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
      },
      {
        label: 'Coral Recovery',
        data: noisyWalk(24, 60, 9, 0.12),
        borderColor: COLORS.amber,
        backgroundColor: 'rgba(245,158,11,0.07)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
      },
    ],
  },
  options: {
    responsive: true,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: {
        grid: { color: CHART_DEFAULTS.gridColor },
        ticks: { maxTicksLimit: 8 },
      },
      y: {
        min: 0, max: 105,
        grid: { color: CHART_DEFAULTS.gridColor },
      },
    },
    plugins: {
      legend: { position: 'bottom' },
    },
  },
});

// ─────────────────────────────────────────────────────
// CHART 2 — SPECIES DETECTIONS (stacked bar)
// ─────────────────────────────────────────────────────
const barColors = Object.values(COLORS);
const dayLbls   = dayLabels(7);

const speciesBar = new Chart(document.getElementById('speciesBar'), {
  type: 'bar',
  data: {
    labels: dayLbls,
    datasets: SPECIES.map((sp, i) => ({
      label: sp,
      data: Array.from({ length: 7 }, () => rndI(4, 28)),
      backgroundColor: barColors[i % barColors.length],
      borderWidth: 0,
    })),
  },
  options: {
    responsive: true,
    animation: false,
    scales: {
      x: {
        stacked: true,
        grid: { color: CHART_DEFAULTS.gridColor },
      },
      y: {
        stacked: true,
        grid: { color: CHART_DEFAULTS.gridColor },
      },
    },
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { size: 9 }, padding: 8, boxWidth: 10 },
      },
    },
  },
});

// ─────────────────────────────────────────────────────
// CHART 3 — ACOUSTIC SPECTROGRAM (heatmap via scatter)
// We use a scatter chart with large square points to
// simulate a heatmap — works without extra plugins.
// ─────────────────────────────────────────────────────
const spectroHours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`);
const freqBands    = [200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000,
                      2200, 2400, 2600, 2800, 3000, 3200, 3400];

// Build scatter dataset — each point is (hour-index, freq-index), coloured by intensity
function buildSpectroData() {
  const pts = [];
  for (let fi = 0; fi < freqBands.length; fi++) {
    for (let ti = 0; ti < 24; ti++) {
      const phase = fi * 0.3 + ti * 0.5;
      const val   = clamp(20 + 40 * (0.5 + 0.5 * Math.sin(phase)) + (Math.random() - 0.5) * 12, 0, 100);
      pts.push({ x: ti, y: fi, v: val });
    }
  }
  return pts;
}

function intensityColor(v) {
  // 0→dark, 50→teal, 100→white
  if (v < 35)  return `rgba(14,58,74,${0.4 + v/35*0.5})`;
  if (v < 65)  return `rgba(13,122,106,${0.6 + (v-35)/30*0.3})`;
  if (v < 85)  return `rgba(45,212,191,${0.7 + (v-65)/20*0.3})`;
  return `rgba(240,253,244,${0.8 + (v-85)/15*0.2})`;
}

const spectroData = buildSpectroData();

const spectroChart = new Chart(document.getElementById('spectroChart'), {
  type: 'scatter',
  data: {
    datasets: [{
      data: spectroData,
      pointRadius: 7,
      pointStyle: 'rect',
      backgroundColor: spectroData.map(p => intensityColor(p.v)),
      borderWidth: 0,
    }],
  },
  options: {
    responsive: true,
    animation: false,
    scales: {
      x: {
        type: 'linear',
        min: -0.5, max: 23.5,
        ticks: {
          stepSize: 3,
          callback: v => spectroHours[Math.round(v)] ?? '',
          maxRotation: 0,
        },
        grid: { color: CHART_DEFAULTS.gridColor },
      },
      y: {
        type: 'linear',
        min: -0.5, max: freqBands.length - 0.5,
        ticks: {
          stepSize: 4,
          callback: v => freqBands[Math.round(v)] ? freqBands[Math.round(v)] + ' Hz' : '',
        },
        grid: { color: CHART_DEFAULTS.gridColor },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => {
            const p = ctx.raw;
            return `${spectroHours[p.x]}  ${freqBands[p.y]} Hz  ${p.v.toFixed(1)} dB`;
          },
        },
      },
    },
  },
});

// ─────────────────────────────────────────────────────
// CHART 4 — SPECIES RADAR
// ─────────────────────────────────────────────────────
const radarChart = new Chart(document.getElementById('radarChart'), {
  type: 'radar',
  data: {
    labels: SPECIES.slice(0, 8),
    datasets: [{
      label: 'Activity Level',
      data: Array.from({ length: 8 }, () => rndI(15, 95)),
      borderColor: COLORS.teal,
      backgroundColor: 'rgba(20,184,166,0.12)',
      borderWidth: 2,
      pointBackgroundColor: COLORS.teal,
      pointRadius: 4,
    }],
  },
  options: {
    responsive: true,
    animation: false,
    scales: {
      r: {
        min: 0, max: 100,
        ticks: { stepSize: 25, color: '#4b6280', font: { size: 9 }, backdropColor: 'transparent' },
        grid: { color: '#1e3050' },
        angleLines: { color: '#1e3050' },
        pointLabels: { color: '#94a3b8', font: { size: 10 } },
      },
    },
    plugins: { legend: { display: false } },
  },
});

// ─────────────────────────────────────────────────────
// DETECTIONS TABLE
// ─────────────────────────────────────────────────────
function generateDetections(n = 10) {
  const now = new Date();
  const rows = [];
  for (let i = 0; i < n; i++) {
    const dt = new Date(now - rndI(0, 7200) * 1000);
    rows.push({
      time:       dt.toISOString().slice(11, 19),
      species:    pick(SPECIES),
      confidence: `${rndI(72, 99)}%`,
      depth:      rndI(3, 28),
      site:       pick(SITES),
      freq:       rndI(180, 3400),
    });
  }
  return rows.sort((a, b) => b.time.localeCompare(a.time));
}

function renderDetections() {
  const tbody = document.getElementById('detBody');
  const rows  = generateDetections(10);
  tbody.innerHTML = rows.map((r, i) => `
    <tr>
      <td>${r.time}</td>
      <td>${r.species}</td>
      <td>${r.confidence}</td>
      <td>${r.depth}</td>
      <td>${r.site}</td>
      <td>${r.freq}</td>
    </tr>
  `).join('');
}

// ─────────────────────────────────────────────────────
// KPI UPDATER
// ─────────────────────────────────────────────────────
function updateKPIs() {
  document.getElementById('kpi-bio').textContent    = rndI(64, 89);
  document.getElementById('kpi-aco').textContent    = rndI(71, 94);
  document.getElementById('kpi-coral').textContent  = rndI(48, 82);
  document.getElementById('kpi-arrival').innerHTML  =
    `${rnd(3.2, 7.8)}<span class="kpi-unit">/hr</span>`;
}

// ─────────────────────────────────────────────────────
// ENV SENSOR UPDATER
// ─────────────────────────────────────────────────────
function updateEnv() {
  document.getElementById('env-temp').innerHTML  = `${rnd(26.5,29.8)} <em>°C</em>`;
  document.getElementById('env-sal').innerHTML   = `${rnd(33.8,35.5)} <em>PSU</em>`;
  document.getElementById('env-ph').textContent  = rnd(7.9, 8.3);
  document.getElementById('env-turb').innerHTML  = `${rnd(0.3,2.8)} <em>NTU</em>`;
  document.getElementById('env-do').innerHTML    = `${rnd(6.1,8.4)} <em>mg/L</em>`;
  document.getElementById('env-depth').innerHTML = `${rnd(5.2,9.8)} <em>m</em>`;
}

// ─────────────────────────────────────────────────────
// POWER UPDATER
// ─────────────────────────────────────────────────────
function updatePower() {
  const batt   = rndI(62, 98);
  const solarW = rnd(14, 48.5);
  const solarP = (solarW / 50) * 100;
  const states = ['Charging','Charging','Idle','Discharging'];
  const state  = pick(states);
  const stateClass = state.toLowerCase();

  document.getElementById('battFill').style.width  = batt + '%';
  document.getElementById('battPct').textContent   = batt + '%';

  // battery colour
  const battEl = document.getElementById('battFill');
  battEl.style.background =
    batt >= 60 ? 'var(--green)' :
    batt >= 30 ? 'var(--amber)' : 'var(--red)';
  document.getElementById('battPct').style.color =
    batt >= 60 ? 'var(--green)' :
    batt >= 30 ? 'var(--amber)' : 'var(--red)';

  document.getElementById('solarFill').style.width = solarP + '%';
  document.getElementById('solarVal').textContent  = solarW + ' W';

  document.getElementById('pw-draw').textContent  = rnd(3.2, 6.8) + ' W';
  document.getElementById('pw-volt').textContent  = rnd(12.1, 13.8) + ' V';

  const stateEl = document.getElementById('pw-state');
  stateEl.textContent  = state;
  stateEl.className    = `pw-state ${stateClass}`;
}

// ─────────────────────────────────────────────────────
// TIMESTAMP
// ─────────────────────────────────────────────────────
function updateTimestamp() {
  document.getElementById('timestamp').textContent = 'UTC  ' + utcNow();
}

// ─────────────────────────────────────────────────────
// LIVE CHART UPDATER — push a new point, drop the oldest
// ─────────────────────────────────────────────────────
function pushTrendPoint() {
  const now = new Date();
  const label = `${String(now.getUTCHours()).padStart(2,'0')}:${String(now.getUTCMinutes()).padStart(2,'0')}`;

  trendChart.data.labels.push(label);
  trendChart.data.labels.shift();

  trendChart.data.datasets.forEach(ds => {
    const last = ds.data[ds.data.length - 1];
    const next = clamp(last + (Math.random() - 0.5) * 6, 0, 100);
    ds.data.push(+next.toFixed(1));
    ds.data.shift();
  });

  trendChart.update('none'); // no animation for live feel
}

// ─────────────────────────────────────────────────────
// FULL REFRESH (every 5 seconds)
// ─────────────────────────────────────────────────────
function fullRefresh() {
  updateTimestamp();
  updateKPIs();
  updateEnv();
  updatePower();
  renderDetections();
  pushTrendPoint();
}

// ─────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────
renderDetections();
updateTimestamp();
updatePower();

setInterval(fullRefresh, 5000);
