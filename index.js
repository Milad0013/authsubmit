const express = require("express");
require('dotenv').config();
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
const router = require("./Routes/router");
const { connectDB } = require("./Config/dbConfig");
const User = require("./Models/User");
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(express.static('public'));
app.use("/", router);

// Connect to MongoDB
connectDB()
  .then(async () => {
    // Check if there are any existing admin users
    console.log(process.env.ADMIN_EMAIL);
    const existingAdmin = await User.findOne({ email:process.env.ADMIN_EMAIL });
    const hashedPass = await bcrypt.hash(process.env.ADMIN_PASS, 10);
    console.log(existingAdmin);
    // If there are no existing admin users, create one
    if (!existingAdmin) {
      const adminUser = new User({
        username: 'admin', // Change this to your desired admin username
        email: process.env.ADMIN_EMAIL, // Change this to your desired admin email
        password: hashedPass, // Change this to your desired admin password
        role: 'Admin'
      });

      // Save the admin user to the database
      await adminUser.save();

      console.log('Admin user created successfully');
    } else {
      existingAdmin.password = hashedPass;
      existingAdmin.role = 'Admin';
      await existingAdmin.save();
      console.log('Admin user already exists');
    }

    // Start the server
    const PORT = process.env.PORT || 5500;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  });
