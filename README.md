# Gappy API Usage Examples

**EN**: End-to-end API usage examples for the Gappy platform – demonstrating authentication, activity listing, and booking creation that partners can copy-paste into their projects.

**JP**: Gappy API の認証・アクティビティ一覧取得・予約作成までの一連の流れを示すサンプルコード集です。ホテル・ホステル・観光協会などのパートナーが、そのままコピペして利用できることを想定しています。

---

## What is Gappy?

**Gappy** is an AI-powered "gap-time things-to-do" platform for inbound travelers in Japan. We help hotels, hostels, DMOs (Destination Management Organizations), OTAs (Online Travel Agencies), and malls provide curated activity recommendations to their guests during downtime.

---

## What's in This Repo?

This repository contains **copy-paste-ready code examples** showing how to integrate with the Gappy API:

- **Authentication** with API keys
- **Searching/listing activities** by location
- **Creating bookings/reservations**
- **Fetching booking details**

Examples are provided in multiple formats:
- **HTTP files** (for VS Code REST Client / Postman)
- **cURL scripts** (bash shell scripts)
- **Node.js/TypeScript** (minimal, modern JavaScript)
- **Python** (using httpx)

---

## Quick Start

### 1. Get Your API Key

Contact the Gappy team to obtain your `GAPPY_API_KEY`.

### 2. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your API key:

```env
GAPPY_API_KEY=your_actual_api_key_here
GAPPY_BASE_URL=https://api.gappy.jp
```

### 3. Run Examples

Choose your preferred language/tool:

#### HTTP Files (VS Code REST Client)

1. Install the [REST Client extension](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) for VS Code
2. Open any `.http` file in the `http/` directory
3. Update the `@apiKey` variable at the top
4. Click "Send Request" above each request

#### cURL Scripts

```bash
# Make scripts executable
chmod +x curl/*.sh

# List activities around Shibuya
./curl/list_activities.sh

# Create a booking
./curl/create_booking.sh

# Get booking details
./curl/get_booking.sh
```

#### Node.js/TypeScript

```bash
cd node/

# Install dependencies
npm install

# Run the end-to-end example
npm run start:end-to-end

# Or build and run individual scripts
npm run build
node dist/listActivities.js
```

#### Python

```bash
cd python/

# Create a virtual environment (recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the end-to-end example
python end_to_end.py

# Or run individual scripts
python list_activities.py
python create_booking.py
```

---

## API Endpoints Reference

All examples use the following hypothetical Gappy API endpoints:

### Base URL
```
https://api.gappy.jp
```

### Authentication
All requests require an API key in the `Authorization` header:
```http
Authorization: Bearer YOUR_GAPPY_API_KEY
```

### 1. Search Activities

**Endpoint**: `GET /v1/activities/search`

**Query Parameters**:
- `lat` (number, required): Latitude
- `lng` (number, required): Longitude
- `radius_meters` (integer): Search radius in meters (default: 1000)
- `language` (string): Response language (`en`, `ja`, etc.)
- `limit` (integer): Max results to return (default: 10)
- `tags` (string, optional): Comma-separated tags to filter

**Example Response**:
```json
{
  "data": [
    {
      "id": "act_123",
      "title": "Shibuya Crossing Mini Tour",
      "description": "Short guided walk with photo spots.",
      "lat": 35.6591,
      "lng": 139.7004,
      "duration_minutes": 60,
      "currency": "JPY",
      "price_from": 2000,
      "price_to": 4000,
      "language": "en"
    }
  ],
  "cursor": {
    "next": null
  }
}
```

### 2. Get Activity Detail

**Endpoint**: `GET /v1/activities/{activity_id}`

Returns detailed information about a specific activity.

### 3. Create Booking

**Endpoint**: `POST /v1/bookings`

**Request Body**:
```json
{
  "activity_id": "act_123",
  "start_time": "2025-04-01T10:00:00+09:00",
  "pax_adults": 2,
  "pax_children": 0,
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1-234-567-890"
  },
  "notes": "Please prepare vegetarian-friendly options.",
  "partner_reference": "HOTEL-ROOM-123"
}
```

**Response**:
```json
{
  "id": "book_456",
  "status": "pending",
  "activity_id": "act_123",
  "start_time": "2025-04-01T10:00:00+09:00",
  "pax_adults": 2,
  "pax_children": 0,
  "amount_total": 8000,
  "currency": "JPY",
  "created_at": "2025-03-01T12:00:00Z"
}
```

### 4. Get Booking Detail

**Endpoint**: `GET /v1/bookings/{booking_id}`

Returns complete booking information including status and payment details.

---

## Example Flows

### Flow 1: List Activities Around Shibuya

All examples demonstrate searching for activities near Shibuya Station in Tokyo:
- Latitude: 35.6591
- Longitude: 139.7004
- Radius: 800 meters
- Language: English
- Limit: 5 results

### Flow 2: End-to-End Booking

The `endToEnd` (Node.js) and `end_to_end` (Python) scripts demonstrate a complete booking flow:

1. **Search** for activities around Shibuya
2. **Select** the first activity from results
3. **Create** a booking with sample customer data
4. **Fetch** the booking details by ID
5. **Display** booking confirmation

---

## Security Best Practices

### ⚠️ Important Security Notes

1. **Never expose API keys in client-side code**
   - The examples in this repo are meant for **server-side** or **backend** use
   - API keys should be stored securely (environment variables, secret managers)

2. **Production deployments should use a backend proxy**
   - For web/mobile apps, create a backend service that calls the Gappy API
   - The frontend calls your backend, which securely handles the Gappy API key
   - This prevents key exposure and enables better rate limiting/logging

3. **Use environment variables**
   - Never commit `.env` files to version control
   - Use `.env.example` as a template only
   - Add `.env` to your `.gitignore`

4. **Validate and sanitize user inputs**
   - Always validate customer data before sending to the API
   - Sanitize user-provided notes and references to prevent injection attacks

---

## File Structure

```
gappy-api-examples/
├── README.md                 # This file
├── .env.example              # Environment variables template
│
├── http/                     # HTTP files for REST clients
│   ├── activities-search.http
│   ├── booking-create.http
│   └── booking-get.http
│
├── curl/                     # Bash scripts using cURL
│   ├── list_activities.sh
│   ├── create_booking.sh
│   └── get_booking.sh
│
├── node/                     # Node.js/TypeScript examples
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── config.ts         # Environment config
│       ├── client.ts         # HTTP client wrapper
│       ├── listActivities.ts # List activities example
│       ├── createBooking.ts  # Create booking example
│       └── endToEnd.ts       # Complete flow example
│
└── python/                   # Python examples
    ├── requirements.txt
    ├── config.py             # Environment config
    ├── client.py             # HTTP client wrapper
    ├── list_activities.py    # List activities example
    ├── create_booking.py     # Create booking example
    └── end_to_end.py         # Complete flow example
```

---

## Customization Guide

### For Hotel/Hostel Integration

When integrating into your hotel/hostel system:

1. **Replace location coordinates** with your property's location
2. **Add your property identifier** to the `partner_reference` field
3. **Map customer data** from your booking system to the Gappy format
4. **Handle booking confirmations** according to your workflow

### For DMO/OTA Integration

For destination management or OTA platforms:

1. **Support multiple locations** by making lat/lng dynamic
2. **Add filtering by tags** for different activity categories
3. **Implement pagination** using the `cursor.next` field from responses
4. **Store booking IDs** in your database for future reference

### For Mall/Shopping Center Integration

For retail and entertainment venues:

1. **Focus on radius search** around your venue
2. **Filter by duration** to match typical visit times
3. **Integrate with loyalty programs** using `partner_reference`

---

## Support & Documentation

- **API Documentation**: Contact Gappy team for full API docs
- **Support**: [support@gappy.jp](mailto:support@gappy.jp)
- **Issues**: Report bugs or request features via your Gappy partner portal

---

## License

These examples are provided as-is for Gappy API partners. Feel free to copy, modify, and use them in your projects.

---

**Built with ❤️ for Gappy partners**

EN: Happy integrating!
JP: 統合をお楽しみください！
