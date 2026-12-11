
import Note from "../models/Note.js";
import PYQ from "../models/PYQ.js";
import Announcement from "../models/Announcement.js";
import Post from "../models/Post.js";

export const getDashboard = async (req, res) => {
    try {
        const user = req.user;

        // Check whether the student has completed their profile
        if (!user.profileCompleted) {
            return res.status(200).json({
                success: true,
                profileCompleted: false,
                message: "Please complete your profile first."
            });
        }

        // Get subject IDs before populating
        const subjectIds = user.subjects.map(
            (subject) => subject._id || subject
        );

        // Populate enrolled subjects
        const populatedUser = await user.populate("subjects");

        // Fetch dashboard data together
        const [
            notes,
            pyqs,
            announcements,
            posts
        ] = await Promise.all([

            // Latest published notes
            Note.find({
                subject: { $in: subjectIds },
                isPublished: true
            })
                .populate("subject", "subjectName subjectCode")
                .sort({ createdAt: -1 })
                .limit(5),

            // Latest published PYQs
            PYQ.find({
                subject: { $in: subjectIds },
                isPublished: true
            })
                .populate("subject", "subjectName subjectCode")
                .sort({ createdAt: -1 })
                .limit(5),

            // Relevant announcements
            Announcement.find({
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
                .sort({ isPinned: -1, createdAt: -1 })
                .limit(5),

            // Latest community posts
            Post.find()
                .populate("author", "name")
                .populate("subject", "subjectName subjectCode")
                .sort({ createdAt: -1 })
                .limit(5)
        ]);

        return res.status(200).json({
            success: true,
            profileCompleted: true,

            dashboard: {
                student: {
                    name: user.name,
                    college: user.college,
                    department: user.department,
                    semester: user.semester,
                    academicYear: user.academicYear
                },

                subjects: populatedUser.subjects,
                notes,
                pyqs,
                announcements,
                posts
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
