#!/bin/bash

# Robits Game Heroku Deployment Script

echo "🚀 Deploying Robits to Heroku..."

# Create Heroku app (run this once)
echo "Creating Heroku app..."
heroku create robits-multiplayer-game

# Add Heroku Postgres addon
echo "Adding PostgreSQL database..."
heroku addons:create heroku-postgresql:essential-0 --app robits-multiplayer-game

# Set environment variables
echo "Setting environment variables..."
heroku config:set NODE_ENV=production --app robits-multiplayer-game
heroku config:set JWT_SECRET=$(openssl rand -base64 32) --app robits-multiplayer-game
heroku config:set VAPID_PUBLIC_KEY="BFmxZ0eT0Kf08uyOYUpYSwSWde3jX3hh7LBkL1lV1u3Um4878M52tj0Uvg3yIK2nWy65kft6j4gvyUJvb05YcqM" --app robits-multiplayer-game
heroku config:set VAPID_PRIVATE_KEY="s1Qm9y0Cd2_6yUI3lA_tlXVIrsKrxemPbzpnr8WICMI" --app robits-multiplayer-game
heroku config:set VAPID_EMAIL="sirrineprogramming@gmail.com" --app robits-multiplayer-game

# Get the app URL and set CLIENT_URL
APP_URL=$(heroku info --app robits-multiplayer-game --json | jq -r '.app.web_url')
heroku config:set CLIENT_URL=$APP_URL --app robits-multiplayer-game

# Deploy the code
echo "Deploying code..."
git add .
git commit -m "Deploy to Heroku"
git push heroku main

echo "✅ Deployment complete!"
echo "🌐 Your app is available at: $APP_URL"
