#!/bin/bash

###
# Gappy API - List Activities
# EN: Search for activities near a specific location using cURL
# JP: cURLを使用して特定の場所付近のアクティビティを検索する
###

# Load environment variables from .env file if it exists
if [ -f ../.env ]; then
    export $(grep -v '^#' ../.env | xargs)
fi

# Configuration
# EN: Set your API key and base URL via environment variables or edit here
# JP: 環境変数でAPIキーとベースURLを設定するか、ここで編集してください
GAPPY_API_KEY="${GAPPY_API_KEY:-YOUR_API_KEY_HERE}"
GAPPY_BASE_URL="${GAPPY_BASE_URL:-https://api.gappy.jp}"

# Check if API key is set
if [ "$GAPPY_API_KEY" = "YOUR_API_KEY_HERE" ]; then
    echo "❌ Error: GAPPY_API_KEY is not set!"
    echo "Please set it in your .env file or export it as an environment variable."
    exit 1
fi

# Search parameters
# EN: Customize these coordinates for your location
# JP: 検索する場所の座標をカスタマイズしてください
LAT="35.6591"         # Shibuya latitude / 渋谷の緯度
LNG="139.7004"        # Shibuya longitude / 渋谷の経度
RADIUS_METERS="800"   # Search radius in meters / 検索半径（メートル）
LANGUAGE="en"         # Response language / レスポンス言語
LIMIT="5"             # Max results / 最大結果数

# Build query URL
QUERY_URL="${GAPPY_BASE_URL}/v1/activities/search?lat=${LAT}&lng=${LNG}&radius_meters=${RADIUS_METERS}&language=${LANGUAGE}&limit=${LIMIT}"

echo "🔍 Searching for activities near Shibuya..."
echo "📍 Location: ${LAT}, ${LNG} (radius: ${RADIUS_METERS}m)"
echo ""

# Make the API request
# EN: This sends a GET request with the Authorization header
# JP: Authorizationヘッダーを含むGETリクエストを送信します
response=$(curl -s -w "\n%{http_code}" \
    -H "Authorization: Bearer ${GAPPY_API_KEY}" \
    -H "Content-Type: application/json" \
    "${QUERY_URL}")

# Extract HTTP status code (last line)
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

# Check response
if [ "$http_code" -eq 200 ]; then
    echo "✅ Success! Found activities:"
    echo ""
    echo "$body" | jq '.'
    echo ""
    echo "📊 Total activities: $(echo "$body" | jq '.data | length')"
else
    echo "❌ Error: API request failed with status code ${http_code}"
    echo "$body" | jq '.'
    exit 1
fi
