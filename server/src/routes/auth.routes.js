const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const upload = require("../middlewares/upload.middleware");

const {
    register,
    login,
    profile,
    updateProfile,
    uploadProfileImage
} = require("../controllers/auth.controller");

// ================= AUTH =================
router.post("/register", register);

router.post("/login", login);

// ================= PROFILE =================
router.get("/profile", authMiddleware, profile);

router.put("/profile", authMiddleware, updateProfile);

// ================= PROFILE IMAGE =================
router.put(
    "/profile/image",
    authMiddleware,
    upload.single("profilePic"),
    uploadProfileImage
);

module.exports = router;