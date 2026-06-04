import { describe, it, expect } from 'vitest';

import { InMemoryLinkRepository } from '../src/adapters/in-memory/in-memory-link-repository.js';
import { PlaceholderKeyGenerator } from '../src/adapters/in-memory/placeholder-key-generator.js';
import { makeCreateLink } from '../src/app/create-link.js';
import { makeResolveLink } from '../src/app/resolve-link.js';
import { InvalidUrlError, LinkNotFoundError } from '../src/domain/errors.js';

function wire() {
  const links = new InMemoryLinkRepository();
  const keys = new PlaceholderKeyGenerator();
  return {
    createLink: makeCreateLink({ links, keys }),
    resolveLink: makeResolveLink({ links }),
  };
}

describe('createLink -> resolveLink', () => {
  it('round-trips: resolving a created code returns the original URL', async () => {
    const { createLink, resolveLink } = wire();
    const original = 'https://example.com/some/very/long/path?ref=abc';

    const created = await createLink(original);
    const resolved = await resolveLink(created.code.value);

    expect(resolved.url.value).toBe(created.url.value);
    expect(resolved.url.value).toBe(new URL(original).toString());
    expect(resolved.code.equals(created.code)).toBe(true);
  });

  it('rejects with LinkNotFoundError for an unknown (but valid) code', async () => {
    const { resolveLink } = wire();
    await expect(resolveLink('aaaaaaa')).rejects.toBeInstanceOf(LinkNotFoundError);
  });

  it('rejects with InvalidUrlError for a non-http/https URL', async () => {
    const { createLink } = wire();
    await expect(createLink('ftp://nope.example.com/file')).rejects.toBeInstanceOf(InvalidUrlError);
  });
});
