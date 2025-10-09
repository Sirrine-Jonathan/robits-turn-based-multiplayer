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
  GameUtils,
  ConveyorBelt,
  PushWall,
  PitTrap,
  LaserBarrier,
  CoinSpawner,
  RotationTile,
} from "@robits/shared";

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
      createdAt: new Date(),
    };
  }

  private static generateBoard(
    size: number,
    config: GameConfig,
    playerCount: number
  ): Board {
    const walls = GameEngine.generateWalls(size, config, playerCount);
    const coins = GameEngine.generateCoins(size, config, playerCount, walls);
    const conveyorBelts = GameEngine.generateConveyorBelts(size, walls);
    const pushWalls = GameEngine.generatePushWalls(size, walls);
    const pitTraps = GameEngine.generatePitTraps(size, walls);
    const laserBarriers = GameEngine.generateLaserBarriers(size, walls);
    const coinSpawners = GameEngine.generateCoinSpawners(size, walls);
    const rotationTiles = GameEngine.generateRotationTiles(size, walls);

    console.log(`🎮 Generated board elements:`, {
      conveyorBelts: conveyorBelts.length,
      pushWalls: pushWalls.length,
      pitTraps: pitTraps.length,
      laserBarriers: laserBarriers.length,
      coinSpawners: coinSpawners.length,
      rotationTiles: rotationTiles.length,
    });

    return {
      width: size,
      height: size,
      coins,
      safeZone: { x: Math.floor(size / 2), y: Math.floor(size / 2) },
      walls,
      conveyorBelts,
      pushWalls,
      pitTraps,
      laserBarriers,
      coinSpawners,
      rotationTiles,
    };
  }

  private static generateWalls(
    size: number,
    config: GameConfig,
    playerCount: number
  ): Position[] {
    const walls: Position[] = [];
    const wallCount = GameUtils.calculateBoardElements(
      size,
      Math.max(playerCount, 2),
      config.wallDensity
    );
    const centerBuffer = Math.floor(size * 0.2); // 20% buffer around center
    const edgeBuffer = 2; // Keep walls away from edges

    while (walls.length < wallCount) {
      const pos: Position = {
        x: Math.floor(Math.random() * (size - 2 * edgeBuffer)) + edgeBuffer,
        y: Math.floor(Math.random() * (size - 2 * edgeBuffer)) + edgeBuffer,
      };

      const center = Math.floor(size / 2);
      const distanceFromCenter =
        Math.abs(pos.x - center) + Math.abs(pos.y - center);

      // Don't place walls too close to center or on existing walls
      if (
        distanceFromCenter > centerBuffer &&
        !walls.some((w) => PositionUtils.equals(w, pos))
      ) {
        walls.push(pos);
      }
    }

    return walls;
  }

  private static generateCoins(
    size: number,
    config: GameConfig,
    playerCount: number,
    walls: Position[]
  ): Position[] {
    const coins: Position[] = [];
    // Generate many more coins: aim for roughly 1 coin per 15-20 tiles
    const coinCount = Math.max(
      Math.floor((size * size) / 16), // 1 coin per ~16 tiles
      20 // Minimum 20 coins
    );
    const victoryZoneBuffer = 2;

    console.log(`🪙 Generating ${coinCount} coins for ${size}x${size} board`);

    // Helper function to check if position is valid for coin placement
    const isValidCoinPosition = (pos: Position): boolean => {
      // Check basic constraints
      if (
        this.isInVictoryZone(pos, size) ||
        walls.some((w) => PositionUtils.equals(w, pos))
      ) {
        return false;
      }

      // Check no adjacent coins (Manhattan distance = 1)
      if (coins.some((c) => PositionUtils.distance(c, pos) === 1)) {
        return false;
      }

      return true;
    };

    // Helper function to check if a position has a coin within 5 tiles
    const hasNearbyCoins = (pos: Position): boolean => {
      return coins.some((c) => PositionUtils.distance(c, pos) <= 5);
    };

    // Place first coin randomly
    let attempts = 0;
    while (coins.length === 0 && attempts < 1000) {
      const pos: Position = {
        x:
          Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) +
          victoryZoneBuffer,
        y:
          Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) +
          victoryZoneBuffer,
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
        x:
          Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) +
          victoryZoneBuffer,
        y:
          Math.floor(Math.random() * (size - 2 * victoryZoneBuffer)) +
          victoryZoneBuffer,
      };

      if (isValidCoinPosition(pos) && hasNearbyCoins(pos)) {
        coins.push(pos);
      }
      attempts++;
    }

    console.log(`🪙 Successfully placed ${coins.length} coins`);
    return coins;
  }

  private static isInVictoryZone(
    position: Position,
    boardSize: number
  ): boolean {
    const buffer = 1;
    return (
      position.x <= buffer ||
      position.x >= boardSize - 1 - buffer ||
      position.y <= buffer ||
      position.y >= boardSize - 1 - buffer
    );
  }

  private static generateConveyorBelts(
    size: number,
    walls: Position[]
  ): ConveyorBelt[] {
    const belts: ConveyorBelt[] = [];
    const count = Math.floor(size / 6); // Fewer chains

    for (let i = 0; i < count; i++) {
      const startPos = this.getRandomValidPosition(
        size,
        walls,
        belts.map((b) => b.position)
      );
      if (!startPos) continue;

      // Create a chain of 3-6 conveyor belts
      const chainLength = 3 + Math.floor(Math.random() * 4);
      const direction = Math.floor(Math.random() * 4) as Direction;

      let currentPos = startPos;
      for (let j = 0; j < chainLength; j++) {
        // Check if position is valid and not occupied
        const isValid =
          currentPos.x >= 0 &&
          currentPos.x < size &&
          currentPos.y >= 0 &&
          currentPos.y < size &&
          !walls.some((w) => PositionUtils.equals(w, currentPos)) &&
          !belts.some((b) => PositionUtils.equals(b.position, currentPos)) &&
          !this.isInVictoryZone(currentPos, size);

        if (isValid) {
          belts.push({
            position: { ...currentPos },
            direction,
          });
        }

        // Move to next position in chain
        const delta = DirectionUtils.getMovementDelta(direction);
        currentPos = {
          x: currentPos.x + delta.x,
          y: currentPos.y + delta.y,
        };
      }
    }
    return belts;
  }

  private static generatePushWalls(
    size: number,
    walls: Position[]
  ): PushWall[] {
    const pushWalls: PushWall[] = [];
    const count = Math.floor(size / 6); // Even fewer

    for (let i = 0; i < count; i++) {
      const pos = this.getRandomValidPosition(size, walls, []);
      if (pos) {
        pushWalls.push({
          position: pos,
          pushDirection: Math.floor(Math.random() * 4) as Direction,
          activeTurns: [3, 6, 9], // Every 3rd turn
        });
      }
    }
    return pushWalls;
  }

  private static generatePitTraps(size: number, walls: Position[]): PitTrap[] {
    const traps: PitTrap[] = [];
    const count = Math.floor(size / 8); // Very few

    for (let i = 0; i < count; i++) {
      const pos = this.getRandomValidPosition(size, walls, []);
      if (pos) {
        traps.push({
          position: pos,
          openTurns: [4, 8, 12], // Every 4th turn
        });
      }
    }
    return traps;
  }

  private static generateLaserBarriers(
    size: number,
    walls: Position[]
  ): LaserBarrier[] {
    const barriers: LaserBarrier[] = [];
    const count = Math.floor(size / 8); // Fewer pairs

    for (let i = 0; i < count; i++) {
      const pos1 = this.getRandomValidPosition(
        size,
        walls,
        barriers.map((b) => b.position)
      );
      if (!pos1) continue;

      // Create a pair - either horizontal or vertical
      const isHorizontal = Math.random() > 0.5;
      const distance = 2 + Math.floor(Math.random() * 4); // 2-5 tiles apart

      const pos2: Position = isHorizontal
        ? { x: pos1.x + distance, y: pos1.y }
        : { x: pos1.x, y: pos1.y + distance };

      // Check if second position is valid
      if (
        pos2.x >= 0 &&
        pos2.x < size &&
        pos2.y >= 0 &&
        pos2.y < size &&
        !walls.some((w) => PositionUtils.equals(w, pos2)) &&
        !barriers.some((b) => PositionUtils.equals(b.position, pos2))
      ) {
        const activeTurns = [2, 4, 6, 8, 10]; // Even turns
        const direction = isHorizontal ? Direction.East : Direction.South;

        barriers.push({
          position: pos1,
          direction,
          activeTurns,
        });

        barriers.push({
          position: pos2,
          direction,
          activeTurns,
        });
      }
    }
    return barriers;
  }

  private static generateCoinSpawners(
    size: number,
    walls: Position[]
  ): CoinSpawner[] {
    const spawners: CoinSpawner[] = [];
    const count = Math.floor(size / 10); // Very few

    for (let i = 0; i < count; i++) {
      const pos = this.getRandomValidPosition(size, walls, []);
      if (pos) {
        spawners.push({
          position: pos,
          spawnTurns: [5, 10, 15], // Every 5th turn
        });
      }
    }
    return spawners;
  }

  private static generateRotationTiles(
    size: number,
    walls: Position[]
  ): RotationTile[] {
    const tiles: RotationTile[] = [];
    const count = Math.floor(size / 4);

    for (let i = 0; i < count; i++) {
      const pos = this.getRandomValidPosition(size, walls, []);
      if (pos) {
        tiles.push({
          position: pos,
          clockwise: Math.random() > 0.5,
        });
      }
    }
    return tiles;
  }

  private static getRandomValidPosition(
    size: number,
    walls: Position[],
    occupied: Position[]
  ): Position | null {
    const buffer = 2;
    let attempts = 0;

    while (attempts < 100) {
      const pos: Position = {
        x: Math.floor(Math.random() * (size - 2 * buffer)) + buffer,
        y: Math.floor(Math.random() * (size - 2 * buffer)) + buffer,
      };

      const isOccupied =
        walls.some((w) => PositionUtils.equals(w, pos)) ||
        occupied.some((o) => PositionUtils.equals(o, pos)) ||
        this.isInVictoryZone(pos, size);

      if (!isOccupied) {
        return pos;
      }
      attempts++;
    }
    return null;
  }

  addPlayer(userId: string, username: string): boolean {
    if (this.state.status !== GameStatus.Lobby) {
      return false;
    }

    if (this.state.players.length >= this.state.config.maxPlayers) {
      return false;
    }

    if (this.state.players.find((p) => p.userId === userId)) {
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
      movesLocked: false,
    };

    this.state.players.push(player);

    // Create robot for player
    const startingPos = this.getStartingPosition(this.state.players.length - 1);
    const robot: Robot = {
      id: `robot-${playerId}`,
      playerId,
      position: startingPos,
      facing: this.getFacingDirection(startingPos),
      coinsCollected: 0,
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
    const playerIndex = this.state.players.findIndex(
      (p) => p.userId === userId
    );
    if (playerIndex === -1) return false;

    const player = this.state.players[playerIndex];

    // Remove player and robot
    this.state.players.splice(playerIndex, 1);
    this.state.robots = this.state.robots.filter(
      (r) => r.playerId !== player.id
    );
    this.state.executionOrder = this.state.executionOrder.filter(
      (id) => id !== player.id
    );

    // If host left, assign new host
    if (this.state.hostId === userId && this.state.players.length > 0) {
      this.state.hostId = this.state.players[0].userId;
    }

    return true;
  }

  private getStartingPosition(playerIndex: number): Position {
    const size = this.state.board.width;
    const edgeBuffer = 1;

    // Generate all possible perimeter positions
    const perimeterPositions: Position[] = [];

    // Top edge (excluding corners to avoid clustering)
    for (let x = edgeBuffer + 1; x < size - 1 - edgeBuffer; x++) {
      perimeterPositions.push({ x, y: edgeBuffer });
    }

    // Right edge (excluding corners)
    for (let y = edgeBuffer + 1; y < size - 1 - edgeBuffer; y++) {
      perimeterPositions.push({ x: size - 1 - edgeBuffer, y });
    }

    // Bottom edge (excluding corners)
    for (let x = size - 2 - edgeBuffer; x > edgeBuffer; x--) {
      perimeterPositions.push({ x, y: size - 1 - edgeBuffer });
    }

    // Left edge (excluding corners)
    for (let y = size - 2 - edgeBuffer; y > edgeBuffer; y--) {
      perimeterPositions.push({ x: edgeBuffer, y });
    }

    // Add corners as fallback positions
    perimeterPositions.push(
      { x: edgeBuffer, y: edgeBuffer }, // Top-left
      { x: size - 1 - edgeBuffer, y: edgeBuffer }, // Top-right
      { x: size - 1 - edgeBuffer, y: size - 1 - edgeBuffer }, // Bottom-right
      { x: edgeBuffer, y: size - 1 - edgeBuffer } // Bottom-left
    );

    // Filter out positions already occupied by other robots
    const occupiedPositions = this.state.robots.map((r) => r.position);
    const availablePositions = perimeterPositions.filter(
      (pos) =>
        !occupiedPositions.some(
          (occupied) => occupied.x === pos.x && occupied.y === pos.y
        )
    );

    // If no available positions (shouldn't happen), use any perimeter position
    const positionsToChooseFrom =
      availablePositions.length > 0 ? availablePositions : perimeterPositions;

    // Select a random position from available positions
    const randomIndex = Math.floor(
      Math.random() * positionsToChooseFrom.length
    );
    return positionsToChooseFrom[randomIndex];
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
    this.state.executionOrder = this.state.players.map((p) => p.id);

    // Set turn deadline
    if (this.state.mode === GameMode.TurnBased) {
      this.state.turnDeadline = new Date(
        Date.now() + this.state.config.turnTimeLimit * 60 * 60 * 1000
      );
    }

    return true;
  }

  submitPlayerMoves(playerId: string, moves: Command[]): boolean {
    const player = this.state.players.find((p) => p.id === playerId);
    if (!player || player.movesLocked) return false;
    if (this.state.status !== GameStatus.Programming) return false;

    player.program = moves.slice(0, 7); // Max 7 commands
    return true;
  }

  lockPlayerMoves(playerId: string): boolean {
    const player = this.state.players.find((p) => p.id === playerId);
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
      .filter((p) => p.movesLocked && p.lockedAt)
      .sort((a, b) => a.lockedAt!.getTime() - b.lockedAt!.getTime());

    const unlockedPlayers = this.state.players.filter((p) => !p.movesLocked);

    this.state.executionOrder = [
      ...lockedPlayers.map((p) => p.id),
      ...unlockedPlayers.map((p) => p.id),
    ];
  }

  canExecuteTurn(): boolean {
    if (this.state.status !== GameStatus.Programming) return false;

    // For turn-based: all players must lock moves or deadline passed
    if (this.state.mode === GameMode.TurnBased) {
      const allLocked = this.state.players.every((p) => p.movesLocked);
      const deadlinePassed = this.state.turnDeadline
        ? new Date() > this.state.turnDeadline
        : false;
      return allLocked || deadlinePassed;
    }

    // For real-time: all players must be ready
    return this.state.players.every((p) => p.isReady);
  }

  async executeTurn(): Promise<TurnExecutionResult[]> {
    if (!this.canExecuteTurn()) {
      throw new Error("Cannot execute turn - conditions not met");
    }

    this.state.status = GameStatus.Execution;

    // Apply turn start effects (push walls, coin spawners)
    this.applyTurnStartEffects();

    const results: TurnExecutionResult[] = [];

    // Execute moves for each player in order
    for (const playerId of this.state.executionOrder) {
      const player = this.state.players.find((p) => p.id === playerId);
      const robot = this.state.robots.find((r) => r.playerId === playerId);

      if (!player || !robot) continue;

      const playerResults: ExecutionResult[] = [];

      // Execute each command in the player's program
      for (const command of player.program) {
        const result = this.executeCommand(playerId, command);
        playerResults.push({ command, result });

        // Add delay for animation in real-time mode
        if (this.state.mode === GameMode.RealTime) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }

      results.push({
        playerId,
        results: playerResults,
        finalPosition: robot.position,
        coinsCollected: robot.coinsCollected,
      });

      // Check for victory condition after each player's execution
      const winner = this.checkVictoryCondition();
      if (winner) {
        this.state.status = GameStatus.Ended;
        this.state.winner = winner;
        this.state.endedAt = new Date();
        return results; // Return immediately when winner is found
      }
    }

    // If no winner found, start new turn
    this.startNewTurn();
    return results;
  }

  private executeCommand(playerId: string, command: Command): MoveResult {
    const robot = this.state.robots.find((r) => r.playerId === playerId);
    if (!robot) {
      return { success: false, reason: "Robot not found" };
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
        return { success: false, reason: "Invalid command" };
    }
  }

  private moveRobotForward(robot: Robot): MoveResult {
    const delta = DirectionUtils.getMovementDelta(robot.facing);
    const newPosition: Position = {
      x: robot.position.x + delta.x,
      y: robot.position.y + delta.y,
    };

    // Check boundaries
    if (
      !PositionUtils.isValid(
        newPosition,
        this.state.board.width,
        this.state.board.height
      )
    ) {
      return { success: false, reason: "Boundary collision" };
    }

    // Check wall collisions
    if (
      this.state.board.walls.some((wall) =>
        PositionUtils.equals(wall, newPosition)
      )
    ) {
      return { success: false, reason: "Wall collision" };
    }

    // Check laser barrier collisions
    const activeBarrier = this.state.board.laserBarriers?.find(
      (barrier) =>
        PositionUtils.equals(barrier.position, newPosition) &&
        barrier.activeTurns.includes(this.state.turn)
    );
    if (activeBarrier) {
      return { success: false, reason: "Laser barrier active" };
    }

    // Check robot collisions
    if (
      this.state.robots.some(
        (r) =>
          r.id !== robot.id && PositionUtils.equals(r.position, newPosition)
      )
    ) {
      return { success: false, reason: "Robot collision" };
    }

    // Check pit traps
    const openPit = this.state.board.pitTraps?.find(
      (pit) =>
        PositionUtils.equals(pit.position, newPosition) &&
        pit.openTurns.includes(this.state.turn)
    );
    if (openPit) {
      // Robot falls in pit - respawn at starting position with coin penalty
      robot.position = this.getStartingPosition(
        this.state.robots.indexOf(robot)
      );
      robot.coinsCollected = Math.max(0, robot.coinsCollected - 1);
      return {
        success: true,
        newPosition: robot.position,
        reason: "Fell in pit",
      };
    }

    // Move robot
    robot.position = newPosition;

    // Apply post-move effects
    this.applyPostMoveEffects(robot);

    // Check for coin collection
    const coinIndex = this.state.board.coins.findIndex((coin) =>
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
      coinCollected,
    };
  }

  private applyPostMoveEffects(robot: Robot): void {
    // Conveyor belt effect
    const conveyorBelt = this.state.board.conveyorBelts?.find((belt) =>
      PositionUtils.equals(belt.position, robot.position)
    );
    if (conveyorBelt) {
      const delta = DirectionUtils.getMovementDelta(conveyorBelt.direction);
      const pushedPosition: Position = {
        x: robot.position.x + delta.x,
        y: robot.position.y + delta.y,
      };

      // Only push if valid position
      if (
        PositionUtils.isValid(
          pushedPosition,
          this.state.board.width,
          this.state.board.height
        ) &&
        !this.state.board.walls.some((wall) =>
          PositionUtils.equals(wall, pushedPosition)
        ) &&
        !this.state.robots.some(
          (r) =>
            r.id !== robot.id &&
            PositionUtils.equals(r.position, pushedPosition)
        )
      ) {
        robot.position = pushedPosition;
      }
    }

    // Rotation tile effect
    const rotationTile = this.state.board.rotationTiles?.find((tile) =>
      PositionUtils.equals(tile.position, robot.position)
    );
    if (rotationTile) {
      robot.facing = rotationTile.clockwise
        ? DirectionUtils.rotateRight(robot.facing)
        : DirectionUtils.rotateLeft(robot.facing);
    }
  }

  private applyTurnStartEffects(): void {
    // Push wall effects
    this.state.board.pushWalls?.forEach((pushWall) => {
      if (pushWall.activeTurns.includes(this.state.turn)) {
        const delta = DirectionUtils.getMovementDelta(pushWall.pushDirection);

        // Find robots adjacent to push wall
        this.state.robots.forEach((robot) => {
          const distanceToWall = PositionUtils.distance(
            robot.position,
            pushWall.position
          );
          if (distanceToWall === 1) {
            const pushedPosition: Position = {
              x: robot.position.x + delta.x,
              y: robot.position.y + delta.y,
            };

            // Only push if valid position
            if (
              PositionUtils.isValid(
                pushedPosition,
                this.state.board.width,
                this.state.board.height
              ) &&
              !this.state.board.walls.some((wall) =>
                PositionUtils.equals(wall, pushedPosition)
              ) &&
              !this.state.robots.some(
                (r) =>
                  r.id !== robot.id &&
                  PositionUtils.equals(r.position, pushedPosition)
              )
            ) {
              robot.position = pushedPosition;
            }
          }
        });
      }
    });

    // Coin spawner effects
    this.state.board.coinSpawners?.forEach((spawner) => {
      if (spawner.spawnTurns.includes(this.state.turn)) {
        // Only spawn if position is empty
        const isEmpty =
          !this.state.board.coins.some((coin) =>
            PositionUtils.equals(coin, spawner.position)
          ) &&
          !this.state.robots.some((robot) =>
            PositionUtils.equals(robot.position, spawner.position)
          );

        if (isEmpty) {
          this.state.board.coins.push({ ...spawner.position });
        }
      }
    });
  }

  private checkVictoryCondition(): string | null {
    for (const robot of this.state.robots) {
      if (
        robot.coinsCollected >= 3 &&
        GameEngine.isInVictoryZone(robot.position, this.state.board.width)
      ) {
        return robot.playerId;
      }
    }
    return null;
  }

  private startNewTurn(): void {
    // Reset player states for new turn
    this.state.players.forEach((player) => {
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
    return this.state.players.find((p) => p.id === playerId) || null;
  }

  getRobot(playerId: string): Robot | null {
    return this.state.robots.find((r) => r.playerId === playerId) || null;
  }

  updatePlayerConnection(playerId: string, connected: boolean): void {
    const player = this.state.players.find((p) => p.id === playerId);
    if (player) {
      player.isConnected = connected;
    }
  }
}
