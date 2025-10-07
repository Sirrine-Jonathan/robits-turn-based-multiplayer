# Robits Game - Heroku Deployment Guide

## Prerequisites
- Heroku CLI installed and logged in
- Git repository initialized

## Step 1: Create Heroku App
```bash
heroku create robits-multiplayer-game
```

## Step 2: Add PostgreSQL Database
```bash
heroku addons:create heroku-postgresql:essential-0 --app robits-multiplayer-game
```

## Step 3: Set Environment Variables
```bash
heroku config:set NODE_ENV=production --app robits-multiplayer-game
heroku config:set JWT_SECRET=$(openssl rand -base64 32) --app robits-multiplayer-game
heroku config:set VAPID_PUBLIC_KEY="BFmxZ0eT0Kf08uyOYUpYSwSWde3jX3hh7LBkL1lV1u3Um4878M52tj0Uvg3yIK2nWy65kft6j4gvyUJvb05YcqM" --app robits-multiplayer-game
heroku config:set VAPID_PRIVATE_KEY="s1Qm9y0Cd2_6yUI3lA_tlXVIrsKrxemPbzpnr8WICMI" --app robits-multiplayer-game
heroku config:set VAPID_EMAIL="sirrineprogramming@gmail.com" --app robits-multiplayer-game
```

## Step 4: Set Client URL (after app is created)
```bash
heroku config:set CLIENT_URL=https://robits-multiplayer-game.herokuapp.com --app robits-multiplayer-game
```

## Step 5: Deploy Code
```bash
git add .
git commit -m "Deploy Robits to Heroku"
git push heroku main
```

## Step 6: Run Database Migration
```bash
heroku run npm run db:migrate --app robits-multiplayer-game
```

## Features Included in Deployment
✅ **Complete Game Engine** - Turn-based robot programming with new elements
✅ **Push Notifications** - PWA notifications for game events
✅ **Password Recovery** - Email-based password reset
✅ **Friends System** - Add friends and invite to games
✅ **Pan & Zoom Game Board** - Enhanced UI for larger boards
✅ **New Game Elements** - Conveyor belts, laser barriers, push walls, etc.
✅ **Multi-Category Game Lists** - Games appear in relevant filters
✅ **Auto Game Completion** - Games properly transition to finished status

## Post-Deployment
- Test push notifications (may need HTTPS for full functionality)
- Verify game creation and completion
- Test multiplayer functionality
- Check that finished games appear in correct filters

## Troubleshooting
- Check logs: `heroku logs --tail --app robits-multiplayer-game`
- Check config: `heroku config --app robits-multiplayer-game`
- Restart app: `heroku restart --app robits-multiplayer-game`
