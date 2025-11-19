#!/bin/bash
# Deploy Frontend to Railway

set -e

cd "$(dirname "$0")/frontend"

echo "🚀 Deploying Frontend to Railway..."
echo ""

# Check if linked
if [ ! -f .railway/project.json ]; then
    echo "📎 Linking frontend to Railway..."
    echo "⚠️  Please select your Railway project and service when prompted"
    railway link
fi

echo ""
echo "⬆️  Deploying frontend..."
railway up

echo ""
echo "✅ Frontend deployment initiated!"
echo ""
echo "📊 Check status: railway status"
echo "📝 View logs: railway logs"
