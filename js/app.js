/**
 * FinTrack Pro – App Orchestration (SaaS Edition)
 */

const App = (() => {
  let state = {
    transactions: [],
    categories: [],
    budget: 0,
    theme: 'light'
  };

  const init = () => {
    state.budget = Storage.getPreferences().budget;
    state.theme = Storage.getTheme();

    document.body.classList.toggle('dark', state.theme === 'dark');
    document.getElementById('themeSwitch').checked = state.theme === 'dark';
    
    // Init Preference Fields
    initPreferenceFields();

    updateThemeIcon();

    Charts.initDefaults();
    bindEvents();
    updateDashboard();

    // Hide loader
    setTimeout(() => {
      document.getElementById('loading-screen').style.opacity = '0';
      setTimeout(() => document.getElementById('loading-screen').style.display = 'none', 300);
    }, 600);
  };

  const updateDashboard = () => {
    state.transactions = Storage.getTransactions();
    state.categories = Storage.getCategories();
    state.budget = Storage.getPreferences().budget;

    const income = state.transactions.filter(t => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
    const expense = state.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);
    const balance = income - expense;
    const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0;

    UI.updateSummary({ income, expense, balance, savingsRate: Math.max(0, savingsRate) });
    UI.updateBudget(state.budget, expense);
    UI.renderTransactions(state.transactions, state.categories);
    UI.renderCategoryOptions(state.categories);
    UI.renderSettingsCategories(state.categories);
    renderAllTransactions();

    // Re-render charts
    Charts.renderBarChart(state.transactions, parseInt(document.getElementById('barChartPeriod').value));
    Charts.renderDonutChart(state.transactions, state.categories);
  };

  const bindEvents = () => {
    // Theme Switch in Settings
    document.getElementById('themeSwitch').addEventListener('change', (e) => {
      state.theme = e.target.checked ? 'dark' : 'light';
      document.body.classList.toggle('dark', state.theme === 'dark');
      Storage.saveTheme(state.theme);
      updateThemeIcon();
      Charts.initDefaults(); 
      updateDashboard();
    });

    // Theme Toggle in Sidebar
    document.getElementById('themeToggle').addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      document.body.classList.toggle('dark', state.theme === 'dark');
      document.getElementById('themeSwitch').checked = state.theme === 'dark';
      Storage.saveTheme(state.theme);
      updateThemeIcon();
      
      // Re-render charts to update grid colors
      Charts.initDefaults(); 
      updateDashboard();
    });

    // Save Transaction
    document.getElementById('saveTxBtn').addEventListener('click', () => {
      const amount = document.getElementById('txAmount').value;
      const date = document.getElementById('txDate').value;
      const type = document.getElementById('txType').value;
      const category = document.getElementById('txCategory').value;
      const notes = document.getElementById('txNotes').value;
      const id = document.getElementById('editTxId').value;

      if (!amount || !date) return alert('Please fill all required fields.');

      const data = { amount, date, type, category, notes };

      if (id) {
        Storage.updateTransaction(id, data);
        UI.showToast('Transaction updated');
      } else {
        Storage.addTransaction(data);
        
        // Check for alerts
        const prefs = Storage.getPreferences();
        const txs = Storage.getTransactions();
        const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);
        
        if (prefs.budgetAlert && expense > prefs.budget) {
          UI.showToast('Budget exceeded! Low balance.', 'warning');
        }
        if (prefs.largeExpAlert && data.amount > 10000 && data.type === 'expense') {
          UI.showToast('Large expense detected!', 'warning');
        } else if (!id) {
          UI.showToast('Transaction added');
        }
      }

      bootstrap.Modal.getInstance(document.getElementById('addTransactionModal')).hide();
      state.transactions = Storage.getTransactions();
      updateDashboard();
      document.getElementById('transactionForm').reset();
      document.getElementById('editTxId').value = '';
    });

    // Table Actions
    UI.els.txTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-tx');
      const deleteBtn = e.target.closest('.delete-tx');

      if (editBtn) {
        const tx = Storage.getTransactionById(editBtn.dataset.id);
        document.getElementById('editTxId').value = tx.id;
        document.getElementById('txAmount').value = tx.amount;
        document.getElementById('txDate').value = tx.date;
        document.getElementById('txType').value = tx.type;
        document.getElementById('txCategory').value = tx.category;
        document.getElementById('txNotes').value = tx.notes;
        document.getElementById('txModalTitle').textContent = 'Edit Transaction';
        new bootstrap.Modal(document.getElementById('addTransactionModal')).show();
      }

      if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        const modal = new bootstrap.Modal(document.getElementById('deleteModal'));
        document.getElementById('confirmDeleteBtn').onclick = () => {
          Storage.deleteTransaction(id);
          state.transactions = Storage.getTransactions();
          updateDashboard();
          modal.hide();
          UI.showToast('Transaction removed');
        };
        modal.show();
      }
    });

    // Period Change
    document.getElementById('barChartPeriod').addEventListener('change', updateDashboard);

    // Quick Budget Save (from Modal)
    document.getElementById('saveBudgetBtn').addEventListener('click', () => {
        const val = parseFloat(document.getElementById('budgetInput').value) || 0;
        const prefs = Storage.getPreferences();
        prefs.budget = val;
        Storage.savePreferences(prefs);
        bootstrap.Modal.getInstance(document.getElementById('budgetModal')).hide();
        UI.showToast('Monthly goal updated');
        updateDashboard();
    });

    // Save Preferences
    document.getElementById('savePreferencesBtn').addEventListener('click', () => {
      const prefs = {
        currency: document.getElementById('prefCurrency').value,
        budget: parseFloat(document.getElementById('prefBudget').value) || 0,
        budgetAlert: document.getElementById('prefBudgetAlert').checked,
        largeExpAlert: document.getElementById('prefLargeExpAlert').checked
      };
      Storage.savePreferences(prefs);
      state.budget = prefs.budget;
      UI.showToast('Preferences saved successfully');
      updateDashboard();
    });

    // Category Management in Settings
    document.getElementById('addCatBtn').addEventListener('click', () => {
      const name = document.getElementById('newCatName').value.trim();
      const type = document.getElementById('newCatType').value;
      if (name) {
        Storage.addCategory({ name, type, icon: 'fa-solid fa-tag' });
        state.categories = Storage.getCategories();
        updateDashboard();
        document.getElementById('newCatName').value = '';
        UI.showToast('Category added');
      }
    });

    document.getElementById('settingsCatTableBody').addEventListener('click', (e) => {
      const btn = e.target.closest('.delete-cat');
      if (btn) {
        Storage.deleteCategory(btn.dataset.id);
        state.categories = Storage.getCategories();
        updateDashboard();
        UI.showToast('Category deleted');
      }
    });
  };

  const initPreferenceFields = () => {
    const prefs = Storage.getPreferences();
    document.getElementById('prefCurrency').value = prefs.currency;
    document.getElementById('prefBudget').value = prefs.budget;
    document.getElementById('prefBudgetAlert').checked = prefs.budgetAlert;
    document.getElementById('prefLargeExpAlert').checked = prefs.largeExpAlert;
  };

  const switchSection = (sectionId) => {
    // 1. Hide all sections
    const sections = document.querySelectorAll('main section');
    sections.forEach(s => s.classList.add('d-none'));

    // 2. Show target section
    const target = document.getElementById(sectionId);
    if (target) {
      target.classList.remove('d-none');
      target.style.opacity = '0';
      setTimeout(() => target.style.opacity = '1', 10);
    }

    // 3. Update Sidebar Active State
    const links = document.querySelectorAll('.sidebar .nav-link');
    links.forEach(l => l.classList.remove('active'));
    
    // Find matching link
    const activeLink = document.querySelector(`.sidebar .nav-link[onclick*="${sectionId}"]`);
    if (activeLink) activeLink.classList.add('active');

    // 4. Update specific UI components for the section
    if (sectionId === 'transactions-view') {
        renderAllTransactions();
    } else if (sectionId === 'analytics-view') {
        Charts.renderBarChart(state.transactions, parseInt(document.getElementById('barChartPeriod').value));
        Charts.renderDonutChart(state.transactions, state.categories);
    }
  };

  const renderAllTransactions = () => {
    const allTableBody = document.getElementById('allTxTableBody');
    if (!allTableBody) return;
    
    const catMap = Object.fromEntries(state.categories.map(c => [c.id, c]));
    
    allTableBody.innerHTML = state.transactions.map(t => {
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

  const updateThemeIcon = () => {
    const icon = document.getElementById('themeIcon');
    icon.className = state.theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  };

  return { init, switchSection };
})();

document.addEventListener('DOMContentLoaded', App.init);
