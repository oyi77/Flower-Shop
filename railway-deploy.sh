#!/bin/bash

# Railway Deployment Script for Fairy Garden
# This script deploys both backend and frontend with proper configuration

set -e

echo "🌸 Fairy Garden Railway Deployment 🌸"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Railway CLI
if ! command -v railway &> /dev/null; then
    echo -e "${RED}❌ Railway CLI not found${NC}"
    echo "Install it with: npm install -g @railway/cli"
    exit 1
fi

# Check login
if ! railway whoami &> /dev/null; then
    echo -e "${YELLOW}🔐 Please login to Railway...${NC}"
    railway login
fi

echo -e "${GREEN}✅ Logged in to Railway${NC}"
echo ""

# ============================================
# BACKEND DEPLOYMENT
# ============================================
echo -e "${YELLOW}📦 Step 1: Deploying Backend...${NC}"
echo "--------------------------------"
cd backend

# Initialize if needed
if [ ! -d ".railway" ]; then
    echo "Initializing Railway project..."
    railway init
    
    echo "Adding MySQL database..."
    railway add mysql
    sleep 2  # Wait for MySQL to be provisioned
fi

# Set environment variables
echo "Setting environment variables..."

# Database (Railway MySQL provides these)
railway variables set DB_HOST='${{MySQL.MYSQLHOST}}' 2>/dev/null || true
railway variables set DB_PORT='${{MySQL.MYSQLPORT}}' 2>/dev/null || true
railway variables set DB_USER='${{MySQL.MYSQLUSER}}' 2>/dev/null || true
railway variables set DB_PASSWORD='${{MySQL.MYSQLPASSWORD}}' 2>/dev/null || true
railway variables set DB_NAME='${{MySQL.MYSQLDATABASE}}' 2>/dev/null || true

# JWT Secret
if ! railway variables get JWT_SECRET &> /dev/null; then
    JWT_SECRET=$(openssl rand -hex 32 2>/dev/null || echo "change-this-secret-key-in-production-$(date +%s)")
    railway variables set JWT_SECRET="$JWT_SECRET"
    echo -e "${GREEN}✅ Generated JWT_SECRET${NC}"
else
    echo -e "${GREEN}✅ JWT_SECRET already set${NC}"
fi

# API URL
railway variables set API_URL='https://${{RAILWAY_PUBLIC_DOMAIN}}' 2>/dev/null || true

# Node Environment
railway variables set NODE_ENV=production 2>/dev/null || true

# JWT Expires In (optional)
railway variables set JWT_EXPIRES_IN=7d 2>/dev/null || true

echo ""
echo -e "${YELLOW}⚠️  IMPORTANT: Set Midtrans keys manually:${NC}"
echo "   railway variables set MIDTRANS_SERVER_KEY=your-server-key"
echo "   railway variables set MIDTRANS_CLIENT_KEY=your-client-key"
echo ""

# Deploy backend
echo "Deploying backend..."
railway up --detach

# Get backend URL
sleep 3
BACKEND_URL=$(railway domain 2>/dev/null | grep -E 'https://[^ ]+' | head -1 | sed 's/.*https:\/\/\([^ ]*\).*/https:\/\/\1/' || echo "")

if [ -z "$BACKEND_URL" ]; then
    echo -e "${YELLOW}⚠️  Could not get backend URL automatically${NC}"
    echo "Please get it manually: railway domain"
    read -p "Enter backend URL (e.g., https://xxx.up.railway.app): " BACKEND_URL
fi

echo -e "${GREEN}✅ Backend deployed: $BACKEND_URL${NC}"
cd ..

# ============================================
# FRONTEND DEPLOYMENT
# ============================================
echo ""
echo -e "${YELLOW}📦 Step 2: Deploying Frontend...${NC}"
echo "--------------------------------"
cd frontend

# Initialize if needed
if [ ! -d ".railway" ]; then
    echo "Initializing Railway project..."
    railway init
fi

# Set backend API URL
API_URL="${BACKEND_URL}/api"
echo "Setting API URL to: $API_URL"
railway variables set REACT_APP_API_URL="$API_URL" 2>/dev/null || true

# Create API URL injection script
cat > inject-api.js << EOF
const fs = require('fs');
const apiUrl = process.env.REACT_APP_API_URL || '${API_URL}';
let html = fs.readFileSync('index.html', 'utf8');
if (!html.includes('window.API_URL')) {
  html = html.replace('</head>', \`  <script>window.API_URL = "\${apiUrl}";</script>\\n</head>\`);
  fs.writeFileSync('index.html', html);
}
EOF

# Deploy frontend
echo "Deploying frontend..."
railway up --detach

# Get frontend URL
sleep 3
FRONTEND_URL=$(railway domain 2>/dev/null | grep -E 'https://[^ ]+' | head -1 | sed 's/.*https:\/\/\([^ ]*\).*/https:\/\/\1/' || echo "")

if [ -z "$FRONTEND_URL" ]; then
    echo -e "${YELLOW}⚠️  Could not get frontend URL automatically${NC}"
    echo "Please get it manually: railway domain"
    read -p "Enter frontend URL (e.g., https://xxx.up.railway.app): " FRONTEND_URL
fi

echo -e "${GREEN}✅ Frontend deployed: $FRONTEND_URL${NC}"
cd ..

# ============================================
# UPDATE BACKEND CORS
# ============================================
echo ""
echo -e "${YELLOW}📦 Step 3: Updating Backend CORS...${NC}"
echo "-----------------------------------"
cd backend
railway variables set FRONTEND_URL="$FRONTEND_URL" 2>/dev/null || true
echo -e "${GREEN}✅ CORS updated with frontend URL${NC}"
cd ..

# ============================================
# SUMMARY
# ============================================
echo ""
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo "======================"
echo -e "Backend URL:  ${GREEN}$BACKEND_URL${NC}"
echo -e "Frontend URL: ${GREEN}$FRONTEND_URL${NC}"
echo ""
echo -e "${YELLOW}📝 Next Steps:${NC}"
echo ""
echo "1. Set Midtrans keys (required for payments):"
echo "   cd backend"
echo "   railway variables set MIDTRANS_SERVER_KEY=your-server-key"
echo "   railway variables set MIDTRANS_CLIENT_KEY=your-client-key"
echo ""
echo "2. Run database migrations:"
echo "   cd backend"
echo "   railway connect mysql"
echo "   # Then in MySQL: source database/schema.sql;"
echo ""
echo "3. Test your deployment:"
echo "   Backend API Docs: $BACKEND_URL/api/docs"
echo "   Frontend: $FRONTEND_URL"
echo ""
echo "4. View logs:"
echo "   Backend: cd backend && railway logs"
echo "   Frontend: cd frontend && railway logs"

