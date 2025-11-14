"""
Gappy API Client
EN: HTTP client wrapper for making authenticated requests to the Gappy API
JP: Gappy APIへの認証済みリクエストを行うHTTPクライアントラッパー
"""

from typing import Any, Dict, Optional
import httpx
from config import config


class GappyApiError(Exception):
    """
    Custom error class for API errors
    EN: Raised when API requests fail with non-2xx status codes
    JP: 2xx以外のステータスコードでAPIリクエストが失敗したときに発生します
    """

    def __init__(self, status_code: int, response_body: Dict[str, Any], message: str):
        """
        Initialize API error

        Args:
            status_code: HTTP status code
            response_body: Response body from API
            message: Error message
        """
        super().__init__(message)
        self.status_code = status_code
        self.response_body = response_body


def gappy_request(
    method: str,
    path: str,
    params: Optional[Dict[str, Any]] = None,
    json: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Make an authenticated request to the Gappy API
    EN: Generic function for making HTTP requests with automatic authentication
    JP: 自動認証を伴うHTTPリクエストを行う汎用関数

    Args:
        method: HTTP method (GET, POST, PUT, PATCH, DELETE)
        path: API endpoint path (e.g., "/v1/activities/search")
        params: Query parameters as a dictionary
        json: Request body as a dictionary (for POST/PUT/PATCH)

    Returns:
        Response data as a dictionary

    Raises:
        GappyApiError: If the API returns a non-2xx status code
        RuntimeError: If a network error occurs

    Example:
        >>> # List activities
        >>> activities = gappy_request(
        ...     'GET',
        ...     '/v1/activities/search',
        ...     params={'lat': 35.6591, 'lng': 139.7004, 'limit': 5}
        ... )
        >>>
        >>> # Create booking
        >>> booking = gappy_request(
        ...     'POST',
        ...     '/v1/bookings',
        ...     json={'activity_id': 'act_123', 'pax_adults': 2}
        ... )
    """
    # Build full URL
    # EN: Combine base URL with endpoint path
    # JP: ベースURLとエンドポイントパスを結合します
    url = f"{config.base_url}{path}"

    # Prepare request headers
    # EN: Add authentication and content type headers
    # JP: 認証とコンテンツタイプのヘッダーを追加します
    headers = {
        'Authorization': f'Bearer {config.api_key}',
        'Content-Type': 'application/json',
        'User-Agent': 'gappy-api-examples-python/0.1.0',
    }

    try:
        # Make the HTTP request
        # EN: Using httpx for synchronous HTTP requests
        # JP: 同期HTTPリクエストにhttpxを使用します
        with httpx.Client(timeout=30.0) as client:
            response = client.request(
                method=method,
                url=url,
                params=params,
                json=json,
                headers=headers,
            )

        # Parse response
        # EN: Attempt to parse JSON response
        # JP: JSONレスポンスを解析しようとします
        try:
            response_data = response.json()
        except Exception:
            response_data = {'message': response.text}

        # Handle non-2xx responses
        # EN: Raise error for failed requests
        # JP: 失敗したリクエストに対してエラーを発生させます
        if not response.is_success:
            error_message = 'Unknown error'

            if isinstance(response_data, dict):
                if 'error' in response_data and isinstance(response_data['error'], dict):
                    error_message = response_data['error'].get('message', error_message)
                elif 'message' in response_data:
                    error_message = response_data['message']

            raise GappyApiError(
                status_code=response.status_code,
                response_body=response_data,
                message=f"API request failed [{response.status_code}]: {error_message}"
            )

        return response_data

    except GappyApiError:
        # Re-raise GappyApiError as-is
        raise

    except httpx.TimeoutException as e:
        # Handle timeout errors
        # EN: Provide clear message for timeout issues
        # JP: タイムアウトの問題に対して明確なメッセージを提供します
        raise RuntimeError(f"Request timeout: {str(e)}")

    except httpx.NetworkError as e:
        # Handle network errors
        # EN: Provide clear message for network failures
        # JP: ネットワーク障害に対して明確なメッセージを提供します
        raise RuntimeError(f"Network error: {str(e)}")

    except Exception as e:
        # Handle unexpected errors
        # EN: Catch-all for other exceptions
        # JP: その他の例外のキャッチオール
        raise RuntimeError(f"Unexpected error during API request: {str(e)}")
