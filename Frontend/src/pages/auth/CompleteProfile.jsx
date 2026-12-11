
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import "./CompleteProfile.css";

function CompleteProfile() {
    const navigate = useNavigate();
    const { setUser } = useAuth();

    // Preselected academic details
    const [form, setForm] = useState({
        college: "Narula Institute of Technology",
        department: "CSE",
        semester: "3",
        academicYear: "2026-2027"
    });

    const [subjects, setSubjects] = useState([]);
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Handle dropdown changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));

        setSubjects([]);
        setSelectedSubjects([]);
        setError("");
    };

    // Fetch matching subjects from backend
    const fetchSubjects = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);
        setSubjects([]);
        setSelectedSubjects([]);

        try {
            const response = await API.post("/subjects/search", {
                ...form,
                semester: Number(form.semester)
            });

            setSubjects(response.data.subjects);

            if (response.data.subjects.length === 0) {
                setError(
                    "No subjects found for these academic details."
                );
            } else if (response.data.subjects.length < 6) {
                setError(
                    `Only ${response.data.subjects.length} subjects found. At least 6 are required.`
                );
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to fetch subjects. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Select or deselect subjects, maximum 6
    const handleSubjectChange = (id) => {
        setSelectedSubjects((prev) => {
            if (prev.includes(id)) {
                return prev.filter(
                    (subjectId) => subjectId !== id
                );
            }

            if (prev.length >= 6) {
                return prev;
            }

            return [...prev, id];
        });

        setError("");
    };

    // Save academic profile
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (selectedSubjects.length !== 6) {
            setError("Please select exactly 6 subjects.");
            return;
        }

        setSaving(true);

        try {
            const response = await API.put("/profile/setup", {
                ...form,
                semester: Number(form.semester),
                subjects: selectedSubjects
            });

            setUser(response.data.user);

            navigate("/dashboard");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to save your profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="profile-container">
            <div className="profile-card">

                <h1>Complete Your Profile</h1>

                <p>
                    Set up your academic details to personalize SemPrep.
                </p>

                {/* Academic Details Form */}
                <form onSubmit={fetchSubjects}>

                    <label>College</label>

                    <select
                        name="college"
                        value={form.college}
                        onChange={handleChange}
                        required
                    >
                        <option value="Narula Institute of Technology">
                            Narula Institute of Technology
                        </option>
                    </select>

                    <label>Department</label>

                    <select
                        name="department"
                        value={form.department}
                        onChange={handleChange}
                        required
                    >
                        <option value="CSE">
                            Computer Science Engineering (CSE)
                        </option>
                    </select>

                    <label>Current Semester</label>

                    <select
                        name="semester"
                        value={form.semester}
                        onChange={handleChange}
                        required
                    >
                        <option value="3">
                            3rd Semester
                        </option>
                    </select>

                    <label>Academic Year</label>

                    <select
                        name="academicYear"
                        value={form.academicYear}
                        onChange={handleChange}
                        required
                    >
                        <option value="2026-2027">
                            2026-2027
                        </option>
                    </select>

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Finding Subjects..."
                            : "Find My Subjects"}
                    </button>

                </form>

                {/* Error Message */}
                {error && (
                    <p className="profile-error">
                        {error}
                    </p>
                )}

                {/* Subject Selection */}
                {subjects.length >= 6 && (
                    <form onSubmit={handleSubmit}>

                        <h2>Select Your Subjects</h2>

                        <p className="subject-counter">
                            Selected: {selectedSubjects.length}/6
                        </p>

                        {subjects.map((subject) => (
                            <label
                                className="subject-option"
                                key={subject._id}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedSubjects.includes(
                                        subject._id
                                    )}
                                    onChange={() =>
                                        handleSubjectChange(subject._id)
                                    }
                                    disabled={
                                        selectedSubjects.length === 6 &&
                                        !selectedSubjects.includes(
                                            subject._id
                                        )
                                    }
                                />

                                <span>
                                    {subject.subjectName}
                                    {" "}({subject.subjectCode})
                                </span>
                            </label>
                        ))}

                        <button
                            type="submit"
                            disabled={
                                saving ||
                                selectedSubjects.length !== 6
                            }
                        >
                            {saving
                                ? "Saving Profile..."
                                : "Complete Profile"}
                        </button>

                    </form>
                )}

            </div>
        </div>
    );
}

export default CompleteProfile;
