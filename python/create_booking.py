#!/usr/bin/env python3
"""
Gappy API - Create Booking Example
EN: Create a new booking/reservation for an activity
JP: アクティビティの新しい予約を作成する

Usage: python create_booking.py
       ACTIVITY_ID=act_123 python create_booking.py
"""

import os
from typing import Dict, Any
from config import config
from client import gappy_request, GappyApiError


def create_booking() -> None:
    """
    Main function to create a booking
    EN: Creates a booking with sample customer data
    JP: サンプル顧客データで予約を作成します
    """
    try:
        # Validate configuration
        config.validate()

        print("\n📝 Creating a new booking...\n")

        # Get activity ID from environment variable or use default
        # EN: You can pass the activity ID via environment variable
        # JP: 環境変数でアクティビティIDを渡すことができます
        activity_id = os.getenv('ACTIVITY_ID', 'act_123')

        # Booking data
        # EN: Customize these values for your booking
        # JP: 予約情報をカスタマイズしてください
        booking_data = {
            'activity_id': activity_id,
            'start_time': '2025-04-01T10:00:00+09:00',  # ISO 8601 format with timezone
            'pax_adults': 2,
            'pax_children': 0,
            'customer': {
                'name': 'John Doe',
                'email': 'john@example.com',
                'phone': '+1-234-567-890',
            },
            'notes': 'Please prepare vegetarian-friendly options.',
            'partner_reference': 'HOTEL-ROOM-123',  # Your internal reference
        }

        print(f"🎯 Activity ID: {booking_data['activity_id']}")
        print(f"📅 Start Time: {booking_data['start_time']}")
        print(
            f"👥 Participants: {booking_data['pax_adults']} adults, "
            f"{booking_data['pax_children']} children"
        )
        print(
            f"👤 Customer: {booking_data['customer']['name']} "
            f"({booking_data['customer']['email']})"
        )
        if booking_data.get('notes'):
            print(f"📋 Notes: {booking_data['notes']}")
        if booking_data.get('partner_reference'):
            print(f"🔖 Reference: {booking_data['partner_reference']}")
        print()

        # Make API request
        # EN: Call the create booking endpoint
        # JP: 予約作成エンドポイントを呼び出します
        booking = gappy_request('POST', '/v1/bookings', json=booking_data)

        # Display success message
        # EN: Show booking confirmation details
        # JP: 予約確認の詳細を表示します
        print("✅ Booking created successfully!\n")
        print("📋 Booking Details:")
        print(f"   🆔 Booking ID: {booking['id']}")
        print(f"   📊 Status: {booking['status']}")
        print(f"   🎯 Activity: {booking['activity_id']}")
        print(f"   📅 Start Time: {booking['start_time']}")
        print(
            f"   👥 Participants: {booking['pax_adults']} adults, "
            f"{booking['pax_children']} children"
        )
        print(f"   💰 Total Amount: {booking['amount_total']:,} {booking['currency']}")
        print(f"   🕐 Created At: {booking['created_at']}")
        print()

        print("💡 To view booking details, run:")
        print(f"   BOOKING_ID={booking['id']} python get_booking.py\n")

    except GappyApiError as e:
        # Handle API errors
        # EN: Display user-friendly error messages
        # JP: ユーザーフレンドリーなエラーメッセージを表示します
        print(f"\n❌ API Error [{e.status_code}]: {e}\n")
        print(f"Response: {e.response_body}\n")

        # Provide helpful hints for common errors
        if e.status_code == 400:
            print("💡 Check that:")
            print("   - The activity_id exists")
            print("   - The start_time is in the correct format (ISO 8601)")
            print("   - Customer email is valid")
            print("   - All required fields are provided\n")
        elif e.status_code == 404:
            print("💡 The activity ID might not exist. Try listing activities first.\n")

        exit(1)

    except ValueError as e:
        # Handle configuration errors
        print(f"\n{e}\n")
        exit(1)

    except Exception as e:
        # Handle unexpected errors
        print(f"\n❌ Error: {e}\n")
        exit(1)


if __name__ == '__main__':
    # Run the example
    # EN: Execute the main function
    # JP: メイン関数を実行します
    create_booking()
