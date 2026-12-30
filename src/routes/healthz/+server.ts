import { text } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Health check for Coolify: only says that the server is up, it does not test the database. */
export const GET: RequestHandler = () => text('ok', { headers: { 'cache-control': 'no-store' } });
