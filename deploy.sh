#!/bin/bash

# Robits Multiplayer Game Deployment Script
# This script handles the complete deployment process to Heroku

set -e  # Exit on any error

echo "🚀 Starting deployment process..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Pull latest changes
echo "📥 Pulling latest changes from origin main..."
git pull origin main

# Build the application
echo "🔨 Building server..."
npm run build

# Note: Client build and dist commit will happen automatically via pre-commit hook

# Deploy to Heroku
echo "🚀 Deploying to Heroku..."
git push heroku main

echo "✅ Deployment complete!"
echo "🌐 Your app is available at: https://robits-multiplayer-game-bd1d22385376.herokuapp.com/"
