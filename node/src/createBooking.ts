/**
 * Gappy API - Create Booking Example
 * EN: Create a new booking/reservation for an activity
 * JP: アクティビティの新しい予約を作成する
 *
 * Usage: ACTIVITY_ID=act_123 npm run start:create-booking
 */

import { validateConfig } from './config.js';
import { gappyRequest, GappyApiError } from './client.js';

/**
 * Booking request structure
 * EN: Data required to create a booking
 * JP: 予約を作成するために必要なデータ
 */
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

/**
 * Booking response structure
 * EN: Data returned after creating a booking
 * JP: 予約作成後に返されるデータ
 */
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
 * Main function to create a booking
 * EN: Creates a booking with sample customer data
 * JP: サンプル顧客データで予約を作成します
 */
async function createBooking(): Promise<void> {
  try {
    // Validate configuration
    validateConfig();

    console.log('\n📝 Creating a new booking...\n');

    // Get activity ID from environment variable or use default
    // EN: You can pass the activity ID via environment variable
    // JP: 環境変数でアクティビティIDを渡すことができます
    const activityId = process.env.ACTIVITY_ID || 'act_123';

    // Booking data
    // EN: Customize these values for your booking
    // JP: 予約情報をカスタマイズしてください
    const bookingData: BookingRequest = {
      activity_id: activityId,
      start_time: '2025-04-01T10:00:00+09:00', // ISO 8601 format with timezone
      pax_adults: 2,
      pax_children: 0,
      customer: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+1-234-567-890',
      },
      notes: 'Please prepare vegetarian-friendly options.',
      partner_reference: 'HOTEL-ROOM-123', // Your internal reference
    };

    console.log(`🎯 Activity ID: ${bookingData.activity_id}`);
    console.log(`📅 Start Time: ${bookingData.start_time}`);
    console.log(`👥 Participants: ${bookingData.pax_adults} adults, ${bookingData.pax_children} children`);
    console.log(`👤 Customer: ${bookingData.customer.name} (${bookingData.customer.email})`);
    if (bookingData.notes) {
      console.log(`📋 Notes: ${bookingData.notes}`);
    }
    if (bookingData.partner_reference) {
      console.log(`🔖 Reference: ${bookingData.partner_reference}`);
    }
    console.log('');

    // Make API request
    // EN: Call the create booking endpoint
    // JP: 予約作成エンドポイントを呼び出します
    const booking = await gappyRequest<Booking>('/v1/bookings', {
      method: 'POST',
      body: bookingData,
    });

    // Display success message
    // EN: Show booking confirmation details
    // JP: 予約確認の詳細を表示します
    console.log('✅ Booking created successfully!\n');
    console.log('📋 Booking Details:');
    console.log(`   🆔 Booking ID: ${booking.id}`);
    console.log(`   📊 Status: ${booking.status}`);
    console.log(`   🎯 Activity: ${booking.activity_id}`);
    console.log(`   📅 Start Time: ${booking.start_time}`);
    console.log(`   👥 Participants: ${booking.pax_adults} adults, ${booking.pax_children} children`);
    console.log(`   💰 Total Amount: ${booking.amount_total.toLocaleString()} ${booking.currency}`);
    console.log(`   🕐 Created At: ${booking.created_at}`);
    console.log('');

    console.log('💡 To view booking details, run:');
    console.log(`   BOOKING_ID=${booking.id} npm run start:get-booking\n`);
  } catch (error) {
    // Handle errors
    // EN: Display user-friendly error messages
    // JP: ユーザーフレンドリーなエラーメッセージを表示します
    if (error instanceof GappyApiError) {
      console.error(`\n❌ API Error [${error.statusCode}]: ${error.message}\n`);
      console.error('Response:', JSON.stringify(error.responseBody, null, 2), '\n');

      // Provide helpful hints for common errors
      if (error.statusCode === 400) {
        console.error('💡 Check that:');
        console.error('   - The activity_id exists');
        console.error('   - The start_time is in the correct format (ISO 8601)');
        console.error('   - Customer email is valid');
        console.error('   - All required fields are provided\n');
      } else if (error.statusCode === 404) {
        console.error('💡 The activity ID might not exist. Try listing activities first.\n');
      }
    } else if (error instanceof Error) {
      console.error(`\n❌ Error: ${error.message}\n`);
    } else {
      console.error('\n❌ An unknown error occurred\n');
    }
    process.exit(1);
  }
}

// Run the example
// EN: Execute the main function
// JP: メイン関数を実行します
createBooking();
