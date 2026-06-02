const { streamFileFromGridFS } = require('../Config/dbConfig');
const Assignment = require('../Models/Assignment');
const Comment = require('../Models/Comment');
const User = require('../Models/User');
const { Types } = require("mongoose");
const mongoose = require('mongoose');
const Attachment = mongoose.model('Attachment', {}, 'upload.files');
// Controller to create a new assignment
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, dueDate, assignTo } = req.body;
    console.log(title, description, dueDate, assignTo);
    const assignedToUser = await User.findOne({email:assignTo});
    console.log(assignedToUser);
    const createdBy = req.user.userId;
    const assignment = new Assignment({
      title,
      description,
      dueDate,
      createdBy,
      assignedTo: assignedToUser._id
    });

    const newAssignment = await assignment.save();
    res.status(201).json(newAssignment);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// Controller to get all assignments
exports.getAssignments = async (req, res) => {
  try {
      const role = req.user.role[0];
      let assignments;
      if(role=="Employee"){
        assignments = await Assignment.find({ assignedTo: req.user.userId }).populate('createdBy', 'email');
      }
      else if(role=="Manager"){
        assignments = await Assignment.find({ createdBy: req.user.userId }).populate('assignedTo', 'email');
      }
      else{
        res.sendStatus(401);
      }
      const formattedAssignments = assignments.map(assignment => ({
          _id: assignment._id,
          title: assignment.title,
          description: assignment.description,
          status: assignment.status,
          submissionDate: assignment.submissionDate ? formatDate(assignment.submissionDate) : null,
          dueDate: formatDate(assignment.dueDate),
          createdBy: assignment.createdBy.email,
          assignedTo: assignment.assignedTo.email,
          createdAt: formatDate(assignment.createdAt),
          updatedAt: formatDate(assignment.updatedAt)
      }));
      res.json(formattedAssignments);
  } catch (error) {
      console.error(error.message);
      res.status(500).send('Server Error');
  }
};


// Controller to update assignment status
exports.updateAssignmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const assignment = await Assignment.findByIdAndUpdate(id, { status }, { new: true });

    if (!assignment) {
      return res.status(404).json({ msg: 'Assignment not found' });
    }

    res.json(assignment);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};


exports.getCommentsByAssignmentId = async (req, res) => {
    try {
        const { id } = req.params; // Assuming the assignment ID is passed as a route parameter
        const comments = await Comment.find({ assignment: id }).populate('user', 'email');
        console.log(comments);
        res.json(comments);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.addNewCommentToAssignment = async (req, res) => {
    try {
        const { id } = req.params; // Assuming the assignment ID is passed as a route parameter
        const { text } = req.body; // Extract assignment title and comment text from request body

        // Check if the assignment ID and comment text are provided
        if (!id || !text) {
            return res.status(400).json({ message: 'Assignment ID, and comment text are required' });
        }

        // Find the assignment by ID
        const assignment = await Assignment.findById(id);

        // Check if the assignment exists
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Create a new comment object
        const newComment = new Comment({
            text: text,
            assignment: assignment._id, // Assign the assignment ID to the comment
            user: req.user.userId 
        });

        // Save the new comment
        await newComment.save();
        await newComment.populate('user', 'email');
        console.log(newComment);
        // Send a success response
        res.status(201).json(newComment);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.getAttachementsByAssignmentId = async (req, res) => {
  try {
      const { id } = req.params; // Assuming the assignment ID is passed as a route parameter

      // Find the assignment by ID and populate the attachments field
      const assignment = await Assignment.findById(id);
      console.log(assignment);
      if (!assignment) {
          return res.status(404).json({ message: 'Assignment not found' });
      }
      const attachments = assignment.attachments;
      // Send attachments data as JSON response
      res.json(attachments);
  } catch (error) {
      console.error(error.message);
      res.status(500).send('Server Error');
  }
};

exports.updateAssignment = async (req, res) => {
    const { title, description, assignTo, dueDate } = req.body;
    const assignmentId = req.params.id;

    try {
        // Check if the assignment exists
        let assignment = await Assignment.findById(assignmentId);
        console.log("assignment")
        if (!assignment) {
            return res.status(404).json({ msg: 'Assignment not found' });
        }
        const assignedToUser = await User.findOne({email:assignTo});

        // Update assignment fields
        assignment.title = title;
        assignment.description = description;
        assignment.assignedTo = assignedToUser._id;
        assignment.dueDate = dueDate;

        // Save the updated assignment
        await assignment.save();

        res.json(assignment); // Send back the updated assignment
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.deleteAssignmentById = async (req, res) => {
    const assignmentId = req.params.id;

    try {
        // Check if the assignment exists
        let assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({ msg: 'Assignment not found' });
        }

        // If the assignment exists, delete it
        await Assignment.findByIdAndDelete(assignmentId);

        res.json({ msg: 'Assignment deleted successfully' });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.submitAssignment = async (req, res) => {
  try {
      const { id } = req.params;
      const { comment } = req.body;
      const files = req.files; // Assuming files are uploaded using multer
      console.log("submitAssignment")
      console.log(files);
      // Check if the assignment ID and comment are provided
      if (!id) {
          return res.status(400).json({ message: 'Assignment ID and comment are required' });
      }
      console.log("findingAssignment by the ID", id);
      // Find the assignment by ID
      const assignment = await Assignment.findById(id);

      // Check if the assignment exists
      if (!assignment) {
          return res.status(404).json({ message: 'Assignment not found' });
      }
      console.log("Assignment found");
      // Update assignment fields
      assignment.status = 'submitted'; // Change status to 'submitted'
      assignment.submissionDate = new Date(); // Set submission date
      assignment.attachments = files.map(file => ({ fileId: new Types.ObjectId(file.id), filename: file.originalname })); // Add file IDs and filenames to attachments array

      // Save the updated assignment
      await assignment.save();

      // Create a new comment object
      const newComment = new Comment({
          text: `Assignment submitted: ${comment? comment: ""}`, // Combine the comment with submission info
          assignment: assignment._id, // Assign the assignment ID to the comment
          user: req.user.userId // Assign the user ID to the comment
      });

      // Save the new comment
      await newComment.save();

      res.status(201).json({ message: 'Assignment submitted successfully' });
  } catch (error) {
      console.error(error.message);
      res.status(500).send('Server Error');
  }
};


exports.serveAttachementFile = async (req, res) => {
  console.log(req.params.fileId);
  await streamFileFromGridFS(req.params.fileId, res);
}

exports.approveAssignment = async (req, res) => {
  try {
      const { id } = req.params; // Assuming the assignment ID is passed as a route parameter

      // Find the assignment by ID and populate the attachments field
      const assignment = await Assignment.findById(id);
      console.log(assignment);
      if (!assignment) {
          return res.status(404).json({ message: 'Assignment not found' });
      }
      assignment.status = "approved"
      // Send attachments data as JSON response
      await assignment.save();
      const newComment = new Comment({
        text: `Assignment approved`, // Combine the comment with submission info
        assignment: assignment._id, // Assign the assignment ID to the comment
        user: req.user.userId // Assign the user ID to the comment
    });
    await newComment.save();
    res.sendStatus(200);
  } catch (error) {
      console.error(error.message);
      res.status(500).send('Server Error');
  }
};

exports.reviewAssignment = async (req, res) => {
  try {
      const { id } = req.params; // Assuming the assignment ID is passed as a route parameter
      const {comment} = req.body;
      // Find the assignment by ID and populate the attachments field
      console.log(req.body);
      const assignment = await Assignment.findById(id);
      console.log(assignment);
      if (!assignment) {
          return res.status(404).json({ message: 'Assignment not found' });
      }
      assignment.status = "in review"
      // Send attachments data as JSON response
      await assignment.save();
      const newComment = new Comment({
        text: `Changes Requested: ${comment}`, // Combine the comment with submission info
        assignment: assignment._id, // Assign the assignment ID to the comment
        user: req.user.userId // Assign the user ID to the comment
    });
    await newComment.save();
    console.log(newComment);
    res.sendStatus(200);
  } catch (error) {
      console.error(error.message);
      res.status(500).send('Server Error');
  }
};

function formatDate(date) {
  if (!date) return null;
  const formattedDate = new Date(date).toISOString().slice(0, 19).replace('T', ' ');
  return formattedDate;
}