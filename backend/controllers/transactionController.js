// ============================================
// Transaction Controller (Income & Expense)
// ============================================
const pool = require('../config/db');

// @route  POST /api/transactions
exports.createTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, amount, category, description, transaction_date } = req.body;

    if (!type || !amount || !category || !transaction_date) {
      return res.status(400).json({ success: false, message: 'type, amount, category and transaction_date are required.' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, message: 'type must be "income" or "expense".' });
    }
    if (isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a positive number.' });
    }

    const [result] = await pool.query(
      `INSERT INTO transactions (user_id, type, amount, category, description, transaction_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, type, amount, category, description || null, transaction_date]
    );

    res.status(201).json({ success: true, message: 'Transaction added successfully.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while creating transaction.' });
  }
};

// @route  GET /api/transactions
exports.getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, category } = req.query;

    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [userId];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    query += ' ORDER BY transaction_date DESC, created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while fetching transactions.' });
  }
};

// @route  PUT /api/transactions/:id
exports.updateTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { type, amount, category, description, transaction_date } = req.body;

    const [existing] = await pool.query('SELECT id FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    await pool.query(
      `UPDATE transactions SET type = ?, amount = ?, category = ?, description = ?, transaction_date = ?
       WHERE id = ? AND user_id = ?`,
      [type, amount, category, description || null, transaction_date, id, userId]
    );

    res.json({ success: true, message: 'Transaction updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while updating transaction.' });
  }
};

// @route  DELETE /api/transactions/:id
exports.deleteTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.json({ success: true, message: 'Transaction deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while deleting transaction.' });
  }
};
