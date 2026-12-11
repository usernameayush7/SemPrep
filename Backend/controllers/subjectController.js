import Subject from "../models/Subject.js";

export const getSubjects = async (req, res) => {
    try {
        const {
            college,
            department,
            semester,
            academicYear
        } = req.body;

        if (!college || !department || !semester || !academicYear) {
            return res.status(400).json({
                success: false,
                message: "Please provide all academic details."
            });
        }

        const subjects = await Subject.find({
            college: college.trim(),
            department: department.trim(),
            semester: Number(semester),
            academicYear: academicYear.trim()
        }).select("subjectName subjectCode description");

        return res.status(200).json({
            success: true,
            count: subjects.length,
            subjects
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch subjects."
        });
    }
};