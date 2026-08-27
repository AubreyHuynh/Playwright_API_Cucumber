import { QueryParamBuildOptions, QueryParams, QueryParamValue } from './query-param.types';

const DISABLED_VALUES = new Set(['false', 'no', '0', 'off', 'disabled']);
const WHOLE_TOKEN_PATTERN = /^\{\{\s*([^{}]+?)\s*\}\}$/;
const TOKEN_PATTERN = /\{\{\s*([^{}]+?)\s*\}\}/g;

/** Builds request parameters from Postman-style key/value/enabled rows. */
export function buildQueryParams(
  rows: readonly Record<string, string>[],
  options: QueryParamBuildOptions = {},
): QueryParams {
  const params: QueryParams = {};

  for (const row of rows) {
    const key = row.key?.trim();
    if (!key || isDisabled(row.enabled)) {
      continue;
    }

    const value = resolveRowValue(row.value ?? '', options.resolveValue);
    if (value !== undefined) {
      params[key] = value;
    }
  }

  return params;
}

export function stringifyQueryParams(params: QueryParams): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      result[key] = String(value);
    }
  }

  return result;
}

function isDisabled(value: string | undefined): boolean {
  return value !== undefined && DISABLED_VALUES.has(value.trim().toLowerCase());
}

function resolveRowValue(value: string, resolver: QueryParamBuildOptions['resolveValue']): QueryParamValue {
  const wholeToken = value.match(WHOLE_TOKEN_PATTERN);
  if (wholeToken) {
    return requireResolver(resolver, value)(wholeToken[1].trim());
  }

  if (!TOKEN_PATTERN.test(value)) {
    return value;
  }

  TOKEN_PATTERN.lastIndex = 0;
  const resolveValue = requireResolver(resolver, value);
  return value.replace(TOKEN_PATTERN, (_match, name: string) => String(resolveValue(name.trim()) ?? ''));
}

function requireResolver(
  resolver: QueryParamBuildOptions['resolveValue'],
  value: string,
): NonNullable<QueryParamBuildOptions['resolveValue']> {
  if (!resolver) {
    throw new Error(
      `Query parameter value "${value}" contains a dynamic token, but no resolver was provided.`,
    );
  }
  return resolver;
}
