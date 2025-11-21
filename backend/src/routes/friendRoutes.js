const express = require('express');
const friendController = require('../controllers/friendController');
const authMiddleware = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createFriendRequestSchema, respondFriendRequestSchema, paginationSchema } = require('../validators/friendValidators');

const router = express.Router();

router.post('/requests', authMiddleware, validate(createFriendRequestSchema), friendController.createFriendRequest);
router.patch('/requests/:id', authMiddleware, validate(respondFriendRequestSchema), friendController.updateFriendRequest);
router.delete('/:id', authMiddleware, friendController.removeFriend);
router.get('/', authMiddleware, validate(paginationSchema, 'query'), friendController.listFriends);

module.exports = router;
