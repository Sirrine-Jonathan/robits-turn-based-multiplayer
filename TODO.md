# TODO

## Prompt
Pick one of these from the list and implement/resolve it.
Let's focus on defects first. Mark it as complete only when
Jon has told you that it is complete. Non are currently complete.
Start by giving each defect/feature lacking a title a one or two word title.
Don't do any manual testing (Jon will do that).
The game is already running on http://localhost:5173

## Defects to resolve
- ✅ **Duplicate Key** - Seeing this in server output after running `npm run dev`: COMPLETED
- ✅ **Join Button** - Join button not showing for users on the game page: COMPLETED - Fixed logic to allow hosts to join their own games and properly handle public/private game visibility
- ✅ **Wrong Move** - In the replay, the move count is wrong. Might be an index 0 vs 1 problem. The first move is shown as "Executing moves for: <player-name> Move 1 of 7" and the last move it shows "Executing moves for: <player-name> Move 8 of 7", might just be that it updates the index of a loop, uses the index of the loop for display, and then doesn't execute the next iteration of the loop (but it already showed the overflown index in the display): COMPLETED - Fixed by clamping move display with Math.min() and moving index increment to after animation completes to keep display in sync with actual animation
- ✅ **Lock Error** - Got this when the 2nd player (only two players in this game) locked in their moves (or tried to): COMPLETED - Fixed date deserialization issue in game state that was causing 500 Internal Server Error when calling .getTime() on string dates
- ✅ **Join Game** - Shows even if a player is already joined to the game. Maybe create a component just for the Join Game button that takes a game and user so that it can determine internally and consistently if it should be shown: COMPLETED - Created JoinGameButton component that centralizes all join logic and properly handles visibility based on game status, user membership, visibility settings, and invitations
- **Missing Replay** - Still not seeing the replay on turn execution or refresh
- **Board Flash** - On the 2nd turn (and any turn after the 1st) when I program a move I see the game board flash (probably from a rerender, which... why is it being rerendered, it shouldn't be displaying programmed moves or anything...). I copied console output
that showed up after programming one move on turn 2:
🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
api.ts:24 🔑 API Request: {url: '/api/games/ta98q6ctdpms75ckk5g5c/moves', method: 'post', hasToken: true, tokenPreview: 'eyJhbGciOiJIUzI1NiIs...'}
api.ts:39 ✅ API Response: {url: '/api/games/ta98q6ctdpms75ckk5c/moves', status: 200, success: true}
api.ts:24 🔑 API Request: {url: '/api/games/ta98q6ctdpms75ckk5g5c', method: 'get', hasToken: true, tokenPreview: 'eyJhbGciOiJIUzI1NiIs...'}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
api.ts:39 ✅ API Response: {url: '/api/games/ta98q6ctdpms75ckk5g5c', status: 200, success: true}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GameBoard.tsx:30 🎨 GameBoard: Drawing board with robots: {robotsCount: 2, robots: Array(2)}
GamePage.tsx:72 🎮 GamePage data: {gameData: {…}, game: {…}, hasConfig: true, config: {…}}
GamePage.tsx:152 🎬 Auto-starting turn replay for turn: 1
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
TurnReplay.tsx:19 🎬 TurnReplay initialized: {hasExecutionHistory: true, hasPreState: false, hasPostState: false, hasPlayerMoves: true, playerMovesCount: 2}
TurnReplay.tsx:34 🎬 No execution states available, completing replay
TurnReplay.tsx:19 🎬 TurnReplay initialized: {hasExecutionHistory: true, hasPreState: false, hasPostState: false, hasPlayerMoves: true, playerMovesCount: 2}
TurnReplay.tsx:19 🎬 TurnReplay initialized: {hasExecutionHistory: true, hasPreState: false, hasPostState: false, hasPlayerMoves: true, playerMovesCount: 2}
TurnReplay.tsx:34 🎬 No execution states available, completing replay
TurnReplay.tsx:19 🎬 TurnReplay initialized: {hasExecutionHistory: true, hasPreState: false, hasPostState: false, hasPlayerMoves: true, playerMovesCount: 2}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GamePage.tsx:268 🎮 CLIENT: Game state analysis: {userId: 'cmgehcfw200001031j1rjo4g6', hostId: 'cmgeg2nn10000dykw8vw9kmpn', isHost: false, currentPlayer: 'Enirrisky', isInGame: true, …}
GameBoard.tsx:30 🎨 GameBoard: Drawing board with robots: {robotsCount: 2, robots: Array(2)}
GameBoard.tsx:30 🎨 GameBoard: Drawing board with robots: {robotsCount: 2, robots: Array(2)}
- Following the link to a game 

## Features to implement
- **Player Highlight** - Can this list of players indicate the current player in some way?
Maybe with a gold border around the player who the user is?
Other players should have a transparent border so that the heights remain the same.
<div class="flex items-center space-x-4 mb-4"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-users w-5 h-5 text-gray-400"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg><div class="flex space-x-2"><div class="px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2 bg-gray-100 text-gray-800"><div class="w-3 h-3 rounded-full border border-gray-600" style="background-color: var(--player-1);"></div><span>jsirrine</span><div class="flex items-center space-x-1"><div class="w-2 h-2 bg-green-500 rounded-full" title="Online"></div><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-unlock w-3 h-3"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg></div></div><div class="px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2 bg-gray-100 text-gray-800"><div class="w-3 h-3 rounded-full border border-gray-600" style="background-color: var(--player-2);"></div><span>Enirrisky</span><div class="flex items-center space-x-1"><div class="w-2 h-2 bg-green-500 rounded-full" title="Online"></div><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-unlock w-3 h-3"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg></div></div></div></div>
- **More Coins** - We need to spawn a lot more coins. Let's do it so there is always a coin within 5 tiles of another, but keep them spread out. No coins adjacent to one another.
- **Coin count** - Show the number of coins each player has in the player list where it shows sho is locked in.

