import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '@robits/database';
import { GameEngine } from '@robits/game-engine';
import { sendPushNotification, NotificationTemplates } from '../services/pushNotifications';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

export const setupSocketHandlers = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, username: true }
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.username} connected`);

    // Join game room
    socket.on('join-game', async (gameId: string) => {
      try {
        const game = await prisma.game.findUnique({
          where: { id: gameId },
          include: {
            players: true
          }
        });

        if (!game) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        const isPlayer = game.players.some(p => p.userId === socket.userId);
        const isHost = game.hostId === socket.userId;

        if (!isPlayer && !isHost) {
          socket.emit('error', { message: 'Not authorized to join this game' });
          return;
        }

        socket.join(gameId);
        socket.emit('game-joined', { gameId });

        // Update player connection status
        if (isPlayer) {
          const gamePlayer = game.players.find(p => p.userId === socket.userId);
          if (gamePlayer) {
            await prisma.gamePlayer.update({
              where: { id: gamePlayer.id },
              data: { isConnected: true }
            });

            // Update game engine state
            const gameEngine = new GameEngine(game.currentState as any);
            gameEngine.updatePlayerConnection(gamePlayer.playerId, true);
            
            await prisma.game.update({
              where: { id: gameId },
              data: { currentState: gameEngine.getState() as any }
            });

            // Broadcast updated game state
            io.to(gameId).emit('game-state-updated', gameEngine.getState());
          }
        }
      } catch (error) {
        console.error('Error joining game:', error);
        socket.emit('error', { message: 'Failed to join game' });
      }
    });

    // Leave game room
    socket.on('leave-game', async (gameId: string) => {
      try {
        socket.leave(gameId);

        const game = await prisma.game.findUnique({
          where: { id: gameId },
          include: { players: true }
        });

        if (game) {
          const gamePlayer = game.players.find(p => p.userId === socket.userId);
          if (gamePlayer) {
            await prisma.gamePlayer.update({
              where: { id: gamePlayer.id },
              data: { isConnected: false }
            });

            // Update game engine state
            const gameEngine = new GameEngine(game.currentState as any);
            gameEngine.updatePlayerConnection(gamePlayer.playerId, false);
            
            await prisma.game.update({
              where: { id: gameId },
              data: { currentState: gameEngine.getState() as any }
            });

            // Broadcast updated game state
            io.to(gameId).emit('game-state-updated', gameEngine.getState());
          }
        }
      } catch (error) {
        console.error('Error leaving game:', error);
      }
    });

    // Start game (host only)
    socket.on('start-game', async (gameId: string) => {
      try {
        const game = await prisma.game.findUnique({
          where: { id: gameId },
          include: { players: true }
        });

        if (!game) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        if (game.hostId !== socket.userId) {
          socket.emit('error', { message: 'Only host can start the game' });
          return;
        }

        const gameEngine = new GameEngine(game.currentState as any);
        const success = gameEngine.startGame();

        if (!success) {
          socket.emit('error', { message: 'Cannot start game' });
          return;
        }

        const updatedState = gameEngine.getState();

        await prisma.game.update({
          where: { id: gameId },
          data: { 
            status: 'programming',
            startedAt: new Date(),
            currentState: updatedState as any
          }
        });

        // Send push notifications to all players
        for (const player of game.players) {
          await sendPushNotification(
            player.userId,
            NotificationTemplates.gameStart(game.name, gameId)
          );
        }

        // Broadcast game started
        io.to(gameId).emit('game-started', updatedState);
      } catch (error) {
        console.error('Error starting game:', error);
        socket.emit('error', { message: 'Failed to start game' });
      }
    });

    // Execute turn (when all players ready)
    socket.on('execute-turn', async (gameId: string) => {
      try {
        const game = await prisma.game.findUnique({
          where: { id: gameId },
          include: { players: true }
        });

        if (!game) {
          socket.emit('error', { message: 'Game not found' });
          return;
        }

        const gameEngine = new GameEngine(game.currentState as any);
        
        if (!gameEngine.canExecuteTurn()) {
          socket.emit('error', { message: 'Cannot execute turn yet' });
          return;
        }

        // Execute the turn
        const results = await gameEngine.executeTurn();
        const updatedState = gameEngine.getState();

        // Save execution results to history
        for (const result of results) {
          const gamePlayer = game.players.find(p => p.playerId === result.playerId);
          if (gamePlayer) {
            await prisma.gameHistory.create({
              data: {
                gameId,
                userId: gamePlayer.userId,
                turn: game.turn,
                playerId: result.playerId,
                moves: gamePlayer.currentProgram as any,
                executionData: result as any
              }
            });
          }
        }

        // Update game state
        await prisma.game.update({
          where: { id: gameId },
          data: { 
            currentState: updatedState as any,
            turn: updatedState.turn,
            status: updatedState.status,
            winnerId: updatedState.winner,
            endedAt: updatedState.status === 'ended' ? new Date() : null
          }
        });

        // Reset player states for next turn
        if (updatedState.status === 'programming') {
          await prisma.gamePlayer.updateMany({
            where: { gameId },
            data: { 
              movesLocked: false,
              lockedAt: null,
              currentProgram: []
            }
          });
        }

        // Broadcast execution results
        io.to(gameId).emit('turn-executed', {
          results,
          gameState: updatedState
        });

        // Send push notifications for turn completion
        for (const player of game.players) {
          await sendPushNotification(
            player.userId,
            NotificationTemplates.turnComplete(game.name, gameId)
          );
        }

        if (updatedState.status === 'ended') {
          // Send push notifications for game end
          const winnerName = updatedState.winner 
            ? game.players.find(p => p.playerId === updatedState.winner)?.userId
            : undefined;
          
          for (const player of game.players) {
            await sendPushNotification(
              player.userId,
              NotificationTemplates.gameEnd(game.name, gameId, winnerName)
            );
          }

          io.to(gameId).emit('game-ended', {
            winner: updatedState.winner,
            gameState: updatedState
          });
        }
      } catch (error) {
        console.error('Error executing turn:', error);
        socket.emit('error', { message: 'Failed to execute turn' });
      }
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      console.log(`User ${socket.username} disconnected`);
      
      // Update connection status in all games
      try {
        const gamePlayers = await prisma.gamePlayer.findMany({
          where: { userId: socket.userId, isConnected: true },
          include: { game: true }
        });

        for (const gamePlayer of gamePlayers) {
          await prisma.gamePlayer.update({
            where: { id: gamePlayer.id },
            data: { isConnected: false }
          });

          // Update game engine state
          const gameEngine = new GameEngine(gamePlayer.game.currentState as any);
          gameEngine.updatePlayerConnection(gamePlayer.playerId, false);
          
          await prisma.game.update({
            where: { id: gamePlayer.gameId },
            data: { currentState: gameEngine.getState() as any }
          });

          // Broadcast updated game state
          io.to(gamePlayer.gameId).emit('game-state-updated', gameEngine.getState());
        }
      } catch (error) {
        console.error('Error handling disconnect:', error);
      }
    });
  });
};
