const User = require('../Models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Function to generate JWT token
const generateToken = (userId, role) => {
    return jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: '24h' }); // Token expires in 1 hour
};

exports.signUp = async (req, res) => {
    try {
        const { username, email, password, role } = req.body;

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            username,
            email,
            password: hashedPassword, // Save hashed password to the database
            role
        });

        const newUser = await user.save();

        // Generate JWT token with user's ID and roles
        const token = generateToken(user._id, [user.role]);  // Include user's role in token payload

        res.status(201).json({ user: newUser, token });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.logIn = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log({ email, password });
        // Find the user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Compare the provided password with the hashed password stored in the database
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Generate JWT token with user's ID and roles
        const token = generateToken(user._id, [user.role]); // Include user's role in token payload

        res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.getUsersByPartialMatch = async (req, res) => {
    try {
        const searchTerm = req.query.search;
        console.log(searchTerm);

        // Search for users by partial match of username or email, and role is "Employee"
        const users = await User.find({
            role: "Employee",
            $or: [
                { username: { $regex: searchTerm, $options: 'i' } }, // Case insensitive search for username
                { email: { $regex: searchTerm, $options: 'i' } } // Case insensitive search for email
            ]
        });
        console.log(users);
        res.json(users);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

// Middleware to verify JWT token
exports.verifyToken = (req, res, next) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Invalid token' });
        }
        req.userId = decoded.userId;
        next();
    });
};

exports.updateUser = async (req, res) => {
    try {
        const { approved } = req.body;
        console.log(approved);
        console.log(req.params.id);
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        console.log(approved);
        console.log(user);
        user.approved = approved;
        const updatedUser = await user.save();
        res.json(updatedUser);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        const filteredUsers = users.filter(user => user.email !== process.env.ADMIN_EMAIL);
        res.json(filteredUsers);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};

exports.deleteUserById = async (req, res) => {
    const userId = req.params.id;

    try {
        // Check if the user exists
        let user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // If the user exists, delete it
        await User.findByIdAndDelete(userId);

        res.json({ msg: 'User deleted successfully' });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};
