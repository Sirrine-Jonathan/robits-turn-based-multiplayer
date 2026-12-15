# Robits Persistent

> **Superseded / shut down (2026-12-14):** This was the older Robits implementation, formerly auto-deployed from main to Heroku app robits-multiplayer-game. The live game is https://robits.fun, built from Sirrine-Jonathan/robits-neon-tactical and hosted on Netlify (Vite SPA + Netlify Functions + Neon Postgres). The Heroku dyno was scaled to zero to avoid confusion and save the Basic dyno cost. Do not deploy new work here; use robits-neon-tactical.

A turn-based multiplayer robot programming game with persistent state, user authentication, social features, and PWA capabilities.

## Features

- **Dual Game Modes**: Real-time (socket.io) and Turn-based (persistent)
- **Authentication**: Email/password + OAuth (Google, Discord, Facebook)
- **Social Features**: Friends system, player profiles, game invitations
- **Persistent Games**: Database-stored game state with turn timers
- **PWA**: Downloadable app with push notifications
- **Game Configuration**: Customizable board size, element density, turn timers

## Tech Stack

- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Real-time**: Socket.IO (for real-time games)
- **Authentication**: JWT + bcrypt
- **Push Notifications**: Firebase Cloud Messaging (optional)

## Project Structure

```
robits-persistent/
├── apps/
│   ├── web/                 # React frontend (Vite)
│   └── api/                 # Node.js backend (Express)
├── packages/
│   ├── shared/              # Shared types and utilities
│   ├── game-engine/         # Core game logic
│   └── database/            # Prisma schema and migrations
└── docs/                    # Documentation
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### 1. Clone and Install

```bash
git clone <repository-url>
cd robits-persistent

# Install dependencies for all packages
cd packages/shared && npm install
cd ../game-engine && npm install
cd ../database && npm install
cd ../../apps/api && npm install
cd ../web && npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb robits_persistent

# Copy environment files
cp .env.example .env
cp apps/web/.env.example apps/web/.env

# Edit .env with your database credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/robits_persistent"

# Generate Prisma client and push schema
cd packages/database
npx prisma generate
npx prisma db push
```

### 3. Environment Configuration

Edit `.env` in the root directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/robits_persistent"
JWT_SECRET="your-super-secret-jwt-key-here"
CLIENT_URL="http://localhost:5173"
PORT=3001
```

Edit `apps/web/.env`:

```env
VITE_API_URL=http://localhost:3001
```

### 4. Build Packages

```bash
# Build shared packages
cd packages/shared && npm run build
cd ../game-engine && npm run build
cd ../database && npm run build
```

### 5. Start Development Servers

```bash
# Terminal 1: Start API server
cd apps/api
npm run dev

# Terminal 2: Start web app
cd apps/web
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Development Workflow

### Database Changes

```bash
cd packages/database

# After modifying schema.prisma
npx prisma db push          # Push changes to database
npx prisma generate         # Regenerate client

# For production migrations
npx prisma migrate dev      # Create migration
```

### Adding New Features

1. Update shared types in `packages/shared/src/types.ts`
2. Implement game logic in `packages/game-engine/src/`
3. Add API endpoints in `apps/api/src/routes/`
4. Create React components in `apps/web/src/components/`
5. Add pages in `apps/web/src/pages/`

### Testing

```bash
# Run tests (when implemented)
npm run test

# Run E2E tests (when implemented)
npm run test:e2e
```

## Game Rules

### Objective
Collect 3 coins and reach the victory zone (board edges) to win!

### Commands
- **Move Forward**: Move one space in the direction you're facing
- **Turn Left**: Rotate 90 degrees counter-clockwise
- **Turn Right**: Rotate 90 degrees clockwise

### Turn-based Flow
1. **Programming Phase**: Players program up to 7 commands
2. **Lock Moves**: Players lock in their moves (execution order determined by lock time)
3. **Execution Phase**: All moves execute simultaneously in lock order
4. **Repeat**: New turn begins

### Board Elements
- **Coins**: Collect to win (need 3 total)
- **Walls**: Block movement
- **Victory Zone**: Board edges - reach here with 3 coins to win
- **Other Robots**: Block movement, can't occupy same space

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update profile

### Games
- `POST /api/games` - Create new game
- `GET /api/games/:id` - Get game details
- `POST /api/games/:id/join` - Join game
- `POST /api/games/:id/moves` - Submit moves
- `POST /api/games/:id/lock` - Lock moves
- `GET /api/games/public/browse` - Browse public games

### Friends
- `GET /api/friends` - Get friends list
- `POST /api/friends/request` - Send friend request
- `POST /api/friends/accept` - Accept friend request
- `DELETE /api/friends/:id` - Remove friend

## Socket Events

### Client to Server
- `join-game` - Join game room
- `leave-game` - Leave game room
- `start-game` - Start game (host only)
- `execute-turn` - Execute turn when ready

### Server to Client
- `game-state-updated` - Game state changed
- `game-started` - Game has started
- `turn-executed` - Turn execution results
- `game-ended` - Game finished

## Deployment

### Production Build

```bash
# Build all packages
npm run build

# Start production server
npm start
```

### Environment Variables (Production)

```env
DATABASE_URL="postgresql://user:pass@host:5432/dbname"
JWT_SECRET="secure-random-string"
CLIENT_URL="https://your-domain.com"
PORT=3001
NODE_ENV=production
```

### Heroku Deployment

```bash
# Add Heroku remote
heroku git:remote -a your-app-name

# Set environment variables
heroku config:set DATABASE_URL="postgresql://..."
heroku config:set JWT_SECRET="..."
heroku config:set CLIENT_URL="https://your-app.herokuapp.com"

# Deploy
git push heroku main
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Troubleshooting

### Common Issues

1. **Database connection errors**: Check PostgreSQL is running and credentials are correct
2. **Port conflicts**: Make sure ports 3001 and 5173 are available
3. **Build errors**: Ensure all packages are built in correct order (shared → game-engine → database)
4. **Socket connection issues**: Check CORS settings and client URL configuration

### Getting Help

- Check the issues page for known problems
- Review the API documentation
- Check browser console for client-side errors
- Check server logs for backend issues

## Roadmap

### Phase 1 (MVP) ✅
- [x] Basic game engine
- [x] Turn-based gameplay
- [x] User authentication
- [x] Game creation and joining
- [x] Real-time updates via Socket.IO

### Phase 2 (Enhanced Features)
- [ ] Friends system implementation
- [ ] Game invitations
- [ ] Push notifications
- [ ] Game replay system
- [ ] Player statistics
- [ ] Leaderboards

### Phase 3 (Advanced Features)
- [ ] Real-time game mode
- [ ] Advanced game configurations
- [ ] Display themes
- [ ] Mobile app (React Native)
- [ ] Tournament system

## Architecture Decisions

### Why PostgreSQL?
- Complex relationships between users, games, and friends
- ACID compliance for game state consistency
- Excellent performance for leaderboards and statistics

### Why Prisma?
- Type-safe database operations
- Excellent TypeScript integration
- Easy migrations and schema management

### Why Socket.IO?
- Real-time game updates
- Reliable connection handling
- Room-based game organization

### Why React + TypeScript?
- Component-based architecture
- Type safety across the stack
- Excellent developer experience
- Large ecosystem and community
