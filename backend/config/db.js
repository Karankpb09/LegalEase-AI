const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

async function connectDatabase(uri = env.mongodbUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
  } catch (err) {
    // On some Windows networks, Node's c-ares SRV lookup refuses the default DNS server.
    // Retry once using public DNS resolvers when connecting via mongodb+srv://.
    if (uri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED|EREFUSED/i.test(err.message)) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000
      });
    } else {
      throw err;
    }
  }

  return mongoose.connection;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDatabase, disconnectDatabase };
