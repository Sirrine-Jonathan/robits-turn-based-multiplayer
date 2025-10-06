# Robits Persistent - Development Plan

## Project Overview

**Robits Persistent** is a turn-based multiplayer robot programming game with persistent state, user authentication, social features, and PWA capabilities. Players can create accounts, add friends, create/join games, and play asynchronously with push notifications.

### Key Features
- **Dual Game Modes**: Real-time (socket.io) and Turn-based (persistent)
- **Authentication**: Email/password + OAuth (Google, Discord, Facebook)
- **Social Features**: Friends system, player profiles, game invitations
- **Persistent Games**: Database-stored game state with turn timers
- **PWA**: Downloadable app with push notifications
- **Game Configuration**: Customizable board size, element density, turn timers
- **Statistics & History**: Player stats, game replays, leaderboards

## Technical Architecture

### Tech Stack
- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Real-time**: Socket.IO (for real-time games)
- **Authentication**: Firebase Auth (Google OAuth) + custom auth
- **Push Notifications**: Firebase Cloud Messaging
- **Hosting**: Heroku (backend + PostgreSQL) + Vercel (frontend)
- **Testing**: Vitest (unit) + Playwright (E2E) + MSW (mocking)

### Architecture Decisions
- **Single codebase** supporting both game modes
- **Shared game engine** with mode-specific execution strategies
- **React + Canvas hybrid**: React UI with Canvas game board
- **Fresh codebase** copying valuable components from existing Robits
- **PostgreSQL** for complex relationships and ACID compliance
- **Prisma** for type-safe database operations
- **Firebase** for OAuth integration and reliable push notifications

## Database Schema

### Core Tables
```sql
-- Users
users (id, email, username, display_name, avatar_url, created_at, updated_at)
user_auth (user_id, provider, provider_id, password_hash)
user_preferences (user_id, notifications_enabled, friend_requests_auto_approve, etc.)

-- Social
friendships (id, requester_id, addressee_id, status, created_at)
blocks (blocker_id, blocked_id, created_at)

-- Games
games (id, host_id, name, mode, status, config, created_at, started_at, ended_at)
game_players (game_id, user_id, joined_at, robot_data)
game_turns (id, game_id, turn_number, deadline, completed_at)
player_moves (id, game_id, user_id, turn_number, moves_json, locked_at)
game_history (id, game_id, turn_number, execution_data, created_at)

-- Stats
user_stats (user_id, games_played, games_won, games_lost, total_moves, etc.)
```

## Development Phases

### Phase 1: MVP Foundation (4-6 weeks)
**Goal**: Working turn-based game with authentication and basic social features

#### Week 1-2: Project Setup & Authentication
- [ ] Initialize Vite + React + TypeScript project
- [ ] Set up TailwindCSS and component structure
- [ ] Configure Prisma + PostgreSQL schema
- [ ] Implement Firebase Auth integration
- [ ] Create user registration/login flows
- [ ] Set up basic routing (React Router)
- [ ] Configure testing environment (Vitest + Playwright + MSW)
- [ ] Set up CI/CD pipeline with GitHub Actions
- [ ] Deploy staging environment to Heroku

#### Week 3-4: Core Game Engine & Database
- [ ] Port and enhance GameEngine from existing Robits
- [ ] Implement database models with Prisma
- [ ] Create game creation and joining flows
- [ ] Build turn-based game state management
- [ ] Implement move submission and locking system
- [ ] Create game execution engine for turn processing
- [ ] Add basic game configuration options

#### Week 5-6: Game UI & Social Features
- [ ] Port Canvas-based game board renderer
- [ ] Build React game interface components
- [ ] Implement friends system (add/remove/block)
- [ ] Create player search and profiles
- [ ] Add game invitation system
- [ ] Build game lobby and player management
- [ ] Implement basic push notifications

### Phase 2: Enhanced Features (3-4 weeks)
**Goal**: Polish, advanced features, and real-time mode

#### Week 7-8: Real-time Game Mode
- [ ] Integrate Socket.IO for real-time games
- [ ] Extend GameEngine to support both modes
- [ ] Create mode selection in game creation
- [ ] Implement real-time game lobbies
- [ ] Add seamless switching between modes

#### Week 9-10: Advanced Features
- [ ] Implement game replay system
- [ ] Add comprehensive player statistics
- [ ] Create leaderboards (global + friends)
- [ ] Build advanced game configuration
- [ ] Add display themes and customization
- [ ] Implement game browsing and filtering

### Phase 3: Polish & Launch (2-3 weeks)
**Goal**: Production-ready application

#### Week 11-12: PWA & Notifications
- [ ] Complete PWA implementation
- [ ] Enhance push notification system
- [ ] Add comprehensive error handling
- [ ] Implement offline capability (basic)
- [ ] Performance optimization
- [ ] Security audit and hardening

#### Week 13: Launch Preparation
- [ ] Production deployment setup
- [ ] Load testing and optimization
- [ ] User acceptance testing
- [ ] Documentation and help system
- [ ] Launch preparation

## Detailed Implementation Plan

### 1. Project Structure
```
robits-persistent/
├── apps/
│   ├── web/                 # React frontend (Vite)
│   └── api/                 # Node.js backend (Express)
├── packages/
│   ├── shared/              # Shared types and utilities
│   ├── game-engine/         # Core game logic
│   └── database/            # Prisma schema and migrations
├── tools/
│   ├── eslint-config/       # Shared ESLint config
│   └── tsconfig/            # Shared TypeScript config
└── docs/                    # Documentation
```

### 2. Authentication Flow
1. **Registration**: Email/password or OAuth providers
2. **Email Verification**: Required for email/password users
3. **Profile Setup**: Username, display name, avatar selection
4. **Session Management**: JWT tokens with refresh mechanism
5. **Password Reset**: Email-based reset flow

### 3. Game Flow Architecture

#### Turn-based Games
1. **Game Creation**: Host configures game settings
2. **Player Invitation**: Host invites friends or makes public
3. **Game Start**: Host starts game when ready
4. **Turn Cycle**:
   - Players program moves (up to 5 commands)
   - Players lock in moves before deadline
   - Server processes all moves in lock-in order
   - Results stored and players notified
   - Next turn begins
5. **Game End**: Victory condition met or manual end

#### Real-time Games
1. **Lobby Creation**: Similar to turn-based setup
2. **Real-time Programming**: Socket.IO for live updates
3. **Simultaneous Execution**: All players execute together
4. **Immediate Results**: Live game state updates

### 4. Game Engine Architecture

```typescript
// Shared game engine supporting both modes
class GameEngine {
  constructor(mode: 'realtime' | 'turnbased') {}
  
  // Core game logic (shared)
  executeMove(robot: Robot, command: Command): MoveResult
  checkVictoryCondition(gameState: GameState): boolean
  generateBoard(config: GameConfig): Board
  
  // Mode-specific execution
  processRound(gameState: GameState, playerMoves: PlayerMoves[]): GameState
}

// Turn-based specific
class TurnBasedGameManager extends GameEngine {
  processPlayerMoves(gameId: string): Promise<void>
  scheduleNextTurn(gameId: string, deadline: Date): void
  notifyPlayersOfResults(gameId: string): void
}

// Real-time specific  
class RealtimeGameManager extends GameEngine {
  handleSocketConnection(socket: Socket): void
  broadcastGameState(roomId: string, state: GameState): void
  processSimultaneousExecution(roomId: string): void
}
```

### 5. Database Design Patterns

#### Game State Storage
- **Current State**: Live game state in `games` table
- **Move History**: All moves stored in `player_moves`
- **Execution History**: Turn results in `game_history`
- **Replay Data**: Complete game replay from history tables

#### Friendship System
- **Symmetric Relationships**: Single `friendships` table
- **Status Tracking**: pending, accepted, blocked
- **Efficient Queries**: Indexed for fast friend lookups

#### Statistics Aggregation
- **Real-time Updates**: Triggers update stats on game completion
- **Cached Calculations**: Pre-calculated leaderboard data
- **Historical Tracking**: Detailed move and game analytics

### 6. Push Notification Strategy

#### Notification Types
- **Friend Requests**: Immediate notification
- **Game Invites**: Immediate notification  
- **Move Deadlines**: 1 hour, 15 minutes before deadline
- **Turn Complete**: When all players have moved
- **Game End**: Final results notification

#### Implementation
- **Firebase FCM**: Web push notifications
- **Service Worker**: Handle notifications when app closed
- **Notification Preferences**: User-configurable settings
- **Batching**: Group similar notifications to avoid spam

### 7. Testing Strategy

#### Unit Testing (Vitest)
- **Game Engine**: 100% coverage of core game logic
- **Database Models**: All Prisma operations
- **Utility Functions**: Shared helper functions
- **React Components**: Component behavior and rendering

#### Integration Testing
- **API Endpoints**: All backend routes
- **Database Operations**: Complex queries and transactions
- **Authentication Flow**: Complete auth workflows
- **Game Workflows**: End-to-end game scenarios

#### E2E Testing (Playwright)
- **User Registration**: Complete signup flow
- **Game Creation**: Create and join games
- **Game Playing**: Complete game from start to finish
- **Social Features**: Friend requests, invitations
- **Cross-browser**: Chrome, Firefox, Safari

#### Mock Service Worker (MSW)
- **Development**: Offline development with mock APIs
- **Testing**: Consistent test data and scenarios
- **User Accounts**: Pre-configured test users
- **Game States**: Various game scenarios for testing

### 8. Performance Considerations

#### Frontend Optimization
- **Code Splitting**: Route-based and component-based
- **Canvas Optimization**: Efficient rendering and animations
- **State Management**: Optimized React Context usage
- **Bundle Size**: Tree shaking and dynamic imports

#### Backend Optimization
- **Database Indexing**: Optimized queries for game lookups
- **Connection Pooling**: Efficient database connections
- **Caching**: Redis for session and game state caching
- **Rate Limiting**: API protection and abuse prevention

#### Real-time Performance
- **Socket.IO Optimization**: Room-based broadcasting
- **Memory Management**: Efficient game state storage
- **Scaling**: Horizontal scaling with Redis adapter

### 9. Security Implementation

#### Authentication Security
- **Password Hashing**: bcrypt with proper salt rounds
- **JWT Security**: Short-lived access tokens, secure refresh
- **OAuth Security**: Proper state validation and PKCE
- **Session Management**: Secure cookie configuration

#### API Security
- **Input Validation**: Comprehensive request validation
- **Rate Limiting**: Per-user and per-IP limits
- **CORS Configuration**: Proper cross-origin setup
- **SQL Injection Prevention**: Prisma parameterized queries

#### Game Security
- **Move Validation**: Server-side move verification
- **Cheat Prevention**: Server authoritative game state
- **Data Integrity**: Cryptographic game state verification

### 10. Deployment Strategy

#### Development Environment
- **Local Development**: Docker Compose for full stack
- **Database**: Local PostgreSQL instance
- **Hot Reloading**: Vite for frontend, nodemon for backend
- **Testing**: Automated test runs on file changes

#### Staging Environment
- **Heroku Staging**: Separate staging app
- **Database**: Staging PostgreSQL instance
- **CI/CD**: Automatic deployment on development branch
- **Testing**: Full E2E test suite on staging

#### Production Environment
- **Heroku Production**: Production app with monitoring
- **Database**: Production PostgreSQL with backups
- **CDN**: Static asset delivery optimization
- **Monitoring**: Error tracking and performance monitoring

## Success Metrics

### MVP Success Criteria
- [ ] Users can register and authenticate
- [ ] Users can create and join turn-based games
- [ ] Complete game can be played from start to finish
- [ ] Friends system works (add, invite, block)
- [ ] Push notifications are delivered
- [ ] PWA can be installed on mobile devices
- [ ] 95%+ test coverage
- [ ] Sub-2 second page load times

### Phase 2 Success Criteria
- [ ] Real-time games work seamlessly
- [ ] Game replay system functions
- [ ] Statistics and leaderboards are accurate
- [ ] Advanced game configuration works
- [ ] Performance meets targets (100+ concurrent users)

### Launch Success Criteria
- [ ] Zero critical bugs in production
- [ ] User onboarding completion rate >80%
- [ ] Game completion rate >70%
- [ ] Average session time >15 minutes
- [ ] User retention rate >40% after 1 week

## Risk Mitigation

### Technical Risks
- **Database Performance**: Early load testing and optimization
- **Real-time Scaling**: Redis adapter and horizontal scaling plan
- **Push Notification Reliability**: Fallback notification strategies
- **Cross-browser Compatibility**: Comprehensive browser testing

### Product Risks
- **User Adoption**: Beta testing with target users
- **Game Balance**: Playtesting and iterative balance adjustments
- **Feature Complexity**: MVP focus with clear feature prioritization
- **Performance Issues**: Continuous monitoring and optimization

### Development Risks
- **Scope Creep**: Strict MVP definition and change control
- **Technical Debt**: Code review requirements and refactoring time
- **Testing Coverage**: Automated coverage reporting and requirements
- **Deployment Issues**: Staging environment and rollback procedures

## Next Steps

1. **Repository Setup**: Create GitHub repository with proper branch protection
2. **Development Environment**: Set up local development stack
3. **Project Initialization**: Initialize Vite + React + TypeScript project
4. **Database Setup**: Configure Prisma schema and initial migrations
5. **Authentication Implementation**: Start with Firebase Auth integration
6. **CI/CD Pipeline**: Set up GitHub Actions for testing and deployment

This plan provides a comprehensive roadmap for building Robits Persistent while maintaining high code quality, thorough testing, and scalable architecture. The phased approach ensures we can deliver an MVP quickly while building toward a full-featured game platform.
