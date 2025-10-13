const multer = require("multer");
const path = require("path");
const fs = require("fs");

const gameImageStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, "..", "uploads", "games", req.params.id);

        fs.mkdirSync(uploadPath, { recursive: true });

        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const fileExtension = file.originalname.split('.').pop();
        cb(null, "logo." + fileExtension);
    }
});

const uploadGameLogo = multer({ storage: gameImageStorage });

module.exports = { uploadGameLogo };
