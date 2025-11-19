#!/bin/bash

# Script untuk seed produk mockup ke database
# Usage: ./seed-products.sh

set -e

BACKEND_URL="https://backend-api-production-deec.up.railway.app"

echo "🌱 Seeding mockup products to database..."
echo "Backend URL: $BACKEND_URL"
echo ""

# Get seed key from Railway
cd backend
SEED_KEY=$(railway variables get SEED_KEY 2>/dev/null | grep -v "^$" | tail -1 | awk '{print $NF}' || echo "")

if [ -z "$SEED_KEY" ]; then
    echo "⚠️  SEED_KEY not found. Using MIGRATION_KEY..."
    SEED_KEY=$(railway variables get MIGRATION_KEY 2>/dev/null | grep -v "^$" | tail -1 | awk '{print $NF}' || echo "94012c41d773ce98e5c311a4f39535f8")
fi

cd ..

echo "Running seed..."
echo ""

# Call seed endpoint
RESPONSE=$(curl -s -X POST "$BACKEND_URL/api/seed" \
    -H "Content-Type: application/json" \
    -H "x-seed-key: $SEED_KEY" \
    -d "{\"key\": \"$SEED_KEY\"}")

echo "$RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$RESPONSE"

echo ""
echo "✅ Seeding complete!"
echo ""
echo "Test the API:"
echo "  curl $BACKEND_URL/api/products"
echo "  curl $BACKEND_URL/api/products/featured"
echo "  curl $BACKEND_URL/api/categories"

