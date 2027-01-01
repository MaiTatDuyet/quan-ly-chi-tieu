(() => {
  'use strict';

  const STORAGE_KEYS = {
    API_URL: 'exp_api_url',
    PIN: 'exp_pin',
    DEMO: 'exp_demo_mode'
  };

  const state = {
    apiUrl: '',
    pin: '',
    isDemo: false,
    currentMonth: getCurrentMonthStr(), // YYYY-MM
    expenses: [],
    categories: [],
    charts: {
      category: null,
      daily: null
    }
  };

  // Dữ liệu mẫu cho chế độ Demo
  function getDemoData() {
    const today = getTodayStr();
    const ym = today.slice(0, 7);
    return {
      categories: [
        { name: 'Ăn uống', color: '#f97316', icon: '🍽️', keywords: ['cơm', 'phở', 'rau', 'thịt', 'cafe', 'trà sữa', 'chợ'] },
        { name: 'Di chuyển', color: '#3b82f6', icon: '🛵', keywords: ['xăng', 'gửi xe', 'grab', 'be', 'sửa xe'] },
        { name: 'Nhà cửa & Hóa đơn', color: '#8b5cf6', icon: '🏠', keywords: ['điện', 'nước', 'internet', 'tiền nhà', 'wifi'] },
        { name: 'Mua sắm', color: '#ec4899', icon: '🛍️', keywords: ['quần', 'áo', 'giày', 'shopee', 'lazada'] },
        { name: 'Sức khỏe', color: '#10b981', icon: '💊', keywords: ['thuốc', 'khám', 'vitamin', 'gym'] },
        { name: 'Giải trí', color: '#eab308', icon: '🎬', keywords: ['phim', 'netflix', 'du lịch', 'quà'] },
        { name: 'Khác', color: '#64748b', icon: '📦', keywords: ['khác'] }
      ],
      expenses: [
        { id: 'DEMO_1', date: today, timestamp: today + ' 08:15:00', item: 'Đổ xăng', amount: 100000, category: 'Di chuyển', source: 'Telegram', raw: 'xăng 100k, rau 20k' },
        { id: 'DEMO_2', date: today, timestamp: today + ' 08:15:00', item: 'Mua rau', amount: 20000, category: 'Ăn uống', source: 'Telegram', raw: 'xăng 100k, rau 20k' },
        { id: 'DEMO_3', date: today, timestamp: today + ' 12:10:00', item: 'Cơm trưa văn phòng', amount: 45000, category: 'Ăn uống', source: 'Telegram', raw: 'cơm trưa 45k' },
        { id: 'DEMO_4', date: ym + '-01', timestamp: ym + '-01 09:00:00', item: 'Tiền internet wifi', amount: 220000, category: 'Nhà cửa & Hóa đơn', source: 'Web', raw: 'Đóng cước tháng' },
        { id: 'DEMO_5', date: ym + '-01', timestamp: ym + '-01 18:30:00', item: 'Mua thuốc cảm', amount: 65000, category: 'Sức khỏe', source: 'Telegram', raw: 'thuốc cảm 65k' }
      ]
    };
  }

  // DOM Elements
  const el = {
    authScreen: document.getElementById('auth-screen'),
    authForm: document.getElementById('auth-form'),
    authApiUrl: document.getElementById('auth-api-url'),
    authPin: document.getElementById('auth-pin'),
    authError: document.getElementById('auth-error'),
    authSubmitBtn: document.getElementById('auth-submit-btn'),
    demoModeBtn: document.getElementById('demo-mode-btn'),

    appShell: document.getElementById('app-shell'),
    connectionBadge: document.getElementById('connection-badge'),
    prevMonthBtn: document.getElementById('prev-month-btn'),
    nextMonthBtn: document.getElementById('next-month-btn'),
    currentMonthLabel: document.getElementById('current-month-label'),
    refreshBtn: document.getElementById('refresh-btn'),
    addExpenseBtn: document.getElementById('add-expense-btn'),
    settingsBtn: document.getElementById('settings-btn'),
    lockBtn: document.getElementById('lock-btn'),

    navTabs: document.querySelectorAll('.nav-tab'),
    tabPanels: document.querySelectorAll('.tab-panel'),

    kpiMonthTotal: document.getElementById('kpi-month-total'),
    kpiMonthCount: document.getElementById('kpi-month-count'),
    kpiTodayTotal: document.getElementById('kpi-today-total'),
    kpiTodayCount: document.getElementById('kpi-today-count'),
    kpiDailyAvg: document.getElementById('kpi-daily-avg'),
    kpiTopCat: document.getElementById('kpi-top-cat'),
    kpiTopCatAmt: document.getElementById('kpi-top-cat-amt'),
    categoryLegendList: document.getElementById('category-legend-list'),
    recentTxList: document.getElementById('recent-tx-list'),
    viewAllTxBtn: document.getElementById('view-all-tx-btn'),

    txSearch: document.getElementById('tx-search'),
    txCategoryFilter: document.getElementById('tx-category-filter'),
    txSourceFilter: document.getElementById('tx-source-filter'),
    txFilterCount: document.getElementById('tx-filter-count'),
    txFilterTotal: document.getElementById('tx-filter-total'),
    txTableBody: document.getElementById('tx-table-body'),

    categoriesGrid: document.getElementById('categories-grid'),
    addCategoryBtn: document.getElementById('add-category-btn'),

    expenseModal: document.getElementById('expense-modal'),
    expenseModalTitle: document.getElementById('expense-modal-title'),
    expenseForm: document.getElementById('expense-form'),
    expId: document.getElementById('exp-id'),
    expItem: document.getElementById('exp-item'),
    expAmount: document.getElementById('exp-amount'),
    expDate: document.getElementById('exp-date'),
    expCategory: document.getElementById('exp-category'),
    expNote: document.getElementById('exp-note'),

    categoryModal: document.getElementById('category-modal'),
    categoryModalTitle: document.getElementById('category-modal-title'),
    categoryForm: document.getElementById('category-form'),
    catIndex: document.getElementById('cat-index'),
    catName: document.getElementById('cat-name'),
    catIcon: document.getElementById('cat-icon'),
    catColor: document.getElementById('cat-color'),
    catKeywords: document.getElementById('cat-keywords'),

    settingsModal: document.getElementById('settings-modal'),
    settingsApiUrl: document.getElementById('settings-api-url'),
    saveSettingsBtn: document.getElementById('save-settings-btn'),
    logoutBtn: document.getElementById('logout-btn'),

    toastContainer: document.getElementById('toast-container')
  };

  // ==================== KHỞI TẠO ====================

  function init() {
    bindEvents();

    const savedUrl = localStorage.getItem(STORAGE_KEYS.API_URL) || (window.APP_CONFIG && window.APP_CONFIG.DEFAULT_API_URL) || '';
    const savedPin = localStorage.getItem(STORAGE_KEYS.PIN) || '';
    const savedDemo = localStorage.getItem(STORAGE_KEYS.DEMO) === 'true';

    if (savedUrl) el.authApiUrl.value = savedUrl;

    if (savedDemo) {
      enterDemoMode();
    } else if (savedUrl && savedPin) {
      state.apiUrl = savedUrl;
      state.pin = savedPin;
      loadFromServer(true);
    }
  }

  function bindEvents() {
    el.authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      el.authError.classList.add('hidden');
      const url = el.authApiUrl.value.trim();
      const pin = el.authPin.value.trim();
      if (!url || !pin) return;

      state.apiUrl = url;
      state.pin = pin;
      state.isDemo = false;

      el.authSubmitBtn.disabled = true;
      el.authSubmitBtn.textContent = 'Đang kết nối...';

      const ok = await loadFromServer(false);
      el.authSubmitBtn.disabled = false;
      el.authSubmitBtn.textContent = 'Mở khóa & Đồng bộ';

      if (ok) {
        localStorage.setItem(STORAGE_KEYS.API_URL, url);
        localStorage.setItem(STORAGE_KEYS.PIN, pin);
        localStorage.removeItem(STORAGE_KEYS.DEMO);
      }
    });

    el.demoModeBtn.addEventListener('click', () => {
      localStorage.setItem(STORAGE_KEYS.DEMO, 'true');
      enterDemoMode();
    });

    el.prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
    el.nextMonthBtn.addEventListener('click', () => shiftMonth(1));
    el.refreshBtn.addEventListener('click', () => {
      if (state.isDemo) {
        showToast('Đang ở chế độ Demo', 'success');
      } else {
        loadFromServer(false);
      }
    });

    el.navTabs.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    el.viewAllTxBtn.addEventListener('click', () => switchTab('transactions'));

    el.addExpenseBtn.addEventListener('click', () => openExpenseModal());
    el.addCategoryBtn.addEventListener('click', () => openCategoryModal());

    el.settingsBtn.addEventListener('click', () => {
      el.settingsApiUrl.value = state.apiUrl;
      openModal('settings-modal');
    });

    el.lockBtn.addEventListener('click', lockApp);
    el.logoutBtn.addEventListener('click', () => {
      closeModal('settings-modal');
      localStorage.removeItem(STORAGE_KEYS.PIN);
      localStorage.removeItem(STORAGE_KEYS.DEMO);
      lockApp();
    });

    el.saveSettingsBtn.addEventListener('click', async () => {
      const newUrl = el.settingsApiUrl.value.trim();
      if (!newUrl) return showToast('URL không được để trống', 'error');
      state.apiUrl = newUrl;
      state.isDemo = false;
      localStorage.setItem(STORAGE_KEYS.API_URL, newUrl);
      localStorage.removeItem(STORAGE_KEYS.DEMO);
      closeModal('settings-modal');
      await loadFromServer(false);
    });

    // Đóng modal
    document.querySelectorAll('.modal-close').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    // Bộ lọc bảng giao dịch
    el.txSearch.addEventListener('input', renderTransactionsTable);
    el.txCategoryFilter.addEventListener('change', renderTransactionsTable);
    el.txSourceFilter.addEventListener('change', renderTransactionsTable);

    // Tự gợi ý danh mục khi gõ tên món chi
    el.expItem.addEventListener('input', () => {
      if (el.expId.value) return; // Chỉ gợi ý khi thêm mới
      const detected = detectCategoryClient(el.expItem.value);
      if (detected) el.expCategory.value = detected;
    });

    el.expenseForm.addEventListener('submit', handleSaveExpense);
    el.categoryForm.addEventListener('submit', handleSaveCategory);
  }

  // ==================== API & DỮ LIỆU ====================

  function enterDemoMode() {
    state.isDemo = true;
    const demo = getDemoData();
    state.categories = demo.categories;
    state.expenses = demo.expenses;
    el.connectionBadge.textContent = 'Chế độ Demo';
    el.connectionBadge.className = 'badge badge-demo';
    showApp();
    renderAll();
  }

  async function loadFromServer(silent) {
    try {
      const url = `${state.apiUrl}?action=getData&pin=${encodeURIComponent(state.pin)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data.ok) {
        throw new Error(data.error || 'Không thể tải dữ liệu');
      }

      state.expenses = data.expenses || [];
      state.categories = data.categories || [];
      el.connectionBadge.textContent = 'Đã kết nối Sheet';
      el.connectionBadge.className = 'badge badge-live';

      showApp();
      renderAll();
      if (!silent) showToast('Đã đồng bộ với Google Sheet', 'success');
      return true;
    } catch (err) {
      if (!el.authScreen.classList.contains('hidden')) {
        el.authError.textContent = 'Lỗi kết nối: ' + err.message;
        el.authError.classList.remove('hidden');
      } else {
        showToast('Lỗi đồng bộ: ' + err.message, 'error');
      }
      return false;
    }
  }

  async function postToServer(payload) {
    const res = await fetch(state.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...payload, pin: state.pin })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Thao tác thất bại');
    return data;
  }

  function showApp() {
    el.authScreen.classList.add('hidden');
    el.appShell.classList.remove('hidden');
  }

  function lockApp() {
    el.appShell.classList.add('hidden');
    el.authScreen.classList.remove('hidden');
    el.authPin.value = '';
    el.authError.classList.add('hidden');
  }

  // ==================== RENDER GIAO DIỆN ====================

  function renderAll() {
    updateMonthLabel();
    populateCategorySelects();
    renderDashboard();
    renderTransactionsTable();
    renderCategories();
  }

  function getMonthExpenses() {
    return state.expenses.filter((x) => String(x.date || '').startsWith(state.currentMonth));
  }

  function getCategoryMeta(catName) {
    return (
      state.categories.find((c) => c.name === catName) || {
        name: catName || 'Khác',
        color: '#64748b',
        icon: '📦',
        keywords: []
      }
    );
  }

  function renderDashboard() {
    const monthItems = getMonthExpenses();
    const todayStr = getTodayStr();
    const todayItems = state.expenses.filter((x) => x.date === todayStr);

    const monthTotal = monthItems.reduce((s, x) => s + Number(x.amount || 0), 0);
    const todayTotal = todayItems.reduce((s, x) => s + Number(x.amount || 0), 0);

    const uniqueDays = new Set(monthItems.map((x) => x.date)).size;
    const dailyAvg = uniqueDays > 0 ? Math.round(monthTotal / uniqueDays) : 0;

    // Nhóm theo danh mục
    const byCat = {};
    monthItems.forEach((x) => {
      const cat = x.category || 'Khác';
      byCat[cat] = (byCat[cat] || 0) + Number(x.amount || 0);
    });
    const sortedCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

    el.kpiMonthTotal.textContent = formatMoney(monthTotal);
    el.kpiMonthCount.textContent = `${monthItems.length} giao dịch`;
    el.kpiTodayTotal.textContent = formatMoney(todayTotal);
    el.kpiTodayCount.textContent = `${todayItems.length} giao dịch`;
    el.kpiDailyAvg.textContent = formatMoney(dailyAvg);

    if (sortedCats.length > 0) {
      const [topName, topAmt] = sortedCats[0];
      const meta = getCategoryMeta(topName);
      el.kpiTopCat.textContent = `${meta.icon} ${topName}`;
      el.kpiTopCatAmt.textContent = formatMoney(topAmt);
    } else {
      el.kpiTopCat.textContent = '—';
      el.kpiTopCatAmt.textContent = '0đ';
    }

    renderCategoryChart(sortedCats, monthTotal);
    renderDailyChart(monthItems);
    renderRecentList(monthItems);
  }

  function renderCategoryChart(sortedCats, monthTotal) {
    const ctx = document.getElementById('category-chart');
    if (state.charts.category) state.charts.category.destroy();

    if (sortedCats.length === 0) {
      el.categoryLegendList.innerHTML = '<div class="empty-state">Chưa có dữ liệu tháng này</div>';
      state.charts.category = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: ['Trống'], datasets: [{ data: [1], backgroundColor: ['#e2e8f0'] }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } } }
      });
      return;
    }

    const labels = sortedCats.map(([name]) => name);
    const values = sortedCats.map(([, amt]) => amt);
    const colors = sortedCats.map(([name]) => getCategoryMeta(name).color);

    state.charts.category = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#ffffff' }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.label}: ${formatMoney(c.raw)}`
            }
          }
        }
      }
    });

    el.categoryLegendList.innerHTML = sortedCats
      .map(([name, amt]) => {
        const meta = getCategoryMeta(name);
        const pct = monthTotal > 0 ? Math.round((amt / monthTotal) * 100) : 0;
        return `
          <div class="cat-row">
            <div class="cat-row-left">
              <span class="cat-dot" style="background:${escapeHtml(meta.color)}"></span>
              <span>${escapeHtml(meta.icon)} ${escapeHtml(name)} (${pct}%)</span>
            </div>
            <span class="cat-row-amt">${formatMoney(amt)}</span>
          </div>
        `;
      })
      .join('');
  }

  function renderDailyChart(monthItems) {
    const ctx = document.getElementById('daily-chart');
    if (state.charts.daily) state.charts.daily.destroy();

    const [y, m] = state.currentMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const dailyTotals = Array(daysInMonth).fill(0);

    monthItems.forEach((x) => {
      const day = parseInt(String(x.date || '').slice(8, 10), 10);
      if (day >= 1 && day <= daysInMonth) {
        dailyTotals[day - 1] += Number(x.amount || 0);
      }
    });

    state.charts.daily = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Array.from({ length: daysInMonth }, (_, i) => String(i + 1)),
        datasets: [
          {
            label: 'Chi tiêu',
            data: dailyTotals,
            backgroundColor: '#3b82f6',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `Ngày ${items[0].label}/${m}/${y}`,
              label: (c) => ` ${formatMoney(c.raw)}`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => (v >= 1000000 ? v / 1000000 + 'tr' : v >= 1000 ? v / 1000 + 'k' : v)
            }
          }
        }
      }
    });
  }

  function renderRecentList(monthItems) {
    const recent = monthItems.slice(0, 6);
    if (recent.length === 0) {
      el.recentTxList.innerHTML = '<div class="empty-state">Chưa có giao dịch nào trong tháng này. Hãy nhắn cho Telegram Bot hoặc bấm "+ Thêm chi".</div>';
      return;
    }

    el.recentTxList.innerHTML = recent
      .map((tx) => {
        const meta = getCategoryMeta(tx.category);
        return `
          <div class="tx-item">
            <div class="tx-item-left">
              <div class="tx-icon">${escapeHtml(meta.icon)}</div>
              <div>
                <div class="tx-title">${escapeHtml(tx.item)}</div>
                <div class="tx-meta">${formatDateVN(tx.date)} • ${escapeHtml(tx.category)} • ${escapeHtml(tx.source)}</div>
              </div>
            </div>
            <div class="tx-amount">-${formatMoney(tx.amount)}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderTransactionsTable() {
    const search = el.txSearch.value.trim().toLowerCase();
    const catFilter = el.txCategoryFilter.value;
    const srcFilter = el.txSourceFilter.value;

    const filtered = getMonthExpenses().filter((tx) => {
      if (catFilter && tx.category !== catFilter) return false;
      if (srcFilter && tx.source !== srcFilter) return false;
      if (search) {
        const hay = `${tx.item} ${tx.raw} ${tx.category}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const total = filtered.reduce((s, x) => s + Number(x.amount || 0), 0);
    el.txFilterCount.textContent = `${filtered.length} giao dịch`;
    el.txFilterTotal.textContent = `Tổng: ${formatMoney(total)}`;

    if (filtered.length === 0) {
      el.txTableBody.innerHTML = '<tr><td colspan="6" class="empty-state">Không có giao dịch phù hợp.</td></tr>';
      return;
    }

    el.txTableBody.innerHTML = filtered
      .map((tx) => {
        const meta = getCategoryMeta(tx.category);
        const srcClass = tx.source === 'Web' ? 'source-tag web' : 'source-tag';
        return `
          <tr>
            <td>${formatDateVN(tx.date)}</td>
            <td>
              <strong>${escapeHtml(tx.item)}</strong>
              ${tx.raw && tx.raw !== tx.item ? `<div class="tx-meta">${escapeHtml(tx.raw)}</div>` : ''}
            </td>
            <td><span class="cat-pill">${escapeHtml(meta.icon)} ${escapeHtml(tx.category)}</span></td>
            <td><span class="${srcClass}">${escapeHtml(tx.source)}</span></td>
            <td class="text-right"><strong>${formatMoney(tx.amount)}</strong></td>
            <td class="text-right">
              <button type="button" class="icon-btn" onclick="window.__appActions.editTx('${escapeHtml(tx.id)}')" title="Sửa">✏️</button>
              <button type="button" class="icon-btn" onclick="window.__appActions.deleteTx('${escapeHtml(tx.id)}')" title="Xóa">🗑️</button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderCategories() {
    if (state.categories.length === 0) {
      el.categoriesGrid.innerHTML = '<div class="empty-state">Chưa có danh mục nào.</div>';
      return;
    }

    el.categoriesGrid.innerHTML = state.categories
      .map((cat, idx) => {
        const kws = (cat.keywords || [])
          .map((k) => `<span class="kw-chip">${escapeHtml(k)}</span>`)
          .join('');
        return `
          <div class="cat-card">
            <div>
              <div class="cat-card-header">
                <div class="cat-card-title">
                  <span class="cat-dot" style="background:${escapeHtml(cat.color)}"></span>
                  <span>${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}</span>
                </div>
                <div>
                  <button type="button" class="icon-btn" onclick="window.__appActions.editCat(${idx})" title="Sửa">✏️</button>
                  <button type="button" class="icon-btn" onclick="window.__appActions.deleteCat(${idx})" title="Xóa">🗑️</button>
                </div>
              </div>
              <div class="kw-list" style="margin-top:10px;">
                ${kws || '<span class="tx-meta">Chưa có từ khóa</span>'}
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function populateCategorySelects() {
    const optionsHtml = state.categories
      .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`)
      .join('');

    el.expCategory.innerHTML = optionsHtml || '<option value="Khác">📦 Khác</option>';
    el.txCategoryFilter.innerHTML = '<option value="">Tất cả danh mục</option>' + optionsHtml;
  }

  // ==================== THAO TÁC CRUD ====================

  function openExpenseModal(txId = null) {
    if (txId) {
      const tx = state.expenses.find((x) => x.id === txId);
      if (!tx) return;
      el.expenseModalTitle.textContent = 'Sửa khoản chi';
      el.expId.value = tx.id;
      el.expItem.value = tx.item;
      el.expAmount.value = tx.amount;
      el.expDate.value = tx.date;
      el.expCategory.value = tx.category;
      el.expNote.value = tx.raw || '';
    } else {
      el.expenseModalTitle.textContent = 'Thêm khoản chi';
      el.expId.value = '';
      el.expItem.value = '';
      el.expAmount.value = '';
      el.expDate.value = getTodayStr();
      el.expCategory.value = state.categories[0] ? state.categories[0].name : 'Khác';
      el.expNote.value = '';
    }
    openModal('expense-modal');
  }

  async function handleSaveExpense(e) {
    e.preventDefault();
    const id = el.expId.value;
    const payloadData = {
      id,
      item: el.expItem.value.trim(),
      amount: Number(el.expAmount.value) || 0,
      date: el.expDate.value,
      category: el.expCategory.value,
      raw: el.expNote.value.trim()
    };

    if (!payloadData.item || payloadData.amount <= 0) {
      return showToast('Vui lòng nhập tên món và số tiền hợp lệ', 'error');
    }

    if (state.isDemo) {
      if (id) {
        const idx = state.expenses.findIndex((x) => x.id === id);
        if (idx !== -1) state.expenses[idx] = { ...state.expenses[idx], ...payloadData };
      } else {
        state.expenses.unshift({
          ...payloadData,
          id: 'DEMO_' + Date.now(),
          timestamp: payloadData.date + ' 12:00:00',
          source: 'Web'
        });
      }
      closeModal('expense-modal');
      renderAll();
      showToast('Đã lưu (Demo)', 'success');
      return;
    }

    try {
      if (id) {
        await postToServer({ action: 'updateExpense', data: payloadData });
        const idx = state.expenses.findIndex((x) => x.id === id);
        if (idx !== -1) state.expenses[idx] = { ...state.expenses[idx], ...payloadData };
      } else {
        const res = await postToServer({ action: 'addExpense', data: payloadData });
        state.expenses.unshift(res.item);
      }
      closeModal('expense-modal');
      renderAll();
      showToast('Đã đồng bộ lên Google Sheet', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteExpense(id) {
    if (!confirm('Bạn chắc chắn muốn xóa giao dịch này?')) return;

    if (state.isDemo) {
      state.expenses = state.expenses.filter((x) => x.id !== id);
      renderAll();
      return showToast('Đã xóa (Demo)', 'success');
    }

    try {
      await postToServer({ action: 'deleteExpense', id });
      state.expenses = state.expenses.filter((x) => x.id !== id);
      renderAll();
      showToast('Đã xóa khỏi Google Sheet', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function openCategoryModal(idx = null) {
    if (idx !== null && state.categories[idx]) {
      const cat = state.categories[idx];
      el.categoryModalTitle.textContent = 'Sửa danh mục';
      el.catIndex.value = String(idx);
      el.catName.value = cat.name;
      el.catIcon.value = cat.icon;
      el.catColor.value = cat.color || '#3b82f6';
      el.catKeywords.value = (cat.keywords || []).join(', ');
    } else {
      el.categoryModalTitle.textContent = 'Thêm danh mục mới';
      el.catIndex.value = '';
      el.catName.value = '';
      el.catIcon.value = '📌';
      el.catColor.value = '#3b82f6';
      el.catKeywords.value = '';
    }
    openModal('category-modal');
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    const idxStr = el.catIndex.value;
    const catObj = {
      name: el.catName.value.trim(),
      icon: el.catIcon.value.trim() || '📌',
      color: el.catColor.value || '#3b82f6',
      keywords: el.catKeywords.value
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    };

    const nextCats = [...state.categories];
    if (idxStr !== '') {
      nextCats[Number(idxStr)] = catObj;
    } else {
      nextCats.push(catObj);
    }

    if (state.isDemo) {
      state.categories = nextCats;
      closeModal('category-modal');
      renderAll();
      return showToast('Đã lưu danh mục (Demo)', 'success');
    }

    try {
      const res = await postToServer({ action: 'saveCategories', categories: nextCats });
      state.categories = res.categories || nextCats;
      closeModal('category-modal');
      renderAll();
      showToast('Đã cập nhật danh mục lên Google Sheet', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteCategory(idx) {
    const cat = state.categories[idx];
    if (!cat) return;
    if (!confirm(`Xóa danh mục "${cat.name}"?`)) return;

    const nextCats = state.categories.filter((_, i) => i !== idx);
    if (state.isDemo) {
      state.categories = nextCats;
      renderAll();
      return showToast('Đã xóa danh mục (Demo)', 'success');
    }

    try {
      const res = await postToServer({ action: 'saveCategories', categories: nextCats });
      state.categories = res.categories || nextCats;
      renderAll();
      showToast('Đã cập nhật danh mục', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ==================== TIỆN ÍCH ====================

  function detectCategoryClient(itemName) {
    const norm = String(itemName || '').toLowerCase().trim();
    if (!norm) return null;
    let best = null;
    let maxLen = 0;
    state.categories.forEach((cat) => {
      if (cat.name === 'Khác') return;
      (cat.keywords || []).forEach((kw) => {
        const k = kw.toLowerCase().trim();
        if (k && norm.includes(k) && k.length > maxLen) {
          maxLen = k.length;
          best = cat.name;
        }
      });
    });
    return best;
  }

  function switchTab(tabName) {
    el.navTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tabName));
    el.tabPanels.forEach((p) => p.classList.toggle('active', p.id === `tab-${tabName}`));
  }

  function shiftMonth(delta) {
    const [y, m] = state.currentMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    const ny = d.getFullYear();
    const nm = String(d.getMonth() + 1).padStart(2, '0');
    state.currentMonth = `${ny}-${nm}`;
    renderAll();
  }

  function updateMonthLabel() {
    const [y, m] = state.currentMonth.split('-');
    el.currentMonthLabel.textContent = `Tháng ${m}/${y}`;
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function showToast(msg, type = '') {
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = msg;
    el.toastContainer.appendChild(div);
    setTimeout(() => div.remove(), 3200);
  }

  function getTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getCurrentMonthStr() {
    return getTodayStr().slice(0, 7);
  }

  function formatMoney(val) {
    return Number(val || 0).toLocaleString('vi-VN') + 'đ';
  }

  function formatDateVN(yyyyMmDd) {
    const parts = String(yyyyMmDd || '').split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : yyyyMmDd;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Expose actions for inline table buttons
  window.__appActions = {
    editTx: (id) => openExpenseModal(id),
    deleteTx: (id) => deleteExpense(id),
    editCat: (idx) => openCategoryModal(idx),
    deleteCat: (idx) => deleteCategory(idx)
  };

  init();
})();
