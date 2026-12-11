
import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        content: {
            type: String,
            required: true,
            trim: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        targetCollege: {
            type: String,
            required: true,
            trim: true
        },

        targetDepartment: {
            type: String,
            default: "All"
        },

        targetSemester: {
            type: Number,
            default: null
        },

        isPinned: {
            type: Boolean,
            default: false
        },

        expiresAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const Announcement = mongoose.model(
    "Announcement",
    announcementSchema
);

export default Announcement;
