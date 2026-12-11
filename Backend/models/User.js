
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 6,
            select: false
        },

        college: {
            type: String,
            trim: true
        },

        department: {
            type: String,
            trim: true
        },

        semester: {
            type: Number,
            min: 1,
            max: 12
        },

        academicYear: {
            type: String
        },

        subjects: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Subject"
            }
        ],

        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student"
        },

        profileCompleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
