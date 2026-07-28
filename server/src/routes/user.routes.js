const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const {
    getAllUsers,
    toggleFollow,
    getUserProfile
} = require("../controllers/user.controller");

// ==========================
// GET ALL USERS
// ==========================
router.get("/", authMiddleware, getAllUsers);

// ==========================
// GET USER PROFILE
// ==========================
router.get("/:id/profile", authMiddleware, getUserProfile);

// ==========================
// FOLLOW / UNFOLLOW USER
// ==========================
router.post("/:id/follow", authMiddleware, toggleFollow);

module.exports = router;