#!/usr/bin/env python3
"""
Gappy API - End-to-End Example
EN: Complete flow demonstrating activity search, booking creation, and retrieval
JP: アクティビティ検索、予約作成、取得の完全なフローを示します

Usage: python end_to_end.py

This example demonstrates:
1. Search for activities around Shibuya
2. Select the first activity from results
3. Create a booking for that activity
4. Fetch the booking details by ID
"""

from typing import Dict, List, Any
from config import config
from client import gappy_request, GappyApiError


def search_activities() -> List[Dict[str, Any]]:
    """
    Step 1: Search for activities
    EN: Search for activities around a specific location
    JP: 特定の場所付近のアクティビティを検索します

    Returns:
        List of activities found
    """
    print("🔍 Step 1: Searching for activities near Shibuya...\n")

    search_params = {
        'lat': 35.6591,  # Shibuya latitude
        'lng': 139.7004,  # Shibuya longitude
        'radius_meters': 800,
        'language': 'en',
        'limit': 5,
    }

    print(f"📍 Location: {search_params['lat']}, {search_params['lng']}")
    print(f"📏 Radius: {search_params['radius_meters']}m\n")

    response = gappy_request('GET', '/v1/activities/search', params=search_params)

    activities = response.get('data', [])

    if not activities:
        raise ValueError("No activities found in this area")

    print(f"✅ Found {len(activities)} activities\n")

    # Display activities
    for index, activity in enumerate(activities, start=1):
        print(f"{index}. {activity['title']}")
        print(f"   ID: {activity['id']}")
        print(f"   Price: {activity['price_from']}-{activity['price_to']} {activity['currency']}")
        print(f"   Duration: {activity['duration_minutes']} minutes")

    print()

    return activities


def create_booking(activity_id: str) -> Dict[str, Any]:
    """
    Step 2: Create a booking
    EN: Create a booking for the selected activity
    JP: 選択したアクティビティの予約を作成します

    Args:
        activity_id: ID of the activity to book

    Returns:
        Created booking data
    """
    print("📝 Step 2: Creating a booking...\n")

    # Sample booking data
    # EN: In production, this would come from your user's input
    # JP: 本番環境では、ユーザー入力から取得します
    booking_data = {
        'activity_id': activity_id,
        'start_time': '2025-04-01T10:00:00+09:00',
        'pax_adults': 2,
        'pax_children': 0,
        'customer': {
            'name': 'John Doe',
            'email': 'john@example.com',
            'phone': '+1-234-567-890',
        },
        'notes': 'Looking forward to this experience!',
        'partner_reference': 'DEMO-BOOKING-001',
    }

    print(f"🎯 Activity: {booking_data['activity_id']}")
    print(
        f"👥 Participants: {booking_data['pax_adults']} adults, "
        f"{booking_data['pax_children']} children"
    )
    print(f"👤 Customer: {booking_data['customer']['name']}\n")

    booking = gappy_request('POST', '/v1/bookings', json=booking_data)

    print("✅ Booking created successfully!")
    print(f"   Booking ID: {booking['id']}")
    print(f"   Status: {booking['status']}")
    print(f"   Amount: {booking['amount_total']} {booking['currency']}\n")

    return booking


def get_booking_details(booking_id: str) -> Dict[str, Any]:
    """
    Step 3: Get booking details
    EN: Fetch the complete booking information by ID
    JP: IDで完全な予約情報を取得します

    Args:
        booking_id: ID of the booking to retrieve

    Returns:
        Complete booking data
    """
    print("📋 Step 3: Fetching booking details...\n")

    booking = gappy_request('GET', f'/v1/bookings/{booking_id}')

    print("✅ Booking retrieved successfully!")
    print(f"   ID: {booking['id']}")
    print(f"   Status: {booking['status']}")
    print(f"   Activity: {booking['activity_id']}")
    print(f"   Start Time: {booking['start_time']}")
    print(
        f"   Participants: {booking['pax_adults']} adults, "
        f"{booking['pax_children']} children"
    )
    print(f"   Total: {booking['amount_total']} {booking['currency']}")
    print(f"   Created: {booking['created_at']}\n")

    return booking


def main() -> None:
    """
    Main function - Complete end-to-end flow
    EN: Orchestrates the complete booking flow from search to confirmation
    JP: 検索から確認までの完全な予約フローを調整します
    """
    try:
        # Validate configuration
        config.validate()

        print()
        print("═══════════════════════════════════════════════════════")
        print("   Gappy API - End-to-End Booking Flow Example")
        print("   EN: Complete demonstration of the booking process")
        print("   JP: 予約プロセスの完全なデモンストレーション")
        print("═══════════════════════════════════════════════════════")
        print()

        # Step 1: Search for activities
        # EN: Find available activities in the target area
        # JP: 対象エリアで利用可能なアクティビティを検索します
        activities = search_activities()

        # Step 2: Select first activity and create booking
        # EN: In a real application, the user would select an activity
        # JP: 実際のアプリケーションでは、ユーザーがアクティビティを選択します
        selected_activity = activities[0]
        print(f"🎯 Selected activity: {selected_activity['title']}\n")

        new_booking = create_booking(selected_activity['id'])

        # Step 3: Retrieve booking details
        # EN: Verify the booking was created correctly
        # JP: 予約が正しく作成されたことを確認します
        booking_details = get_booking_details(new_booking['id'])

        # Success summary
        print("═══════════════════════════════════════════════════════")
        print("✅ End-to-end flow completed successfully!")
        print("═══════════════════════════════════════════════════════")
        print()
        print("📝 Summary:")
        print(f"   Activities searched: {len(activities)}")
        print(f"   Selected activity: {selected_activity['title']}")
        print(f"   Booking created: {new_booking['id']}")
        print(f"   Booking status: {new_booking['status']}")
        print(f"   Total amount: {new_booking['amount_total']} {new_booking['currency']}")
        print()

        print("💡 Next steps:")
        print("   - Integrate this flow into your application")
        print("   - Handle booking status updates")
        print("   - Implement cancellation logic if needed")
        print("   - Add error handling for your use case")
        print()

    except GappyApiError as e:
        # Handle API errors
        # EN: Display clear error messages for debugging
        # JP: デバッグ用に明確なエラーメッセージを表示します
        print()
        print("═══════════════════════════════════════════════════════")
        print("❌ Error in end-to-end flow")
        print("═══════════════════════════════════════════════════════")
        print()
        print(f"API Error [{e.status_code}]: {e}\n")
        print(f"Response: {e.response_body}\n")

        # Provide helpful debugging hints
        if e.status_code == 401:
            print("💡 Check that your GAPPY_API_KEY is correct\n")
        elif e.status_code == 404:
            print("💡 The requested resource was not found\n")
        elif e.status_code == 400:
            print("💡 Check the request parameters and format\n")

        exit(1)

    except ValueError as e:
        # Handle configuration and validation errors
        print()
        print("═══════════════════════════════════════════════════════")
        print("❌ Error in end-to-end flow")
        print("═══════════════════════════════════════════════════════")
        print()
        print(f"{e}\n")
        exit(1)

    except Exception as e:
        # Handle unexpected errors
        print()
        print("═══════════════════════════════════════════════════════")
        print("❌ Error in end-to-end flow")
        print("═══════════════════════════════════════════════════════")
        print()
        print(f"Error: {e}\n")
        exit(1)


if __name__ == '__main__':
    # Run the end-to-end example
    # EN: Execute the main flow
    # JP: メインフローを実行します
    main()
