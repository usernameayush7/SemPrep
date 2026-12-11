
import mongoose from "mongoose";

const pyqSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        subject: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Subject",
            required: true
        },

        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        examYear: {
            type: Number,
            required: true
        },

        examType: {
            type: String,
            default: "End Semester"
        },

        fileUrl: {
            type: String,
            required: true
        },

        fileName: {
            type: String,
            required: true
        },

        fileId: {
            type: String,
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        isPublished: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const PYQ = mongoose.model("PYQ", pyqSchema);

export default PYQ;
