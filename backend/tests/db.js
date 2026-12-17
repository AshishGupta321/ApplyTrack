
const mongoose = require('mongoose');
const os = require('os');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;

exports.connect = async () => {
  mongo = await MongoMemoryServer.create();

  await mongoose.connect(mongo.getUri(), {
    runtimeAdapters: { os }
  });
};

exports.clear = async () => {
  const collections = mongoose.connection.collections;

  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
};

exports.close = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();

  if (mongo) {
    await mongo.stop();
  }
};
