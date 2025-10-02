const express = require('express');
const router = express.Router();
const {
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  reorderTasks
} = require('../controllers/taskController');
const auth = require('../middleware/auth');


router.use(auth);


router.post('/column/:columnId', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.put('/:id/move', moveTask);
router.post('/column/:columnId/reorder', reorderTasks);

module.exports = router;
