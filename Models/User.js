const mongoose = require('mongoose');

// Define User schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true // Ensures uniqueness of email
  },
  password: {
    type: String,
    required: true
  },
  approved: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['Admin', 'Manager', 'Employee'], // Restricts the role to specified values
    required: true
  }
}, { timestamps: true }); // Adds createdAt and updatedAt timestamps

// Create User model from schema
const User = mongoose.model('User', userSchema);

module.exports = User;
