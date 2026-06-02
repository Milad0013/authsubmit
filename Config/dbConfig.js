const mongoose = require('mongoose');
const { Types } = require("mongoose");

const connectDB = () => {
    return new Promise((resolve, reject) => {
        const uri = process.env.MONGO_DB_URI;

        mongoose.connect(uri);

        const db = mongoose.connection;

        db.on('error', (error) => {
            console.error('Error connecting to MongoDB:', error.message);
            reject(error);
        });

        db.once('open', () => {
            console.log('MongoDB Connected');
            resolve();
        });
    });
};

// Define GridFS streaming function
const streamFileFromGridFS = async (fileId, res) => {
    let gridfsBucket;

    try {
        // Check if the MongoDB connection is already established
        if (!mongoose.connection.readyState) {
            // If the connection is not established, await its establishment
            await connectDB();
        }

        // Access the existing GridFS bucket through the mongoose connection
        gridfsBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
            bucketName: 'uploads'
        });

        const objectId = new Types.ObjectId(fileId);
        const fileExists = await gridfsBucket.find({ _id: objectId }).count() > 0;
        if (!fileExists) {
            return res.status(404).send('File not found');
        }
        const readStream = gridfsBucket.openDownloadStream(objectId);
        readStream.pipe(res);
    } catch (error) {
        console.error('Error streaming file from GridFS:', error);
        res.status(500).send('Server Error');
    }
};

module.exports = { connectDB, streamFileFromGridFS };
