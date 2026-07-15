// ============================================
// Savings Goals Controller
// ============================================
const pool = require('../config/db');

function withProgress(goal) {
  const target = Number(goal.target_amount);
  const current = Number(goal.current_savings);
  const remaining = Math.max(target - current, 0);
  const progress_percentage = target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;
  return { ...goal, remaining_amount: remaining, progress_percentage };
}

exports.createGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { goal_name, target_amount, current_savings, target_date } = req.body;

    if (!goal_name || !target_amount) {
      return res.status(400).json({ success: false, message: 'goal_name and target_amount are required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO goals (user_id, goal_name, target_amount, current_savings, target_date)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, goal_name, target_amount, current_savings || 0, target_date || null]
    );

    res.status(201).json({ success: true, message: 'Goal created successfully.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while creating goal.' });
  }
};

exports.getGoals = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query('SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    res.json({ success: true, data: rows.map(withProgress) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching goals.' });
  }
};

exports.updateGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { goal_name, target_amount, current_savings, target_date } = req.body;

    const [existing] = await pool.query('SELECT id FROM goals WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }

    await pool.query(
      `UPDATE goals SET goal_name = ?, target_amount = ?, current_savings = ?, target_date = ?
       WHERE id = ? AND user_id = ?`,
      [goal_name, target_amount, current_savings, target_date, id, userId]
    );

    res.json({ success: true, message: 'Goal updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while updating goal.' });
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM goals WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Goal not found.' });
    }

    res.json({ success: true, message: 'Goal deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while deleting goal.' });
  }
};
