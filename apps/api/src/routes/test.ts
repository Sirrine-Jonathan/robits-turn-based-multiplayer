import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../database";

const router = Router();

/**
 * Test-only endpoints for e2e testing
 * These should be disabled in production
 */

// Delete a test user by email
router.delete(
  "/delete-user",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Safety check: only allow in development/test environments
      if (process.env.NODE_ENV === "production") {
        return res.status(403).json({
          success: false,
          error: "Test endpoints are disabled in production",
        });
      }

      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          error: "Email is required",
        });
      }

      // Find the user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }

      // Delete related data first (due to foreign key constraints)
      await prisma.$transaction([
        // Delete user's stats
        prisma.userStats.deleteMany({
          where: { userId: user.id },
        }),
        // Delete user's notifications
        prisma.notification.deleteMany({
          where: { userId: user.id },
        }),
        // Delete friendships where user is involved
        prisma.friendship.deleteMany({
          where: {
            OR: [{ requesterId: user.id }, { addresseeId: user.id }],
          },
        }),
        // Delete game players
        prisma.gamePlayer.deleteMany({
          where: { userId: user.id },
        }),
        // Finally delete the user
        prisma.user.delete({
          where: { id: user.id },
        }),
      ]);

      res.json({
        success: true,
        message: `User ${email} deleted successfully`,
      });
    } catch (error) {
      console.error("Error deleting test user:", error);
      next(error);
    }
  }
);

// Cleanup multiple test users
router.post(
  "/cleanup-users",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Safety check: only allow in development/test environments
      if (process.env.NODE_ENV === "production") {
        return res.status(403).json({
          success: false,
          error: "Test endpoints are disabled in production",
        });
      }

      const { emails } = req.body;

      if (!Array.isArray(emails) || emails.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Emails array is required",
        });
      }

      const results = [];

      for (const email of emails) {
        try {
          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (user) {
            await prisma.$transaction([
              prisma.userStats.deleteMany({ where: { userId: user.id } }),
              prisma.notification.deleteMany({ where: { userId: user.id } }),
              prisma.friendship.deleteMany({
                where: {
                  OR: [{ requesterId: user.id }, { addresseeId: user.id }],
                },
              }),
              prisma.gamePlayer.deleteMany({ where: { userId: user.id } }),
              prisma.user.delete({ where: { id: user.id } }),
            ]);

            results.push({ email, success: true });
          } else {
            results.push({ email, success: false, error: "User not found" });
          }
        } catch (error) {
          results.push({
            email,
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }

      res.json({
        success: true,
        results,
      });
    } catch (error) {
      console.error("Error cleaning up test users:", error);
      next(error);
    }
  }
);

export { router as testRoutes };
