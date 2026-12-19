import { createAdminInvite } from '../lib/journal-studio.mjs';

if (process.argv.length !== 3) {
  console.error('Usage: npm run invite-admin -- ReaderUsername');
  process.exitCode = 1;
} else {
  try {
    console.log(await createAdminInvite(process.argv[2]));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
