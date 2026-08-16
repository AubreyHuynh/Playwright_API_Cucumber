/**
 * Masks sensitive values before they reach logs or failure attachments.
 * Keys are matched case-insensitively so header names like "Cookie" and
 * body fields like "password" are both covered by the same rule set.
 */
const SENSITIVE_KEYS = ['password', 'token', 'cookie', 'authorization'];

function isSensitiveKey(key: string): boolean {
  const normalized = key.toLowerCase();
  return SENSITIVE_KEYS.some((sensitive) => normalized.includes(sensitive));
}

export function maskSensitive<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => maskSensitive(item)) as unknown as T;
  }

  if (value !== null && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      result[key] = isSensitiveKey(key) ? '***' : maskSensitive(val);
    }
    return result as unknown as T;
  }

  return value;
}
