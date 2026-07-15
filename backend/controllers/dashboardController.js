// ============================================
// Dashboard Controller: Home screen summary
// ============================================
const pool = require('../config/db');

const TIPS = [
  'Save before you spend.',
  'Track every expense.',
  'Build an emergency fund.',
  'Avoid unnecessary subscriptions.',
  'Invest consistently.',
  'Stick to your monthly budget.'
];

// Simple, transparent scoring for a college project:
// 100 base, minus penalty if expenses approach/exceed income, plus bonus for savings rate.
function calculateHealthScore(income, expenses, savings) {
  if (income <= 0) return 50;
  const expenseRatio = expenses / income;
  let score = 100 - expenseRatio * 60;
  const savingsRate = savings / income;
  score += savingsRate * 20;
  return Math.max(0, Math.min(100, Math.round(score)));
}

exports.getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);

    const [[userRow]] = await pool.query('SELECT full_name, email, profile_photo FROM users WHERE id = ?', [userId]);

    const [[allTimeIncome]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id = ? AND type = 'income'`, [userId]
    );
    const [[allTimeExpense]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id = ? AND type = 'expense'`, [userId]
    );

    const [[monthIncome]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id = ? AND type = 'income' AND transaction_date >= ?`,
      [userId, firstDayOfMonth]
    );
    const [[monthExpense]] = await pool.query(
      `SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE user_id = ? AND type = 'expense' AND transaction_date >= ?`,
      [userId, firstDayOfMonth]
    );

    const [[investmentTotals]] = await pool.query(
      `SELECT COALESCE(SUM(invested_amount),0) AS invested, COALESCE(SUM(current_value),0) AS current
       FROM investments WHERE user_id = ?`, [userId]
    );

    const totalBalance = Number(allTimeIncome.total) - Number(allTimeExpense.total);
    const totalSavings = totalBalance > 0 ? totalBalance : 0;
    const netWorth = totalBalance + Number(investmentTotals.current);
    const healthScore = calculateHealthScore(Number(monthIncome.total), Number(monthExpense.total), totalSavings);
    const tipOfTheDay = TIPS[new Date().getDate() % TIPS.length];

    res.json({
      success: true,
      data: {
        user: userRow,
        total_balance: totalBalance,
        monthly_income: Number(monthIncome.total),
        monthly_expenses: Number(monthExpense.total),
        total_savings: totalSavings,
        net_worth: netWorth,
        investment_value: Number(investmentTotals.current),
        financial_health_score: healthScore,
        ai_tip_of_the_day: tipOfTheDay
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while building dashboard summary.' });
  }
};
