/**
 * Restful Booker contract quirks and fixed test fixtures shared across the
 * hooks, services and step definitions that need them, so the same fact is
 * not copy-pasted (and left to drift) in every file that relies on it.
 */

/** Restful Booker answers a successful DELETE with 201 Created rather than 200/204. */
export const DELETE_SUCCESS_STATUS = 201;

/** A syntactically plausible token that Restful Booker will never recognize. */
export const INVALID_TOKEN = 'this-token-does-not-exist';
