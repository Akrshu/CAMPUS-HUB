const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const {
    createPost,
    getAllPosts,
    toggleLike,
     addComment,
     deletePost
} = require("../controllers/post.controller");

// Create Post
router.post("/", authMiddleware, createPost);

// Get All Posts
router.get("/", authMiddleware, getAllPosts);
//delete post
router.delete("/:id", authMiddleware, deletePost);
// Like / Unlike
router.post("/:id/like", authMiddleware, toggleLike);
router.post("/:id/comment", authMiddleware, addComment);

module.exports = router;