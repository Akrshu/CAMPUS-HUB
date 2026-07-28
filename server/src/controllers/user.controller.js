const User = require("../models/User");

// FOLLOW / UNFOLLOW USER
const toggleFollow = async (req, res) => {
    try {

        const currentUser = await User.findById(req.user.id);
        const targetUser = await User.findById(req.params.id);

        if (!targetUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // User khud ko follow nahi kar sakta
        if (currentUser._id.toString() === targetUser._id.toString()) {
            return res.status(400).json({
                message: "You cannot follow yourself"
            });
        }

        const isFollowing = currentUser.following.includes(targetUser._id);

        if (isFollowing) {

            currentUser.following.pull(targetUser._id);
            targetUser.followers.pull(currentUser._id);

            await currentUser.save();
            await targetUser.save();

            return res.status(200).json({
                message: "User unfollowed successfully"
            });

        }

        currentUser.following.push(targetUser._id);
        targetUser.followers.push(currentUser._id);

        await currentUser.save();
        await targetUser.save();

        return res.status(200).json({
            message: "User followed successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};


// GET ALL USERS
const getAllUsers = async (req, res) => {
    try {

        const users = await User.find({}, "fullName email profilePic");

        return res.status(200).json({
            users
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// GET USER PROFILE
const getUserProfile = async (req, res) => {
    try {

        const profileUser = await User.findById(req.params.id)
            .select("-password");

        if (!profileUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const currentUser = await User.findById(req.user.id);

        const isFollowing = currentUser.following.includes(profileUser._id);

        return res.status(200).json({
            user: {
                ...profileUser.toObject(),
                followersCount: profileUser.followers.length,
                followingCount: profileUser.following.length,
                isFollowing
            }
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};
module.exports = {
    getAllUsers,
    toggleFollow,
    getUserProfile
};