import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

let database: ReturnType<typeof connect> | undefined;
function connect() {
  if (!process.env.DATABASE_URL) throw new Error('Database is not configured.');
  const url = new URL(process.env.DATABASE_URL);
  const local = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
  // Use a trusted certificate chain; never disable certificate verification.
  url.searchParams.delete('sslmode');
  const pool = new Pool({ connectionString: url.toString(), max: 5, connectionTimeoutMillis: 5000, idleTimeoutMillis: 10000, statement_timeout: 10000, query_timeout: 12000, idle_in_transaction_session_timeout: 15000, ssl: local ? undefined : { rejectUnauthorized: true } });
  return drizzle(pool, { schema });
}
export function getDatabase() { return database ??= connect(); }
