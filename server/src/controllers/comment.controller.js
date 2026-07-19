const Comment = require("../models/Comment");
const Post = require("../models/Post");

// DELETE COMMENT
const deleteComment = async (req, res) => {
    try {

        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        // Sirf comment owner delete kar sakta hai
        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to delete this comment"
            });
        }

        // Post se comment ID remove karo
        await Post.findByIdAndUpdate(
            comment.post,
            {
                $pull: {
                    comments: comment._id
                }
            }
        );

        // Comment delete karo
        await Comment.findByIdAndDelete(comment._id);

        return res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

module.exports = {
    deleteComment
};