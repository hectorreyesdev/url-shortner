import { InvalidUrlError } from './errors.js';

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Url value object. Immutable, self-validating, compared by value.
 * Validation and normalization use the WHATWG `URL` (a Node/web built-in,
 * not an external dependency), keeping the domain free of cloud imports.
 */
export class Url {
  private constructor(public readonly value: string) {}

  static create(raw: string): Url {
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      throw new InvalidUrlError(raw);
    }
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      throw new InvalidUrlError(raw);
    }
    // Store the normalized serialization so equal URLs compare equal.
    return new Url(parsed.toString());
  }

  equals(other: Url): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
