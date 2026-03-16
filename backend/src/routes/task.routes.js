const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');
const {
  createTaskValidators,
  updateTaskValidators,
  taskQueryValidators,
  validate,
} = require('../middleware/validation.middleware');

// All task routes are protected
router.use(protect);

router.get('/stats', getTaskStats);
router.get('/', taskQueryValidators, validate, getTasks);
router.post('/', createTaskValidators, validate, createTask);
router.get('/:id', getTask);
router.put('/:id', updateTaskValidators, validate, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
