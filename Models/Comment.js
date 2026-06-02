const mongoose = require('mongoose');

// Define Comment schema
const commentSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to the User model
    required: true
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment', // Reference to the Assignment model
    required: true
  }
}, { timestamps: true }); // Adds createdAt and updatedAt timestamps

// Create Comment model from schema
const Comment = mongoose.model('Comment', commentSchema);

module.exports = Comment;
