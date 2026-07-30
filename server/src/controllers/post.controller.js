const Post = require("../models/Post");
const Comment = require("../models/Comment");
const uploadToCloudinary = require("../utils/cloudinaryUpload");
const cloudinary = require("../config/cloudinary");
const User = require("../models/User");
const Notification = require("../models/Notification");

// CREATE POST
// CREATE POST
const createPost = async (req, res) => {
    try {

        const { content } = req.body;

        if (!content && (!req.files || req.files.length === 0)) {
            return res.status(400).json({
                message: "Post must contain text or images."
            });
        }

        let imageUrls = [];

        if (req.files && req.files.length > 0) {

            const uploadPromises = req.files.map(file =>
                uploadToCloudinary(file.buffer)
            );

            imageUrls = await Promise.all(uploadPromises);
        }

        const post = await Post.create({
            content,
            images: imageUrls,
            author: req.user.id
        });

        return res.status(201).json({
            message: "Post created successfully",
            post
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};
// GET ALL POSTS
const getAllPosts = async (req, res) => {
    try {

        const posts = await Post.find()
    .populate("author", "fullName profilePic email")
    .populate({
        path: "comments",
        populate: {
            path: "author",
            select: "fullName profilePic"
        }
    })
    .sort({ createdAt: -1 });
        return res.status(200).json(posts);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// LIKE / UNLIKE POST
const toggleLike = async (req, res) => {
    try {

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const userId = req.user.id;

        const alreadyLiked = post.likes.some(
            (id) => id.toString() === userId
        );

        if (alreadyLiked) {
            post.likes.pull(userId);

            await post.save();

            return res.status(200).json({
                message: "Post unliked",
                likes: post.likes.length
            });
        }

       post.likes.push(userId);

await post.save();

// Create notification only if user is not liking their own post
if (post.author.toString() !== req.user.id) {

    await Notification.create({
        sender: req.user.id,
        receiver: post.author,
        type: "like",
        post: post._id
    });

}

return res.status(200).json({
    message: "Post liked",
    likes: post.likes.length
});
    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};


// ADD COMMENT
const addComment = async (req, res) => {
    try {

        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                message: "Comment is required"
            });
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const comment = await Comment.create({
            text,
            author: req.user.id,
            post: post._id
        });

        post.comments.push(comment._id);

await post.save();

// Create notification only if user is not commenting on their own post
if (post.author.toString() !== req.user.id) {

    await Notification.create({
        sender: req.user.id,
        receiver: post.author,
        type: "comment",
        post: post._id,
        comment: comment._id
    });

}

return res.status(201).json({
    message: "Comment added successfully",
    comment
});
    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// DELETE POST
const deletePost = async (req, res) => {
    try {

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to delete this post"
            });
        }

        // Delete all images from Cloudinary
        for (const imageUrl of post.images) {

            const parts = imageUrl.split("/");

            const filename = parts[parts.length - 1];

            const publicId =
                "CampusHub/posts/" + filename.split(".")[0];

            await cloudinary.uploader.destroy(publicId);

        }

        // Delete comments
        await Comment.deleteMany({
            post: post._id
        });

        // Delete post
        await Post.findByIdAndDelete(post._id);

        return res.status(200).json({
            message: "Post deleted successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// EDIT POST
// EDIT POST
const editPost = async (req, res) => {
    try {

        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                message: "Content is required"
            });
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        // Sirf owner edit kar sakta hai
        if (post.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to edit this post"
            });
        }

        post.content = content;

        await post.save();

        return res.status(200).json({
            message: "Post updated successfully",
            post
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// SAVE / UNSAVE POST
const savePost = async (req, res) => {
    try {

        const user = await User.findById(req.user.id);
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const isSaved = user.savedPosts.some(
            id => id.toString() === post._id.toString()
        );

        if (isSaved) {

            user.savedPosts.pull(post._id);

            await user.save();

            return res.status(200).json({
                message: "Post removed from saved posts"
            });

        }

        user.savedPosts.push(post._id);

        await user.save();

        return res.status(200).json({
            message: "Post saved successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};
// GET SAVED POSTS
const getSavedPosts = async (req, res) => {
    try {

        const user = await User.findById(req.user.id)
            .populate({
                path: "savedPosts",
                populate: {
                    path: "author",
                    select: "fullName profilePic email"
                }
            });

        return res.status(200).json({
            savedPosts: user.savedPosts
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

module.exports = {
    createPost,
    getAllPosts,
    toggleLike,
    addComment,
    deletePost,
    editPost,
    savePost,
    getSavedPosts
};