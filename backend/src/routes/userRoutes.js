const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateProfileSchema, searchSchema } = require('../validators/userValidators');

const router = express.Router();

router.get('/me', authMiddleware, userController.getCurrentUser);
router.put('/me', authMiddleware, validate(updateProfileSchema), userController.updateCurrentUser);
router.get('/search', authMiddleware, validate(searchSchema, 'query'), userController.searchUsers);

module.exports = router;
