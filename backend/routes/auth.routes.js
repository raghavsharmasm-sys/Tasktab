const express = require('express');
const { registerUser, loginUser, searchUsers } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.get('/search', protect, searchUsers);

module.exports = router;
