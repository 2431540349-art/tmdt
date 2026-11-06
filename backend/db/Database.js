const mongoose = require("mongoose");
const seedCategories = require("../utils/seedCategories");

const connectDatabase = async () => {
  const mongoUri = process.env.DB_URL || "mongodb://127.0.0.1:27017/multivendor";

  try {
    const data = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`mongod connected with server: ${data.connection.host}`);
    await seedCategories();
    console.log("Default categories are ready");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error(
      "Please check backend/config/.env or run a local MongoDB instance on mongodb://127.0.0.1:27017/multivendor"
    );
  }
};

module.exports = connectDatabase;
