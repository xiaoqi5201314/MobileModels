const prisma = require('../lib/prisma');
const ApiError = require('../utils/apiError');

const userSelect = {
  id: true,
  email: true,
  username: true,
  name: true,
  bio: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true
};

function normalizePair(userIdA, userIdB) {
  return [userIdA, userIdB].sort();
}

async function ensureFriendshipDoesNotExist(senderId, receiverId) {
  const [userIdA, userIdB] = normalizePair(senderId, receiverId);
  const friendship = await prisma.friendship.findUnique({
    where: { userIdA_userIdB: { userIdA, userIdB } }
  });
  if (friendship) {
    throw new ApiError(409, 'Users are already friends');
  }
}

async function sendFriendRequest({ senderId, receiverId }) {
  if (senderId === receiverId) {
    throw new ApiError(400, 'You cannot send a friend request to yourself');
  }

  const recipient = await prisma.user.findUnique({ where: { id: receiverId } });
  if (!recipient) {
    throw new ApiError(404, 'Recipient not found');
  }

  await ensureFriendshipDoesNotExist(senderId, receiverId);

  const pendingRequest = await prisma.friendRequest.findFirst({
    where: {
      status: 'PENDING',
      OR: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId }
      ]
    }
  });

  if (pendingRequest) {
    throw new ApiError(409, 'A friend request is already pending between these users');
  }

  return prisma.friendRequest.create({
    data: {
      senderId,
      receiverId
    },
    include: {
      sender: { select: userSelect },
      receiver: { select: userSelect }
    }
  });
}

async function respondToRequest({ requestId, userId, action }) {
  const request = await prisma.friendRequest.findUnique({ where: { id: requestId } });
  if (!request) {
    throw new ApiError(404, 'Request not found');
  }

  if (request.receiverId !== userId) {
    throw new ApiError(403, 'You can only act on requests sent to you');
  }

  if (request.status !== 'PENDING') {
    throw new ApiError(409, 'Request is no longer pending');
  }

  if (action === 'ACCEPT') {
    const [userIdA, userIdB] = normalizePair(request.senderId, request.receiverId);
    await prisma.$transaction(async (tx) => {
      await tx.friendRequest.update({
        where: { id: requestId },
        data: { status: 'ACCEPTED' }
      });

      await tx.friendship.upsert({
        where: { userIdA_userIdB: { userIdA, userIdB } },
        update: {},
        create: { userIdA, userIdB }
      });
    });

    return prisma.friendRequest.findUnique({
      where: { id: requestId },
      include: {
        sender: { select: userSelect },
        receiver: { select: userSelect }
      }
    });
  }

  if (action === 'DECLINE') {
    await prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: 'DECLINED' }
    });

    return prisma.friendRequest.findUnique({
      where: { id: requestId },
      include: {
        sender: { select: userSelect },
        receiver: { select: userSelect }
      }
    });
  }

  throw new ApiError(400, 'Unsupported action');
}

async function deleteFriendship({ userId, friendId }) {
  const [userIdA, userIdB] = normalizePair(userId, friendId);
  const friendship = await prisma.friendship.findUnique({
    where: { userIdA_userIdB: { userIdA, userIdB } }
  });

  if (!friendship) {
    throw new ApiError(404, 'Friendship not found');
  }

  await prisma.friendship.delete({ where: { id: friendship.id } });
  return friendship;
}

async function listFriends({ userId, page, pageSize }) {
  const pageNumber = Number(page) || 1;
  const pageSizeNumber = Number(pageSize) || 20;
  const skip = (pageNumber - 1) * pageSizeNumber;

  const where = {
    OR: [{ userIdA: userId }, { userIdB: userId }]
  };

  const [friendships, total] = await Promise.all([
    prisma.friendship.findMany({
      where,
      skip,
      take: pageSizeNumber,
      orderBy: { createdAt: 'desc' },
      include: {
        userA: { select: userSelect },
        userB: { select: userSelect }
      }
    }),
    prisma.friendship.count({ where })
  ]);

  const items = friendships.map((item) => {
    const friend = item.userIdA === userId ? item.userB : item.userA;
    return {
      friend: friend,
      since: item.createdAt
    };
  });

  return {
    items,
    meta: {
      page: pageNumber,
      pageSize: pageSizeNumber,
      total,
      totalPages: Math.ceil(total / pageSizeNumber) || 1
    }
  };
}

module.exports = {
  sendFriendRequest,
  respondToRequest,
  deleteFriendship,
  listFriends
};
