const API = 'http://localhost:5000/api';

// ── Helpers ──────────────────────────────────────────────────────────────────

const getToken = () => localStorage.getItem('token');

const showMsg = (id, text, type = 'error') => {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `msg ${type}`;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
};

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// ── Auth state ────────────────────────────────────────────────────────────────

const applyAuthState = () => {
  const token = getToken();
  const user  = JSON.parse(localStorage.getItem('user') || 'null');

  document.getElementById('section-login').classList.toggle('hidden', !!token);
  document.getElementById('section-record').classList.toggle('hidden', !token);
  document.getElementById('section-dashboard').classList.toggle('hidden', !token);
  document.getElementById('user-info').classList.toggle('hidden', !token);

  if (token && user) {
    document.getElementById('user-label').textContent = `${user.name} (${user.role})`;
  }
};

// ── Login ─────────────────────────────────────────────────────────────────────

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  await login();
});

const login = async () => {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const res  = await fetch(`${API}/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');

    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    showMsg('login-msg', 'Login successful', 'success');
    document.getElementById('login-form').reset();
    applyAuthState();
  } catch (err) {
    showMsg('login-msg', err.message);
  }
};

// ── Logout ────────────────────────────────────────────────────────────────────

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  document.getElementById('dashboard-summary').classList.add('hidden');
  applyAuthState();
};

// ── Create Record ─────────────────────────────────────────────────────────────

document.getElementById('record-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  await createRecord();
});

const createRecord = async () => {
  const token = getToken();
  if (!token) return showMsg('record-msg', 'Please log in first');

  const payload = {
    amount:   parseFloat(document.getElementById('record-amount').value),
    type:     document.getElementById('record-type').value,
    category: document.getElementById('record-category').value.trim(),
    notes:    document.getElementById('record-notes').value.trim(),
  };

  try {
    const res  = await fetch(`${API}/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to create record');

    showMsg('record-msg', 'Record added successfully', 'success');
    document.getElementById('record-form').reset();
  } catch (err) {
    showMsg('record-msg', err.message);
  }
};

// ── Dashboard ─────────────────────────────────────────────────────────────────

const loadDashboard = async () => {
  const token = getToken();
  if (!token) return showMsg('dashboard-msg', 'Please log in first');

  try {
    const res  = await fetch(`${API}/dashboard/summary`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to load dashboard');

    renderDashboard(json.data);
  } catch (err) {
    showMsg('dashboard-msg', err.message);
  }
};

const renderDashboard = ({ totalIncome, totalExpense, netBalance, recentTransactions }) => {
  document.getElementById('total-income').textContent  = fmt(totalIncome);
  document.getElementById('total-expense').textContent = fmt(totalExpense);

  const balanceEl = document.getElementById('net-balance');
  balanceEl.textContent = fmt(netBalance);
  balanceEl.style.color = netBalance >= 0 ? '#1565c0' : '#c62828';

  // Recent transactions table
  const tbody = document.getElementById('recent-tbody');
  tbody.innerHTML = '';

  if (!recentTransactions.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:#999">No transactions yet</td></tr>';
  } else {
    recentTransactions.forEach(({ date, type, category, amount, notes }) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${fmtDate(date)}</td>
        <td><span class="badge ${type}">${type}</span></td>
        <td>${category}</td>
        <td>${fmt(amount)}</td>
        <td>${notes || '—'}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  document.getElementById('dashboard-summary').classList.remove('hidden');
};

// ── Init ──────────────────────────────────────────────────────────────────────
applyAuthState();
