const express = require('express');
const { serveHomePage, serveSignupPage, serverLoginPage, serveContactPage, serveFeaturesPage, serveLandingPage, serveFeedbackPage } = require('../Controllers/ViewsController');
const { signUp, logIn, getUsersByPartialMatch, getAllUsers, updateUser, deleteUserById } = require('../Controllers/UserController');
const { getAssignments, createAssignment, getCommentsByAssignmentId, addNewCommentToAssignment, getAttachementsByAssignmentId, updateAssignment, deleteAssignmentById, submitAssignment, serverFile, serveAttachementFile, approveAssignment, reviewAssignment } = require('../Controllers/AssignmentController');
const authMiddleware = require('../Middlewares/authMiddleware');
const upload = require('../Config/multerConfig');
const { sendFeedback } = require('../Controllers/FeedbackController');
const router = express.Router();
// const UserController = require('../controllers/UserController');

// View Routes
router.get('/dashboard', authMiddleware(["Admin","Employee","Manager"]), serveHomePage);
router.get('/signup', serveSignupPage);
router.get('/login', serverLoginPage);
router.get('/contact', serveContactPage);
router.get('/features', serveFeaturesPage);
router.get('/feedback', serveFeedbackPage);
router.get('/', serveLandingPage);

// // Login route
// router.post('/login', UserController.login);

// // Signup route
router.post('/api/signup', signUp);
router.get('/api/test', (req, res) =>res.send("It works!"));
// // Logout route
router.post('/api/login', logIn);
router.post('/api/feedback', sendFeedback);
router.get('/api/assignments', authMiddleware(["Manager","Employee"]), getAssignments);
router.post('/api/assignments', authMiddleware(["Manager"]), createAssignment);
router.put('/api/assignments/:id', authMiddleware(["Manager"]), updateAssignment);
router.post('/api/assignments/:id/submit', authMiddleware(["Employee"]), upload.array('attachments',5), submitAssignment);
router.put('/api/assignments/:id/review', authMiddleware(["Manager"]), reviewAssignment);
router.put('/api/assignments/:id/approve', authMiddleware(["Manager"]), approveAssignment);
router.delete('/api/assignments/:id', authMiddleware(["Manager"]), deleteAssignmentById);
router.get('/api/getUsersByPartialMatch', authMiddleware(["Manager"]), getUsersByPartialMatch);
router.get('/api/assignments/:id/comments', authMiddleware(["Manager","Employee"]), getCommentsByAssignmentId);
router.post('/api/assignments/:id/comments', authMiddleware(["Manager","Employee"]), addNewCommentToAssignment);
router.get('/api/assignments/:id/attachments', authMiddleware(["Manager","Employee"]), getAttachementsByAssignmentId);
router.get('/api/files/:fileId', authMiddleware(["Manager","Employee"]), serveAttachementFile);
router.get('/api/users', authMiddleware(["Admin"]), getAllUsers);
router.delete('/api/users/:id', authMiddleware(["Admin"]), deleteUserById);
router.patch('/api/users/:id', authMiddleware(["Admin"]), updateUser);

module.exports = router;
