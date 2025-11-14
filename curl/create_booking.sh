#!/bin/bash

###
# Gappy API - Create Booking
# EN: Create a new booking/reservation for an activity using cURL
# JP: cURLを使用してアクティビティの新しい予約を作成する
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

# Booking parameters
# EN: Customize these values for your booking
# JP: 予約情報をカスタマイズしてください

# You can pass activity_id as first argument, or it defaults to act_123
ACTIVITY_ID="${1:-act_123}"
START_TIME="2025-04-01T10:00:00+09:00"
PAX_ADULTS=2
PAX_CHILDREN=0
CUSTOMER_NAME="John Doe"
CUSTOMER_EMAIL="john@example.com"
CUSTOMER_PHONE="+1-234-567-890"
NOTES="Please prepare vegetarian-friendly options."
PARTNER_REFERENCE="HOTEL-ROOM-123"

echo "📝 Creating booking for activity: ${ACTIVITY_ID}"
echo "👥 Participants: ${PAX_ADULTS} adults, ${PAX_CHILDREN} children"
echo ""

# Build JSON request body
# EN: This constructs the booking request payload
# JP: 予約リクエストのペイロードを構築します
read -r -d '' REQUEST_BODY <<EOF
{
  "activity_id": "${ACTIVITY_ID}",
  "start_time": "${START_TIME}",
  "pax_adults": ${PAX_ADULTS},
  "pax_children": ${PAX_CHILDREN},
  "customer": {
    "name": "${CUSTOMER_NAME}",
    "email": "${CUSTOMER_EMAIL}",
    "phone": "${CUSTOMER_PHONE}"
  },
  "notes": "${NOTES}",
  "partner_reference": "${PARTNER_REFERENCE}"
}
EOF

# Make the API request
# EN: This sends a POST request with JSON body
# JP: JSONボディを含むPOSTリクエストを送信します
response=$(curl -s -w "\n%{http_code}" \
    -X POST \
    -H "Authorization: Bearer ${GAPPY_API_KEY}" \
    -H "Content-Type: application/json" \
    -d "${REQUEST_BODY}" \
    "${GAPPY_BASE_URL}/v1/bookings")

# Extract HTTP status code
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

# Check response
if [ "$http_code" -eq 200 ] || [ "$http_code" -eq 201 ]; then
    echo "✅ Booking created successfully!"
    echo ""
    echo "$body" | jq '.'
    echo ""

    # Extract and display booking ID
    booking_id=$(echo "$body" | jq -r '.id')
    booking_status=$(echo "$body" | jq -r '.status')
    amount=$(echo "$body" | jq -r '.amount_total')
    currency=$(echo "$body" | jq -r '.currency')

    echo "🎫 Booking ID: ${booking_id}"
    echo "📊 Status: ${booking_status}"
    echo "💰 Total: ${amount} ${currency}"
    echo ""
    echo "💡 To get booking details, run:"
    echo "   ./get_booking.sh ${booking_id}"
else
    echo "❌ Error: Booking creation failed with status code ${http_code}"
    echo "$body" | jq '.'
    exit 1
fi
