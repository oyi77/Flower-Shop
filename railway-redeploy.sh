#!/bin/bash

# Complete deployment script for Fairy Garden
# Deploys both backend and frontend to Railway

set -e

echo "🌸 Fairy Garden Railway Deployment 🌸"
echo "======================================"
echo ""

# Check Railway CLI
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Check login
if ! railway whoami &> /dev/null; then
    echo "🔐 Please login to Railway..."
    railway login
fi

echo ""
echo "📦 Step 1: Deploying Backend..."
echo "--------------------------------"
cd backend
./../deploy-backend.sh

# Get backend URL
BACKEND_URL=$(railway domain 2>/dev/null | grep -o 'https://[^ ]*' | head -1 || echo "")
if [ -z "$BACKEND_URL" ]; then
    echo "⚠️  Could not get backend URL. Please set it manually."
    read -p "Enter backend URL (e.g., https://xxx.up.railway.app): " BACKEND_URL
fi

cd ..

echo ""
echo "📦 Step 2: Deploying Frontend..."
echo "--------------------------------"
cd frontend
./../deploy-frontend.sh "$BACKEND_URL"

# Get frontend URL
FRONTEND_URL=$(railway domain 2>/dev/null | grep -o 'https://[^ ]*' | head -1 || echo "")

cd ..

echo ""
echo "📦 Step 3: Updating Backend CORS..."
echo "-----------------------------------"
if [ ! -z "$FRONTEND_URL" ]; then
    cd backend
    railway variables set FRONTEND_URL="$FRONTEND_URL"
    echo "✅ CORS updated with frontend URL: $FRONTEND_URL"
    cd ..
else
    echo "⚠️  Could not get frontend URL. Please update CORS manually:"
    echo "   cd backend && railway variables set FRONTEND_URL=https://your-frontend-url"
fi

echo ""
echo "✅ Deployment Complete!"
echo "======================"
echo "Backend URL:  $BACKEND_URL"
echo "Frontend URL: $FRONTEND_URL"
echo ""
echo "📝 Next steps:"
echo "1. Set Midtrans keys in backend:"
echo "   cd backend"
echo "   railway variables set MIDTRANS_SERVER_KEY=your-key"
echo "   railway variables set MIDTRANS_CLIENT_KEY=your-key"
echo ""
echo "2. Run database migrations:"
echo "   cd backend"
echo "   railway connect mysql"
echo "   # Then run: mysql < database/schema.sql"
echo ""
echo "3. Test the deployment:"
echo "   Backend API Docs: $BACKEND_URL/api/docs"
echo "   Frontend: $FRONTEND_URL"

