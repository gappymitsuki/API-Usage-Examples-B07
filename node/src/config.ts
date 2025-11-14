/**
 * Gappy API Configuration
 * EN: Loads and validates environment variables for API access
 * JP: API アクセス用の環境変数を読み込んで検証します
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file from project root
// EN: This loads environment variables from the .env file
// JP: .envファイルから環境変数を読み込みます
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * API Configuration
 * EN: Configuration object containing API credentials and base URL
 * JP: API認証情報とベースURLを含む設定オブジェクト
 */
export const config = {
  /**
   * Gappy API Key
   * EN: Your API key for authentication (required)
   * JP: 認証用のAPIキー（必須）
   */
  apiKey: process.env.GAPPY_API_KEY || '',

  /**
   * Gappy API Base URL
   * EN: Base URL for all API requests (defaults to production)
   * JP: すべてのAPIリクエストのベースURL（本番環境がデフォルト）
   */
  baseUrl: process.env.GAPPY_BASE_URL || 'https://api.gappy.jp',
};

/**
 * Validate Configuration
 * EN: Checks that all required configuration values are set
 * JP: 必要なすべての設定値が設定されているかチェックします
 */
export function validateConfig(): void {
  if (!config.apiKey) {
    throw new Error(
      '❌ GAPPY_API_KEY is not set!\n' +
        'Please create a .env file in the node/ directory with:\n' +
        'GAPPY_API_KEY=your_actual_api_key_here'
    );
  }

  if (config.apiKey === 'YOUR_API_KEY_HERE') {
    throw new Error(
      '❌ GAPPY_API_KEY is set to placeholder value!\n' +
        'Please update your .env file with your actual API key.'
    );
  }

  console.log('✅ Configuration loaded successfully');
  console.log(`📡 API Base URL: ${config.baseUrl}`);
}
