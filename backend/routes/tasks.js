const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getTasks, createTask, updateTask, deleteTask, getDashboardTasks } = require('../controllers/taskController');

// Dashboard route must come first (before /:projectId)
router.get('/dashboard', protect, getDashboardTasks);

router.route('/:projectId').get(protect, getTasks).post(protect, createTask);
router.route('/:projectId/:taskId').put(protect, updateTask).delete(protect, deleteTask);

module.exports = router;
