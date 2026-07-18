const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");

const {
  register,
  login,
  profile,
  updateProfile,
} = require("../controllers/auth.controller");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/profile", authMiddleware, profile);
router.put("/profile", authMiddleware, updateProfile);

module.exports = router;