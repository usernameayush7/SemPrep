
import Announcement from "../models/Announcement.js";

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Admin
export const createAnnouncement = async (req, res) => {
    try {
        const {
            title,
            content,
            targetCollege,
            targetDepartment,
            targetSemester,
            isPinned,
            expiresAt
        } = req.body;

        if (!title || !content || !targetCollege) {
            return res.status(400).json({
                success: false,
                message: "Title, content and target college are required."
            });
        }

        const announcement = await Announcement.create({
            title,
            content,
            targetCollege,
            targetDepartment,
            targetSemester,
            isPinned,
            expiresAt,
            createdBy: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Announcement created successfully.",
            announcement
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// @desc    Get announcements for logged-in student
// @route   GET /api/announcements
// @access  Student
export const getAnnouncements = async (req, res) => {
    try {
        const user = req.user;

        const announcements = await Announcement.find({
            targetCollege: user.college,
            targetDepartment: { $in: [user.department, "All"] },
            $or: [
                { targetSemester: user.semester },
                { targetSemester: null }
            ],
            $and: [
                {
                    $or: [
                        { expiresAt: null },
                        { expiresAt: { $gt: new Date() } }
                    ]
                }
            ]
        })
            .populate("createdBy", "name")
            .sort({ isPinned: -1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: announcements.length,
            announcements
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// @desc    Update announcement
// @route   PATCH /api/announcements/:id
// @access  Admin
export const updateAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Announcement updated successfully.",
            announcement
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Admin
export const deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByIdAndDelete(
            req.params.id
        );

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: "Announcement not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Announcement deleted successfully."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
