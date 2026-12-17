const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const dataDir = path.resolve(__dirname, '../.local-runtime/pgdata');

async function main() {
  const modPath = path.resolve(
    __dirname,
    '../.local-runtime/pg-runner/node_modules/embedded-postgres/dist/index.js'
  );
  const { default: EmbeddedPostgres } = await import(pathToFileURL(modPath).href);

  const pg = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: 'postgres',
    password: 'postgres',
    port: 5432,
    persistent: true
  });

  if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
    console.log('[local-postgres] Initializing fresh PostgreSQL cluster...');
    await pg.initialise();
  }

  console.log('[local-postgres] Starting PostgreSQL on 127.0.0.1:5432...');
  await pg.start();
  console.log('[local-postgres] PostgreSQL started!');

  const databases = ['book_catalog_db', 'book_orders_db', 'book_payments_db'];
  for (const dbName of databases) {
    try {
      await pg.createDatabase(dbName);
      console.log(`[local-postgres] Created database: ${dbName}`);
    } catch (err) {
      if (String(err.message || err).includes('already exists')) {
        console.log(`[local-postgres] Database already exists: ${dbName}`);
      } else {
        throw err;
      }
    }
  }

  console.log('[local-postgres] READY_ALL_3_DATABASES');

  const shutdown = async () => {
    console.log('[local-postgres] Stopping PostgreSQL...');
    try {
      await pg.stop();
    } catch (_) {}
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  setInterval(() => {}, 60000);
}

main().catch((err) => {
  console.error('[local-postgres] Fatal error:', err);
  process.exit(1);
});
