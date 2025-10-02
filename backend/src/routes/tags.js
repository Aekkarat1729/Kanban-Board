const express = require('express');
const router = express.Router();
const {
  getTags,
  createTag,
  updateTag,
  deleteTag
} = require('../controllers/tagController');
const auth = require('../middleware/auth');


router.use(auth);


router.get('/', getTags);
router.get('/board/:boardId', getTags);
router.post('/', createTag);
router.put('/:id', updateTag);
router.delete('/:id', deleteTag);

module.exports = router;
