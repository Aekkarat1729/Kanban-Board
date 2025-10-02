const express = require('express');
const router = express.Router();
const { getUsers, getUserById, updateProfile, changePassword } = require('../controllers/userController');
const auth = require('../middleware/auth');




router.get('/', getUsers);




router.get('/:id', auth, getUserById);




router.put('/profile', auth, updateProfile);




router.put('/change-password', auth, changePassword);

module.exports = router;
