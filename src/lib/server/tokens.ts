import { createHash, randomBytes } from 'node:crypto';

/** A new random token (sent to the user) and its sha256 hex hash (stored in the DB). */
export function newToken(): { raw: string; hash: string } {
	const raw = randomBytes(32).toString('base64url');
	return { raw, hash: hashToken(raw) };
}

export function hashToken(raw: string): string {
	return createHash('sha256').update(raw).digest('hex');
}
