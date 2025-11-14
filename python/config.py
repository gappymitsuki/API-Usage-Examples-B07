"""
Gappy API Configuration
EN: Loads and validates environment variables for API access
JP: API アクセス用の環境変数を読み込んで検証します
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file from project root
# EN: This loads environment variables from the .env file
# JP: .envファイルから環境変数を読み込みます
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)


class Config:
    """
    API Configuration
    EN: Configuration class containing API credentials and base URL
    JP: API認証情報とベースURLを含む設定クラス
    """

    def __init__(self):
        """
        Initialize configuration from environment variables
        EN: Loads API key and base URL from environment
        JP: 環境変数からAPIキーとベースURLを読み込みます
        """
        self.api_key = os.getenv('GAPPY_API_KEY', '')
        self.base_url = os.getenv('GAPPY_BASE_URL', 'https://api.gappy.jp')

    def validate(self) -> None:
        """
        Validate Configuration
        EN: Checks that all required configuration values are set
        JP: 必要なすべての設定値が設定されているかチェックします

        Raises:
            ValueError: If API key is not set or is a placeholder
        """
        if not self.api_key:
            raise ValueError(
                "❌ GAPPY_API_KEY is not set!\n"
                "Please create a .env file in the project root with:\n"
                "GAPPY_API_KEY=your_actual_api_key_here"
            )

        if self.api_key == 'YOUR_API_KEY_HERE':
            raise ValueError(
                "❌ GAPPY_API_KEY is set to placeholder value!\n"
                "Please update your .env file with your actual API key."
            )

        print("✅ Configuration loaded successfully")
        print(f"📡 API Base URL: {self.base_url}")


# Global config instance
# EN: Single configuration instance to be used throughout the application
# JP: アプリケーション全体で使用される単一の設定インスタンス
config = Config()
