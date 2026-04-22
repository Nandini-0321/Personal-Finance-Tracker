/**
 * Expensio – Charts Module (V5 - Professional Polish)
 */

const Charts = (() => {
  let barChartInstance = null;
  let donutChartInstance = null;

  const initDefaults = () => {
    const style = getComputedStyle(document.body);
    const getVar = (name) => style.getPropertyValue(name).trim();

    // Chart.js Global Defaults
    Chart.defaults.font.family = "'Inter', sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = getVar('--text-muted') || '#6B7280';
    
    Chart.defaults.plugins.legend.display = false;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.backgroundColor = getVar('--text-main') || '#111827';
    Chart.defaults.plugins.tooltip.titleColor = getVar('--bg-main') || '#F9FAFB';
    Chart.defaults.plugins.tooltip.bodyColor = getVar('--text-muted') || '#94A3B8';
    Chart.defaults.plugins.tooltip.cornerRadius = 6;
  };

  const renderBarChart = (transactions, months = 6) => {
    const canvas = document.getElementById('barChart');
    if (!canvas) return;

    if (barChartInstance) barChartInstance.destroy();

    const labels = [];
    const incomeData = [];
    const expenseData = [];

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleString('default', { month: 'short' });
      const year = d.getFullYear();
      const month = d.getMonth();

      const monthTxs = transactions.filter(t => {
        const td = new Date(t.date);
        return td.getFullYear() === year && td.getMonth() === month;
      });

      const inc = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
      const exp = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);

      labels.push(label);
      incomeData.push(inc);
      expenseData.push(exp);
    }

    barChartInstance = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            borderColor: '#16A34A',
            backgroundColor: 'rgba(22, 163, 74, 0.05)',
            fill: true,
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4
          },
          {
            label: 'Expense',
            data: expenseData,
            borderColor: '#DC2626',
            backgroundColor: 'rgba(220, 38, 38, 0.05)',
            fill: true,
            borderWidth: 2,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { 
            grid: { display: false },
            ticks: { color: '#6B7280' }
          },
          y: { 
            grid: { color: 'rgba(0, 0, 0, 0.05)', drawBorder: false },
            border: { display: false },
            ticks: { 
              color: '#6B7280',
              callback: (v) => '₹' + (v >= 1000 ? (v / 1000) + 'k' : v)
            }
          }
        },
        plugins: {
            legend: { display: false }
        }
      }
    });
  };

  const renderDonutChart = (transactions, categories) => {
    const canvas = document.getElementById('donutChart');
    if (!canvas) return;

    if (donutChartInstance) donutChartInstance.destroy();

    const expenses = transactions.filter(t => t.type === 'expense');
    const catMap = Object.fromEntries(categories.map(c => [c.id, c.name]));
    
    const dataMap = {};
    expenses.forEach(t => {
      const name = catMap[t.category] || 'Other';
      dataMap[name] = (dataMap[name] || 0) + parseFloat(t.amount);
    });

    const labels = Object.keys(dataMap);
    const data = Object.values(dataMap);
    const colors = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

    donutChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderWidth: 0,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
          legend: { display: true, position: 'bottom', labels: { usePointStyle: true, padding: 20 } }
        }
      }
    });
  };

  return { initDefaults, renderBarChart, renderDonutChart };
})();
