import { execSync } from 'node:child_process';

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://encore:encore@127.0.0.1:5433/encore_test?schema=public';

export default function globalSetup() {
  execSync('npx prisma migrate deploy', {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: testDatabaseUrl,
      DIRECT_URL: testDatabaseUrl,
    },
  });
}
