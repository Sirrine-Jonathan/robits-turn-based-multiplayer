import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '@robits/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendPushNotification, NotificationTemplates } from '../services/pushNotifications';

const router = Router();

// Get friends list
router.get('/', authenticateToken, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { requesterId: userId, status: 'accepted' },
          { addresseeId: userId, status: 'accepted' }
        ]
      },
      include: {
        requester: {
          select: { id: true, username: true, displayName: true, avatarUrl: true }
        },
        addressee: {
          select: { id: true, username: true, displayName: true, avatarUrl: true }
        }
      }
    });

    const friends = friendships.map(friendship => {
      const friend = friendship.requesterId === userId 
        ? friendship.addressee 
        : friendship.requester;
      
      return {
        ...friend,
        friendshipId: friendship.id,
        friendsSince: friendship.createdAt
      };
    });

    res.json({
      success: true,
      data: friends
    });
  } catch (error) {
    next(error);
  }
});

// Get friend requests
router.get('/requests', authenticateToken, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;

    const requests = await prisma.friendship.findMany({
      where: {
        addresseeId: userId,
        status: 'pending'
      },
      include: {
        requester: {
          select: { id: true, username: true, displayName: true, avatarUrl: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    next(error);
  }
});

// Send friend request
router.post('/request', authenticateToken, [
  body('userId').isString().notEmpty()
], async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { userId: targetUserId } = req.body;
    const requesterId = req.user!.id;

    if (requesterId === targetUserId) {
      return res.status(400).json({
        success: false,
        error: 'Cannot send friend request to yourself'
      });
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId }
    });

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if friendship already exists
    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId, addresseeId: targetUserId },
          { requesterId: targetUserId, addresseeId: requesterId }
        ]
      }
    });

    if (existingFriendship) {
      return res.status(409).json({
        success: false,
        error: existingFriendship.status === 'pending' 
          ? 'Friend request already sent' 
          : 'Already friends'
      });
    }

    // Create friend request
    const friendship = await prisma.friendship.create({
      data: {
        requesterId,
        addresseeId: targetUserId
      },
      include: {
        requester: {
          select: { id: true, username: true, displayName: true, avatarUrl: true }
        }
      }
    });

    // Create notification for target user
    await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: 'friend_request',
        title: 'New Friend Request',
        message: `${friendship.requester.displayName} sent you a friend request`,
        data: { friendshipId: friendship.id }
      }
    });

    // Send push notification
    await sendPushNotification(
      targetUserId, 
      NotificationTemplates.friendRequest(friendship.requester.displayName)
    );

    res.status(201).json({
      success: true,
      data: friendship
    });
  } catch (error) {
    next(error);
  }
});

// Accept friend request
router.post('/accept', authenticateToken, [
  body('friendshipId').isString().notEmpty()
], async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { friendshipId } = req.body;
    const userId = req.user!.id;

    const friendship = await prisma.friendship.findUnique({
      where: { id: friendshipId },
      include: {
        requester: {
          select: { id: true, username: true, displayName: true, avatarUrl: true }
        }
      }
    });

    if (!friendship) {
      return res.status(404).json({
        success: false,
        error: 'Friend request not found'
      });
    }

    if (friendship.addresseeId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to accept this request'
      });
    }

    if (friendship.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Friend request already processed'
      });
    }

    // Accept the friendship
    const updatedFriendship = await prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: 'accepted' },
      include: {
        addressee: {
          select: { id: true, username: true, displayName: true, avatarUrl: true }
        }
      }
    });

    // Send push notification to requester
    await sendPushNotification(
      friendship.requester.id,
      NotificationTemplates.friendAccepted(updatedFriendship.addressee.displayName)
    );

    res.json({
      success: true,
      data: updatedFriendship
    });
  } catch (error) {
    next(error);
  }
});

// Decline friend request
router.post('/decline', authenticateToken, [
  body('friendshipId').isString().notEmpty()
], async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { friendshipId } = req.body;
    const userId = req.user!.id;

    const friendship = await prisma.friendship.findUnique({
      where: { id: friendshipId }
    });

    if (!friendship) {
      return res.status(404).json({
        success: false,
        error: 'Friend request not found'
      });
    }

    if (friendship.addresseeId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to decline this request'
      });
    }

    // Delete the friendship request
    await prisma.friendship.delete({
      where: { id: friendshipId }
    });

    res.json({
      success: true,
      message: 'Friend request declined'
    });
  } catch (error) {
    next(error);
  }
});

// Remove friend
router.delete('/:friendshipId', authenticateToken, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { friendshipId } = req.params;
    const userId = req.user!.id;

    const friendship = await prisma.friendship.findUnique({
      where: { id: friendshipId }
    });

    if (!friendship) {
      return res.status(404).json({
        success: false,
        error: 'Friendship not found'
      });
    }

    if (friendship.requesterId !== userId && friendship.addresseeId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to remove this friendship'
      });
    }

    await prisma.friendship.delete({
      where: { id: friendshipId }
    });

    res.json({
      success: true,
      message: 'Friend removed successfully'
    });
  } catch (error) {
    next(error);
  }
});

export { router as friendRoutes };
