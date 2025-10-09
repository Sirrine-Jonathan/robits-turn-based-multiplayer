import { Router, Request, Response, NextFunction } from "express";
import { body, query, validationResult } from "express-validator";
import { prisma } from "../database";
import { GameEngine } from "../game-engine";
import { GameMode, GameVisibility, GameUtils } from "../shared";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import {
  sendPushNotification,
  NotificationTemplates,
} from "../services/pushNotifications";

const router = Router();

console.log("🔧 Games router initialized");

// Helper function to fix date deserialization in game state
function fixGameStateDates(gameState: any): void {
  if (!gameState) return;

  // Fix player dates
  if (gameState.players) {
    gameState.players.forEach((player: any) => {
      if (player.lockedAt) {
        if (typeof player.lockedAt === "string") {
          player.lockedAt = new Date(player.lockedAt);
        } else if (!(player.lockedAt instanceof Date)) {
          player.lockedAt = new Date(player.lockedAt);
        }
      }
    });
  }

  // Fix turn deadline
  if (gameState.turnDeadline && typeof gameState.turnDeadline === "string") {
    gameState.turnDeadline = new Date(gameState.turnDeadline);
  }

  // Fix any other date fields that might exist
  if (gameState.createdAt && typeof gameState.createdAt === "string") {
    gameState.createdAt = new Date(gameState.createdAt);
  }

  if (gameState.updatedAt && typeof gameState.updatedAt === "string") {
    gameState.updatedAt = new Date(gameState.updatedAt);
  }
}

// Create game
router.post(
  "/",
  authenticateToken,
  [
    body("name").isLength({ min: 3, max: 50 }),
    body("mode").isIn(["realtime", "turnbased"]),
    body("visibility").isIn(["private", "public", "open_invite"]),
    body("config.boardSize").isInt({ min: 15, max: 50 }),
    body("config.maxPlayers").isInt({ min: 2, max: 10 }),
    body("config.turnTimeLimit").isInt({ min: 1, max: 168 }),
  ],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      console.log("🎮 Creating game:", {
        userId: req.user?.id,
        body: req.body,
      });

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log("❌ Game validation failed:", errors.array());
        return res.status(400).json({
          success: false,
          error: "Validation failed",
          details: errors.array(),
        });
      }

      const { name, mode, visibility, config } = req.body;
      const userId = req.user!.id;

      console.log("✅ Game validation passed, creating game...");

      // Create initial game state
      const gameState = GameEngine.createNewGame(userId, name, {
        boardSize: config.boardSize,
        wallDensity: config.wallDensity || 2,
        coinDensity: config.coinDensity || 2,
        turnTimeLimit: config.turnTimeLimit,
        maxPlayers: config.maxPlayers,
        mode: mode as GameMode,
        visibility: visibility as GameVisibility,
      });

      // Save to database
      const game = await prisma.game.create({
        data: {
          id: gameState.id,
          hostId: userId,
          name,
          mode,
          visibility,
          boardSize: config.boardSize,
          wallDensity: config.wallDensity || 2,
          coinDensity: config.coinDensity || 2,
          turnTimeLimit: config.turnTimeLimit,
          maxPlayers: config.maxPlayers,
          currentState: gameState as any,
        },
        include: {
          host: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          players: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
      });

      res.status(201).json({
        success: true,
        data: game,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get user's game invitations
console.log("🔧 Registering /invitations route");
router.get(
  "/invitations",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      console.log("🎯 Invitations route hit for user:", req.user?.username);
      const userId = req.user!.id;

      const invitations = await prisma.gameInvitation.findMany({
        where: {
          inviteeId: userId,
          status: "pending",
        },
        include: {
          game: true,
          inviter: { select: { username: true, displayName: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      console.log("📝 Fetched invitations:", invitations.length);

      res.json({
        success: true,
        data: invitations,
      });
    } catch (error) {
      console.error("❌ Error in /invitations route:", error);
      next(error);
    }
  }
);

// Accept/reject game invitation
router.post(
  "/invitations/:inviteId/:action",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { inviteId, action } = req.params;
      const userId = req.user!.id;

      if (!["accept", "reject"].includes(action)) {
        return res.status(400).json({
          success: false,
          error: "Invalid action",
        });
      }

      const invitation = await prisma.gameInvitation.findUnique({
        where: { id: inviteId },
        include: { game: true },
      });

      if (!invitation || invitation.inviteeId !== userId) {
        return res.status(404).json({
          success: false,
          error: "Invitation not found",
        });
      }

      if (invitation.status !== "pending") {
        return res.status(400).json({
          success: false,
          error: "Invitation already processed",
        });
      }

      // Update invitation status
      await prisma.gameInvitation.update({
        where: { id: inviteId },
        data: { status: action === "accept" ? "accepted" : "rejected" },
      });

      // If accepted, add user to game
      if (action === "accept") {
        // Get the game and add user using GameEngine
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { username: true },
        });

        const game = await prisma.game.findUnique({
          where: { id: invitation.gameId },
        });

        if (game && game.status === "lobby" && user) {
          const currentState = game.currentState as any;
          fixGameStateDates(currentState);

          const gameEngine = new GameEngine(currentState);
          const success = gameEngine.addPlayer(userId, user.username);

          if (success) {
            const updatedState = gameEngine.getState();
            const playerId = updatedState.players.find(
              (p) => p.userId === userId
            )?.id;

            await prisma.game.update({
              where: { id: invitation.gameId },
              data: { currentState: updatedState as any },
            });

            await prisma.gamePlayer.create({
              data: {
                gameId: invitation.gameId,
                userId: userId,
                playerId: playerId!,
              },
            });
          }
        }
      }

      res.json({
        success: true,
        message: `Invitation ${action}ed successfully`,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get game by ID
router.get(
  "/:id",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const game = await prisma.game.findUnique({
        where: { id },
        include: {
          host: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          players: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
      });

      if (!game) {
        return res.status(404).json({
          success: false,
          error: "Game not found",
        });
      }

      // Check if user has access to this game
      const isPlayer = game.players.some((p) => p.userId === userId);
      const isHost = game.hostId === userId;
      const isPublic = game.visibility === "public";

      if (!isPlayer && !isHost && !isPublic) {
        return res.status(403).json({
          success: false,
          error: "Access denied",
        });
      }

      // Return the current game state instead of the database record
      const gameState = game.currentState as any;

      res.json({
        success: true,
        data: gameState,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Join game
router.post(
  "/:id/join",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      console.log("🎯 Join game request:", { gameId: id, userId });

      const game = await prisma.game.findUnique({
        where: { id },
        include: {
          players: true,
        },
      });

      if (!game) {
        console.log("❌ Game not found:", id);
        return res.status(404).json({
          success: false,
          error: "Game not found",
        });
      }

      console.log("🎮 Current game state:", {
        status: game.status,
        dbPlayers: game.players.length,
        maxPlayers: game.maxPlayers,
        gameStatePlayers: (game.currentState as any)?.players?.length || 0,
      });

      if (game.status !== "lobby") {
        console.log("❌ Game already started");
        return res.status(400).json({
          success: false,
          error: "Game has already started",
        });
      }

      if (game.players.length >= game.maxPlayers) {
        console.log("❌ Game is full");
        return res.status(400).json({
          success: false,
          error: "Game is full",
        });
      }

      if (game.players.some((p) => p.userId === userId)) {
        console.log("❌ User already in game");
        return res.status(400).json({
          success: false,
          error: "Already in game",
        });
      }

      // Get user info
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { username: true },
      });

      if (!user) {
        console.log("❌ User not found:", userId);
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }

      console.log("👤 Adding user to game:", {
        username: user.username,
        userId,
      });

      // Update game state with new player
      const currentStateForJoin = game.currentState as any;
      fixGameStateDates(currentStateForJoin);

      const gameEngine = new GameEngine(currentStateForJoin);
      const success = gameEngine.addPlayer(userId, user.username);

      console.log("🔧 GameEngine.addPlayer result:", success);

      if (!success) {
        console.log("❌ GameEngine failed to add player");
        return res.status(400).json({
          success: false,
          error: "Failed to join game",
        });
      }

      const updatedState = gameEngine.getState();
      const playerId = updatedState.players.find(
        (p) => p.userId === userId
      )?.id;

      console.log("✅ Updated game state:", {
        playersCount: updatedState.players.length,
        newPlayerId: playerId,
        playerNames: updatedState.players.map((p) => p.name),
      });

      // Update database
      await prisma.$transaction([
        prisma.game.update({
          where: { id },
          data: { currentState: updatedState as any },
        }),
        prisma.gamePlayer.create({
          data: {
            gameId: id,
            userId,
            playerId: playerId!,
          },
        }),
      ]);

      console.log("💾 Database updated successfully");

      res.json({
        success: true,
        message: "Joined game successfully",
      });
    } catch (error) {
      console.error("💥 Join game error:", error);
      next(error);
    }
  }
);

// Submit moves
router.post(
  "/:id/moves",
  authenticateToken,
  [
    body("moves").isArray({ max: 7 }),
    body("moves.*.type").isIn(["move_forward", "turn_left", "turn_right"]),
    body("moves.*.id").isString(),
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

      const { id } = req.params;
      const { moves } = req.body;
      const userId = req.user!.id;

      const game = await prisma.game.findUnique({
        where: { id },
        include: {
          players: true,
        },
      });

      if (!game) {
        return res.status(404).json({
          success: false,
          error: "Game not found",
        });
      }

      const gamePlayer = game.players.find((p) => p.userId === userId);
      if (!gamePlayer) {
        return res.status(403).json({
          success: false,
          error: "Not a player in this game",
        });
      }

      // Get current state and fix date deserialization
      const currentState = game.currentState as any;
      fixGameStateDates(currentState);

      // Check lock status from game state, not database
      const gameStatePlayer = currentState.players.find(
        (p: any) => p.userId === userId
      );

      console.log("🔒 Lock moves request:", {
        gameId: id,
        userId,
        dbPlayerLocked: gamePlayer?.movesLocked,
        gameStatePlayerLocked: gameStatePlayer?.movesLocked,
        gameStatus: game.status,
        gameTurn: currentState?.turn,
      });

      if (gameStatePlayer?.movesLocked) {
        console.log("❌ Moves already locked for this player in game state");
        return res.status(400).json({
          success: false,
          error: "Moves already locked",
        });
      }

      // Update game state
      const currentStateForMoves = game.currentState as any;
      fixGameStateDates(currentStateForMoves);

      const gameEngine = new GameEngine(currentStateForMoves);
      const success = gameEngine.submitPlayerMoves(gamePlayer.playerId, moves);

      if (!success) {
        return res.status(400).json({
          success: false,
          error: "Failed to submit moves",
        });
      }

      const updatedState = gameEngine.getState();

      // Update database
      await prisma.$transaction([
        prisma.game.update({
          where: { id },
          data: { currentState: updatedState as any },
        }),
        prisma.gamePlayer.update({
          where: { id: gamePlayer.id },
          data: { currentProgram: moves },
        }),
      ]);

      res.json({
        success: true,
        message: "Moves submitted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Lock moves
router.post(
  "/:id/lock",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const game = await prisma.game.findUnique({
        where: { id },
        include: {
          players: true,
        },
      });

      if (!game) {
        return res.status(404).json({
          success: false,
          error: "Game not found",
        });
      }

      const gamePlayer = game.players.find((p) => p.userId === userId);
      if (!gamePlayer) {
        return res.status(403).json({
          success: false,
          error: "Not a player in this game",
        });
      }

      // Get current state and fix date deserialization
      const currentState = game.currentState as any;
      fixGameStateDates(currentState);

      // Check lock status from game state, not database
      const gameStatePlayer = currentState.players.find(
        (p: any) => p.userId === userId
      );

      console.log("🔒 Lock moves request:", {
        gameId: id,
        userId,
        dbPlayerLocked: gamePlayer?.movesLocked,
        gameStatePlayerLocked: gameStatePlayer?.movesLocked,
        gameStatus: game.status,
        gameTurn: currentState?.turn,
      });

      if (gameStatePlayer?.movesLocked) {
        console.log("❌ Moves already locked for this player in game state");
        return res.status(400).json({
          success: false,
          error: "Moves already locked",
        });
      }

      // Update game state
      const gameEngine = new GameEngine(currentState);
      const success = gameEngine.lockPlayerMoves(gamePlayer.playerId);

      if (!success) {
        return res.status(400).json({
          success: false,
          error: "Failed to lock moves",
        });
      }

      const updatedState = gameEngine.getState();

      // Check if all players have locked their moves
      const allPlayersLocked =
        updatedState.players.length > 0 &&
        updatedState.players.every((p) => p.movesLocked);

      console.log("🔒 Lock status:", {
        playersCount: updatedState.players.length,
        allPlayersLocked,
        playerLockStatus: updatedState.players.map((p) => ({
          name: p.name,
          locked: p.movesLocked,
        })),
      });

      // Update database
      await prisma.$transaction([
        prisma.game.update({
          where: { id },
          data: { currentState: updatedState as any },
        }),
        prisma.gamePlayer.update({
          where: { id: gamePlayer.id },
          data: {
            movesLocked: true,
          },
        }),
      ]);

      // Auto-execute turn if all players are locked
      if (allPlayersLocked && updatedState.status === "programming") {
        console.log("🚀 Auto-executing turn - all players locked");

        // Store pre-execution state for replay
        const preExecutionState = JSON.parse(JSON.stringify(updatedState));

        // Execute the turn (await the async method)
        const executionResult = await gameEngine.executeTurn();
        const finalState = gameEngine.getState();

        console.log("🎯 Turn executed, final game status:", finalState.status);

        // Store execution history for replay (clean version without circular refs)
        const executionHistory = {
          turn: preExecutionState.turn,
          executionOrder: preExecutionState.executionOrder,
          startingRobotPositions: preExecutionState.robots.map((r: any) => ({
            playerId: r.playerId,
            position: r.position,
            facing: r.facing,
          })),
          playerMoves: preExecutionState.players.map((p: any) => ({
            playerId: p.id,
            playerName: p.name,
            moves: p.program,
            lockedAt: p.lockedAt,
          })),
          timestamp: new Date(),
        };

        // Add to game's execution history (create clean final state without circular refs)
        const cleanFinalState = JSON.parse(JSON.stringify(finalState));
        if (!cleanFinalState.executionHistory) {
          cleanFinalState.executionHistory = [];
        }
        cleanFinalState.executionHistory.push(executionHistory);

        // Update database with executed turn, history, and final status
        await prisma.game.update({
          where: { id },
          data: {
            currentState: cleanFinalState as any,
            status: finalState.status, // Update the database status
            turn: finalState.turn,
            winnerId: finalState.winner,
            endedAt: finalState.status === "ended" ? new Date() : null,
          },
        });

        console.log("💾 Database updated with game status:", finalState.status);

        // Emit turn executed event to all players in the game
        // Note: You'll need to implement socket.io integration here
        // io.to(id).emit('turn-executed', { results: executionResult, gameState: finalState });

        console.log("✅ Turn executed automatically:", {
          newTurn: finalState.turn,
          status: finalState.status,
          results: executionResult,
          historyLength: cleanFinalState.executionHistory.length,
        });
      }

      res.json({
        success: true,
        message: "Moves locked successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get public games
router.get(
  "/public/browse",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 50 }),
  ],
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("🔍 Browse public games request");

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      const [games, total] = await Promise.all([
        prisma.game.findMany({
          where: {
            visibility: "public",
            status: "lobby",
          },
          include: {
            host: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            players: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    displayName: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.game.count({
          where: {
            visibility: "public",
            status: "lobby",
          },
        }),
      ]);

      // Transform games to include correct player count from game state
      const transformedGames = games.map((game) => {
        const gameState = game.currentState as any;
        return {
          ...game,
          players: gameState?.players || [],
          currentPlayerCount: gameState?.players?.length || 0,
        };
      });

      res.json({
        success: true,
        data: transformedGames,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get user's active games (games they're participating in that are in progress)
router.get(
  "/my/active",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;

      const games = await prisma.game.findMany({
        where: {
          OR: [{ hostId: userId }, { players: { some: { userId } } }],
          status: { in: ["programming", "execution"] },
        },
        include: {
          host: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          players: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: "desc" },
      });

      // Transform games to include correct player count from game state
      const transformedGames = games.map((game) => {
        const gameState = game.currentState as any;
        return {
          ...game,
          players: gameState?.players || [],
          currentPlayerCount: gameState?.players?.length || 0,
        };
      });

      res.json({
        success: true,
        data: transformedGames,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get all user's games (including finished ones)
router.get(
  "/my/all",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;

      const games = await prisma.game.findMany({
        where: {
          OR: [{ hostId: userId }, { players: { some: { userId } } }],
        },
        include: {
          host: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          players: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: "desc" },
      });

      // Transform games to include correct player count from game state
      const transformedGames = games.map((game) => {
        const gameState = game.currentState as any;
        return {
          ...game,
          players: gameState?.players || [],
          currentPlayerCount: gameState?.players?.length || 0,
        };
      });

      res.json({
        success: true,
        data: transformedGames,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get user's created games
router.get(
  "/my/created",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;

      const games = await prisma.game.findMany({
        where: { hostId: userId },
        include: {
          host: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          players: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatarUrl: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      res.json({
        success: true,
        data: games,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Delete game (only if not started and user is host)
router.delete(
  "/:id",
  authenticateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const game = await prisma.game.findUnique({
        where: { id },
        include: { players: true },
      });

      if (!game) {
        return res.status(404).json({
          success: false,
          error: "Game not found",
        });
      }

      if (game.hostId !== userId) {
        return res.status(403).json({
          success: false,
          error: "Only the host can delete the game",
        });
      }

      if (game.status !== "lobby") {
        return res.status(400).json({
          success: false,
          error: "Cannot delete a game that has already started",
        });
      }

      // Delete game and related records
      await prisma.$transaction([
        prisma.gamePlayer.deleteMany({ where: { gameId: id } }),
        prisma.game.delete({ where: { id } }),
      ]);

      res.json({
        success: true,
        message: "Game deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Send game invitation
router.post(
  "/:id/invite",
  authenticateToken,
  [body("email").optional().isEmail(), body("username").optional().isString()],
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { email, username } = req.body;
      const inviterId = req.user!.id;

      if (!email && !username) {
        return res.status(400).json({
          success: false,
          error: "Either email or username is required",
        });
      }

      const game = await prisma.game.findUnique({
        where: { id },
        include: { host: true },
      });

      if (!game) {
        return res.status(404).json({
          success: false,
          error: "Game not found",
        });
      }

      // Find the user to invite
      const invitee = await prisma.user.findFirst({
        where: email ? { email } : { username },
      });

      if (!invitee) {
        return res.status(404).json({
          success: false,
          error: "User not found",
        });
      }

      // Check if already invited or in game
      const existingInvite = await prisma.gameInvitation.findFirst({
        where: {
          gameId: id,
          inviteeId: invitee.id,
          status: "pending",
        },
      });

      if (existingInvite) {
        return res.status(400).json({
          success: false,
          error: "User already invited",
        });
      }

      // Create invitation
      const invitation = await prisma.gameInvitation.create({
        data: {
          gameId: id,
          inviterId,
          inviteeId: invitee.id,
        },
        include: {
          game: true,
          inviter: { select: { username: true, displayName: true } },
        },
      });

      // Send push notification
      await sendPushNotification(
        invitee.id,
        NotificationTemplates.gameInvite(
          invitation.inviter.displayName,
          invitation.game.name,
          invitation.game.id
        )
      );

      res.json({
        success: true,
        data: invitation,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as gameRoutes };
