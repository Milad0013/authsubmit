const path = require('path');
const User = require('../Models/User');

// Controller to serve home page based on user role
exports.serveHomePage = async (req, res) => {

    const role = req.user.role[0]; // Assuming authenticated user's role is available in req.user.role
    console.log(role);
    const user = await User.findById(req.user.userId);
    // Determine which HTML file to serve based on user role
    let fileName;
    switch (role) {
        case 'Admin':
            fileName = 'adminHome.html';
            break;
        case 'Manager':
            fileName = user.approved ? 'managerHome.html' : 'pendingApproval.html';
            break;
        case 'Employee':
            fileName = user.approved ? 'employeeHome.html' : 'pendingApproval.html';
            break;
        default:
            // Default to employee home page for unknown roles
            res.sendStatus(401);
    }

    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', fileName);
    res.sendFile(filePath);
};

exports.serveSignupPage = (req, res) => {
    // const { role } = req.user; // Assuming authenticated user's role is available in req.user.role
    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', 'signup.html');
    res.sendFile(filePath);
};

exports.serverLoginPage = (req, res) => {
    // const { role } = req.user; // Assuming authenticated user's role is available in req.user.role
    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', 'login.html');
    res.sendFile(filePath);
};

exports.serveFeaturesPage = (req, res) => {
    // const { role } = req.user; // Assuming authenticated user's role is available in req.user.role
    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', 'features.html');
    res.sendFile(filePath);
};

exports.serveFeedbackPage = (req, res) => {
    // const { role } = req.user; // Assuming authenticated user's role is available in req.user.role
    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', 'feedback.html');
    res.sendFile(filePath);
};

exports.serveLandingPage = (req, res) => {
    // const { role } = req.user; // Assuming authenticated user's role is available in req.user.role
    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', 'landing.html');
    res.sendFile(filePath);
};

exports.serveContactPage = (req, res) => {
    // const { role } = req.user; // Assuming authenticated user's role is available in req.user.role
    // Serve the appropriate HTML file
    const filePath = path.join(__dirname, '../views', 'contact.html');
    res.sendFile(filePath);
};
