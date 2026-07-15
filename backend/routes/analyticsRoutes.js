const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  expenseByCategory, monthlyIncomeExpense, savingsGrowth, investmentGrowth, analyticsSummary
} = require('../controllers/analyticsController');

router.use(auth);
router.get('/expense-by-category', expenseByCategory);
router.get('/monthly-income-expense', monthlyIncomeExpense);
router.get('/savings-growth', savingsGrowth);
router.get('/investment-growth', investmentGrowth);
router.get('/summary', analyticsSummary);

module.exports = router;
