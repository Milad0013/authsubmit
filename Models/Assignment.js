const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'in review', 'submitted', 'approved'],
        default: 'pending'
    },
    dueDate: {
        type: Date,
        required: true
    },
    submissionDate: {
        type: Date,
        default: null
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    attachments: [{
        fileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'uploads.files',
            required: true
        },
        filename: {
            type: String,
            required: true
        }
    }]
}, { timestamps: true });

const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;
