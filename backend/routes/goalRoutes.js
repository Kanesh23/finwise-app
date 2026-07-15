const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createGoal, getGoals, updateGoal, deleteGoal } = require('../controllers/goalController');

router.use(auth);
router.post('/', createGoal);
router.get('/', getGoals);
router.put('/:id', updateGoal);
router.delete('/:id', deleteGoal);

module.exports = router;
