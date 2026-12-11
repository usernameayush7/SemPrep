
import Subject from "../models/Subject.js";

// ADMIN: Get all subjects
export const getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({})
            .select("subjectName subjectCode college department semester academicYear")
            .sort({ semester: 1, subjectCode: 1 });

        return res.status(200).json({
            success: true,
            count: subjects.length,
            subjects
        });

    } catch (error) {
        console.error("Fetch all subjects error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch subjects."
        });
    }
};
