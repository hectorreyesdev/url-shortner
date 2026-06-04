import { Link } from '../domain/link.js';
import { Url } from '../domain/url.js';
import type { KeyGenerator } from '../ports/key-generator.js';
import type { LinkRepository } from '../ports/link-repository.js';

export interface CreateLinkDeps {
  links: LinkRepository;
  keys: KeyGenerator;
  /** Injectable clock for deterministic tests; defaults to wall-clock time. */
  clock?: () => Date;
}

/**
 * Builds the createLink use-case from its dependencies (factory-closure DI).
 * Returns a function that takes a raw long URL and yields the persisted Link.
 * Throws {@link InvalidUrlError} for a malformed/unsupported URL.
 */
export function makeCreateLink(deps: CreateLinkDeps) {
  const clock = deps.clock ?? ((): Date => new Date());

  return async function createLink(longUrl: string): Promise<Link> {
    const url = Url.create(longUrl);
    const code = await deps.keys.next();
    const link = Link.create(code, url, clock());
    await deps.links.save(link);
    return link;
  };
}
