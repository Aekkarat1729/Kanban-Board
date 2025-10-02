const express = require('express');
const router = express.Router();
const {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
  inviteMember,
  removeMember
} = require('../controllers/boardController');
const auth = require('../middleware/auth');


router.use(auth);


router.get('/', getBoards);
router.post('/', createBoard);
router.get('/:id', getBoardById);
router.put('/:id', updateBoard);
router.delete('/:id', deleteBoard);


router.post('/:id/invite', inviteMember);
router.delete('/:id/members/:memberId', removeMember);

module.exports = router;
