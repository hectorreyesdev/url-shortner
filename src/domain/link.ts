import type { ShortCode } from './short-code.js';
import type { Url } from './url.js';

/**
 * Link entity. Identity is its {@link ShortCode}; two Links with the same code
 * are the same link regardless of other fields. Immutable for the skeleton.
 */
export class Link {
  private constructor(
    public readonly code: ShortCode,
    public readonly url: Url,
    public readonly createdAt: Date,
  ) {}

  static create(code: ShortCode, url: Url, createdAt: Date): Link {
    return new Link(code, url, createdAt);
  }
}
