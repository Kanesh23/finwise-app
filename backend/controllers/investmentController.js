// ============================================
// Investment Controller (Gold & Fixed Deposit)
// ============================================
const pool = require('../config/db');

const VALID_TYPES = ['Gold', 'Fixed Deposit'];

exports.createInvestment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { investment_name, investment_type, invested_amount, current_value, investment_date } = req.body;

    if (!investment_name || !investment_type || !invested_amount || !current_value || !investment_date) {
      return res.status(400).json({ success: false, message: 'All investment fields are required.' });
    }
    if (!VALID_TYPES.includes(investment_type)) {
      return res.status(400).json({ success: false, message: 'investment_type must be "Gold" or "Fixed Deposit".' });
    }

    const [result] = await pool.query(
      `INSERT INTO investments (user_id, investment_name, investment_type, invested_amount, current_value, investment_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, investment_name, investment_type, invested_amount, current_value, investment_date]
    );

    res.status(201).json({ success: true, message: 'Investment added successfully.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while creating investment.' });
  }
};

exports.getInvestments = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query('SELECT * FROM investments WHERE user_id = ? ORDER BY investment_date DESC', [userId]);

    const dataWithProfit = rows.map((inv) => ({
      ...inv,
      profit_loss: Number(inv.current_value) - Number(inv.invested_amount)
    }));

    res.json({ success: true, data: dataWithProfit });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching investments.' });
  }
};

exports.updateInvestment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { investment_name, investment_type, invested_amount, current_value, investment_date } = req.body;

    const [existing] = await pool.query('SELECT id FROM investments WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Investment not found.' });
    }

    await pool.query(
      `UPDATE investments SET investment_name = ?, investment_type = ?, invested_amount = ?, current_value = ?, investment_date = ?
       WHERE id = ? AND user_id = ?`,
      [investment_name, investment_type, invested_amount, current_value, investment_date, id, userId]
    );

    res.json({ success: true, message: 'Investment updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while updating investment.' });
  }
};

exports.deleteInvestment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM investments WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Investment not found.' });
    }

    res.json({ success: true, message: 'Investment deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while deleting investment.' });
  }
};
