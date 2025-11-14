#!/usr/bin/env python3
"""
Gappy API - List Activities Example
EN: Search for activities near a specific location
JP: 特定の場所付近のアクティビティを検索する

Usage: python list_activities.py
"""

from typing import Dict, List, Any
from config import config
from client import gappy_request, GappyApiError


def list_activities() -> None:
    """
    Main function to list activities
    EN: Searches for activities around Shibuya and displays results
    JP: 渋谷周辺のアクティビティを検索して結果を表示します
    """
    try:
        # Validate configuration
        # EN: Check that API key is set
        # JP: APIキーが設定されているか確認します
        config.validate()

        print("\n🔍 Searching for activities near Shibuya...\n")

        # Search parameters
        # EN: Customize these values for your location
        # JP: 検索する場所の値をカスタマイズしてください
        search_params = {
            'lat': 35.6591,  # Shibuya latitude / 渋谷の緯度
            'lng': 139.7004,  # Shibuya longitude / 渋谷の経度
            'radius_meters': 800,  # Search radius in meters / 検索半径（メートル）
            'language': 'en',  # Response language / レスポンス言語
            'limit': 5,  # Max results / 最大結果数
        }

        print(f"📍 Location: {search_params['lat']}, {search_params['lng']}")
        print(f"📏 Radius: {search_params['radius_meters']}m")
        print(f"🌐 Language: {search_params['language']}")
        print(f"📊 Limit: {search_params['limit']}\n")

        # Make API request
        # EN: Call the search activities endpoint
        # JP: アクティビティ検索エンドポイントを呼び出します
        response = gappy_request(
            'GET',
            '/v1/activities/search',
            params=search_params
        )

        # Display results
        # EN: Show activity information in a readable format
        # JP: アクティビティ情報を読みやすい形式で表示します
        activities = response.get('data', [])

        if not activities:
            print("❌ No activities found in this area.")
            print("💡 Try adjusting the search radius or location.\n")
            return

        print(f"✅ Found {len(activities)} activities:\n")

        for index, activity in enumerate(activities, start=1):
            print(f"{index}. {activity['title']}")
            print(f"   🆔 ID: {activity['id']}")
            print(f"   📝 {activity['description']}")
            print(f"   ⏱️  Duration: {activity['duration_minutes']} minutes")
            print(
                f"   💰 Price: {activity['price_from']:,}-{activity['price_to']:,} "
                f"{activity['currency']}"
            )
            print(f"   📍 Location: {activity['lat']}, {activity['lng']}")
            print(f"   🌐 Language: {activity['language']}")
            print()

        # Show pagination info
        # EN: Display cursor information for pagination
        # JP: ページネーション用のカーソル情報を表示します
        cursor = response.get('cursor', {})
        if cursor.get('next'):
            print("📄 More results available. Use cursor for pagination.")
            print(f"   Next cursor: {cursor['next']}\n")

        print("💡 Copy an activity ID to use in the create_booking example.\n")

    except GappyApiError as e:
        # Handle API errors
        # EN: Display user-friendly error messages
        # JP: ユーザーフレンドリーなエラーメッセージを表示します
        print(f"\n❌ API Error [{e.status_code}]: {e}\n")
        print(f"Response: {e.response_body}\n")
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
    list_activities()
