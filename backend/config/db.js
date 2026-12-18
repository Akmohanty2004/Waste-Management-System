const dns = require('dns');
const mongoose = require('mongoose');

const isLoopbackDns = (servers) => {
  if (!Array.isArray(servers) || servers.length === 0) return true;
  return servers.every((s) => s === '127.0.0.1' || s === '::1');
};

const hasDatabaseInUri = (uri) => {
  try {
    const parsed = new URL(uri);
    const dbPath = (parsed.pathname || '').replace(/^\/+/, '');
    return dbPath.length > 0;
  } catch {
    return false;
  }
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('❌ MONGODB_URI environment variable is not set.');
    process.exit(1);
  }

  const options = {
    family: 4,
    serverSelectionTimeoutMS: 10000,
    ...(hasDatabaseInUri(uri) ? {} : { dbName: process.env.MONGODB_DB_NAME || 'cleanindia' }),
  };

  // On some Windows setups Node's c-ares resolver defaults to 127.0.0.1 which refuses SRV queries.
  if (uri.startsWith('mongodb+srv://') && isLoopbackDns(dns.getServers())) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  try {
    const conn = await mongoose.connect(uri, options);
    console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    if (
      uri.startsWith('mongodb+srv://') &&
      (error.code === 'ECONNREFUSED' || String(error.message).includes('querySrv ECONNREFUSED'))
    ) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri, options);
        console.log(`MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`);
        return conn;
      } catch (retryError) {
        console.error(`MongoDB Connection Error: ${retryError.message}`);
        process.exit(1);
      }
    }
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
