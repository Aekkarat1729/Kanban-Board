const express = require('express');
const router = express.Router();
const {
  createColumn,
  updateColumn,
  deleteColumn,
  reorderColumns
} = require('../controllers/columnController');
const auth = require('../middleware/auth');


router.use(auth);


router.post('/board/:boardId', createColumn);
router.put('/:id', updateColumn);
router.delete('/:id', deleteColumn);
router.post('/board/:boardId/reorder', reorderColumns);

module.exports = router;
