// Copied from @robits/shared for frontend compatibility

export interface Position {
  x: number;
  y: number;
}

export enum Direction {
  North = 0,
  East = 1,
  South = 2,
  West = 3,
}

export enum CommandType {
  MoveForward = "move_forward",
  TurnLeft = "turn_left",
  TurnRight = "turn_right",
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
  ConveyorBelt = "conveyor_belt",
  PushWall = "push_wall",
  PitTrap = "pit_trap",
  LaserBarrier = "laser_barrier",
  CoinSpawner = "coin_spawner",
  RotationTile = "rotation_tile",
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

export interface Board {
  width: number;
  height: number;
  coins: Position[];
  safeZone: Position;
  walls: Position[];
  conveyorBelts?: ConveyorBelt[];
  pushWalls?: PushWall[];
  pitTraps?: PitTrap[];
  laserBarriers?: LaserBarrier[];
  coinSpawners?: CoinSpawner[];
  rotationTiles?: RotationTile[];
}

export enum GameMode {
  RealTime = "realtime",
  TurnBased = "turnbased",
}

export enum GameStatus {
  Lobby = "lobby",
  Programming = "programming",
  Execution = "execution",
  Ended = "ended",
}

export enum GameVisibility {
  Private = "private",
  Public = "public",
  OpenInvite = "open_invite",
}

export interface GameConfig {
  boardSize: number;
  wallDensity: number;
  coinDensity: number;
  turnTimeLimit: number;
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
  executionHistory?: any[];
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  isPrivate: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  isPrivate: boolean;
  friendsCount: number;
  gamesPlayed: number;
  gamesWon: number;
  createdAt: Date;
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
  confirmPassword?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    totalPages: number;
    currentPage: number;
    totalItems: number;
  };
}

export interface AuthResponse extends ApiResponse<AuthUser> {
  token?: string;
  refreshToken?: string;
}

// Constants
export const GAME_CONSTANTS = {
  BOARD_WIDTH: 25,
  BOARD_HEIGHT: 25,
  MAX_PROGRAM_LENGTH: 7,
  COINS_TO_WIN: 3,
  MAX_PLAYERS: 10,
  MIN_PLAYERS: 2,
  ANIMATION_DURATION: 400,
  STEP_DELAY: 800,

  DEFAULT_TURN_TIME_LIMIT: 1,
  TURN_TIME_PRESETS: [1, 24, 72, 168],

  BOARD_SIZE_OPTIONS: [15, 20, 25, 30],
  DEFAULT_BOARD_SIZE: 25,

  WALL_DENSITY_OPTIONS: [1, 2, 3, 4],
  COIN_DENSITY_OPTIONS: [2, 3, 4, 5],
  DEFAULT_WALL_DENSITY: 2,
  DEFAULT_COIN_DENSITY: 2,
};

export const COLORS = {
  PLAYERS: [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#96CEB4",
    "#FFEAA7",
    "#DDA0DD",
    "#98D8C8",
    "#F7DC6F",
    "#BB8FCE",
    "#85C1E9",
  ],
  BOARD: {
    BACKGROUND: "#2C3E50",
    GRID: "#34495E",
    SAFE_ZONE: "#27AE60",
    VICTORY_ZONE: "#27AE60",
    COIN: "#F1C40F",
    WALL: "#7F8C8D",
  },
};

// Utility classes
export class PositionUtils {
  static distance(a: Position, b: Position): number {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  static isAdjacent(a: Position, b: Position): boolean {
    return this.distance(a, b) === 1;
  }

  static isValid(
    pos: Position,
    boardWidth: number,
    boardHeight: number
  ): boolean {
    return (
      pos.x >= 0 && pos.x < boardWidth && pos.y >= 0 && pos.y < boardHeight
    );
  }

  static equals(a: Position, b: Position): boolean {
    return a.x === b.x && a.y === b.y;
  }
}

export class DirectionUtils {
  static getMovementDelta(direction: Direction): Position {
    switch (direction) {
      case Direction.North:
        return { x: 0, y: -1 };
      case Direction.East:
        return { x: 1, y: 0 };
      case Direction.South:
        return { x: 0, y: 1 };
      case Direction.West:
        return { x: -1, y: 0 };
    }
  }

  static rotateLeft(direction: Direction): Direction {
    return (direction + 3) % 4;
  }

  static rotateRight(direction: Direction): Direction {
    return (direction + 1) % 4;
  }

  static toString(direction: Direction): string {
    return ["North", "East", "South", "West"][direction];
  }
}

export class ValidationUtils {
  static validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  static validateUsername(username: string): boolean {
    return (
      username.length >= 3 &&
      username.length <= 20 &&
      /^[a-zA-Z0-9_-]+$/.test(username)
    );
  }

  static validatePassword(password: string): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push("Password must be at least 8 characters long");
    }

    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }

    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }

    if (!/\d/.test(password)) {
      errors.push("Password must contain at least one number");
    }

    return { valid: errors.length === 0, errors };
  }

  static validateDisplayName(displayName: string): boolean {
    return displayName.length >= 1 && displayName.length <= 50;
  }
}

export class GameUtils {
  static generateGameId(): string {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  }

  static generateCommandId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}

export class DateUtils {
  static formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return "just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }

  static formatTimeRemaining(deadline: Date): string {
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();

    if (diffMs <= 0) return "Expired";

    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h`;
    if (diffHours > 0) return `${diffHours}h ${diffMinutes % 60}m`;
    return `${diffMinutes}m`;
  }
}
