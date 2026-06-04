import type { Link } from '../domain/link.js';
import { ShortCode } from '../domain/short-code.js';
import { LinkNotFoundError } from '../domain/errors.js';
import type { LinkRepository } from '../ports/link-repository.js';

export interface ResolveLinkDeps {
  links: LinkRepository;
}

/**
 * Builds the resolveLink use-case from its dependencies (factory-closure DI).
 * Returns a function that takes a raw short code and yields the stored Link.
 * Throws {@link InvalidShortCodeError} for a malformed code and
 * {@link LinkNotFoundError} when no link exists for it.
 */
export function makeResolveLink(deps: ResolveLinkDeps) {
  return async function resolveLink(rawCode: string): Promise<Link> {
    const code = ShortCode.create(rawCode);
    const link = await deps.links.findByCode(code);
    if (link === null) {
      throw new LinkNotFoundError(rawCode);
    }
    return link;
  };
}
