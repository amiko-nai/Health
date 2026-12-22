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
    seed: 'steptrack-demo-sofia-v2',
    // Generic sample activity for testing charts; not a diary or attendance record.
    weekdayCenter: 6100,
    weekendCenter: 5600,
    weekdaySpread: 1850,
    weekendSpread: 2100,
    occasionalChance: 0.10,
    weekdaySessionChance: 0.18,
    weekendSessionChance: 0.24,
    maxSteps: 9200
  },
  elina: {
    label: 'Элина',
    seed: 'steptrack-demo-elina-v2',
    // A different generic sample pattern, independent from the other presets.
    weekdayCenter: 5400,
    weekendCenter: 6800,
    weekdaySpread: 2300,
    weekendSpread: 1900,
    occasionalChance: 0.16,
    weekdaySessionChance: 0.25,
    weekendSessionChance: 0.21,
    maxSteps: 9200
  }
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
    return {
      manualSteps: [],
      exercises: [],
      goal: 10000,
      demoEnabled: false,
      demoProfile: 'ulyana'
    };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function formatNumber(value) {
  return numberFormat.format(Math.round(Number(value) || 0));
}

function formatDate(value, options = {}) {
  return new Intl.DateTimeFormat('ru-RU', options).format(dateFromKey(value));
}

function formatMonth(value) {
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1));
}

function getManualStepsForDate(date) {
  return state.data.manualSteps
    .filter((entry) => entry.date === date)
    .reduce((sum, entry) => sum + Number(entry.steps || 0), 0);
}

function getDeviceStepsForDate() {
  return null;
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getDemoDay(date) {
  if (date < DEMO_START_DATE || date > today) return null;

  const profile = DEMO_PROFILES[state.data.demoProfile] || DEMO_PROFILES.ulyana;
  const random = seededRandom(hashString(`${profile.seed}-${date}`));
  const day = dateFromKey(date);
  const weekend = day.getDay() === 0 || day.getDay() === 6;
  const center = weekend ? profile.weekendCenter : profile.weekdayCenter;
  const spread = weekend ? profile.weekendSpread : profile.weekdaySpread;

  if (random() < profile.occasionalChance) {
    return { steps: 0, minutes: 0 };
  }

  const variation = (random() + random() + random() - 1.5) * spread;
  const steps = Math.max(
    0,
    Math.min(profile.maxSteps || 16000, Math.round(center + variation))
  );
  const hasSession = random() < (weekend ? profile.weekendSessionChance : profile.weekdaySessionChance);
  const minutes = hasSession ? Math.max(10, Math.round(steps / 95)) : 0;

  return { steps, minutes };
}

function getStepsSummary(date) {
  if (state.data.demoEnabled) {
    const demo = getDemoDay(date);
    return {
      deviceSteps: null,
      manualSteps: 0,
      demoSteps: demo?.steps || 0,
      total: demo?.steps || 0,
      hasDeviceData: false,
      isDemo: true
    };
  }

  const deviceSteps = getDeviceStepsForDate(date);
  const manualSteps = getManualStepsForDate(date);
  const hasDeviceData = Number.isFinite(deviceSteps);

  return {
    deviceSteps,
    manualSteps,
    total: (hasDeviceData ? deviceSteps : 0) + manualSteps,
    hasDeviceData,
    isDemo: false
  };
}

function getExercisesForDate(date) {
  if (state.data.demoEnabled) {
    const demo = getDemoDay(date);
    return demo?.minutes ? [{ minutes: demo.minutes, type: 'Активность' }] : [];
  }

  return state.data.exercises.filter((entry) => entry.date === date);
}

function getTotalStepsForDate(date) {
  return getStepsSummary(date).total;
}

function getMonthDays(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const offset = (firstDay.getDay() + 6) % 7;
  const days = [];

  for (let i = 0; i < offset; i += 1) days.push(null);
  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    days.push(dateKey(new Date(year, month - 1, day)));
  }

  return days;
}

function getMonthStats(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  let totalSteps = 0;
  let activeDays = 0;
  let totalMinutes = 0;

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = dateKey(new Date(year, month - 1, day));
    if (date > today) continue;

    const steps = getTotalStepsForDate(date);
    const exercises = getExercisesForDate(date);
    const minutes = exercises.reduce((sum, item) => sum + Number(item.minutes || 0), 0);

    totalSteps += steps;
    totalMinutes += minutes;
    if (steps > 0 || minutes > 0) activeDays += 1;
  }

  return { totalSteps, activeDays, totalMinutes, daysInMonth };
}

function icon(name, size = 20) {
  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-6 6"/>',
    settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.9z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    arrow: '<path d="m9 18 6-6-6-6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v5m4-5v5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    footsteps: '<path d="M7 14c-1.7 0-3 1.5-3 3.2S5.2 20 7 20s3-1.1 3-2.8S8.7 14 7 14ZM16.5 4c-1.4 0-2.5 1.2-2.5 2.7s1.1 3.3 2.5 3.3S19 8.8 19 7.3 17.9 4 16.5 4Z"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
  };

  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.info}</svg>`;
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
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

function renderNavigation() {
  const tabs = [
    { id: 'home', label: 'Главная', icon: 'home' },
    { id: 'calendar', label: 'Календарь', icon: 'calendar' },
    { id: 'history', label: 'История', icon: 'chart' },
    { id: 'settings', label: 'Профиль', icon: 'settings' }
  ];

  return `
    <nav class="bottom-nav">
      ${tabs.map((tab) => `
        <button class="nav-item ${state.tab === tab.id ? 'active' : ''}" data-tab="${tab.id}">
          ${icon(tab.icon, 21)}
          <span>${tab.label}</span>
        </button>
      `).join('')}
    </nav>
  `;
}

function renderHeader() {
  return `
    <header class="app-header">
      <a class="brand" href="#" data-tab="home">
        <span class="brand-mark">${icon('activity', 21)}</span>
        <span>StepTrack</span>
      </a>
      <button class="icon-button" data-action="toggle-menu" aria-label="Открыть меню">
        ${icon('more', 22)}
      </button>
      ${state.menuOpen ? `
        <div class="overflow-menu">
          <button data-action="export">${icon('download', 17)} Экспорт данных</button>
          <button data-action="clear">${icon('trash', 17)} Очистить данные</button>
        </div>
      ` : ''}
    </header>
  `;
}

function renderHome() {
  const summary = getStepsSummary(state.selectedDate);
  const goal = state.data.goal || 10000;
  const progress = Math.min(100, Math.round((summary.total / goal) * 100));
  const exercises = getExercisesForDate(state.selectedDate);
  const totalMinutes = exercises.reduce((sum, item) => sum + Number(item.minutes || 0), 0);

  return `
    <section class="page-heading">
      <p class="eyebrow">ТВОЯ АКТИВНОСТЬ</p>
      <h1>Привет!</h1>
      <p>Каждый шаг приближает тебя к цели.</p>
    </section>

    <section class="date-switcher">
      <button class="icon-button" data-action="date-prev">${icon('left', 18)}</button>
      <button class="date-current" data-action="date-today">
        ${formatDate(state.selectedDate, { weekday: 'long', day: 'numeric', month: 'long' })}
      </button>
      <button class="icon-button" data-action="date-next" ${state.selectedDate >= today ? 'disabled' : ''}>${icon('right', 18)}</button>
    </section>

    <section class="steps-card">
      <div class="steps-card-top">
        <span class="card-label">Пройдено шагов</span>
        <span class="goal-label">${formatNumber(goal)} цель</span>
      </div>
      <div class="steps-number">${formatNumber(summary.total)}</div>
      <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
      <div class="progress-caption">
        <span>${progress}% от цели</span>
        <span>${summary.total >= goal ? 'Цель достигнута!' : `Осталось ${formatNumber(goal - summary.total)}`}</span>
      </div>
      <div class="steps-card-actions">
        <button class="primary-button" data-action="add-steps">${icon('plus', 18)} Добавить шаги</button>
        <button class="secondary-button" data-action="set-goal">${icon('target', 18)} Цель</button>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-icon">${icon('activity', 20)}</span>
        <span class="stat-label">Активность</span>
        <strong>${formatNumber(totalMinutes)} мин</strong>
      </article>
      <article class="stat-card">
        <span class="stat-icon">${icon('calendar', 20)}</span>
        <span class="stat-label">Записей за день</span>
        <strong>${state.data.demoEnabled ? (summary.total > 0 ? 1 : 0) : state.data.manualSteps.filter((entry) => entry.date === state.selectedDate).length + exercises.length}</strong>
      </article>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <div>
          <h2>Активность за день</h2>
          <span class="section-subtle">${formatDate(state.selectedDate, { day: 'numeric', month: 'long' })}</span>
        </div>
        <button class="text-button" data-tab="history">История ${icon('arrow', 15)}</button>
      </div>
      ${exercises.length ? `
        <div class="activity-list">
          ${exercises.map((item) => `
            <div class="activity-item">
              <span class="activity-icon">${icon('activity', 19)}</span>
              <div class="activity-info">
                <strong>${escapeHTML(item.type || 'Активность')}</strong>
                <span>${formatNumber(item.minutes)} минут</span>
              </div>
            </div>
          `).join('')}
        </div>
      ` : '<div class="empty-state">Пока нет записей об активности за этот день.</div>'}
      ${!state.data.demoEnabled ? `
        <button class="outline-button full-width" data-action="add-exercise">${icon('plus', 17)} Добавить занятие</button>
      ` : ''}
    </section>

    ${state.data.demoEnabled ? `
      <div class="info-panel">${icon('info', 19)}<span>На экране отображаются тестовые данные для просмотра статистики.</span></div>
    ` : `
      <div class="info-panel">${icon('info', 19)}<span>Данные на этом экране собраны из записей дневника. Автоматическое чтение шагов через Health Connect будет добавлено в Android-версии.</span></div>
    `}
  `;
}

function renderCalendar() {
  const days = getMonthDays(state.calendarMonth);
  const stats = getMonthStats(state.calendarMonth);
  const [year, month] = state.calendarMonth.split('-').map(Number);
  const nextMonth = dateKey(new Date(year, month, 1)).slice(0, 7);
  const previousMonth = dateKey(new Date(year, month - 2, 1)).slice(0, 7);

  return `
    <section class="page-heading">
      <p class="eyebrow">КАЛЕНДАРЬ</p>
      <h1>Твоя активность</h1>
      <p>Следи за своими результатами по дням.</p>
    </section>

    <section class="calendar-card">
      <div class="calendar-header">
        <button class="icon-button" data-action="calendar-prev">${icon('left', 18)}</button>
        <h2>${capitalize(formatMonth(state.calendarMonth))}</h2>
        <button class="icon-button" data-action="calendar-next" ${nextMonth > today.slice(0, 7) ? 'disabled' : ''}>${icon('right', 18)}</button>
      </div>
      <div class="calendar-grid calendar-weekdays">
        ${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => `<span>${day}</span>`).join('')}
      </div>
      <div class="calendar-grid">
        ${days.map((date) => {
          if (!date) return '<span class="calendar-day empty"></span>';
          const steps = getTotalStepsForDate(date);
          const isFuture = date > today;
          const isSelected = date === state.selectedDate;
          const reached = steps >= state.data.goal;
          return `
            <button class="calendar-day ${isSelected ? 'selected' : ''} ${reached ? 'goal-reached' : ''} ${isFuture ? 'future' : ''}" data-action="select-date" data-date="${date}" ${isFuture ? 'disabled' : ''}>
              <span>${Number(date.slice(-2))}</span>
              ${steps > 0 ? '<i></i>' : ''}
            </button>
          `;
        }).join('')}
      </div>
      <div class="calendar-legend">
        <span><i class="legend-dot active-dot"></i> Есть активность</span>
        <span><i class="legend-dot goal-dot"></i> Цель достигнута</span>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-label">Шагов за месяц</span>
        <strong>${formatNumber(stats.totalSteps)}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Активных дней</span>
        <strong>${stats.activeDays}</strong>
      </article>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <div><h2>Выбранный день</h2><span class="section-subtle">${formatDate(state.selectedDate, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
      </div>
      <div class="selected-day-card">
        <div><span>Шаги</span><strong>${formatNumber(getTotalStepsForDate(state.selectedDate))}</strong></div>
        <div><span>Активность</span><strong>${formatNumber(getExercisesForDate(state.selectedDate).reduce((sum, item) => sum + Number(item.minutes || 0), 0))} мин</strong></div>
        <button class="primary-button full-width" data-action="open-selected-day">Открыть день ${icon('arrow', 16)}</button>
      </div>
    </section>
  `;
}

function renderHistory() {
  const stats = getMonthStats(state.historyMonth);
  const [year, month] = state.historyMonth.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthly = [];

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = dateKey(new Date(year, month - 1, day));
    if (date > today) continue;
    monthly.push({
      date,
      label: String(day),
      total: getTotalStepsForDate(date),
      minutes: getExercisesForDate(date).reduce((sum, item) => sum + Number(item.minutes || 0), 0)
    });
  }

  const maxSteps = Math.max(1, ...monthly.map((day) => day.total));
  const maxMinutes = Math.max(1, ...monthly.map((day) => day.minutes));
  const previousMonth = dateKey(new Date(year, month - 2, 1)).slice(0, 7);

  return `
    <section class="page-heading">
      <p class="eyebrow">СТАТИСТИКА</p>
      <h1>История</h1>
      <p>Анализируй свои результаты и следи за прогрессом.</p>
    </section>

    <section class="history-month-switcher">
      <button class="icon-button" data-action="history-prev">${icon('left', 18)}</button>
      <strong>${capitalize(formatMonth(state.historyMonth))}</strong>
      <button class="icon-button" data-action="history-next" ${state.historyMonth >= today.slice(0, 7) ? 'disabled' : ''}>${icon('right', 18)}</button>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-label">Всего шагов</span>
        <strong>${formatNumber(stats.totalSteps)}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Среднее за день</span>
        <strong>${formatNumber(stats.totalSteps / Math.max(1, monthly.length))}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Активных дней</span>
        <strong>${stats.activeDays}</strong>
      </article>
      <article class="stat-card">
        <span class="stat-label">Минут активности</span>
        <strong>${formatNumber(stats.totalMinutes)}</strong>
      </article>
    </section>

    <section class="chart-card">
      <div class="section-heading">
        <div><h2>Шаги по дням</h2><span class="section-subtle">Динамика за месяц</span></div>
      </div>
      <div class="bar-chart">
        ${monthly.map((day) => `
          <button class="bar-column" data-action="select-date" data-date="${day.date}" title="${formatDate(day.date)}: ${formatNumber(day.total)} шагов">
            <span class="bar-track"><i style="height:${day.total ? Math.max(3, day.total / maxSteps * 100) : 0}%"></i></span>
            <span class="bar-label">${day.label}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="chart-card">
      <div class="section-heading">
        <div><h2>Минуты активности</h2><span class="section-subtle">Занятия по дням</span></div>
      </div>
      <div class="bar-chart">
        ${monthly.map((day) => `
          <button class="bar-column" data-action="select-date" data-date="${day.date}" title="${formatDate(day.date)}: ${formatNumber(day.minutes)} минут">
            <span class="bar-track"><i style="height:${day.minutes ? Math.max(3, day.minutes / maxMinutes * 100) : 0}%"></i></span>
            <span class="bar-label">${day.label}</span>
          </button>
        `).join('')}
      </div>
    </section>

    ${state.data.demoEnabled ? `
      <section class="chart-card annual-demo-card">
        <div class="section-heading">
          <div><h2>Активность за ${DEMO_YEAR} год</h2><span class="section-subtle">Помесячно</span></div>
        </div>
        <div class="annual-bars">
          ${Array.from({ length: 12 }, (_, index) => {
            const monthKey = `${DEMO_YEAR}-${String(index + 1).padStart(2, '0')}`;
            const monthStats = getMonthStats(monthKey);
            return { label: new Intl.DateTimeFormat('ru-RU', { month: 'short' }).format(new Date(DEMO_YEAR, index, 1)), total: monthStats.totalSteps };
          }).map((month) => {
            const maxMonth = Math.max(1, ...Array.from({ length: 12 }, (_, index) => getMonthStats(`${DEMO_YEAR}-${String(index + 1).padStart(2, '0')}`).totalSteps));
            return `<div class="annual-bar-column"><span class="annual-bar-track"><i style="height:${month.total ? Math.max(3, month.total / maxMonth * 100) : 0}%"></i></span><span>${escapeHTML(month.label)}</span></div>`;
          }).join('')}
        </div>
        <div class="annual-demo-total"><span>Итого за период</span><strong>${formatNumber(Array.from({ length: 12 }, (_, index) => getMonthStats(`${DEMO_YEAR}-${String(index + 1).padStart(2, '0')}`).totalSteps).reduce((sum, value) => sum + value, 0))}</strong></div>
      </section>
      <div class="demo-data-note" aria-label="Тестовые данные">Тестовые данные</div>
    ` : `
      <div class="info-panel">${icon('info', 19)}<span>Статистика формируется на основе записей дневника.</span></div>
    `}
  `;
}

function renderSettings() {
  const isNative = Capacitor.isNativePlatform();
  const platform = isNative ? `Android (${Capacitor.getPlatform()})` : 'Веб-версия';
  const count = state.data.manualSteps.length + state.data.exercises.length;

  return `
    <section class="page-heading">
      <p class="eyebrow">ПРИЛОЖЕНИЕ</p>
      <h1>Профиль</h1>
      <p>Настройки StepTrack и управление личными данными.</p>
    </section>

    <section class="settings-card">
      <div class="settings-row">
        <div class="settings-icon">${icon('activity', 20)}</div>
        <div class="settings-text"><strong>Платформа</strong><span>${platform}</span></div>
        <span class="status-pill">Активна</span>
      </div>
      <div class="settings-row">
        <div class="settings-icon">${icon('heart', 20)}</div>
        <div class="settings-text"><strong>Health Connect</strong><span>${isNative ? 'Нативное подключение запланировано следующим этапом' : 'Будет доступен после сборки Android-версии'}</span></div>
        <span class="pending-pill">Не подключён</span>
      </div>
      <div class="settings-row">
        <div class="settings-icon">${icon('shield', 20)}</div>
        <div class="settings-text"><strong>Хранение данных</strong><span>Локально на этом устройстве · ${count} записей</span></div>
        <span class="status-pill">Локально</span>
      </div>
      <div class="settings-row">
        <div class="settings-icon">${icon('target', 20)}</div>
        <div class="settings-text"><strong>Дневная цель</strong><span>${formatNumber(state.data.goal)} шагов</span></div>
        <button class="text-button" data-action="set-goal">Изменить</button>
      </div>
    </section>

    <section class="settings-card">
      <div class="section-heading"><h2>Данные приложения</h2></div>
      <div class="settings-row">
        <div class="settings-icon">${icon('download', 20)}</div>
        <div class="settings-text"><strong>Экспорт записей</strong><span>Скачать дневник в формате CSV</span></div>
        <button class="icon-button" data-action="export">${icon('arrow', 18)}</button>
      </div>
      <div class="settings-row">
        <div class="settings-icon">${icon('trash', 20)}</div>
        <div class="settings-text"><strong>Очистить данные</strong><span>Удалить записи с этого устройства</span></div>
        <button class="icon-button danger" data-action="clear">${icon('arrow', 18)}</button>
      </div>
    </section>

    <section class="settings-card">
      <div class="section-heading"><h2>Тестирование интерфейса</h2></div>
      <p class="settings-description">Включи тестовый режим, чтобы посмотреть, как приложение отображает статистику с разными наборами данных.</p>
      <div class="settings-row">
        <div class="settings-text">
          <strong>Тестовые данные</strong>
          <span>${state.data.demoEnabled ? 'Включены' : 'Выключены'}</span>
        </div>
        <button class="toggle-switch ${state.data.demoEnabled ? 'on' : ''}" data-action="toggle-demo" role="switch" aria-checked="${state.data.demoEnabled}" aria-label="Переключить тестовые данные"><span></span></button>
      </div>
      ${state.data.demoEnabled ? `
        <div class="settings-row profile-select-row">
          <div class="settings-text"><strong>Набор данных</strong><span>Выбери вариант для просмотра</span></div>
          <select data-action="demo-profile" aria-label="Набор тестовых данных">
            ${Object.entries(DEMO_PROFILES).map(([id, profile]) => `<option value="${id}" ${state.data.demoProfile === id ? 'selected' : ''}>${escapeHTML(profile.label)}</option>`).join('')}
          </select>
        </div>
      ` : ''}
    </section>

    <p class="app-version">StepTrack · Версия 1.0</p>
  `;
}

function renderScreen() {
  const screens = {
    home: renderHome,
    calendar: renderCalendar,
    history: renderHistory,
    settings: renderSettings
  };

  const app = document.querySelector('#app');
  app.innerHTML = `
    ${renderHeader()}
    <main class="main-content">${(screens[state.tab] || renderHome)()}</main>
    ${renderNavigation()}
  `;
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
}

function openModal(content) {
  state.modal = content;
  renderModal();
}

function closeModal() {
  state.modal = null;
  const modal = document.querySelector('#modal-root');
  if (modal) modal.innerHTML = '';
}

function renderModal() {
  const root = document.querySelector('#modal-root');
  if (!root || !state.modal) return;

  root.innerHTML = `
    <div class="modal-backdrop" data-action="close-modal">
      <section class="modal-card" role="dialog" aria-modal="true">
        <button class="modal-close icon-button" data-action="close-modal" aria-label="Закрыть">${icon('close', 20)}</button>
        ${state.modal}
      </section>
    </div>
  `;
}

function openAddStepsModal() {
  openModal(`
    <p class="eyebrow">ДНЕВНИК</p>
    <h2>Добавить шаги</h2>
    <p class="modal-description">Запиши количество шагов за выбранный день.</p>
    <form id="steps-form">
      <label for="steps-input">Количество шагов</label>
      <input id="steps-input" name="steps" type="number" min="1" max="200000" placeholder="Например, 5000" required>
      <label for="steps-time">Время (необязательно)</label>
      <input id="steps-time" name="time" type="time">
      <label for="steps-note">Комментарий (необязательно)</label>
      <textarea id="steps-note" name="note" rows="2" placeholder="Добавь заметку"></textarea>
      <button class="primary-button full-width" type="submit">Сохранить</button>
    </form>
  `);
}

function openAddExerciseModal() {
  openModal(`
    <p class="eyebrow">ДНЕВНИК</p>
    <h2>Добавить занятие</h2>
    <p class="modal-description">Запиши тренировку или другую физическую активность.</p>
    <form id="exercise-form">
      <label for="exercise-type">Вид активности</label>
      <select id="exercise-type" name="type" required>
        <option value="Ходьба">Ходьба</option>
        <option value="Бег">Бег</option>
        <option value="Велосипед">Велосипед</option>
        <option value="Плавание">Плавание</option>
        <option value="Тренировка">Тренировка</option>
        <option value="Другое">Другое</option>
      </select>
      <label for="exercise-minutes">Продолжительность (минуты)</label>
      <input id="exercise-minutes" name="minutes" type="number" min="1" max="1440" placeholder="Например, 30" required>
      <label for="exercise-note">Комментарий (необязательно)</label>
      <textarea id="exercise-note" name="note" rows="2" placeholder="Добавь заметку"></textarea>
      <button class="primary-button full-width" type="submit">Сохранить</button>
    </form>
  `);
}

function openGoalModal() {
  openModal(`
    <p class="eyebrow">ЦЕЛЬ</p>
    <h2>Дневная цель</h2>
    <p class="modal-description">Сколько шагов ты хочешь проходить каждый день?</p>
    <form id="goal-form">
      <label for="goal-input">Количество шагов</label>
      <input id="goal-input" name="goal" type="number" min="100" max="100000" step="100" value="${state.data.goal}" required>
      <button class="primary-button full-width" type="submit">Сохранить цель</button>
    </form>
  `);
}

function exportCSV() {
  if (state.data.demoEnabled) {
    showToast('Экспорт недоступен для тестовых данных.');
    return;
  }

  const rows = [
    ['Дата', 'Тип записи', 'Значение', 'Единица', 'Вид активности', 'Время', 'Комментарий', 'Источник']
  ];

  state.data.manualSteps.forEach((entry) => rows.push([
    entry.date, 'Шаги', entry.steps, 'шагов', '', entry.time || '', entry.note || '', 'Ручной ввод'
  ]));

  state.data.exercises.forEach((entry) => rows.push([
    entry.date, 'Занятие', entry.minutes, 'минут', entry.type, '', entry.note || '', 'Ручная запись'
  ]));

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
  showToast(state.data.demoEnabled ? `Тестовый набор «${DEMO_PROFILES[state.data.demoProfile].label}» включён.` : 'Возвращён личный дневник.');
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

  state.data = {
    manualSteps: [],
    exercises: [],
    goal: state.data.goal || 10000,
    demoEnabled: false,
    demoProfile: 'ulyana'
  };

  saveData();
  renderScreen();
  showToast('Локальные записи удалены.');
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `st-${Date.now()}-${Math.random().toString(16).slice(2)}`;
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

  switch (action) {
    case 'toggle-menu':
      state.menuOpen = !state.menuOpen;
      renderScreen();
      break;
    case 'date-prev':
      state.selectedDate = shiftDate(state.selectedDate, -1);
      renderScreen();
      break;
    case 'date-next':
      if (state.selectedDate < today) {
        state.selectedDate = shiftDate(state.selectedDate, 1);
        renderScreen();
      }
      break;
    case 'date-today':
      state.selectedDate = today;
      renderScreen();
      break;
    case 'add-steps':
      openAddStepsModal();
      break;
    case 'add-exercise':
      openAddExerciseModal();
      break;
    case 'set-goal':
      openGoalModal();
      break;
    case 'calendar-prev': {
      const [year, month] = state.calendarMonth.split('-').map(Number);
      state.calendarMonth = dateKey(new Date(year, month - 2, 1)).slice(0, 7);
      renderScreen();
      break;
    }
    case 'calendar-next': {
      const [year, month] = state.calendarMonth.split('-').map(Number);
      const next = dateKey(new Date(year, month, 1)).slice(0, 7);
      if (next <= today.slice(0, 7)) {
        state.calendarMonth = next;
        renderScreen();
      }
      break;
    }
    case 'select-date':
      if (actionButton.dataset.date && actionButton.dataset.date <= today) {
        state.selectedDate = actionButton.dataset.date;
        renderScreen();
      }
      break;
    case 'open-selected-day':
      state.tab = 'home';
      renderScreen();
      break;
    case 'history-prev':
      shiftHistoryMonth(-1);
      break;
    case 'history-next':
      shiftHistoryMonth(1);
      break;
    case 'export':
      state.menuOpen = false;
      renderScreen();
      exportCSV();
      break;
    case 'clear':
      state.menuOpen = false;
      renderScreen();
      clearAllData();
      break;
    case 'toggle-demo':
      toggleDemoMode();
      break;
    case 'close-modal':
      closeModal();
      break;
  }
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-action="demo-profile"]')) {
    setDemoProfile(event.target.value);
  }
});

document.addEventListener('submit', (event) => {
  event.preventDefault();

  if (event.target.id === 'steps-form') {
    const formData = new FormData(event.target);
    const steps = Number(formData.get('steps'));

    if (!Number.isInteger(steps) || steps < 1 || steps > 200000) {
      showToast('Введи корректное количество шагов.');
      return;
    }

    state.data.manualSteps.push({
      id: makeId(),
      date: state.selectedDate,
      steps,
      time: formData.get('time') || '',
      note: String(formData.get('note') || '').trim()
    });

    saveData();
    closeModal();
    renderScreen();
    showToast('Шаги добавлены.');
    return;
  }

  if (event.target.id === 'exercise-form') {
    const formData = new FormData(event.target);
    const minutes = Number(formData.get('minutes'));

    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
      showToast('Введи корректную продолжительность.');
      return;
    }

    state.data.exercises.push({
      id: makeId(),
      date: state.selectedDate,
      type: String(formData.get('type') || 'Другое'),
      minutes,
      note: String(formData.get('note') || '').trim()
    });

    saveData();
    closeModal();
    renderScreen();
    showToast('Занятие добавлено.');
    return;
  }

  if (event.target.id === 'goal-form') {
    const formData = new FormData(event.target);
    const goal = Number(formData.get('goal'));

    if (!Number.isInteger(goal) || goal < 100 || goal > 100000) {
      showToast('Введи цель от 100 до 100 000 шагов.');
      return;
    }

    state.data.goal = goal;
    saveData();
    closeModal();
    renderScreen();
    showToast('Дневная цель обновлена.');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

renderScreen();
