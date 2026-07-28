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
    editPost,
    savePost,
    getSavedPosts
} = require("../controllers/post.controller");

// =======================
// CREATE POST
// =======================
router.post(
    "/",
    authMiddleware,
    upload.array("images", 10),
    createPost
);

// =======================
// GET ALL POSTS
// =======================
router.get("/", authMiddleware, getAllPosts);

// =======================
// GET SAVED POSTS
// =======================
router.get("/saved", authMiddleware, getSavedPosts);

// =======================
// EDIT POST
// =======================
router.put("/:id", authMiddleware, editPost);

// =======================
// DELETE POST
// =======================
router.delete("/:id", authMiddleware, deletePost);

// =======================
// SAVE / UNSAVE POST
// =======================
router.post("/:id/save", authMiddleware, savePost);

// =======================
// LIKE / UNLIKE POST
// =======================
router.post("/:id/like", authMiddleware, toggleLike);

// =======================
// ADD COMMENT
// =======================
router.post("/:id/comment", authMiddleware, addComment);

module.exports = router;