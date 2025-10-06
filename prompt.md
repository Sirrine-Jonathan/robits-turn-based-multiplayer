Examine the game at /Users/jsirrine/dev/user-workspace/portfolio-space/robits
Write a plan.md in and for /Users/jsirrine/dev/user-workspace/portfolio-space/robits-persistent
robits-persistent should still be called "Robits" throughout. Use the same branding, styles,
almost everything (you can make improvements though, for example I'd like the frontend to use React,
and tailwindcss for the styling).

The main difference (besides adding React for the frontend and tailwindcss for styling),
will be that it will not use socket.io. I want to have the game state persist in a database.
User's will need to authenticate using simple Username / Password.
They should be able to search for other players by Username and friend them (so we need a friends display).
They should be able to invite friends to a game which will still be turn based.
Players can then lock in their moves and after that, they cannot change them.
This doesn't need to be real time.
Once all players have locked in their moves, when a player returns to the game screen,
they will see the moves played out. They should be able to replay the turn to see
all the moves played out again. Once the moves have been shown to the user at least once,
they can then edit and lock in their moves for the next turn. They could potentially even
leave the app, come back later, and put in their moves. Once all players have locked in,
we set up the move playing again.

We will need to convert this to a PWA so user can download the app.
The PWA will need to support Push notifications.
There should be notifications for
- Friend Requests
- Game Invites
- Player locked in moves
- All players locked in moves for turn n
- Game end
The game hosts (person who created the game and invited other players) chooses
when to start a game, when a game is started, no other players can join.
Games should be configured to be public (anyone can join), and private (invite only).
Public games should be browseable, searchable.
Game should be configurable as well to set the board size,
and density of each game element
- wall
- coins
- etc (future game elements)

We'll obviously need to set up a database for this.
Game moves from players will be post requests to the server rather than socket events.
Past games should be saved on a user's profile and you should be able to 'replay' them,
meaning you can watch how the game played out turn by turn, player move by player move.

Once we've deployed, we need to have a 'news' page that displays new updates.

in the DB, let's record player stats from the very beginning.
Player stats should include
- Games won/tied/lost
- Games played
- Replay of past games
These stats should be on the players profile (where different elements of that can be public or private
editable in player settings/preferences).
An "Friend Request" button and "Invite to game" button should be available on player profiles.
Invite to game button launches game configuration for the user who clicks it and the user they clicked it for
will be already in the 'Invite' list as part of the step in config where they can invite players.
Users can invite other users up until the game starts.
Games can be private (invite only - only host can invite), public (anyone can see the game in the game browse display and join it), or open-invite (private, but anyone invited can also invite other players).


Future features:
- New game elements:
	- Conveyor belt
	- Drop holes (tiles that open up at certain turns and anyone on them at that point fall into them).
	- Push walls (a wall on one side of tile that pushes anyone on that tile at a certain turn over to the tile opposite the wall).
- Display themes
	- How player pieces look and the colors the board is drawn with (unique to games, not players).
- Preset game configurations
- Ability for players to create and save their own game configuration presets (available to use/edit on the player profile (public vs private) and also available when a player is configuring a new game).


Prepare a list of questions for me to answer in questions.md before you write plan.md
We may go through many iterations of adding and answering questions in questions.md before we start plan.md