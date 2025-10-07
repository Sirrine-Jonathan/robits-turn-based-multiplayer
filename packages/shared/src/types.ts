// Base game types (from original Robits)
export interface Position {
  x: number;
  y: number;
}

export enum Direction {
  North = 0,
  East = 1,
  South = 2,
  West = 3
}

export enum CommandType {
  MoveForward = 'move_forward',
  TurnLeft = 'turn_left',
  TurnRight = 'turn_right'
}

export interface Command {
  type: CommandType;
  id: string;
}

export interface Robot {
  id: string;
  playerId: string;
  position: Position;
  facing: Direction;
  coinsCollected: number;
}

export enum GameElementType {
  ConveyorBelt = 'conveyor_belt',
  PushWall = 'push_wall',
  PitTrap = 'pit_trap',
  LaserBarrier = 'laser_barrier',
  CoinSpawner = 'coin_spawner',
  RotationTile = 'rotation_tile'
}

export interface ConveyorBelt {
  position: Position;
  direction: Direction;
}

export interface PushWall {
  position: Position;
  pushDirection: Direction;
  activeTurns: number[]; // Which turns it activates
}

export interface PitTrap {
  position: Position;
  openTurns: number[]; // Which turns it's open
}

export interface LaserBarrier {
  position: Position;
  activeTurns: number[]; // Which turns it blocks movement
}

export interface CoinSpawner {
  position: Position;
  spawnTurns: number[]; // Which turns it spawns coins
}

export interface RotationTile {
  position: Position;
  clockwise: boolean; // true = clockwise, false = counter-clockwise
}

export interface Board {
  width: number;
  height: number;
  coins: Position[];
  safeZone: Position;
  walls: Position[];
  conveyorBelts: ConveyorBelt[];
  pushWalls: PushWall[];
  pitTraps: PitTrap[];
  laserBarriers: LaserBarrier[];
  coinSpawners: CoinSpawner[];
  rotationTiles: RotationTile[];
}

export interface ConveyorBelt {
  position: Position;
  direction: Direction;
}

export interface PushWall {
  position: Position;
  pushDirection: Direction;
  activeTurns: number[];
}

export interface PitTrap {
  position: Position;
  openTurns: number[];
}

export interface LaserBarrier {
  position: Position;
  direction: Direction;
  activeTurns: number[];
}

export interface CoinSpawner {
  position: Position;
  spawnTurns: number[];
}

export interface RotationTile {
  position: Position;
  clockwise: boolean;
}

// Enhanced types for persistent version
export enum GameMode {
  RealTime = 'realtime',
  TurnBased = 'turnbased'
}

export enum GameStatus {
  Lobby = 'lobby',
  Programming = 'programming',
  Execution = 'execution',
  Ended = 'ended'
}

export enum GameVisibility {
  Private = 'private',
  Public = 'public',
  OpenInvite = 'open_invite'
}

export interface GameConfig {
  boardSize: number;
  wallDensity: number;
  coinDensity: number;
  turnTimeLimit: number; // in hours
  maxPlayers: number;
  mode: GameMode;
  visibility: GameVisibility;
}

export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Player {
  id: string;
  userId: string;
  name: string;
  isReady: boolean;
  isConnected: boolean;
  program: Command[];
  movesLocked: boolean;
  lockedAt?: Date;
}

export interface GameState {
  id: string;
  hostId: string;
  name: string;
  mode: GameMode;
  status: GameStatus;
  config: GameConfig;
  turn: number;
  players: Player[];
  robots: Robot[];
  board: Board;
  executionOrder: string[];
  currentExecutingPlayer?: string;
  winner?: string;
  turnDeadline?: Date;
  createdAt: Date;
  startedAt?: Date;
  endedAt?: Date;
}

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: Date;
  updatedAt: Date;
}

export interface GameInvitation {
  id: string;
  gameId: string;
  inviterId: string;
  inviteeId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserStats {
  userId: string;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  gamesTied: number;
  totalMoves: number;
  coinsCollected: number;
  averageGameDuration: number;
  favoriteGameMode: GameMode;
  createdAt: Date;
  updatedAt: Date;
}

export interface GameHistory {
  id: string;
  gameId: string;
  turn: number;
  playerId: string;
  moves: Command[];
  executionData: any;
  createdAt: Date;
}

// Utility classes
export class PositionUtils {
  static distance(a: Position, b: Position): number {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  static isAdjacent(a: Position, b: Position): boolean {
    return this.distance(a, b) === 1;
  }

  static isValid(pos: Position, boardWidth: number, boardHeight: number): boolean {
    return pos.x >= 0 && pos.x < boardWidth && pos.y >= 0 && pos.y < boardHeight;
  }

  static equals(a: Position, b: Position): boolean {
    return a.x === b.x && a.y === b.y;
  }
}

export class DirectionUtils {
  static getMovementDelta(direction: Direction): Position {
    switch (direction) {
      case Direction.North: return { x: 0, y: -1 };
      case Direction.East: return { x: 1, y: 0 };
      case Direction.South: return { x: 0, y: 1 };
      case Direction.West: return { x: -1, y: 0 };
    }
  }

  static rotateLeft(direction: Direction): Direction {
    return (direction + 3) % 4;
  }

  static rotateRight(direction: Direction): Direction {
    return (direction + 1) % 4;
  }

  static toString(direction: Direction): string {
    return ['North', 'East', 'South', 'West'][direction];
  }
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Authentication types
export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  displayName: string;
  password: string;
}

export interface AuthResponse extends ApiResponse<AuthUser> {
  token?: string;
  refreshToken?: string;
}
