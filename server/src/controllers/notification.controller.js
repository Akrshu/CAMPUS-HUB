const Notification = require("../models/Notification");

// GET ALL NOTIFICATIONS
const getNotifications = async (req, res) => {
    try {

        const notifications = await Notification.find({
            receiver: req.user.id
        })
            .populate("sender", "fullName profilePic")
            .populate("post", "images")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            notifications
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// MARK SINGLE NOTIFICATION AS READ
const markAsRead = async (req, res) => {
    try {

        const notification = await Notification.findByIdAndUpdate(
            req.params.id,
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

// MARK ALL NOTIFICATIONS AS READ
const markAllAsRead = async (req, res) => {
    try {

        await Notification.updateMany(
            {
                receiver: req.user.id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        return res.status(200).json({
            message: "All notifications marked as read"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });

    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead
};