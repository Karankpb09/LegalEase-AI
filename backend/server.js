const app = require('./app');
const env = require('./config/env');
const { connectDatabase } = require('./config/db');

async function startServer() {
  if (!env.jwtSecret) {
    console.error('[FATAL] JWT_SECRET is not set. Configure backend/.env before starting.');
    process.exit(1);
  }

  try {
    await connectDatabase();
    console.log('[DB] Connected to MongoDB');
  } catch (err) {
    console.error('[DB] Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`[API] LegalEase AI Backend listening on http://localhost:${env.port}`);
  });
}

startServer();
