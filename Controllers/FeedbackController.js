const nodemailer = require('nodemailer');

exports.sendFeedback = async (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Create Nodemailer transporter
        let transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        // Define user response email options
        const userResponseMailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Feedback Received',
            text: `Dear ${name},\n\nThank you for your feedback! We have received your message:\n\n${message}\n\nWe will get back to you shortly.\n\nBest regards,\nAuthSubmit`
        };

        // Define technical team email options
        let technicalTeamMailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.TECNICAL_TEAM_MAIL,
            subject: "New Feedback",
            text: `New feedback received from ${name} (${email}): \n\n${message}`
        };

        // Send user response email
        transporter.sendMail(userResponseMailOptions, (userResponseError, userResponseInfo) => {
            if (userResponseError) {
                console.error('Error sending user response email:', userResponseError.message);
                res.status(500).send('Error sending user response email');
            } else {
                console.log('User response email sent:', userResponseInfo.response);
                res.sendStatus(201);
            }
        });

        // Send technical team email
        transporter.sendMail(technicalTeamMailOptions, (technicalTeamError, technicalTeamInfo) => {
            if (technicalTeamError) {
                console.error('Error sending technical team email:', technicalTeamError.message);
            } else {
                console.log('Technical team email sent:', technicalTeamInfo.response);
            }
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
};
