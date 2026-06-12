import { readFileSync } from 'node:fs';
import { config } from 'dotenv';
import pg from 'pg';

config({ path: '.env.local' });

const projectRef = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([^.]+)\./)?.[1];
const dbPassword = process.env.SUPABASE_DB_PASSWORD;

if (!projectRef || !dbPassword) {
  console.error('Missing project ref or SUPABASE_DB_PASSWORD in .env.local');
  process.exit(1);
}

const regions = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'ca-central-1', 'sa-east-1',
  'eu-west-1', 'eu-west-2', 'eu-west-3',
  'eu-central-1', 'eu-central-2', 'eu-north-1',
  'ap-south-1', 'ap-southeast-1', 'ap-southeast-2',
  'ap-northeast-1', 'ap-northeast-2',
];

const poolerHosts = regions.flatMap((region) => [
  `aws-0-${region}.pooler.supabase.com`,
  `aws-1-${region}.pooler.supabase.com`,
]);

const sql = readFileSync('supabase_fix_permissions.sql', 'utf8');

const connectWithFallback = async () => {
  for (const host of poolerHosts) {
    const client = new pg.Client({
      host,
      port: 6543,
      user: `postgres.${projectRef}`,
      password: dbPassword,
      database: 'postgres',
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 6000,
    });

    try {
      await client.connect();
      console.log(`Connected via ${host}`);
      return client;
    } catch (err) {
      const reason = err.message.includes('not found') ? 'wrong region' : err.message;
      console.warn(`  skip ${host}: ${reason}`);
      try { await client.end(); } catch {}
    }
  }
  return null;
};


const client = await connectWithFallback();

if (!client) {
  console.error('All connection attempts failed.');
  process.exit(2);
}

try {
  await client.query(sql);
  const { rows } = await client.query(
    `select grantee, privilege_type from information_schema.role_table_grants
     where table_name = 'tickets' and grantee in ('anon','authenticated','service_role')
     order by grantee, privilege_type`
  );
  console.log('Permissions fix applied. Current grants on public.tickets:');
  console.table(rows);
} catch (err) {
  console.error('SQL execution error:', err.message);
  process.exit(3);
} finally {
  await client.end();
}
