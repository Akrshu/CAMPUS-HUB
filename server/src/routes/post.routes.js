const express = require("express");

const router = express.Router();
const upload = require("../middlewares/upload.middleware");
const authMiddleware = require("../middlewares/auth.middleware");
const {
    createPost,
    getAllPosts,
    toggleLike,
    addComment,
    deletePost,
    editPost
} = require("../controllers/post.controller");


// Create Post
router.post(
    "/",
    authMiddleware,
    upload.array("images", 10),
    createPost
);

// Get All Posts
router.get("/", authMiddleware, getAllPosts);
//edit post
router.put("/:id", authMiddleware, editPost);
//delete post
router.delete("/:id", authMiddleware, deletePost);
// Like / Unlike
router.post("/:id/like", authMiddleware, toggleLike);
router.post("/:id/comment", authMiddleware, addComment);

module.exports = router;