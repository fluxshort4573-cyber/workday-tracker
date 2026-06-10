/* ===== CORE DATA ===== */
const DB = {
  get(key, def = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
};

const KEYS = {
  user: 'wdt_user',
  users: 'wdt_users',
  workdays: 'wdt_workdays',
  finance: 'wdt_finance',
  certs: 'wdt_certs',
  settings: 'wdt_settings',
  notes: 'wdt_notes'
};

const STATUS = { worked: 'Çalışıldı', missed: 'Kaçırıldı', holiday: 'Tatil' };
const REASONS = { sick: 'Hastalık', vacation: 'İzin', personal: 'Kişisel', other: 'Diğer' };

const DEFAULT_SETTINGS = {
  monthlySalary: 0,
  workDaysPerMonth: 22,
  monthlyBudget: 0,
  paydayDay: 1,
  phone: '',
  theme: 'light',
  notifications: { workdayReminder: true, salaryAlert: true, reminderTime: '09:00' }
};

/* ===== AUTH ===== */
function getUser() { return DB.get(KEYS.user); }
function setUser(u) { DB.set(KEYS.user, u); }
function logout() {
  if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
    localStorage.removeItem(KEYS.user);
    location.href = 'index.html';
  }
}
function requireAuth() { if (!getUser()) location.href = 'index.html'; }

function loginDemo() {
  setUser({ name: 'Demo Kullanıcı', email: 'demo@workday.local' });
  if (!getSettings().monthlySalary) {
    saveSettings({ ...getSettings(), monthlySalary: 45000, workDaysPerMonth: 22, monthlyBudget: 15000, paydayDay: 15 });
  }
  seedDemoData();
  location.href = 'dashboard.html';
}

function seedDemoData() {
  if (Object.keys(getWorkdays()).length > 3) return;
  const now = new Date();
  for (let i = 1; i <= 10; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const key = dateKey(d);
    saveWorkday(key, { status: i <= 7 ? 'worked' : 'missed', reason: i > 7 ? 'sick' : '', note: '' });
  }
}

/* ===== DATES ===== */
function dateKey(d) {
  const x = d instanceof Date ? d : new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}
function todayKey() { return dateKey(new Date()); }
function parseKey(key) { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); }

function monthRange(year, month) {
  return { start: new Date(year, month, 1), end: new Date(year, month + 1, 0, 23, 59, 59) };
}

function formatMoney(n) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(n || 0);
}
function formatDate(d) { return new Date(d).toLocaleDateString('tr-TR'); }

/* ===== SETTINGS ===== */
function getSettings() { return { ...DEFAULT_SETTINGS, ...DB.get(KEYS.settings, {}) }; }
function saveSettings(s) {
  DB.set(KEYS.settings, { ...getSettings(), ...s });
  applyTheme(s.theme || getSettings().theme);
}
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme || 'light');
}

/* ===== WORKDAYS ===== */
function getWorkdays() { return DB.get(KEYS.workdays, {}); }
function saveWorkday(date, data) {
  const all = getWorkdays();
  all[date] = { ...data, updatedAt: Date.now() };
  DB.set(KEYS.workdays, all);
}
function deleteWorkday(date) {
  const all = getWorkdays();
  delete all[date];
  DB.set(KEYS.workdays, all);
}

function countInMonth(year, month, status) {
  const { start, end } = monthRange(year, month);
  let n = 0;
  for (const [key, val] of Object.entries(getWorkdays())) {
    const d = parseKey(key);
    if (d >= start && d <= end && val.status === status) n++;
  }
  return n;
}
function countWorkedInMonth(y, m) { return countInMonth(y, m, 'worked'); }

function getWorkStreak() {
  const days = getWorkdays();
  let streak = 0;
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (true) {
    const key = dateKey(d);
    if (days[key]?.status === 'worked') { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
}

function getAttendanceRate(year, month) {
  const s = getSettings();
  const worked = countWorkedInMonth(year, month);
  const target = s.workDaysPerMonth || 22;
  return Math.min(100, Math.round((worked / target) * 100));
}

function markToday(status) {
  saveWorkday(todayKey(), { status, reason: '', note: '' });
  toast(status === 'worked' ? 'Bugün çalışıldı olarak işaretlendi!' : 'Bugün kaydedildi!', 'ok');
}

function markWeekWorked() {
  const d = new Date();
  const day = d.getDay();
  const mon = new Date(d);
  mon.setDate(d.getDate() - ((day + 6) % 7));
  for (let i = 0; i < 5; i++) {
    const cur = new Date(mon);
    cur.setDate(mon.getDate() + i);
    if (cur <= d) saveWorkday(dateKey(cur), { status: 'worked', reason: '', note: 'Haftalık toplu işaretleme' });
  }
  toast('Bu haftanın iş günleri işaretlendi!', 'ok');
}

/* ===== FINANCE ===== */
function getFinance() { return DB.get(KEYS.finance, []); }
function addFinance(item) {
  const list = getFinance();
  item.id = Date.now();
  list.unshift(item);
  DB.set(KEYS.finance, list);
}
function deleteFinance(id) { DB.set(KEYS.finance, getFinance().filter(f => f.id !== id)); }

function getMonthFinance(year, month) {
  const { start, end } = monthRange(year, month);
  let expenses = 0, savings = 0;
  getFinance().forEach(f => {
    const fd = new Date(f.date);
    if (fd >= start && fd <= end) {
      if (f.type === 'expense') expenses += f.amount;
      else savings += f.amount;
    }
  });
  return { expenses, savings, net: savings - expenses };
}

/* ===== CERTIFICATES ===== */
function getCerts() { return DB.get(KEYS.certs, []); }
function addCert(c) { const l = getCerts(); c.id = Date.now(); l.unshift(c); DB.set(KEYS.certs, l); }
function updateCert(id, data) { DB.set(KEYS.certs, getCerts().map(c => c.id === id ? { ...c, ...data } : c)); }
function deleteCert(id) { DB.set(KEYS.certs, getCerts().filter(c => c.id !== id)); }

function getExpiringCerts(withinDays = 30) {
  const limit = new Date();
  limit.setDate(limit.getDate() + withinDays);
  return getCerts().filter(c => c.expiryDate && new Date(c.expiryDate) <= limit && new Date(c.expiryDate) >= new Date());
}

/* ===== ANALYTICS ===== */
function getMonthlyStats(monthsBack = 6) {
  const result = [];
  const now = new Date();
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear(), m = d.getMonth();
    const fin = getMonthFinance(y, m);
    result.push({
      label: d.toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' }),
      worked: countWorkedInMonth(y, m),
      expenses: fin.expenses,
      savings: fin.savings
    });
  }
  return result;
}

function daysUntilPayday() {
  const s = getSettings();
  const now = new Date();
  let pay = new Date(now.getFullYear(), now.getMonth(), s.paydayDay || 1);
  if (pay < now) pay = new Date(now.getFullYear(), now.getMonth() + 1, s.paydayDay || 1);
  return Math.ceil((pay - now) / 86400000);
}

function getSmartInsights() {
  const now = new Date();
  const s = getSettings();
  const insights = [];
  const worked = countWorkedInMonth(now.getFullYear(), now.getMonth());
  const target = s.workDaysPerMonth || 22;
  const rate = getAttendanceRate(now.getFullYear(), now.getMonth());
  const fin = getMonthFinance(now.getFullYear(), now.getMonth());
  const today = getWorkdays()[todayKey()];

  if (!today) insights.push({ type: 'warn', icon: '📅', text: 'Bugün henüz kayıt girmediniz. Hemen işaretleyin!' });
  if (rate < 70 && worked > 0) insights.push({ type: 'warn', icon: '⚠️', text: `Katılım oranınız %${rate}. Hedef: ${target} gün.` });
  if (rate >= 90) insights.push({ type: 'ok', icon: '🎯', text: `Harika! Bu ay %${rate} katılım oranına ulaştınız.` });

  const streak = getWorkStreak();
  if (streak >= 3) insights.push({ type: 'ok', icon: '🔥', text: `${streak} günlük çalışma serisi! Devam edin.` });

  if (s.monthlyBudget > 0 && fin.expenses > s.monthlyBudget * 0.9) {
    const pct = Math.round((fin.expenses / s.monthlyBudget) * 100);
    insights.push({ type: fin.expenses > s.monthlyBudget ? 'err' : 'warn', icon: '💳',
      text: fin.expenses > s.monthlyBudget
        ? `Bütçeyi aştınız! Harcama: ${formatMoney(fin.expenses)} / ${formatMoney(s.monthlyBudget)}`
        : `Bütçenin %${pct}'ini kullandınız.` });
  }

  if (fin.net > 0) insights.push({ type: 'ok', icon: '💰', text: `Bu ay net birikim: ${formatMoney(fin.net)}` });
  else if (fin.expenses > fin.savings && fin.expenses > 0) insights.push({ type: 'warn', icon: '📉', text: `Harcamalar birikimden fazla: ${formatMoney(fin.expenses - fin.savings)}` });

  const expiring = getExpiringCerts();
  expiring.forEach(c => {
    insights.push({ type: 'warn', icon: '🤿', text: `"${c.name}" sertifikası ${formatDate(c.expiryDate)} tarihinde sona eriyor!` });
  });

  if (s.paydayDay) insights.push({ type: 'ok', icon: '🏦', text: `Maaş gününe ${daysUntilPayday()} gün kaldı.` });

  if (!s.monthlySalary) insights.push({ type: 'warn', icon: '⚙️', text: 'Maaş bilgilerinizi Ayarlar sayfasından girin.' });

  return insights;
}

/* ===== BACKUP ===== */
function exportAllData() {
  const data = {
    version: 2,
    exportedAt: new Date().toISOString(),
    user: getUser(),
    settings: getSettings(),
    workdays: getWorkdays(),
    finance: getFinance(),
    certs: getCerts(),
    notes: DB.get(KEYS.notes, '')
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `workday-backup-${todayKey()}.json`;
  a.click();
  toast('Yedek indirildi!', 'ok');
}

function importAllData(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!confirm('Mevcut verilerin üzerine yazılacak. Devam?')) return;
      if (data.settings) DB.set(KEYS.settings, data.settings);
      if (data.workdays) DB.set(KEYS.workdays, data.workdays);
      if (data.finance) DB.set(KEYS.finance, data.finance);
      if (data.certs) DB.set(KEYS.certs, data.certs);
      if (data.notes !== undefined) DB.set(KEYS.notes, data.notes);
      toast('Veriler geri yüklendi!', 'ok');
      setTimeout(() => location.reload(), 800);
    } catch { toast('Geçersiz dosya!', 'err'); }
  };
  reader.readAsText(file);
}

function exportCSV(type) {
  let csv = '', filename = '';
  if (type === 'workdays') {
    csv = 'Tarih,Durum,Neden,Not\n';
    Object.entries(getWorkdays()).sort((a, b) => b[0].localeCompare(a[0])).forEach(([d, v]) => {
      csv += `${d},${STATUS[v.status] || v.status},${REASONS[v.reason] || ''},"${(v.note || '').replace(/"/g, '""')}"\n`;
    });
    filename = `calisma-gunleri-${todayKey()}.csv`;
  } else {
    csv = 'Tarih,Tür,Tutar,Kategori,Açıklama\n';
    getFinance().forEach(f => {
      csv += `${f.date},${f.type === 'expense' ? 'Harcama' : 'Birikim'},${f.amount},${f.category || ''},"${(f.description || '').replace(/"/g, '""')}"\n`;
    });
    filename = `finans-${todayKey()}.csv`;
  }
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  toast('CSV indirildi!', 'ok');
}

function clearAllData() {
  if (!confirm('TÜM veriler silinecek! Emin misiniz?')) return;
  if (!confirm('Son kez: Geri alınamaz. Silinsin mi?')) return;
  [KEYS.workdays, KEYS.finance, KEYS.certs, KEYS.notes, KEYS.settings].forEach(k => localStorage.removeItem(k));
  toast('Veriler temizlendi.', 'ok');
  setTimeout(() => location.href = 'dashboard.html', 600);
}

/* ===== UI HELPERS ===== */
function toast(msg, type = 'ok') {
  let box = document.getElementById('toastBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastBox';
    box.className = 'toast-box';
    document.body.appendChild(box);
  }
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
}

function renderProgressBar(pct, label, color) {
  const p = Math.min(100, Math.max(0, pct));
  return `<div class="progress-wrap">
    <div class="progress-head"><span>${label}</span><strong>${p}%</strong></div>
    <div class="progress-track"><div class="progress-fill" style="width:${p}%;background:${color || 'var(--primary)'}"></div></div>
  </div>`;
}

function renderBarChart(containerId, data) {
  const el = document.getElementById(containerId);
  if (!el || !data.length) return;
  const maxVal = Math.max(...data.map(d => Math.max(d.worked * 1000, d.expenses, d.savings)), 1);
  el.innerHTML = data.map(d => {
    const h1 = Math.round((d.worked * 1000 / maxVal) * 140);
    const h2 = Math.round((d.expenses / maxVal) * 140);
    const h3 = Math.round((d.savings / maxVal) * 140);
    return `<div class="bar-group" title="${d.label}">
      <div class="bar-stack">
        <div class="bar bar-work" style="height:${h1}px" title="Çalışılan: ${d.worked} gün"></div>
        <div class="bar bar-exp" style="height:${h2}px" title="Harcama: ${formatMoney(d.expenses)}"></div>
        <div class="bar bar-save" style="height:${h3}px" title="Birikim: ${formatMoney(d.savings)}"></div>
      </div>
      <div class="bar-label">${d.label}</div>
    </div>`;
  }).join('');
}

function renderInsights(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const items = getSmartInsights();
  if (!items.length) { el.innerHTML = ''; return; }
  el.innerHTML = items.map(i =>
    `<div class="insight insight-${i.type}"><span class="insight-icon">${i.icon}</span><span>${i.text}</span></div>`
  ).join('');
}

function renderNav(activePage) {
  const user = getUser();
  if (!user) return;
  const alertCount = getSmartInsights().filter(i => i.type === 'warn' || i.type === 'err').length;
  const pages = [
    { href: 'dashboard.html', label: '🏠 Ana Sayfa' },
    { href: 'workdays.html', label: '📅 Günler' },
    { href: 'salary.html', label: '💰 Maaş' },
    { href: 'reports.html', label: '📊 Raporlar' },
    { href: 'history.html', label: '📋 Geçmiş' },
    { href: 'finance.html', label: '💳 Finans' },
    { href: 'certificates.html', label: '🤿 Sertifika' },
    { href: 'settings.html', label: '⚙️ Ayarlar' }
  ];

  const nav = document.getElementById('nav');
  if (!nav) return;

  nav.innerHTML = `
    <div class="topbar">
      <button class="menu-btn" onclick="document.getElementById('navLinks').classList.toggle('open')" aria-label="Menü">☰</button>
      <a href="dashboard.html" class="logo-wrap">
        <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#007BFF"/><circle cx="26" cy="28" r="3" fill="#fff"/><circle cx="38" cy="28" r="3" fill="#fff"/><path d="M20 38c0-6.6 5.4-12 12-12s12 5.4 12 12" stroke="#fff" stroke-width="3" fill="none"/></svg>
        WorkDay
        ${alertCount ? `<span class="nav-badge">${alertCount}</span>` : ''}
      </a>
      <div class="nav-links" id="navLinks">
        ${pages.map(p => `<a href="${p.href}" class="${p.href === activePage ? 'active' : ''}">${p.label}</a>`).join('')}
      </div>
      <div class="user-area">
        <span class="user-greet">Merhaba, ${user.name.split(' ')[0]}</span>
        <button class="btn btn-outline btn-sm" onclick="logout()">Çıkış</button>
      </div>
    </div>`;
  applyTheme(getSettings().theme);
}

function renderFooter() {
  const el = document.getElementById('footer');
  if (!el) return;
  const days = Object.keys(getWorkdays()).length;
  const fin = getFinance().length;
  el.innerHTML = `<footer class="site-footer">
    <span>WorkDay Tracker v2</span>
    <span>${days} gün kaydı · ${fin} finans kaydı · Veriler tarayıcınızda saklanır</span>
    <span><a href="#" onclick="exportAllData();return false">Yedek Al</a></span>
  </footer>`;
}

function initPage(activePage) {
  requireAuth();
  renderNav(activePage);
  renderFooter();
  applyTheme(getSettings().theme);
}

function confirmDelete(msg, fn) {
  if (confirm(msg || 'Silmek istediğinize emin misiniz?')) fn();
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

function printPage() { window.print(); }

function checkTodayReminder() {
  const s = getSettings();
  if (!s.notifications?.workdayReminder) return;
  if (getWorkdays()[todayKey()]) return;
  setTimeout(() => toast('Hatırlatma: Bugünün çalışma kaydını girmediniz!', 'warn'), 1500);
}

document.addEventListener('DOMContentLoaded', () => {
  const old = DB.get('wdt_users', null);
  if (old && Object.keys(DB.get(KEYS.users, {})).length === 0) DB.set(KEYS.users, old);
  if (getUser() && !location.pathname.includes('index.html') && !location.href.endsWith('index.html')) {
    checkTodayReminder();
  }
});
