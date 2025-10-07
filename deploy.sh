#!/bin/bash

# =============================================================================
# Robits Multiplayer Game Deployment Script
# =============================================================================
# 
# This script automates the complete deployment process to Heroku.
# 
# PREREQUISITES:
# - Git repository with 'heroku' remote configured
# - Heroku CLI installed and authenticated
# - Node.js and npm installed
# - Pre-commit hook configured (handles client builds automatically)
#
# WHAT THIS SCRIPT DOES:
# 1. Validates we're in the correct project directory
# 2. Pulls latest changes from origin/main
# 3. Builds the server application
# 4. Deploys to Heroku (client build happens via pre-commit hook)
# 5. Provides deployment status and app URL
#
# USAGE:
#   ./deploy.sh
#   OR
#   npm run deploy
#
# NOTES:
# - Client building is handled automatically by the pre-commit hook
# - The hook builds the client and copies files to apps/api/dist/public/
# - Both source and server dist files are committed automatically
# - Heroku runs additional builds via heroku-postbuild script
#
# =============================================================================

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

# Build the server application
echo "🔨 Building server..."
npm run build

# Note: Client build and dist commit happen automatically via pre-commit hook
echo "ℹ️  Client build will be handled automatically by pre-commit hook during git push"

# Deploy to Heroku
echo "🚀 Deploying to Heroku..."
git push heroku main

echo "✅ Deployment complete!"
echo "🌐 Your app is available at: https://robits-multiplayer-game-bd1d22385376.herokuapp.com/"
echo ""
echo "📋 Deployment Summary:"
echo "   - Server: Built locally and on Heroku"
echo "   - Client: Built via pre-commit hook"
echo "   - Database: Migrations run automatically via release command"
echo "   - Static Files: Served from apps/api/dist/public/"
