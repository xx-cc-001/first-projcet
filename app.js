const cities = [
  { name: "北京", timezone: "Asia/Shanghai", icon: "\u{1F3EF}" },
  { name: "上海", timezone: "Asia/Shanghai", icon: "\u{1F303}" },
  { name: "东京", timezone: "Asia/Tokyo", icon: "\u{1F5FC}" },
  { name: "首尔", timezone: "Asia/Seoul", icon: "\u{1F3F0}" },
  { name: "香港", timezone: "Asia/Hong_Kong", icon: "\u{1F306}" },
  { name: "台北", timezone: "Asia/Taipei", icon: "\u{1F304}" },
  { name: "新加坡", timezone: "Asia/Singapore", icon: "\u{1F3D9}️" },
  { name: "曼谷", timezone: "Asia/Bangkok", icon: "\u{1F6D5}" },
  { name: "孟买", timezone: "Asia/Kolkata", icon: "\u{1F54C}" },
  { name: "迪拜", timezone: "Asia/Dubai", icon: "\u{1F3D7}️" },
  { name: "莫斯科", timezone: "Europe/Moscow", icon: "\u{1F3F0}" },
  { name: "柏林", timezone: "Europe/Berlin", icon: "\u{1F3DB}️" },
  { name: "巴黎", timezone: "Europe/Paris", icon: "\u{1F5FC}" },
  { name: "伦敦", timezone: "Europe/London", icon: "\u{1F3A1}" },
  { name: "马德里", timezone: "Europe/Madrid", icon: "\u{26EA}" },
  { name: "开罗", timezone: "Africa/Cairo", icon: "\u{1F3FA}" },
  { name: "纽约", timezone: "America/New_York", icon: "\u{1F5FD}" },
  { name: "洛杉矶", timezone: "America/Los_Angeles", icon: "\u{1F3AC}" },
  { name: "芝加哥", timezone: "America/Chicago", icon: "\u{1F3D9}️" },
  { name: "多伦多", timezone: "America/Toronto", icon: "\u{1F341}" },
  { name: "墨西哥城", timezone: "America/Mexico_City", icon: "\u{1F335}" },
  { name: "圣保罗", timezone: "America/Sao_Paulo", icon: "\u{1F334}" },
  { name: "布宜诺斯艾利斯", timezone: "America/Argentina/Buenos_Aires", icon: "\u{1F483}" },
  { name: "悉尼", timezone: "Australia/Sydney", icon: "\u{1F998}" },
  { name: "墨尔本", timezone: "Australia/Melbourne", icon: "\u{1F3A8}" },
  { name: "奥克兰", timezone: "Pacific/Auckland", icon: "\u{26F5}" },
  { name: "檀香山", timezone: "Pacific/Honolulu", icon: "\u{1F33A}" },
  { name: "伊斯坦布尔", timezone: "Europe/Istanbul", icon: "\u{1F54C}" },
  { name: "约翰内斯堡", timezone: "Africa/Johannesburg", icon: "\u{1F48E}" },
  { name: "内罗毕", timezone: "Africa/Nairobi", icon: "\u{1F981}" },
];

const state = {
  selectedCities: JSON.parse(localStorage.getItem('worldTimeCities') || '["Asia/Shanghai","Asia/Tokyo","America/New_York","Europe/London"]'),
  theme: localStorage.getItem('worldTimeTheme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  compareOffset: 720,
  compareDate: new Date().toISOString().split('T')[0],
};

function saveState() {
  localStorage.setItem('worldTimeCities', JSON.stringify(state.selectedCities));
  localStorage.setItem('worldTimeTheme', state.theme);
}

function getCityInfo(timezone) {
  return cities.find(c => c.timezone === timezone) || { name: timezone.split('/').pop().replace(/_/g, ' '), timezone, icon: '\u{1F30D}' };
}

function formatTime(date, timezone) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: timezone
  }).format(date);
}

function formatDate(date, timezone) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short', timeZone: timezone
  }).format(date);
}

function formatCompareTime(date, timezone) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit', minute: '2-digit', hour12: false, timeZone: timezone
  }).format(date);
}

function formatCompareDate(date, timezone) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short', day: 'numeric', timeZone: timezone
  }).format(date);
}

// Theme
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('theme-icon').textContent = theme === 'dark' ? '\u{2600}️' : '\u{1F319}';
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(state.theme);
  saveState();
}

// Search
function handleSearch(query) {
  const resultsEl = document.getElementById('search-results');
  if (!query.trim()) {
    resultsEl.classList.add('hidden');
    return;
  }

  const matches = cities.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.timezone.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 10);

  if (matches.length === 0) {
    resultsEl.innerHTML = '<div class="search-result-item" style="color:var(--text-hint)">无匹配结果</div>';
    resultsEl.classList.remove('hidden');
    return;
  }

  resultsEl.innerHTML = matches.map(c => {
    const isAdded = state.selectedCities.includes(c.timezone);
    return `<div class="search-result-item ${isAdded ? 'added' : ''}" data-timezone="${c.timezone}">
      <span class="result-icon">${c.icon}</span>
      <span class="city-name">${c.name}</span>
      <span class="timezone-name">${c.timezone}</span>
      ${isAdded ? '<span style="float:right;font-size:0.8rem">已添加</span>' : ''}
    </div>`;
  }).join('');

  resultsEl.classList.remove('hidden');
}

function addCity(timezone) {
  if (!state.selectedCities.includes(timezone)) {
    state.selectedCities.push(timezone);
    saveState();
    renderClocks();
    renderCompare();
  }
}

function removeCity(timezone) {
  state.selectedCities = state.selectedCities.filter(tz => tz !== timezone);
  saveState();
  renderClocks();
  renderCompare();
}

// Clocks
function renderClocks() {
  const grid = document.getElementById('clocks-grid');
  const emptyHint = document.getElementById('empty-hint');

  if (state.selectedCities.length === 0) {
    grid.innerHTML = '';
    emptyHint.classList.remove('hidden');
    return;
  }

  emptyHint.classList.add('hidden');
  grid.innerHTML = state.selectedCities.map(tz => {
    const city = getCityInfo(tz);
    return `<div class="clock-card" data-timezone="${tz}">
      <button class="delete-btn" data-timezone="${tz}" title="移除">✕</button>
      <div class="card-icon">${city.icon}</div>
      <div class="city">${city.name}</div>
      <div class="timezone-label">${tz}</div>
      <div class="time" data-timezone="${tz}">--:--:--</div>
      <div class="date" data-timezone="${tz}"></div>
    </div>`;
  }).join('');

  updateClocks();
}

function updateClocks() {
  const now = new Date();
  document.querySelectorAll('.clock-card .time').forEach(el => {
    el.textContent = formatTime(now, el.dataset.timezone);
  });
  document.querySelectorAll('.clock-card .date').forEach(el => {
    el.textContent = formatDate(now, el.dataset.timezone);
  });
}

// Compare
function renderCompare() {
  const grid = document.getElementById('compare-grid');
  grid.innerHTML = state.selectedCities.map(tz => {
    const city = getCityInfo(tz);
    return `<div class="compare-card" data-timezone="${tz}">
      <div class="compare-icon">${city.icon}</div>
      <div class="city">${city.name}</div>
      <div class="time" data-timezone="${tz}">--:--</div>
      <div class="date" data-timezone="${tz}"></div>
    </div>`;
  }).join('');
  updateCompare();
}

function updateCompare() {
  const [year, month, day] = state.compareDate.split('-').map(Number);
  const baseDate = new Date(year, month - 1, day, 0, 0, 0);
  const offsetMs = state.compareOffset * 60 * 1000;
  const refTime = new Date(baseDate.getTime() + offsetMs);

  document.querySelectorAll('.compare-card .time').forEach(el => {
    el.textContent = formatCompareTime(refTime, el.dataset.timezone);
  });
  document.querySelectorAll('.compare-card .date').forEach(el => {
    el.textContent = formatCompareDate(refTime, el.dataset.timezone);
  });

  const hours = Math.floor(state.compareOffset / 60);
  const mins = state.compareOffset % 60;
  document.getElementById('compare-time-display').textContent =
    `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

// Init
function init() {
  applyTheme(state.theme);

  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
  searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) handleSearch(searchInput.value); });

  document.getElementById('search-results').addEventListener('click', (e) => {
    const item = e.target.closest('.search-result-item');
    if (item && !item.classList.contains('added')) {
      addCity(item.dataset.timezone);
      searchInput.value = '';
      document.getElementById('search-results').classList.add('hidden');
    }
  });

  document.getElementById('clocks-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('.delete-btn');
    if (btn) removeCity(btn.dataset.timezone);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) {
      document.getElementById('search-results').classList.add('hidden');
    }
  });

  const compareSlider = document.getElementById('compare-slider');
  compareSlider.addEventListener('input', (e) => {
    state.compareOffset = parseInt(e.target.value, 10);
    updateCompare();
  });

  const compareDate = document.getElementById('compare-date');
  compareDate.value = state.compareDate;
  compareDate.addEventListener('change', (e) => {
    state.compareDate = e.target.value;
    updateCompare();
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('worldTimeTheme')) {
      state.theme = e.matches ? 'dark' : 'light';
      applyTheme(state.theme);
    }
  });

  renderClocks();
  renderCompare();
  setInterval(updateClocks, 1000);
}

document.addEventListener('DOMContentLoaded', init);
