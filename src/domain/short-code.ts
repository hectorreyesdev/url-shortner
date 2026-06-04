import { InvalidShortCodeError } from './errors.js';

/** base62 alphabet, exactly 7 characters. */
const PATTERN = /^[0-9A-Za-z]{7}$/;

export const SHORT_CODE_LENGTH = 7;

/**
 * ShortCode value object. Immutable, self-validating, compared by value.
 * Construction goes through {@link ShortCode.create} so an invalid code can
 * never exist as a ShortCode instance.
 */
export class ShortCode {
  private constructor(public readonly value: string) {}

  static create(raw: string): ShortCode {
    if (!PATTERN.test(raw)) {
      throw new InvalidShortCodeError(raw);
    }
    return new ShortCode(raw);
  }

  equals(other: ShortCode): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
