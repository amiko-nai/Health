import { Capacitor } from '@capacitor/core';
import './styles.css';

const STORAGE_KEY = 'steptrack.data.v2';
const numberFormat = new Intl.NumberFormat('ru-RU');
const today = dateKey(new Date());

const DEMO_YEAR = new Date().getFullYear();
const DEMO_START_DATE = `${DEMO_YEAR}-01-01`;

// Separate synthetic presets for interface testing only. They are never
// exported as factual records and never written to Health Connect.
const DEMO_PROFILES = Object.freeze({
  ulyana: {
    label: 'Ульяна',
    seed: 'steptrack-demo-v2',
    weekdayCenter: 7900,
    weekendCenter: 7000,
    weekdaySpread: 3000,
    weekendSpread: 3300,
    occasionalChance: 0.12,
    weekdaySessionChance: 0.23,
    weekendSessionChance: 0.30
  },
  sofia: {
    label: 'Софья',
    seed: 'steptrack-demo-sofia-v3',
    // Independent synthetic profile for UI testing; not tied to dates, classes, or targets.
    weekdayCenter: 8050,
    weekendCenter: 7350,
    weekdaySpread: 2550,
    weekendSpread: 2850,
    occasionalChance: 0.15,
    weekdaySessionChance: 0.25,
    weekendSessionChance: 0.32,
    wednesdayCenter: 10000,
    wednesdaySpread: 420,
    maxSteps: 16500
  },
  elina: {
    label: 'Элина',
    seed: 'steptrack-demo-elina-v3',
    // A separate varied synthetic pattern for calendar and chart testing only.
    weekdayCenter: 7100,
    weekendCenter: 7950,
    weekdaySpread: 2950,
    weekendSpread: 2450,
    occasionalChance: 0.18,
    weekdaySessionChance: 0.29,
    weekendSessionChance: 0.25,
    wednesdayCenter: 10000,
    wednesdaySpread: 420,
    maxSteps: 16500
  },
  polina: {
    label: 'Полина',
    seed: 'steptrack-demo-polina-v1',
    // Independent synthetic profile for interface and chart testing.
    // It is not a record of attended classes or measured activity.
    weekdayCenter: 7700,
    weekendCenter: 8250,
    weekdaySpread: 2750,
    weekendSpread: 3050,
    occasionalChance: 0.17,
    weekdaySessionChance: 0.26,
    weekendSessionChance: 0.31,
    maxSteps: 16500
  },
  alexander: {
    label: 'Александр',
    seed: 'steptrack-demo-alexander-v1',
    // Synthetic fixture profile for testing the website's calendar and charts.
    // These values are explicitly demo data, not proof of real-world activity.
    weekdayCenter: 7350,
    weekendCenter: 7900,
    weekdaySpread: 2850,
    weekendSpread: 2650,
    occasionalChance: 0.16,
    weekdaySessionChance: 0.27,
    weekendSessionChance: 0.30,
    wednesdayCenter: 10000,
    wednesdaySpread: 420,
    maxSteps: 16500
  }
});

// Fixed dates are part of the continuous, explicitly labelled demo calendar.
// They feed the same daily totals, hourly charts, history, and calendar markers.
const DEMO_FIXED_DAYS = Object.freeze({
  sofia: Object.freeze({
    '2026-09-04': 10235,
    '2026-09-07': 11041,
    '2026-09-12': 12118,
    '2026-09-18': 10556,
    '2026-09-24': 10227,
    '2026-09-28': 11172,
    '2026-10-03': 10529,
    '2026-10-09': 11446,
    '2026-10-13': 10116,
    '2026-10-18': 12042,
    '2026-10-23': 10415,
    '2026-10-27': 10392,
    '2026-10-31': 11621,
    '2026-11-02': 10059,
    '2026-11-08': 12109,
    '2026-11-10': 10306,
    '2026-11-13': 10578,
    '2026-11-16': 11339,
    '2026-11-20': 10673,
    '2026-11-23': 10558,
    '2026-11-27': 10756,
    '2026-12-01': 10446,
    '2026-12-05': 11217,
    '2026-12-11': 10293,
    '2026-12-15': 11452,
  }),
  elina: Object.freeze({
    '2026-09-04': 10284,
    '2026-09-08': 11436,
    '2026-09-13': 10572,
    '2026-09-18': 12105,
    '2026-09-22': 10893,
    '2026-09-27': 11247,
    '2026-10-01': 10368,
    '2026-10-06': 11782,
    '2026-10-11': 10641,
    '2026-10-16': 10956,
    '2026-10-20': 12413,
    '2026-10-25': 10487,
    '2026-10-29': 11529,
    '2026-11-03': 10196,
    '2026-11-07': 11864,
    '2026-11-12': 10735,
    '2026-11-17': 12208,
    '2026-11-22': 10543,
    '2026-11-26': 11176,
    '2026-12-01': 10392,
    '2026-12-05': 11947,
    '2026-12-10': 10824,
    '2026-12-14': 11362,
    '2026-12-18': 10619,
    '2026-12-21': 12071,
  }),
  alexander: Object.freeze({
    '2026-09-01': 10577,
    '2026-09-06': 11190,
    '2026-09-11': 11803,
    '2026-09-15': 12416,
    '2026-09-20': 10679,
    '2026-09-25': 11292,
    '2026-09-29': 11905,
    '2026-10-04': 10168,
    '2026-10-09': 10781,
    '2026-10-13': 11394,
    '2026-10-18': 12007,
    '2026-10-23': 10270,
    '2026-10-27': 10883,
    '2026-11-01': 11496,
    '2026-11-06': 12109,
    '2026-11-10': 10372,
    '2026-11-15': 10985,
    '2026-11-20': 11598,
    '2026-11-24': 12211,
    '2026-11-29': 10474,
    '2026-12-04': 11087,
    '2026-12-08': 11700,
    '2026-12-13': 12313,
    '2026-12-18': 10576,
    '2026-12-22': 11189,
  })
});

const state = {
  tab: 'home',
  modal: null,
  menuOpen: false,
  selectedDate: today,
  calendarMonth: today.slice(0, 7),
  historyMonth: today.slice(0, 7),
  data: loadData(),
  toastTimer: null
};

function dateKey(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dateFromKey(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function shiftDate(value, offset) {
  const date = dateFromKey(value);
  date.setDate(date.getDate() + offset);
  return dateKey(date);
}

function loadData() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      manualSteps: Array.isArray(parsed.manualSteps) ? parsed.manualSteps : [],
      exercises: Array.isArray(parsed.exercises) ? parsed.exercises : [],
      goal: Number.isInteger(parsed.goal) && parsed.goal > 0 ? parsed.goal : 10000,
      demoEnabled: Boolean(parsed.demoEnabled),
      demoProfile: Object.hasOwn(DEMO_PROFILES, parsed.demoProfile) ? parsed.demoProfile : 'ulyana'
    };
  } catch (error) {
    console.warn('Не удалось прочитать локальные данные StepTrack:', error);
    return { manualSteps: [], exercises: [], goal: 10000, demoEnabled: false, demoProfile: 'ulyana' };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function formatNumber(value) {
  return numberFormat.format(Math.max(0, Number(value) || 0));
}

function formatDate(value, options = { day: 'numeric', month: 'long' }) {
  if (!value) return '';
  return new Intl.DateTimeFormat('ru-RU', options).format(dateFromKey(value));
}

function hashSeed(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function getWeekKey(date) {
  const d = dateFromKey(date);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day + 3);
  const firstThursday = new Date(d.getFullYear(), 0, 4);
  const firstDay = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstDay + 3);
  const week = 1 + Math.round((d - firstThursday) / 604800000);
  return `${d.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function pickDemoProfile(random, weekend) {
  const profiles = weekend
    ? [
        { name: 'late-morning', weight: 0.30, peaks: [[10.8, 1.8, 1.0], [16.8, 1.7, 0.72]] },
        { name: 'biphasic', weight: 0.26, peaks: [[9.8, 1.5, 0.85], [18.1, 1.8, 1.0]] },
        { name: 'all-day', weight: 0.22, peaks: [[9.8, 2.0, 0.7], [13.7, 2.0, 0.75], [18.0, 1.8, 0.8]] },
        { name: 'afternoon', weight: 0.22, peaks: [[13.4, 2.0, 0.72], [18.2, 1.7, 1.0]] }
      ]
    : [
        { name: 'biphasic', weight: 0.30, peaks: [[8.4, 1.25, 0.9], [18.2, 1.6, 1.0]] },
        { name: 'all-day', weight: 0.27, peaks: [[8.4, 1.6, 0.7], [12.9, 1.8, 0.82], [17.8, 1.8, 0.9]] },
        { name: 'morning', weight: 0.20, peaks: [[7.7, 1.5, 1.0], [11.4, 1.7, 0.65]] },
        { name: 'evening', weight: 0.23, peaks: [[12.8, 1.7, 0.48], [17.7, 1.9, 1.0]] }
      ];
  const choice = random();
  let cumulative = 0;
  for (const profile of profiles) {
    cumulative += profile.weight;
    if (choice <= cumulative) return profile;
  }
  return profiles[profiles.length - 1];
}

function distributeHourlySteps(total, random, profile, sessionStartHour = null) {
  const weights = Array.from({ length: 24 }, (_, hour) => {
    if (hour < 6 || hour > 22) return 0;
    let value = 0.025 + random() * 0.055;
    for (const [center, width, amplitude] of profile.peaks) {
      const distance = (hour - center) / width;
      value += amplitude * Math.exp(-0.5 * distance * distance);
    }
    return value * (0.82 + random() * 0.36);
  });

  // Give an optional sample session a matching, broader activity bump in the hourly chart.
  if (Number.isInteger(sessionStartHour)) {
    for (let hour = Math.max(6, sessionStartHour - 1); hour <= Math.min(22, sessionStartHour + 2); hour += 1) {
      const distance = (hour - (sessionStartHour + 0.6)) / 0.9;
      weights[hour] += 0.7 * Math.exp(-0.5 * distance * distance);
    }
  }

  // Add a few short, irregular activity bouts at different times of day.
  const boutCount = 2 + Math.floor(random() * 5);
  for (let bout = 0; bout < boutCount; bout += 1) {
    const center = 6 + Math.floor(random() * 16);
    const amplitude = 0.25 + random() * 0.9;
    const width = 0.45 + random() * 0.55;
    for (let hour = Math.max(6, center - 2); hour <= Math.min(22, center + 2); hour += 1) {
      const distance = (hour - center) / width;
      weights[hour] += amplitude * Math.exp(-0.5 * distance * distance);
    }
  }

  const weightSum = weights.reduce((sum, value) => sum + value, 0) || 1;
  const exact = weights.map((value) => (value / weightSum) * total);
  const hourly = exact.map(Math.floor);
  let remainder = total - hourly.reduce((sum, value) => sum + value, 0);
  const byFraction = exact
    .map((value, hour) => ({ hour, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction);
  for (let index = 0; index < remainder; index += 1) hourly[byFraction[index % byFraction.length].hour] += 1;
  return hourly;
}

function getDemoDay(date) {
  if (!state.data.demoEnabled || !date || !date.startsWith(`${DEMO_YEAR}-`) || date > today || date < DEMO_START_DATE) return null;

  const d = dateFromKey(date);
  const weekday = d.getDay();
  const weekend = weekday === 0 || weekday === 6;
  const profileId = state.data.demoProfile;
  const preset = DEMO_PROFILES[profileId] || DEMO_PROFILES.ulyana;
  const random = seededRandom(hashSeed(`${date}-${preset.seed}`));
  const dayProfile = pickDemoProfile(random, weekend);

  // A deterministic base is generated for every past date in the profile.
  // Ulyana intentionally retains the v0.5.7 calculation unchanged.
  const center = weekend ? preset.weekendCenter : preset.weekdayCenter;
  const spread = weekend ? preset.weekendSpread : preset.weekdaySpread;
  const normalLike = Array.from({ length: 6 }, () => random()).reduce((sum, value) => sum + value, 0) - 3;
  const dayVariation = normalLike * spread;
  const occasionalVariation = random() < preset.occasionalChance ? (random() - 0.35) * 4200 : 0;
  const generatedSteps = Math.round(clamp(center + dayVariation + occasionalVariation, 900, preset.maxSteps || 16500));

  // Named profiles have 25 fixed test fixtures embedded into their daily timeline.
  // Those dates are still rendered by the same calendar/history/stats pipeline.
  const fixedSteps = DEMO_FIXED_DAYS[profileId]?.[date];
  let steps = generatedSteps;
  if (profileId !== 'ulyana') {
    if (Number.isInteger(fixedSteps)) {
      steps = fixedSteps;
    } else if (weekday === 3 && Number.isFinite(preset.wednesdayCenter)) {
      // Only profiles that explicitly define a Wednesday pattern use it.
      // Polina keeps the same varied day-to-day baseline as other weekdays.
      const wednesdayNoise = Array.from({ length: 6 }, () => random()).reduce((sum, value) => sum + value, 0) - 3;
      const wednesdaySpread = preset.wednesdaySpread ?? 420;
      steps = Math.round(clamp(preset.wednesdayCenter + wednesdayNoise * wednesdaySpread, 9000, 11000));
    }
  }

  const isFixedWalk = Number.isInteger(fixedSteps) && profileId !== 'ulyana';
  const hasSession = isFixedWalk || random() < (weekend ? preset.weekendSessionChance : preset.weekdaySessionChance);
  const minutes = isFixedWalk ? 120 : (hasSession ? 20 + Math.floor(random() * 56) : 0);
  const sessionStartHour = hasSession ? 7 + Math.floor(random() * 14) : null;
  const hourly = distributeHourlySteps(steps, random, dayProfile, sessionStartHour);
  const sessionTypes = ['Прогулка', 'Лёгкая активность', 'Повседневная ходьба'];
  const sessionType = isFixedWalk
    ? (profileId === 'sofia' ? 'Пешая ходьба' : 'Пешая прогулка')
    : (hasSession ? sessionTypes[Math.floor(random() * sessionTypes.length)] : null);

  return {
    date,
    steps,
    hourly,
    profile: dayProfile.name,
    hasSession,
    minutes,
    sessionStartHour,
    sessionType,
    isFixedDemoDay: isFixedWalk
  };
}

function getCurrentStepsForDate(date) {
  if (state.data.demoEnabled) return getDemoDay(date)?.steps || 0;
  return getManualStepsForDate(date);
}

function getDeviceStepsForDate(_date) {
  // Native Health Connect integration will be added in the Android phase.
  // The PWA does not present browser estimates as device-recorded step data.
  return null;
}

function getManualStepsForDate(date) {
  return state.data.manualSteps
    .filter((entry) => entry.date === date)
    .reduce((sum, entry) => sum + Number(entry.steps || 0), 0);
}

function getStepsSummary(date) {
  if (state.data.demoEnabled) {
    const demo = getDemoDay(date);
    return { deviceSteps: null, manualSteps: 0, demoSteps: demo?.steps || 0, total: demo?.steps || 0, hasDeviceData: false, isDemo: true };
  }
  const deviceSteps = getDeviceStepsForDate(date);
  const manualSteps = getManualStepsForDate(date);
  const hasDeviceData = Number.isFinite(deviceSteps);
  return { deviceSteps, manualSteps, total: (hasDeviceData ? deviceSteps : 0) + manualSteps, hasDeviceData, isDemo: false };
}

function getDayEntries(date) {
  if (state.data.demoEnabled) {
    const demo = getDemoDay(date);
    if (!demo) return [];
    const entries = [{ id: `demo-steps-${date}`, date, steps: demo.steps, time: 'В течение дня', note: '', source: 'simulation', kind: 'demo-steps' }];
    if (demo.hasSession) entries.push({ id: `demo-exercise-${date}`, date, minutes: demo.minutes, type: demo.sessionType, time: `${String(demo.sessionStartHour).padStart(2, '0')}:00`, note: '', source: 'simulation', kind: 'demo-exercise' });
    return entries;
  }
  const manual = state.data.manualSteps.filter((entry) => entry.date === date).map((entry) => ({ ...entry, kind: 'steps' }));
  const exercises = state.data.exercises.filter((entry) => entry.date === date).map((entry) => ({ ...entry, kind: 'exercise' }));
  return [...manual, ...exercises].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

function getEntryHour(entry) {
  if (entry.time && /^\d{2}:\d{2}$/.test(entry.time)) return Number(entry.time.slice(0, 2));
  if (entry.createdAt) {
    const parsed = new Date(entry.createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.getHours();
  }
  return 12;
}

function getHourlySteps(date) {
  if (state.data.demoEnabled) return getDemoDay(date)?.hourly || Array.from({ length: 24 }, () => 0);
  const hours = Array.from({ length: 24 }, () => 0);
  state.data.manualSteps.filter((entry) => entry.date === date).forEach((entry) => { hours[getEntryHour(entry)] += Number(entry.steps || 0); });
  return hours;
}

function icon(name, size = 20) {
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    chart: '<path d="M4 19V5M10 19V9M16 19V3M22 19V7"/>',
    settings: '<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1 1.1.9-1.1 1.9-1.4-.5a7.8 7.8 0 0 1-1.5.9l-.2 1.5h-2.2l-.4-1.4a7.8 7.8 0 0 1-1.7 0l-.4 1.4H9.5l-.2-1.5a7.8 7.8 0 0 1-1.5-.9l-1.4.5-1.1-1.9 1.1-.9a7.8 7.8 0 0 1 0-1.8l-1.1-.9 1.1-1.9 1.4.5a7.8 7.8 0 0 1 1.5-.9l.2-1.5h2.2l.4 1.4a7.8 7.8 0 0 1 1.7 0l.4-1.4h2.2l.2 1.5a7.8 7.8 0 0 1 1.5.9l1.4-.5 1.1 1.9-1.1.9a7.8 7.8 0 0 1 0 1.8Z" transform="translate(-1 -1) scale(1.08)"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    foot: '<path d="M7.5 13.5c-1.8 1.1-2.5 2.8-1.5 4.1.9 1.2 2.7 1.2 4.2.1 1.2-.9 1.8-2.4 1.5-3.8-.3-1.7-2.4-1.6-4.2-.4Z"/><path d="M15.5 4.2c-1.4.1-2.3 1.3-2.1 2.7.2 1.7 1.4 3.6 2.7 4.2 1.2.6 2.4-.1 2.5-1.5.1-1.7-1.3-5.5-3.1-5.4Z"/><path d="M5.2 10.1c.1-1.1.8-1.8 1.7-1.7.9.1 1.4.9 1.3 1.8-.1.9-.8 1.5-1.7 1.4-.9-.1-1.4-.7-1.3-1.5Z"/><path d="M10.1 6.1c.3-1 .9-1.5 1.7-1.3.8.2 1.2 1 .9 1.8-.3.8-1 1.2-1.8 1-.7-.2-1.1-.8-.8-1.5Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    activity: '<path d="M3 12h4l2.2-6 4.2 12 2.2-6H21"/>',
    dumbbell: '<path d="M6 9v6M3.5 10v4M18 9v6M20.5 10v4M6 12h12"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 17v3h16v-3"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    more: '<circle cx="12" cy="5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    heart: '<path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/>',
    shield: '<path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>'
  };
  return `<svg ${common}>${paths[name] || paths.info}</svg>`;
}

function renderShell() {
  document.querySelector('#app').innerHTML = `
    <div class="app-shell home-mode">
      <header id="topbar-slot" class="topbar"></header>
      <main id="screen" class="screen" tabindex="-1"></main>
      <nav class="bottom-nav" aria-label="Основная навигация">
        <button class="nav-item" type="button" data-tab="home">${icon('foot', 20)}<span>Шаги</span></button>
        <button class="nav-item" type="button" data-tab="history">${icon('calendar', 20)}<span>История</span></button>
        <button class="nav-item" type="button" data-tab="stats">${icon('chart', 20)}<span>Статистика</span></button>
        <button class="nav-item" type="button" data-tab="settings">${icon('settings', 20)}<span>Профиль</span></button>
      </nav>
    </div>
    <div id="modal-root"></div>
    <div id="toast" class="toast" role="status" aria-live="polite"></div>
  `;
  renderScreen();
}

function renderTopbar() {
  if (state.tab === 'home') {
    return `
      <div class="steps-topbar">
        <button class="header-icon" type="button" data-action="open-history" aria-label="История">${icon('left', 28)}</button>
        <h1>Шаги</h1>
        <div class="header-actions">
          <button class="header-icon" type="button" data-action="open-stats" aria-label="Статистика">${icon('chart', 27)}</button>
          <button class="header-icon" type="button" data-action="toggle-menu" aria-label="Меню">${icon('more', 27)}</button>
        </div>
      </div>`;
  }
  const titles = { history: 'История', stats: 'Статистика', settings: 'Профиль' };
  return `
    <div class="subpage-topbar">
      <button class="header-icon" type="button" data-tab="home" aria-label="Назад">${icon('left', 26)}</button>
      <h1>${titles[state.tab] || 'StepTrack'}</h1>
      <button class="header-icon" type="button" data-action="toggle-menu" aria-label="Меню">${icon('more', 25)}</button>
    </div>`;
}

function renderScreen() {
  const screen = document.querySelector('#screen');
  if (!screen) return;

  const renderers = { home: renderHome, history: renderHistory, stats: renderStats, settings: renderSettings };
  screen.innerHTML = (renderers[state.tab] || renderHome)();
  document.querySelector('#topbar-slot').innerHTML = renderTopbar();
  document.querySelector('.app-shell').classList.toggle('home-mode', state.tab === 'home');
  document.querySelectorAll('.nav-item').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === state.tab);
  });
  if (state.menuOpen) renderOverflowMenu();
}

function renderHome() {
  const selected = state.selectedDate;
  const summary = getStepsSummary(selected);
  const steps = summary.total;
  const goal = Math.max(1, Number(state.data.goal) || 10000);
  const progress = Math.min(100, (steps / goal) * 100);
  const distance = steps * 0.000797;
  const calories = steps * 0.0303;
  const hours = getHourlySteps(selected);
  const maxHourSteps = Math.max(1, ...hours);
  const bestHour = hours.reduce((best, value, index) => value > hours[best] ? index : best, 0);
  const hasHourlyActivity = hours.some((value) => value > 0);
  const hourlyPeriod = hasHourlyActivity
    ? `${String(bestHour).padStart(2, '0')}:00 – ${String((bestHour + 1) % 24).padStart(2, '0')}:00`
    : (state.data.demoEnabled ? 'нет данных за эту дату' : 'пока нет зарегистрированной активности');
  const lastDays = getLastSevenDays(selected);
  const average = Math.round(lastDays.reduce((sum, day) => sum + day.steps, 0) / 7);
  const dateText = selected === today ? 'Сегодня' : formatDate(selected, { day: 'numeric', month: 'long' });
  const updatedTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date());

  return `
    <section class="date-switcher" aria-label="Выбор даты">
      <button class="date-arrow" type="button" data-action="previous-day" aria-label="Предыдущий день">${icon('left', 25)}</button>
      <button class="date-pill" type="button" data-action="open-date-picker">${escapeHTML(dateText)}</button>
      <button class="date-arrow" type="button" data-action="next-day" aria-label="Следующий день" ${selected >= today ? 'disabled' : ''}>${icon('right', 25)}</button>
    </section>

    <section class="steps-summary-card">
      <div class="summary-main-row">
        <div class="steps-total-wrap">
          <div class="steps-total">${formatNumber(steps)}</div>
          <div class="steps-unit">шага</div>
        </div>
        <div class="summary-metrics">
          <div>≈ ${distance.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} км</div>
          <div>≈ ${formatNumber(Math.round(calories))} ккал</div>
        </div>
      </div>
      <div class="goal-progress" role="progressbar" aria-label="Прогресс дневной цели" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(steps, goal)}">
        <div class="goal-progress-fill" style="width:${progress}%"></div>
      </div>
      <div class="goal-foot-row"><span>0</span><button class="goal-chip" type="button" data-action="set-goal">${icon('target', 17)} ${formatNumber(goal)}</button></div>
    </section>

    <section class="chart-panel hourly-panel">
      <div class="chart-panel-heading">
        <h2>Шаги по времени суток</h2>
        <button class="panel-chevron" type="button" data-action="open-stats" aria-label="Подробная статистика">${icon('chevron', 24)}</button>
      </div>
      <p class="panel-subtitle">Период максимальной активности: ${escapeHTML(hourlyPeriod)}</p>
      <div class="hourly-chart" role="img" aria-label="Распределение записанных шагов по часам суток">
        <div class="hourly-bars">
          ${hours.map((value, hour) => `<div class="hour-bar-slot" title="${String(hour).padStart(2, '0')}:00 — ${formatNumber(value)} шагов"><span class="hour-bar" style="height:${value ? Math.max(4, (value / maxHourSteps) * 100) : 0}%"></span></div>`).join('')}
        </div>
        <div class="hourly-axis"><span>0</span><span>6</span><span>12</span><span>18</span><span>(ч)</span></div>
      </div>
    </section>

    <div class="updated-line">Обновлено ${updatedTime}</div>

    <section class="chart-panel weekly-panel">
      <div class="chart-panel-heading">
        <h2>Шаги за последние 7 дней</h2>
        <button class="panel-chevron" type="button" data-action="open-stats" aria-label="Подробная статистика">${icon('chevron', 24)}</button>
      </div>
      <div class="weekly-chart-wrap">
        <div class="average-label"><span>Сред.</span><strong>${formatNumber(average)}</strong></div>
        <div class="weekly-chart" role="img" aria-label="Шаги за последние семь дней">
          ${lastDays.map((day) => {
            const height = day.steps ? Math.max(5, (day.steps / Math.max(1, ...lastDays.map((item) => item.steps))) * 100) : 2;
            return `<div class="week-bar-column"><div class="week-bar-track"><span class="week-bar ${day.key === selected ? 'is-selected' : ''}" style="height:${height}%"></span></div><span class="week-bar-label">${escapeHTML(day.label)}</span></div>`;
          }).join('')}
        </div>
      </div>
    </section>

  `;
}

function getLastSevenDays(endDate) {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const key = shiftDate(endDate, -offset);
    const date = dateFromKey(key);
    days.push({
      key,
      label: new Intl.DateTimeFormat('ru-RU', { weekday: 'short' }).format(date).replace('.', ''),
      steps: getCurrentStepsForDate(key),
      minutes: state.data.demoEnabled ? (getDemoDay(key)?.minutes || 0) : state.data.exercises.filter((entry) => entry.date === key).reduce((sum, entry) => sum + Number(entry.minutes || 0), 0)
    });
  }
  return days;
}

function renderEntryRow(entry) {
  const isSteps = entry.kind === 'steps' || entry.kind === 'demo-steps';
  const isDemo = entry.source === 'simulation' || entry.kind.startsWith('demo-');
  const title = isSteps ? 'Шаги' : (entry.type || 'Тренировка');
  const value = isSteps ? `${formatNumber(entry.steps)} шагов` : `${formatNumber(entry.minutes)} мин${entry.distance ? ` · ${entry.distance} км` : ''}`;
  const note = entry.note ? `<span class="entry-note">${escapeHTML(entry.note)}</span>` : '';
  const timestamp = entry.time || (entry.createdAt ? new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(entry.createdAt)) : '');
  return `
    <article class="entry-row">
      <div class="entry-icon ${isSteps ? 'manual-icon' : 'exercise-icon'}">${icon(isSteps ? 'foot' : 'dumbbell', 19)}</div>
      <div class="entry-body"><strong>${escapeHTML(title)}</strong><span>${escapeHTML(value)}${timestamp ? ` · ${escapeHTML(timestamp)}` : ''}</span>${note}</div>
      <span class="entry-source ${isDemo ? 'demo-entry-source' : ''}">${isDemo ? 'Пример' : (isSteps ? 'Вручную' : 'Запись') }</span>
      ${isDemo ? '' : `<button class="entry-delete" type="button" data-action="delete-entry" data-id="${escapeHTML(entry.id)}" data-kind="${entry.kind}" aria-label="Удалить запись">${icon('trash', 16)}</button>`}
    </article>
  `;
}

function renderHistory() {
  const allDates = new Set(state.data.demoEnabled ? [] : [
    ...state.data.manualSteps.map((entry) => entry.date),
    ...state.data.exercises.map((entry) => entry.date)
  ]);
  if (state.data.demoEnabled) {
    const [year, month] = state.historyMonth.split('-').map(Number);
    const first = new Date(year, month - 1, 1);
    const last = new Date(year, month, 0);
    for (let day = 1; day <= last.getDate(); day += 1) {
      const key = dateKey(new Date(year, month - 1, day));
      if (key <= today && getDemoDay(key)) allDates.add(key);
    }
  }
  const dates = [...allDates].sort((a, b) => b.localeCompare(a));
  return `
    <section class="page-heading"><p class="eyebrow">${state.data.demoEnabled ? 'ТЕСТОВЫЕ ДАННЫЕ' : 'ЛИЧНЫЕ ЗАПИСИ'}</p><h1>История</h1><p>${state.data.demoEnabled ? 'Календарь активности.' : 'Записи активности сгруппированы по датам.'}</p></section>
    ${state.data.demoEnabled ? `<div class="history-month-switch"><button class="small-outline-button" type="button" data-action="previous-month">${icon('left', 15)}</button><strong>${escapeHTML(new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date(Number(state.historyMonth.slice(0,4)), Number(state.historyMonth.slice(5,7))-1, 1)))}</strong><button class="small-outline-button" type="button" data-action="next-month" ${state.historyMonth >= today.slice(0,7) ? 'disabled' : ''}>${icon('right', 15)}</button></div>` : ''}
    <div class="history-toolbar"><span>${dates.length ? `${dates.length} ${pluralize(dates.length, 'день', 'дня', 'дней')} с записями` : 'Пока нет записей'}</span>${state.data.demoEnabled ? '<span class="demo-inline-note" aria-label="Тестовые данные">Тестовые данные</span>' : `<button class="small-outline-button" type="button" data-action="export-csv">${icon('download', 16)} Экспорт CSV</button>`}</div>
    ${dates.length ? dates.map((date) => {
      const entries = getDayEntries(date);
      const demoDay = getDemoDay(date);
      const totalManual = demoDay ? demoDay.steps : getManualStepsForDate(date);
      const totalMinutes = demoDay ? demoDay.minutes : state.data.exercises.filter((entry) => entry.date === date).reduce((sum, entry) => sum + Number(entry.minutes || 0), 0);
      return `<section class="history-day"><div class="history-date-row"><div><h2>${escapeHTML(capitalize(formatDate(date, { day: 'numeric', month: 'long' })))}</h2><span>${escapeHTML(formatDate(date, { weekday: 'long', year: 'numeric' }))}</span></div><div class="day-totals">${totalManual ? `<strong>${formatNumber(totalManual)} шаг.</strong>` : ''}${totalMinutes ? `<span>${formatNumber(totalMinutes)} мин</span>` : ''}</div></div><div class="entry-list">${entries.map(renderEntryRow).join('')}</div></section>`;
    }).join('') : `<div class="empty-card tall-empty"><div class="empty-icon">${icon('calendar', 24)}</div><strong>История пока пустая</strong><span>Добавленные записи будут собираться здесь по датам.</span><button class="primary-button compact-button" type="button" data-action="add-steps">${icon('plus', 17)} Добавить запись</button></div>`}
  `;
}

function renderStats() {
  const lastDays = getLastSevenDays(today);
  const maxSteps = Math.max(1, ...lastDays.map((day) => day.steps));
  const sumSteps = lastDays.reduce((sum, day) => sum + day.steps, 0);
  const sumMinutes = lastDays.reduce((sum, day) => sum + day.minutes, 0);
  const maxMinutes = Math.max(1, ...lastDays.map((day) => day.minutes));
  const monthly = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, '0');
    let total = 0;
    const daysInMonth = new Date(DEMO_YEAR, index + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${DEMO_YEAR}-${month}-${String(day).padStart(2, '0')}`;
      if (key <= today) total += (getDemoDay(key)?.steps || 0);
    }
    return { label: new Intl.DateTimeFormat('ru-RU', { month: 'short' }).format(new Date(DEMO_YEAR, index, 1)).replace('.', ''), total };
  });
  const maxMonth = Math.max(1, ...monthly.map((month) => month.total));
  return `
    <section class="page-heading"><p class="eyebrow">ОБЗОР</p><h1>Статистика</h1><p>Сводка дневника активности за последние семь дней.</p></section>
    <div class="stats-overview">
      <article class="stat-tile"><span>Шаги за 7 дней</span><strong>${formatNumber(sumSteps)}</strong><small>${state.data.demoEnabled ? 'тестовый набор' : 'по записям дневника'}</small></article>
      <article class="stat-tile"><span>Время занятий</span><strong>${formatNumber(sumMinutes)} <em>мин</em></strong><small>за последние 7 дней</small></article>
    </div>
    <section class="chart-card">
      <div class="section-heading"><div><h2>Шаги по дням</h2><span class="section-subtle">последние семь дней</span></div><span class="chart-legend"><i></i> шаги</span></div>
      <div class="bar-chart" role="img" aria-label="Столбчатый график шагов за семь дней">
        ${lastDays.map((day) => `<div class="bar-column"><span class="bar-value">${day.steps ? formatNumber(day.steps) : ''}</span><div class="bar-track"><div class="bar-fill" style="height:${day.steps ? Math.max(5, (day.steps / maxSteps) * 100) : 0}%"></div></div><span class="bar-label">${escapeHTML(day.label)}</span></div>`).join('')}
      </div>
    </section>
    <section class="chart-card">
      <div class="section-heading"><div><h2>Время занятий</h2><span class="section-subtle">минуты по дням</span></div><span class="chart-legend exercise-legend"><i></i> занятия</span></div>
      <div class="bar-chart" role="img" aria-label="Столбчатый график продолжительности занятий за семь дней">
        ${lastDays.map((day) => `<div class="bar-column"><span class="bar-value">${day.minutes || ''}</span><div class="bar-track"><div class="bar-fill exercise-fill" style="height:${day.minutes ? Math.max(5, (day.minutes / maxMinutes) * 100) : 0}%"></div></div><span class="bar-label">${escapeHTML(day.label)}</span></div>`).join('')}
      </div>
    </section>
    ${state.data.demoEnabled ? `<section class="chart-card annual-demo-card"><div class="section-heading"><div><h2>Активность за ${DEMO_YEAR} год</h2><span class="section-subtle">Помесячно</span></div></div><div class="annual-bars">${monthly.map((month) => `<div class="annual-bar-column"><span class="annual-bar-track"><i style="height:${month.total ? Math.max(3, month.total / maxMonth * 100) : 0}%"></i></span><span>${escapeHTML(month.label)}</span></div>`).join('')}</div><div class="annual-demo-total"><span>Итого за период</span><strong>${formatNumber(monthly.reduce((sum, month) => sum + month.total, 0))}</strong></div></section>` : ''}
    ${state.data.demoEnabled ? '<div class="demo-data-note" aria-label="Тестовые данные">Тестовые данные</div>' : `<div class="info-panel">${icon('info', 19)}<span>Данные на этом экране собраны из записей дневника. Автоматическое чтение шагов через Health Connect будет добавлено в Android-версии.</span></div>`}
  `;
}

function renderSettings() {
  const isNative = Capacitor.isNativePlatform();
  const platform = isNative ? `Android (${Capacitor.getPlatform()})` : 'Веб-версия';
  const count = state.data.manualSteps.length + state.data.exercises.length;
  return `
    <section class="page-heading"><p class="eyebrow">ПРИЛОЖЕНИЕ</p><h1>Профиль</h1><p>Настройки StepTrack и управление личными данными.</p></section>
    <section class="settings-card">
      <div class="settings-row"><div class="settings-icon">${icon('activity', 20)}</div><div class="settings-text"><strong>Платформа</strong><span>${platform}</span></div><span class="status-pill">Активна</span></div>
      <div class="settings-row"><div class="settings-icon">${icon('heart', 20)}</div><div class="settings-text"><strong>Health Connect</strong><span>${isNative ? 'Нативное подключение запланировано следующим этапом' : 'Будет доступен после сборки Android-версии'}</span></div><span class="pending-pill">Не подключён</span></div>
      <div class="settings-row"><div class="settings-icon">${icon('shield', 20)}</div><div class="settings-text"><strong>Хранение данных</strong><span>Локально на этом устройстве · ${count} записей</span></div><span class="status-pill">Локально</span></div>
      <div class="settings-row"><div class="settings-icon">${icon('target', 20)}</div><div class="settings-text"><strong>Дневная цель</strong><span>${formatNumber(state.data.goal)} шагов · можно изменить</span></div><button class="small-outline-button" type="button" data-action="set-goal">Изменить</button></div>
      <div class="settings-row demo-setting-row"><div class="settings-icon">${icon('chart', 20)}</div><div class="settings-text"><strong>Просмотр активности</strong><span>Дополнительные наборы данных для календаря и графиков</span></div><button class="small-outline-button ${state.data.demoEnabled ? 'demo-active-button' : ''}" type="button" data-action="toggle-demo">${state.data.demoEnabled ? 'Выключить' : 'Включить'}</button></div>
      ${state.data.demoEnabled ? `<div class="settings-row demo-profile-row"><div class="settings-icon">${icon('activity', 20)}</div><div class="settings-text"><strong>Набор данных</strong><span>Выбери один из пяти вариантов</span></div><select id="demo-profile-select" class="demo-profile-select" aria-label="Набор данных">${Object.entries(DEMO_PROFILES).map(([id, preset]) => `<option value="${id}" ${state.data.demoProfile === id ? 'selected' : ''}>${preset.label}</option>`).join('')}</select></div>` : ''}
    </section>
    <div class="info-panel settings-note">${icon('info', 19)}<span>Цель — настраиваемый ориентир, а не медицинская рекомендация. При ограничениях по здоровью ориентируйся на согласованную с врачом нагрузку и не пытайся достигать цели через боль. Дистанция и калории на главном экране являются приблизительными оценками.</span></div>
    <section class="section-block settings-actions">
      <div class="section-heading"><h2>Данные</h2></div>
      <button class="action-row ${state.data.demoEnabled ? 'is-disabled-action' : ''}" type="button" data-action="export-csv" ${state.data.demoEnabled ? 'aria-disabled="true"' : ''}><span class="action-row-icon">${icon('download', 19)}</span><span><strong>Экспортировать CSV</strong><small>${state.data.demoEnabled ? 'Недоступно для выбранного набора данных' : 'Сохранить фактические записи в таблицу'}</small></span>${icon('chevron', 18)}</button>
      <button class="action-row danger-action" type="button" data-action="clear-data"><span class="action-row-icon">${icon('trash', 19)}</span><span><strong>Удалить все записи</strong><small>Это действие нельзя отменить</small></span>${icon('chevron', 18)}</button>
    </section>
    <div class="about-card"><div class="about-mark">ST</div><div><strong>Health · 0.5.9</strong><span>Дневник активности и тестовые профили.</span></div></div>
  `;
}

function renderOverflowMenu() {
  const slot = document.querySelector('#topbar-slot');
  if (!slot) return;
  const existing = slot.querySelector('.overflow-menu');
  existing?.remove();
  if (!state.menuOpen) return;
  slot.insertAdjacentHTML('beforeend', `
    <div class="overflow-menu">
      <button type="button" data-action="add-steps">${icon('plus', 17)} Добавить шаги</button>
      <button type="button" data-action="add-exercise">${icon('activity', 17)} Добавить занятие</button>
      <button type="button" data-tab="history">${icon('calendar', 17)} История</button>
      <button type="button" data-tab="stats">${icon('chart', 17)} Статистика</button>
      <button type="button" data-tab="settings">${icon('settings', 17)} Профиль</button>
    </div>`);
}

function getCalendarBounds() {
  const minDate = state.data.demoEnabled ? DEMO_START_DATE : '2000-01-01';
  return {
    minDate,
    minMonth: minDate.slice(0, 7),
    maxMonth: today.slice(0, 7)
  };
}

function renderDatePicker() {
  const root = document.querySelector('#modal-root');
  if (!root) return;

  const [year, month] = state.calendarMonth.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const { minDate, minMonth, maxMonth } = getCalendarBounds();
  const monthTitle = capitalize(new Intl.DateTimeFormat('ru-RU', {
    month: 'long',
    year: 'numeric'
  }).format(firstDay));

  const cells = [];
  for (let blank = 0; blank < mondayOffset; blank += 1) {
    cells.push('<span class="calendar-empty" aria-hidden="true"></span>');
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const value = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isSelected = value === state.selectedDate;
    const isToday = value === today;
    const isDisabled = value > today || value < minDate;
    const daySteps = isDisabled ? 0 : getCurrentStepsForDate(value);
    const hasGoal = daySteps >= 10000;
    const classes = [
      'calendar-day',
      isSelected ? 'is-selected' : '',
      isToday ? 'is-today' : '',
      hasGoal ? 'has-10000' : ''
    ].filter(Boolean).join(' ');
    const accessibleSteps = hasGoal ? `, ${formatNumber(daySteps)} шагов, цель 10 000 достигнута` : '';

    cells.push(`
      <button
        class="${classes}"
        type="button"
        data-action="select-calendar-date"
        data-date="${value}"
        aria-label="${day} ${monthTitle}${accessibleSteps}"
        aria-pressed="${isSelected}"
        ${isDisabled ? 'disabled' : ''}
      ><span class="calendar-day-number">${day}</span></button>
    `);
  }

  const canGoPrevious = state.calendarMonth > minMonth;
  const canGoNext = state.calendarMonth < maxMonth;
  const selectedLabel = formatDate(state.selectedDate, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  root.innerHTML = `
    <div class="modal-backdrop calendar-backdrop" data-action="close-modal">
      <section class="modal-sheet calendar-sheet" data-action="calendar-panel" role="dialog" aria-modal="true" aria-labelledby="calendar-title">
        <div class="modal-handle"></div>
        <div class="calendar-heading">
          <div>
            <p class="eyebrow">КАЛЕНДАРЬ</p>
            <h2 id="calendar-title">Выберите дату</h2>
          </div>
          <button class="icon-button" type="button" data-action="close-modal" aria-label="Закрыть">${icon('close', 20)}</button>
        </div>
        <div class="calendar-month-nav">
          <button class="calendar-month-arrow" type="button" data-action="calendar-previous-month" aria-label="Предыдущий месяц" ${canGoPrevious ? '' : 'disabled'}>${icon('left', 21)}</button>
          <strong>${escapeHTML(monthTitle)}</strong>
          <button class="calendar-month-arrow" type="button" data-action="calendar-next-month" aria-label="Следующий месяц" ${canGoNext ? '' : 'disabled'}>${icon('right', 21)}</button>
        </div>
        <div class="calendar-weekdays" aria-hidden="true">
          <span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span>
        </div>
        <div class="calendar-grid" role="group" aria-label="Дни месяца">${cells.join('')}</div>
        <div class="calendar-legend">
          <span class="calendar-legend-item"><i class="calendar-legend-dot"></i><span>10 000 шагов и больше</span></span>
        </div>
        <div class="calendar-footer">
          <span class="calendar-selected-label">${escapeHTML(capitalize(selectedLabel))}</span>
          <button class="calendar-today-button" type="button" data-action="calendar-go-today">Сегодня</button>
        </div>
      </section>
    </div>`;
}

function shiftCalendarMonth(offset) {
  const [year, month] = state.calendarMonth.split('-').map(Number);
  const next = new Date(year, month - 1 + offset, 1);
  const key = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
  const { minMonth, maxMonth } = getCalendarBounds();
  if (key < minMonth || key > maxMonth) return;
  state.calendarMonth = key;
  renderDatePicker();
}

function selectCalendarDate(value) {
  const { minDate } = getCalendarBounds();
  if (!value || value < minDate || value > today) return;
  state.selectedDate = value;
  state.calendarMonth = value.slice(0, 7);
  closeModal();
  renderScreen();
}

function openModal(kind) {
  state.modal = kind;
  state.menuOpen = false;
  document.querySelector('.overflow-menu')?.remove();
  const root = document.querySelector('#modal-root');
  if (kind === 'date') {
    state.calendarMonth = state.selectedDate.slice(0, 7);
    renderDatePicker();
    return;
  }
  if (kind === 'steps') {
    const selected = state.selectedDate > today ? today : state.selectedDate;
    const nowTime = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-handle"></div>
          <div class="modal-heading"><div><p class="eyebrow">ЛИЧНЫЙ ЖУРНАЛ</p><h2 id="modal-title">Добавить шаги</h2></div><button class="icon-button" type="button" data-action="close-modal" aria-label="Закрыть">${icon('close', 20)}</button></div>
          <p class="modal-explainer">Добавь фактически зарегистрированное количество шагов. Запись сохранится в истории с указанием способа внесения.</p>
          <form id="steps-form" class="entry-form">
            <label>Дата<input name="date" type="date" value="${selected}" max="${today}" required /></label>
            <div class="form-two-col"><label>Количество шагов<input name="steps" type="number" min="1" max="100000" inputmode="numeric" placeholder="Например, 3200" required /></label><label>Время<input name="time" type="time" value="${nowTime}" required /></label></div>
            <label>Комментарий <span class="optional">необязательно</span><input name="note" type="text" maxlength="120" placeholder="Например, данные другого шагомера" /></label>
            <div class="source-disclosure">${icon('info', 17)} Ручной ввод будет отмечен в истории записей.</div>
            <button class="primary-button submit-button" type="submit">Сохранить запись</button>
          </form>
        </section>
      </div>`;
  } else if (kind === 'exercise') {
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-handle"></div>
          <div class="modal-heading"><div><p class="eyebrow">ЛИЧНЫЙ ЖУРНАЛ</p><h2 id="modal-title">Добавить занятие</h2></div><button class="icon-button" type="button" data-action="close-modal" aria-label="Закрыть">${icon('close', 20)}</button></div>
          <p class="modal-explainer">Запиши вид активности и её продолжительность отдельно от шагов.</p>
          <form id="exercise-form" class="entry-form">
            <label>Дата<input name="date" type="date" value="${state.selectedDate > today ? today : state.selectedDate}" max="${today}" required /></label>
            <label>Вид активности<select name="type"><option>ЛФК / упражнения</option><option>Ходьба</option><option>Велосипед</option><option>Плавание</option><option>Другое</option></select></label>
            <div class="form-two-col"><label>Продолжительность, мин<input name="minutes" type="number" min="1" max="1440" inputmode="numeric" placeholder="20" required /></label><label>Дистанция, км <span class="optional">необязательно</span><input name="distance" type="number" min="0" max="500" step="0.1" inputmode="decimal" placeholder="0" /></label></div>
            <label>Комментарий <span class="optional">необязательно</span><input name="note" type="text" maxlength="120" placeholder="Самочувствие или детали занятия" /></label>
            <button class="primary-button submit-button" type="submit">Сохранить занятие</button>
          </form>
        </section>
      </div>`;
  } else if (kind === 'goal') {
    root.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <section class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div class="modal-handle"></div>
          <div class="modal-heading"><div><p class="eyebrow">НАСТРОЙКА</p><h2 id="modal-title">Дневная цель</h2></div><button class="icon-button" type="button" data-action="close-modal" aria-label="Закрыть">${icon('close', 20)}</button></div>
          <p class="modal-explainer">Установи личный ориентир. При медицинских ограничениях не нужно стремиться к цифре, если это противоречит рекомендациям врача.</p>
          <form id="goal-form" class="entry-form">
            <label>Количество шагов<input name="goal" type="number" min="1" max="100000" step="100" value="${state.data.goal}" required /></label>
            <button class="primary-button submit-button" type="submit">Сохранить цель</button>
          </form>
        </section>
      </div>`;
  }
  requestAnimationFrame(() => root.querySelector('input, select')?.focus());
}

function closeModal() {
  state.modal = null;
  document.querySelector('#modal-root').innerHTML = '';
}

function addManualSteps(form) {
  const formData = new FormData(form);
  const steps = Number(formData.get('steps'));
  const date = String(formData.get('date') || '');
  const time = String(formData.get('time') || '12:00');
  if (!Number.isInteger(steps) || steps < 1 || steps > 100000 || !date || date > today || !/^\d{2}:\d{2}$/.test(time)) {
    showToast('Проверь дату, время и количество шагов.');
    return;
  }
  state.data.manualSteps.push({
    id: makeId(), date, time, steps,
    note: String(formData.get('note') || '').trim(),
    source: 'manual', createdAt: new Date().toISOString()
  });
  saveData();
  state.selectedDate = date;
  closeModal();
  renderScreen();
  showToast('Запись сохранена.');
}

function addExercise(form) {
  const formData = new FormData(form);
  const minutes = Number(formData.get('minutes'));
  const distanceRaw = String(formData.get('distance') || '').trim();
  const distance = distanceRaw ? Number(distanceRaw) : null;
  const date = String(formData.get('date') || '');
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440 || !date || date > today || (distance !== null && (!Number.isFinite(distance) || distance < 0))) {
    showToast('Проверь дату, время и дистанцию.');
    return;
  }
  state.data.exercises.push({
    id: makeId(), date,
    type: String(formData.get('type') || 'Другое'),
    minutes, distance,
    note: String(formData.get('note') || '').trim(),
    createdAt: new Date().toISOString()
  });
  saveData();
  closeModal();
  renderScreen();
  showToast('Занятие сохранено.');
}

function updateGoal(form) {
  const goal = Number(new FormData(form).get('goal'));
  if (!Number.isInteger(goal) || goal < 1 || goal > 100000) {
    showToast('Укажи цель от 1 до 100 000 шагов.');
    return;
  }
  state.data.goal = goal;
  saveData();
  closeModal();
  renderScreen();
  showToast('Цель обновлена.');
}

function deleteEntry(id, kind) {
  if (!id || !window.confirm('Удалить эту запись?')) return;
  if (kind === 'steps') state.data.manualSteps = state.data.manualSteps.filter((entry) => entry.id !== id);
  if (kind === 'exercise') state.data.exercises = state.data.exercises.filter((entry) => entry.id !== id);
  saveData();
  renderScreen();
  showToast('Запись удалена.');
}

function exportCSV() {
  if (state.data.demoEnabled) {
    showToast('Экспорт недоступен для выбранного набора данных.');
    return;
  }
  const rows = [['Дата', 'Тип записи', 'Значение', 'Единица', 'Вид активности', 'Время', 'Комментарий', 'Источник']];
  state.data.manualSteps.forEach((entry) => rows.push([entry.date, 'Шаги', entry.steps, 'шагов', '', entry.time || '', entry.note || '', 'Ручной ввод']));
  state.data.exercises.forEach((entry) => rows.push([entry.date, 'Занятие', entry.minutes, 'минут', entry.type, '', entry.note || '', 'Ручная запись']));
  const csv = '\uFEFF' + rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `steptrack-${today}.csv`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  showToast('Файл CSV подготовлен.');
}

function csvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function toggleDemoMode() {
  state.data.demoEnabled = !state.data.demoEnabled;
  if (!Object.hasOwn(DEMO_PROFILES, state.data.demoProfile)) state.data.demoProfile = 'ulyana';
  state.selectedDate = today;
  state.historyMonth = today.slice(0, 7);
  saveData();
  renderScreen();
  showToast(state.data.demoEnabled ? `Набор «${DEMO_PROFILES[state.data.demoProfile].label}» включён.` : 'Возвращён личный дневник.');
}

function setDemoProfile(profileId) {
  if (!Object.hasOwn(DEMO_PROFILES, profileId)) {
    showToast('Неизвестный набор данных.');
    renderScreen();
    return;
  }
  state.data.demoProfile = profileId;
  state.selectedDate = today;
  state.historyMonth = today.slice(0, 7);
  saveData();
  renderScreen();
  showToast(`Выбран набор «${DEMO_PROFILES[profileId].label}».`);
}

function shiftHistoryMonth(offset) {
  const [year, month] = state.historyMonth.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  if (key <= today.slice(0, 7) && key >= `${DEMO_YEAR}-01`) {
    state.historyMonth = key;
    renderScreen();
  }
}

function clearAllData() {
  if (!window.confirm('Удалить все локальные записи StepTrack? Экспортируй их заранее, если они понадобятся.')) return;
  state.data = { manualSteps: [], exercises: [], goal: state.data.goal || 10000, demoEnabled: false, demoProfile: 'ulyana' };
  saveData();
  renderScreen();
  showToast('Локальные записи удалены.');
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `st-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function pluralize(value, one, few, many) {
  const n = Math.abs(value) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

document.addEventListener('click', (event) => {
  let actionButton = event.target.closest('[data-action]');
  if (actionButton?.classList.contains('modal-backdrop') && event.target !== actionButton) {
    actionButton = null;
  }
  const tabButton = event.target.closest('[data-tab]');

  if (tabButton) {
    state.tab = tabButton.dataset.tab;
    state.menuOpen = false;
    closeModal();
    renderScreen();
    return;
  }
  if (!actionButton) {
    if (state.menuOpen && !event.target.closest('.overflow-menu')) {
      state.menuOpen = false;
      renderScreen();
    }
    return;
  }

  const action = actionButton.dataset.action;
  if (action === 'add-steps') openModal('steps');
  if (action === 'add-exercise') openModal('exercise');
  if (action === 'set-goal') openModal('goal');
  if (action === 'open-date-picker') openModal('date');
  if (action === 'calendar-previous-month') shiftCalendarMonth(-1);
  if (action === 'calendar-next-month') shiftCalendarMonth(1);
  if (action === 'select-calendar-date') selectCalendarDate(actionButton.dataset.date);
  if (action === 'calendar-go-today') selectCalendarDate(today);
  if (action === 'close-modal') closeModal();
  if (action === 'open-history') { state.tab = 'history'; state.menuOpen = false; renderScreen(); }
  if (action === 'open-stats') { state.tab = 'stats'; state.menuOpen = false; renderScreen(); }
  if (action === 'toggle-menu') { state.menuOpen = !state.menuOpen; renderScreen(); }
  if (action === 'previous-day') { state.selectedDate = shiftDate(state.selectedDate, -1); renderScreen(); }
  if (action === 'next-day' && state.selectedDate < today) { state.selectedDate = shiftDate(state.selectedDate, 1); renderScreen(); }
  if (action === 'go-today') { state.selectedDate = today; renderScreen(); }
  if (action === 'export-csv') exportCSV();
  if (action === 'clear-data') clearAllData();
  if (action === 'toggle-demo') toggleDemoMode();
  if (action === 'previous-month') shiftHistoryMonth(-1);
  if (action === 'next-month') shiftHistoryMonth(1);
  if (action === 'delete-entry') deleteEntry(actionButton.dataset.id, actionButton.dataset.kind);
});

document.addEventListener('change', (event) => {
  if (event.target?.id === 'demo-profile-select') setDemoProfile(event.target.value);
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'steps-form') {
    event.preventDefault();
    addManualSteps(event.target);
  }
  if (event.target.id === 'exercise-form') {
    event.preventDefault();
    addExercise(event.target);
  }
  if (event.target.id === 'goal-form') {
    event.preventDefault();
    updateGoal(event.target);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.modal) closeModal();
  if (event.key === 'Escape' && state.menuOpen) { state.menuOpen = false; renderScreen(); }
});

if ('serviceWorker' in navigator && !Capacitor.isNativePlatform()) {
  window.addEventListener('load', async () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker.register('./sw.js').catch((error) => console.warn('Service worker не зарегистрирован:', error));
      return;
    }
    // Avoid stale service-worker caches while developing on localhost.
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) await registration.unregister();
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.filter((name) => name.startsWith('steptrack-shell-')).map((name) => caches.delete(name)));
    } catch (error) {
      console.warn('Не удалось очистить кеш разработки:', error);
    }
  });
}

renderShell();
