export interface AuthRequest {
  username: string;
  password: string;
}

/**
 * Restful Booker's /auth endpoint always answers 200: on success the body
 * carries `token`, on bad credentials it carries `reason` instead. Both
 * fields are modeled as optional so a single type covers both outcomes.
 */
export interface AuthResponse {
  token?: string;
  reason?: string;
}
