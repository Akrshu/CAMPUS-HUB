const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");

const {
    deleteComment
} = require("../controllers/comment.controller");

router.delete("/:id", authMiddleware, deleteComment);

module.exports = router;