import { ShortCode, SHORT_CODE_LENGTH } from '../../domain/short-code.js';
import type { KeyGenerator } from '../../ports/key-generator.js';

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * Trivial placeholder {@link KeyGenerator}: a monotonic counter encoded in
 * base62 and left-padded to {@link SHORT_CODE_LENGTH}. NOT the real Key
 * Generation Service — it exists only so the skeleton produces valid codes
 * deterministically. Swap for the pooled KGS adapter later.
 */
export class PlaceholderKeyGenerator implements KeyGenerator {
  private counter: number;

  constructor(start = 0) {
    this.counter = start;
  }

  async next(): Promise<ShortCode> {
    const code = encodeBase62(this.counter).padStart(SHORT_CODE_LENGTH, '0');
    this.counter += 1;
    return ShortCode.create(code);
  }
}

function encodeBase62(n: number): string {
  if (n === 0) return '0';
  let value = n;
  let out = '';
  while (value > 0) {
    out = BASE62.charAt(value % 62) + out;
    value = Math.floor(value / 62);
  }
  return out;
}
