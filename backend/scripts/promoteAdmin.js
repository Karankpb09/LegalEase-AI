const { connectDatabase, disconnectDatabase } = require('../config/db');
const User = require('../models/User');

async function main() {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email) {
    console.error('Usage: node scripts/promoteAdmin.js <user-email>');
    process.exit(1);
  }

  await connectDatabase();
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
  if (!user) {
    console.error(`User not found for email: ${email}`);
    await disconnectDatabase();
    process.exit(1);
  }

  console.log(`Promoted ${user.email} to role: ${user.role}`);
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
