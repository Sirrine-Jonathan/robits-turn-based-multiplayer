# TODO

## Prompt
Pick one of these from the list and implement/resolve it.
Let's focus on defects first. Mark it as complete only when
Jon has told you that it is complete. Non are currently complete.
Start by giving each defect/feature lacking a title a one or two word title.
Don't do any manual testing (Jon will do that).
DO NOT start the game server or run any non terminating process that will block your own.
The game is already running on http://localhost:5173
DO NOT run `Reading directory: . with maximum depth of 2` as you will read all of node_modules and overflow your context.

## Defects to resolve
- ✅ **Duplicate Key** - Seeing this in server output after running `npm run dev`: COMPLETED
- ✅ **Join Button** - Join button not showing for users on the game page: COMPLETED - Fixed logic to allow hosts to join their own games and properly handle public/private game visibility
- ✅ **Wrong Move** - In the replay, the move count is wrong. Might be an index 0 vs 1 problem. The first move is shown as "Executing moves for: <player-name> Move 1 of 7" and the last move it shows "Executing moves for: <player-name> Move 8 of 7", might just be that it updates the index of a loop, uses the index of the loop for display, and then doesn't execute the next iteration of the loop (but it already showed the overflown index in the display): COMPLETED - Fixed by clamping move display with Math.min() and moving index increment to after animation completes to keep display in sync with actual animation
- ✅ **Lock Error** - Got this when the 2nd player (only two players in this game) locked in their moves (or tried to): COMPLETED - Fixed date deserialization issue in game state that was causing 500 Internal Server Error when calling .getTime() on string dates
- ✅ **Join Game** - Shows even if a player is already joined to the game. Maybe create a component just for the Join Game button that takes a game and user so that it can determine internally and consistently if it should be shown: COMPLETED - Created JoinGameButton component that centralizes all join logic and properly handles visibility based on game status, user membership, visibility settings, and invitations
- ✅ **Missing Replay** - Still not seeing the replay on turn execution or refresh: COMPLETED - Replay is working correctly, this was an outdated defect
- ✅ **Board Flash** - On the 2nd turn (and any turn after the 1st) when I program a move I see the game board flash (probably from a rerender, which... why is it being rerendered, it shouldn't be displaying programmed moves or anything...): COMPLETED - Memoized GameBoard component with custom comparison to only re-render when board or robot positions actually change, preventing unnecessary flashing during move programming
- ✅ **Coin Disappear** - Coins that are collected in a turn do not display at any point during the replay. They should display until they are collected: COMPLETED - Added coin collection logic to TurnReplay animation that removes coins and updates robot coin count when robots move onto them
- ✅ **Wall Effectiveness** - Players can move through walls. If they attempt to move to a tile that is walled off, that move should be skipped: COMPLETED - Added wall collision detection to TurnReplay animation that prevents robots from moving into wall tiles
- ✅ **Robot Clash** - Robots/Players should not be able to occupy the same tile/square. If a robot tries to move to an occupied square, that move to do so should be skipped (much like moves attempting to move into walls/walled off tiles): COMPLETED - Added robot collision detection to TurnReplay animation that prevents robots from moving into tiles occupied by other robots
- ✅ **Hide board** - Before a game, the game board should be hidden. Still display the canvas, but just display some sort of animation. Use p5 and make something pleasing to look at. Then when the game actually starts (or is active), render the game. The game should also be rendered after the game is completed so players can see the final state: COMPLETED - Created PreGameAnimation component with p5.js that displays a pleasing particle animation with pulsing circles and rotating rings during lobby phase, GameBoard is shown when game is active or completed
- ✅ **Player spawn** - Players are consistently spawning in the same location based on the order in which they join. They should spawn randomly along the perimeter of the board always facing towards the center of the board: COMPLETED - Modified getStartingPosition method to randomly select from all available perimeter positions (excluding corners to avoid clustering) and filter out already occupied positions, ensuring random spawn locations while maintaining center-facing direction
- ✅ **Action Cards** - The cards/buttons for "Create Game", "Browse Games", "Friends", and "Profile" on the home page ("/") are not equal height. Let's fix that: COMPLETED - Added h-full and flex flex-col classes to ensure consistent card heights with flex-grow on description text
- ✅ **Duplicate Animation** - Seeing two #defaultCanvas0 pregame animation elements. Rethink how this is displayed. Ask, why don't we have this same problem with the game canvas?: COMPLETED - Replaced p5.js with native HTML5 canvas and requestAnimationFrame to eliminate side effects that caused duplicate rendering in React.StrictMode. The GameBoard doesn't have this issue because it uses regular HTML5 canvas, not p5.js which has lifecycle management conflicts with React.

## Features to implement
- ✅ **Player Highlight** - Can this list of players indicate the current player in some way? Maybe with a gold border around the player who the user is? Other players should have a transparent border so that the heights remain the same: COMPLETED - Added gold border (border-yellow-400) around the current user's player card in the player list, with transparent borders for other players to maintain consistent heights
<div class="flex items-center space-x-4 mb-4"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users w-5 h-5 text-gray-400"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg><div class="flex space-x-2"><div class="px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2 bg-gray-100 text-gray-800"><div class="w-3 h-3 rounded-full border border-gray-600" style="background-color: var(--player-1);"></div><span>jsirrine</span><div class="flex items-center space-x-1"><div class="w-2 h-2 bg-green-500 rounded-full" title="Online"></div><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-unlock w-3 h-3"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg></div></div><div class="px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2 bg-gray-100 text-gray-800"><div class="w-3 h-3 rounded-full border border-gray-600" style="background-color: var(--player-2);"></div><span>Enirrisky</span><div class="flex items-center space-x-1"><div class="w-2 h-2 bg-green-500 rounded-full" title="Online"></div><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-unlock w-3 h-3"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg></div></div></div></div>
- ✅ **More Coins** - We need to spawn a lot more coins. Let's do it so there is always a coin within 5 tiles of another, but keep them spread out. No coins adjacent to one another: COMPLETED - Modified coin generation to spawn 3x more coins (minimum 20) with constraints ensuring no adjacent coins and each coin is within 5 tiles of another
- ✅ **Coin Count** - Show the number of coins each player has in the player list where it shows sho is locked in: COMPLETED - Added coin count display with coin emoji next to player names in the player list
- ✅ **Open Graph** - Add open graph (og) meta tags and assets (using app color schema, title, description, and icon) so that the sharing of the site link looks goooood: COMPLETED - Added comprehensive Open Graph and Twitter Card meta tags to index.html with proper title, description, image, and social media sharing optimization
- ✅ **PWA** - Make the app into a PWA: COMPLETED - Implemented complete PWA with service worker for offline caching, install prompt functionality, updated manifest.json with proper icons, and InstallButton component integrated into the UI
- ✅ **Game List** - Make a component to show a users games with tabs/filters for Playing, Finished, Joined (not started yet), Created, Invited. All games should have a title that is a link to the game. Show actions like "Accept", "Join", "Leave" (only for joined games that haven't started), and status for games like (playing, waiting, finished). Current games or those with status 'playing' should show the state like how many have their moves locked in, what turn it is, etc. Show this component on the profile page and on the home page: COMPLETED
- ✅ **Game Knowledge** - Ensure users are aware of all game elements, what they do, how they look on the board what turns effects are enabled or whatever they need to know about the game element effects. Ensure users can know the specifics of these things on the game page. Update the "How to play" on the home page so it is comprehensive: COMPLETED

## Phase 2 Features (From Project Plans)
- **Friends System** - Implement complete friends system with add/remove/block functionality, friend requests requiring approval, display friends on profile.
- **Game Invitations** - Allow players to invite friends to games, with different visibility modes (public, private, open-invite)  
- ✅ **Push Notifications** - Implement Firebase Cloud Messaging for friend requests, game invites, move deadlines, turn completion, and game end notifications: COMPLETED - Implemented comprehensive push notification system with service worker, VAPID keys, notification templates for all game events, user settings component, and background turn reminder service
- **Game Replay System** - Allow players to replay past games turn by turn, move by move from their profile
- **Player Statistics** - Track and display games won/tied/lost, games played, with public/private visibility settings
- **Leaderboards** - Global and friends-only leaderboards based on player statistics
- **Game Browsing** - Public games should be browseable and searchable with filters
- **Player Profiles** - Complete user profiles with avatars, bios, stats, game history, and privacy settings
- **Player Search** - Search for other players by username to send friend requests, players should be able to set themselves as private/public
- **Turn Timers** - Configurable turn deadlines (1 hour, 1 day, 3 days, 1 week) with automatic turn skipping
- **Game Configuration** - Host-configurable board size, element density (walls, coins), max players, turn time limits
- ✅ **PWA Implementation** - Convert to Progressive Web App with offline capability and mobile app installation: COMPLETED
- **OAuth Authentication** - Add Google, Discord, and Facebook OAuth login options alongside email/password
- ✅ **Password Recovery** - Implement "forgot password" functionality with email-based reset: COMPLETED - Added forgot password and reset password endpoints, email service, frontend pages with proper validation, and database fields for reset tokens

## Phase 3 Advanced Features (Future)
- **Real-time Game Mode** - Add socket.io-based real-time games alongside turn-based mode, sharing the same game engine
- **Advanced Game Elements** - Conveyor belts, drop holes, push walls as new board elements
- **Display Themes** - Customizable visual themes for game boards and player pieces
- **Game Configuration Presets** - Allow players to create and save custom game configuration presets
- **Tournament System** - Organized tournaments with brackets and scheduling
- **Spectator Mode** - Allow users to spectate ongoing games
- **News/Updates Page** - Display game updates and announcements
- **Advanced Statistics** - Track moves per turn, favorite strategies, detailed analytics
- **Game Categories/Tags** - Categorize games by configuration type for better discovery

## Technical Debt & Infrastructure
- **Get it on Github** - https://github.com/Sirrine-Jonathan
- **Database Migration** - Set up PostgreSQL database and complete Prisma schema implementation
- **Testing Suite** - Implement comprehensive unit tests (Vitest) and E2E tests (Playwright) with MSW mocking
- **CI/CD Pipeline** - Set up GitHub Actions for testing, coverage, and deployment
- **Production Deployment** - Deploy to Heroku (backend) and Vercel (frontend) with staging environment
- **Security Audit** - Implement proper input validation, rate limiting, and security headers
- **Performance Optimization** - Code splitting, bundle optimization, database query optimization
- **Error Monitoring** - Set up error tracking and performance monitoring for production
- **Documentation** - Complete API documentation and user help system

### New Game Elements
- **Conveyor Belts** - Moving tiles that push robots in a specific direction after their move completes. Should have visual arrows showing direction. Robots get pushed even if they don't move that turn.
- **Push Walls** - Walls that activate on specific turns (or every N turns) and push any robot on adjacent tiles away from the wall. Should have visual indicators showing push direction and timing.
- **Pit Traps** - Tiles that open into pits on specific turns. Any robot on a pit when it opens falls in and is eliminated from the game (or respawns at starting position with coin penalty).
- **Teleporters** - Paired tiles that instantly transport robots between them. Step on one, appear on the other. Could have cooldown periods.
- **Laser Barriers** - Temporary walls that turn on/off in patterns. Block movement when active, allow passage when inactive. Visual indicators show on/off state.
- **Coin Spawners** - Special tiles that generate new coins periodically (every 3-5 turns). Adds dynamic resource management.
- **Rotation Tiles** - Tiles that automatically rotate robots clockwise or counter-clockwise when stepped on, regardless of their programmed moves.
- **Gravity shift button** - Board-wide effects like "gravity shift" that affects all movement for a turn.

### Advanced Game Mechanics
- **Robot Abilities** - Each robot gets one special ability per game: extra move, jump over obstacles, push other robots, etc.

### Game Balance & Strategy
- **Command Variety** - Add new robot commands: "Wait" (skip turn), "Push" (shove adjacent robot).
- **Turn Prediction** - Show players a "ghost" preview of where their robot will be after their programmed moves (without showing other players).

### Visual & UX Improvements
- **Animation Polish** - Smooth robot movement, wall destruction effects, conveyor belt animations, pit opening sequences.
- **Sound Effects** - Robot movement sounds, coin collection, wall collisions, hazard activations.
- **Particle Effects** - Sparks when robots hit walls, dust clouds from pit traps, energy effects from power-ups.
- **Board Themes** - Different visual themes: Industrial, Space Station, Medieval Castle, Cyber Grid.
- **Robot Customization** - Let players choose robot appearance/color (within game, not global), Ensure each robot is unique so as to not confuse players,
Start with simple color customization
