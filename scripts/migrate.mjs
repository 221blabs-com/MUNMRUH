// Applies supabase/schema.sql before every build. The schema is idempotent
// (create … if not exists), so re-running it is a no-op once the tables exist.
// Uses the direct Postgres URL that the Vercel ↔ Supabase integration provides;
// without one (local builds, CI) it does nothing.
import { readFileSync } from 'node:fs';
import pg from 'pg';

const raw = process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL;
if (!raw) {
  console.log('[migrate] No database URL set; skipping schema.');
  process.exit(0);
}

// Supabase serves a certificate chain that node-postgres's sslmode=require check
// rejects; keep TLS on but drop the URL's sslmode so the ssl option below applies.
const url = new URL(raw);
url.searchParams.delete('sslmode');
url.searchParams.delete('supa');

const client = new pg.Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: false } });
const sql = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');

try {
  await client.connect();
  await client.query(sql);
  // Make the Supabase REST layer see new tables immediately.
  await client.query(`notify pgrst, 'reload schema'`);
  const { rows } = await client.query(
    `select table_name from information_schema.tables where table_schema = 'public' and table_name like 'ypc_%' order by 1`,
  );
  console.log('[migrate] Schema applied. Tables:', rows.map((r) => r.table_name).join(', '));
} catch (e) {
  console.error('[migrate] Failed to apply schema:', e.message);
  process.exit(1);
} finally {
  await client.end().catch(() => {});
}
