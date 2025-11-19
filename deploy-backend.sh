#!/bin/bash
# Deploy Backend to Railway

set -e

cd "$(dirname "$0")/backend"

echo "🚀 Deploying Backend to Railway..."
echo ""

# Check if linked
if [ ! -f .railway/project.json ]; then
    echo "📎 Linking backend to Railway..."
    echo "⚠️  Please select your Railway project and service when prompted"
    railway link
fi

echo ""
echo "⬆️  Deploying backend..."
railway up

echo ""
echo "✅ Backend deployment initiated!"
echo ""
echo "📊 Check status: railway status"
echo "📝 View logs: railway logs"
