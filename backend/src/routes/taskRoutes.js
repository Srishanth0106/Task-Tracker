const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  markTaskCompleted,
  deleteTask,
  getTaskAnalytics
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { validateTask, validateUpdateTask } = require('../middleware/validateMiddleware');

// All task routes are protected
router.use(protect);

router.get('/analytics', getTaskAnalytics);

router
  .route('/')
  .get(getTasks)
  .post(validateTask, createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(validateUpdateTask, updateTask)
  .delete(deleteTask);

router.patch('/:id/complete', markTaskCompleted);

module.exports = router;
