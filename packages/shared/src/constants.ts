export const GAME_CONSTANTS = {
  BOARD_WIDTH: 25,
  BOARD_HEIGHT: 25,
  MAX_PROGRAM_LENGTH: 7,
  COINS_TO_WIN: 3,
  MAX_PLAYERS: 10,
  MIN_PLAYERS: 2,
  ANIMATION_DURATION: 400,
  STEP_DELAY: 800,
  
  // Turn-based specific
  DEFAULT_TURN_TIME_LIMIT: 24, // hours
  TURN_TIME_PRESETS: [1, 24, 72, 168], // 1 hour, 1 day, 3 days, 1 week
  
  // Board size options
  BOARD_SIZE_OPTIONS: [15, 20, 25, 30],
  DEFAULT_BOARD_SIZE: 25,
  
  // Density options (elements per player)
  WALL_DENSITY_OPTIONS: [1, 2, 3, 4],
  COIN_DENSITY_OPTIONS: [2, 3, 4, 5],
  DEFAULT_WALL_DENSITY: 2,
  DEFAULT_COIN_DENSITY: 2,
};

export const COLORS = {
  PLAYERS: [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#96CEB4', // Green
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#98D8C8', // Mint
    '#F7DC6F', // Light Yellow
    '#BB8FCE', // Light Purple
    '#85C1E9'  // Light Blue
  ],
  BOARD: {
    BACKGROUND: '#2C3E50',
    GRID: '#34495E',
    SAFE_ZONE: '#27AE60',
    VICTORY_ZONE: '#E74C3C',
    COIN: '#F1C40F',
    WALL: '#7F8C8D'
  }
};

export const NOTIFICATION_TYPES = {
  FRIEND_REQUEST: 'friend_request',
  GAME_INVITE: 'game_invite',
  PLAYER_LOCKED_MOVES: 'player_locked_moves',
  ALL_PLAYERS_LOCKED: 'all_players_locked',
  TURN_DEADLINE_WARNING: 'turn_deadline_warning',
  GAME_ENDED: 'game_ended',
  TURN_EXECUTED: 'turn_executed'
};

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH: '/api/auth/refresh',
  PROFILE: '/api/auth/profile',
  
  // Users
  USERS: '/api/users',
  USER_SEARCH: '/api/users/search',
  USER_STATS: '/api/users/:id/stats',
  
  // Friends
  FRIENDS: '/api/friends',
  FRIEND_REQUESTS: '/api/friends/requests',
  SEND_FRIEND_REQUEST: '/api/friends/request',
  ACCEPT_FRIEND_REQUEST: '/api/friends/accept',
  DECLINE_FRIEND_REQUEST: '/api/friends/decline',
  REMOVE_FRIEND: '/api/friends/remove',
  BLOCK_USER: '/api/friends/block',
  
  // Games
  GAMES: '/api/games',
  CREATE_GAME: '/api/games',
  JOIN_GAME: '/api/games/:id/join',
  LEAVE_GAME: '/api/games/:id/leave',
  START_GAME: '/api/games/:id/start',
  SUBMIT_MOVES: '/api/games/:id/moves',
  LOCK_MOVES: '/api/games/:id/lock',
  GAME_STATE: '/api/games/:id/state',
  GAME_HISTORY: '/api/games/:id/history',
  
  // Game Invitations
  GAME_INVITES: '/api/games/:id/invites',
  SEND_GAME_INVITE: '/api/games/:id/invite',
  ACCEPT_GAME_INVITE: '/api/games/invites/:id/accept',
  DECLINE_GAME_INVITE: '/api/games/invites/:id/decline',
  
  // Public Games
  PUBLIC_GAMES: '/api/games/public',
  BROWSE_GAMES: '/api/games/browse',
  
  // Notifications
  NOTIFICATIONS: '/api/notifications',
  MARK_NOTIFICATION_READ: '/api/notifications/:id/read',
  MARK_ALL_NOTIFICATIONS_READ: '/api/notifications/read-all'
};

export const VALIDATION_RULES = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 20,
    PATTERN: /^[a-zA-Z0-9_-]+$/
  },
  DISPLAY_NAME: {
    MIN_LENGTH: 1,
    MAX_LENGTH: 50
  },
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBER: true,
    REQUIRE_SPECIAL: false
  },
  GAME_NAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  }
};

export const PWA_CONFIG = {
  NAME: 'Robits',
  SHORT_NAME: 'Robits',
  DESCRIPTION: 'Turn-based multiplayer robot programming game',
  THEME_COLOR: '#2C3E50',
  BACKGROUND_COLOR: '#2C3E50',
  DISPLAY: 'standalone',
  ORIENTATION: 'portrait-primary',
  SCOPE: '/',
  START_URL: '/'
};
