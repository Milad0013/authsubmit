
const GridFsStorage = require('multer-gridfs-storage').GridFsStorage;
const multer = require('multer');

const storage = new GridFsStorage({
    url: process.env.MONGO_DB_URI,
    options: { useNewUrlParser: true, useUnifiedTopology: true }, // Example options
    file: (req, file) => {
      return new Promise((resolve, reject) => {
        const filename = `${Date.now()}-any-${file.originalname}`;
        const fileInfo = {
          filename: filename,
          bucketName: 'uploads' // match the collection name
        };
        resolve(fileInfo);
      });
    }
  });
  
  const upload = multer({ storage });

  module.exports = upload;