# Questions for Robits Persistent Project

## Technical Architecture Questions

### Database & Backend
1. What database do you prefer? (PostgreSQL, MongoDB, SQLite for development?)
Let's weight pros and cons here together:

PostgreSQL:
Pros:
Cons:

MongoDB:
Pros:
Cons:

SQLite:
Pros:
Cons:

2. What backend framework/language? (Node.js/Express, Python/FastAPI, etc.)
Node.js/Express, use TypeScript for frontend & backend.

3. Do you want to use an ORM/ODM? (Prisma, Mongoose, etc.)
Yes, again, let's weight pros & cons:

4. Any preference for hosting? (AWS, Vercel, Railway, etc.)
Whatever is cheapest or even free.
I've used AWS (expensive), Railway (costs money), Render.com (Free but not that reliable), Vercel, Netlify (might not support the features we need), and Heroku (has been working well for similar apps and I have the heroku cli for easy deployement).

### Authentication & Security
5. Do you want just username/password or also email registration?
Email could be good. Let's also allow different Oauth registrations/sign-ins
- Google (to start, then we can tie into the google play game stuff).
- Discord
- Facebook (can maybe tie into their game stuff).
6. Should passwords have specific requirements?
- Yes, ensure they are secure and that everything is properly encrypted on the database
7. Do you want "forgot password" functionality?
- Yes, that is a must.
8. Any preference for session management? (JWT, sessions, etc.)
No preference, whatever is most secure and provides the best user experience.

### Frontend Architecture
9. Do you want to use a React framework? (Next.js, Vite, CRA?)
Vite
10. Any state management preference? (Context, Redux, Zustand?)
The most modern (Context, I think)
11. Should we use TypeScript?
Yes

## Game Logic Questions

### Turn Management
12. What happens if a player doesn't submit moves within a certain timeframe?
We skip their turn. Time limits should be configured by the host with presets
- 1 hour
- 1 day
- 3 days
- 1 week
But default it is selected as 1 day
13. Should there be a turn timer/deadline system?
Yes, see 12.
14. Can players see other players' pieces positions but not their planned moves?
Yes, the game board is fully visible to all players. Only players can only see
their own moves. The exception is that they should be able to see whether a player
has locked in their moves or not. The advantage to locking in sooner than others
is that for a specific game turn, the players have their moves played in the order
that they locked in all their moves. So the first player to lock in their moves
gets all their moves played out first. The second player to lock in their moves
gets all their moves played out second... etc. Each players specific moves
are of course played in the order that they programmed them.

### Game Configuration
15. What should be the default/min/max board sizes?
min (depends on the number of players invited but should start at 15x15)
max (should make sense for the max number of players that can join a game (10)).
default should be auto, meaning it adjust based on number of players in the game,
but can be set explicitly. Width and Height should always be the same. Always
Square game boards.
16. Should there be preset difficulty levels for element density?
Yes, auto for each game element should place 2 game elements of each type per player in the game
(this can be tweaked as we find out what game elements improve or worsen game play at different frequencies).
17. What's the minimum/maximum number of players per game?
min 2
max 10

### Notifications & Real-time Updates
18. Do you have a preference for push notification service? (Firebase, OneSignal, etc.)
Let's do pros and cons here too.
19. Should players get in-app notifications when they're actively using the app?
Allow them to configure this in preference, default to allowing in-app notifications when using the app.
20. How often should the app check for updates when in the background?
Updates to the actual app? This will happen at each refresh because it will be a PWA, right?
Or do you mean updates to the game state like what players are locked in... not sure,
whatever is not costly to the user but will allow them to not miss important notifications.
Maybe every 15min to start, every 5 or 1 minute if the deadline is coming up for a turn change.
Does that make sense?

## User Experience Questions

### Friends & Social
21. Should friend requests require approval or be automatic?
Require approval (maybe have that configurable in user settings/preferences).
22. Can users block other users?
Yes, allow unfriending and blocking which would prevent the blocked player from
friend requesting the blocker,
inviting them to games,
viewing their profile,
and even seeing their profile in the search results,
It would also prevent game history viewing on other players profiles where the blocker
is part of that game.
23. Should there be user avatars/profile pictures?
Yes, let's use profile pictures from OAuth applications by default,
A default random Avatar for those that just use username/email/password.
And allow all users to configure their profile pictures by choosing from
predefined Avatars (no image uploading).
When users 'clear' their chosen avatar, they are assigned a random avatar from
the presets. They can also explicitly choose a random avatar that is assigned and
saved to them when they choose this option. They can continue randomizing until they
like their avatar.
We should also show avatar history on a players preferences/settings so they can
go back to old random presets they once had.

### Game Discovery
24. How should public games be sorted/filtered in the browse view?
Filter/search by user, game config (tags).
25. Should there be game categories or tags?
Yes, according to game config
26. Should users be able to spectate ongoing games?
Yes, Maybe that can be a stretch goal for the future, though.

### Profile & Stats
27. What specific stats should be tracked? (moves per turn, favorite strategies, etc.)
Games Total/won/lost
Join date
Favorite game configs
28. Should there be leaderboards or rankings?
Yes, global and amongst friends
29. Can users have custom profile descriptions/bios?
Yes, character limited.

## Development & Deployment Questions

### Development Process
30. Do you want to follow the Rally-driven development process for this project?
No.
31. Should I create Rally stories for the major features?
No.
32. What's your preferred testing approach for this project?
Unit testing & E2E. Collect coverage from both and merge them (if possible).
Otherwise shoot for 100% Unit test coverage. Design your react components so that
each is small, composable, reusable, and testable using react-testing-library.
Use vitest for unit tests,
Playwright for E2E tests,
Implement Mock Service Worker (MSW) for local offline development and usage in E2E Testing.
Mock Authentication in MSW and set up multiple test user accounts for use in dev and E2E testing.
Set up CI/CD that requires passing test and coverage
Set up precommit hooks that require lint & prettier to pass.
Set up a github repo using gh cli on https://github.com/Sirrine-Jonathan
And set it to require approval on pull requests to the main branch,
prevent pushing directly to main.
Always perform work on a development branch.
Let's also set up stage & live environments wherever we host this.

### Deployment & Infrastructure
33. Do you need CI/CD pipeline setup?
Yes, open to suggestions (cheapest options first, or free event).
34. Any specific requirements for the PWA manifest?
Generate all basic assets, use what is currently in the existing Robits app public/icons/
35. Should the app work offline in any capacity?
If possible, not sure how this would work. Let's have a discussion about it here:

=== START OFFLINE DISCUSSION ===

For a turn-based game, offline functionality could include:
- **Game State Caching**: Cache current game state for viewing when offline
- **Move Planning**: Allow users to plan moves offline, sync when back online
- **Static Content**: Show cached friend lists, game history, profile data
- **Progressive Enhancement**: App works offline but syncs when online

**Complexity Considerations**:
- Requires service worker implementation
- Need conflict resolution for offline changes
- Cache invalidation strategies
- Offline storage management

**My Recommendation**: Defer offline functionality for MVP. Focus on reliable online experience first, add offline as Phase 2 feature.

**Your Decision**: Should we include offline in MVP or defer to later phase?

=== END OFFLINE DISCUSSION ===

## Future Features Priority
36. Which future features are highest priority for the initial release?
Do anything now that would require a database migration later,
let's prevent those if we can. Otherwise shoot for an MVP where
the viability is that Users can actually play through a working game start to finish
in the way described in other parts of our docs (questions.md, prompt.md, plan.md)

37. Should the plan include phases/milestones for feature rollout?
Let's plan our initial development for 1 phase that brings us all the way to an MVP,
Then plan for future rollouts in phases after that where each phase brings new value to the project.

## Architecture Merge Questions (Based on Existing Codebase Analysis)

### Codebase Integration
38. Should we merge the codebases or keep them separate? The existing Robits has excellent architecture with:
    - Shared types and game engine logic
    - Canvas-based rendering with smooth animations
    - Comprehensive test suite (45 tests)
    - Already has PWA manifest and icons
    - Clean separation of client/server/shared code

You may copy over anything of value, but don't sacrifice the best architecture imaginable for this game
just to save some time by copying from the old version. We may allow real-time games as an option that would
require socket connections, so it may be valuable to copy that sort of thing, so long as the server game logic
is shared between the two styles of games (real-time, vs notification based turns). I don't want the game logic to
EVER get out of sync between the two.

39. **Game Mode Selection**: Should users choose between "Real-time" and "Turn-based" modes when creating a game?
    - Real-time: Current socket.io implementation
    - Turn-based: New persistent implementation
    - This would allow both experiences in one app
Yes, let's plan for that.

40. **Shared Game Engine**: The existing `GameEngine` class is well-designed. Should we:
    - Extend it to support both real-time and turn-based modes?
    - Create a separate `PersistentGameEngine` class?
    - Modify the existing engine to be mode-agnostic?
Whatever is the best architectural decision based on our other discussion.

### UI/UX Consistency
41. The existing game has excellent Canvas rendering and animations. Should we:
    - Keep the same visual style and Canvas approach for turn-based games?
    Yes, keep it consistent. Note that we will allow users to configure games to use
    different display themes, so keep it all modular.
    - Convert to React components but maintain the same visual design?
    Yes.
    - Create a hybrid approach (React UI + Canvas game board)?
    Yes. Still use canvas for the game board, but other game elements (UI, Lobby, landing page, preference, settings, all other pages should use react). Game page can use react but render a canvas for the actual game.

42. **Board Size**: Current game uses 25x25 board. Should turn-based games:
    - Use the same board size for consistency?
    Same board size (configurable by user, see other discussion)
    - Allow different sizes as you mentioned?
    yes, see other discussion.
    - Start with same size and add configurability later?
    yes, see other discussion.

### Technical Architecture
43. **Database Schema**: Should we design the database to store:
    - Both real-time and turn-based game histories?
    Yes, for replay history
    - User preferences for game mode?
    Yes.
    - Cross-mode player statistics?
    Yes. No real difference in stats between turn based and real time, but allow users
    to filter game history by different game configurations on theirs and others' profiles.

44. **Authentication Integration**: Should real-time games also require authentication, or keep them anonymous as they currently are?
We will need authentication. Required for all users.

45. **Shared Components**: Which existing components should we reuse?
    - `BoardRenderer` (Canvas-based game board)
    - `GameEngine` (core game logic)
    - `UIManager` (UI state management)
    - Existing CSS styles and animations
Reuse all that will serve the best architecture for this game.
DO NOT reuse just to be lazy. Do what is best without cutting corners.

### Migration Strategy
46. **Development Approach**: Should we:
    - Start with the existing codebase and add persistent features?
    - Create robits-persistent as separate project and merge later?
    - Build persistent version first, then integrate real-time features?
Open to discussion, but I think creating a brand new project that supports both types is
probably our pathway to the best architecture.

47. **Deployment Strategy**: 
    - Single app with both modes?
    - Separate deployments that share a database?
    - Gradual migration from real-time to persistent?
Single app that supports both modes (but open to discussion).

### Feature Parity
48. **Existing Features**: The current game has excellent features we should preserve:
    - Smooth robot movement animations
    - Real-time player status indicators
    - Comprehensive error handling
    - Mobile-responsive design
    - Should all these be maintained in turn-based mode?
Yes, preserve all good features.

49. **Game Configuration**: Current game has fixed configuration (25x25, specific coin/wall generation). Should we:
    - Keep the same generation algorithms for consistency?
    yes
    - Make them configurable as planned?
    yes
    - Offer "Classic Robits" preset that matches current game?
    No. No concept of "Classic Robits", move towards an initial release that has not yet happened.

## Technical Decision Points Requiring Discussion

### Database Choice Analysis
**PostgreSQL**:
- Pros: Excellent for complex relationships (users/games/friends), ACID compliance, great performance for leaderboards/stats, mature ecosystem
- Cons: More setup complexity, requires hosting with PostgreSQL support, learning curve for complex queries

**MongoDB**:
- Pros: Flexible schema, easy to start, good for rapid prototyping, JSON-like documents
- Cons: Less ideal for complex relationships between users/games/stats, eventual consistency issues, less mature tooling

**SQLite**:
- Pros: Zero setup, perfect for development, file-based, excellent for testing
- Cons: Not suitable for production with multiple concurrent users, no network access

**My Recommendation**: PostgreSQL for production (Heroku has excellent PostgreSQL support), SQLite for development/testing.
Let's do PostgreSQL and host on Heroku (I think it supports PostgresSQL). I agree with your recommendation.

### ORM/ODM Analysis
**Prisma** (with PostgreSQL):
- Pros: Excellent TypeScript support, type-safe queries, great migrations, visual database browser, generates client code
- Cons: Learning curve, can be opinionated, requires schema-first approach

**Mongoose** (with MongoDB):
- Pros: Familiar API, good documentation, flexible schemas, established ecosystem
- Cons: Less type safety, JavaScript-centric, doesn't leverage TypeScript as well

**My Recommendation**: Prisma with PostgreSQL for type safety and better development experience.
I agree with your recommendation.

### Push Notifications Analysis
**Firebase Cloud Messaging**:
- Pros: Free tier (1M messages/month), excellent mobile support, integrates with Google OAuth, reliable delivery, good analytics
- Cons: Google vendor lock-in, requires Firebase project setup, learning curve

**OneSignal**:
- Pros: Good free tier (10K subscribers), multi-platform support, simple API, good documentation
- Cons: Less integration with other services, limited analytics on free tier

**My Recommendation**: Firebase for Google OAuth integration and reliability.
I agree with your recommendation.

### Architecture Decision
Based on your answers, I recommend:
1. **Single codebase** supporting both real-time and turn-based modes
2. **Shared game engine** with mode-specific execution strategies  
3. **React + Canvas hybrid**: React for UI/pages, Canvas for game board
4. **Fresh start** but copy valuable components from existing Robits
I agree with your recommendation.

**Questions for you**:
1. Do you agree with PostgreSQL + Prisma recommendation?
Yes
2. Should we defer offline functionality to Phase 2?
Yes
3. Are you comfortable with Firebase for push notifications?
Yes
4. Do you want to proceed with the single codebase approach?
Yes

Please respond to these points so I can finalize the technical decisions and create plan.md.
