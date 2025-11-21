const userService = require('../services/userService');

async function getCurrentUser(req, res, next) {
  try {
    const user = await userService.getProfile(req.user.id);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

async function updateCurrentUser(req, res, next) {
  try {
    const user = await userService.updateProfile(req.user.id, req.body);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

async function searchUsers(req, res, next) {
  try {
    const { q, page, pageSize } = req.query;
    const results = await userService.searchUsers({
      query: q,
      page,
      pageSize,
      currentUserId: req.user.id
    });
    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  searchUsers
};
