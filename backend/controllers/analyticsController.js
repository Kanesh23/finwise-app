// ============================================
// Analytics Controller: Charts & Reports
// ============================================
const pool = require('../config/db');

// GET /api/analytics/expense-by-category
exports.expenseByCategory = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT category, SUM(amount) AS total FROM transactions
       WHERE user_id = ? AND type = 'expense' GROUP BY category ORDER BY total DESC`,
      [userId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching expense breakdown.' });
  }
};

// GET /api/analytics/monthly-income-expense
exports.monthlyIncomeExpense = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(transaction_date, '%Y-%m') AS month, type, SUM(amount) AS total
       FROM transactions WHERE user_id = ?
       GROUP BY month, type ORDER BY month ASC`,
      [userId]
    );

    const grouped = {};
    rows.forEach((r) => {
      if (!grouped[r.month]) grouped[r.month] = { month: r.month, income: 0, expense: 0 };
      grouped[r.month][r.type] = Number(r.total);
    });

    res.json({ success: true, data: Object.values(grouped) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching monthly income/expense.' });
  }
};

// GET /api/analytics/savings-growth
exports.savingsGrowth = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(transaction_date, '%Y-%m') AS month, type, SUM(amount) AS total
       FROM transactions WHERE user_id = ?
       GROUP BY month, type ORDER BY month ASC`,
      [userId]
    );

    const grouped = {};
    rows.forEach((r) => {
      if (!grouped[r.month]) grouped[r.month] = { income: 0, expense: 0 };
      grouped[r.month][r.type] = Number(r.total);
    });

    let cumulative = 0;
    const result = Object.keys(grouped).sort().map((month) => {
      cumulative += grouped[month].income - grouped[month].expense;
      return { month, savings: cumulative };
    });

    res.json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching savings growth.' });
  }
};

// GET /api/analytics/investment-growth
exports.investmentGrowth = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(investment_date, '%Y-%m') AS month,
              SUM(invested_amount) AS invested, SUM(current_value) AS current_value
       FROM investments WHERE user_id = ? GROUP BY month ORDER BY month ASC`,
      [userId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching investment growth.' });
  }
};

// GET /api/analytics/summary  (totals + highest spending category)
exports.analyticsSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const [[incomeRow]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id = ? AND type = 'income'`, [userId]
    );
    const [[expenseRow]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id = ? AND type = 'expense'`, [userId]
    );
    const [[topCategory]] = await pool.query(
      `SELECT category, SUM(amount) AS total FROM transactions
       WHERE user_id = ? AND type = 'expense' GROUP BY category ORDER BY total DESC LIMIT 1`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        total_income: Number(incomeRow.total),
        total_expenses: Number(expenseRow.total),
        monthly_savings: Number(incomeRow.total) - Number(expenseRow.total),
        highest_spending_category: topCategory ? topCategory.category : null
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching analytics summary.' });
  }
};
