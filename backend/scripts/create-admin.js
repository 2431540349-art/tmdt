const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.resolve(__dirname, "../config/.env") });

const User = require("../model/user");
const connectDatabase = require("../db/Database");

connectDatabase();

async function createAdmin() {
  const email = "admin@demo.com";
  const password = "admin123";

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${existing.email} | role: ${existing.role}`);
    mongoose.disconnect();
    return;
  }

  const admin = await User.create({
    name: "System Admin",
    email,
    password,
    role: "Admin",
    avatar: "default-avatar.png",
    phoneNumber: 1234567890,
  });

  console.log(`Admin created successfully.`);
  console.log(`Email: ${admin.email}`);
  console.log(`Password: ${password}`);
  console.log(`Role: ${admin.role}`);
  console.log(`ID: ${admin._id}`);

  mongoose.disconnect();
}

createAdmin().catch((error) => {
  console.error("Failed to create admin:", error);
  mongoose.disconnect();
  process.exit(1);
});
