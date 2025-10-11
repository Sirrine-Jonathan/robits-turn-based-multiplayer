import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { body, validationResult } from "express-validator";
import { prisma } from "../database";
import { ValidationUtils } from "../shared";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { sendPasswordResetEmail } from "../services/emailService";

const router = Router();

// Register
router.post(
  "/register",
  [
    body("email").isEmail().normalizeEmail(),
    body("username")
      .isLength({ min: 3, max: 20 })
      .matches(/^[a-zA-Z0-9_-]+$/),
    body("displayName").isLength({ min: 1, max: 50 }),
    body("password").isLength({ min: 8 }),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { email, username, displayName, password } = req.body;

      // Additional password validation
      const passwordValidation = ValidationUtils.validatePassword(password);
      if (!passwordValidation.valid) {
        return res.status(400).json({
          success: false,
          error: "Password validation failed",
          details: passwordValidation.errors,
        });
      }

      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email }, { username }],
        },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          error:
            existingUser.email === email
              ? "Email already registered"
              : "Username already taken",
        });
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 12);
      console.log("[PW] Register Hash: ", { password, hash: passwordHash });

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          username,
          displayName,
          passwordHash,
          stats: {
            create: {},
          },
        },
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          createdAt: true,
        },
      });

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "7d",
      });

      res.status(201).json({
        success: true,
        data: user,
        token,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Login
router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").notEmpty()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("🔐 Login attempt:", {
        email: req.body.email,
        hasPassword: !!req.body.password,
      });

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log("❌ Validation errors:", errors.array());
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { email, password } = req.body;

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          passwordHash: true,
          createdAt: true,
        },
      });

      console.log("👤 User lookup:", {
        email,
        found: !!user,
        hasPasswordHash: !!user?.passwordHash,
      });

      if (!user || !user.passwordHash) {
        console.log("❌ User not found or no password hash");
        return res.status(401).json({
          success: false,
          error: "Invalid credentials",
        });
      }

      const hashAgain = await bcrypt.hash(password, 12);
      console.log("[PW] Compare: ", {
        password,
        hash: user.passwordHash,
        hashAgain,
      });
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      console.log("🔑 Password check:", { isValid: isValidPassword });

      if (!isValidPassword) {
        console.log("❌ Invalid password");
        return res.status(401).json({
          success: false,
          error: "Invalid credentials",
        });
      }

      console.log("✅ Login successful for:", user.email);

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
        expiresIn: "7d",
      });

      const { passwordHash, ...userWithoutPassword } = user;

      res.json({
        success: true,
        data: userWithoutPassword,
        token,
      });
    } catch (error) {
      next(error);
    }
  }
);

// TEMPORARY: Fix password for specific user
router.post("/temp-fix-password", async (req: Request, res: Response) => {
  try {
    const { email, newPassword } = req.body;

    const newHash = await bcrypt.hash(newPassword, 12);
    console.log("[PW] temp-fix hash: ", { newPassword, hash: newHash });
    await prisma.user.update({
      where: { email },
      data: { passwordHash: newHash },
    });

    res.json({ success: true, message: "Password updated" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update password" });
  }
});

// Get current user profile
router.get(
  "/profile",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          bio: true,
          isPrivate: true,
          createdAt: true,
          stats: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Update profile
router.put(
  "/profile",
  authenticateToken,
  [
    body("displayName").optional().isLength({ min: 1, max: 50 }),
    body("avatarUrl").optional().isURL(),
    body("bio").optional().isLength({ max: 500 }),
    body("isPrivate").optional().isBoolean(),
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { displayName, avatarUrl, bio, isPrivate } = req.body;
      const updateData: any = {};

      if (displayName !== undefined) updateData.displayName = displayName;
      if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;
      if (bio !== undefined) updateData.bio = bio;
      if (isPrivate !== undefined) updateData.isPrivate = isPrivate;

      const user = await prisma.user.update({
        where: { id: req.user!.id },
        data: updateData,
        select: {
          id: true,
          email: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          bio: true,
          isPrivate: true,
          createdAt: true,
        },
      });

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Forgot password
router.post(
  "/forgot-password",
  [body("email").isEmail().normalizeEmail()],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: "Valid email is required",
        });
      }

      const { email } = req.body;
      const user = await prisma.user.findUnique({ where: { email } });

      // Always return success to prevent email enumeration
      if (!user) {
        return res.json({
          success: true,
          message:
            "If an account with that email exists, a password reset link has been sent.",
        });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: resetToken,
          passwordResetExpires: resetExpires,
        },
      });

      await sendPasswordResetEmail(email, resetToken);

      res.json({
        success: true,
        message:
          "If an account with that email exists, a password reset link has been sent.",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Reset password
router.post(
  "/reset-password",
  [body("token").notEmpty(), body("password").isLength({ min: 8 })],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { token, password } = req.body;

      const user = await prisma.user.findFirst({
        where: {
          passwordResetToken: token,
          passwordResetExpires: { gt: new Date() },
        },
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          error: "Invalid or expired reset token",
        });
      }

      // Validate new password
      const passwordValidation = ValidationUtils.validatePassword(password);
      if (!passwordValidation.valid) {
        return res.status(400).json({
          success: false,
          error: "Password validation failed",
          details: passwordValidation.errors,
        });
      }

      // Hash new password and clear reset token
      const passwordHash = await bcrypt.hash(password, 12);
      console.log("[PW] Reset Hash: ", { password, hash: passwordHash });

      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          passwordResetToken: null,
          passwordResetExpires: null,
        },
      });

      res.json({
        success: true,
        message: "Password has been reset successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as authRoutes };
