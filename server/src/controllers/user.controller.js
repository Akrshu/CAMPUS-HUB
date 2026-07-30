const User = require("../models/User");

// FOLLOW / UNFOLLOW USER
const toggleFollow = async (req, res) => {
    try {

        const currentUser = await User.findById(req.user.id);
        const targetUser = await User.findById(req.params.id);
        const Notification = require("../models/Notification");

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
await Notification.create({
    sender: req.user.id,
    receiver: targetUser._id,
    type: "follow"
});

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
// GET FOLLOWERS
const getFollowers = async (req, res) => {
    try {

        const user = await User.findById(req.params.id)
            .populate("followers", "fullName email profilePic");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            followers: user.followers
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};
// GET FOLLOWING
const getFollowing = async (req, res) => {
    try {

        const user = await User.findById(req.params.id)
            .populate("following", "fullName email profilePic");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            following: user.following
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};
// SEARCH USERS
const searchUsers = async (req, res) => {
    try {

        const query = req.query.query;

        if (!query) {
            return res.status(400).json({
                message: "Search query is required"
            });
        }

        const users = await User.find({
            $or: [
                {
                    fullName: {
                        $regex: query,
                        $options: "i"
                    }
                },
                {
                    email: {
                        $regex: query,
                        $options: "i"
                    }
                }
            ]
        }).select("fullName email profilePic");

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
module.exports = {
    getAllUsers,
    toggleFollow,
    getUserProfile,
    getFollowers,
    getFollowing,
    searchUsers
};