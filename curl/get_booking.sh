#!/bin/bash

###
# Gappy API - Get Booking Details
# EN: Retrieve booking information by booking ID using cURL
# JP: cURLを使用して予約IDで予約情報を取得する
###

# Load environment variables from .env file if it exists
if [ -f ../.env ]; then
    export $(grep -v '^#' ../.env | xargs)
fi

# Configuration
GAPPY_API_KEY="${GAPPY_API_KEY:-YOUR_API_KEY_HERE}"
GAPPY_BASE_URL="${GAPPY_BASE_URL:-https://api.gappy.jp}"

# Check if API key is set
if [ "$GAPPY_API_KEY" = "YOUR_API_KEY_HERE" ]; then
    echo "❌ Error: GAPPY_API_KEY is not set!"
    echo "Please set it in your .env file or export it as an environment variable."
    exit 1
fi

# Booking ID
# EN: Pass booking ID as first argument, or it defaults to book_456
# JP: 予約IDを最初の引数として渡すか、デフォルトのbook_456を使用します
BOOKING_ID="${1:-book_456}"

if [ -z "$BOOKING_ID" ]; then
    echo "❌ Error: No booking ID provided!"
    echo "Usage: $0 <booking_id>"
    echo "Example: $0 book_456"
    exit 1
fi

echo "🔍 Fetching booking details for: ${BOOKING_ID}"
echo ""

# Make the API request
# EN: This sends a GET request for the specific booking
# JP: 特定の予約のGETリクエストを送信します
response=$(curl -s -w "\n%{http_code}" \
    -H "Authorization: Bearer ${GAPPY_API_KEY}" \
    -H "Content-Type: application/json" \
    "${GAPPY_BASE_URL}/v1/bookings/${BOOKING_ID}")

# Extract HTTP status code
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

# Check response
if [ "$http_code" -eq 200 ]; then
    echo "✅ Booking found!"
    echo ""
    echo "$body" | jq '.'
    echo ""

    # Extract and display key information
    booking_id=$(echo "$body" | jq -r '.id')
    status=$(echo "$body" | jq -r '.status')
    activity_id=$(echo "$body" | jq -r '.activity_id')
    start_time=$(echo "$body" | jq -r '.start_time')
    pax_adults=$(echo "$body" | jq -r '.pax_adults')
    pax_children=$(echo "$body" | jq -r '.pax_children')
    amount=$(echo "$body" | jq -r '.amount_total')
    currency=$(echo "$body" | jq -r '.currency')

    echo "📋 Booking Summary:"
    echo "   🆔 ID: ${booking_id}"
    echo "   📊 Status: ${status}"
    echo "   🎯 Activity: ${activity_id}"
    echo "   📅 Start Time: ${start_time}"
    echo "   👥 Participants: ${pax_adults} adults, ${pax_children} children"
    echo "   💰 Total: ${amount} ${currency}"
elif [ "$http_code" -eq 404 ]; then
    echo "❌ Error: Booking not found (${BOOKING_ID})"
    echo "Please check the booking ID and try again."
    exit 1
else
    echo "❌ Error: API request failed with status code ${http_code}"
    echo "$body" | jq '.'
    exit 1
fi
