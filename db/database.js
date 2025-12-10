const mongoose = require('mongoose');

const uri =
  'mongodb+srv://' + process.env.MONGO_USERNAME + ':' +
  encodeURIComponent(process.env.MONGO_PASS) +
  '@' + process.env.MONGO_CLUSTER + '.mongodb.net/' + process.env.DB_NAME + '?retryWrites=true&w=majority&appName=zealthy-backend';

let cached = global._mongooseConnection;

if (!cached) {
  cached = global._mongooseConnection = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      // Use the new URL parser and unified topology by default in Mongoose 6+
      // Keep other options here if you need to tune connection behavior
      autoIndex: true,
    };

    cached.promise = mongoose.connect(uri, opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = { dbConnect };
