/**
 * FinTrack Pro – UI Module (SaaS Edition)
 */

const UI = (() => {
  const els = {
    netBalance: document.getElementById('netBalance'),
    totalIncome: document.getElementById('totalIncome'),
    totalExpenses: document.getElementById('totalExpenses'),
    savingsRate: document.getElementById('savingsRate'),
    balanceTrend: document.getElementById('balanceTrend'),
    budgetAmount: document.getElementById('budgetAmount'),
    budgetSpent: document.getElementById('budgetSpent'),
    budgetProgressBar: document.getElementById('budgetProgressBar'),
    budgetPct: document.getElementById('budgetPct'),
    budgetAlert: document.getElementById('budgetAlert'),
    txTableBody: document.getElementById('txTableBody'),
    txEmpty: document.getElementById('txEmpty'),
    txCategorySelect: document.getElementById('txCategory'),
    loadingScreen: document.getElementById('loading-screen'),
    toastContainer: document.getElementById('toast-container')
  };

  const format = (num) => {
    const prefs = Storage.getPreferences();
    return (prefs.currency || '₹') + parseFloat(num).toLocaleString('en-IN', { minimumFractionDigits: 2 });
  };

  const showToast = (msg) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check text-success"></i> ${msg}`;
    els.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const updateSummary = (totals) => {
    els.netBalance.textContent = format(totals.balance);
    els.totalIncome.textContent = format(totals.income);
    els.totalExpenses.textContent = format(totals.expense);
    els.savingsRate.textContent = totals.savingsRate + '%';
    
    if (totals.balance > 0) {
      els.balanceTrend.innerHTML = '<i class="fa-solid fa-arrow-trend-up"></i> Positive trend';
      els.balanceTrend.className = 'stat-trend trend-up';
    } else if (totals.balance < 0) {
      els.balanceTrend.innerHTML = '<i class="fa-solid fa-arrow-trend-down"></i> Deficit this month';
      els.balanceTrend.className = 'stat-trend trend-down';
    } else {
      els.balanceTrend.innerHTML = '';
    }
  };

  const renderTransactions = (txs, categories) => {
    const catMap = Object.fromEntries(categories.map(c => [c.id, c]));
    
    if (txs.length === 0) {
      els.txEmpty.classList.remove('d-none');
      els.txTableBody.innerHTML = '';
      return;
    }
    
    els.txEmpty.classList.add('d-none');
    els.txTableBody.innerHTML = txs.slice(0, 10).map(t => {
      const cat = catMap[t.category] || { name: 'Other' };
      return `
        <tr>
          <td class="text-secondary small">${new Date(t.date).toLocaleDateString()}</td>
          <td class="fw-medium">${t.notes || 'No description'}</td>
          <td><span class="text-muted small">${cat.name}</span></td>
          <td><span class="badge badge-${t.type}">${t.type}</span></td>
          <td class="fw-bold ${t.type === 'income' ? 'text-success' : 'text-danger'}">
            ${t.type === 'income' ? '+' : '-'} ₹${parseFloat(t.amount).toLocaleString()}
          </td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline py-1 px-2 me-1 edit-tx" data-id="${t.id}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-sm btn-outline py-1 px-2 text-danger delete-tx" data-id="${t.id}"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>
      `;
    }).join('');
  };

  const renderCategoryOptions = (cats) => {
    els.txCategorySelect.innerHTML = cats.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  };

  const updateBudget = (budget, spent) => {
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    els.budgetAmount.textContent = format(budget);
    els.budgetSpent.textContent = format(spent);
    els.budgetProgressBar.style.width = Math.min(pct, 100) + '%';
    els.budgetPct.textContent = Math.round(pct) + '% used';
    
    if (pct >= 100 && budget > 0) {
      els.budgetProgressBar.style.backgroundColor = 'var(--danger)';
      els.budgetAlert.classList.remove('d-none');
    } else {
      els.budgetProgressBar.style.backgroundColor = 'var(--brand-primary)';
      els.budgetAlert.classList.add('d-none');
    }
  };

  const renderSettingsCategories = (cats) => {
    const tableBody = document.getElementById('settingsCatTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = cats.map(c => `
      <tr>
        <td class="fw-medium">${c.name}</td>
        <td><span class="badge badge-${c.type}">${c.type}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline text-danger border-0 py-0 delete-cat" data-id="${c.id}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </td>
      </tr>
    `).join('');
  };

  return { updateSummary, renderTransactions, renderCategoryOptions, updateBudget, showToast, renderSettingsCategories, els };
})();
