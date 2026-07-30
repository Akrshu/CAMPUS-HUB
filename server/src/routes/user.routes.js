const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const {
    getAllUsers,
    toggleFollow,
    getUserProfile,
    getFollowers,
    getFollowing,
    searchUsers
} = require("../controllers/user.controller");
router.get("/search", authMiddleware, searchUsers);
router.get("/:id/followers", authMiddleware, getFollowers);
router.get("/:id/following", authMiddleware, getFollowing);
// ==========================
// GET ALL USERS
// ==========================
router.get("/", authMiddleware, getAllUsers);
router.get("/:id/followers", authMiddleware, getFollowers);
// ==========================
// GET USER PROFILE
// ==========================
router.get("/:id/profile", authMiddleware, getUserProfile);

// ==========================
// FOLLOW / UNFOLLOW USER
// ==========================
router.post("/:id/follow", authMiddleware, toggleFollow);

module.exports = router;