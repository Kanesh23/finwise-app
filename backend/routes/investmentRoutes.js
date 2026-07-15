const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createInvestment, getInvestments, updateInvestment, deleteInvestment
} = require('../controllers/investmentController');

router.use(auth);
router.post('/', createInvestment);
router.get('/', getInvestments);
router.put('/:id', updateInvestment);
router.delete('/:id', deleteInvestment);

module.exports = router;
