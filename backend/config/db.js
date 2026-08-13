const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb+srv://mk3412914_db_user:eaLe2AZRCf5TO1Bm@cluster0.gaysb4c.mongodb.net/?appName=Cluster0";
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host} - db.js:7`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message} - db.js:9`);
    process.exit(1);
  }
};
module.exports = connectDB;
