/**
 * Gappy API - List Activities Example
 * EN: Search for activities near a specific location
 * JP: 特定の場所付近のアクティビティを検索する
 *
 * Usage: npm run start:list
 */

import { validateConfig } from './config.js';
import { gappyRequest, GappyApiError } from './client.js';

/**
 * Activity data structure
 * EN: Represents an activity returned by the API
 * JP: APIから返されるアクティビティを表します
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

/**
 * Activity search response
 * EN: Structure of the search activities API response
 * JP: アクティビティ検索APIレスポンスの構造
 */
interface ActivitySearchResponse {
  data: Activity[];
  cursor: {
    next: string | null;
  };
}

/**
 * Main function to list activities
 * EN: Searches for activities around Shibuya and displays results
 * JP: 渋谷周辺のアクティビティを検索して結果を表示します
 */
async function listActivities(): Promise<void> {
  try {
    // Validate configuration
    // EN: Check that API key is set
    // JP: APIキーが設定されているか確認します
    validateConfig();

    console.log('\n🔍 Searching for activities near Shibuya...\n');

    // Search parameters
    // EN: Customize these values for your location
    // JP: 検索する場所の値をカスタマイズしてください
    const searchParams = {
      lat: 35.6591, // Shibuya latitude / 渋谷の緯度
      lng: 139.7004, // Shibuya longitude / 渋谷の経度
      radius_meters: 800, // Search radius in meters / 検索半径（メートル）
      language: 'en', // Response language / レスポンス言語
      limit: 5, // Max results / 最大結果数
    };

    console.log(`📍 Location: ${searchParams.lat}, ${searchParams.lng}`);
    console.log(`📏 Radius: ${searchParams.radius_meters}m`);
    console.log(`🌐 Language: ${searchParams.language}`);
    console.log(`📊 Limit: ${searchParams.limit}\n`);

    // Make API request
    // EN: Call the search activities endpoint
    // JP: アクティビティ検索エンドポイントを呼び出します
    const response = await gappyRequest<ActivitySearchResponse>(
      '/v1/activities/search',
      { query: searchParams }
    );

    // Display results
    // EN: Show activity information in a readable format
    // JP: アクティビティ情報を読みやすい形式で表示します
    if (response.data.length === 0) {
      console.log('❌ No activities found in this area.');
      console.log('💡 Try adjusting the search radius or location.\n');
      return;
    }

    console.log(`✅ Found ${response.data.length} activities:\n`);

    response.data.forEach((activity, index) => {
      console.log(`${index + 1}. ${activity.title}`);
      console.log(`   🆔 ID: ${activity.id}`);
      console.log(`   📝 ${activity.description}`);
      console.log(`   ⏱️  Duration: ${activity.duration_minutes} minutes`);
      console.log(
        `   💰 Price: ${activity.price_from.toLocaleString()}-${activity.price_to.toLocaleString()} ${
          activity.currency
        }`
      );
      console.log(`   📍 Location: ${activity.lat}, ${activity.lng}`);
      console.log(`   🌐 Language: ${activity.language}`);
      console.log('');
    });

    // Show pagination info
    // EN: Display cursor information for pagination
    // JP: ページネーション用のカーソル情報を表示します
    if (response.cursor.next) {
      console.log('📄 More results available. Use cursor for pagination.');
      console.log(`   Next cursor: ${response.cursor.next}\n`);
    }

    console.log('💡 Copy an activity ID to use in the createBooking example.\n');
  } catch (error) {
    // Handle errors
    // EN: Display user-friendly error messages
    // JP: ユーザーフレンドリーなエラーメッセージを表示します
    if (error instanceof GappyApiError) {
      console.error(`\n❌ API Error [${error.statusCode}]: ${error.message}\n`);
      console.error('Response:', JSON.stringify(error.responseBody, null, 2), '\n');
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
listActivities();
