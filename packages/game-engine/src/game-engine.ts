import {
  GameState,
  Player,
  Robot,
  Board,
  Command,
  Position,
  Direction,
  CommandType,
  PositionUtils,
  DirectionUtils,
  GameMode,
  GameStatus,
  GameConfig,
  GameUtils
} from '@robits/shared';

export interface MoveResult {
  success: boolean;
  newPosition?: Position;
  coinCollected?: boolean;
  reason?: string;
}

export interface ExecutionResult {
  command: Command;
  result: MoveResult;
}

export interface TurnExecutionResult {
  playerId: string;
  results: ExecutionResult[];
  finalPosition: Position;
  coinsCollected: number;
}

export class GameEngine {
  private state: GameState;

  constructor(gameState: GameState) {
    this.state = { ...gameState };
  }

  static createNewGame(
    hostId: string,
    name: string,
    config: GameConfig
  ): GameState {
    const gameId = GameUtils.generateGameId();
    const boardSize = config.boardSize;
    
    return {
      id: gameId,
      hostId,
      name,
      mode: config.mode,
      status: GameStatus.Lobby,
      config,
      turn: 1,
      players: [],
      robots: [],
      board: GameEngine.generateBoard(boardSize, config, 0), // 0 players initially
      executionOrder: [],
      createdAt: new Date()
    };
  }

  private static generateBoard(size: number, config: GameConfig, playerCount: number): Board {
    const walls = GameEngine.generateWalls(size, config, playerCount);
    const coins = GameEngine.generateCoins(size, config, playerCount, walls);
    
    return {
      width: size,
      height: size,
      coins,
      safeZone: { x: Math.floor(size / 2), y: Math.floor(size / 2) },
      walls
    };
  }

  private static generateWalls(size: number, config: GameConfig, playerCount: number): Position[] {
    const walls: Position[] = [];
    const wallCount = GameUtils.calculateBoardElements(size, Math.max(playerCount, 2), config.wallDensity);
    const centerBuffer = Math.floor(size * 0.2); // 20% buffer around center
    const edgeBuffer = 2; // Keep walls away from edges
    
    while (walls.length < wallCount) {
      const pos: Position = {
        x: Math.floor(Math.random() * (size - 2 * edgeBuffer)) + edgeBuffer,
        y: Math.floor(Math.random() * (size - 2 * edgeBuffer)) + edgeBuffer
      };
      
      const center = Math.floor(size / 2);
      const distanceFromCenter = Math.abs(pos.x - center) + Math.abs(pos.y - center);
      
      // Don't place walls too close to center or on existing walls
      if (distanceFromCenter > centerBuffer &&
          !walls.some(w => PositionUtils.equals(w, pos))) {
        walls.push(pos);
      }
    }
    
    return walls;
  }

  private static generateCoins(size: number, config: GameConfig, playerCount: number, walls: Position[]): Position[] {
    const coins: Position[] = [];
    // Generate many more coins: aim for roughly 1 coin per 15-20 tiles
    const coinCount = Math.max(
      Math.floor((size * size) / 16), // 1 coin per ~16 tiles
      20 // Minimum 20 coins
    );
    const victoryZoneBuffer = 2;
    const centerBuffer = Math.floor(size * 0.15);
    
    console.log(`🪙 Generating ${coinCount} coins for ${size}x${size} board`);
    
    // Helper function to check if position is valid for coin placement
    const isValidCoinPosition = (pos: Position): boolean => {
      const center = Math.floor(size / 2);
      const distanceFromCenter = Math.abs(pos.x - center) + Math.abs(pos.y - center);
      
      // Check basic constraints
      if (distanceFromCenter <= centerBuffer ||
          this.isInVictoryZone(pos, size) ||
          walls.some(w => PositionUtils.equals(w, pos))) {
        return false;
      }
      
      // Check no adjacent coins (Manhattan distance = 1)
      if (coins.some(c => PositionUtils.distance(c, pos) === 1)) {
        return false;
      }
      
      return true;
    };
    
    // Helper function to check if a position has a coin within 5 tiles
    const hasNearbyCoins = (pos: Position): boolean => {
      return coins.some(c => PositionUtils.distance(c, pos) <= 5);
    };
    
    // Place first coin randomly
    let attempts = 0;
    while (coins.length === 0 && attempts < 1000) {
      const pos: Position = {
        x: Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) + victoryZoneBuffer,
        y: Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) + victoryZoneBuffer
      };
      
      if (isValidCoinPosition(pos)) {
        coins.push(pos);
      }
      attempts++;
    }
    
    // Place remaining coins ensuring each is within 5 tiles of another
    attempts = 0;
    while (coins.length < coinCount && attempts < 10000) {
      const pos: Position = {
        x: Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) + victoryZoneBuffer,
        y: Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) + victoryZoneBuffer
      };
      
      if (isValidCoinPosition(pos) && hasNearbyCoins(pos)) {
        coins.push(pos);
      }
      attempts++;
    }
    
    console.log(`🪙 Successfully placed ${coins.length} coins`);
    return coins;
  }

  private static isInVictoryZone(position: Position, boardSize: number): boolean {
    const buffer = 1;
    return position.x <= buffer || 
           position.x >= boardSize - 1 - buffer || 
           position.y <= buffer || 
           position.y >= boardSize - 1 - buffer;
  }

  addPlayer(userId: string, username: string): boolean {
    if (this.state.status !== GameStatus.Lobby) {
      return false;
    }

    if (this.state.players.length >= this.state.config.maxPlayers) {
      return false;
    }

    if (this.state.players.find(p => p.userId === userId)) {
      return false; // Player already in game
    }

    const playerId = GameUtils.generateGameId();
    const player: Player = {
      id: playerId,
      userId,
      name: username,
      isReady: false,
      isConnected: true,
      program: [],
      movesLocked: false
    };

    this.state.players.push(player);
    
    // Create robot for player
    const startingPos = this.getStartingPosition(this.state.players.length - 1);
    const robot: Robot = {
      id: `robot-${playerId}`,
      playerId,
      position: startingPos,
      facing: this.getFacingDirection(startingPos),
      coinsCollected: 0
    };
    
    this.state.robots.push(robot);

    // Regenerate board with new player count
    this.state.board = GameEngine.generateBoard(
      this.state.config.boardSize,
      this.state.config,
      this.state.players.length
    );

    return true;
  }

  removePlayer(userId: string): boolean {
    const playerIndex = this.state.players.findIndex(p => p.userId === userId);
    if (playerIndex === -1) return false;

    const player = this.state.players[playerIndex];
    
    // Remove player and robot
    this.state.players.splice(playerIndex, 1);
    this.state.robots = this.state.robots.filter(r => r.playerId !== player.id);
    this.state.executionOrder = this.state.executionOrder.filter(id => id !== player.id);

    // If host left, assign new host
    if (this.state.hostId === userId && this.state.players.length > 0) {
      this.state.hostId = this.state.players[0].userId;
    }

    return true;
  }

  private getStartingPosition(playerIndex: number): Position {
    const size = this.state.board.width;
    const edgeBuffer = 1;
    
    // Create positions around the perimeter, spread out evenly
    const positions: Position[] = [];
    
    // For 2 players: opposite corners
    // For 3-4 players: spread around edges
    // For more players: distribute evenly around perimeter
    
    if (this.state.config.maxPlayers === 2) {
      positions.push(
        { x: edgeBuffer, y: edgeBuffer }, // Top-left
        { x: size - 1 - edgeBuffer, y: size - 1 - edgeBuffer } // Bottom-right
      );
    } else if (this.state.config.maxPlayers <= 4) {
      positions.push(
        { x: edgeBuffer, y: edgeBuffer }, // Top-left
        { x: size - 1 - edgeBuffer, y: edgeBuffer }, // Top-right
        { x: size - 1 - edgeBuffer, y: size - 1 - edgeBuffer }, // Bottom-right
        { x: edgeBuffer, y: size - 1 - edgeBuffer } // Bottom-left
      );
    } else {
      // For more players, distribute around perimeter
      const totalPositions = this.state.config.maxPlayers;
      const perimeter = (size - 2 * edgeBuffer) * 4;
      
      for (let i = 0; i < totalPositions; i++) {
        const progress = i / totalPositions;
        const perimeterPos = Math.floor(progress * perimeter);
        const sideLength = size - 2 * edgeBuffer;
        
        if (perimeterPos < sideLength) {
          // Top edge
          positions.push({ x: edgeBuffer + perimeterPos, y: edgeBuffer });
        } else if (perimeterPos < sideLength * 2) {
          // Right edge
          positions.push({ x: size - 1 - edgeBuffer, y: edgeBuffer + (perimeterPos - sideLength) });
        } else if (perimeterPos < sideLength * 3) {
          // Bottom edge
          positions.push({ x: size - 1 - edgeBuffer - (perimeterPos - sideLength * 2), y: size - 1 - edgeBuffer });
        } else {
          // Left edge
          positions.push({ x: edgeBuffer, y: size - 1 - edgeBuffer - (perimeterPos - sideLength * 3) });
        }
      }
    }
    
    return positions[playerIndex % positions.length];
  }

  private getFacingDirection(position: Position): Direction {
    const center = Math.floor(this.state.board.width / 2);
    const dx = center - position.x;
    const dy = center - position.y;
    
    // Face toward center
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx > 0 ? Direction.East : Direction.West;
    } else {
      return dy > 0 ? Direction.South : Direction.North;
    }
  }

  startGame(): boolean {
    if (this.state.status !== GameStatus.Lobby) return false;
    if (this.state.players.length < 2) return false;

    this.state.status = GameStatus.Programming;
    this.state.startedAt = new Date();
    this.state.executionOrder = this.state.players.map(p => p.id);
    
    // Set turn deadline
    if (this.state.mode === GameMode.TurnBased) {
      this.state.turnDeadline = new Date(
        Date.now() + this.state.config.turnTimeLimit * 60 * 60 * 1000
      );
    }

    return true;
  }

  submitPlayerMoves(playerId: string, moves: Command[]): boolean {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player || player.movesLocked) return false;
    if (this.state.status !== GameStatus.Programming) return false;

    player.program = moves.slice(0, 7); // Max 7 commands
    return true;
  }

  lockPlayerMoves(playerId: string): boolean {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player || player.movesLocked) return false;
    if (this.state.status !== GameStatus.Programming) return false;

    player.movesLocked = true;
    player.lockedAt = new Date();
    
    // Update execution order based on lock time
    this.updateExecutionOrder();
    
    return true;
  }

  private updateExecutionOrder(): void {
    const lockedPlayers = this.state.players
      .filter(p => p.movesLocked && p.lockedAt)
      .sort((a, b) => a.lockedAt!.getTime() - b.lockedAt!.getTime());
    
    const unlockedPlayers = this.state.players
      .filter(p => !p.movesLocked);
    
    this.state.executionOrder = [
      ...lockedPlayers.map(p => p.id),
      ...unlockedPlayers.map(p => p.id)
    ];
  }

  canExecuteTurn(): boolean {
    if (this.state.status !== GameStatus.Programming) return false;
    
    // For turn-based: all players must lock moves or deadline passed
    if (this.state.mode === GameMode.TurnBased) {
      const allLocked = this.state.players.every(p => p.movesLocked);
      const deadlinePassed = this.state.turnDeadline ? new Date() > this.state.turnDeadline : false;
      return allLocked || deadlinePassed;
    }
    
    // For real-time: all players must be ready
    return this.state.players.every(p => p.isReady);
  }

  async executeTurn(): Promise<TurnExecutionResult[]> {
    if (!this.canExecuteTurn()) {
      throw new Error('Cannot execute turn - conditions not met');
    }

    this.state.status = GameStatus.Execution;
    const results: TurnExecutionResult[] = [];

    // Execute moves for each player in order
    for (const playerId of this.state.executionOrder) {
      const player = this.state.players.find(p => p.id === playerId);
      const robot = this.state.robots.find(r => r.playerId === playerId);
      
      if (!player || !robot) continue;

      const playerResults: ExecutionResult[] = [];
      
      // Execute each command in the player's program
      for (const command of player.program) {
        const result = this.executeCommand(playerId, command);
        playerResults.push({ command, result });
        
        // Add delay for animation in real-time mode
        if (this.state.mode === GameMode.RealTime) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      results.push({
        playerId,
        results: playerResults,
        finalPosition: robot.position,
        coinsCollected: robot.coinsCollected
      });
    }

    // Check for victory condition
    const winner = this.checkVictoryCondition();
    if (winner) {
      this.state.status = GameStatus.Ended;
      this.state.winner = winner;
      this.state.endedAt = new Date();
    } else {
      this.startNewTurn();
    }

    return results;
  }

  private executeCommand(playerId: string, command: Command): MoveResult {
    const robot = this.state.robots.find(r => r.playerId === playerId);
    if (!robot) {
      return { success: false, reason: 'Robot not found' };
    }

    switch (command.type) {
      case CommandType.MoveForward:
        return this.moveRobotForward(robot);
      case CommandType.TurnLeft:
        robot.facing = DirectionUtils.rotateLeft(robot.facing);
        return { success: true };
      case CommandType.TurnRight:
        robot.facing = DirectionUtils.rotateRight(robot.facing);
        return { success: true };
      default:
        return { success: false, reason: 'Invalid command' };
    }
  }

  private moveRobotForward(robot: Robot): MoveResult {
    const delta = DirectionUtils.getMovementDelta(robot.facing);
    const newPosition: Position = {
      x: robot.position.x + delta.x,
      y: robot.position.y + delta.y
    };

    // Check boundaries
    if (!PositionUtils.isValid(newPosition, this.state.board.width, this.state.board.height)) {
      return { success: false, reason: 'Boundary collision' };
    }

    // Check wall collisions
    if (this.state.board.walls.some(wall => PositionUtils.equals(wall, newPosition))) {
      return { success: false, reason: 'Wall collision' };
    }

    // Check robot collisions
    if (this.state.robots.some(r => r.id !== robot.id && PositionUtils.equals(r.position, newPosition))) {
      return { success: false, reason: 'Robot collision' };
    }

    // Move robot
    robot.position = newPosition;

    // Check for coin collection
    const coinIndex = this.state.board.coins.findIndex(coin => 
      PositionUtils.equals(coin, newPosition)
    );
    
    let coinCollected = false;
    if (coinIndex !== -1) {
      this.state.board.coins.splice(coinIndex, 1);
      robot.coinsCollected++;
      coinCollected = true;
    }

    return { 
      success: true, 
      newPosition,
      coinCollected 
    };
  }

  private checkVictoryCondition(): string | null {
    for (const robot of this.state.robots) {
      if (robot.coinsCollected >= 3 && 
          GameEngine.isInVictoryZone(robot.position, this.state.board.width)) {
        return robot.playerId;
      }
    }
    return null;
  }

  private startNewTurn(): void {
    // Reset player states for new turn
    this.state.players.forEach(player => {
      player.program = [];
      player.isReady = false;
      player.movesLocked = false;
      player.lockedAt = undefined;
    });
    
    this.state.turn++;
    this.state.status = GameStatus.Programming;
    
    // Set new turn deadline for turn-based games
    if (this.state.mode === GameMode.TurnBased) {
      this.state.turnDeadline = new Date(
        Date.now() + this.state.config.turnTimeLimit * 60 * 60 * 1000
      );
    }
  }

  getState(): Readonly<GameState> {
    return { ...this.state };
  }

  getPlayer(playerId: string): Player | null {
    return this.state.players.find(p => p.id === playerId) || null;
  }

  getRobot(playerId: string): Robot | null {
    return this.state.robots.find(r => r.playerId === playerId) || null;
  }

  updatePlayerConnection(playerId: string, connected: boolean): void {
    const player = this.state.players.find(p => p.id === playerId);
    if (player) {
      player.isConnected = connected;
    }
  }
}
