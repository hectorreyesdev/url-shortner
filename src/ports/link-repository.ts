import type { Link } from '../domain/link.js';
import type { ShortCode } from '../domain/short-code.js';

/**
 * Persistence port for links. The skeleton uses an in-memory adapter; later
 * adapters (DynamoDB on AWS, Cosmos on Azure) implement the same interface so
 * the use-cases never change. Async by design to match those remote stores.
 */
export interface LinkRepository {
  save(link: Link): Promise<void>;

  /** Returns the stored link, or `null` when no link exists for the code. */
  findByCode(code: ShortCode): Promise<Link | null>;
}
