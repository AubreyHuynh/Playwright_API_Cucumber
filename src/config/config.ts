import dotenv from 'dotenv';
import { ConfigurationError } from '../core/errors';

dotenv.config();

export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

export interface AppConfig {
  env: string;
  baseUrl: string;
  username: string;
  password: string;
  timeout: number;
  logLevel: LogLevel;
}

const REQUIRED_VARS = ['BASE_URL', 'API_USERNAME', 'API_PASSWORD'] as const;
const VALID_LOG_LEVELS: LogLevel[] = ['error', 'warn', 'info', 'debug'];

function assertRequiredVarsPresent(): void {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key] || process.env[key]?.trim() === '');

  if (missing.length > 0) {
    throw new ConfigurationError(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy .env.example to .env and provide values before running the tests.',
    );
  }
}

function parseTimeout(rawValue: string | undefined): number {
  if (rawValue === undefined || rawValue.trim() === '') {
    return 30_000;
  }

  const parsed = Number(rawValue);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new ConfigurationError(`API_TIMEOUT must be a positive number. Received: "${rawValue}"`);
  }

  return parsed;
}

function parseLogLevel(rawValue: string | undefined): LogLevel {
  const value = (rawValue ?? 'info').toLowerCase();
  if (!VALID_LOG_LEVELS.includes(value as LogLevel)) {
    throw new ConfigurationError(
      `LOG_LEVEL must be one of ${VALID_LOG_LEVELS.join(', ')}. Received: "${rawValue}"`,
    );
  }
  return value as LogLevel;
}

function loadConfig(): AppConfig {
  assertRequiredVarsPresent();

  return Object.freeze({
    env: process.env.ENV ?? 'qa',
    baseUrl: process.env.BASE_URL as string,
    username: process.env.API_USERNAME as string,
    password: process.env.API_PASSWORD as string,
    timeout: parseTimeout(process.env.API_TIMEOUT),
    logLevel: parseLogLevel(process.env.LOG_LEVEL),
  });
}

export const config: AppConfig = loadConfig();
