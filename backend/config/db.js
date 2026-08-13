const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || "mongodb+srv://mk3412914_db_user:Cnl5vw8dp0702CzJ@cluster0.uuyje5d.mongodb.net/?appName=Cluster0";
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host} - db.js:7`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message} - db.js:9`);
    process.exit(1);
  }
};

module.exports = connectDB;
