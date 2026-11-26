import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DatabaseSync } from 'node:sqlite';
import { getDb } from './client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function runMigrations(db: DatabaseSync = getDb()): void {
  const basePath = path.resolve(__dirname, '../../../database/migrations/002_sqlite_schema.sql');
  const baseSql = fs.readFileSync(basePath, 'utf-8');
  db.exec(baseSql);

  // Apply 003 portal & auth schema migration if buyer_profiles/otp_codes/sessions aren't present
  // or if users table still carries legacy 'customer' constraint.
  const hasOtpCodes = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='otp_codes'")
    .get();
  const usersSqlRow = db
    .prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'")
    .get() as { sql?: string } | undefined;

  const needsPortalMigration =
    !hasOtpCodes || !usersSqlRow?.sql || usersSqlRow.sql.includes("'customer'");

  if (needsPortalMigration) {
    const portalPath = path.resolve(__dirname, '../../../database/migrations/003_portals_auth_sqlite.sql');
    const portalSql = fs.readFileSync(portalPath, 'utf-8');
    db.exec(portalSql);
  }
}

if (process.argv[1] && process.argv[1].endsWith('migrate.ts')) {
  runMigrations();
  console.log('SQLite migrations (002 + 003 portals/auth) applied successfully.');
}
