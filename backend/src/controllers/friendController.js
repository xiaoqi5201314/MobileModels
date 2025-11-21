const friendService = require('../services/friendService');

async function createFriendRequest(req, res, next) {
  try {
    const request = await friendService.sendFriendRequest({
      senderId: req.user.id,
      receiverId: req.body.userId
    });
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
}

async function updateFriendRequest(req, res, next) {
  try {
    const result = await friendService.respondToRequest({
      requestId: req.params.id,
      userId: req.user.id,
      action: req.body.action
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function removeFriend(req, res, next) {
  try {
    await friendService.deleteFriendship({
      userId: req.user.id,
      friendId: req.params.id
    });
    res.json({ success: true, message: 'Friendship removed' });
  } catch (error) {
    next(error);
  }
}

async function listFriends(req, res, next) {
  try {
    const { page, pageSize } = req.query;
    const result = await friendService.listFriends({
      userId: req.user.id,
      page,
      pageSize
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createFriendRequest,
  updateFriendRequest,
  removeFriend,
  listFriends
};
