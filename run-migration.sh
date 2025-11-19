#!/bin/bash

# Run database migration via HTTP endpoint
# This works because the migration runs on Railway's server

set -e

BACKEND_URL="https://backend-api-production-deec.up.railway.app"

echo "🔧 Running database migration..."
echo "Backend URL: $BACKEND_URL"
echo ""

# Get migration key from Railway (you'll need to set this)
MIGRATION_KEY=$(cd backend && railway variables get MIGRATION_KEY 2>/dev/null | grep -v "^$" | tail -1 | awk '{print $NF}' || echo "")

if [ -z "$MIGRATION_KEY" ]; then
    echo "⚠️  MIGRATION_KEY not found. Setting one..."
    cd backend
    MIGRATION_KEY=$(openssl rand -hex 16)
    railway variables --set "MIGRATION_KEY=$MIGRATION_KEY"
    echo "✅ Migration key set: $MIGRATION_KEY"
    cd ..
fi

echo "Running migration..."
echo ""

# Call migration endpoint
RESPONSE=$(curl -s -X POST "$BACKEND_URL/api/migrate" \
    -H "Content-Type: application/json" \
    -H "x-migration-key: $MIGRATION_KEY" \
    -d "{\"key\": \"$MIGRATION_KEY\"}")

echo "$RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$RESPONSE"

echo ""
echo "✅ Migration complete!"
echo ""
echo "Test the API:"
echo "  curl $BACKEND_URL/api/products"

