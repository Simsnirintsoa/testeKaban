import './setup-env';
import { execSync } from 'node:child_process';

// Applique les migrations à la base de test avant la suite e2e.
export default function globalSetup(): void {
  execSync('npx prisma migrate deploy', { stdio: 'pipe' });
}
