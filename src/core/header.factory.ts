/**
 * Centralizes header construction so no request builds its own header
 * object inline. `authenticatedHeaders` is the single place that knows
 * Restful Booker authenticates via a `token` cookie, which keeps the door
 * open to adding a Basic Auth variant later without touching call sites.
 */
export const HeaderFactory = {
  defaultHeaders(): Record<string, string> {
    return {
      Accept: 'application/json',
    };
  },

  jsonHeaders(): Record<string, string> {
    return {
      ...HeaderFactory.defaultHeaders(),
      'Content-Type': 'application/json',
    };
  },

  authenticatedHeaders(token: string): Record<string, string> {
    return {
      ...HeaderFactory.jsonHeaders(),
      Cookie: `token=${token}`,
    };
  },
};
