import { Router, Request, Response, NextFunction } from 'express';
import { query, body, validationResult } from 'express-validator';
import { prisma } from '@robits/database';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Search users
router.get('/search', authenticateToken, [
  query('q').isLength({ min: 1, max: 50 }),
  query('limit').optional().isInt({ min: 1, max: 20 })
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

    const { q, limit = 10 } = req.query;
    const searchTerm = q as string;

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: req.user!.id } }, // Exclude current user
          {
            OR: [
              { username: { contains: searchTerm, mode: 'insensitive' } },
              { displayName: { contains: searchTerm, mode: 'insensitive' } }
            ]
          }
        ]
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        createdAt: true
      },
      take: parseInt(limit as string)
    });

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
});

// Get user profile
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        createdAt: true,
        stats: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
});

// Get user stats
router.get('/:id/stats', authenticateToken, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const stats = await prisma.userStats.findUnique({
      where: { userId: id }
    });

    if (!stats) {
      return res.status(404).json({
        success: false,
        error: 'Stats not found'
      });
    }

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
});

// Get user profile by username
router.get('/profile/:username', authenticateToken, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { username } = req.params;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        isPrivate: true,
        createdAt: true,
        _count: {
          select: {
            sentFriendRequests: {
              where: { status: 'accepted' }
            },
            receivedFriendRequests: {
              where: { status: 'accepted' }
            }
          }
        },
        stats: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Calculate total friends count
    const friendsCount = user._count.sentFriendRequests + user._count.receivedFriendRequests;

    // Check if this is the user's own profile or if they can view it
    const isOwnProfile = user.id === req.user!.id;
    const canView = isOwnProfile || !user.isPrivate;

    if (!canView) {
      return res.status(403).json({
        success: false,
        error: 'This profile is private'
      });
    }

    const profileData = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      isPrivate: user.isPrivate,
      createdAt: user.createdAt,
      friendsCount,
      gamesPlayed: user.stats?.gamesPlayed || 0,
      gamesWon: user.stats?.gamesWon || 0
    };

    res.json({
      success: true,
      data: profileData
    });
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.put('/profile', authenticateToken, [
  body('displayName').optional().isLength({ min: 1, max: 50 }),
  body('bio').optional().isLength({ max: 500 }),
  body('isPrivate').optional().isBoolean()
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

    const { displayName, bio, isPrivate } = req.body;
    const updateData: any = {};

    if (displayName !== undefined) updateData.displayName = displayName;
    if (bio !== undefined) updateData.bio = bio;
    if (isPrivate !== undefined) updateData.isPrivate = isPrivate;

    const updatedUser = await prisma.user.update({
      where: { id: req.user!.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        isPrivate: true
      }
    });

    res.json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
});

export { router as userRoutes };
