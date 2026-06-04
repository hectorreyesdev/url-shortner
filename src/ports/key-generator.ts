import type { ShortCode } from '../domain/short-code.js';

/**
 * Source of fresh short codes. The real implementation will draw from a
 * pre-generated pool (Key Generation Service); the skeleton uses a trivial
 * placeholder adapter. Async by design to match that future remote pool.
 */
export interface KeyGenerator {
  next(): Promise<ShortCode>;
}
