/**
 * FinTrack Pro – Storage Module
 * Handles all LocalStorage read/write operations
 */

const Storage = (() => {
  const KEYS = {
    TRANSACTIONS: 'fintrack_transactions',
    CATEGORIES: 'fintrack_categories',
    BUDGET: 'fintrack_budget',
    THEME: 'fintrack_theme',
  };

  // ── DEFAULT CATEGORIES ────────────────────────────────
  const DEFAULT_CATEGORIES = [
    // Expense
    { id: 'cat_food', name: 'Food & Dining', type: 'expense', icon: 'fa-solid fa-utensils', isDefault: true },
    { id: 'cat_transport', name: 'Transport', type: 'expense', icon: 'fa-solid fa-car', isDefault: true },
    { id: 'cat_shopping', name: 'Shopping', type: 'expense', icon: 'fa-solid fa-bag-shopping', isDefault: true },
    { id: 'cat_health', name: 'Health', type: 'expense', icon: 'fa-solid fa-heart-pulse', isDefault: true },
    { id: 'cat_entertainment', name: 'Entertainment', type: 'expense', icon: 'fa-solid fa-film', isDefault: true },
    { id: 'cat_utilities', name: 'Utilities', type: 'expense', icon: 'fa-solid fa-bolt', isDefault: true },
    { id: 'cat_education', name: 'Education', type: 'expense', icon: 'fa-solid fa-graduation-cap', isDefault: true },
    { id: 'cat_rent', name: 'Rent/Housing', type: 'expense', icon: 'fa-solid fa-house', isDefault: true },
    { id: 'cat_subscriptions', name: 'Subscriptions', type: 'expense', icon: 'fa-solid fa-repeat', isDefault: true },
    { id: 'cat_other_exp', name: 'Other Expense', type: 'expense', icon: 'fa-solid fa-circle-question', isDefault: true },
    // Income
    { id: 'cat_salary', name: 'Salary', type: 'income', icon: 'fa-solid fa-money-bill-wave', isDefault: true },
    { id: 'cat_freelance', name: 'Freelance', type: 'income', icon: 'fa-solid fa-laptop-code', isDefault: true },
    { id: 'cat_investment', name: 'Investment', type: 'income', icon: 'fa-solid fa-chart-line', isDefault: true },
    { id: 'cat_gift', name: 'Gift/Bonus', type: 'income', icon: 'fa-solid fa-gift', isDefault: true },
    { id: 'cat_other_inc', name: 'Other Income', type: 'income', icon: 'fa-solid fa-circle-dot', isDefault: true },
  ];

  // ── TRANSACTIONS ──────────────────────────────────────
  function getTransactions() {
    const raw = localStorage.getItem(KEYS.TRANSACTIONS);
    return raw ? JSON.parse(raw) : [];
  }

  function saveTransactions(transactions) {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }

  function addTransaction(tx) {
    const transactions = getTransactions();
    tx.id = 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    tx.createdAt = new Date().toISOString();
    transactions.unshift(tx);
    saveTransactions(transactions);
    return tx;
  }

  function updateTransaction(id, updates) {
    const transactions = getTransactions();
    const idx = transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      transactions[idx] = { ...transactions[idx], ...updates, updatedAt: new Date().toISOString() };
      saveTransactions(transactions);
      return transactions[idx];
    }
    return null;
  }

  function deleteTransaction(id) {
    const transactions = getTransactions();
    const filtered = transactions.filter(t => t.id !== id);
    saveTransactions(filtered);
  }

  function clearTransactions() {
    localStorage.removeItem(KEYS.TRANSACTIONS);
  }

  function getTransactionById(id) {
    return getTransactions().find(t => t.id === id) || null;
  }

  // ── CATEGORIES ────────────────────────────────────────
  function getCategories() {
    const raw = localStorage.getItem(KEYS.CATEGORIES);
    if (!raw) {
      saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(raw);
  }

  function saveCategories(cats) {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(cats));
  }

  function addCategory(cat) {
    const cats = getCategories();
    cat.id = 'cat_custom_' + Date.now();
    cat.isDefault = false;
    cats.push(cat);
    saveCategories(cats);
    return cat;
  }

  function deleteCategory(id) {
    const cats = getCategories();
    const filtered = cats.filter(c => c.id !== id);
    saveCategories(filtered);
  }

  function getCategoryById(id) {
    return getCategories().find(c => c.id === id) || null;
  }

  // ── BUDGET ────────────────────────────────────────────
  function getBudget() {
    const raw = localStorage.getItem(KEYS.BUDGET);
    return raw ? parseFloat(raw) : 0;
  }

  function saveBudget(amount) {
    localStorage.setItem(KEYS.BUDGET, amount.toString());
  }

  // ── THEME ─────────────────────────────────────────────
  function getTheme() {
    return localStorage.getItem(KEYS.THEME) || 'dark';
  }

  function saveTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme);
  }

  // ── SETTINGS & PREFERENCES ───────────────────────────
  function getPreferences() {
    const raw = localStorage.getItem('expensio_prefs');
    return raw ? JSON.parse(raw) : {
      currency: '₹',
      budget: 50000,
      budgetAlert: true,
      largeExpAlert: true
    };
  }

  function savePreferences(prefs) {
    localStorage.setItem('expensio_prefs', JSON.stringify(prefs));
  }

  // ── FULL CLEAR ────────────────────────────────────────
  function clearAll() {
    localStorage.removeItem(KEYS.TRANSACTIONS);
    // Keep categories, theme, and basic prefs but clear tx data
  }

  // ── EXPORT HELPERS ────────────────────────────────────
  function exportAsJSON() {
    const data = {
      exportedAt: new Date().toISOString(),
      transactions: getTransactions(),
      categories: getCategories(),
      budget: getBudget(),
    };
    return JSON.stringify(data, null, 2);
  }

  function exportAsCSV() {
    const txs = getTransactions();
    if (!txs.length) return '';
    const cats = getCategories();
    const catMap = {};
    cats.forEach(c => { catMap[c.id] = c.name; });

    const headers = ['Date', 'Type', 'Category', 'Amount', 'Notes', 'Created At'];
    const rows = txs.map(t => [
      t.date,
      t.type,
      catMap[t.category] || t.category,
      t.amount,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
      t.createdAt,
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  // ── PUBLIC API ────────────────────────────────────────
  return {
    getTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    clearTransactions,
    getTransactionById,
    getCategories,
    addCategory,
    deleteCategory,
    getCategoryById,
    getBudget,
    saveBudget,
    getTheme,
    saveTheme,
    clearAll,
    exportAsJSON,
    exportAsCSV,
    getPreferences,
    savePreferences,
    DEFAULT_CATEGORIES,
  };
})();
