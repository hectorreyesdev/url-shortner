/**
 * Domain errors. Pure TypeScript — no external or cloud imports.
 * These represent rule violations the domain knows about; adapters and
 * use-cases translate them to transport-level responses later (e.g. 400/404).
 */

export class InvalidShortCodeError extends Error {
  constructor(raw: string) {
    super(`Invalid short code: ${JSON.stringify(raw)} (expected 7 base62 chars)`);
    this.name = 'InvalidShortCodeError';
  }
}

export class InvalidUrlError extends Error {
  constructor(raw: string) {
    super(`Invalid URL: ${JSON.stringify(raw)} (expected an absolute http/https URL)`);
    this.name = 'InvalidUrlError';
  }
}

export class LinkNotFoundError extends Error {
  constructor(code: string) {
    super(`No link found for code: ${JSON.stringify(code)}`);
    this.name = 'LinkNotFoundError';
  }
}
