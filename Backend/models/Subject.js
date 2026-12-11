
import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
    {
        subjectName: {
            type: String,
            required: true,
            trim: true
        },

        subjectCode: {
            type: String,
            required: true,
            trim: true,
            uppercase: true
        },

        college: {
            type: String,
            required: true,
            trim: true
        },

        department: {
            type: String,
            required: true,
            trim: true
        },

        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        academicYear: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    },
    {
        timestamps: true
    }
);

// Avoid duplicate subject codes within the same college,
// department, semester and academic year.
subjectSchema.index(
    {
        subjectCode: 1,
        college: 1,
        department: 1,
        semester: 1,
        academicYear: 1
    },
    {
        unique: true
    }
);

const Subject = mongoose.model("Subject", subjectSchema);

export default Subject;
