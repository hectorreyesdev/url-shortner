import type { Link } from '../../domain/link.js';
import type { ShortCode } from '../../domain/short-code.js';
import type { LinkRepository } from '../../ports/link-repository.js';

/**
 * In-memory {@link LinkRepository}, keyed by the code's string value.
 * For local development and tests only — no persistence across processes.
 */
export class InMemoryLinkRepository implements LinkRepository {
  private readonly byCode = new Map<string, Link>();

  async save(link: Link): Promise<void> {
    this.byCode.set(link.code.value, link);
  }

  async findByCode(code: ShortCode): Promise<Link | null> {
    return this.byCode.get(code.value) ?? null;
  }
}
