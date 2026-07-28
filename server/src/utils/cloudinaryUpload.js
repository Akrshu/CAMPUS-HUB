const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = async (fileBuffer) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "CampusHub/posts"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result.secure_url);
            }
        );

        stream.end(fileBuffer);
    });
};

module.exports = uploadToCloudinary;