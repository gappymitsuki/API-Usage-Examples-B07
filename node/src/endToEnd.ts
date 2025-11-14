/**
 * Gappy API - End-to-End Example
 * EN: Complete flow demonstrating activity search, booking creation, and retrieval
 * JP: アクティビティ検索、予約作成、取得の完全なフローを示します
 *
 * Usage: npm run start:end-to-end
 *
 * This example demonstrates:
 * 1. Search for activities around Shibuya
 * 2. Select the first activity from results
 * 3. Create a booking for that activity
 * 4. Fetch the booking details by ID
 */

import { validateConfig } from './config.js';
import { gappyRequest, GappyApiError } from './client.js';

/**
 * Type definitions
 * EN: Interface definitions for API responses
 * JP: APIレスポンスのインターフェース定義
 */

interface Activity {
  id: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  duration_minutes: number;
  currency: string;
  price_from: number;
  price_to: number;
  language: string;
}

interface ActivitySearchResponse {
  data: Activity[];
  cursor: {
    next: string | null;
  };
}

interface BookingRequest {
  activity_id: string;
  start_time: string;
  pax_adults: number;
  pax_children: number;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  notes?: string;
  partner_reference?: string;
}

interface Booking {
  id: string;
  status: string;
  activity_id: string;
  start_time: string;
  pax_adults: number;
  pax_children: number;
  amount_total: number;
  currency: string;
  created_at: string;
}

/**
 * Step 1: Search for activities
 * EN: Search for activities around a specific location
 * JP: 特定の場所付近のアクティビティを検索します
 */
async function searchActivities(): Promise<Activity[]> {
  console.log('🔍 Step 1: Searching for activities near Shibuya...\n');

  const searchParams = {
    lat: 35.6591, // Shibuya latitude
    lng: 139.7004, // Shibuya longitude
    radius_meters: 800,
    language: 'en',
    limit: 5,
  };

  console.log(`📍 Location: ${searchParams.lat}, ${searchParams.lng}`);
  console.log(`📏 Radius: ${searchParams.radius_meters}m\n`);

  const response = await gappyRequest<ActivitySearchResponse>(
    '/v1/activities/search',
    { query: searchParams }
  );

  if (response.data.length === 0) {
    throw new Error('No activities found in this area');
  }

  console.log(`✅ Found ${response.data.length} activities\n`);

  // Display activities
  response.data.forEach((activity, index) => {
    console.log(`${index + 1}. ${activity.title}`);
    console.log(`   ID: ${activity.id}`);
    console.log(`   Price: ${activity.price_from}-${activity.price_to} ${activity.currency}`);
    console.log(`   Duration: ${activity.duration_minutes} minutes`);
  });
  console.log('');

  return response.data;
}

/**
 * Step 2: Create a booking
 * EN: Create a booking for the selected activity
 * JP: 選択したアクティビティの予約を作成します
 */
async function createBooking(activityId: string): Promise<Booking> {
  console.log('📝 Step 2: Creating a booking...\n');

  // Sample booking data
  // EN: In production, this would come from your user's input
  // JP: 本番環境では、ユーザー入力から取得します
  const bookingData: BookingRequest = {
    activity_id: activityId,
    start_time: '2025-04-01T10:00:00+09:00',
    pax_adults: 2,
    pax_children: 0,
    customer: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1-234-567-890',
    },
    notes: 'Looking forward to this experience!',
    partner_reference: 'DEMO-BOOKING-001',
  };

  console.log(`🎯 Activity: ${bookingData.activity_id}`);
  console.log(`👥 Participants: ${bookingData.pax_adults} adults, ${bookingData.pax_children} children`);
  console.log(`👤 Customer: ${bookingData.customer.name}\n`);

  const booking = await gappyRequest<Booking>('/v1/bookings', {
    method: 'POST',
    body: bookingData,
  });

  console.log(`✅ Booking created successfully!`);
  console.log(`   Booking ID: ${booking.id}`);
  console.log(`   Status: ${booking.status}`);
  console.log(`   Amount: ${booking.amount_total} ${booking.currency}\n`);

  return booking;
}

/**
 * Step 3: Get booking details
 * EN: Fetch the complete booking information by ID
 * JP: IDで完全な予約情報を取得します
 */
async function getBookingDetails(bookingId: string): Promise<Booking> {
  console.log('📋 Step 3: Fetching booking details...\n');

  const booking = await gappyRequest<Booking>(`/v1/bookings/${bookingId}`);

  console.log(`✅ Booking retrieved successfully!`);
  console.log(`   ID: ${booking.id}`);
  console.log(`   Status: ${booking.status}`);
  console.log(`   Activity: ${booking.activity_id}`);
  console.log(`   Start Time: ${booking.start_time}`);
  console.log(`   Participants: ${booking.pax_adults} adults, ${booking.pax_children} children`);
  console.log(`   Total: ${booking.amount_total} ${booking.currency}`);
  console.log(`   Created: ${booking.created_at}\n`);

  return booking;
}

/**
 * Main function - Complete end-to-end flow
 * EN: Orchestrates the complete booking flow from search to confirmation
 * JP: 検索から確認までの完全な予約フローを調整します
 */
async function main(): Promise<void> {
  try {
    // Validate configuration
    validateConfig();

    console.log('\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log('   Gappy API - End-to-End Booking Flow Example');
    console.log('   EN: Complete demonstration of the booking process');
    console.log('   JP: 予約プロセスの完全なデモンストレーション');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n');

    // Step 1: Search for activities
    // EN: Find available activities in the target area
    // JP: 対象エリアで利用可能なアクティビティを検索します
    const activities = await searchActivities();

    // Step 2: Select first activity and create booking
    // EN: In a real application, the user would select an activity
    // JP: 実際のアプリケーションでは、ユーザーがアクティビティを選択します
    const selectedActivity = activities[0];
    console.log(`🎯 Selected activity: ${selectedActivity.title}\n`);

    const newBooking = await createBooking(selectedActivity.id);

    // Step 3: Retrieve booking details
    // EN: Verify the booking was created correctly
    // JP: 予約が正しく作成されたことを確認します
    await getBookingDetails(newBooking.id);

    // Success summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ End-to-end flow completed successfully!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n');
    console.log('📝 Summary:');
    console.log(`   Activities searched: ${activities.length}`);
    console.log(`   Selected activity: ${selectedActivity.title}`);
    console.log(`   Booking created: ${newBooking.id}`);
    console.log(`   Booking status: ${newBooking.status}`);
    console.log(`   Total amount: ${newBooking.amount_total} ${newBooking.currency}`);
    console.log('\n');

    console.log('💡 Next steps:');
    console.log('   - Integrate this flow into your application');
    console.log('   - Handle booking status updates');
    console.log('   - Implement cancellation logic if needed');
    console.log('   - Add error handling for your use case');
    console.log('\n');
  } catch (error) {
    // Handle errors gracefully
    // EN: Display clear error messages for debugging
    // JP: デバッグ用に明確なエラーメッセージを表示します
    console.log('\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log('❌ Error in end-to-end flow');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n');

    if (error instanceof GappyApiError) {
      console.error(`API Error [${error.statusCode}]: ${error.message}\n`);
      console.error('Response:', JSON.stringify(error.responseBody, null, 2), '\n');

      // Provide helpful debugging hints
      if (error.statusCode === 401) {
        console.error('💡 Check that your GAPPY_API_KEY is correct\n');
      } else if (error.statusCode === 404) {
        console.error('💡 The requested resource was not found\n');
      } else if (error.statusCode === 400) {
        console.error('💡 Check the request parameters and format\n');
      }
    } else if (error instanceof Error) {
      console.error(`Error: ${error.message}\n`);
    } else {
      console.error('An unknown error occurred\n');
    }

    process.exit(1);
  }
}

// Run the end-to-end example
// EN: Execute the main flow
// JP: メインフローを実行します
main();
